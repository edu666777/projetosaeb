/**
 * Efeito leve de confete em Canvas local (zero CDN externa, 100% compatível com CSP
 * e respeitando prefers-reduced-motion).
 */
export function dispararConfeteAcerto() {
  if (typeof window === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;";
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  const cores = ["#10B981", "#059669", "#34D399", "#F59E0B", "#0891B2"];
  const particulas = Array.from({ length: 42 }, (_, i) => {
    const esquerda = i % 2 === 0;
    const ang = esquerda ? -Math.PI / 3 + (Math.random() - 0.5) * 0.6 : (-2 * Math.PI) / 3 + (Math.random() - 0.5) * 0.6;
    const vel = 6 + Math.random() * 8;
    return {
      x: esquerda ? 0 : canvas.width,
      y: canvas.height * 0.62,
      vx: Math.cos(ang) * vel,
      vy: Math.sin(ang) * vel - 2,
      tam: 5 + Math.random() * 5,
      cor: cores[i % cores.length],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
    };
  });

  const inicio = performance.now();
  const duracao = 1150;

  function desenhar(agora: number) {
    if (!ctx) return;
    const progresso = (agora - inicio) / duracao;
    if (progresso >= 1) {
      canvas.remove();
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = Math.max(0, 1 - progresso * 0.9);

    for (const p of particulas) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.34;
      p.rot += p.vrot;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.cor;
      ctx.fillRect(-p.tam / 2, -p.tam / 2, p.tam, p.tam * 0.65);
      ctx.restore();
    }

    requestAnimationFrame(desenhar);
  }

  requestAnimationFrame(desenhar);
}
