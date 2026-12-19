/**
 * Motor puro da Trilha Rumo ao SAEB (estilo caminho gamificado, pedagogicamente alinhado).
 *
 * Princípios:
 *  - Organiza os descritores em Unidades temáticas coerentes com os eixos do SAEB/BNCC.
 *  - Ordena as estações dentro de cada unidade da faixa SAEB mais acessível para a mais avançada.
 *  - Guia o aluno com uma "Próxima estação" clara, mas SEM travar acesso (professores podem
 *    direcionar a turma para qualquer descritor em aula).
 *  - Converte a taxa de acerto de cada habilidade em 0..3 estrelas (motivador e legível).
 */
import type { Disciplina, Etapa } from "@/db/schema";

export type CorUnidade = "azul" | "esmeralda" | "violeta" | "ambar" | "teal" | "indigo";

export type StatusEstacao = "CONCLUIDA" | "REVISAR" | "ATUAL" | "PROXIMA";

export type EntradaHabilidadeTrilha = {
  id: string;
  codigo: string;
  descricao: string;
  eixo: string;
  ineditaBncc: boolean;
  faixaSaebMin: number | null;
  qtdItens: number;
  acertos: number;
  total: number;
};

export type EstacaoTrilha = EntradaHabilidadeTrilha & {
  tituloCurto: string;
  pct: number | null;
  estrelas: 0 | 1 | 2 | 3;
  status: StatusEstacao;
  ordemGlobal: number;
};

export type UnidadeTrilha = {
  numero: number;
  chave: string;
  titulo: string;
  subtitulo: string;
  cor: CorUnidade;
  concluidas: number;
  total: number;
  estrelasGanhas: number;
  estrelasMax: number;
  estacoes: EstacaoTrilha[];
};

export type MapaTrilhaDados = {
  unidades: UnidadeTrilha[];
  estacaoAtual: EstacaoTrilha | null;
  concluidas: number;
  totalEstacoes: number;
  estrelasGanhas: number;
  estrelasMax: number;
};

/** Converte desempenho da estação em 0..3 estrelas. */
export function estrelasDaEstacao(acertos: number, total: number): 0 | 1 | 2 | 3 {
  if (total <= 0) return 0;
  const p = (acertos / total) * 100;
  if (p >= 90) return 3;
  if (p >= 70) return 2;
  if (p >= 50) return 1;
  return 0;
}

/** Rótulos curtos e amigáveis para os descritores mais usados (evita texto longo embaixo do nó). */
const TITULOS_CURTOS: Record<string, string> = {
  // Matemática 5º e 9º (códigos SAEB + BNCC)
  "MATEMATICA|EF_5_ANO|D1": "Mapas e trajetos",
  "MATEMATICA|EF_5_ANO|D2": "Figuras 3D e planificações",
  "MATEMATICA|EF_5_ANO|D3": "Polígonos e ângulos",
  "MATEMATICA|EF_5_ANO|D4": "Quadriláteros",
  "MATEMATICA|EF_5_ANO|D5": "Ampliação e redução",
  "MATEMATICA|EF_5_ANO|D6": "Estimar medidas",
  "MATEMATICA|EF_5_ANO|D7": "Converter medidas",
  "MATEMATICA|EF_5_ANO|D8": "Unidades de tempo",
  "MATEMATICA|EF_5_ANO|D9": "Horários e duração",
  "MATEMATICA|EF_5_ANO|D10": "Dinheiro e trocas",
  "MATEMATICA|EF_5_ANO|D11": "Perímetro na malha",
  "MATEMATICA|EF_5_ANO|D12": "Área na malha",
  "MATEMATICA|EF_5_ANO|D13": "Valor posicional",
  "MATEMATICA|EF_5_ANO|D14": "Reta numérica",
  "MATEMATICA|EF_5_ANO|D15": "Decomposição",
  "MATEMATICA|EF_5_ANO|D16": "Forma polinomial",
  "MATEMATICA|EF_5_ANO|D17": "Adição e subtração",
  "MATEMATICA|EF_5_ANO|D18": "Multiplicação e divisão",
  "MATEMATICA|EF_5_ANO|D19": "Problemas (+/-)",
  "MATEMATICA|EF_5_ANO|D20": "Problemas (×/÷)",
  "MATEMATICA|EF_5_ANO|D21": "Fração e decimal",
  "MATEMATICA|EF_5_ANO|D22": "Decimais na reta",
  "MATEMATICA|EF_5_ANO|D23": "Compras e troco",
  "MATEMATICA|EF_5_ANO|D24": "Noção de fração",
  "MATEMATICA|EF_5_ANO|D25": "Contas com decimais",
  "MATEMATICA|EF_5_ANO|D26": "Porcentagem",
  "MATEMATICA|EF_5_ANO|D27": "Leitura de tabelas",
  "MATEMATICA|EF_5_ANO|D28": "Leitura de gráficos",
  "MATEMATICA|EF_5_ANO|BNCC-MT5-A": "Sequências e partilha",
  "MATEMATICA|EF_5_ANO|BNCC-MT5-E": "Probabilidade",
  "MATEMATICA|EF_5_ANO|BNCC-MT5-GM": "Plano cartesiano e cubos",
  "MATEMATICA|EF_5_ANO|BNCC-MT5-N": "Decimais e frações > 1",

  "MATEMATICA|EF_9_ANO|D1": "Mapas e direções",
  "MATEMATICA|EF_9_ANO|D2": "Sólidos e planificações",
  "MATEMATICA|EF_9_ANO|D3": "Triângulos",
  "MATEMATICA|EF_9_ANO|D4": "Quadriláteros",
  "MATEMATICA|EF_9_ANO|D5": "Ampliação e área",
  "MATEMATICA|EF_9_ANO|D6": "Ângulos e giros",
  "MATEMATICA|EF_9_ANO|D7": "Semelhança",
  "MATEMATICA|EF_9_ANO|D8": "Polígonos",
  "MATEMATICA|EF_9_ANO|D9": "Plano cartesiano",
  "MATEMATICA|EF_9_ANO|D10": "Teorema de Pitágoras",
  "MATEMATICA|EF_9_ANO|D11": "Círculo e raio",
  "MATEMATICA|EF_9_ANO|D12": "Perímetro e circunferência",
  "MATEMATICA|EF_9_ANO|D13": "Área de figuras",
  "MATEMATICA|EF_9_ANO|D14": "Volume de sólidos",
  "MATEMATICA|EF_9_ANO|D15": "Conversão de medidas",
  "MATEMATICA|EF_9_ANO|D16": "Inteiros na reta",
  "MATEMATICA|EF_9_ANO|D17": "Racionais na reta",
  "MATEMATICA|EF_9_ANO|D18": "Cálculos com inteiros",
  "MATEMATICA|EF_9_ANO|D19": "Problemas naturais",
  "MATEMATICA|EF_9_ANO|D20": "Problemas inteiros",
  "MATEMATICA|EF_9_ANO|D21": "Fração, decimal e %",
  "MATEMATICA|EF_9_ANO|D22": "Significados de fração",
  "MATEMATICA|EF_9_ANO|D23": "Frações equivalentes",
  "MATEMATICA|EF_9_ANO|D24": "Ordens decimais",
  "MATEMATICA|EF_9_ANO|D25": "Operações racionais",
  "MATEMATICA|EF_9_ANO|D26": "Problemas racionais",
  "MATEMATICA|EF_9_ANO|D27": "Raízes aproximadas",
  "MATEMATICA|EF_9_ANO|D28": "Porcentagem",
  "MATEMATICA|EF_9_ANO|D29": "Proporcionalidade",
  "MATEMATICA|EF_9_ANO|D30": "Expressão algébrica",
  "MATEMATICA|EF_9_ANO|D31": "Equação do 2º grau",
  "MATEMATICA|EF_9_ANO|D32": "Padrões e sequências",
  "MATEMATICA|EF_9_ANO|D33": "Equação do 1º grau",
  "MATEMATICA|EF_9_ANO|D34": "Sistemas de equações",
  "MATEMATICA|EF_9_ANO|D35": "Sistemas no gráfico",
  "MATEMATICA|EF_9_ANO|D36": "Problemas com gráficos",
  "MATEMATICA|EF_9_ANO|D37": "Tabela para gráfico",
  "MATEMATICA|EF_9_ANO|BNCC-MT9-N": "Notação científica",
  "MATEMATICA|EF_9_ANO|BNCC-MT9-A": "Função afim",
  "MATEMATICA|EF_9_ANO|BNCC-MT9-G": "Tales e semelhança",
  "MATEMATICA|EF_9_ANO|BNCC-MT9-M": "Cilindro e grandezas",
  "MATEMATICA|EF_9_ANO|BNCC-MT9-E": "Média, mediana e moda",

  // Língua Portuguesa 5º e 9º
  "LINGUA_PORTUGUESA|EF_5_ANO|D1": "Informação explícita",
  "LINGUA_PORTUGUESA|EF_5_ANO|D2": "Pronomes e retomadas",
  "LINGUA_PORTUGUESA|EF_5_ANO|D3": "Sentido de expressões",
  "LINGUA_PORTUGUESA|EF_5_ANO|D4": "Ler nas entrelinhas",
  "LINGUA_PORTUGUESA|EF_5_ANO|D5": "Tirinhas e imagens",
  "LINGUA_PORTUGUESA|EF_5_ANO|D6": "Tema do texto",
  "LINGUA_PORTUGUESA|EF_5_ANO|D7": "Conflito da história",
  "LINGUA_PORTUGUESA|EF_5_ANO|D8": "Causa e consequência",
  "LINGUA_PORTUGUESA|EF_5_ANO|D9": "Finalidade do texto",
  "LINGUA_PORTUGUESA|EF_5_ANO|D10": "Tipos de linguagem",
  "LINGUA_PORTUGUESA|EF_5_ANO|D11": "Fato ou opinião",
  "LINGUA_PORTUGUESA|EF_5_ANO|D12": "Conectivos",
  "LINGUA_PORTUGUESA|EF_5_ANO|D13": "Humor e ironia",
  "LINGUA_PORTUGUESA|EF_5_ANO|D14": "Efeito da pontuação",
  "LINGUA_PORTUGUESA|EF_5_ANO|D15": "Comparar dois textos",
  "LINGUA_PORTUGUESA|EF_5_ANO|BNCC-LP5-1": "Textos digitais",
  "LINGUA_PORTUGUESA|EF_5_ANO|BNCC-LP5-2": "Diminutivos e ênfase",
  "LINGUA_PORTUGUESA|EF_5_ANO|BNCC-LP5-3": "Produção de narrativa",

  "LINGUA_PORTUGUESA|EF_9_ANO|D1": "Informação explícita",
  "LINGUA_PORTUGUESA|EF_9_ANO|D2": "Coesão e retomadas",
  "LINGUA_PORTUGUESA|EF_9_ANO|D3": "Sentido figurado",
  "LINGUA_PORTUGUESA|EF_9_ANO|D4": "Informação implícita",
  "LINGUA_PORTUGUESA|EF_9_ANO|D5": "Charges e gráficos",
  "LINGUA_PORTUGUESA|EF_9_ANO|D6": "Tema central",
  "LINGUA_PORTUGUESA|EF_9_ANO|D7": "Tese do autor",
  "LINGUA_PORTUGUESA|EF_9_ANO|D8": "Tese e argumentos",
  "LINGUA_PORTUGUESA|EF_9_ANO|D9": "Principal vs. secundário",
  "LINGUA_PORTUGUESA|EF_9_ANO|D10": "Enredo e narrador",
  "LINGUA_PORTUGUESA|EF_9_ANO|D11": "Causa e consequência",
  "LINGUA_PORTUGUESA|EF_9_ANO|D12": "Finalidade e gênero",
  "LINGUA_PORTUGUESA|EF_9_ANO|D13": "Variação linguística",
  "LINGUA_PORTUGUESA|EF_9_ANO|D14": "Fato ou opinião",
  "LINGUA_PORTUGUESA|EF_9_ANO|D15": "Conectivos e concessão",
  "LINGUA_PORTUGUESA|EF_9_ANO|D16": "Ironia e humor",
  "LINGUA_PORTUGUESA|EF_9_ANO|D17": "Aspas e pontuação",
  "LINGUA_PORTUGUESA|EF_9_ANO|D18": "Escolha de palavras",
  "LINGUA_PORTUGUESA|EF_9_ANO|D19": "Recursos expressivos",
  "LINGUA_PORTUGUESA|EF_9_ANO|D20": "Comparar abordagens",
  "LINGUA_PORTUGUESA|EF_9_ANO|D21": "Opiniões distintas",
  "LINGUA_PORTUGUESA|EF_9_ANO|BNCC-LP9-1": "Checagem e manchetes",
  "LINGUA_PORTUGUESA|EF_9_ANO|BNCC-LP9-2": "Modalização",
  "LINGUA_PORTUGUESA|EF_9_ANO|BNCC-LP9-3": "Memes e digital",
  "LINGUA_PORTUGUESA|EF_9_ANO|BNCC-LP9-4": "Intertextualidade",
};

export function tituloCurtoHabilidade(disciplina: Disciplina, etapa: Etapa, codigo: string, descricao: string): string {
  const mapa = TITULOS_CURTOS[`${disciplina}|${etapa}|${codigo}`];
  if (mapa) return mapa;
  // Fallback elegante caso cheguem novos códigos no futuro
  const limpo = descricao.replace(/^(Identificar|Reconhecer|Resolver|Estabelecer|Calcular|Inferir|Distinguir|Ler)\s+(o|a|os|as|um|uma)?\s*/i, "");
  return limpo.length > 32 ? `${limpo.slice(0, 29).trim()}…` : limpo;
}

type DefUnidade = {
  chave: string;
  titulo: string;
  subtitulo: string;
  cor: CorUnidade;
  combina: (h: EntradaHabilidadeTrilha) => boolean;
};

const UNIDADES_MAT: DefUnidade[] = [
  {
    chave: "NUMEROS",
    titulo: "Números, Operações e Álgebra",
    subtitulo: "Cálculos, frações, porcentagem e raciocínio numérico",
    cor: "azul",
    combina: (h) => !h.ineditaBncc && /Tema III|Números|Álgebra/i.test(h.eixo),
  },
  {
    chave: "MEDIDAS",
    titulo: "Grandezas e Medidas",
    subtitulo: "Tempo, dinheiro, conversões, perímetro, área e volume",
    cor: "esmeralda",
    combina: (h) => !h.ineditaBncc && /Tema II|Grandezas/i.test(h.eixo),
  },
  {
    chave: "GEOMETRIA",
    titulo: "Espaço e Forma",
    subtitulo: "Mapas, ângulos, polígonos, sólidos e plano cartesiano",
    cor: "violeta",
    combina: (h) => !h.ineditaBncc && /Tema I\b|Espaço|Geometria/i.test(h.eixo),
  },
  {
    chave: "DADOS",
    titulo: "Tabelas e Gráficos",
    subtitulo: "Leitura e interpretação de dados do dia a dia",
    cor: "ambar",
    combina: (h) => !h.ineditaBncc && /Tema IV|Tratamento|Estatística/i.test(h.eixo),
  },
  {
    chave: "BNCC",
    titulo: "Desafios Extras (BNCC)",
    subtitulo: "Novidades da matriz atualizada do SAEB",
    cor: "teal",
    combina: (h) => h.ineditaBncc,
  },
];

const UNIDADES_LP: DefUnidade[] = [
  {
    chave: "LEITURA",
    titulo: "Leitura e Compreensão",
    subtitulo: "Localizar pistas, descobrir o tema, inferir e separar fato de opinião",
    cor: "violeta",
    combina: (h) => !h.ineditaBncc && /Tópico I\b|Procedimentos/i.test(h.eixo),
  },
  {
    chave: "GENEROS",
    titulo: "Gêneros, Imagens e Finalidade",
    subtitulo: "Para que serve cada texto, tirinhas, charges e cartazes",
    cor: "azul",
    combina: (h) => !h.ineditaBncc && /Tópico II\b|Suporte/i.test(h.eixo),
  },
  {
    chave: "COESAO",
    titulo: "Conexões e Argumentos",
    subtitulo: "Pronomes, causa e consequência, conectivos, enredo e tese",
    cor: "esmeralda",
    combina: (h) => !h.ineditaBncc && /Tópico IV\b|Coerência/i.test(h.eixo),
  },
  {
    chave: "EXPRESSAO",
    titulo: "Humor, Ironia e Pontuação",
    subtitulo: "Efeitos de sentido, escolha de palavras e recursos expressivos",
    cor: "ambar",
    combina: (h) => !h.ineditaBncc && /Tópico V\b|Expressivos/i.test(h.eixo),
  },
  {
    chave: "RELACAO",
    titulo: "Comparando Textos e Linguagens",
    subtitulo: "Diálogo entre textos, opiniões diferentes e variação linguística",
    cor: "indigo",
    combina: (h) => !h.ineditaBncc && /Tópico III\b|Tópico VI\b|Relação entre|Variação/i.test(h.eixo),
  },
  {
    chave: "BNCC",
    titulo: "Leitura Digital e Crítica (BNCC)",
    subtitulo: "Postagens, memes, checagem de notícias e intertextualidade",
    cor: "teal",
    combina: (h) => h.ineditaBncc,
  },
];

export function montarTrilha(
  habilidades: EntradaHabilidadeTrilha[],
  disciplina: Disciplina,
  etapa: Etapa,
): MapaTrilhaDados {
  const defs = disciplina === "MATEMATICA" ? UNIDADES_MAT : UNIDADES_LP;
  const alocadas = new Set<string>();
  const grupos: { def: DefUnidade; itens: EntradaHabilidadeTrilha[] }[] = [];

  for (const def of defs) {
    const itens = habilidades
      .filter((h) => !alocadas.has(h.id) && def.combina(h))
      .sort((a, b) => (a.faixaSaebMin ?? 999) - (b.faixaSaebMin ?? 999) || a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }));
    if (itens.length) {
      itens.forEach((h) => alocadas.add(h.id));
      grupos.push({ def, itens });
    }
  }

  // Fallback para qualquer habilidade fora das regras acima
  const sobras = habilidades.filter((h) => !alocadas.has(h.id));
  if (sobras.length) {
    grupos.push({
      def: { chave: "OUTROS", titulo: "Outras Habilidades", subtitulo: "Prática complementar", cor: "azul", combina: () => true },
      itens: sobras,
    });
  }

  // Achata para encontrar a "Estação Atual" (primeira que precisa de revisão ou ainda não praticada)
  const ordemPlana = grupos.flatMap((g) => g.itens);
  const primeiraNaoDominada = ordemPlana.find((h) => {
    if (h.total === 0) return true;
    return (h.acertos / h.total) * 100 < 70;
  });
  const idAtual = primeiraNaoDominada?.id ?? null;

  let ordemGlobal = 0;
  let totalConcluidas = 0;
  let totalEstrelas = 0;
  let estacaoAtual: EstacaoTrilha | null = null;

  const unidades: UnidadeTrilha[] = grupos.map((g, idx) => {
    const estacoes: EstacaoTrilha[] = g.itens.map((h) => {
      ordemGlobal++;
      const pctVal = h.total > 0 ? Math.round((h.acertos / h.total) * 100) : null;
      const estrelas = estrelasDaEstacao(h.acertos, h.total);
      const dominada = pctVal !== null && pctVal >= 70;

      let status: StatusEstacao;
      if (h.id === idAtual) status = "ATUAL";
      else if (dominada) status = "CONCLUIDA";
      else if (pctVal !== null && pctVal < 70) status = "REVISAR";
      else status = "PROXIMA";

      if (dominada) totalConcluidas++;
      totalEstrelas += estrelas;

      const estacao: EstacaoTrilha = {
        ...h,
        tituloCurto: tituloCurtoHabilidade(disciplina, etapa, h.codigo, h.descricao),
        pct: pctVal,
        estrelas,
        status,
        ordemGlobal,
      };
      if (status === "ATUAL") estacaoAtual = estacao;
      return estacao;
    });

    const concluidasUnid = estacoes.filter((e) => e.status === "CONCLUIDA").length;
    const estrelasUnid = estacoes.reduce((s, e) => s + e.estrelas, 0);

    return {
      numero: idx + 1,
      chave: g.def.chave,
      titulo: g.def.titulo,
      subtitulo: g.def.subtitulo,
      cor: g.def.cor,
      concluidas: concluidasUnid,
      total: estacoes.length,
      estrelasGanhas: estrelasUnid,
      estrelasMax: estacoes.length * 3,
      estacoes,
    };
  });

  return {
    unidades,
    estacaoAtual,
    concluidas: totalConcluidas,
    totalEstacoes: ordemGlobal,
    estrelasGanhas: totalEstrelas,
    estrelasMax: ordemGlobal * 3,
  };
}
