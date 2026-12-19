import { describe, expect, it } from "vitest";
import { montarMicroAula } from "../microaula";
import {
  type CandidatoEstudoDia,
  type CandidatoRetencao,
  calcularProximaRevisaoErro,
  calcularProximaRevisaoHabilidade,
  escolherEstudoDoDia,
  montarSemanaEstudo,
  rotuloPrazoRevisao,
  selecionarItensMiniSimulado,
} from "../revisao-espacada";

const BASE = new Date("2026-12-19T12:00:00Z");
const DIA = 86_400_000;

describe("calcularProximaRevisaoErro (Caderno de Erros - Revisão Espaçada)", () => {
  it("coloca novo erro na Caixa 1 (1 dia) e avança 1d -> 3d -> 7d -> Superado em 3 acertos seguidos", () => {
    const e1 = calcularProximaRevisaoErro(null, false, BASE);
    expect(e1.caixaRevisao).toBe(1);
    expect(e1.intervaloDias).toBe(1);
    expect(e1.superadoEm).toBeNull();
    expect(e1.errosTotal).toBe(1);

    // 1º acerto: sobe para Caixa 2 (3 dias)
    const e2 = calcularProximaRevisaoErro(e1, true, new Date(BASE.getTime() + DIA));
    expect(e2.caixaRevisao).toBe(2);
    expect(e2.intervaloDias).toBe(3);
    expect(e2.acertosSeguidos).toBe(1);
    expect(e2.superadoEm).toBeNull();

    // 2º acerto: sobe para Caixa 3 (7 dias)
    const e3 = calcularProximaRevisaoErro(e2, true, new Date(BASE.getTime() + 4 * DIA));
    expect(e3.caixaRevisao).toBe(3);
    expect(e3.intervaloDias).toBe(7);
    expect(e3.superadoEm).toBeNull();

    // 3º acerto: marca como Superado ✓
    const diaFim = new Date(BASE.getTime() + 11 * DIA);
    const e4 = calcularProximaRevisaoErro(e3, true, diaFim);
    expect(e4.caixaRevisao).toBe(4);
    expect(e4.superadoEm).toEqual(diaFim);

    // Se errar novamente depois de superado, reativa na Caixa 1
    const recaida = calcularProximaRevisaoErro(e4, false, new Date(BASE.getTime() + 20 * DIA));
    expect(recaida.caixaRevisao).toBe(1);
    expect(recaida.superadoEm).toBeNull();
    expect(recaida.acertosSeguidos).toBe(0);
    expect(recaida.errosTotal).toBe(2);
  });
});

describe("calcularProximaRevisaoHabilidade (Retenção & Confere)", () => {
  it("libera Confere e aumenta intervalo quando acerto >= 70%, e mantém reforço rápido (1d) abaixo de 70%", () => {
    const fraco = calcularProximaRevisaoHabilidade(2, 50, BASE);
    expect(fraco.concluirConfere).toBe(false);
    expect(fraco.caixaRevisao).toBe(1);
    expect(fraco.intervaloDias).toBe(1);

    const bom = calcularProximaRevisaoHabilidade(1, 80, BASE);
    expect(bom.concluirConfere).toBe(true);
    expect(bom.caixaRevisao).toBe(2);
    expect(bom.intervaloDias).toBe(3);

    // Mesmo dia não pode pular de caixa nem saltar de 1d para 14d em uma única sessão
    const mesmoDia = calcularProximaRevisaoHabilidade(2, 90, BASE, { jaPraticouHoje: true });
    expect(mesmoDia.caixaRevisao).toBe(2);
    expect(mesmoDia.intervaloDias).toBe(3);

    // 1 única questão respondida ainda não libera Confere automático
    const amostraCurta = calcularProximaRevisaoHabilidade(1, 100, BASE, { minimoRespostasAtingido: false });
    expect(amostraCurta.concluirConfere).toBe(false);
    expect(amostraCurta.caixaRevisao).toBe(1);
  });
});

describe("selecionarItensMiniSimulado", () => {
  it("prioriza habilidades vencidas na revisão espaçada e equilibra Português e Matemática", () => {
    const agora = BASE.getTime();
    const cands: CandidatoRetencao[] = [
      { itemId: "m1", habilidadeId: "hm1", disciplina: "MATEMATICA", proximaRevisaoHabEm: agora - 5 * DIA, ultimaRespostaItemEm: null, ultimaPraticaHabEm: agora - 6 * DIA, pctHab: 60 },
      { itemId: "m2", habilidadeId: "hm2", disciplina: "MATEMATICA", proximaRevisaoHabEm: agora - 2 * DIA, ultimaRespostaItemEm: agora - 3 * DIA, ultimaPraticaHabEm: agora - 3 * DIA, pctHab: 75 },
      { itemId: "m3", habilidadeId: "hm3", disciplina: "MATEMATICA", proximaRevisaoHabEm: agora + 4 * DIA, ultimaRespostaItemEm: agora - DIA, ultimaPraticaHabEm: agora - DIA, pctHab: 90 },
      { itemId: "p1", habilidadeId: "hp1", disciplina: "LINGUA_PORTUGUESA", proximaRevisaoHabEm: agora - 3 * DIA, ultimaRespostaItemEm: null, ultimaPraticaHabEm: agora - 4 * DIA, pctHab: 55 },
      { itemId: "p2", habilidadeId: "hp2", disciplina: "LINGUA_PORTUGUESA", proximaRevisaoHabEm: agora - DIA, ultimaRespostaItemEm: agora - 2 * DIA, ultimaPraticaHabEm: agora - 2 * DIA, pctHab: 80 },
      { itemId: "p3", habilidadeId: "hp3", disciplina: "LINGUA_PORTUGUESA", proximaRevisaoHabEm: agora + 7 * DIA, ultimaRespostaItemEm: agora - DIA, ultimaPraticaHabEm: agora - DIA, pctHab: 100 },
    ];

    const escolhidos = selecionarItensMiniSimulado(cands, 4, agora);
    expect(escolhidos).toHaveLength(4);
    expect(escolhidos.filter((x) => x.disciplina === "MATEMATICA")).toHaveLength(2);
    expect(escolhidos.filter((x) => x.disciplina === "LINGUA_PORTUGUESA")).toHaveLength(2);
    // Itens mais urgentes (vencidos + nunca vistos) devem entrar primeiro
    expect(escolhidos.map((x) => x.itemId)).toContain("m1");
    expect(escolhidos.map((x) => x.itemId)).toContain("p1");
  });
});

describe("escolherEstudoDoDia & montarSemanaEstudo", () => {
  it("alterna a disciplina e prioriza conteúdos pendentes mais acessíveis", () => {
    const lista: CandidatoEstudoDia[] = [
      { id: "m1", codigo: "D13", disciplina: "MATEMATICA", faixaSaebMin: 175, concluida: true, teoriaLida: true, totalRespostas: 3, pctAcerto: 100 },
      { id: "m2", codigo: "D15", disciplina: "MATEMATICA", faixaSaebMin: 200, concluida: false, teoriaLida: false, totalRespostas: 0, pctAcerto: null },
      { id: "p1", codigo: "D1", disciplina: "LINGUA_PORTUGUESA", faixaSaebMin: 150, concluida: false, teoriaLida: false, totalRespostas: 0, pctAcerto: null },
    ];

    // Se acabou de estudar Matemática, sugere Língua Portuguesa
    expect(escolherEstudoDoDia(lista, "MATEMATICA")?.id).toBe("p1");
    // Se acabou de estudar Português, sugere Matemática (pendente D15)
    expect(escolherEstudoDoDia(lista, "LINGUA_PORTUGUESA")?.id).toBe("m2");
  });

  it("monta a semana Seg–Dom corretamente marcando hoje e dias estudados", () => {
    const semana = montarSemanaEstudo(new Set(["2026-12-14", "2026-12-19"]), "2026-12-19"); // 2026-12-19 é sábado
    expect(semana).toHaveLength(7);
    expect(semana[0]).toMatchObject({ sigla: "Seg", chave: "2026-12-14", estudou: true, ehHoje: false });
    expect(semana[5]).toMatchObject({ sigla: "Sáb", chave: "2026-12-19", estudou: true, ehHoje: true, futuro: false });
    expect(semana[6]).toMatchObject({ sigla: "Dom", chave: "2026-12-20", estudou: false, futuro: true });
  });

  it("gera rótulo amigável de prazo vencido e futuro considerando dia civil do Brasil", () => {
    expect(rotuloPrazoRevisao(new Date(BASE.getTime() - 1000), BASE).vencida).toBe(true);
    expect(rotuloPrazoRevisao(new Date(BASE.getTime() + 3 * DIA), BASE)).toEqual({ texto: "Em 3 dias", vencida: false });

    // Item agendado para 22:00 BRT do mesmo dia civil já deve aparecer "Para revisar hoje" às 08:00 BRT
    const manhaBrt = new Date("2026-12-19T11:00:00Z"); // 08:00 BRT
    const noiteMesmoDiaBrt = new Date("2026-12-20T01:00:00Z"); // 22:00 BRT de 19/12
    expect(rotuloPrazoRevisao(noiteMesmoDiaBrt, manhaBrt)).toEqual({ texto: "Para revisar hoje", vencida: true });
  });
});

describe("montarMicroAula", () => {
  it("gera teoria estruturada estilo Promover 5.0 com fórmulas em palavras, desenho SVG e pegadinhas", () => {
    const aula = montarMicroAula({
      codigo: "D15",
      etapa: "EF_5_ANO",
      disciplina: "MATEMATICA",
      eixo: "Tema III - Números e Operações",
      descricao: "Reconhecer a decomposição de números naturais nas suas diversas ordens.",
      oQueCai: "Decomposição aditiva; Valor posicional das ordens",
      oQueNaoCai: "Potências de base 10 com expoentes negativos",
      errosTipicos: "Ignorar o zero na dezena; Somar algarismos isolados",
      estrategiaDidatica: "Escreva o quadro C-D-U acima de cada algarismo.",
    });

    expect(aula.tituloCurto).toBe("Decomposição");
    expect(aula.dicaDeOuro).toContain("guardador de vaga");
    expect(aula.pontosChave.length).toBeGreaterThanOrEqual(2);
    expect(aula.pegadinhas.length).toBeGreaterThanOrEqual(1);
    expect(aula.secoes).toHaveLength(3);
    expect(aula.secoes[1].desenho).toBe("VALOR_POSICIONAL");
    expect(aula.secoes[1].formulaPalavras?.[0]).toContain("milhares");
  });
});
