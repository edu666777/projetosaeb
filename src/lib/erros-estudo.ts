/**
 * Erros pedagógicos esperados e códigos de mensagem seguros para querystring (?erro=...),
 * impedindo vazamento de exceções internas ou content spoofing via URL.
 */

export const CODIGOS_ERRO_ALUNO = {
  sem_questoes: "Ainda não há questões disponíveis para essa escolha.",
  habilidade_invalida: "Conteúdo inválido para a sua etapa escolar.",
  etapa_nao_configurada: "Etapa ainda não configurada. Avise seu professor.",
  simulado_insuficiente: "Ainda não há questões suficientes para montar um simulado completo.",
  mini_simulado_bloqueado: "Conclua primeiro o Estudo do Dia para liberar o Mini Simulado de Retenção.",
  mini_simulado_disciplina: "Estude pelo menos um conteúdo dessa disciplina para liberar o Mini Simulado.",
  caderno_zerado: "Seu Caderno de Erros está zerado! Continue praticando e qualquer erro aparecerá aqui.",
  erro_generico: "Não foi possível iniciar a atividade agora. Tente novamente em instantes.",
} as const;

export type CodigoErroAluno = keyof typeof CODIGOS_ERRO_ALUNO;

export class ErroEstudo extends Error {
  readonly codigo: CodigoErroAluno;

  constructor(mensagem: string, codigo: CodigoErroAluno = "erro_generico") {
    super(mensagem);
    this.name = "ErroEstudo";
    this.codigo = codigo;
  }
}

export function resolverMensagemErroAluno(codigo?: string | null): string | null {
  if (!codigo) return null;
  if (codigo in CODIGOS_ERRO_ALUNO) {
    return CODIGOS_ERRO_ALUNO[codigo as CodigoErroAluno];
  }
  return null;
}
