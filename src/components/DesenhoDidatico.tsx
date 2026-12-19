import type { TipoDesenho } from "@/lib/teoria/tipos";

/**
 * Desenhos SVG didáticos seguindo exatamente o padrão Promover 5.0
 * (classes .desenho, .d-cor1, .d-cor2, .d-cor3, .d-fundo, .d-linha, .d-texto + viewBox + aria-label).
 */
export function DesenhoDidatico({ tipo }: { tipo: TipoDesenho }) {
  switch (tipo) {
    case "VALOR_POSICIONAL":
      return (
        <svg className="desenho" viewBox="0 0 340 118" role="img" aria-label="Quadro de valor posicional do número 2543: 2 milhares, 5 centenas, 4 dezenas e 3 unidades">
          {[
            { x: 10, titulo: "Milhar", alg: "2", valor: "2 000" },
            { x: 92, titulo: "Centena", alg: "5", valor: "500" },
            { x: 174, titulo: "Dezena", alg: "4", valor: "40" },
            { x: 256, titulo: "Unidade", alg: "3", valor: "3" },
          ].map((c, i) => (
            <g key={c.titulo}>
              <rect className={i === 0 ? "d-cor1" : "d-fundo"} x={c.x} y="10" width="74" height="28" rx="6" />
              <text
                className="d-texto"
                x={c.x + 37}
                y="29"
                textAnchor="middle"
                style={i === 0 ? { fill: "#FFFFFF", fontSize: "12px" } : { fontSize: "12px" }}
              >
                {c.titulo}
              </text>
              <rect className="d-fundo" x={c.x} y="42" width="74" height="36" rx="6" style={{ fill: "#FFFFFF" }} />
              <text className="d-texto" x={c.x + 37} y="66" textAnchor="middle" style={{ fontSize: "20px" }}>
                {c.alg}
              </text>
              <text className="d-texto" x={c.x + 37} y="100" textAnchor="middle" style={{ fontSize: "12px" }}>
                = {c.valor}
              </text>
            </g>
          ))}
        </svg>
      );

    case "RETA_NUMERICA":
      return (
        <svg className="desenho" viewBox="0 0 340 105" role="img" aria-label="Reta numérica de 20 a 30 dividida em 5 espaços iguais de 2 em 2">
          <line className="d-linha" x1="20" y1="62" x2="320" y2="62" />
          <polygon className="d-cor1" points="325,62 313,56 313,68" />
          {[20, 22, 24, 26, 28, 30].map((v, i) => {
            const x = 35 + i * 54;
            return (
              <g key={v}>
                <line className="d-linha" x1={x} y1="54" x2={x} y2="70" />
                <circle className={i === 2 ? "d-cor2" : "d-cor1"} cx={x} cy="62" r={i === 2 ? 6 : 4} />
                <text className="d-texto" x={x} y="90" textAnchor="middle">{v}</text>
              </g>
            );
          })}
          <path className="d-linha" d="M 35 46 Q 62 22 89 46" />
          <text className="d-texto" x="62" y="24" textAnchor="middle" style={{ fontSize: "12px" }}>+2</text>
          <path className="d-linha" d="M 89 46 Q 116 22 143 46" />
          <text className="d-texto" x="116" y="24" textAnchor="middle" style={{ fontSize: "12px" }}>+2</text>
        </svg>
      );

    case "RETA_INTEIROS":
      return (
        <svg className="desenho" viewBox="0 0 340 104" role="img" aria-label="Reta dos números inteiros de -3 até +3 com o zero no centro">
          <line className="d-linha" x1="20" y1="56" x2="320" y2="56" />
          <polygon className="d-cor1" points="14,56 26,50 26,62" />
          <polygon className="d-cor1" points="326,56 314,50 314,62" />
          {["-3", "-2", "-1", "0", "+1", "+2", "+3"].map((v, i) => {
            const x = 42 + i * 43;
            const ehZero = v === "0";
            return (
              <g key={v}>
                <line className="d-linha" x1={x} y1={ehZero ? 44 : 49} x2={x} y2={ehZero ? 68 : 63} />
                <circle className={ehZero ? "d-cor2" : "d-cor1"} cx={x} cy="56" r={ehZero ? 5.5 : 3.5} />
                <text className="d-texto" x={x} y="86" textAnchor="middle" style={{ fontSize: "12px" }}>{v}</text>
              </g>
            );
          })}
          <text className="d-texto" x="85" y="26" textAnchor="middle" style={{ fontSize: "11px" }}>← Menores (negativos)</text>
          <text className="d-texto" x="255" y="26" textAnchor="middle" style={{ fontSize: "11px" }}>Maiores (positivos) →</text>
        </svg>
      );

    case "RETA_DECIMAIS":
      return (
        <svg className="desenho" viewBox="0 0 340 104" role="img" aria-label="Reta numérica decimal entre 1,0 e 2,0 destacando 1,5 no meio e 1,7">
          <line className="d-linha" x1="24" y1="58" x2="316" y2="58" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => {
            const x = 35 + i * 27;
            const grande = i === 0 || i === 5 || i === 10;
            return (
              <g key={i}>
                <line className="d-linha" x1={x} y1={grande ? 45 : 51} x2={x} y2={grande ? 71 : 65} />
                {i === 7 && <circle className="d-cor2" cx={x} cy="58" r="5.5" />}
              </g>
            );
          })}
          <text className="d-texto" x="35" y="90" textAnchor="middle">1,0</text>
          <text className="d-texto" x="170" y="90" textAnchor="middle">1,5</text>
          <text className="d-texto" x="305" y="90" textAnchor="middle">2,0</text>
          <text className="d-texto" x="224" y="34" textAnchor="middle" style={{ fontSize: "12px" }}>1,7</text>
          <line className="d-linha" x1="224" y1="39" x2="224" y2="51" />
        </svg>
      );

    case "FRACAO_BARRA":
      return (
        <svg className="desenho" viewBox="0 0 340 100" role="img" aria-label="Barra dividida em 8 partes iguais com 3 partes pintadas representando a fração 3/8">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect
              key={i}
              className={i < 3 ? "d-cor1" : "d-fundo"}
              x={18 + i * 38}
              y="22"
              width="38"
              height="40"
              stroke="#0F172A"
              strokeWidth="2"
            />
          ))}
          <text className="d-texto" x="75" y="84" textAnchor="middle">3 pintadas</text>
          <text className="d-texto" x="236" y="84" textAnchor="middle">Total = 8 partes iguais (3/8)</text>
        </svg>
      );

    case "PORCENTAGEM":
      return (
        <svg className="desenho" viewBox="0 0 340 100" role="img" aria-label="Barra de 100% dividida em 50%, 25% e 25%">
          <rect className="d-cor1" x="20" y="22" width="150" height="42" stroke="#0F172A" strokeWidth="2" />
          <rect className="d-cor2" x="170" y="22" width="75" height="42" stroke="#0F172A" strokeWidth="2" />
          <rect className="d-cor3" x="245" y="22" width="75" height="42" stroke="#0F172A" strokeWidth="2" />
          <text className="d-texto" x="95" y="48" textAnchor="middle" style={{ fill: "#FFFFFF" }}>50% (metade)</text>
          <text className="d-texto" x="207" y="48" textAnchor="middle" style={{ fill: "#FFFFFF" }}>25%</text>
          <text className="d-texto" x="282" y="48" textAnchor="middle">25%</text>
          <text className="d-texto" x="170" y="86" textAnchor="middle" style={{ fontSize: "12px" }}>Barra inteira = 100% (o todo)</text>
        </svg>
      );

    case "TRIANGULO_RETANGULO":
      return (
        <svg className="desenho" viewBox="0 0 320 185" role="img" aria-label="Triângulo retângulo com catetos de 3 cm e 4 cm e hipotenusa de 5 cm">
          <polygon className="d-fundo" points="70,148 250,148 70,22" />
          <polyline className="d-linha" points="70,128 90,128 90,148" />
          <text className="d-texto" x="160" y="172" textAnchor="middle">Cateto = 4 cm</text>
          <text className="d-texto" x="34" y="90" textAnchor="middle">3 cm</text>
          <text className="d-texto" x="190" y="76" textAnchor="middle">Hipotenusa = 5 cm</text>
        </svg>
      );

    case "GRAFICO_BARRAS":
      return (
        <svg className="desenho" viewBox="0 0 320 182" role="img" aria-label="Gráfico de barras de exemplo: Futebol 12, Vôlei 8 e Basquete 4">
          <line className="d-linha" x1="30" y1="150" x2="295" y2="150" />
          <rect className="d-cor1" x="52" y="42" width="52" height="108" rx="4" />
          <rect className="d-cor2" x="134" y="78" width="52" height="72" rx="4" />
          <rect className="d-cor3" x="216" y="114" width="52" height="36" rx="4" />
          <text className="d-texto" x="78" y="34" textAnchor="middle">12</text>
          <text className="d-texto" x="160" y="70" textAnchor="middle">8</text>
          <text className="d-texto" x="242" y="106" textAnchor="middle">4</text>
          <text className="d-texto" x="78" y="170" textAnchor="middle">Futebol</text>
          <text className="d-texto" x="160" y="170" textAnchor="middle">Vôlei</text>
          <text className="d-texto" x="242" y="170" textAnchor="middle">Basquete</text>
        </svg>
      );

    case "ANGULOS":
      return (
        <svg className="desenho" viewBox="0 0 340 116" role="img" aria-label="Comparação entre ângulo agudo menor que 90 graus, ângulo reto igual a 90 graus e ângulo obtuso maior que 90 graus">
          <polyline className="d-linha" points="30,80 90,80" />
          <line className="d-linha" x1="30" y1="80" x2="72" y2="28" />
          <text className="d-texto" x="58" y="104" textAnchor="middle" style={{ fontSize: "12px" }}>Agudo (&lt;90°)</text>
          <polyline className="d-linha" points="145,24 145,80 205,80" />
          <polyline className="d-linha" points="145,66 159,66 159,80" />
          <text className="d-texto" x="172" y="104" textAnchor="middle" style={{ fontSize: "12px" }}>Reto (90°)</text>
          <line className="d-linha" x1="270" y1="80" x2="325" y2="80" />
          <line className="d-linha" x1="270" y1="80" x2="236" y2="34" />
          <text className="d-texto" x="282" y="104" textAnchor="middle" style={{ fontSize: "12px" }}>Obtuso (&gt;90°)</text>
        </svg>
      );

    case "QUADRILATEROS":
      return (
        <svg className="desenho" viewBox="0 0 340 120" role="img" aria-label="Quatro quadriláteros principais: quadrado, retângulo, trapézio e losango">
          <rect className="d-fundo" x="14" y="22" width="54" height="54" />
          <text className="d-texto" x="41" y="98" textAnchor="middle" style={{ fontSize: "11px" }}>Quadrado</text>

          <rect className="d-fundo" x="88" y="30" width="72" height="46" />
          <text className="d-texto" x="124" y="98" textAnchor="middle" style={{ fontSize: "11px" }}>Retângulo</text>

          <polygon className="d-fundo" points="190,30 236,30 250,76 176,76" />
          <text className="d-texto" x="213" y="98" textAnchor="middle" style={{ fontSize: "11px" }}>Trapézio</text>

          <polygon className="d-fundo" points="298,20 328,48 298,76 268,48" />
          <text className="d-texto" x="298" y="98" textAnchor="middle" style={{ fontSize: "11px" }}>Losango</text>
        </svg>
      );

    case "PERIMETRO_AREA":
      return (
        <svg className="desenho" viewBox="0 0 340 140" role="img" aria-label="Retângulo de 4 por 3 quadradinhos: perímetro igual a 14 lados no contorno e área igual a 12 quadradinhos dentro">
          {[0, 1, 2].map((linha) =>
            [0, 1, 2, 3].map((col) => (
              <rect
                key={`${linha}-${col}`}
                className="d-fundo"
                x={30 + col * 30}
                y={24 + linha * 30}
                width="30"
                height="30"
              />
            )),
          )}
          <rect x="30" y="24" width="120" height="90" fill="none" stroke="var(--p-contrast, #C2410C)" strokeWidth="4" />
          <text className="d-texto" x="244" y="52" textAnchor="middle" style={{ fontSize: "12px" }}>Perímetro (contorno)</text>
          <text className="d-texto" x="244" y="70" textAnchor="middle" style={{ fontSize: "12px", fill: "var(--p-contrast, #C2410C)" }}>4 + 3 + 4 + 3 = 14</text>
          <text className="d-texto" x="244" y="98" textAnchor="middle" style={{ fontSize: "12px" }}>Área (dentro)</text>
          <text className="d-texto" x="244" y="116" textAnchor="middle" style={{ fontSize: "12px", fill: "var(--p-dark, #155E75)" }}>4 × 3 = 12 quadradinhos</text>
        </svg>
      );

    case "AMPLIACAO_MALHA":
      return (
        <svg className="desenho" viewBox="0 0 340 132" role="img" aria-label="Ampliação de um retângulo 2 por 1 dobrando os lados para 4 por 2: o perímetro dobra e a área quadruplica">
          <rect className="d-fundo" x="22" y="54" width="56" height="28" />
          <text className="d-texto" x="50" y="102" textAnchor="middle" style={{ fontSize: "11px" }}>2 × 1 (área 2)</text>

          <line className="d-linha" x1="94" y1="68" x2="146" y2="68" />
          <polygon className="d-cor2" points="152,68 140,62 140,74" />
          <text className="d-texto" x="122" y="56" textAnchor="middle" style={{ fontSize: "11px" }}>Lados ×2</text>

          <rect className="d-fundo" x="174" y="28" width="112" height="56" />
          <line className="d-linha" x1="230" y1="28" x2="230" y2="84" />
          <line className="d-linha" x1="174" y1="56" x2="286" y2="56" />
          <text className="d-texto" x="230" y="104" textAnchor="middle" style={{ fontSize: "11px" }}>4 × 2 (área 8 = 4× maior!)</text>
        </svg>
      );

    case "CIRCULO_ELEMENTOS":
      return (
        <svg className="desenho" viewBox="0 0 340 156" role="img" aria-label="Círculo com centro O, raio ligando centro à borda e diâmetro atravessando de ponta a ponta igual ao dobro do raio">
          <circle className="d-fundo" cx="110" cy="78" r="56" />
          <line className="d-linha" x1="54" y1="78" x2="166" y2="78" />
          <line x1="110" y1="78" x2="148" y2="38" stroke="var(--p-contrast, #C2410C)" strokeWidth="3" />
          <circle className="d-cor1" cx="110" cy="78" r="4.5" />
          <text className="d-texto" x="104" y="70" textAnchor="end" style={{ fontSize: "11px" }}>Centro</text>
          <text className="d-texto" x="142" y="54" textAnchor="start" style={{ fontSize: "12px", fill: "var(--p-contrast, #C2410C)" }}>Raio</text>
          <text className="d-texto" x="110" y="96" textAnchor="middle" style={{ fontSize: "11px" }}>Diâmetro</text>
          <text className="d-texto" x="256" y="68" textAnchor="middle" style={{ fontSize: "12px" }}>Diâmetro = 2 × Raio</text>
          <text className="d-texto" x="256" y="92" textAnchor="middle" style={{ fontSize: "12px" }}>Raio = Diâmetro ÷ 2</text>
        </svg>
      );

    case "PLANO_CARTESIANO":
      return (
        <svg className="desenho" viewBox="0 0 320 165" role="img" aria-label="Plano cartesiano destacando o ponto (3, 2): 3 passos na horizontal e 2 passos na vertical">
          <line className="d-linha" x1="48" y1="132" x2="265" y2="132" />
          <line className="d-linha" x1="48" y1="132" x2="48" y2="20" />
          <polygon className="d-cor1" points="270,132 258,126 258,138" />
          <polygon className="d-cor1" points="48,14 42,26 54,26" />
          {[1, 2, 3, 4].map((n) => (
            <g key={`x${n}`}>
              <line className="d-linha" x1={48 + n * 46} y1="127" x2={48 + n * 46} y2="137" />
              <text className="d-texto" x={48 + n * 46} y="152" textAnchor="middle" style={{ fontSize: "12px" }}>{n}</text>
            </g>
          ))}
          {[1, 2, 3].map((n) => (
            <g key={`y${n}`}>
              <line className="d-linha" x1="43" y1={132 - n * 32} x2="53" y2={132 - n * 32} />
              <text className="d-texto" x="32" y={136 - n * 32} textAnchor="middle" style={{ fontSize: "12px" }}>{n}</text>
            </g>
          ))}
          <line x1="186" y1="132" x2="186" y2="68" stroke="var(--p-contrast, #C2410C)" strokeWidth="2" strokeDasharray="4 4" />
          <line x1="48" y1="68" x2="186" y2="68" stroke="var(--p-contrast, #C2410C)" strokeWidth="2" strokeDasharray="4 4" />
          <circle className="d-cor2" cx="186" cy="68" r="6" />
          <text className="d-texto" x="234" y="64" textAnchor="middle" style={{ fontSize: "13px" }}>Ponto (3, 2)</text>
          <text className="d-texto" x="278" y="136" textAnchor="start" style={{ fontSize: "12px" }}>X</text>
          <text className="d-texto" x="34" y="24" textAnchor="middle" style={{ fontSize: "12px" }}>Y</text>
        </svg>
      );

    case "SOLIDOS_PLANIFICACAO":
      return (
        <svg className="desenho" viewBox="0 0 340 132" role="img" aria-label="Cubo em 3D ao lado da sua planificação aberta com 6 faces quadradas">
          {/* Cubo 3D */}
          <rect className="d-fundo" x="26" y="42" width="54" height="54" />
          <polygon className="d-cor3" points="26,42 46,24 100,24 80,42" stroke="#0F172A" strokeWidth="2" />
          <polygon className="d-cor1" points="80,42 100,24 100,78 80,96" stroke="#0F172A" strokeWidth="2" />
          <text className="d-texto" x="60" y="118" textAnchor="middle" style={{ fontSize: "11px" }}>Cubo (6 faces)</text>

          <line className="d-linha" x1="114" y1="64" x2="148" y2="64" />
          <polygon className="d-cor2" points="154,64 142,58 142,70" />

          {/* Planificação em cruz (6 quadrados) */}
          {[
            [194, 18],
            [168, 44],
            [194, 44],
            [220, 44],
            [246, 44],
            [194, 70],
          ].map(([x, y], idx) => (
            <rect key={idx} className="d-fundo" x={x} y={y} width="26" height="26" />
          ))}
          <text className="d-texto" x="220" y="118" textAnchor="middle" style={{ fontSize: "11px" }}>Planificação (6 quadrados)</text>
        </svg>
      );

    case "MEDIDAS_CONVERSAO":
      return (
        <svg className="desenho" viewBox="0 0 340 104" role="img" aria-label="Conversão de unidades: de maior para menor multiplica por 1000, de menor para maior divide por 1000">
          <rect className="d-cor1" x="16" y="34" width="96" height="38" rx="8" />
          <text className="d-texto" x="64" y="57" textAnchor="middle" style={{ fill: "#FFFFFF", fontSize: "12px" }}>km / kg / L</text>

          <rect className="d-fundo" x="228" y="34" width="96" height="38" rx="8" />
          <text className="d-texto" x="276" y="57" textAnchor="middle" style={{ fontSize: "12px" }}>m / g / mL</text>

          <path className="d-linha" d="M 118 42 Q 170 16 222 42" />
          <polygon className="d-cor2" points="226,44 214,38 218,49" />
          <text className="d-texto" x="170" y="22" textAnchor="middle" style={{ fontSize: "12px", fill: "var(--p-contrast, #C2410C)" }}>× 1 000</text>

          <path className="d-linha" d="M 222 66 Q 170 92 118 66" />
          <polygon className="d-cor1" points="114,64 126,70 122,59" />
          <text className="d-texto" x="170" y="95" textAnchor="middle" style={{ fontSize: "12px" }}>÷ 1 000</text>
        </svg>
      );

    case "RELOGIO_TEMPO":
      return (
        <svg className="desenho" viewBox="0 0 340 96" role="img" aria-label="Linha do tempo de duração: início às 14h15 mais 45 minutos chega às 15h00">
          <line className="d-linha" x1="34" y1="54" x2="306" y2="54" />
          <circle className="d-cor1" cx="56" cy="54" r="7" />
          <circle className="d-cor2" cx="284" cy="54" r="7" />
          <path className="d-linha" d="M 56 42 Q 170 6 284 42" />
          <text className="d-texto" x="170" y="22" textAnchor="middle" style={{ fontSize: "12px", fill: "var(--p-contrast, #C2410C)" }}>Duração: + 45 min</text>
          <text className="d-texto" x="56" y="80" textAnchor="middle" style={{ fontSize: "12px" }}>Início: 14h15</text>
          <text className="d-texto" x="284" y="80" textAnchor="middle" style={{ fontSize: "12px" }}>Fim: 15h00</text>
        </svg>
      );

    case "CAUSA_CONSEQUENCIA":
      return (
        <svg className="desenho" viewBox="0 0 340 94" role="img" aria-label="Esquema de causa e consequência: a causa responde por quê e gera a consequência">
          <rect className="d-cor1" x="12" y="20" width="132" height="54" rx="10" />
          <text className="d-texto" x="78" y="44" textAnchor="middle" style={{ fill: "#FFFFFF" }}>CAUSA</text>
          <text className="d-texto" x="78" y="62" textAnchor="middle" style={{ fill: "#FFFFFF", fontSize: "11px" }}>Motivo (por quê?)</text>

          <line className="d-linha" x1="144" y1="47" x2="188" y2="47" />
          <polygon className="d-cor2" points="196,47 184,40 184,54" />

          <rect className="d-fundo" x="196" y="20" width="132" height="54" rx="10" />
          <text className="d-texto" x="262" y="44" textAnchor="middle">CONSEQUÊNCIA</text>
          <text className="d-texto" x="262" y="62" textAnchor="middle" style={{ fontSize: "11px" }}>O que aconteceu</text>
        </svg>
      );

    case "FATO_OPINIAO":
      return (
        <svg className="desenho" viewBox="0 0 340 96" role="img" aria-label="Comparação entre Fato comprovável e Opinião pessoal">
          <rect className="d-fundo" x="10" y="16" width="150" height="64" rx="10" />
          <text className="d-texto" x="85" y="42" textAnchor="middle">FATO</text>
          <text className="d-texto" x="85" y="64" textAnchor="middle" style={{ fontSize: "11px" }}>Dá para comprovar</text>

          <rect className="d-fundo" x="180" y="16" width="150" height="64" rx="10" style={{ fill: "#FEF3C7" }} />
          <text className="d-texto" x="255" y="42" textAnchor="middle">OPINIÃO</text>
          <text className="d-texto" x="255" y="64" textAnchor="middle" style={{ fontSize: "11px" }}>Ponto de vista pessoal</text>
        </svg>
      );

    case "TESE_ARGUMENTOS":
      return (
        <svg className="desenho" viewBox="0 0 340 124" role="img" aria-label="Estrutura argumentativa: a Tese central sustentada por Argumento 1 e Argumento 2">
          <rect className="d-cor1" x="70" y="10" width="200" height="38" rx="8" />
          <text className="d-texto" x="170" y="34" textAnchor="middle" style={{ fill: "#FFFFFF" }}>TESE (ideia defendida)</text>

          <line className="d-linha" x1="120" y1="48" x2="88" y2="74" />
          <line className="d-linha" x1="220" y1="48" x2="252" y2="74" />

          <rect className="d-fundo" x="14" y="74" width="144" height="38" rx="8" />
          <text className="d-texto" x="86" y="97" textAnchor="middle" style={{ fontSize: "12px" }}>Argumento 1 (dados)</text>

          <rect className="d-fundo" x="182" y="74" width="144" height="38" rx="8" />
          <text className="d-texto" x="254" y="97" textAnchor="middle" style={{ fontSize: "12px" }}>Argumento 2 (exemplo)</text>
        </svg>
      );

    case "COMPARAR_TEXTOS":
      return (
        <svg className="desenho" viewBox="0 0 340 112" role="img" aria-label="Comparação entre Texto 1 e Texto 2 destacando o que têm em comum e o que muda na abordagem">
          <circle className="d-fundo" cx="122" cy="56" r="44" style={{ fillOpacity: 0.7 }} />
          <circle className="d-cor3" cx="218" cy="56" r="44" style={{ fillOpacity: 0.55 }} stroke="#0F172A" strokeWidth="2" />
          <text className="d-texto" x="98" y="60" textAnchor="middle" style={{ fontSize: "12px" }}>Texto 1</text>
          <text className="d-texto" x="170" y="54" textAnchor="middle" style={{ fontSize: "11px" }}>Assunto</text>
          <text className="d-texto" x="170" y="68" textAnchor="middle" style={{ fontSize: "11px" }}>igual</text>
          <text className="d-texto" x="242" y="60" textAnchor="middle" style={{ fontSize: "12px" }}>Texto 2</text>
        </svg>
      );

    case "ENREDO_NARRATIVA":
      return (
        <svg className="desenho" viewBox="0 0 340 86" role="img" aria-label="Partes de uma narrativa: início, conflito, clímax e desfecho">
          {[
            { x: 6, label: "Início", destaque: false },
            { x: 92, label: "Conflito", destaque: true },
            { x: 178, label: "Clímax", destaque: false },
            { x: 264, label: "Desfecho", destaque: false },
          ].map((et, i) => (
            <g key={et.label}>
              <rect className={et.destaque ? "d-cor2" : "d-fundo"} x={et.x} y="24" width="70" height="38" rx="8" />
              <text
                className="d-texto"
                x={et.x + 35}
                y="47"
                textAnchor="middle"
                style={et.destaque ? { fill: "#FFFFFF", fontSize: "11px" } : { fontSize: "11px" }}
              >
                {et.label}
              </text>
              {i < 3 && (
                <>
                  <line className="d-linha" x1={et.x + 70} y1="43" x2={et.x + 92} y2="43" />
                  <polygon className="d-cor1" points={`${et.x + 92},43 ${et.x + 84},38 ${et.x + 84},48`} />
                </>
              )}
            </g>
          ))}
        </svg>
      );

    case "FLUXO_LEITURA":
      return (
        <svg className="desenho" viewBox="0 0 340 86" role="img" aria-label="Etapas de leitura: ler o texto, buscar pistas e confirmar a resposta">
          <rect className="d-fundo" x="8" y="22" width="92" height="42" rx="8" />
          <rect className="d-fundo" x="124" y="22" width="92" height="42" rx="8" />
          <rect className="d-fundo" x="240" y="22" width="92" height="42" rx="8" />
          <line className="d-linha" x1="100" y1="43" x2="124" y2="43" />
          <line className="d-linha" x1="216" y1="43" x2="240" y2="43" />
          <polygon className="d-cor1" points="124,43 114,37 114,49" />
          <polygon className="d-cor1" points="240,43 230,37 230,49" />
          <text className="d-texto" x="54" y="47" textAnchor="middle" style={{ fontSize: "12px" }}>Ler texto</text>
          <text className="d-texto" x="170" y="47" textAnchor="middle" style={{ fontSize: "12px" }}>Achar pistas</text>
          <text className="d-texto" x="286" y="47" textAnchor="middle" style={{ fontSize: "12px" }}>Confirmar</text>
        </svg>
      );

    case "FLUXO_PROBLEMA":
    default:
      return (
        <svg className="desenho" viewBox="0 0 340 86" role="img" aria-label="Etapas para resolver problemas: ler o comando, separar os dados e conferir a conta">
          <rect className="d-fundo" x="8" y="22" width="92" height="42" rx="8" />
          <rect className="d-fundo" x="124" y="22" width="92" height="42" rx="8" />
          <rect className="d-fundo" x="240" y="22" width="92" height="42" rx="8" />
          <line className="d-linha" x1="100" y1="43" x2="124" y2="43" />
          <line className="d-linha" x1="216" y1="43" x2="240" y2="43" />
          <polygon className="d-cor1" points="124,43 114,37 114,49" />
          <polygon className="d-cor1" points="240,43 230,37 230,49" />
          <text className="d-texto" x="54" y="47" textAnchor="middle" style={{ fontSize: "12px" }}>Ler comando</text>
          <text className="d-texto" x="170" y="47" textAnchor="middle" style={{ fontSize: "12px" }}>Separar dados</text>
          <text className="d-texto" x="286" y="47" textAnchor="middle" style={{ fontSize: "12px" }}>Conferir</text>
        </svg>
      );
  }
}
