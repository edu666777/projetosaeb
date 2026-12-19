/**
 * Motor de ilustrações vetoriais (SVG paramétrico) para questões do SAEB.
 * Renderiza 15 tipos didáticos com qualidade de livro escolar, 0 KB de imagem externa
 * e acessibilidade completa (role="img" + aria-label).
 */
import { useId } from "react";
import type { IlustracaoSpec } from "@/conteudo/ilustracao";

const COR_FILL: Record<string, string> = {
  primaria: "var(--p-medium, #22d3ee)",
  secundaria: "#fed7aa",
  destaque: "#fde047",
  neutra: "#e2e8f0",
};

const COR_STROKE: Record<string, string> = {
  primaria: "var(--p-dark, #155e75)",
  secundaria: "var(--p-contrast, #c2410c)",
  destaque: "#b45309",
  neutra: "#475569",
};

const PALETA_SERIES = ["#0e7490", "#c2410c", "#7c3aed", "#059669", "#d97706", "#db2777"];

function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return "";
  const r = Math.round(n * 1000) / 1000;
  return String(r).replace(".", ",");
}

function renderRetaNumerica(spec: Extract<IlustracaoSpec, { tipo: "RETA_NUMERICA" }>) {
  const { inicio, fim, passo, subdivisoes = 1, pontos, ocultarRotulosValores = [] } = spec;
  const span = Math.max(1e-6, fim - inicio);
  const x0 = 36;
  const x1 = 384;
  const y = 72;
  const toX = (v: number) => x0 + ((v - inicio) / span) * (x1 - x0);
  const ocultos = new Set(ocultarRotulosValores.map((v) => Math.round(v * 1000)));

  const marcasMaiores: number[] = [];
  for (let v = inicio; v <= fim + passo * 1e-6 && marcasMaiores.length < 40; v += passo) {
    marcasMaiores.push(Math.round(v * 1000) / 1000);
  }
  const marcasMenores: number[] = [];
  if (subdivisoes > 1) {
    const subPasso = passo / subdivisoes;
    for (let v = inicio; v <= fim + subPasso * 1e-6 && marcasMenores.length < 160; v += subPasso) {
      marcasMenores.push(Math.round(v * 1000) / 1000);
    }
  }

  return (
    <svg className="mx-auto block w-full max-w-[440px]" viewBox="0 0 420 116" role="img" aria-label={spec.descricaoAlt}>
      <line x1={x0 - 14} y1={y} x2={x1 + 16} y2={y} stroke="#0f172a" strokeWidth="2.5" />
      <polygon points={`${x1 + 22},${y} ${x1 + 11},${y - 6} ${x1 + 11},${y + 6}`} fill="#0f172a" />
      <polygon points={`${x0 - 20},${y} ${x0 - 9},${y - 6} ${x0 - 9},${y + 6}`} fill="#0f172a" />

      {marcasMenores.map((v, i) => (
        <line key={`m-${i}`} x1={toX(v)} y1={y - 5} x2={toX(v)} y2={y + 5} stroke="#64748b" strokeWidth="1.2" />
      ))}

      {marcasMaiores.map((v, i) => {
        const x = toX(v);
        const ocultar = ocultos.has(Math.round(v * 1000));
        return (
          <g key={`M-${i}`}>
            <line x1={x} y1={y - 9} x2={x} y2={y + 9} stroke="#0f172a" strokeWidth="2.2" />
            {!ocultar && (
              <text x={x} y={y + 27} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                {fmtNum(v)}
              </text>
            )}
          </g>
        );
      })}

      {pontos.map((p, i) => {
        const x = Math.max(x0 - 6, Math.min(x1 + 6, toX(p.valor)));
        const cor = p.destaque ? "var(--p-contrast, #c2410c)" : "var(--p-dark, #155e75)";
        return (
          <g key={`p-${i}`}>
            <line x1={x} y1={y - 26} x2={x} y2={y - 8} stroke={cor} strokeWidth="2" />
            <circle cx={x} cy={y} r="5.5" fill={cor} stroke="#ffffff" strokeWidth="2" />
            <rect x={x - 16} y={y - 48} width="32" height="22" rx="6" fill={cor} stroke="#0f172a" strokeWidth="1.5" />
            <text x={x} y={y - 33} textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
              {p.rotulo}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function renderMalha(spec: Extract<IlustracaoSpec, { tipo: "MALHA_QUADRICULADA" }>, uid: string) {
  const { colunas, linhas, escalaTexto, rotulosColunas, rotulosLinhas, poligonos = [], pontos = [], setas = [] } = spec;
  const padL = rotulosLinhas?.length ? 30 : 16;
  const padT = rotulosColunas?.length ? 26 : 14;
  const cell = Math.min(34, Math.floor(330 / colunas), Math.floor(210 / linhas));
  const w = padL + colunas * cell + 16;
  const h = padT + linhas * cell + (escalaTexto ? 34 : 16);
  const setaId = `saeb-seta-${uid}`;

  const toX = (c: number) => padL + c * cell;
  const toY = (r: number) => padT + r * cell;

  return (
    <svg className="mx-auto block w-full max-w-[440px]" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={spec.descricaoAlt}>
      <defs>
        <marker id={setaId} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L7,3 L0,6 Z" fill="#c2410c" />
        </marker>
      </defs>

      <rect x={padL} y={padT} width={colunas * cell} height={linhas * cell} fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />

      {Array.from({ length: colunas + 1 }).map((_, c) => (
        <line key={`vc-${c}`} x1={toX(c)} y1={padT} x2={toX(c)} y2={padT + linhas * cell} stroke="#cbd5e1" strokeWidth="1" />
      ))}
      {Array.from({ length: linhas + 1 }).map((_, r) => (
        <line key={`hl-${r}`} x1={padL} y1={toY(r)} x2={padL + colunas * cell} y2={toY(r)} stroke="#cbd5e1" strokeWidth="1" />
      ))}

      {rotulosColunas?.slice(0, colunas).map((rot, c) => (
        <text key={`rc-${c}`} x={toX(c) + cell / 2} y={padT - 8} textAnchor="middle" fontSize="11" fontWeight="800" fill="#334155">
          {rot}
        </text>
      ))}
      {rotulosLinhas?.slice(0, linhas).map((rot, r) => (
        <text key={`rl-${r}`} x={padL - 10} y={toY(r) + cell / 2 + 4} textAnchor="end" fontSize="11" fontWeight="800" fill="#334155">
          {rot}
        </text>
      ))}

      {poligonos.map((poly, idx) => {
        const pts = poly.vertices.map(([x, y]) => `${toX(x)},${toY(y)}`).join(" ");
        const cx = poly.vertices.reduce((s, [x]) => s + toX(x), 0) / poly.vertices.length;
        const cy = poly.vertices.reduce((s, [, y]) => s + toY(y), 0) / poly.vertices.length;
        const fill = COR_FILL[poly.cor ?? "primaria"] ?? COR_FILL.primaria;
        const stroke = COR_STROKE[poly.cor ?? "primaria"] ?? COR_STROKE.primaria;
        return (
          <g key={`poly-${idx}`}>
            <polygon points={pts} fill={fill} fillOpacity="0.55" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
            {poly.rotulo && (
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f172a">
                {poly.rotulo}
              </text>
            )}
          </g>
        );
      })}

      {setas.map((s, idx) => (
        <line
          key={`seta-${idx}`}
          x1={toX(s.de[0])}
          y1={toY(s.de[1])}
          x2={toX(s.para[0])}
          y2={toY(s.para[1])}
          stroke="#c2410c"
          strokeWidth="2.5"
          markerEnd={`url(#${setaId})`}
        />
      ))}

      {pontos.map((p, idx) => (
        <g key={`pt-${idx}`}>
          <circle cx={toX(p.x)} cy={toY(p.y)} r="4.5" fill="#c2410c" stroke="#ffffff" strokeWidth="1.5" />
          <text x={toX(p.x) + 6} y={toY(p.y) - 6} fontSize="10.5" fontWeight="800" fill="#0f172a">
            {p.rotulo}
          </text>
        </g>
      ))}

      {escalaTexto && (
        <text x={w / 2} y={h - 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
          {escalaTexto}
        </text>
      )}
    </svg>
  );
}

function renderPlanoCartesiano(spec: Extract<IlustracaoSpec, { tipo: "PLANO_CARTESIANO" }>, uid: string) {
  const { xMin, xMax, yMin, yMax, passo = 1, pontos = [], retas = [], poligonos = [] } = spec;
  const clipId = `clip-plano-${uid}`;
  const xSpan = Math.max(1e-6, xMax - xMin);
  const ySpan = Math.max(1e-6, yMax - yMin);
  const pad = 34;
  const plotW = 290;
  const plotH = 220;
  const w = plotW + pad * 2;
  const h = plotH + pad * 2;
  const toX = (x: number) => pad + ((x - xMin) / xSpan) * plotW;
  const toY = (y: number) => pad + plotH - ((y - yMin) / ySpan) * plotH;

  const xs: number[] = [];
  for (let x = Math.ceil(xMin / passo) * passo; x <= xMax + passo * 1e-6 && xs.length < 25; x += passo) {
    xs.push(Math.round(x * 1000) / 1000);
  }
  const ys: number[] = [];
  for (let y = Math.ceil(yMin / passo) * passo; y <= yMax + passo * 1e-6 && ys.length < 25; y += passo) {
    ys.push(Math.round(y * 1000) / 1000);
  }

  const eixoY = Math.max(pad, Math.min(pad + plotW, toX(0)));
  const eixoX = Math.max(pad, Math.min(pad + plotH, toY(0)));

  return (
    <svg className="mx-auto block w-full max-w-[400px]" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={spec.descricaoAlt}>
      <defs>
        <clipPath id={clipId}>
          <rect x={pad} y={pad} width={plotW} height={plotH} />
        </clipPath>
      </defs>
      <rect x={pad} y={pad} width={plotW} height={plotH} fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />

      {xs.map((x) => (
        <line key={`gx-${x}`} x1={toX(x)} y1={pad} x2={toX(x)} y2={pad + plotH} stroke="#e2e8f0" strokeWidth="1" />
      ))}
      {ys.map((y) => (
        <line key={`gy-${y}`} x1={pad} y1={toY(y)} x2={pad + plotW} y2={toY(y)} stroke="#e2e8f0" strokeWidth="1" />
      ))}

      {/* Eixos */}
      <line x1={pad - 8} y1={eixoX} x2={pad + plotW + 12} y2={eixoX} stroke="#0f172a" strokeWidth="2" />
      <polygon points={`${pad + plotW + 16},${eixoX} ${pad + plotW + 8},${eixoX - 4.5} ${pad + plotW + 8},${eixoX + 4.5}`} fill="#0f172a" />
      <text x={pad + plotW + 18} y={eixoX + 4} fontSize="12" fontWeight="800" fill="#0f172a">x</text>

      <line x1={eixoY} y1={pad + plotH + 8} x2={eixoY} y2={pad - 12} stroke="#0f172a" strokeWidth="2" />
      <polygon points={`${eixoY},${pad - 16} ${eixoY - 4.5},${pad - 8} ${eixoY + 4.5},${pad - 8}`} fill="#0f172a" />
      <text x={eixoY - 12} y={pad - 10} fontSize="12" fontWeight="800" fill="#0f172a">y</text>

      {xs.map((x) =>
        x === 0 && xMin < 0 ? null : (
          <text key={`tx-${x}`} x={toX(x)} y={Math.min(pad + plotH + 15, eixoX + 15)} textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            {fmtNum(x)}
          </text>
        ),
      )}
      {ys.map((y) =>
        y === 0 && yMin < 0 ? null : (
          <text key={`ty-${y}`} x={Math.max(pad - 6, eixoY - 7)} y={toY(y) + 3.5} textAnchor="end" fontSize="10" fontWeight="700" fill="#475569">
            {fmtNum(y)}
          </text>
        ),
      )}

      <g clipPath={`url(#${clipId})`}>
        {poligonos.map((poly, idx) => (
          <polygon
            key={`cp-${idx}`}
            points={poly.vertices.map(([x, y]) => `${toX(x)},${toY(y)}`).join(" ")}
            fill={COR_FILL[poly.cor ?? "secundaria"]}
            fillOpacity="0.45"
            stroke={COR_STROKE[poly.cor ?? "secundaria"]}
            strokeWidth="2.2"
          />
        ))}
        {retas.map((r, idx) => {
          const stroke = COR_STROKE[r.cor ?? (idx === 0 ? "primaria" : "secundaria")] ?? PALETA_SERIES[idx % PALETA_SERIES.length];
          const y1 = r.a * xMin + r.b;
          const y2 = r.a * xMax + r.b;
          return (
            <line
              key={`rl-${idx}`}
              x1={toX(xMin)}
              y1={toY(y1)}
              x2={toX(xMax)}
              y2={toY(y2)}
              stroke={stroke}
              strokeWidth="2.5"
            />
          );
        })}
      </g>

      {pontos.map((p, idx) => {
        const px = toX(p.x);
        const py = toY(p.y);
        return (
          <g key={`cpt-${idx}`}>
            <line x1={px} y1={py} x2={px} y2={eixoX} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
            <line x1={px} y1={py} x2={eixoY} y2={py} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx={px} cy={py} r="4.5" fill="#c2410c" stroke="#ffffff" strokeWidth="1.5" />
            <text x={px + 7} y={py - 6} fontSize="11" fontWeight="800" fill="#0f172a">
              {p.rotulo}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function renderFiguraGeometrica(spec: Extract<IlustracaoSpec, { tipo: "FIGURA_GEOMETRICA" }>) {
  const { variante, medidas = {} } = spec;
  return (
    <svg className="mx-auto block w-full max-w-[360px]" viewBox="0 0 340 190" role="img" aria-label={spec.descricaoAlt}>
      {variante === "TRIANGULO_RETANGULO" && (
        <g>
          <polygon points="70,152 260,152 70,36" fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="70" y="136" width="16" height="16" fill="none" stroke="#c2410c" strokeWidth="2" />
          <circle cx="78" cy="144" r="1.8" fill="#c2410c" />
          {medidas.base && <text x="165" y="173" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">{medidas.base}</text>}
          {medidas.altura && <text x="58" y="98" textAnchor="end" fontSize="13" fontWeight="800" fill="#0f172a">{medidas.altura}</text>}
          {medidas.hipotenusa && <text x="182" y="82" fontSize="13" fontWeight="800" fill="#c2410c">{medidas.hipotenusa}</text>}
        </g>
      )}

      {variante === "TRIANGULO" && (
        <g>
          <polygon points="65,154 275,154 170,34" fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          {medidas.altura && (
            <>
              <line x1="170" y1="34" x2="170" y2="154" stroke="#c2410c" strokeWidth="1.8" strokeDasharray="5 4" />
              <text x="178" y="104" fontSize="12" fontWeight="800" fill="#c2410c">{medidas.altura}</text>
            </>
          )}
          {medidas.base && <text x="170" y="174" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">{medidas.base}</text>}
          {medidas.ladoA && <text x="106" y="88" textAnchor="end" fontSize="12" fontWeight="800" fill="#0f172a">{medidas.ladoA}</text>}
          {medidas.ladoB && <text x="234" y="88" fontSize="12" fontWeight="800" fill="#0f172a">{medidas.ladoB}</text>}
          {medidas.angulo1 && <text x="170" y="64" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#155e75">{medidas.angulo1}</text>}
          {medidas.angulo2 && <text x="95" y="146" fontSize="11.5" fontWeight="800" fill="#155e75">{medidas.angulo2}</text>}
          {medidas.angulo3 && <text x="245" y="146" textAnchor="end" fontSize="11.5" fontWeight="800" fill="#155e75">{medidas.angulo3}</text>}
        </g>
      )}

      {(variante === "RETANGULO" || variante === "QUADRADO") && (
        <g>
          <rect
            x={variante === "QUADRADO" ? 112 : 65}
            y={variante === "QUADRADO" ? 36 : 38}
            width={variante === "QUADRADO" ? 116 : 210}
            height={variante === "QUADRADO" ? 116 : 112}
            fill="var(--p-light, #cffafe)"
            stroke="#0f172a"
            strokeWidth="2.5"
          />
          {(medidas.base ?? medidas.lado) && (
            <text x="170" y="172" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">
              {medidas.base ?? medidas.lado}
            </text>
          )}
          {(medidas.altura ?? (variante === "QUADRADO" ? medidas.lado : undefined)) && (
            <text x={variante === "QUADRADO" ? 238 : 285} y="98" fontSize="13" fontWeight="800" fill="#0f172a">
              {medidas.altura ?? medidas.lado}
            </text>
          )}
        </g>
      )}

      {variante === "TRAPEZIO" && (
        <g>
          <polygon points="55,150 285,150 240,44 100,44" fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          {medidas.altura && (
            <>
              <line x1="100" y1="44" x2="100" y2="150" stroke="#c2410c" strokeWidth="1.8" strokeDasharray="5 4" />
              <text x="108" y="102" fontSize="12" fontWeight="800" fill="#c2410c">{medidas.altura}</text>
            </>
          )}
          {medidas.baseMenor && <text x="170" y="34" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0f172a">{medidas.baseMenor}</text>}
          {medidas.base && <text x="170" y="172" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0f172a">{medidas.base}</text>}
        </g>
      )}

      {variante === "PARALELOGRAMO" && (
        <g>
          <polygon points="60,148 245,148 285,44 100,44" fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          {medidas.altura && (
            <>
              <line x1="100" y1="44" x2="100" y2="148" stroke="#c2410c" strokeWidth="1.8" strokeDasharray="5 4" />
              <text x="108" y="100" fontSize="12" fontWeight="800" fill="#c2410c">{medidas.altura}</text>
            </>
          )}
          {medidas.base && <text x="155" y="170" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">{medidas.base}</text>}
          {medidas.lado && <text x="275" y="100" fontSize="12" fontWeight="800" fill="#0f172a">{medidas.lado}</text>}
        </g>
      )}

      {variante === "LOSANGO" && (
        <g>
          <polygon points="170,24 276,95 170,166 64,95" fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
          {(medidas.diagonalMaior || medidas.diagonalMenor) && (
            <>
              <line x1="64" y1="95" x2="276" y2="95" stroke="#c2410c" strokeWidth="1.6" strokeDasharray="5 4" />
              <line x1="170" y1="24" x2="170" y2="166" stroke="#155e75" strokeWidth="1.6" strokeDasharray="5 4" />
            </>
          )}
          {medidas.diagonalMaior && <text x="220" y="88" fontSize="12" fontWeight="800" fill="#c2410c">{medidas.diagonalMaior}</text>}
          {medidas.diagonalMenor && <text x="176" y="60" fontSize="12" fontWeight="800" fill="#155e75">{medidas.diagonalMenor}</text>}
          {medidas.lado && <text x="234" y="54" fontSize="12" fontWeight="800" fill="#0f172a">{medidas.lado}</text>}
        </g>
      )}

      {variante === "CIRCUNFERENCIA" && (
        <g>
          <circle cx="170" cy="95" r="66" fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="170" cy="95" r="3.5" fill="#0f172a" />
          <text x="160" y="110" fontSize="12" fontWeight="800" fill="#0f172a">O</text>
          {medidas.diametro ? (
            <>
              <line x1="104" y1="95" x2="236" y2="95" stroke="#c2410c" strokeWidth="2.2" />
              <text x="170" y="87" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#c2410c">{medidas.diametro}</text>
            </>
          ) : (
            <>
              <line x1="170" y1="95" x2="236" y2="95" stroke="#c2410c" strokeWidth="2.2" />
              {medidas.raio && <text x="203" y="87" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#c2410c">{medidas.raio}</text>}
            </>
          )}
        </g>
      )}

      {variante === "PARALELAS_TRANSVERSAL" && (
        <g>
          <line x1="40" y1="62" x2="300" y2="62" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="40" y1="132" x2="300" y2="132" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="125" y1="20" x2="215" y2="174" stroke="#c2410c" strokeWidth="2.5" />
          <text x="306" y="66" fontSize="12" fontWeight="800" fill="#0f172a">r</text>
          <text x="306" y="136" fontSize="12" fontWeight="800" fill="#0f172a">s</text>
          <text x="222" y="174" fontSize="12" fontWeight="800" fill="#c2410c">t</text>
          {medidas.angulo1 && <text x="164" y="54" fontSize="12.5" fontWeight="800" fill="#155e75">{medidas.angulo1}</text>}
          {medidas.angulo2 && <text x="204" y="124" fontSize="12.5" fontWeight="800" fill="#c2410c">{medidas.angulo2}</text>}
        </g>
      )}

      {variante === "POLIGONO_REGULAR" && (() => {
        const n = Math.min(10, Math.max(3, medidas.ladosN ?? 6));
        const r = 64;
        const pts = Array.from({ length: n }, (_, i) => {
          const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
          return `${(170 + r * Math.cos(ang)).toFixed(1)},${(95 + r * Math.sin(ang)).toFixed(1)}`;
        }).join(" ");
        return (
          <g>
            <polygon points={pts} fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
            {medidas.lado && <text x="170" y="176" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">lado = {medidas.lado}</text>}
            {medidas.angulo1 && <text x="170" y="100" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#c2410c">{medidas.angulo1}</text>}
          </g>
        );
      })()}

      {variante === "ANGULO_GIRO" && (() => {
        const graus = medidas.graus ?? 50;
        const rad = (graus * Math.PI) / 180;
        const vx = graus > 95 ? 170 : 105;
        const vy = 148;
        const len = 115;
        const x2 = vx + Math.cos(rad) * len;
        const y2 = vy - Math.sin(rad) * len;
        const arcR = 44;
        const ax2 = vx + Math.cos(rad) * arcR;
        const ay2 = vy - Math.sin(rad) * arcR;
        const largeArc = graus > 180 ? 1 : 0;
        const labelRad = rad / 2;
        const lx = vx + Math.cos(labelRad) * (arcR + 20);
        const ly = vy - Math.sin(labelRad) * (arcR + 20);
        const ehReto = Math.abs(graus - 90) < 0.5;
        return (
          <g>
            <line x1={vx} y1={vy} x2={vx + len} y2={vy} stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
            <line x1={vx} y1={vy} x2={x2.toFixed(1)} y2={y2.toFixed(1)} stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx={vx} cy={vy} r="3.5" fill="#0f172a" />
            {ehReto ? (
              <>
                <rect x={vx} y={vy - 20} width="20" height="20" fill="none" stroke="#c2410c" strokeWidth="2.2" />
                <circle cx={vx + 10} cy={vy - 10} r="2" fill="#c2410c" />
              </>
            ) : (
              <path
                d={`M ${vx + arcR},${vy} A ${arcR},${arcR} 0 ${largeArc},0 ${ax2.toFixed(1)},${ay2.toFixed(1)}`}
                fill="none"
                stroke="#c2410c"
                strokeWidth="2.5"
              />
            )}
            {medidas.angulo1 && (
              <text x={lx.toFixed(1)} y={ly.toFixed(1)} textAnchor="middle" fontSize="13" fontWeight="800" fill="#c2410c">
                {medidas.angulo1}
              </text>
            )}
          </g>
        );
      })()}
    </svg>
  );
}

function renderSolido(spec: Extract<IlustracaoSpec, { tipo: "SOLIDO_PLANIFICACAO" }>) {
  const { solido, mostrarPlanificacao = false, dimensoes = {}, camadasCubos } = spec;

  if (mostrarPlanificacao) {
    return (
      <svg className="mx-auto block w-full max-w-[360px]" viewBox="0 0 340 185" role="img" aria-label={spec.descricaoAlt}>
        {solido === "CUBO" && (
          <g fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2">
            <rect x="125" y="16" width="44" height="44" />
            <rect x="81" y="60" width="44" height="44" />
            <rect x="125" y="60" width="44" height="44" />
            <rect x="169" y="60" width="44" height="44" />
            <rect x="213" y="60" width="44" height="44" />
            <rect x="125" y="104" width="44" height="44" />
          </g>
        )}
        {solido === "PARALELEPIPEDO" && (
          <g fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2">
            <rect x="115" y="16" width="70" height="36" />
            <rect x="75" y="52" width="40" height="54" />
            <rect x="115" y="52" width="70" height="54" />
            <rect x="185" y="52" width="40" height="54" />
            <rect x="225" y="52" width="70" height="54" />
            <rect x="115" y="106" width="70" height="36" />
          </g>
        )}
        {solido === "PIRAMIDE_QUADRANGULAR" && (
          <g fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round">
            <rect x="145" y="68" width="50" height="50" fill="var(--p-medium, #22d3ee)" fillOpacity="0.45" />
            <polygon points="145,68 195,68 170,18" />
            <polygon points="145,118 195,118 170,168" />
            <polygon points="145,68 145,118 95,93" />
            <polygon points="195,68 195,118 245,93" />
          </g>
        )}
        {solido === "PRISMA_TRIANGULAR" && (
          <g fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round">
            <rect x="85" y="58" width="54" height="66" />
            <rect x="139" y="58" width="54" height="66" />
            <rect x="193" y="58" width="54" height="66" />
            <polygon points="139,58 193,58 166,18" fill="var(--p-medium, #22d3ee)" fillOpacity="0.45" />
            <polygon points="139,124 193,124 166,164" fill="var(--p-medium, #22d3ee)" fillOpacity="0.45" />
          </g>
        )}
        {solido === "CILINDRO" && (
          <g fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2">
            <rect x="90" y="64" width="160" height="58" />
            <circle cx="170" cy="38" r="24" fill="var(--p-medium, #22d3ee)" fillOpacity="0.45" />
            <circle cx="170" cy="148" r="24" fill="var(--p-medium, #22d3ee)" fillOpacity="0.45" />
          </g>
        )}
        {(solido === "CONE" || solido === "PILHA_CUBOS") && (
          <g fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2">
            <path d="M 170,95 L 105,36 A 88,88 0 0,1 235,36 Z" />
            <circle cx="170" cy="136" r="28" fill="var(--p-medium, #22d3ee)" fillOpacity="0.45" />
          </g>
        )}
      </svg>
    );
  }

  return (
    <svg className="mx-auto block w-full max-w-[360px]" viewBox="0 0 340 190" role="img" aria-label={spec.descricaoAlt}>
      {(solido === "CUBO" || solido === "PARALELEPIPEDO") && (
        <g>
          <polygon
            points={solido === "CUBO" ? "105,65 195,65 230,36 140,36" : "80,68 215,68 255,36 120,36"}
            fill="var(--p-medium, #22d3ee)"
            fillOpacity="0.4"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <polygon
            points={solido === "CUBO" ? "105,65 195,65 195,155 105,155" : "80,68 215,68 215,150 80,150"}
            fill="var(--p-light, #cffafe)"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <polygon
            points={solido === "CUBO" ? "195,65 230,36 230,126 195,155" : "215,68 255,36 255,118 215,150"}
            fill="#e0f2fe"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {(dimensoes.comprimento ?? dimensoes.aresta) && (
            <text x="150" y="172" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0f172a">
              {dimensoes.comprimento ?? dimensoes.aresta}
            </text>
          )}
          {dimensoes.largura && <text x="242" y="148" fontSize="12" fontWeight="800" fill="#0f172a">{dimensoes.largura}</text>}
          {dimensoes.altura && <text x={solido === "CUBO" ? 95 : 70} y="114" textAnchor="end" fontSize="12.5" fontWeight="800" fill="#c2410c">{dimensoes.altura}</text>}
        </g>
      )}

      {solido === "CILINDRO" && (
        <g>
          <path d="M 110,48 L 110,140 A 60,18 0 0,0 230,140 L 230,48" fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2.2" />
          <ellipse cx="170" cy="48" rx="60" ry="18" fill="var(--p-medium, #22d3ee)" fillOpacity="0.45" stroke="#0f172a" strokeWidth="2.2" />
          <path d="M 110,140 A 60,18 0 0,1 230,140" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />
          {dimensoes.raio && (
            <>
              <line x1="170" y1="48" x2="230" y2="48" stroke="#c2410c" strokeWidth="2" />
              <text x="200" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#c2410c">{dimensoes.raio}</text>
            </>
          )}
          {dimensoes.altura && <text x="244" y="100" fontSize="12.5" fontWeight="800" fill="#0f172a">{dimensoes.altura}</text>}
        </g>
      )}

      {solido === "CONE" && (
        <g>
          <polygon points="170,24 108,144 232,144" fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="170" cy="144" rx="62" ry="16" fill="var(--p-medium, #22d3ee)" fillOpacity="0.4" stroke="#0f172a" strokeWidth="2" />
          {dimensoes.altura && (
            <>
              <line x1="170" y1="24" x2="170" y2="144" stroke="#c2410c" strokeWidth="1.8" strokeDasharray="4 4" />
              <text x="178" y="96" fontSize="12" fontWeight="800" fill="#c2410c">{dimensoes.altura}</text>
            </>
          )}
          {dimensoes.raio && <text x="204" y="168" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">{dimensoes.raio}</text>}
        </g>
      )}

      {solido === "PIRAMIDE_QUADRANGULAR" && (
        <g>
          <polygon points="95,146 215,146 250,118 130,118" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2" />
          <polygon points="172,24 95,146 215,146" fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="172,24 215,146 250,118" fill="var(--p-medium, #22d3ee)" fillOpacity="0.4" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="172" y1="24" x2="130" y2="118" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />
        </g>
      )}

      {solido === "PRISMA_TRIANGULAR" && (
        <g>
          <polygon points="90,148 190,148 140,66" fill="var(--p-light, #cffafe)" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="190,148 255,114 205,32 140,66" fill="var(--p-medium, #22d3ee)" fillOpacity="0.4" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="90" y1="148" x2="155" y2="114" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="155" y1="114" x2="255" y2="114" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="155" y1="114" x2="205" y2="32" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />
        </g>
      )}

      {solido === "PILHA_CUBOS" && (() => {
        const camadas = camadasCubos?.length ? camadasCubos : [[3, 2], [2, 2]];
        const dx = 22;
        const dy = 11;
        const hCubo = 22;
        const cubos: { x: number; y: number; z: number }[] = [];
        camadas.forEach(([cols, prof], z) => {
          for (let py = 0; py < prof; py++) {
            for (let px = 0; px < cols; px++) {
              cubos.push({ x: px, y: py, z });
            }
          }
        });
        return (
          <g transform="translate(150, 128)">
            {cubos.map((c, i) => {
              const sx = (c.x - c.y) * dx;
              const sy = (c.x + c.y) * dy - c.z * hCubo;
              return (
                <g key={i}>
                  <polygon points={`${sx},${sy - hCubo} ${sx + dx},${sy - hCubo + dy} ${sx},${sy - hCubo + 2 * dy} ${sx - dx},${sy - hCubo + dy}`} fill="#cffafe" stroke="#0f172a" strokeWidth="1.4" />
                  <polygon points={`${sx - dx},${sy - hCubo + dy} ${sx},${sy - hCubo + 2 * dy} ${sx},${sy + 2 * dy} ${sx - dx},${sy + dy}`} fill="#67e8f9" stroke="#0f172a" strokeWidth="1.4" />
                  <polygon points={`${sx + dx},${sy - hCubo + dy} ${sx},${sy - hCubo + 2 * dy} ${sx},${sy + 2 * dy} ${sx + dx},${sy + dy}`} fill="#0891b2" fillOpacity="0.65" stroke="#0f172a" strokeWidth="1.4" />
                </g>
              );
            })}
          </g>
        );
      })()}
    </svg>
  );
}

function renderRelogios(spec: Extract<IlustracaoSpec, { tipo: "RELOGIO_ANALOGICO" }>) {
  const dois = spec.relogios.length === 2;
  const w = dois ? 360 : 190;
  return (
    <svg className="mx-auto block w-full max-w-[380px]" viewBox={`0 0 ${w} 178`} role="img" aria-label={spec.descricaoAlt}>
      {spec.relogios.map((rel, idx) => {
        const cx = dois ? (idx === 0 ? 95 : 265) : 95;
        const cy = 78;
        const r = 60;
        const angMin = ((rel.minuto / 60) * 360 - 90) * (Math.PI / 180);
        const angHora = ((((rel.hora % 12) + rel.minuto / 60) / 12) * 360 - 90) * (Math.PI / 180);

        return (
          <g key={idx}>
            <circle cx={cx} cy={cy} r={r} fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
            {Array.from({ length: 12 }, (_, i) => {
              const a = ((i * 30 - 90) * Math.PI) / 180;
              const num = i === 0 ? 12 : i;
              return (
                <g key={i}>
                  <line
                    x1={cx + (r - 6) * Math.cos(a)}
                    y1={cy + (r - 6) * Math.sin(a)}
                    x2={cx + r * Math.cos(a)}
                    y2={cy + r * Math.sin(a)}
                    stroke="#0f172a"
                    strokeWidth="2"
                  />
                  <text
                    x={cx + (r - 16) * Math.cos(a)}
                    y={cy + (r - 16) * Math.sin(a) + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="800"
                    fill="#0f172a"
                  >
                    {num}
                  </text>
                </g>
              );
            })}
            <line
              x1={cx}
              y1={cy}
              x2={cx + 32 * Math.cos(angHora)}
              y2={cy + 32 * Math.sin(angHora)}
              stroke="#0f172a"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <line
              x1={cx}
              y1={cy}
              x2={cx + 46 * Math.cos(angMin)}
              y2={cy + 46 * Math.sin(angMin)}
              stroke="#c2410c"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <circle cx={cx} cy={cy} r="4" fill="#0f172a" />
            {rel.legenda && (
              <text x={cx} y="162" textAnchor="middle" fontSize="12" fontWeight="800" fill="#155e75">
                {rel.legenda}
              </text>
            )}
          </g>
        );
      })}
      {dois && (
        <text x="180" y="84" textAnchor="middle" fontSize="20" fontWeight="900" fill="#64748b">→</text>
      )}
    </svg>
  );
}

function renderGraficoColunas(spec: Extract<IlustracaoSpec, { tipo: "GRAFICO_COLUNAS" }>) {
  const { titulo, eixoY, categorias, series, valorMax } = spec;
  const maxVal = Math.max(1, valorMax ?? Math.max(...series.flatMap((s) => s.valores)) * 1.15);
  const padL = 44;
  const padR = 16;
  const padT = 36;
  const padB = series.length > 1 ? 56 : 36;
  const plotW = 360;
  const plotH = 150;
  const w = padL + plotW + padR;
  const h = padT + plotH + padB;
  const groupW = plotW / categorias.length;
  const barW = Math.min(34, (groupW - 14) / series.length);

  return (
    <svg className="mx-auto block w-full max-w-[440px]" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={spec.descricaoAlt}>
      <text x={w / 2} y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">{titulo}</text>
      {[0, 0.25, 0.5, 0.75, 1].map((f, i) => {
        const y = padT + plotH * (1 - f);
        const val = Math.round(maxVal * f);
        return (
          <g key={i}>
            <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke={i === 0 ? "#0f172a" : "#e2e8f0"} strokeWidth={i === 0 ? 1.8 : 1} />
            <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="10" fontWeight="700" fill="#475569">{val}</text>
          </g>
        );
      })}
      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#0f172a" strokeWidth="1.8" />
      {eixoY && (
        <text x="12" y={padT + plotH / 2} textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569" transform={`rotate(-90 12 ${padT + plotH / 2})`}>
          {eixoY}
        </text>
      )}

      {categorias.map((cat, cIdx) => {
        const gx = padL + cIdx * groupW + (groupW - barW * series.length - (series.length - 1) * 4) / 2;
        return (
          <g key={cIdx}>
            {series.map((ser, sIdx) => {
              const v = ser.valores[cIdx] ?? 0;
              const bh = (v / maxVal) * plotH;
              const bx = gx + sIdx * (barW + 4);
              const by = padT + plotH - bh;
              return (
                <g key={sIdx}>
                  <rect x={bx} y={by} width={barW} height={bh} rx="4" fill={PALETA_SERIES[sIdx % PALETA_SERIES.length]} stroke="#0f172a" strokeWidth="1.4" />
                  <text x={bx + barW / 2} y={by - 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">
                    {fmtNum(v)}
                  </text>
                </g>
              );
            })}
            <text x={padL + cIdx * groupW + groupW / 2} y={padT + plotH + 16} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">
              {cat}
            </text>
          </g>
        );
      })}

      {series.length > 1 && (
        <g transform={`translate(${padL}, ${h - 14})`}>
          {series.map((s, i) => (
            <g key={i} transform={`translate(${i * 120}, 0)`}>
              <rect x="0" y="-10" width="12" height="12" rx="3" fill={PALETA_SERIES[i % PALETA_SERIES.length]} stroke="#0f172a" strokeWidth="1" />
              <text x="17" y="0" fontSize="10.5" fontWeight="700" fill="#334155">{s.nome}</text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

function renderGraficoLinhas(spec: Extract<IlustracaoSpec, { tipo: "GRAFICO_LINHAS" }>) {
  const { titulo, eixoY, categorias, series } = spec;
  const todos = series.flatMap((s) => s.valores);
  const minVal = Math.min(0, ...todos);
  const maxVal = Math.max(minVal + 1, ...todos);
  const span = maxVal - minVal;
  const padL = 44;
  const padR = 20;
  const padT = 36;
  const padB = series.length > 1 ? 54 : 36;
  const plotW = 356;
  const plotH = 148;
  const w = padL + plotW + padR;
  const h = padT + plotH + padB;
  const toX = (i: number) => padL + (categorias.length > 1 ? (i / (categorias.length - 1)) * plotW : plotW / 2);
  const toY = (v: number) => padT + plotH - ((v - minVal) / span) * plotH;

  return (
    <svg className="mx-auto block w-full max-w-[440px]" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={spec.descricaoAlt}>
      <text x={w / 2} y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">{titulo}</text>
      {[0, 0.25, 0.5, 0.75, 1].map((f, i) => {
        const y = padT + plotH * (1 - f);
        return (
          <g key={i}>
            <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke={i === 0 ? "#0f172a" : "#e2e8f0"} strokeWidth={i === 0 ? 1.8 : 1} />
            <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="10" fontWeight="700" fill="#475569">
              {fmtNum(Math.round((minVal + span * f) * 10) / 10)}
            </text>
          </g>
        );
      })}
      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#0f172a" strokeWidth="1.8" />
      {eixoY && (
        <text x="12" y={padT + plotH / 2} textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569" transform={`rotate(-90 12 ${padT + plotH / 2})`}>
          {eixoY}
        </text>
      )}
      {categorias.map((c, i) => (
        <text key={i} x={toX(i)} y={padT + plotH + 16} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">{c}</text>
      ))}
      {series.map((ser, sIdx) => {
        const cor = PALETA_SERIES[sIdx % PALETA_SERIES.length];
        const pts = ser.valores.map((v, i) => `${toX(i)},${toY(v)}`).join(" ");
        return (
          <g key={sIdx}>
            <polyline points={pts} fill="none" stroke={cor} strokeWidth="2.8" strokeLinejoin="round" />
            {ser.valores.map((v, i) => (
              <g key={i}>
                <circle cx={toX(i)} cy={toY(v)} r="4" fill={cor} stroke="#ffffff" strokeWidth="1.5" />
                <text x={toX(i)} y={toY(v) - 8} textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">
                  {fmtNum(v)}
                </text>
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function renderGraficoSetores(spec: Extract<IlustracaoSpec, { tipo: "GRAFICO_SETORES" }>) {
  const { titulo, fatias } = spec;
  const total = Math.max(1e-6, fatias.reduce((s, f) => s + f.valor, 0));
  const cx = 108;
  const cy = 112;
  const r = 70;
  let angAcum = -Math.PI / 2;

  const arcos = fatias.map((f, idx) => {
    const frac = f.valor / total;
    const angFim = angAcum + frac * 2 * Math.PI;
    const x1 = cx + r * Math.cos(angAcum);
    const y1 = cy + r * Math.sin(angAcum);
    const x2 = cx + r * Math.cos(angFim);
    const y2 = cy + r * Math.sin(angFim);
    const largeArc = frac > 0.5 ? 1 : 0;
    const mid = (angAcum + angFim) / 2;
    const lx = cx + r * 0.62 * Math.cos(mid);
    const ly = cy + r * 0.62 * Math.sin(mid);
    const d = `M ${cx},${cy} L ${x1.toFixed(1)},${y1.toFixed(1)} A ${r},${r} 0 ${largeArc},1 ${x2.toFixed(1)},${y2.toFixed(1)} Z`;
    angAcum = angFim;
    return { d, lx, ly, pct: Math.round(frac * 100), cor: PALETA_SERIES[idx % PALETA_SERIES.length], fatia: f };
  });

  return (
    <svg className="mx-auto block w-full max-w-[420px]" viewBox="0 0 400 200" role="img" aria-label={spec.descricaoAlt}>
      <text x="200" y="22" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">{titulo}</text>
      {arcos.map((a, i) => (
        <g key={i}>
          <path d={a.d} fill={a.cor} stroke="#ffffff" strokeWidth="2" />
          {a.pct >= 9 && (
            <text x={a.lx} y={a.ly + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
              {a.fatia.exibirPct !== false ? `${a.pct}%` : fmtNum(a.fatia.valor)}
            </text>
          )}
        </g>
      ))}
      <g transform="translate(205, 58)">
        {arcos.map((a, i) => (
          <g key={i} transform={`translate(0, ${i * 24})`}>
            <rect x="0" y="-11" width="13" height="13" rx="3" fill={a.cor} stroke="#0f172a" strokeWidth="1" />
            <text x="19" y="0" fontSize="11.5" fontWeight="700" fill="#0f172a">
              {a.fatia.rotulo} ({a.fatia.exibirPct !== false ? `${a.pct}%` : fmtNum(a.fatia.valor)})
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

function renderIconePicto(tipo: Extract<IlustracaoSpec, { tipo: "GRAFICO_PICTORICO" }>["icone"], x: number, y: number) {
  if (tipo === "ESTRELA") {
    return <polygon points={`${x},${y - 8} ${x + 2.6},${y - 2.6} ${x + 8.5},${y - 2} ${x + 4},${y + 2} ${x + 5.2},${y + 8} ${x},${y + 4.8} ${x - 5.2},${y + 8} ${x - 4},${y + 2} ${x - 8.5},${y - 2} ${x - 2.6},${y - 2.6}`} fill="#f59e0b" stroke="#0f172a" strokeWidth="1.2" />;
  }
  if (tipo === "LIVRO") {
    return (
      <g>
        <rect x={x - 7} y={y - 7} width="14" height="14" rx="2" fill="#0891b2" stroke="#0f172a" strokeWidth="1.2" />
        <line x1={x} y1={y - 7} x2={x} y2={y + 7} stroke="#ffffff" strokeWidth="1.4" />
      </g>
    );
  }
  if (tipo === "ARVORE") {
    return (
      <g>
        <rect x={x - 2} y={y + 2} width="4" height="6" fill="#92400e" />
        <circle cx={x} cy={y - 2} r="7" fill="#059669" stroke="#0f172a" strokeWidth="1.2" />
      </g>
    );
  }
  if (tipo === "PESSOA") {
    return (
      <g>
        <circle cx={x} cy={y - 5} r="3.5" fill="#7c3aed" stroke="#0f172a" strokeWidth="1.1" />
        <path d={`M ${x - 6},${y + 7} A 6,6 0 0,1 ${x + 6},${y + 7} Z`} fill="#7c3aed" stroke="#0f172a" strokeWidth="1.1" />
      </g>
    );
  }
  return <circle cx={x} cy={y} r="7" fill="#0891b2" stroke="#0f172a" strokeWidth="1.2" />;
}

function renderGraficoPictorico(spec: Extract<IlustracaoSpec, { tipo: "GRAFICO_PICTORICO" }>, uid: string) {
  const { titulo, icone, valorPorIcone, unidade, linhas } = spec;
  const h = 58 + linhas.length * 30 + 28;
  return (
    <svg className="mx-auto block w-full max-w-[440px]" viewBox={`0 0 420 ${h}`} role="img" aria-label={spec.descricaoAlt}>
      <text x="210" y="22" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">{titulo}</text>
      {linhas.map((l, idx) => {
        const y = 52 + idx * 30;
        const inteiros = Math.floor(l.icones);
        const temMeio = l.icones - inteiros >= 0.4;
        return (
          <g key={idx}>
            <line x1="16" y1={y + 14} x2="404" y2={y + 14} stroke="#e2e8f0" strokeWidth="1" />
            <text x="118" y={y + 4} textAnchor="end" fontSize="11.5" fontWeight="800" fill="#0f172a">{l.rotulo}</text>
            {Array.from({ length: inteiros }).map((_, j) => (
              <g key={j}>{renderIconePicto(icone, 140 + j * 24, y)}</g>
            ))}
            {temMeio && (
              <g>
                <clipPath id={`meio-${uid}-${idx}`}>
                  <rect x={140 + inteiros * 24 - 10} y={y - 10} width="10" height="20" />
                </clipPath>
                <g clipPath={`url(#meio-${uid}-${idx})`}>{renderIconePicto(icone, 140 + inteiros * 24, y)}</g>
              </g>
            )}
          </g>
        );
      })}
      <g transform={`translate(115, ${h - 14})`}>
        {renderIconePicto(icone, 0, -3)}
        <text x="16" y="1" fontSize="11.5" fontWeight="800" fill="#155e75">
          Legenda: cada símbolo = {fmtNum(valorPorIcone)} {unidade}
        </text>
      </g>
    </svg>
  );
}

function renderFracaoVisual(spec: Extract<IlustracaoSpec, { tipo: "FRACAO_VISUAL" }>) {
  const { formato, figuras } = spec;
  if (formato === "PIZZA") {
    const w = figuras.length * 140 + 20;
    return (
      <svg className="mx-auto block w-full max-w-[420px]" viewBox={`0 0 ${w} 150`} role="img" aria-label={spec.descricaoAlt}>
        {figuras.map((fig, idx) => {
          const cx = 80 + idx * 140;
          const cy = 68;
          const r = 48;
          return (
            <g key={idx}>
              {Array.from({ length: fig.denominador }).map((_, k) => {
                const a1 = -Math.PI / 2 + (k * 2 * Math.PI) / fig.denominador;
                const a2 = -Math.PI / 2 + ((k + 1) * 2 * Math.PI) / fig.denominador;
                const x1 = cx + r * Math.cos(a1);
                const y1 = cy + r * Math.sin(a1);
                const x2 = cx + r * Math.cos(a2);
                const y2 = cy + r * Math.sin(a2);
                const d = `M ${cx},${cy} L ${x1.toFixed(1)},${y1.toFixed(1)} A ${r},${r} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} Z`;
                return (
                  <path
                    key={k}
                    d={d}
                    fill={k < fig.numerador ? "var(--p-medium, #22d3ee)" : "#ffffff"}
                    stroke="#0f172a"
                    strokeWidth="2"
                  />
                );
              })}
              {fig.legenda && (
                <text x={cx} y="136" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">{fig.legenda}</text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  const h = figuras.length * 64 + 16;
  return (
    <svg className="mx-auto block w-full max-w-[400px]" viewBox={`0 0 380 ${h}`} role="img" aria-label={spec.descricaoAlt}>
      {figuras.map((fig, idx) => {
        const y = 14 + idx * 64;
        const barW = 320;
        const partW = barW / fig.denominador;
        return (
          <g key={idx}>
            {Array.from({ length: fig.denominador }).map((_, k) => (
              <rect
                key={k}
                x={30 + k * partW}
                y={y}
                width={partW}
                height="32"
                fill={k < fig.numerador ? "var(--p-medium, #22d3ee)" : "#ffffff"}
                stroke="#0f172a"
                strokeWidth="2"
              />
            ))}
            {fig.legenda && (
              <text x="190" y={y + 49} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#334155">{fig.legenda}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function corCedula(valor: number) {
  if (valor >= 100) return { bg: "#cffafe", fg: "#155e75" };
  if (valor >= 50) return { bg: "#fed7aa", fg: "#9a3412" };
  if (valor >= 20) return { bg: "#fef08a", fg: "#854d0e" };
  if (valor >= 10) return { bg: "#fecdd3", fg: "#9f1239" };
  if (valor >= 5) return { bg: "#ede9fe", fg: "#5b21b6" };
  return { bg: "#dbeafe", fg: "#1e40af" };
}

function renderCedulasMoedas(spec: Extract<IlustracaoSpec, { tipo: "CEDULAS_MOEDAS" }>) {
  return (
    <div
      role="img"
      aria-label={spec.descricaoAlt}
      className="flex flex-wrap items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5"
    >
      {spec.itens.map((it, idx) => {
        const labelVal = it.valor >= 1 ? `R$ ${fmtNum(it.valor)}` : `${Math.round(it.valor * 100)}¢`;
        if (it.tipo === "CEDULA") {
          const c = corCedula(it.valor);
          return (
            <div
              key={idx}
              className="flex items-center gap-2 rounded-lg border-2 border-slate-900 px-3 py-2 font-mono text-xs font-black shadow-[2px_2px_0px_#0f172a]"
              style={{ backgroundColor: c.bg, color: c.fg }}
            >
              <span>{labelVal}</span>
              {it.quantidade > 1 && (
                <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[11px] text-white">×{it.quantidade}</span>
              )}
            </div>
          );
        }
        return (
          <div key={idx} className="inline-flex items-center gap-1.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-slate-900 bg-amber-200 font-mono text-[11px] font-black text-amber-950 shadow-[2px_2px_0px_#0f172a]">
              {labelVal}
            </span>
            {it.quantidade > 1 && (
              <span className="rounded-md border border-slate-900 bg-slate-900 px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-white">
                ×{it.quantidade}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function renderSequenciaFiguras(spec: Extract<IlustracaoSpec, { tipo: "SEQUENCIA_FIGURAS" }>) {
  const { forma, estagios } = spec;
  const slotW = 100;
  const w = estagios.length * slotW + 20;
  return (
    <svg className="mx-auto block w-full max-w-[440px]" viewBox={`0 0 ${w} 138`} role="img" aria-label={spec.descricaoAlt}>
      {estagios.map((st, idx) => {
        const bx = 14 + idx * slotW;
        const size = Math.min(16, Math.floor(74 / Math.max(st.colunas, st.linhas)));
        const gap = 3;
        const gridW = st.colunas * (size + gap);
        const gridH = st.linhas * (size + gap);
        const startX = bx + (slotW - 10 - gridW) / 2;
        const startY = 96 - gridH;
        const itens = Array.from({ length: st.total });
        return (
          <g key={idx}>
            {itens.map((_, k) => {
              const c = k % st.colunas;
              const r = Math.floor(k / st.colunas);
              const x = startX + c * (size + gap);
              const y = startY + r * (size + gap);
              if (forma === "CIRCULO") {
                return <circle key={k} cx={x + size / 2} cy={y + size / 2} r={size / 2 - 1} fill="var(--p-medium, #22d3ee)" stroke="#0f172a" strokeWidth="1.5" />;
              }
              if (forma === "TRIANGULO") {
                return <polygon key={k} points={`${x + size / 2},${y} ${x + size},${y + size} ${x},${y + size}`} fill="var(--p-medium, #22d3ee)" stroke="#0f172a" strokeWidth="1.5" />;
              }
              return <rect key={k} x={x} y={y} width={size} height={size} rx="2" fill="var(--p-medium, #22d3ee)" stroke="#0f172a" strokeWidth="1.5" />;
            })}
            <text x={bx + (slotW - 10) / 2} y="122" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0f172a">
              {st.rotulo}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function renderInstrumento(spec: Extract<IlustracaoSpec, { tipo: "INSTRUMENTO_MEDIDA" }>) {
  const { instrumento, inicio = 0, fim = 15, valor = 5, unidade = "cm", rotuloObjeto, ladoEsquerdo, ladoDireito } = spec;

  if (instrumento === "BALANCA") {
    return (
      <svg className="mx-auto block w-full max-w-[380px]" viewBox="0 0 360 165" role="img" aria-label={spec.descricaoAlt}>
        <polygon points="180,104 150,152 210,152" fill="var(--p-dark, #155e75)" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="65" y1="92" x2="295" y2="92" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
        <circle cx="180" cy="92" r="6" fill="#c2410c" stroke="#0f172a" strokeWidth="2" />
        {/* Prato esquerdo */}
        <line x1="90" y1="92" x2="90" y2="72" stroke="#0f172a" strokeWidth="2.5" />
        <rect x="34" y="42" width="112" height="32" rx="8" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
        <text x="90" y="63" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">{ladoEsquerdo ?? "x + 4"}</text>
        {/* Prato direito */}
        <line x1="270" y1="92" x2="270" y2="72" stroke="#0f172a" strokeWidth="2.5" />
        <rect x="214" y="42" width="112" height="32" rx="8" fill="#cffafe" stroke="#0f172a" strokeWidth="2" />
        <text x="270" y="63" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">{ladoDireito ?? "12"}</text>
        <text x="180" y="138" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">=</text>
      </svg>
    );
  }

  if (instrumento === "TERMOMETRO") {
    const span = Math.max(1e-6, fim - inicio);
    const yTop = 26;
    const yBot = 148;
    const toY = (v: number) => yBot - ((v - inicio) / span) * (yBot - yTop);
    const valY = Math.max(yTop, Math.min(yBot, toY(valor)));
    const passo = Math.max(1, Math.round(span / 6));
    const marcas: number[] = [];
    for (let v = inicio; v <= fim + 0.001 && marcas.length < 15; v += passo) marcas.push(Math.round(v));

    return (
      <svg className="mx-auto block w-full max-w-[240px]" viewBox="0 0 220 190" role="img" aria-label={spec.descricaoAlt}>
        <rect x="88" y="18" width="24" height="140" rx="12" fill="#f1f5f9" stroke="#0f172a" strokeWidth="2.5" />
        <rect x="94" y={valY} width="12" height={156 - valY} fill="#dc2626" />
        <circle cx="100" cy="166" r="16" fill="#dc2626" stroke="#0f172a" strokeWidth="2.5" />
        {marcas.map((m, i) => (
          <g key={i}>
            <line x1="112" y1={toY(m)} x2="122" y2={toY(m)} stroke="#0f172a" strokeWidth="1.8" />
            <text x="128" y={toY(m) + 4} fontSize="11" fontWeight="700" fill="#0f172a">{m}°C</text>
          </g>
        ))}
        <line x1="62" y1={valY} x2="88" y2={valY} stroke="#dc2626" strokeWidth="2" />
        <text x="58" y={valY + 4} textAnchor="end" fontSize="11.5" fontWeight="800" fill="#dc2626">
          {fmtNum(valor)}°C
        </text>
      </svg>
    );
  }

  // REGUA
  const span = Math.max(1e-6, fim - inicio);
  const x0 = 26;
  const x1 = 374;
  const toX = (v: number) => x0 + ((v - inicio) / span) * (x1 - x0);
  const passo = span <= 15 ? 1 : Math.ceil(span / 12);
  const marcas: number[] = [];
  for (let v = inicio; v <= fim + 0.001 && marcas.length < 25; v += passo) marcas.push(Math.round(v));

  return (
    <svg className="mx-auto block w-full max-w-[420px]" viewBox="0 0 400 116" role="img" aria-label={spec.descricaoAlt}>
      {/* Objeto medido acima da régua */}
      <rect x={toX(inicio)} y="18" width={Math.max(8, toX(valor) - toX(inicio))} height="24" rx="5" fill="#fb923c" stroke="#0f172a" strokeWidth="2" />
      <text x={(toX(inicio) + toX(valor)) / 2} y="34" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f172a">
        {rotuloObjeto ?? "Objeto"}
      </text>
      <line x1={toX(valor)} y1="42" x2={toX(valor)} y2="54" stroke="#c2410c" strokeWidth="2" strokeDasharray="3 2" />

      {/* Corpo da régua */}
      <rect x="16" y="54" width="368" height="46" rx="6" fill="#fef3c7" stroke="#0f172a" strokeWidth="2.2" />
      {marcas.map((m, i) => (
        <g key={i}>
          <line x1={toX(m)} y1="54" x2={toX(m)} y2="70" stroke="#0f172a" strokeWidth="1.8" />
          <text x={toX(m)} y="88" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0f172a">{m}</text>
        </g>
      ))}
      <text x="378" y="96" textAnchor="end" fontSize="9.5" fontWeight="800" fill="#78350f">{unidade}</text>
    </svg>
  );
}

function renderCartaz(spec: Extract<IlustracaoSpec, { tipo: "CARTAZ_GRAFICO" }>) {
  return (
    <div
      role="img"
      aria-label={spec.descricaoAlt}
      className="mx-auto max-w-[440px] space-y-2.5 rounded-2xl border-2 border-slate-900 bg-gradient-to-br from-[#FEF9C3] via-white to-[#ECFEFF] p-4 text-center shadow-[3px_3px_0px_#0f172a]"
    >
      {spec.selo && (
        <span className="inline-block rounded-full border border-slate-900 bg-[#155E75] px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
          {spec.selo}
        </span>
      )}
      <div className="text-base font-black uppercase leading-tight text-slate-900 sm:text-lg">{spec.titulo}</div>
      {spec.subtitulo && <div className="text-xs font-extrabold text-[#C2410C]">{spec.subtitulo}</div>}
      <ul className="space-y-1 rounded-xl border border-dashed border-slate-400 bg-white/90 px-3.5 py-2.5 text-left text-xs font-bold text-slate-800">
        {spec.destaques.map((d, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="text-[#155E75]" aria-hidden="true">▸</span>
            <span>{d}</span>
          </li>
        ))}
      </ul>
      {spec.rodape && (
        <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{spec.rodape}</div>
      )}
    </div>
  );
}

export function IlustracaoQuestao({ spec }: { spec: IlustracaoSpec }) {
  const uid = useId().replace(/:/g, "");
  return (
    <div className="my-2.5 rounded-xl border border-slate-200 bg-white p-2.5">
      {spec.tipo === "RETA_NUMERICA" && renderRetaNumerica(spec)}
      {spec.tipo === "MALHA_QUADRICULADA" && renderMalha(spec, uid)}
      {spec.tipo === "PLANO_CARTESIANO" && renderPlanoCartesiano(spec, uid)}
      {spec.tipo === "FIGURA_GEOMETRICA" && renderFiguraGeometrica(spec)}
      {spec.tipo === "SOLIDO_PLANIFICACAO" && renderSolido(spec)}
      {spec.tipo === "RELOGIO_ANALOGICO" && renderRelogios(spec)}
      {spec.tipo === "GRAFICO_COLUNAS" && renderGraficoColunas(spec)}
      {spec.tipo === "GRAFICO_LINHAS" && renderGraficoLinhas(spec)}
      {spec.tipo === "GRAFICO_SETORES" && renderGraficoSetores(spec)}
      {spec.tipo === "GRAFICO_PICTORICO" && renderGraficoPictorico(spec, uid)}
      {spec.tipo === "FRACAO_VISUAL" && renderFracaoVisual(spec)}
      {spec.tipo === "CEDULAS_MOEDAS" && renderCedulasMoedas(spec)}
      {spec.tipo === "SEQUENCIA_FIGURAS" && renderSequenciaFiguras(spec)}
      {spec.tipo === "INSTRUMENTO_MEDIDA" && renderInstrumento(spec)}
      {spec.tipo === "CARTAZ_GRAFICO" && renderCartaz(spec)}
    </div>
  );
}
