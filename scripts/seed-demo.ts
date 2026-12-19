/**
 * Popula dados de demonstração realistas (1 rede municipal, 2 escolas, 2 turmas,
 * gestor, professor, 12 alunos e histórico de respostas simulado pela curva TRI).
 * Idempotente: se o gestor de demonstração já existir, não duplica nada.
 */
import { eq } from "drizzle-orm";
import { createDb, fecharDb } from "../src/db/client";
import * as s from "../src/db/schema";
import { hashSenha } from "../src/lib/credenciais";
import { estimarProficiencia, PRIORI, probAcerto } from "../src/lib/proficiencia";
import { carregarEnv } from "./_env";

carregarEnv();

/** PRNG determinístico simples para que o demo seja reprodutível. */
function criarRng(semente: number) {
  let x = semente >>> 0;
  return () => {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

async function main() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_SEED !== "1") {
    throw new Error(
      "seed-demo recusado em produção para não criar contas de demonstração com senhas públicas. Defina ALLOW_DEMO_SEED=1 apenas em homologação.",
    );
  }
  const db = createDb();

  const [jaExiste] = await db
    .select({ id: s.usuarios.id })
    .from(s.usuarios)
    .where(eq(s.usuarios.login, "gestor@exemplo.gov.br"))
    .limit(1);

  if (jaExiste) {
    console.log("✔ Dados de demonstração já existem (nenhuma alteração feita).");
    imprimirAcessos();
    await fecharDb(db);
    return;
  }

  const todosItens = await db.select().from(s.itens).where(eq(s.itens.status, "APROVADO"));
  if (!todosItens.length) {
    throw new Error("Banco sem conteúdo pedagógico. Rode `npm run db:seed` primeiro.");
  }
  const todasAlts = await db.select().from(s.alternativas);
  const altsPorItem = new Map<string, (typeof todasAlts)[number][]>();
  for (const a of todasAlts) {
    if (!altsPorItem.has(a.itemId)) altsPorItem.set(a.itemId, []);
    altsPorItem.get(a.itemId)!.push(a);
  }

  const senhaEquipeHash = await hashSenha("demo1234");
  const senha5Hash = await hashSenha("sol123");
  const senha9Hash = await hashSenha("mar123");
  const rng = criarRng(202604);
  const ano = new Date().getFullYear();

  await db.transaction(async (tx) => {
    const [rede] = await tx
      .insert(s.redes)
      .values({ nome: "Secretaria Municipal de Educação (Demo)", municipio: "Município Exemplo", uf: "CE" })
      .returning();

    const [esc1] = await tx
      .insert(s.escolas)
      .values({ redeId: rede.id, nome: "E.M.E.F. Monteiro Lobato", codigoInep: "23000101" })
      .returning();
    const [esc2] = await tx
      .insert(s.escolas)
      .values({ redeId: rede.id, nome: "E.M.E.F. Cecília Meireles", codigoInep: "23000102" })
      .returning();

    const [turma5] = await tx
      .insert(s.turmas)
      .values({ escolaId: esc1.id, nome: "5º Ano A", etapa: "EF_5_ANO", anoLetivo: ano })
      .returning();
    const [turma9] = await tx
      .insert(s.turmas)
      .values({ escolaId: esc2.id, nome: "9º Ano A", etapa: "EF_9_ANO", anoLetivo: ano })
      .returning();

    await tx.insert(s.usuarios).values({
      redeId: rede.id,
      papel: "GESTOR",
      nome: "Secretária Maria Fernandes",
      login: "gestor@exemplo.gov.br",
      senhaHash: senhaEquipeHash,
    });

    const [prof] = await tx
      .insert(s.usuarios)
      .values({
        redeId: rede.id,
        papel: "PROFESSOR",
        nome: "Prof.ª Carla Nogueira",
        login: "prof@exemplo.gov.br",
        senhaHash: senhaEquipeHash,
      })
      .returning();

    await tx.insert(s.professorTurmas).values([
      { professorId: prof.id, turmaId: turma5.id },
      { professorId: prof.id, turmaId: turma9.id },
    ]);

    const perfis: {
      nome: string;
      login: string;
      senhaHash: string;
      turmaId: string;
      etapa: s.Etapa;
      thetaLp: number;
      thetaMt: number;
      diasAtras: number;
      ativoRecentemente: boolean;
    }[] = [
      // 5º ano (níveis variados: Insuficiente a Avançado)
      { nome: "Ana Beatriz Silva", login: "aluno5", senhaHash: senha5Hash, turmaId: turma5.id, etapa: "EF_5_ANO", thetaLp: 215, thetaMt: 205, diasAtras: 1, ativoRecentemente: true },
      { nome: "Pedro Henrique Lima", login: "pedro.lima501", senhaHash: senha5Hash, turmaId: turma5.id, etapa: "EF_5_ANO", thetaLp: 145, thetaMt: 155, diasAtras: 2, ativoRecentemente: true },
      { nome: "Sofia Oliveira Costa", login: "sofia.costa502", senhaHash: senha5Hash, turmaId: turma5.id, etapa: "EF_5_ANO", thetaLp: 265, thetaMt: 270, diasAtras: 1, ativoRecentemente: true },
      { nome: "João Miguel Rocha", login: "joao.rocha503", senhaHash: senha5Hash, turmaId: turma5.id, etapa: "EF_5_ANO", thetaLp: 185, thetaMt: 190, diasAtras: 4, ativoRecentemente: true },
      { nome: "Laura Vitória Alves", login: "laura.alves504", senhaHash: senha5Hash, turmaId: turma5.id, etapa: "EF_5_ANO", thetaLp: 235, thetaMt: 245, diasAtras: 3, ativoRecentemente: true },
      { nome: "Davi Lucas Mendes", login: "davi.mendes505", senhaHash: senha5Hash, turmaId: turma5.id, etapa: "EF_5_ANO", thetaLp: 165, thetaMt: 170, diasAtras: 12, ativoRecentemente: false },
      // 9º ano
      { nome: "Lucas Gabriel Souza", login: "aluno9", senhaHash: senha9Hash, turmaId: turma9.id, etapa: "EF_9_ANO", thetaLp: 285, thetaMt: 270, diasAtras: 1, ativoRecentemente: true },
      { nome: "Mariana Eduarda Pires", login: "mariana.pires901", senhaHash: senha9Hash, turmaId: turma9.id, etapa: "EF_9_ANO", thetaLp: 335, thetaMt: 325, diasAtras: 2, ativoRecentemente: true },
      { nome: "Matheus Felipe Barros", login: "matheus.barros902", senhaHash: senha9Hash, turmaId: turma9.id, etapa: "EF_9_ANO", thetaLp: 210, thetaMt: 205, diasAtras: 3, ativoRecentemente: true },
      { nome: "Isabela Cristina Dias", login: "isabela.dias903", senhaHash: senha9Hash, turmaId: turma9.id, etapa: "EF_9_ANO", thetaLp: 260, thetaMt: 255, diasAtras: 2, ativoRecentemente: true },
      { nome: "Rafael Augusto Freitas", login: "rafael.freitas904", senhaHash: senha9Hash, turmaId: turma9.id, etapa: "EF_9_ANO", thetaLp: 305, thetaMt: 315, diasAtras: 5, ativoRecentemente: true },
      { nome: "Camila Helena Duarte", login: "camila.duarte905", senhaHash: senha9Hash, turmaId: turma9.id, etapa: "EF_9_ANO", thetaLp: 230, thetaMt: 225, diasAtras: 14, ativoRecentemente: false },
    ];

    for (const p of perfis) {
      const ultimoAcessoEm = new Date(Date.now() - p.diasAtras * 86_400_000);
      const [aluno] = await tx
        .insert(s.usuarios)
        .values({
          redeId: rede.id,
          papel: "ALUNO",
          nome: p.nome,
          login: p.login,
          senhaHash: p.senhaHash,
          turmaId: p.turmaId,
          ultimoAcessoEm,
        })
        .returning();

      for (const disc of ["LINGUA_PORTUGUESA", "MATEMATICA"] as s.Disciplina[]) {
        const thetaReal = disc === "LINGUA_PORTUGUESA" ? p.thetaLp : p.thetaMt;
        const pool = todosItens.filter((it) => it.etapa === p.etapa && it.disciplina === disc);
        // Embaralha e pega 12 itens (suficiente para proficiência estimada e diagnóstico rico)
        const selecionados = [...pool].sort(() => rng() - 0.5).slice(0, Math.min(12, pool.length));
        const iniciadaEm = new Date(ultimoAcessoEm.getTime() - 20 * 60_000);

        const simuladas = selecionados.map((it) => {
          const prob = probAcerto(thetaReal, it.aParam, it.bSaeb, it.cParam);
          const correta = rng() < prob;
          const alts = altsPorItem.get(it.id) ?? [];
          const gab = alts.find((a) => a.ehGabarito)!;
          const distratores = alts.filter((a) => !a.ehGabarito);
          const escolhida = correta ? gab : distratores[Math.floor(rng() * distratores.length)];
          return { it, correta, escolhida };
        });

        const acertos = simuladas.filter((x) => x.correta).length;
        const est = estimarProficiencia(
          simuladas.map((x) => ({ correta: x.correta, a: x.it.aParam, b: x.it.bSaeb, c: x.it.cParam })),
          PRIORI[p.etapa][disc],
        );

        const [ativ] = await tx
          .insert(s.atividades)
          .values({
            alunoId: aluno.id,
            tipo: "SIMULADO",
            etapa: p.etapa,
            disciplina: disc,
            status: "FINALIZADA",
            tempoLimiteMin: 25,
            totalItens: simuladas.length,
            acertos,
            proficienciaEstimada: est.theta,
            iniciadaEm,
            finalizadaEm: ultimoAcessoEm,
          })
          .returning();

        await tx.insert(s.atividadeItens).values(
          simuladas.map((x, idx) => ({ atividadeId: ativ.id, itemId: x.it.id, ordem: idx + 1 })),
        );

        await tx.insert(s.respostas).values(
          simuladas.map((x) => ({
            atividadeId: ativ.id,
            alunoId: aluno.id,
            itemId: x.it.id,
            alternativaId: x.escolhida.id,
            habilidadeId: x.it.habilidadePrincipalId,
            correta: x.correta,
            tempoMs: 25_000 + Math.floor(rng() * 50_000),
            respondidaEm: ultimoAcessoEm,
          })),
        );
      }
    }
  });

  console.log("✔ Dados de demonstração criados com sucesso!");
  imprimirAcessos();
  await fecharDb(db);
}

function imprimirAcessos() {
  console.log("\nContas de demonstração:");
  console.log("  Gestor da rede : gestor@exemplo.gov.br / demo1234");
  console.log("  Professora     : prof@exemplo.gov.br   / demo1234");
  console.log("  Aluno 5º ano   : aluno5                / sol123");
  console.log("  Aluno 9º ano   : aluno9                / mar123");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
