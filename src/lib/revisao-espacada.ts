/**
 * Motor puro de Revisão Espaçada (Leitner / curva de esquecimento de Ebbinghaus)
 * e planejamento diário para o Caderno Rumo ao SAEB.
 *
 * Sem dependências de banco ou React — 100% determinístico e testável.
 */
import type { Disciplina } from "@/db/schema";
import { diaBrasil } from "./engajamento";

const DIA_MS = 86_400_000;

/** Intervalos do Caderno de Erros: Caixa 1 (1d) -> Caixa 2 (3d) -> Caixa 3 (7d) -> Superado (15d). */
export const INTERVALOS_ERRO_DIAS = [1, 3, 7, 15] as const;

/** Intervalos de retenção de habilidades já vistas (Mini Simulado Diário). */
export const INTERVALOS_HABILIDADE_DIAS = [1, 3, 7, 14, 30] as const;

/** Diferença em dias civis (YYYY-MM-DD) entre duas datas `a - b`. */
export function diffDiasCivis(ymdA: string, ymdB: string): number {
  const [ya, ma, da] = ymdA.split("-").map(Number);
  const [yb, mb, db] = ymdB.split("-").map(Number);
  const ta = Date.UTC(ya, ma - 1, da);
  const tb = Date.UTC(yb, mb - 1, db);
  return Math.round((ta - tb) / DIA_MS);
}

/** Retorna o instante final do dia civil atual no Brasil (`America/Sao_Paulo`, UTC-3). */
export function fimDoDiaBrasil(agora: Date = new Date()): Date {
  const [y, m, d] = diaBrasil(agora).split("-").map(Number);
  // 23:59:59.999 em UTC-3 equivale a 02:59:59.999 UTC do dia seguinte
  return new Date(Date.UTC(y, m - 1, d + 1, 2, 59, 59, 999));
}

export type EstadoErro = {
  caixaRevisao: number;
  errosTotal: number;
  acertosSeguidos: number;
  superadoEm: Date | null;
};

export type ResultadoRevisaoErro = {
  caixaRevisao: number;
  intervaloDias: number;
  proximaRevisaoEm: Date;
  errosTotal: number;
  acertosSeguidos: number;
  superadoEm: Date | null;
};

/**
 * Atualiza o agendamento de uma questão no Caderno de Erros após o aluno respondê-la.
 * - Erro: volta para a Caixa 1 (revisar em 1 dia), zera sequência e remove status de superado.
 * - Acerto: avança uma caixa (`1d -> 3d -> 7d`); ao acertar na Caixa 3 (3 revisões corretas), marca como Superado ✓.
 */
export function calcularProximaRevisaoErro(
  atual: EstadoErro | null,
  correta: boolean,
  agora: Date = new Date(),
): ResultadoRevisaoErro {
  if (!correta) {
    return {
      caixaRevisao: 1,
      intervaloDias: INTERVALOS_ERRO_DIAS[0],
      proximaRevisaoEm: new Date(agora.getTime() + INTERVALOS_ERRO_DIAS[0] * DIA_MS),
      errosTotal: (atual?.errosTotal ?? 0) + 1,
      acertosSeguidos: 0,
      superadoEm: null,
    };
  }

  const caixaAtual = atual?.caixaRevisao ?? 1;
  const acertosSeguidos = (atual?.acertosSeguidos ?? 0) + 1;

  if (caixaAtual >= 3) {
    return {
      caixaRevisao: 4,
      intervaloDias: INTERVALOS_ERRO_DIAS[3],
      proximaRevisaoEm: new Date(agora.getTime() + INTERVALOS_ERRO_DIAS[3] * DIA_MS),
      errosTotal: atual?.errosTotal ?? 1,
      acertosSeguidos,
      superadoEm: agora,
    };
  }

  const novaCaixa = caixaAtual + 1;
  const intervaloDias = INTERVALOS_ERRO_DIAS[novaCaixa - 1];
  return {
    caixaRevisao: novaCaixa,
    intervaloDias,
    proximaRevisaoEm: new Date(agora.getTime() + intervaloDias * DIA_MS),
    errosTotal: atual?.errosTotal ?? 1,
    acertosSeguidos,
    superadoEm: null,
  };
}

export type ResultadoRevisaoHabilidade = {
  caixaRevisao: number;
  intervaloDias: number;
  proximaRevisaoEm: Date;
  concluirConfere: boolean;
};

/**
 * Atualiza a curva de retenção de uma habilidade após o aluno praticá-la.
 * - Se acertou >= 70%: avança no máximo 1 caixa por dia civil (evita pular de 1d para 30d na mesma sessão).
 * - Libera Confere (✓) quando atinge >= 70% e o mínimo de respostas exigido.
 * - Se acertou < 70%: volta para 1 dia para reforço rápido no Mini Simulado Diário.
 */
export function calcularProximaRevisaoHabilidade(
  caixaAtual: number,
  pctAcerto: number,
  agora: Date = new Date(),
  opcoes?: { jaPraticouHoje?: boolean; minimoRespostasAtingido?: boolean },
): ResultadoRevisaoHabilidade {
  const caixaSegura = Math.min(INTERVALOS_HABILIDADE_DIAS.length, Math.max(1, caixaAtual));
  if (pctAcerto >= 70) {
    const minimoAtingido = opcoes?.minimoRespostasAtingido ?? true;
    const novaCaixa =
      opcoes?.jaPraticouHoje || !minimoAtingido
        ? caixaSegura
        : Math.min(INTERVALOS_HABILIDADE_DIAS.length, caixaSegura + 1);
    const intervaloDias = INTERVALOS_HABILIDADE_DIAS[novaCaixa - 1];
    return {
      caixaRevisao: novaCaixa,
      intervaloDias,
      proximaRevisaoEm: new Date(agora.getTime() + intervaloDias * DIA_MS),
      concluirConfere: minimoAtingido,
    };
  }

  const intervaloDias = INTERVALOS_HABILIDADE_DIAS[0];
  return {
    caixaRevisao: 1,
    intervaloDias,
    proximaRevisaoEm: new Date(agora.getTime() + intervaloDias * DIA_MS),
    concluirConfere: false,
  };
}

/* ---------------- Mini Simulado Diário de Retenção ---------------- */

export type CandidatoRetencao = {
  itemId: string;
  habilidadeId: string;
  disciplina: Disciplina;
  proximaRevisaoHabEm: number | null;
  ultimaRespostaItemEm: number | null;
  ultimaPraticaHabEm: number | null;
  pctHab: number | null;
};

export function selecionarItensMiniSimulado(
  candidatos: CandidatoRetencao[],
  quantidade = 5,
  agoraMs: number = Date.now(),
): CandidatoRetencao[] {
  if (!candidatos.length) return [];

  const pontuar = (c: CandidatoRetencao) => {
    const atrasoDias = c.proximaRevisaoHabEm !== null ? (agoraMs - c.proximaRevisaoHabEm) / DIA_MS : 0.5;
    const vencida = atrasoDias >= 0 ? 60 + Math.min(atrasoDias, 30) * 3 : Math.max(0, 30 + atrasoDias * 2);
    const fragilidade = c.pctHab !== null ? Math.max(0, 100 - c.pctHab) * 0.45 : 25;
    const novidadeItem =
      c.ultimaRespostaItemEm === null
        ? 35
        : Math.min(30, ((agoraMs - c.ultimaRespostaItemEm) / DIA_MS) * 4);
    const tempoHab =
      c.ultimaPraticaHabEm !== null ? Math.min(20, ((agoraMs - c.ultimaPraticaHabEm) / DIA_MS) * 2) : 10;

    return vencida + fragilidade + novidadeItem + tempoHab;
  };

  const ordenados = [...candidatos].sort((a, b) => pontuar(b) - pontuar(a));
  const escolhidos: CandidatoRetencao[] = [];
  const itensUsados = new Set<string>();
  const habUsadas = new Map<string, number>();
  const discCont = { LINGUA_PORTUGUESA: 0, MATEMATICA: 0 };

  const temAmbas =
    candidatos.some((c) => c.disciplina === "LINGUA_PORTUGUESA") &&
    candidatos.some((c) => c.disciplina === "MATEMATICA");
  const limitePorDisc = temAmbas ? Math.ceil(quantidade / 2) : quantidade;

  for (const c of ordenados) {
    if (escolhidos.length >= quantidade) break;
    if (itensUsados.has(c.itemId)) continue;
    if ((habUsadas.get(c.habilidadeId) ?? 0) >= 1) continue;
    if (discCont[c.disciplina] >= limitePorDisc) continue;
    escolhidos.push(c);
    itensUsados.add(c.itemId);
    habUsadas.set(c.habilidadeId, 1);
    discCont[c.disciplina]++;
  }

  for (const c of ordenados) {
    if (escolhidos.length >= quantidade) break;
    if (itensUsados.has(c.itemId)) continue;
    if ((habUsadas.get(c.habilidadeId) ?? 0) >= 1) continue;
    escolhidos.push(c);
    itensUsados.add(c.itemId);
    habUsadas.set(c.habilidadeId, 1);
  }

  for (const c of ordenados) {
    if (escolhidos.length >= quantidade) break;
    if (itensUsados.has(c.itemId)) continue;
    escolhidos.push(c);
    itensUsados.add(c.itemId);
  }

  return escolhidos;
}

/* ---------------- Plano do Dia + Calendário da Semana ---------------- */

export type CandidatoEstudoDia = {
  id: string;
  codigo: string;
  disciplina: Disciplina;
  faixaSaebMin: number | null;
  concluida: boolean;
  teoriaLida: boolean;
  totalRespostas: number;
  pctAcerto: number | null;
};

export function escolherEstudoDoDia(
  habilidades: CandidatoEstudoDia[],
  ultimaDisciplinaEstudada: Disciplina | null,
): CandidatoEstudoDia | null {
  if (!habilidades.length) return null;

  const discPreferida: Disciplina =
    ultimaDisciplinaEstudada === "MATEMATICA" ? "LINGUA_PORTUGUESA" : "MATEMATICA";

  const ordenar = (lista: CandidatoEstudoDia[]) =>
    [...lista].sort(
      (a, b) =>
        Number(b.totalRespostas > 0 && (b.pctAcerto ?? 100) < 70) -
          Number(a.totalRespostas > 0 && (a.pctAcerto ?? 100) < 70) ||
        (a.faixaSaebMin ?? 999) - (b.faixaSaebMin ?? 999) ||
        a.codigo.localeCompare(b.codigo, "pt-BR", { numeric: true }),
    );

  const pendentesPreferida = ordenar(habilidades.filter((h) => !h.concluida && h.disciplina === discPreferida));
  if (pendentesPreferida.length) return pendentesPreferida[0];

  const pendentesQualquer = ordenar(habilidades.filter((h) => !h.concluida));
  if (pendentesQualquer.length) return pendentesQualquer[0];

  return [...habilidades].sort((a, b) => (a.pctAcerto ?? 100) - (b.pctAcerto ?? 100))[0];
}

export type DiaSemanaStatus = {
  chave: string; // YYYY-MM-DD
  sigla: string; // Seg..Dom
  estudou: boolean;
  ehHoje: boolean;
  futuro: boolean;
};

const SIGLAS_SEMANA = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"] as const;

export function montarSemanaEstudo(diasEstudados: Set<string>, hojeYmd: string): DiaSemanaStatus[] {
  const [ano, mes, dia] = hojeYmd.split("-").map(Number);
  const baseUtc = new Date(Date.UTC(ano, mes - 1, dia, 12, 0, 0));
  const dow = (baseUtc.getUTCDay() + 6) % 7;
  const segundaMs = baseUtc.getTime() - dow * DIA_MS;

  return SIGLAS_SEMANA.map((sigla, idx) => {
    const dt = new Date(segundaMs + idx * DIA_MS);
    const chave = dt.toISOString().slice(0, 10);
    return {
      chave,
      sigla,
      estudou: diasEstudados.has(chave),
      ehHoje: chave === hojeYmd,
      futuro: idx > dow,
    };
  });
}

/** Rótulo amigável baseado no dia civil no Brasil (`America/Sao_Paulo`), evitando falso "Amanhã" no turno da manhã. */
export function rotuloPrazoRevisao(proximaEm: Date, agora: Date = new Date()): { texto: string; vencida: boolean } {
  const diffDias = diffDiasCivis(diaBrasil(proximaEm), diaBrasil(agora));
  if (diffDias <= 0) {
    const diasAtras = Math.abs(diffDias);
    if (diasAtras === 0) return { texto: "Para revisar hoje", vencida: true };
    return { texto: `Vencida há ${diasAtras} ${diasAtras === 1 ? "dia" : "dias"}`, vencida: true };
  }
  if (diffDias === 1) return { texto: "Amanhã", vencida: false };
  return { texto: `Em ${diffDias} dias`, vencida: false };
}
