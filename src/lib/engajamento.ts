/**
 * Cálculo puro de engajamento do aluno (meta diária, sequência de dias, XP e conquistas)
 * + adaptação de linguagem (microcopy) entre 5º ano e 9º ano.
 */
import type { Etapa } from "@/db/schema";

export const META_DIARIA_QUESTOES = 10;

export type ConquistaId =
  | "PRIMEIROS_PASSOS"
  | "META_DIARIA"
  | "SIMULADO_COMPLETO"
  | "MARATONISTA"
  | "LEITOR_ATENTO"
  | "MENTE_LOGICA"
  | "SEQUENCIA_3D";

export type Conquista = {
  id: ConquistaId;
  titulo: string;
  descricao: string;
  desbloqueada: boolean;
  progresso?: string;
};

export type ResumoEngajamento = {
  questoesHoje: number;
  metaDiaria: number;
  metaBatidaHoje: boolean;
  sequenciaDias: number;
  maiorSequenciaDias: number;
  totalQuestoes: number;
  totalAcertos: number;
  simuladosConcluidos: number;
  xp: number;
  nivelJornada: number;
  xpNoNivel: number;
  xpProximoNivel: number;
  conquistas: Conquista[];
};

const fmtDiaBR = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function diaBrasil(d: Date): string {
  return fmtDiaBR.format(d); // YYYY-MM-DD
}

function diaAnterior(isoDia: string): string {
  const [y, m, d] = isoDia.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - 1, 12, 0, 0));
  return dt.toISOString().slice(0, 10);
}

/** Calcula sequência ativa de dias consecutivos com prática (ativa se praticou hoje ou ontem). */
export function calcularSequencia(diasComPratica: Set<string>, hojeIso: string): number {
  let cursor = diasComPratica.has(hojeIso) ? hojeIso : diaAnterior(hojeIso);
  if (!diasComPratica.has(cursor)) return 0;
  let seq = 0;
  while (diasComPratica.has(cursor)) {
    seq++;
    cursor = diaAnterior(cursor);
  }
  return seq;
}

/** Calcula a maior sequência histórica de dias consecutivos (para conquistas permanentes). */
export function calcularMaiorSequencia(diasComPratica: Set<string>): number {
  if (!diasComPratica.size) return 0;
  let maior = 0;
  for (const dia of diasComPratica) {
    // Só inicia contagem no primeiro dia de cada bloco consecutivo (O(N))
    if (diasComPratica.has(diaAnterior(dia))) continue;
    let atual = 1;
    let [y, m, d] = dia.split("-").map(Number);
    while (true) {
      const prox = new Date(Date.UTC(y, m - 1, d + 1, 12, 0, 0)).toISOString().slice(0, 10);
      if (!diasComPratica.has(prox)) break;
      atual++;
      [y, m, d] = prox.split("-").map(Number);
    }
    if (atual > maior) maior = atual;
  }
  return maior;
}

export function calcularEngajamento(dados: {
  diasContagem: { dia: string; total: number }[];
  totalQuestoes: number;
  totalAcertos: number;
  simuladosConcluidos: number;
  lpTotal: number;
  lpAcertos: number;
  mtTotal: number;
  mtAcertos: number;
  agora?: Date;
}): ResumoEngajamento {
  const hoje = diaBrasil(dados.agora ?? new Date());
  const porDia = new Map(dados.diasContagem.map((x) => [x.dia, x.total]));
  const questoesHoje = porDia.get(hoje) ?? 0;
  const maxDia = Math.max(0, ...dados.diasContagem.map((x) => x.total));
  const diasSet = new Set(dados.diasContagem.filter((x) => x.total > 0).map((x) => x.dia));
  const sequenciaDias = calcularSequencia(diasSet, hoje);
  const maiorSequenciaDias = Math.max(sequenciaDias, calcularMaiorSequencia(diasSet));

  const xp = dados.totalQuestoes * 10 + dados.totalAcertos * 5 + dados.simuladosConcluidos * 40;
  const passoNivel = 200;
  const nivelJornada = Math.floor(xp / passoNivel) + 1;
  const xpNoNivel = xp % passoNivel;

  const lpPct = dados.lpTotal ? (dados.lpAcertos / dados.lpTotal) * 100 : 0;
  const mtPct = dados.mtTotal ? (dados.mtAcertos / dados.mtTotal) * 100 : 0;

  const conquistas: Conquista[] = [
    {
      id: "PRIMEIROS_PASSOS",
      titulo: "Primeiros passos",
      descricao: "Respondeu sua primeira questão na plataforma",
      desbloqueada: dados.totalQuestoes >= 1,
    },
    {
      id: "META_DIARIA",
      titulo: "Meta do dia batida",
      descricao: `Respondeu ${META_DIARIA_QUESTOES} ou mais questões no mesmo dia`,
      desbloqueada: maxDia >= META_DIARIA_QUESTOES,
      progresso: maxDia < META_DIARIA_QUESTOES ? `${questoesHoje}/${META_DIARIA_QUESTOES} hoje` : undefined,
    },
    {
      id: "SIMULADO_COMPLETO",
      titulo: "Ritmo de prova",
      descricao: "Finalizou um simulado completo no tempo do SAEB",
      desbloqueada: dados.simuladosConcluidos >= 1,
    },
    {
      id: "SEQUENCIA_3D",
      titulo: "Constância de ouro",
      descricao: "Praticou 3 dias seguidos",
      desbloqueada: maiorSequenciaDias >= 3,
      progresso: maiorSequenciaDias < 3 ? `${sequenciaDias}/3 dias` : undefined,
    },
    {
      id: "MARATONISTA",
      titulo: "Maratonista",
      descricao: "Chegou a 50 questões respondidas",
      desbloqueada: dados.totalQuestoes >= 50,
      progresso: dados.totalQuestoes < 50 ? `${dados.totalQuestoes}/50` : undefined,
    },
    {
      id: "LEITOR_ATENTO",
      titulo: "Leitor atento",
      descricao: "Atingiu 70% de acerto em Português (mín. 8 questões)",
      desbloqueada: dados.lpTotal >= 8 && lpPct >= 70,
    },
    {
      id: "MENTE_LOGICA",
      titulo: "Mente lógica",
      descricao: "Atingiu 70% de acerto em Matemática (mín. 8 questões)",
      desbloqueada: dados.mtTotal >= 8 && mtPct >= 70,
    },
  ];

  return {
    questoesHoje,
    metaDiaria: META_DIARIA_QUESTOES,
    metaBatidaHoje: questoesHoje >= META_DIARIA_QUESTOES,
    sequenciaDias,
    maiorSequenciaDias,
    totalQuestoes: dados.totalQuestoes,
    totalAcertos: dados.totalAcertos,
    simuladosConcluidos: dados.simuladosConcluidos,
    xp,
    nivelJornada,
    xpNoNivel,
    xpProximoNivel: passoNivel,
    conquistas,
  };
}

/** Microcopy adaptada ao perfil etário do aluno (5º ano mais lúdico/acolhedor; 9º ano mais direto/jovem). */
export function linguagemAluno(etapa: Etapa) {
  if (etapa === "EF_5_ANO") {
    return {
      acertoTitulo: "Mandou bem demais! Você acertou!",
      erroTitulo: "Quase lá! Veja a dica para não cair mais nessa:",
      resultadoExcelente: "Incrível! Você arrasou nessa atividade!",
      resultadoBom: "Muito bom! Você está evoluindo super bem!",
      resultadoIncentivo: "Bom treino! Cada erro agora é um ponto garantido na prova.",
    };
  }
  return {
    acertoTitulo: "Resposta certa! Excelente raciocínio.",
    erroTitulo: "Não foi desta vez — entenda o ponto exato para revisar:",
    resultadoExcelente: "Desempenho excelente! Você dominou a maior parte das habilidades.",
    resultadoBom: "Bom resultado! Revise os poucos erros abaixo para subir de nível.",
    resultadoIncentivo: "Treino concluído! Veja abaixo o diagnóstico de cada erro para avançar rápido.",
  };
}
