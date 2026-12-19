/**
 * Importa /conteudo para o banco em lotes (rápido mesmo sobre WAN/Supabase).
 * Idempotente: pode rodar quantas vezes quiser
 * (faz upsert por chaves naturais: código da habilidade, codigoExterno do item, letra da alternativa).
 */
import { inArray, sql } from "drizzle-orm";
import { chaveHabilidade } from "../src/conteudo/contrato";
import { createDb, fecharDb } from "../src/db/client";
import * as s from "../src/db/schema";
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

  try {
    await db.transaction(async (tx) => {
      // 1. Etapas (1 lote)
      const etapasVals = c.etapas.etapas.map((e) => ({
        etapa: e.codigo,
        nome: e.nome,
        itensPorBloco: e.itensPorBloco,
        blocosPorDisciplina: e.blocosPorDisciplina,
        numAlternativas: e.numAlternativas,
        tempoPorBlocoMin: e.tempoPorBlocoMin,
      }));
      if (etapasVals.length) {
        await tx
          .insert(s.etapasConfig)
          .values(etapasVals)
          .onConflictDoUpdate({
            target: s.etapasConfig.etapa,
            set: {
              nome: sql`excluded.nome`,
              itensPorBloco: sql`excluded.itens_por_bloco`,
              blocosPorDisciplina: sql`excluded.blocos_por_disciplina`,
              numAlternativas: sql`excluded.num_alternativas`,
              tempoPorBlocoMin: sql`excluded.tempo_por_bloco_min`,
            },
          });
      }

      // 2. Escala de proficiência (1 lote)
      const escalaVals = c.etapas.escalaNiveis.map((n) => ({
        etapa: n.etapa,
        disciplina: n.disciplina,
        nivel: n.nivelInep,
        notaMinima: n.notaMinima,
        notaMaxima: n.notaMaxima,
        padrao: n.padraoDesempenho,
        descricao: n.descricaoPedagogica,
      }));
      if (escalaVals.length) {
        await tx
          .insert(s.escalaNiveis)
          .values(escalaVals)
          .onConflictDoUpdate({
            target: [s.escalaNiveis.etapa, s.escalaNiveis.disciplina, s.escalaNiveis.nivel],
            set: {
              notaMinima: sql`excluded.nota_minima`,
              notaMaxima: sql`excluded.nota_maxima`,
              padrao: sql`excluded.padrao`,
              descricao: sql`excluded.descricao`,
            },
          });
      }

      // 3. Habilidades (lotes de 100)
      const habId = new Map<string, string>();
      const habVals = c.habilidades.habilidades.map((h) => ({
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
        prerequisitos: h.prerequisitos.map((p) => ({
          codigo: p.codigo,
          tipoMatriz: p.tipoMatriz,
          prioridade: p.prioridade,
        })),
      }));

      for (let i = 0; i < habVals.length; i += 100) {
        const rows = await tx
          .insert(s.habilidades)
          .values(habVals.slice(i, i + 100))
          .onConflictDoUpdate({
            target: [s.habilidades.etapa, s.habilidades.disciplina, s.habilidades.tipoMatriz, s.habilidades.codigo],
            set: {
              eixo: sql`excluded.eixo`,
              eixoCognitivo: sql`excluded.eixo_cognitivo`,
              descricao: sql`excluded.descricao`,
              ineditaBncc: sql`excluded.inedita_bncc`,
              faixaSaebMin: sql`excluded.faixa_saeb_min`,
              faixaSaebMax: sql`excluded.faixa_saeb_max`,
              oQueCai: sql`excluded.o_que_cai`,
              oQueNaoCai: sql`excluded.o_que_nao_cai`,
              errosTipicos: sql`excluded.erros_tipicos`,
              estrategiaDidatica: sql`excluded.estrategia_didatica`,
              deParaBncc: sql`excluded.de_para_bncc`,
              prerequisitos: sql`excluded.prerequisitos`,
            },
          })
          .returning({
            id: s.habilidades.id,
            etapa: s.habilidades.etapa,
            disciplina: s.habilidades.disciplina,
            tipoMatriz: s.habilidades.tipoMatriz,
            codigo: s.habilidades.codigo,
          });
        for (const r of rows) habId.set(chaveHabilidade(r), r.id);
      }

      // Para "habilidadeRevisarCodigo" (só vem o código): procura SAEB_2001 primeiro, depois BNCC.
      const porCodigo = (etapa: string, disc: string, codigo: string) =>
        habId.get(`${etapa}|${disc}|SAEB_2001|${codigo}`) ?? habId.get(`${etapa}|${disc}|SAEB_BNCC|${codigo}`) ?? null;

      // 4. Itens + vínculos + alternativas em lote
      const todosItens = c.lotes.flatMap((lote) => lote.itens);
      const itemVals = todosItens.map((it) => {
        const principal = it.habilidades.find((h) => h.ehPrincipal)!;
        return {
          codigoExterno: it.codigoExterno,
          etapa: it.etapa,
          disciplina: it.disciplina,
          papelPedagogico: it.papelPedagogico,
          status: it.status,
          faixaEtariaSuporte: it.faixaEtariaSuporte,
          tipoSuporte: it.tipoSuporte,
          suporteMarkdown: it.suporteMarkdown,
          suporteImagemUrl: it.suporteImagemUrl,
          suporteFonte: it.suporteFonte,
          ilustracaoSpec: it.ilustracaoSpec ?? null,
          imagemPendente: it.imagemPendente,
          briefingImagem: it.briefingImagem ?? null,
          comando: it.comando,
          resolucaoComentada: it.resolucaoComentada,
          ehItemAncora: it.ehItemAncora,
          nivelDificuldade: it.nivelDificuldade,
          bSaeb: it.bSaeb,
          aParam: it.aParam,
          cParam: it.cParam,
          habilidadePrincipalId: habId.get(chaveHabilidade({ ...principal, etapa: it.etapa, disciplina: it.disciplina }))!,
        };
      });

      const itemIdPorCod = new Map<string, string>();
      for (let i = 0; i < itemVals.length; i += 100) {
        const rows = await tx
          .insert(s.itens)
          .values(itemVals.slice(i, i + 100))
          .onConflictDoUpdate({
            target: s.itens.codigoExterno,
            set: {
              etapa: sql`excluded.etapa`,
              disciplina: sql`excluded.disciplina`,
              papelPedagogico: sql`excluded.papel_pedagogico`,
              status: sql`excluded.status`,
              faixaEtariaSuporte: sql`excluded.faixa_etaria_suporte`,
              tipoSuporte: sql`excluded.tipo_suporte`,
              suporteMarkdown: sql`excluded.suporte_markdown`,
              suporteImagemUrl: sql`excluded.suporte_imagem_url`,
              suporteFonte: sql`excluded.suporte_fonte`,
              ilustracaoSpec: sql`excluded.ilustracao_spec`,
              imagemPendente: sql`excluded.imagem_pendente`,
              briefingImagem: sql`excluded.briefing_imagem`,
              comando: sql`excluded.comando`,
              resolucaoComentada: sql`excluded.resolucao_comentada`,
              ehItemAncora: sql`excluded.eh_item_ancora`,
              nivelDificuldade: sql`excluded.nivel_dificuldade`,
              bSaeb: sql`excluded.b_saeb`,
              aParam: sql`excluded.a_param`,
              cParam: sql`excluded.c_param`,
              habilidadePrincipalId: sql`excluded.habilidade_principal_id`,
            },
          })
          .returning({ id: s.itens.id, codigoExterno: s.itens.codigoExterno });
        for (const r of rows) itemIdPorCod.set(r.codigoExterno, r.id);
      }

      const itemIds = [...itemIdPorCod.values()];
      for (let i = 0; i < itemIds.length; i += 200) {
        await tx.delete(s.itemHabilidades).where(inArray(s.itemHabilidades.itemId, itemIds.slice(i, i + 200)));
      }

      const vinculosVals: (typeof s.itemHabilidades.$inferInsert)[] = [];
      const altsVals: (typeof s.alternativas.$inferInsert)[] = [];
      for (const it of todosItens) {
        const iid = itemIdPorCod.get(it.codigoExterno)!;
        for (const h of it.habilidades) {
          vinculosVals.push({
            itemId: iid,
            habilidadeId: habId.get(chaveHabilidade({ ...h, etapa: it.etapa, disciplina: it.disciplina }))!,
            ehPrincipal: h.ehPrincipal,
          });
        }
        for (const a of it.alternativas) {
          altsVals.push({
            itemId: iid,
            letra: a.letra,
            texto: a.texto,
            ehGabarito: a.ehGabarito,
            categoriaErro: a.categoriaErro,
            diagnostico: a.diagnosticoPedagogico,
            habilidadeRevisarId: a.habilidadeRevisarCodigo
              ? porCodigo(it.etapa, it.disciplina, a.habilidadeRevisarCodigo)
              : null,
          });
        }
      }

      for (let i = 0; i < vinculosVals.length; i += 300) {
        await tx.insert(s.itemHabilidades).values(vinculosVals.slice(i, i + 300)).onConflictDoNothing();
      }
      for (let i = 0; i < altsVals.length; i += 300) {
        await tx
          .insert(s.alternativas)
          .values(altsVals.slice(i, i + 300))
          .onConflictDoUpdate({
            target: [s.alternativas.itemId, s.alternativas.letra],
            set: {
              texto: sql`excluded.texto`,
              ehGabarito: sql`excluded.eh_gabarito`,
              categoriaErro: sql`excluded.categoria_erro`,
              diagnostico: sql`excluded.diagnostico`,
              habilidadeRevisarId: sql`excluded.habilidade_revisar_id`,
            },
          });
      }

      console.log(
        `✔ ${c.etapas.etapas.length} etapas, ${c.etapas.escalaNiveis.length} níveis, ${habId.size} habilidades, ${todosItens.length} itens`,
      );
    });
    c.avisos.forEach((a) => console.log("⚠", a));
  } finally {
    await fecharDb(db);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
