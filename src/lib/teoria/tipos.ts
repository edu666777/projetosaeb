export type TipoDesenho =
  | "VALOR_POSICIONAL"
  | "RETA_NUMERICA"
  | "RETA_INTEIROS"
  | "RETA_DECIMAIS"
  | "FRACAO_BARRA"
  | "PORCENTAGEM"
  | "TRIANGULO_RETANGULO"
  | "GRAFICO_BARRAS"
  | "ANGULOS"
  | "QUADRILATEROS"
  | "PERIMETRO_AREA"
  | "AMPLIACAO_MALHA"
  | "CIRCULO_ELEMENTOS"
  | "PLANO_CARTESIANO"
  | "SOLIDOS_PLANIFICACAO"
  | "MEDIDAS_CONVERSAO"
  | "RELOGIO_TEMPO"
  | "CAUSA_CONSEQUENCIA"
  | "FATO_OPINIAO"
  | "TESE_ARGUMENTOS"
  | "COMPARAR_TEXTOS"
  | "ENREDO_NARRATIVA"
  | "FLUXO_LEITURA"
  | "FLUXO_PROBLEMA";

export type TabelaDidatica = {
  cabecalho: string[];
  linhas: string[][];
};

export type ConteudoTeoria = {
  /** Explicação direta para o aluno (define termos difíceis na primeira aparição). */
  conceito: string;
  /** Lista enxuta de 2 a 4 pontos essenciais do que o aluno precisa dominar. */
  oQueSaber: string[];
  /** Dica prática em linguagem direta ao estudante ("Dica:"). */
  dica: string;
  /** Fórmulas ou regras escritas com PALAVRAS (padrão Promover 5.0). */
  formulaPalavras: string[];
  /** Desenho SVG didático (usado somente quando ajuda a visualizar o conceito). */
  desenho?: TipoDesenho;
  /** Tabela didática opcional (ex.: conversões, conectivos, pontuação). */
  tabela?: TabelaDidatica;
  /** Exemplo resolvido passo a passo (contas conferidas ou minitexto comentado). */
  exemplo: string;
  /** Alertas de erros comuns em linguagem direta ao estudante ("Cuidado:"). */
  cuidados: string[];
};
