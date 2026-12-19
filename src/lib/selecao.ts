/**
 * Seleção de itens — funções puras (testáveis), sem acesso a banco.
 */

export type Candidato = {
  id: string;
  bSaeb: number;
  nivelDificuldade: "FACIL" | "MEDIO" | "DIFICIL";
  habilidadePrincipalId: string;
  /** histórico do aluno com o item */
  vezesRespondido: number;
  ultimaCorreta: boolean | null;
  ultimaRespostaEm: number | null; // epoch ms
};

function embaralhar<T>(arr: T[], rnd: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Próximo item do treino:
 *  1) itens nunca respondidos, mais próximos da proficiência atual (zona de desenvolvimento);
 *  2) itens que o aluno errou da última vez (revisão);
 *  3) itens acertados há mais tempo (repetição espaçada simples).
 */
export function escolherProximoItemTreino(
  candidatos: Candidato[],
  proficienciaAtual: number,
  rnd: () => number = Math.random,
): Candidato | null {
  if (!candidatos.length) return null;
  const nunca = candidatos.filter((c) => c.vezesRespondido === 0);
  if (nunca.length) {
    // ordena pela distância até um alvo um pouco acima da proficiência, com ruído para variar
    const alvo = proficienciaAtual + 10;
    const comChave = nunca.map((c) => ({ c, k: Math.abs(c.bSaeb - alvo) + rnd() * 25 }));
    comChave.sort((x, y) => x.k - y.k);
    return comChave[0].c;
  }
  const errados = candidatos.filter((c) => c.ultimaCorreta === false);
  if (errados.length) return [...errados].sort((x, y) => (x.ultimaRespostaEm ?? 0) - (y.ultimaRespostaEm ?? 0))[0];
  return [...candidatos].sort((x, y) => (x.ultimaRespostaEm ?? 0) - (y.ultimaRespostaEm ?? 0))[0];
}

/**
 * Monta um simulado de `n` itens: prioriza itens inéditos para o aluno, distribui dificuldade
 * (~25% fácil, 50% médio, 25% difícil) e evita repetir a mesma habilidade enquanto possível.
 */
export function montarSimulado(candidatos: Candidato[], n: number, rnd: () => number = Math.random): Candidato[] {
  const alvo: Record<Candidato["nivelDificuldade"], number> = {
    FACIL: Math.round(n * 0.25),
    DIFICIL: Math.round(n * 0.25),
    MEDIO: 0,
  };
  alvo.MEDIO = n - alvo.FACIL - alvo.DIFICIL;

  // inéditos primeiro (embaralhados), depois os menos recentes
  const pool = [
    ...embaralhar(candidatos.filter((c) => c.vezesRespondido === 0), rnd),
    ...candidatos.filter((c) => c.vezesRespondido > 0).sort((x, y) => (x.ultimaRespostaEm ?? 0) - (y.ultimaRespostaEm ?? 0)),
  ];

  const escolhidos: Candidato[] = [];
  const usados = new Set<string>();
  const habs = new Set<string>();
  const cont = { FACIL: 0, MEDIO: 0, DIFICIL: 0 };

  const passar = (aceita: (c: Candidato) => boolean) => {
    for (const c of pool) {
      if (escolhidos.length >= n) return;
      if (usados.has(c.id) || !aceita(c)) continue;
      escolhidos.push(c);
      usados.add(c.id);
      habs.add(c.habilidadePrincipalId);
      cont[c.nivelDificuldade]++;
    }
  };
  // 1ª passada: respeita cota de dificuldade e habilidade inédita no simulado
  passar((c) => cont[c.nivelDificuldade] < alvo[c.nivelDificuldade] && !habs.has(c.habilidadePrincipalId));
  // 2ª: respeita só a cota de dificuldade
  passar((c) => cont[c.nivelDificuldade] < alvo[c.nivelDificuldade]);
  // 3ª: completa com qualquer item
  passar(() => true);

  // ordem crescente de dificuldade com leve embaralhamento (como um caderno real)
  return escolhidos
    .map((c) => ({ c, k: c.bSaeb + rnd() * 40 }))
    .sort((x, y) => x.k - y.k)
    .map((x) => x.c);
}
