import type { Disciplina } from "@/db/schema";

export type UrgenciaHabilidade = "CRITICA" | "ATENCAO" | "CONSOLIDADA";

export interface HabilidadeMetrica {
  habilidadeId: string;
  codigo: string;
  descricao: string;
  disciplina: Disciplina;
  eixo: string;
  total: number;
  acertos: number;
  alunos: number;
  estrategiaDidatica: string | null;
  errosTipicos: string | null;
}

export interface HabilidadeFoco<T extends HabilidadeMetrica = HabilidadeMetrica> {
  habilidade: T;
  pctAcerto: number;
  erros: number;
  amostraPequena: boolean;
}

const LIMIAR_FOCO_PCT = 65;
const MIN_RESPOSTAS_CONFIAVEL = 3;
const MIN_ALUNOS_CONFIAVEL = 2;

export function pctSeguro(acertos: number, total: number): number {
  return total > 0 ? Math.round((acertos / total) * 100) : 0;
}

export function classificarUrgencia(pctAcerto: number): UrgenciaHabilidade {
  if (pctAcerto < 50) return "CRITICA";
  if (pctAcerto < 70) return "ATENCAO";
  return "CONSOLIDADA";
}

/**
 * Seleciona os descritores mais prioritários para a próxima aula.
 * Evita que um único erro isolado (0/1) passe à frente de habilidades em que
 * vários alunos da turma erraram com consistência.
 */
export function selecionarFocoProximaAula<T extends HabilidadeMetrica>(
  habilidades: T[],
  limite = 3,
): HabilidadeFoco<T>[] {
  const candidatas = habilidades
    .filter((h) => h.total > 0 && pctSeguro(h.acertos, h.total) < LIMIAR_FOCO_PCT)
    .map((h) => {
      const pctAcerto = pctSeguro(h.acertos, h.total);
      const erros = Math.max(0, h.total - h.acertos);
      const amostraConfiavel = h.total >= MIN_RESPOSTAS_CONFIAVEL || h.alunos >= MIN_ALUNOS_CONFIAVEL;
      return {
        habilidade: h,
        pctAcerto,
        erros,
        amostraPequena: !amostraConfiavel,
      };
    });

  candidatas.sort((a, b) => {
    // 1. Amostras confiáveis sempre têm precedência sobre erros isolados (ex.: 0/1)
    if (a.amostraPequena !== b.amostraPequena) return a.amostraPequena ? 1 : -1;
    // 2. Menor percentual de acerto primeiro
    const taxaA = a.habilidade.acertos / a.habilidade.total;
    const taxaB = b.habilidade.acertos / b.habilidade.total;
    if (Math.abs(taxaA - taxaB) > 0.001) return taxaA - taxaB;
    // 3. Mais erros absolutos (maior impacto na turma)
    if (b.erros !== a.erros) return b.erros - a.erros;
    // 4. Mais alunos afetados
    if (b.habilidade.alunos !== a.habilidade.alunos) return b.habilidade.alunos - a.habilidade.alunos;
    return a.habilidade.codigo.localeCompare(b.habilidade.codigo, "pt-BR", { numeric: true });
  });

  return candidatas.slice(0, limite);
}

/**
 * Limpa listas coladas de diários de classe / Excel / WhatsApp:
 * remove numeração inicial ("1.", "02)", "3 -"), marcadores ("-", "•", "*"),
 * espaços excedentes e linhas vazias ou curtas demais.
 */
export function normalizarListaNomes(bruto: string): string[] {
  return bruto
    .split(/\r?\n/)
    .map((linha) =>
      linha
        .trim()
        .replace(/^(?:\d+\s*[.)\-–—]\s*|[-•*–—]\s+)/, "")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter((nome) => nome.length >= 2);
}

const NOME_DISC: Record<Disciplina, string> = {
  LINGUA_PORTUGUESA: "Língua Portuguesa",
  MATEMATICA: "Matemática",
};

export function formatarRoteiroProximaAula(
  turmaNome: string,
  etapaRotulo: string,
  focos: HabilidadeFoco[],
): string {
  const linhas = [
    `Plano de Recomposição SAEB — ${turmaNome} (${etapaRotulo})`,
    "",
  ];
  focos.forEach((f, idx) => {
    const h = f.habilidade;
    linhas.push(
      `${idx + 1}. ${h.codigo} (${NOME_DISC[h.disciplina]}) — ${f.pctAcerto}% de acerto (${h.acertos}/${h.total}, ${h.alunos} ${h.alunos === 1 ? "aluno" : "alunos"})`,
    );
    linhas.push(`   Habilidade: ${h.descricao}`);
    if (h.estrategiaDidatica) {
      linhas.push(`   Em sala: ${h.estrategiaDidatica}`);
    }
    if (h.errosTipicos) {
      linhas.push(`   Atenção ao erro típico: ${h.errosTipicos}`);
    }
    linhas.push("");
  });
  return linhas.join("\n").trim();
}

export function formatarCredenciaisTexto(
  turmaNome: string,
  escolaNome: string,
  credenciais: { nome: string; login: string; senha: string }[],
): string {
  const cabecalho = `Acessos Rumo ao SAEB — ${turmaNome} (${escolaNome})`;
  const corpo = credenciais.map((c) => `• ${c.nome}\n  Usuário: ${c.login} | Senha: ${c.senha}`);
  return [cabecalho, "", ...corpo].join("\n");
}
