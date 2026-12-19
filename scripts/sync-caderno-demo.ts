/**
 * Sincroniza `caderno_erros`, `estudo_habilidades` e a tabela materializada
 * `aluno_proficiencia` a partir do histórico de `respostas` já existente no banco
 * (útil após aplicar migrações 0002/0003 em bancos já populados).
 * Idempotente e em lotes (<= 500 linhas por INSERT para respeitar limite de parâmetros do PostgreSQL).
 */
import { desc, eq, sql } from "drizzle-orm";
import { createDb, fecharDb } from "../src/db/client";
import * as s from "../src/db/schema";
import { MIN_RESPOSTAS_ESTIMATIVA } from "../src/lib/constantes-saeb";
import { estimarProficiencia, nivelDaNota, PRIORI } from "../src/lib/proficiencia";
import { calcularProximaRevisaoErro, calcularProximaRevisaoHabilidade } from "../src/lib/revisao-espacada";
import { carregarEnv } from "./_env";

carregarEnv();

const TAMANHO_LOTE = 500;

async function main() {
  const db = createDb();
  try {
    const [todasResp, escalaRows] = await Promise.all([
      db
        .select({
          alunoId: s.respostas.alunoId,
          itemId: s.respostas.itemId,
          habilidadeId: s.respostas.habilidadeId,
          alternativaId: s.respostas.alternativaId,
          correta: s.respostas.correta,
          respondidaEm: s.respostas.respondidaEm,
          etapa: s.itens.etapa,
          disciplina: s.itens.disciplina,
          a: s.itens.aParam,
          b: s.itens.bSaeb,
          c: s.itens.cParam,
        })
        .from(s.respostas)
        .innerJoin(s.itens, eq(s.itens.id, s.respostas.itemId))
        .orderBy(desc(s.respostas.respondidaEm)),
      db.select().from(s.escalaNiveis),
    ]);

    const escala = new Map<string, (typeof escalaRows)[number][]>();
    for (const row of escalaRows) {
      const k = `${row.etapa}|${row.disciplina}`;
      const arr = escala.get(k);
      if (arr) arr.push(row);
      else escala.set(k, [row]);
    }
    for (const arr of escala.values()) arr.sort((x, y) => x.notaMinima - y.notaMinima);

    // Agrupa por (aluno, item) pegando a resposta mais recente para caderno_erros e proficiência
    const vistosItem = new Set<string>();
    const errosInserir: (typeof s.cadernoErros.$inferInsert)[] = [];
    const respProf = new Map<
      string,
      { alunoId: string; etapa: s.Etapa; disciplina: s.Disciplina; itens: { correta: boolean; a: number; b: number; c: number }[] }
    >();

    // Agrupa por (aluno, habilidade) para popular estudo_habilidades
    const statsHab = new Map<
      string,
      { alunoId: string; habilidadeId: string; total: number; acertos: number; ultimaEm: Date }
    >();

    for (const r of todasResp) {
      const kItem = `${r.alunoId}|${r.itemId}`;
      if (!vistosItem.has(kItem)) {
        vistosItem.add(kItem);
        if (!r.correta) {
          const prox = calcularProximaRevisaoErro(null, false, r.respondidaEm);
          errosInserir.push({
            alunoId: r.alunoId,
            itemId: r.itemId,
            habilidadeId: r.habilidadeId,
            disciplina: r.disciplina,
            ultimaAlternativaId: r.alternativaId,
            caixaRevisao: prox.caixaRevisao,
            intervaloDias: prox.intervaloDias,
            proximaRevisaoEm: prox.proximaRevisaoEm,
            errosTotal: 1,
            acertosSeguidos: 0,
            superadoEm: null,
            ultimoErroEm: r.respondidaEm,
            ultimaRevisaoEm: null,
          });
        }

        const kProf = `${r.alunoId}|${r.etapa}|${r.disciplina}`;
        let bucket = respProf.get(kProf);
        if (!bucket) {
          bucket = { alunoId: r.alunoId, etapa: r.etapa, disciplina: r.disciplina, itens: [] };
          respProf.set(kProf, bucket);
        }
        bucket.itens.push({ correta: r.correta, a: r.a, b: r.b, c: r.c });
      }

      const kHab = `${r.alunoId}|${r.habilidadeId}`;
      const st = statsHab.get(kHab) ?? {
        alunoId: r.alunoId,
        habilidadeId: r.habilidadeId,
        total: 0,
        acertos: 0,
        ultimaEm: r.respondidaEm,
      };
      st.total++;
      if (r.correta) st.acertos++;
      if (r.respondidaEm > st.ultimaEm) st.ultimaEm = r.respondidaEm;
      statsHab.set(kHab, st);
    }

    for (let i = 0; i < errosInserir.length; i += TAMANHO_LOTE) {
      await db.insert(s.cadernoErros).values(errosInserir.slice(i, i + TAMANHO_LOTE)).onConflictDoNothing();
    }

    const estudosInserir: (typeof s.estudoHabilidades.$inferInsert)[] = [];
    for (const st of statsHab.values()) {
      const perc = Math.round((st.acertos / st.total) * 100);
      const rev = calcularProximaRevisaoHabilidade(1, perc, st.ultimaEm, {
        minimoRespostasAtingido: st.total >= 2,
      });
      estudosInserir.push({
        alunoId: st.alunoId,
        habilidadeId: st.habilidadeId,
        teoriaLidaEm: st.ultimaEm,
        concluidaEm: rev.concluirConfere ? st.ultimaEm : null,
        concluidaManual: false,
        caixaRevisao: rev.caixaRevisao,
        intervaloDias: rev.intervaloDias,
        proximaRevisaoEm: rev.proximaRevisaoEm,
        ultimaPraticaEm: st.ultimaEm,
        atualizadoEm: st.ultimaEm,
      });
    }

    for (let i = 0; i < estudosInserir.length; i += TAMANHO_LOTE) {
      await db.insert(s.estudoHabilidades).values(estudosInserir.slice(i, i + TAMANHO_LOTE)).onConflictDoNothing();
    }

    const agora = new Date();
    const profInserir: (typeof s.alunoProficiencia.$inferInsert)[] = [];
    for (const bucket of respProf.values()) {
      if (bucket.itens.length < MIN_RESPOSTAS_ESTIMATIVA) continue;
      const est = estimarProficiencia(bucket.itens, PRIORI[bucket.etapa][bucket.disciplina]);
      const nivel = nivelDaNota(est.theta, escala.get(`${bucket.etapa}|${bucket.disciplina}`) ?? []);
      profInserir.push({
        alunoId: bucket.alunoId,
        etapa: bucket.etapa,
        disciplina: bucket.disciplina,
        theta: est.theta,
        erroPadrao: est.erroPadrao,
        nItens: est.n,
        nivel: nivel?.nivel ?? null,
        padrao: nivel?.padrao ?? null,
        atualizadoEm: agora,
      });
    }

    for (let i = 0; i < profInserir.length; i += TAMANHO_LOTE) {
      await db
        .insert(s.alunoProficiencia)
        .values(profInserir.slice(i, i + TAMANHO_LOTE))
        .onConflictDoUpdate({
          target: [s.alunoProficiencia.alunoId, s.alunoProficiencia.etapa, s.alunoProficiencia.disciplina],
          set: {
            theta: sql`excluded.theta`,
            erroPadrao: sql`excluded.erro_padrao`,
            nItens: sql`excluded.n_itens`,
            nivel: sql`excluded.nivel`,
            padrao: sql`excluded.padrao`,
            atualizadoEm: sql`excluded.atualizado_em`,
          },
        });
    }

    console.log(
      `✔ Sincronização concluída: ${errosInserir.length} itens no Caderno de Erros, ${estudosInserir.length} registros em Estudo de Habilidades e ${profInserir.length} proficiências materializadas.`,
    );
  } finally {
    await fecharDb(db);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
