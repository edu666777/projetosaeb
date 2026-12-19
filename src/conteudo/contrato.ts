/**
 * Contrato dos arquivos de conteúdo em /conteudo (versaoContrato 1.0).
 * Usado tanto pela validação (`npm run conteudo:validar`) quanto pela importação (`npm run db:seed`).
 * Qualquer novo lote de itens produzido pela equipe pedagógica deve passar por aqui.
 */
import { z } from "zod";
import { ilustracaoSpecSchema } from "./ilustracao";

const etapa = z.enum(["EF_5_ANO", "EF_9_ANO"]);
const disciplina = z.enum(["LINGUA_PORTUGUESA", "MATEMATICA"]);
const tipoMatriz = z.enum(["SAEB_2001", "SAEB_BNCC"]);
const papelPedagogico = z.enum(["FIXACAO", "PROPOSTO"]);

export const arquivoEtapasSchema = z.object({
  versaoContrato: z.literal("1.0"),
  etapas: z.array(
    z.object({
      codigo: etapa,
      nome: z.string(),
      itensPorBloco: z.number().int().positive(),
      blocosPorDisciplina: z.number().int().positive(),
      numAlternativas: z.number().int().positive(),
      tempoPorBlocoMin: z.number().int().positive(),
    }),
  ),
  disciplinas: z.array(z.object({ codigo: disciplina, nome: z.string() })),
  escalaNiveis: z.array(
    z.object({
      etapa,
      disciplina,
      nivelInep: z.number().int().min(0),
      notaMinima: z.number(),
      notaMaxima: z.number().nullable(),
      padraoDesempenho: z.enum(["INSUFICIENTE", "BASICO", "PROFICIENTE", "AVANCADO"]),
      descricaoPedagogica: z.string(),
    }),
  ),
});

export const arquivoHabilidadesSchema = z.object({
  versaoContrato: z.literal("1.0"),
  habilidades: z.array(
    z.object({
      etapa,
      disciplina,
      tipoMatriz,
      codigo: z.string().min(1),
      eixoOuTopico: z.string(),
      eixoCognitivo: z.string().nullable(),
      descricaoOficial: z.string().min(1),
      ineditaBncc: z.boolean(),
      faixaSaebMin: z.number().nullable(),
      faixaSaebMax: z.number().nullable(),
      oQueCai: z.string().nullable(),
      oQueNaoCai: z.string().nullable(),
      errosTipicosResumo: z.string().nullable(),
      estrategiaDidatica: z.string().nullable(),
      deParaBncc: z.array(
        z.object({ codigoBncc: z.string(), grauCorrespondencia: z.string(), observacao: z.string().nullable() }),
      ),
      prerequisitos: z.array(
        z.object({ etapa, disciplina, tipoMatriz, codigo: z.string(), prioridade: z.number() }),
      ),
    }),
  ),
});

export const arquivoItensSchema = z.object({
  versaoContrato: z.literal("1.0"),
  itens: z.array(
    z.object({
      codigoExterno: z.string().min(1),
      etapa,
      disciplina,
      papelPedagogico: papelPedagogico.optional().default("PROPOSTO"),
      status: z.enum(["RASCUNHO", "EM_REVISAO", "APROVADO", "ARQUIVADO"]),
      faixaEtariaSuporte: z.string().nullable(),
      tipoSuporte: z.string().nullable(),
      suporteMarkdown: z.string().nullable(),
      suporteImagemUrl: z
        .string()
        .refine((u) => u.startsWith("/") || u.startsWith("https://"), "URL de imagem deve começar com '/' ou 'https://'")
        .nullable(),
      suporteFonte: z.string().nullable(),
      ilustracaoSpec: ilustracaoSpecSchema.nullable().optional().default(null),
      imagemPendente: z.boolean().optional().default(false),
      briefingImagem: z.string().nullable().optional().default(null),
      comando: z.string().min(1),
      resolucaoComentada: z.string().nullable(),
      ehItemAncora: z.boolean(),
      nivelDificuldade: z.enum(["FACIL", "MEDIO", "DIFICIL"]),
      bSaeb: z.number(),
      aParam: z.number().positive(),
      cParam: z.number().min(0).max(1),
      habilidades: z.array(z.object({ tipoMatriz, codigo: z.string(), ehPrincipal: z.boolean() })).min(1),
      alternativas: z.array(
        z.object({
          letra: z.string().length(1),
          texto: z.string().min(1),
          ehGabarito: z.boolean(),
          categoriaErro: z.string().nullable(),
          diagnosticoPedagogico: z.string().nullable(),
          habilidadeRevisarCodigo: z.string().nullable(),
        }),
      ),
    }),
  ),
});

export type ArquivoEtapas = z.infer<typeof arquivoEtapasSchema>;
export type ArquivoHabilidades = z.infer<typeof arquivoHabilidadesSchema>;
export type ArquivoItens = z.infer<typeof arquivoItensSchema>;

export const chaveHabilidade = (h: { etapa: string; disciplina: string; tipoMatriz: string; codigo: string }) =>
  `${h.etapa}|${h.disciplina}|${h.tipoMatriz}|${h.codigo}`;

/** Regras de negócio que o schema sozinho não garante. Retorna lista de erros (vazia = ok). */
export function validarConsistencia(
  etapas: ArquivoEtapas,
  habs: ArquivoHabilidades,
  lotes: ArquivoItens[],
): { erros: string[]; avisos: string[] } {
  const erros: string[] = [];
  const avisos: string[] = [];
  const chaves = new Set<string>();
  for (const h of habs.habilidades) {
    const k = chaveHabilidade(h);
    if (chaves.has(k)) erros.push(`Habilidade duplicada: ${k}`);
    chaves.add(k);
  }
  for (const h of habs.habilidades)
    for (const p of h.prerequisitos)
      if (!chaves.has(chaveHabilidade(p))) erros.push(`Pré-requisito inexistente: ${chaveHabilidade(h)} → ${chaveHabilidade(p)}`);

  const numAlt = new Map(etapas.etapas.map((e) => [e.codigo, e.numAlternativas]));
  const codigos = new Set<string>();
  const cobertura = new Map<string, { fixacao: number; proposto: number }>();
  let totalImagensPendentes = 0;

  for (const lote of lotes)
    for (const it of lote.itens) {
      const id = it.codigoExterno;
      if (codigos.has(id)) erros.push(`Item duplicado: ${id}`);
      codigos.add(id);

      if (it.imagemPendente) {
        totalImagensPendentes++;
        if (!it.briefingImagem?.trim()) {
          erros.push(`${id}: imagemPendente=true exige briefingImagem detalhado`);
        }
        if (it.status === "APROVADO" && !it.suporteImagemUrl) {
          erros.push(`${id}: item com imagemPendente=true não pode ter status APROVADO antes da imagem existir (use EM_REVISAO)`);
        }
      }

      const gab = it.alternativas.filter((a) => a.ehGabarito);
      if (gab.length !== 1) erros.push(`${id}: deve ter exatamente 1 gabarito (tem ${gab.length})`);
      if (it.alternativas.length !== numAlt.get(it.etapa))
        erros.push(`${id}: ${it.alternativas.length} alternativas (esperado ${numAlt.get(it.etapa)})`);
      if (new Set(it.alternativas.map((a) => a.letra)).size !== it.alternativas.length) erros.push(`${id}: letras repetidas`);
      const principais = it.habilidades.filter((h) => h.ehPrincipal);
      if (principais.length !== 1) erros.push(`${id}: deve ter exatamente 1 habilidade principal`);
      for (const h of it.habilidades) {
        const k = chaveHabilidade({ ...h, etapa: it.etapa, disciplina: it.disciplina });
        if (!chaves.has(k)) erros.push(`${id}: habilidade inexistente ${k}`);
        if (h.ehPrincipal && it.status === "APROVADO") {
          const prev = cobertura.get(k) ?? { fixacao: 0, proposto: 0 };
          if (it.papelPedagogico === "FIXACAO") prev.fixacao++;
          else prev.proposto++;
          cobertura.set(k, prev);
        }
      }
      for (const a of it.alternativas) {
        if (a.habilidadeRevisarCodigo) {
          const existe = habs.habilidades.some(
            (h) => h.etapa === it.etapa && h.disciplina === it.disciplina && h.codigo === a.habilidadeRevisarCodigo,
          );
          if (!existe) erros.push(`${id}/${a.letra}: habilidadeRevisar inexistente ${a.habilidadeRevisarCodigo}`);
        }
        if (!a.ehGabarito && !a.diagnosticoPedagogico) avisos.push(`${id}/${a.letra}: distrator sem diagnóstico`);
      }
      if (it.suporteImagemUrl) avisos.push(`${id}: usa imagem (${it.suporteImagemUrl}) — garantir que o arquivo existe`);
    }

  const ativas = habs.habilidades.filter((h) => h.tipoMatriz === "SAEB_2001" || h.ineditaBncc);
  const semItem = ativas.filter((h) => {
    const c = cobertura.get(chaveHabilidade(h));
    return !c || c.fixacao + c.proposto === 0;
  });
  if (semItem.length) avisos.push(`${semItem.length} habilidades ativas sem nenhum item aprovado`);

  const completas = ativas.filter((h) => {
    const c = cobertura.get(chaveHabilidade(h));
    return c && c.fixacao >= 5 && c.proposto >= 10;
  });
  if (completas.length < ativas.length) {
    avisos.push(
      `Meta 5 Fixação + 10 Propostos: ${completas.length} de ${ativas.length} habilidades ativas completas`,
    );
  }
  if (totalImagensPendentes > 0) {
    avisos.push(`${totalImagensPendentes} item(ns) na fila de imagem real futura (rode npm run conteudo:imagens-pendentes)`);
  }
  return { erros, avisos };
}
