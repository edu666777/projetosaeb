/**
 * Motor pedagógico de Teoria Estruturada (formato Promover 5.0 adaptado para o SAEB).
 *
 * Usa o catálogo autoral completo (117 habilidades: 5º e 9º ano, Matemática e Língua Portuguesa)
 * em linguagem direta para o aluno, com fórmulas em palavras, tabelas, desenhos SVG,
 * exemplos resolvidos conferidos e alertas de pegadinhas.
 */
import type { Disciplina, Etapa } from "@/db/schema";
import { obterTeoriaHabilidade, type TabelaDidatica, type TipoDesenho } from "./teoria";
import { tituloCurtoHabilidade } from "./trilha";

export type { TabelaDidatica, TipoDesenho } from "./teoria";

export type EntradaMicroAula = {
  codigo: string;
  etapa: Etapa;
  disciplina: Disciplina;
  eixo: string;
  descricao: string;
  oQueCai: string | null;
  oQueNaoCai: string | null;
  errosTipicos: string | null;
  estrategiaDidatica: string | null;
};

export type SecaoTeoria = {
  numero: number;
  badge: string;
  titulo: string;
  resumo?: string;
  lista?: string[];
  formulaPalavras?: string[];
  desenho?: TipoDesenho;
  tabela?: TabelaDidatica;
  exemploMarkdown?: string;
  dica?: string;
  cuidados?: string[];
  textoBusca: string;
};

export type MicroAula = {
  codigo: string;
  tituloCurto: string;
  tempoMin: number;
  resumoObjetivo: string;
  dicaDeOuro: string;
  pontosChave: string[];
  exemploMarkdown: string;
  pegadinhas: string[];
  foraDoEscopo: string | null;
  secoes: SecaoTeoria[];
};

function dividirTopicos(texto: string | null): string[] {
  if (!texto) return [];
  return texto
    .split(/[;\n]+/)
    .map((p) => p.replace(/\.$/, "").trim())
    .filter((p) => p.length > 3)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1));
}

/** Gera a Micro-Aula estruturada em blocos estilo Promover 5.0 para qualquer descritor do SAEB. */
export function montarMicroAula(h: EntradaMicroAula): MicroAula {
  const tituloCurto = tituloCurtoHabilidade(h.disciplina, h.etapa, h.codigo, h.descricao);
  const autoral = obterTeoriaHabilidade(h.disciplina, h.etapa, h.codigo);
  const foraDoEscopo = h.oQueNaoCai ? h.oQueNaoCai.trim() : null;

  if (autoral) {
    const textoTabela = autoral.tabela
      ? [...autoral.tabela.cabecalho, ...autoral.tabela.linhas.flat()].join(" ")
      : "";

    const secoes: SecaoTeoria[] = [
      {
        numero: 1,
        badge: "1. Entenda o Conceito",
        titulo: tituloCurto,
        resumo: autoral.conceito,
        lista: autoral.oQueSaber,
        dica: autoral.dica,
        textoBusca: `${tituloCurto} ${h.codigo} ${autoral.conceito} ${autoral.oQueSaber.join(" ")} ${autoral.dica}`,
      },
      {
        numero: 2,
        badge: "2. Esquema e Exemplo Resolvido",
        titulo: h.disciplina === "MATEMATICA" ? "Como pensar e resolver passo a passo" : "Como ler e acertar na prova",
        formulaPalavras: autoral.formulaPalavras,
        desenho: autoral.desenho,
        tabela: autoral.tabela,
        exemploMarkdown: autoral.exemplo,
        textoBusca: `${autoral.formulaPalavras.join(" ")} ${textoTabela} ${autoral.exemplo}`,
      },
      {
        numero: 3,
        badge: "3. Atenção às Pegadinhas",
        titulo: "Erros mais comuns (e como evitar)",
        cuidados: autoral.cuidados,
        dica: foraDoEscopo
          ? `Fique tranquilo: nesta etapa do SAEB não costuma cair ${foraDoEscopo.charAt(0).toLowerCase() + foraDoEscopo.slice(1)}`
          : undefined,
        textoBusca: `pegadinhas cuidados erros comuns ${autoral.cuidados.join(" ")} ${foraDoEscopo ?? ""}`,
      },
    ];

    return {
      codigo: h.codigo,
      tituloCurto,
      tempoMin: 5,
      resumoObjetivo: autoral.conceito,
      dicaDeOuro: autoral.dica,
      pontosChave: autoral.oQueSaber,
      exemploMarkdown: autoral.exemplo,
      pegadinhas: autoral.cuidados,
      foraDoEscopo,
      secoes,
    };
  }

  // Fallback seguro apenas para códigos futuros cadastrados dinamicamente fora dos 117 da matriz atual
  const pontosChave = dividirTopicos(h.oQueCai);
  const pegadinhas = dividirTopicos(h.errosTipicos);
  const pontosFinais = pontosChave.length ? pontosChave : [h.descricao];
  const dicaDeOuro =
    h.estrategiaDidatica ??
    (h.disciplina === "MATEMATICA"
      ? "Leia o comando com calma, separe os dados importantes e confira sua conta antes de marcar."
      : "Volte sempre ao texto para confirmar cada pista antes de escolher sua resposta.");

  const formulaFallback =
    h.disciplina === "MATEMATICA"
      ? ["Passo 1: ler o comando → Passo 2: separar os dados → Passo 3: conferir o resultado"]
      : ["Passo 1: ler texto e título → Passo 2: achar pistas → Passo 3: confirmar na pergunta"];

  const exemploFallback =
    h.disciplina === "MATEMATICA"
      ? "**Como resolver passo a passo:** leia primeiro o que a questão pede, organize os dados úteis no rascunho e faça a prova real antes de confirmar."
      : "**Como analisar o texto:** observe o título, volte ao trecho ligado à pergunta e descarte alternativas sem apoio no texto.";

  const secoes: SecaoTeoria[] = [
    {
      numero: 1,
      badge: "1. Entenda o Conceito",
      titulo: tituloCurto,
      resumo: h.descricao,
      lista: pontosFinais,
      dica: dicaDeOuro,
      textoBusca: `${tituloCurto} ${h.codigo} ${h.descricao} ${pontosFinais.join(" ")} ${dicaDeOuro}`,
    },
    {
      numero: 2,
      badge: "2. Esquema e Exemplo Resolvido",
      titulo: h.disciplina === "MATEMATICA" ? "Como pensar e resolver passo a passo" : "Como ler e acertar na prova",
      formulaPalavras: formulaFallback,
      desenho: h.disciplina === "MATEMATICA" ? "FLUXO_PROBLEMA" : "FLUXO_LEITURA",
      exemploMarkdown: exemploFallback,
      textoBusca: `${formulaFallback.join(" ")} ${exemploFallback}`,
    },
  ];

  if (pegadinhas.length > 0 || foraDoEscopo) {
    secoes.push({
      numero: 3,
      badge: "3. Atenção às Pegadinhas",
      titulo: "Erros mais comuns (e como evitar)",
      cuidados: pegadinhas,
      dica: foraDoEscopo
        ? `Fique tranquilo: nesta etapa do SAEB não costuma cair ${foraDoEscopo.charAt(0).toLowerCase() + foraDoEscopo.slice(1)}`
        : undefined,
      textoBusca: `pegadinhas erros comuns ${pegadinhas.join(" ")} ${foraDoEscopo ?? ""}`,
    });
  }

  return {
    codigo: h.codigo,
    tituloCurto,
    tempoMin: 5,
    resumoObjetivo: h.descricao,
    dicaDeOuro,
    pontosChave: pontosFinais,
    exemploMarkdown: exemploFallback,
    pegadinhas,
    foraDoEscopo,
    secoes,
  };
}
