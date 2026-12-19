/**
 * Importa /conteudo para o banco. Idempotente: pode rodar quantas vezes quiser
 * (faz upsert por chaves naturais: código da habilidade, codigoExterno do item, letra da alternativa).
 */
import { sql } from "drizzle-orm";
import { createDb, fecharDb } from "../src/db/client";
import * as s from "../src/db/schema";
import { chaveHabilidade } from "../src/conteudo/contrato";
import { carregarConteudo } from "./_conteudo";
import { carregarEnv } from "./_env";

carregarEnv();

async function main() {
  const c = carregarConteudo();
  if (c.erros.length) {
    c.erros.forEach((e) => console.error("✖", e));
    throw new Error("Conteúdo inválido. Rode `npm run conteudo:validar`.");
  }
  const db = createDb();

  await db.transaction(async (tx) => {
    // 1. Etapas
    for (const e of c.etapas.etapas) {
      const v = {
        etapa: e.codigo,
        nome: e.nome,
        itensPorBloco: e.itensPorBloco,
        blocosPorDisciplina: e.blocosPorDisciplina,
        numAlternativas: e.numAlternativas,
        tempoPorBlocoMin: e.tempoPorBlocoMin,
      };
      await tx.insert(s.etapasConfig).values(v).onConflictDoUpdate({ target: s.etapasConfig.etapa, set: v });
    }

    // 2. Escala de proficiência
    for (const n of c.etapas.escalaNiveis) {
      const v = {
        etapa: n.etapa,
        disciplina: n.disciplina,
        nivel: n.nivelInep,
        notaMinima: n.notaMinima,
        notaMaxima: n.notaMaxima,
        padrao: n.padraoDesempenho,
        descricao: n.descricaoPedagogica,
      };
      await tx
        .insert(s.escalaNiveis)
        .values(v)
        .onConflictDoUpdate({ target: [s.escalaNiveis.etapa, s.escalaNiveis.disciplina, s.escalaNiveis.nivel], set: v });
    }

    // 3. Habilidades
    const habId = new Map<string, string>();
    for (const h of c.habilidades.habilidades) {
      const v = {
        etapa: h.etapa,
        disciplina: h.disciplina,
        tipoMatriz: h.tipoMatriz,
        codigo: h.codigo,
        eixo: h.eixoOuTopico,
        eixoCognitivo: h.eixoCognitivo,
        descricao: h.descricaoOficial,
        ineditaBncc: h.ineditaBncc,
        faixaSaebMin: h.faixaSaebMin,
        faixaSaebMax: h.faixaSaebMax,
        oQueCai: h.oQueCai,
        oQueNaoCai: h.oQueNaoCai,
        errosTipicos: h.errosTipicosResumo,
        estrategiaDidatica: h.estrategiaDidatica,
        deParaBncc: h.deParaBncc,
        prerequisitos: h.prerequisitos.map((p) => ({ codigo: p.codigo, tipoMatriz: p.tipoMatriz, prioridade: p.prioridade })),
      };
      const [row] = await tx
        .insert(s.habilidades)
        .values(v)
        .onConflictDoUpdate({
          target: [s.habilidades.etapa, s.habilidades.disciplina, s.habilidades.tipoMatriz, s.habilidades.codigo],
          set: v,
        })
        .returning({ id: s.habilidades.id });
      habId.set(chaveHabilidade(h), row.id);
    }
    // Para "habilidadeRevisarCodigo" (só vem o código): procura SAEB_2001 primeiro, depois BNCC.
    const porCodigo = (etapa: string, disc: string, codigo: string) =>
      habId.get(`${etapa}|${disc}|SAEB_2001|${codigo}`) ?? habId.get(`${etapa}|${disc}|SAEB_BNCC|${codigo}`) ?? null;

    // 4. Itens + alternativas
    let n = 0;
    for (const lote of c.lotes)
      for (const it of lote.itens) {
        const principal = it.habilidades.find((h) => h.ehPrincipal)!;
        const v = {
          codigoExterno: it.codigoExterno,
          etapa: it.etapa,
          disciplina: it.disciplina,
          status: it.status,
          faixaEtariaSuporte: it.faixaEtariaSuporte,
          tipoSuporte: it.tipoSuporte,
          suporteMarkdown: it.suporteMarkdown,
          suporteImagemUrl: it.suporteImagemUrl,
          suporteFonte: it.suporteFonte,
          comando: it.comando,
          resolucaoComentada: it.resolucaoComentada,
          ehItemAncora: it.ehItemAncora,
          nivelDificuldade: it.nivelDificuldade,
          bSaeb: it.bSaeb,
          aParam: it.aParam,
          cParam: it.cParam,
          habilidadePrincipalId: habId.get(chaveHabilidade({ ...principal, etapa: it.etapa, disciplina: it.disciplina }))!,
        };
        const [row] = await tx
          .insert(s.itens)
          .values(v)
          .onConflictDoUpdate({ target: s.itens.codigoExterno, set: v })
          .returning({ id: s.itens.id });

        await tx.delete(s.itemHabilidades).where(sql`${s.itemHabilidades.itemId} = ${row.id}`);
        await tx.insert(s.itemHabilidades).values(
          it.habilidades.map((h) => ({
            itemId: row.id,
            habilidadeId: habId.get(chaveHabilidade({ ...h, etapa: it.etapa, disciplina: it.disciplina }))!,
            ehPrincipal: h.ehPrincipal,
          })),
        );

        for (const a of it.alternativas) {
          const va = {
            itemId: row.id,
            letra: a.letra,
            texto: a.texto,
            ehGabarito: a.ehGabarito,
            categoriaErro: a.categoriaErro,
            diagnostico: a.diagnosticoPedagogico,
            habilidadeRevisarId: a.habilidadeRevisarCodigo ? porCodigo(it.etapa, it.disciplina, a.habilidadeRevisarCodigo) : null,
          };
          await tx
            .insert(s.alternativas)
            .values(va)
            .onConflictDoUpdate({ target: [s.alternativas.itemId, s.alternativas.letra], set: va });
        }
        n++;
      }
    console.log(`✔ ${c.etapas.etapas.length} etapas, ${c.etapas.escalaNiveis.length} níveis, ${habId.size} habilidades, ${n} itens`);
  });
  c.avisos.forEach((a) => console.log("⚠", a));
  await fecharDb(db);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
