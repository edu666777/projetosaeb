/**
 * Feedback sonoro educativo opcional (Web Audio API, 0 KB, funciona offline).
 * Volume baixo para não assustar e fácil de silenciar na sala de aula.
 */

export const CHAVE_SOM = "saeb_som_ativo";

export function lerSomAtivo(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(CHAVE_SOM) !== "0";
  } catch {
    return true;
  }
}

export function salvarSomAtivo(ativo: boolean) {
  try {
    localStorage.setItem(CHAVE_SOM, ativo ? "1" : "0");
  } catch {}
}

export function tocarSom(tipo: "acerto" | "erro" | "conquista") {
  if (typeof window === "undefined" || !lerSomAtivo()) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const agora = ctx.currentTime;

    const nota = (freq: number, inicio: number, duracao: number, ganho = 0.08, forma: OscillatorType = "sine") => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = forma;
      osc.frequency.setValueAtTime(freq, agora + inicio);
      g.gain.setValueAtTime(0.0001, agora + inicio);
      g.gain.exponentialRampToValueAtTime(ganho, agora + inicio + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, agora + inicio + duracao);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(agora + inicio);
      osc.stop(agora + inicio + duracao + 0.02);
    };

    if (tipo === "acerto") {
      nota(523.25, 0, 0.14, 0.07); // Dó5
      nota(659.25, 0.09, 0.18, 0.08); // Mi5
    } else if (tipo === "conquista") {
      nota(523.25, 0, 0.12, 0.07);
      nota(659.25, 0.09, 0.12, 0.07);
      nota(783.99, 0.18, 0.24, 0.08); // Sol5
    } else {
      nota(330, 0, 0.15, 0.05, "triangle");
      nota(277, 0.11, 0.18, 0.05, "triangle");
    }

    setTimeout(() => ctx.close().catch(() => {}), 700);
  } catch {}
}
