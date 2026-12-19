import type { ConteudoTeoria } from "./tipos";

/** Teoria completa estilo Promover 5.0 para TODAS as 42 habilidades de Matemática do 9º ano. */
export const TEORIA_MT9: Record<string, ConteudoTeoria> = {
  D1: {
    conceito:
      "Interpretar mapas, plantas e croquis no 9º ano envolve identificar pontos de referência, mudanças de direção (giros de 90° à esquerda ou à direita), pontos cardeais (Norte, Sul, Leste, Oeste) e coordenadas.",
    oQueSaber: [
      "Confira sempre a rosa dos ventos ou o sentido de deslocamento de quem percorre o trajeto.",
      "Um giro de 90° muda a direção em um quarto de volta (ex.: do Norte para o Leste).",
      "Em mapas com letras e números, leia primeiro a coluna e depois a linha (ou siga a legenda indicada).",
    ],
    dica: "Trace mentalmente o caminho na ordem exata do enunciado, marcando cada curva como se você estivesse caminhando na rua.",
    formulaPalavras: ["Trajeto correto = direção inicial + contagem de passos + giros na ordem exata"],
    desenho: "PLANO_CARTESIANO",
    exemplo:
      "**Exemplo resolvido:** Um entregador sai do ponto (A, 2) indo para o **Leste** por 3 quadras, chegando em (D, 2), e vira **90° para o Norte** andando 2 quadras → destino final **(D, 4)**.",
    cuidados: [
      "Não confunda sentido horário (como os ponteiros do relógio) com anti-horário, nem a sua direita com a direita de quem vem na direção contrária.",
    ],
  },

  D2: {
    conceito:
      "Relacionar figuras 3D (sólidos geométricos) com suas planificações e vistas significa reconhecer quais polígonos formam as faces de prismas, pirâmides, cilindros e cones quando abertos em 2D.",
    oQueSaber: [
      "Prisma tem 2 bases poligonais iguais e faces laterais retangulares; pirâmide tem 1 base e faces laterais triangulares.",
      "Cilindro planificado = 1 retângulo + 2 círculos; cone planificado = 1 setor circular (fatia de pizza) + 1 círculo.",
      "Relação de Euler nos poliedros convexos: Vértices + Faces = Arestas + 2.",
    ],
    dica: "Identifique primeiro o formato da base (triângulo, quadrado, pentágono, círculo) e conte quantas faces laterais precisam ligar essa base!",
    formulaPalavras: [
      "Vértices + Faces = Arestas + 2 (nos poliedros convexos)",
      "Cilindro aberto = retângulo + 2 círculos",
    ],
    desenho: "SOLIDOS_PLANIFICACAO",
    exemplo:
      "**Exemplo resolvido:** Uma **pirâmide de base quadrada** tem **1 quadrado** na base e **4 triângulos** ao redor → ao todo **5 faces**, **5 vértices** e **8 arestas** (confira: 5 + 5 = 8 + 2 ✓).",
    cuidados: [
      "Na planificação de um cilindro, os dois círculos precisam ficar em lados opostos do retângulo — se ficarem do mesmo lado, o cilindro fica sem fundo!",
    ],
  },

  D3: {
    conceito:
      "Triângulos são classificados tanto pelos lados quanto pelos ângulos, e guardam uma propriedade fundamental: a soma dos 3 ângulos internos de qualquer triângulo é sempre 180°.",
    oQueSaber: [
      "Pelos lados: equilátero (3 lados iguais e 3 ângulos de 60°), isósceles (2 lados iguais e 2 ângulos da base iguais), escaleno (3 lados diferentes).",
      "Pelos ângulos: acutângulo (3 agudos), retângulo (1 ângulo de 90°), obtusângulo (1 ângulo > 90°).",
      "Condição de existência: cada lado precisa ser menor que a soma dos outros dois.",
    ],
    dica: "Se você conhece 2 ângulos do triângulo, some-os e subtraia de 180° para descobrir o 3º ângulo na hora!",
    formulaPalavras: ["Soma dos 3 ângulos internos de qualquer triângulo = 180°"],
    desenho: "TRIANGULO_RETANGULO",
    tabela: {
      cabecalho: ["Tipo (lados)", "Lados iguais", "Propriedade dos ângulos"],
      linhas: [
        ["Equilátero", "3 lados iguais", "Os 3 ângulos medem 60°"],
        ["Isósceles", "2 lados iguais", "Os 2 ângulos da base são iguais"],
        ["Escaleno", "Todos diferentes", "Os 3 ângulos são diferentes"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** Em um triângulo **isósceles**, o ângulo do topo mede **40°**. Quanto mede cada ângulo da base?\n\n1. Sobra para os dois da base: 180° − 40° = **140°**.\n2. Como são iguais: 140° ÷ 2 = **70°** cada um.",
    cuidados: [
      "Um triângulo nunca pode ter dois ângulos retos (90° + 90° já dá 180°, sobraria 0° para o terceiro!).",
    ],
  },

  D4: {
    conceito:
      "Os quadriláteros formam uma 'família' com propriedades herdadas: todo quadrado é ao mesmo tempo retângulo (4 ângulos de 90°) e losango (4 lados iguais), e todos eles são paralelogramos!",
    oQueSaber: [
      "A soma dos 4 ângulos internos de qualquer quadrilátero é sempre 360°.",
      "Em todo paralelogramo, lados opostos são paralelos e iguais, e ângulos opostos são iguais.",
      "No retângulo, as diagonais têm o mesmo tamanho; no losango, as diagonais se cruzam formando 90°.",
    ],
    dica: "Use a família dos quadriláteros: Quadrado herda TUDO — tem 2 pares paralelos, 4 ângulos retos, 4 lados iguais e diagonais iguais que se cruzam a 90°!",
    formulaPalavras: ["Soma dos 4 ângulos internos de qualquer quadrilátero = 360°"],
    desenho: "QUADRILATEROS",
    exemplo:
      "**Exemplo resolvido:** Se um quadrilátero tem três ângulos medindo **80°, 100° e 70°**, quanto mede o quarto ângulo?\n\n- Soma dos três: 80 + 100 + 70 = 250°.\n- Quarto ângulo: 360° − 250° = **110°**.",
    cuidados: [
      "Todo quadrado é um retângulo, mas nem todo retângulo é quadrado (pois um retângulo pode ter base diferente da altura).",
    ],
  },

  D5: {
    conceito:
      "Quando ampliamos ou reduzimos uma figura mantendo a proporção (multiplicando todos os lados por um mesmo fator), os ângulos ficam intactos, o perímetro multiplica pelo fator e a área multiplica pelo fator ao quadrado!",
    oQueSaber: [
      "Fator de ampliação = lado novo ÷ lado original.",
      "Novo perímetro = perímetro original × fator.",
      "Nova área = área original × fator × fator (fator ao quadrado).",
    ],
    dica: "Memorize o trio de ouro: se os lados multiplicam por 3, os ângulos ficam iguais, o perímetro multiplica por 3 e a área multiplica por 3 × 3 = 9!",
    formulaPalavras: [
      "Novo perímetro = perímetro original × fator de escala",
      "Nova área = área original × fator × fator",
    ],
    desenho: "AMPLIACAO_MALHA",
    exemplo:
      "**Exemplo resolvido:** Um cartaz retangular tem **área de 12 cm²**. Se **triplicarmos** sua largura e sua altura (fator 3), qual será a nova área?\n\n- Nova área = 12 × 3 × 3 = 12 × 9 = **108 cm²**.",
    cuidados: [
      "O erro mais frequente é multiplicar a área pelo fator simples (12 × 3 = 36) esquecendo que tanto a base quanto a altura cresceram 3 vezes!",
    ],
  },

  D6: {
    conceito:
      "Ângulos medem giros e mudanças de direção: uma volta completa tem 360°, meia volta (ângulo raso) tem 180° e um quarto de volta (ângulo reto) tem 90°.",
    oQueSaber: [
      "1 volta completa = 360° · Meia volta = 180° · 1/4 de volta = 90°.",
      "Ângulos suplementares (formam linha reta juntos) somam 180°; complementares (formam canto reto) somam 90°.",
      "Ângulos opostos pelo vértice (em formato de 'X') têm sempre a mesma medida!",
    ],
    dica: "No relógio analógico, cada hora marcada (de 12 para 1, por exemplo) equivale a 360° ÷ 12 = 30°!",
    formulaPalavras: [
      "Volta completa = 360° · Meia volta = 180° · Quarto de volta = 90°",
      "Cada hora no relógio = 30°",
    ],
    desenho: "ANGULOS",
    exemplo:
      "**Exemplo resolvido:** Às **3 horas em ponto**, o ponteiro das horas aponta para o 3 e o dos minutos para o 12 (3 espaços no relógio):\n\n- Ângulo = 3 × 30° = **90° (ângulo reto)**.",
    cuidados: [
      "Ao somar giros, confira se todos foram para o mesmo sentido (horário) ou se algum girou no sentido contrário (anti-horário).",
    ],
  },

  D7: {
    conceito:
      "Figuras semelhantes têm exatamente a mesma forma (mesmos ângulos correspondentes) e lados proporcionais — uma é a versão ampliada ou reduzida da outra (transformação homotética).",
    oQueSaber: [
      "Em figuras semelhantes, a razão entre lados correspondentes é sempre igual (constante de proporcionalidade).",
      "Os ângulos correspondentes continuam com exatamente a mesma medida.",
      "Serve para descobrir alturas inacessíveis (como a altura de um prédio usando a sombra de uma pessoa!).",
    ],
    dica: "Monte sempre a proporção na mesma ordem: 'altura grande ÷ sombra grande = altura pequena ÷ sombra pequena'.",
    formulaPalavras: ["Lado da figura grande ÷ lado correspondente da pequena = razão de semelhança"],
    desenho: "AMPLIACAO_MALHA",
    exemplo:
      "**Exemplo resolvido:** Um poste projeta sombra de **6 m** no mesmo instante em que uma pessoa de **1,5 m** projeta sombra de **1 m**. Qual a altura do poste?\n\n- Como a sombra do poste é **6 vezes maior** que a da pessoa, a altura também é 6 vezes maior: 1,5 × 6 = **9 metros**.",
    cuidados: [
      "Compare sempre lados correspondentes (base com base, altura com altura) e na mesma unidade de medida!",
    ],
  },

  D8: {
    conceito:
      "Polígonos têm propriedades numéricas que dependem apenas do número de lados: quantos triângulos cabem dentro deles (para somar os ângulos internos) e quantas diagonais podem ser traçadas.",
    oQueSaber: [
      "Todo polígono pode ser dividido em (número de lados − 2) triângulos a partir de um vértice.",
      "Soma dos ângulos internos = (número de lados − 2) × 180°.",
      "Em polígonos regulares (todos os lados e ângulos iguais), cada ângulo interno = soma total ÷ número de lados.",
    ],
    dica: "Se esquecer a fórmula, basta desenhar o polígono, ligar um vértice aos outros para formar triângulos e multiplicar o número de triângulos por 180°!",
    formulaPalavras: [
      "Soma dos ângulos internos = (número de lados − 2) × 180°",
      "Ângulo interno do polígono regular = soma dos ângulos internos ÷ número de lados",
    ],
    tabela: {
      cabecalho: ["Polígono", "Lados", "Soma dos ângulos internos", "Cada ângulo (se regular)"],
      linhas: [
        ["Triângulo", "3", "180°", "60°"],
        ["Quadrilátero", "4", "360°", "90°"],
        ["Pentágono", "5", "540°", "108°"],
        ["Hexágono", "6", "720°", "120°"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** Qual é a medida de cada ângulo interno de um **pentágono regular** (5 lados)?\n\n1. Soma dos ângulos: (5 − 2) × 180° = 3 × 180° = **540°**.\n2. Cada ângulo: 540° ÷ 5 = **108°**.",
    cuidados: [
      "Não divida por número de lados sem ter certeza de que o polígono é **regular** (lados e ângulos iguais).",
    ],
  },

  D9: {
    conceito:
      "O plano cartesiano localiza qualquer ponto usando um par ordenado (horizontal, vertical) formado pelo cruzamento do eixo X (horizontal) com o eixo Y (vertical), incluindo números positivos e negativos nos 4 quadrantes.",
    oQueSaber: [
      "A origem é o ponto (0, 0), onde os dois eixos se cruzam.",
      "1º número (X): positivo vai para a direita, negativo vai para a esquerda.",
      "2º número (Y): positivo vai para cima, negativo vai para baixo.",
      "Ponto em cima do eixo X tem Y = 0; ponto em cima do eixo Y tem X = 0.",
    ],
    dica: "Lembre da ordem alfabética (X, Y): primeiro anda na horizontal (X) e depois sobe ou desce na vertical (Y)!",
    formulaPalavras: ["Par ordenado = (posição horizontal X, posição vertical Y)"],
    desenho: "PLANO_CARTESIANO",
    exemplo:
      "**Exemplo resolvido:** Para marcar o ponto **(3, 2)**, saia do (0, 0), ande **3 unidades para a direita** no eixo X e suba **2 unidades** no eixo Y. Já o ponto **(−2, 3)** anda 2 para a esquerda e sobe 3 (2º quadrante).",
    cuidados: [
      "Nunca troque a ordem: (3, 2) e (2, 3) são lugares diferentes no plano!",
      "Pontos sobre os eixos não ficam dentro de nenhum quadrante — eles estão exatamente sobre a linha.",
    ],
  },

  D10: {
    conceito:
      "Em todo triângulo retângulo (que possui um ângulo de 90°), o lado maior fica oposto ao ângulo reto e se chama hipotenusa; os outros dois lados que formam o canto reto são os catetos. O Teorema de Pitágoras liga os três lados!",
    oQueSaber: [
      "A hipotenusa é SEMPRE o maior lado e fica de frente para o ângulo de 90°.",
      "Teorema de Pitágoras: o quadrado da hipotenusa é igual à soma dos quadrados dos dois catetos.",
      "Trios pitagóricos famosos economizam tempo na prova: (3, 4, 5), (6, 8, 10) e (5, 12, 13).",
    ],
    dica: "Antes de fazer a conta, circule no desenho qual lado é a hipotenusa (de frente para o quadradinho de 90°). Se o valor desconhecido for um cateto, você vai SUBTRAIR os quadrados!",
    formulaPalavras: ["Hipotenusa² = cateto 1² + cateto 2²"],
    desenho: "TRIANGULO_RETANGULO",
    exemplo:
      "**Exemplo resolvido:** Uma escada de **5 metros** está apoiada na parede com o pé a **3 metros** da base. Que altura ela alcança?\n\n1. A escada inclinada é a **hipotenusa = 5 m**.\n2. 5² = 3² + altura² → 25 = 9 + altura².\n3. altura² = 25 − 9 = 16 → altura = raiz quadrada de 16 = **4 metros**.",
    cuidados: [
      "Não esqueça de tirar a **raiz quadrada** no final! Achar 16 é o quadrado da altura, a altura final é 4.",
      "Não some os quadrados quando estiver procurando um cateto — só somamos para achar a hipotenusa!",
    ],
  },

  D11: {
    conceito:
      "Circunferência é a linha curva fechada (a borda); círculo é a borda junto com todo o interior. Todos os pontos da borda estão à mesma distância do centro — essa distância se chama raio.",
    oQueSaber: [
      "Raio: segmento que vai do centro até qualquer ponto da borda.",
      "Diâmetro: segmento que atravessa o centro de uma borda à outra — vale exatamente o dobro do raio.",
      "Corda: qualquer segmento ligando dois pontos da borda (o diâmetro é a maior corda de todas).",
    ],
    dica: "Guarde essa dupla rápida: Diâmetro é o DOBRO do raio; Raio é a METADE do diâmetro!",
    formulaPalavras: [
      "Diâmetro = 2 × raio",
      "Raio = diâmetro ÷ 2",
      "Comprimento da circunferência = 2 × pi × raio (com pi ≈ 3,14)",
    ],
    desenho: "CIRCULO_ELEMENTOS",
    exemplo:
      "**Exemplo resolvido:** Uma pizza circular tem **diâmetro de 30 cm**. Qual é o seu raio?\n\n- Raio = 30 ÷ 2 = **15 cm**.",
    cuidados: [
      "Leia atentamente se o enunciado deu o **raio** ou o **diâmetro** antes de substituir em qualquer fórmula!",
    ],
  },

  D12: {
    conceito:
      "Perímetro é a medida total do contorno de uma figura plana (cerca, rodapé, volta em uma pista). Para polígonos, somamos todos os lados; para círculos, calculamos o comprimento da circunferência.",
    oQueSaber: [
      "Perímetro de qualquer polígono = soma de todos os lados externos.",
      "Em figuras compostas (como um terreno em 'L'), descubra primeiro os lados sem número usando subtração ou soma dos lados paralelos.",
      "Volta em pista circular: comprimento = diâmetro × pi (ou 2 × pi × raio).",
    ],
    dica: "Se a questão falar de 'dar 3 voltas em torno do campo' ou 'passar 4 fios de arame na cerca', calcule 1 perímetro e multiplique no final!",
    formulaPalavras: [
      "Perímetro do polígono = soma de todos os lados do contorno",
      "Comprimento da circunferência = 2 × 3,14 × raio",
    ],
    desenho: "PERIMETRO_AREA",
    exemplo:
      "**Exemplo resolvido:** Um terreno retangular de **25 m por 15 m** será cercado com **2 voltas de arame**.\n\n1. Perímetro (1 volta): 25 + 15 + 25 + 15 = **80 m**.\n2. Para 2 voltas: 80 × 2 = **160 metros** de arame.",
    cuidados: [
      "Cuidado para não somar linhas internas (divisórias dentro do desenho) como se fossem contorno externo.",
    ],
  },

  D13: {
    conceito:
      "Área mede a superfície interna de uma figura (piso, grama, pintura de parede) e é sempre expressa em unidades quadradas (cm², m², km²).",
    oQueSaber: [
      "Retângulo ou paralelogramo = base × altura · Quadrado = lado × lado.",
      "Triângulo = (base × altura) ÷ 2 · Trapézio = (base maior + base menor) × altura ÷ 2.",
      "Círculo = pi × raio × raio (com pi ≈ 3,14).",
      "Em figuras irregulares, divida o desenho em retângulos e triângulos menores e some (ou subtraia) as áreas.",
    ],
    dica: "Sempre divida por 2 na área do triângulo e do trapézio — esse é o detalhe que mais separa quem acerta de quem erra!",
    formulaPalavras: [
      "Área do retângulo = base × altura",
      "Área do triângulo = (base × altura) ÷ 2",
      "Área do trapézio = (base maior + base menor) × altura ÷ 2",
      "Área do círculo = pi × raio × raio",
    ],
    desenho: "PERIMETRO_AREA",
    exemplo:
      "**Exemplo resolvido:** Um jardim triangular tem **base de 10 m** e **altura de 6 m**.\n\n- Área = (10 × 6) ÷ 2 = 60 ÷ 2 = **30 m²**.",
    cuidados: [
      "Confira se todas as medidas estão na mesma unidade antes de multiplicar (nunca multiplique metros por centímetros!).",
    ],
  },

  D14: {
    conceito:
      "Volume mede o espaço interno que um sólido 3D ocupa (quanto de água, terra ou caixas cabe lá dentro), sempre em unidades cúbicas (cm³, dm³, m³) ou litros.",
    oQueSaber: [
      "Bloco retangular (caixa, piscina, aquário) = comprimento × largura × altura.",
      "Cubo = aresta × aresta × aresta.",
      "Conversão campeã do SAEB: 1 metro cúbico (1 m³) = 1 000 litros · 1 decímetro cúbico (1 dm³) = 1 litro · 1 000 cm³ = 1 litro.",
    ],
    dica: "Multiplique as 3 dimensões na mesma unidade (por exemplo, tudo em metros para achar m³) e só no final converta para litros multiplicando por 1 000!",
    formulaPalavras: [
      "Volume do bloco retangular = comprimento × largura × altura",
      "1 m³ = 1 000 litros",
    ],
    desenho: "SOLIDOS_PLANIFICACAO",
    exemplo:
      "**Exemplo resolvido:** Uma piscina retangular mede **6 m de comprimento**, **3 m de largura** e **1,5 m de profundidade**. Quantos litros cabem nela?\n\n1. Volume em m³: 6 × 3 × 1,5 = **27 m³**.\n2. Em litros: 27 × 1 000 = **27 000 litros**.",
    cuidados: [
      "Não confunda volume (3 dimensões multiplicadas) com área (só 2 dimensões) — e não esqueça o '× 1 000' ao passar de m³ para litros!",
    ],
  },

  D15: {
    conceito:
      "Resolver problemas com unidades de medida no 9º ano exige converter com segurança comprimento, massa, capacidade, tempo, área e volume para que todas as grandezas conversem na mesma unidade.",
    oQueSaber: [
      "1 km = 1 000 m · 1 m = 100 cm = 1 000 mm · 1 tonelada (t) = 1 000 kg · 1 kg = 1 000 g.",
      "1 L = 1 000 mL · 1 m³ = 1 000 L.",
      "Atenção em área (quadrado): 1 m² = 100 × 100 = 10 000 cm²!",
    ],
    dica: "Ao converter para uma unidade menor, o número fica MAIOR (multiplica); para uma unidade maior, o número fica MENOR (divide).",
    formulaPalavras: [
      "Maior → menor: multiplica · Menor → maior: divide",
      "1 tonelada = 1 000 kg · 1 m³ = 1 000 L · 1 hora = 60 min",
    ],
    desenho: "MEDIDAS_CONVERSAO",
    exemplo:
      "**Exemplo resolvido:** Um caminhão carrega **3,2 toneladas** de arroz em sacos de **40 kg**. Quantos sacos ele transporta?\n\n1. Converta toneladas para kg: 3,2 × 1 000 = **3 200 kg**.\n2. Divida: 3 200 ÷ 40 = **80 sacos**.",
    cuidados: [
      "Em medidas de área (m² para cm²), cada passo multiplica por 100 (e não por 10), pois há duas dimensões!",
    ],
  },

  D16: {
    conceito:
      "Números inteiros incluem os positivos (+1, +2, +3...), o zero (0) e os negativos (−1, −2, −3...), muito usados em temperaturas abaixo de zero, altitudes, andares de subsolo e saldo bancário.",
    oQueSaber: [
      "Na reta numérica, os números SEMPRE crescem da esquerda para a direita.",
      "Entre dois números negativos, o mais próximo do zero é o MAIOR (ex.: −2 é maior que −5!).",
      "Números opostos (como +4 e −4) ficam à mesma distância do zero.",
    ],
    dica: "Pense em temperatura ou dívida: ficar devendo R$ 2 (−2) é melhor (maior) do que ficar devendo R$ 5 (−5)!",
    formulaPalavras: ["Na reta dos inteiros: quem está mais à direita é sempre o MAIOR"],
    desenho: "RETA_INTEIROS",
    exemplo:
      "**Exemplo resolvido:** Em uma reta onde cada espaço vale **2 unidades**, andando **3 espaços para a esquerda do zero** chegamos em: −2 → −4 → **−6**.",
    cuidados: [
      "Cuidado ao contar à esquerda do zero: os números crescem em módulo para a esquerda (−1, −2, −3...), não para a direita!",
    ],
  },

  D17: {
    conceito:
      "Números racionais incluem frações e decimais (positivos e negativos). Para localizá-los na reta numérica, transformamos frações em decimais ou dividimos o espaço entre inteiros em partes iguais.",
    oQueSaber: [
      "Converta frações em decimais dividindo o numerador pelo denominador (ex.: 5/2 = 2,5; −3/4 = −0,75).",
      "Se o número é negativo (ex.: −1,4), ele fica à ESQUERDA do −1 (entre −1 e −2)!",
      "Descubra quanto vale cada subdivisão entre dois números inteiros vizinhos.",
    ],
    dica: "Transforme tudo para decimal antes de marcar na reta! Fica muito mais fácil enxergar onde −0,5 ou 2,25 se encaixam.",
    formulaPalavras: ["Localizar fração na reta = dividir cima por baixo para virar decimal e posicionar entre os inteiros"],
    desenho: "RETA_DECIMAIS",
    exemplo:
      "**Exemplo resolvido:** Onde fica a fração **−5/2** na reta numérica?\n\n- Dividindo: −5 ÷ 2 = **−2,5**.\n- Logo, fica exatamente no meio entre **−2** e **−3**!",
    cuidados: [
      "Erro clássico com negativos: colocar −1,5 entre 0 e −1! Como −1,5 é menor que −1, ele fica entre **−1 e −2**.",
    ],
  },

  D18: {
    conceito:
      "Operar com números inteiros (positivos e negativos) exige separar duas regras diferentes: a regra de soma/subtração (ganho e dívida) e a regra de sinais da multiplicação/divisão.",
    oQueSaber: [
      "Soma/subtração: sinais iguais → soma e mantém o sinal; sinais diferentes → subtrai e fica o sinal do maior em valor.",
      "Multiplicação/divisão: sinais iguais dão POSITIVO (+); sinais diferentes dão NEGATIVO (−).",
      "Ordem das operações: 1º parênteses, 2º potências/raízes, 3º multiplicação e divisão, 4º adição e subtração.",
    ],
    dica: "Nunca use 'menos com menos dá mais' numa SOMA! Em −5 − 3 você somou duas dívidas = −8. Só vira positivo na multiplicação: (−5) × (−3) = +15!",
    formulaPalavras: [
      "Soma de negativos = junta a dívida (continua negativo)",
      "Multiplicação/divisão: sinais iguais = positivo (+) · sinais diferentes = negativo (−)",
    ],
    desenho: "RETA_INTEIROS",
    exemplo:
      "**Exemplo resolvido:** Calcule **−4 + 3 × (−2)**:\n\n1. Primeiro a multiplicação: 3 × (−2) = **−6**.\n2. Depois a soma: −4 + (−6) = **−10**.",
    cuidados: [
      "Respeite a prioridade da multiplicação antes da soma/subtração!",
      "Atenção às potências: (−3)² = +9, mas −3² (sem parênteses) = −9.",
    ],
  },

  D19: {
    conceito:
      "Problemas com números naturais no 9º ano costumam combinar duas ou mais operações (soma, subtração, multiplicação, divisão, múltiplos ou divisores) em situações reais de planejamento e orçamento.",
    oQueSaber: [
      "Leia o enunciado inteiro separando o que é dado fixo e o que varia por quantidade.",
      "Organize o cálculo em etapas numeradas para não perder um passo intermediário.",
      "Mínimo Múltiplo Comum (MMC) resolve encontros periódicos ('de quantos em quantos dias voltam a sair juntos?'); Máximo Divisor Comum (MDC) resolve divisões no maior tamanho possível sem sobrar resto.",
    ],
    dica: "Depois de achar o número final, releia a pergunta para confirmar se ela pediu o total, a diferença, o resto ou a quantidade de grupos!",
    formulaPalavras: [
      "Encontros que se repetem → Mínimo Múltiplo Comum (MMC)",
      "Dividir no maior pedaço igual sem sobra → Máximo Divisor Comum (MDC)",
    ],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** Dois ônibus saem juntos às 8h: a linha A sai a cada **12 min** e a linha B a cada **18 min**. Depois de quantos minutos sairão juntos de novo?\n\n- Múltiplos de 12: 12, 24, **36**...\n- Múltiplos de 18: 18, **36**...\n- Voltam a sair juntos após **36 minutos** (às 8h36).",
    cuidados: [
      "Não execute apenas a primeira conta que aparecer — verifique se há taxa fixa, desconto ou mais de uma etapa envolvida.",
    ],
  },

  D20: {
    conceito:
      "Problemas com números inteiros aplicam valores positivos e negativos a situações como variação de temperatura, saldo bancário (créditos e débitos), altitude/profundidade e fuso horário.",
    oQueSaber: [
      "Variação (amplitude) = valor final − valor inicial (lembre que subtrair um número negativo equivale a SOMAR!).",
      "Crédito/depósito/subida = positivo (+); débito/saque/descida = negativo (−).",
      "Diferença entre +5 °C e −3 °C é 5 − (−3) = 5 + 3 = 8 °C (são 8 graus de distância na reta!).",
    ],
    dica: "Desenhe uma pequena reta com o zero no meio: para ir de −3 °C até +5 °C, você sobe 3 graus até chegar no zero e mais 5 graus até o +5 → total 8 °C!",
    formulaPalavras: ["Variação = valor final − valor inicial (distância total percorrida na reta)"],
    desenho: "RETA_INTEIROS",
    exemplo:
      "**Exemplo resolvido:** Uma conta bancária tinha saldo de **−R$ 120** (negativo). A pessoa depositou **R$ 300** e pagou uma conta de **R$ 210**. Qual o saldo final?\n\n1. −120 + 300 = **+R$ 180**.\n2. +180 − 210 = **−R$ 30** (ficou R$ 30 negativo).",
    cuidados: [
      "Para achar a diferença entre um positivo e um negativo (ex.: +5 e −3), NÃO faça 5 − 3 = 2! A distância real entre eles é 5 + 3 = 8.",
    ],
  },

  D21: {
    conceito:
      "Qualquer número racional pode ser escrito como fração, número decimal ou porcentagem — dominar essa troca rápida agiliza metade das questões do SAEB.",
    oQueSaber: [
      "Fração → decimal: divida o numerador pelo denominador.",
      "Decimal → porcentagem: multiplique por 100 (ande a vírgula duas casas para a direita).",
      "Porcentagem → fração: escreva o valor sobre 100 e simplifique (ex.: 40% = 40/100 = 2/5).",
    ],
    dica: "Para passar decimal para porcentagem, ande a vírgula 2 casas para a direita: 0,08 = 8%, 0,8 = 80%, 1,25 = 125%!",
    formulaPalavras: [
      "Fração → Decimal = cima ÷ baixo",
      "Decimal → Porcentagem = decimal × 100",
    ],
    tabela: {
      cabecalho: ["Fração", "Decimal", "Porcentagem"],
      linhas: [
        ["1/5", "0,2", "20%"],
        ["1/4", "0,25", "25%"],
        ["1/2", "0,5", "50%"],
        ["3/4", "0,75", "75%"],
        ["1/8", "0,125", "12,5%"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** Em uma pesquisa, **3 em cada 8** entrevistados preferem ler no celular. Quanto isso vale em porcentagem?\n\n1. Divida: 3 ÷ 8 = **0,375**.\n2. Multiplique por 100: 0,375 × 100 = **37,5%**.",
    cuidados: [
      "Não confunda 0,5 (que é 50%) com 0,05 (que é 5%) — sempre mova a vírgula exatamente DUAS casas!",
    ],
  },

  D22: {
    conceito:
      "Uma fração aparece em problemas com quatro significados: parte de um todo, quociente (divisão), razão (comparação entre duas quantidades) e operador (fração DE um número).",
    oQueSaber: [
      "Fração como operador ('2/5 de 40'): divida pelo de baixo e multiplique pelo de cima.",
      "Fração como razão ('3 meninas para cada 5 alunos'): 3/5.",
      "Se você gastou 3/8 do salário, o que SOBROU é o complemento até o inteiro: 8/8 − 3/8 = 5/8!",
    ],
    dica: "Sempre que aparecer a palavra 'DE' depois de uma fração (como '3/5 de 200'), troque o 'DE' por MULTIPLICAÇÃO: divide pelo de baixo, multiplica pelo de cima!",
    formulaPalavras: ["Fração de um valor = (valor ÷ denominador) × numerador"],
    desenho: "FRACAO_BARRA",
    exemplo:
      "**Exemplo resolvido:** Um tanque de **60 litros** está com **3/4** da sua capacidade. Quantos litros há no tanque?\n\n1. Divide pelo denominador: 60 ÷ 4 = 15 litros (cada quarto).\n2. Multiplica pelo numerador: 15 × 3 = **45 litros**.",
    cuidados: [
      "Atenção ao que sobra: se o enunciado diz que gastou 2/5 e pergunta quanto RESTA, calcule 3/5 (e não 2/5)!",
    ],
  },

  D23: {
    conceito:
      "Frações equivalentes representam exatamente a mesma porção, mesmo escritas com números diferentes. Simplificar uma fração é dividi-la em cima e embaixo pelo mesmo divisor até chegar à forma irredutível.",
    oQueSaber: [
      "Multiplicar ou dividir numerador e denominador pelo mesmo número (diferente de zero) gera uma fração equivalente.",
      "Teste rápido (produto cruzado): duas frações são equivalentes quando a multiplicação em X dá o mesmo resultado.",
      "Na forma irredutível, não existe nenhum número maior que 1 que divida cima e baixo ao mesmo tempo.",
    ],
    dica: "Para conferir se duas frações são equivalentes em 3 segundos, multiplique em cruz (cima de uma × baixo da outra): se os dois resultados forem iguais, elas são equivalentes!",
    formulaPalavras: ["Frações equivalentes = numerador e denominador multiplicados (ou divididos) pelo mesmo número"],
    desenho: "FRACAO_BARRA",
    exemplo:
      "**Exemplo resolvido:** Simplifique **18/24**:\n\n- Dividindo cima e baixo por 6: 18 ÷ 6 = 3 e 24 ÷ 6 = 4 → **3/4**.\n- Conferência em cruz: 18 × 4 = 72 e 24 × 3 = 72 ✓.",
    cuidados: [
      "Somar ou subtrair o mesmo número em cima e embaixo destrói a equivalência (3/4 ≠ 4/5)!",
    ],
  },

  D24: {
    conceito:
      "As casas depois da vírgula continuam o sistema decimal dividindo por 10 a cada passo: décimos (0,1), centésimos (0,01) e milésimos (0,001).",
    oQueSaber: [
      "1ª casa após a vírgula = décimos (÷ 10) · 2ª casa = centésimos (÷ 100) · 3ª casa = milésimos (÷ 1 000).",
      "Zeros no final da parte decimal não alteram o valor (0,4 = 0,40 = 0,400), mas zeros NO MEIO alteram (0,4 ≠ 0,04)!",
      "Decomposição decimal: 3,47 = 3 + 0,4 + 0,07.",
    ],
    dica: "Para comparar números decimais sem erro, complete com zeros à direita até todos ficarem com o mesmo número de casas depois da vírgula!",
    formulaPalavras: ["Número decimal = parte inteira + décimos + centésimos + milésimos"],
    desenho: "RETA_DECIMAIS",
    exemplo:
      "**Exemplo resolvido:** Qual é maior: **0,8** ou **0,75**?\n\n- Igualando para duas casas: **0,80** vs **0,75** → **0,8** é maior!",
    cuidados: [
      "Não confunda 3 centésimos (0,03) com 3 décimos (0,3) — conte sempre quantas casas existem após a vírgula.",
    ],
  },

  D25: {
    conceito:
      "Calcular com racionais (frações e decimais, positivos e negativos) exige escolher a regra certa para cada operação.",
    oQueSaber: [
      "Soma/subtração de frações: precisa de denominadores iguais (use frações equivalentes / MMC) e NUNCA some os denominadores!",
      "Multiplicação de frações: multiplica cima com cima e baixo com baixo.",
      "Divisão de frações: repete a primeira fração e multiplica pelo inverso da segunda.",
      "Multiplicação de decimais: multiplique sem vírgula e no final some a quantidade total de casas decimais dos dois fatores.",
    ],
    dica: "Em expressões que misturam fração e decimal (ex.: 1/2 + 0,75), passe tudo para o formato mais fácil (0,5 + 0,75 = 1,25)!",
    formulaPalavras: [
      "Multiplicação de frações = (cima × cima) ÷ (baixo × baixo)",
      "Divisão de frações = 1ª fração × inverso da 2ª fração",
    ],
    desenho: "FRACAO_BARRA",
    exemplo:
      "**Exemplo resolvido:** Calcule **2/3 + 1/6**:\n\n1. Transforme 2/3 em sextos (×2 em cima e embaixo): **4/6**.\n2. Some apenas os numeradores: 4/6 + 1/6 = **5/6**.",
    cuidados: [
      "Nunca faça 2/3 + 1/6 = 3/9 somando os denominadores — só somamos frações com o mesmo denominador!",
    ],
  },

  D26: {
    conceito:
      "Problemas com números racionais aplicam frações e decimais a receitas, contas de energia, compras por quilo, divisão de despesas e medição de sobras.",
    oQueSaber: [
      "Preço por peso ou litro: valor total = quantidade × preço unitário.",
      "Quando um problema tira uma fração do TODO e depois uma fração do que SOBROU, calcule quanto sobrou antes da segunda etapa!",
      "Confira se a resposta faz sentido por estimativa (ex.: 2,9 kg × R$ 10 deve dar perto de R$ 29).",
    ],
    dica: "Faça sempre uma estimativa mental rápida antes de escolher a alternativa — ela elimina na hora qualquer erro de posição da vírgula!",
    formulaPalavras: ["Valor total = quantidade × preço unitário · Fração do restante = calcula a sobra primeiro"],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** Clara comprou **2,4 kg** de maçã a **R$ 6,50** o quilo.\n\n1. Multiplique 24 × 65 = 1 560.\n2. Juntando as 2 casas decimais (uma de 2,4 e uma de 6,5): **R$ 15,60**.\n3. Estimativa: ~2,5 × 6 = 15 → bate certinho ✓.",
    cuidados: [
      "Atenção à diferença entre '1/3 do total' e '1/3 do que restou' — releia essa frase com calma!",
    ],
  },

  D27: {
    conceito:
      "Quando um número não tem raiz quadrada exata (como raiz de 10 ou raiz de 20), encontramos seu valor aproximado encaixando-o entre dois quadrados perfeitos vizinhos!",
    oQueSaber: [
      "Quadrados perfeitos úteis até 15: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225.",
      "Se o número está entre 16 e 25, sua raiz quadrada está entre 4 e 5.",
      "Observe de qual quadrado perfeito ele está mais perto para estimar a 1ª casa decimal.",
    ],
    dica: "Teste o quadrado da aproximação para conferir! Por exemplo, 4,5 × 4,5 = 20,25 → logo, raiz de 20 é bem pertinho de 4,5 (≈ 4,47).",
    formulaPalavras: ["Raiz aproximada = encaixar entre os dois quadrados perfeitos vizinhos"],
    desenho: "RETA_DECIMAIS",
    exemplo:
      "**Exemplo resolvido:** Entre quais números inteiros está a **raiz quadrada de 30**?\n\n- 5² = **25** e 6² = **36**.\n- Como 30 está entre 25 e 36 (praticamente no meio), a raiz de 30 vale aproximadamente **5,5** (pois 5,5² = 30,25).",
    cuidados: [
      "Nunca divida o número por 2 para achar a raiz quadrada! Raiz de 30 NÃO é 15 (15 × 15 = 225!).",
    ],
  },

  D28: {
    conceito:
      "Porcentagem no 9º ano envolve calcular descontos, acréscimos (juros/aumentos), descobrir qual porcentagem uma parte representa do total e lidar com aumentos/descontos sucessivos.",
    oQueSaber: [
      "Calcular taxa de um valor: (taxa ÷ 100) × valor.",
      "Descobrir a porcentagem: (parte ÷ total) × 100.",
      "Desconto de 20% = pagar 80% (× 0,80); aumento de 15% = pagar 115% (× 1,15).",
      "Dois descontos seguidos (ex.: 10% + 10%) NÃO somam 20%, pois o segundo incide sobre o valor já reduzido!",
    ],
    dica: "Para calcular rápido sem decorar fórmula: ache 10% (dividindo por 10) e 1% (dividindo por 100) — com eles você monta qualquer porcentagem!",
    formulaPalavras: [
      "Porcentagem de um valor = (taxa ÷ 100) × valor",
      "Taxa percentual = (parte ÷ total) × 100",
    ],
    desenho: "PORCENTAGEM",
    exemplo:
      "**Exemplo resolvido:** Um produto de **R$ 200** teve **15% de desconto**. Qual o preço final?\n\n1. 10% de 200 = 20 · 5% de 200 = 10 → 15% = **R$ 30**.\n2. Preço final: 200 − 30 = **R$ 170**.",
    cuidados: [
      "Se um preço sobe 20% e depois cai 20%, ele NÃO volta ao valor original! Ex.: 100 → sobe 20% = 120 → cai 20% (de 120, que é 24) = **96**!",
    ],
  },

  D29: {
    conceito:
      "Grandezas proporcionais variam juntas seguindo uma regra: na proporção direta, quando uma dobra a outra também dobra; na proporção inversa, quando uma dobra a outra cai pela metade!",
    oQueSaber: [
      "Proporção DIRETA: mais produtos → maior preço; mais horas → mais peças produzidas (multiplica cruzado).",
      "Proporção INVERSA: mais velocidade → MENOS tempo; mais trabalhadores → MENOS dias de obra (multiplica em linha reta!).",
      "Sempre identifique se é direta ou inversa ANTES de montar a conta.",
    ],
    dica: "Faça sempre a pergunta mágica: 'Se eu DOBRAR a primeira grandeza, a segunda vai AUMENTAR (direta) ou DIMINUIR (inversa)?'.",
    formulaPalavras: [
      "Proporção direta = se uma aumenta, a outra aumenta (multiplica em X)",
      "Proporção inversa = se uma aumenta, a outra diminui (multiplica em linha reta)",
    ],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** **4 operários** pintam uma escola em **6 dias**. Em quantos dias **8 operários** (no mesmo ritmo) fariam o serviço?\n\n- Mais operários → **MENOS dias** (proporção **inversa**!).\n- Multiplica em linha: 4 × 6 = 8 × dias → 24 = 8 × dias → **3 dias**.",
    cuidados: [
      "Multiplicar cruzado em problema de velocidade/tempo ou operários/dias é a maior rasteira do 9º ano — sempre teste se é inversa primeiro!",
    ],
  },

  D30: {
    conceito:
      "Calcular o valor numérico de uma expressão algébrica é substituir cada letra pelo número dado no enunciado e resolver a conta respeitando a ordem das operações.",
    oQueSaber: [
      "Um número colado numa letra indica multiplicação (ex.: 3x significa 3 × valor de x).",
      "Sempre coloque parênteses ao substituir um número NEGATIVO (ex.: (−2)² = +4).",
      "Ordem: 1º potências, 2º multiplicações e divisões, 3º adições e subtrações.",
    ],
    dica: "Substitua cada letra dentro de parênteses! Se x = −3, escreva 2 × (−3) em vez de 2 − 3 — você nunca mais vai errar sinal!",
    formulaPalavras: ["Valor numérico = trocar cada letra pelo valor dado (entre parênteses) e resolver na ordem correta"],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** Calcule o valor de **2 × (valor)² − 3 × (valor) + 1** quando o valor é **−2**:\n\n1. Potência: (−2)² = **+4**.\n2. Multiplicações: 2 × 4 = **8** e −3 × (−2) = **+6**.\n3. Soma final: 8 + 6 + 1 = **15**.",
    cuidados: [
      "Não junte o número com o algarismo substituído como se fosse um número de dois dígitos (se x = 5, 3x é 3 × 5 = 15, e NÃO 35!).",
    ],
  },

  D31: {
    conceito:
      "Uma equação do 2º grau tem a incógnita elevada ao quadrado (expoente 2) e aparece em problemas de área de terrenos, produtos de números consecutivos e trajetórias.",
    oQueSaber: [
      "Equações incompletas (ex.: lado² = 49) resolvem direto com raiz quadrada.",
      "Na forma completa (ax² + bx + c = 0), calculamos o discriminante (delta = b² − 4 × a × c) e depois as raízes.",
      "Em problemas reais de medida (lado, idade, quantidade), descarte a raiz negativa se ela não fizer sentido!",
    ],
    dica: "Na prova de múltipla escolha, você também pode TESTAR as alternativas na história do enunciado para conferir se sua resposta fecha certinho!",
    formulaPalavras: [
      "Discriminante (delta) = (coeficiente do meio)² − 4 × (primeiro coeficiente) × (termo independente)",
      "Raízes = (−coeficiente do meio ± raiz de delta) ÷ (2 × primeiro coeficiente)",
    ],
    desenho: "PERIMETRO_AREA",
    exemplo:
      "**Exemplo resolvido:** Um terreno retangular tem comprimento **3 metros maior** que a largura e área de **40 m²**. Qual é a largura?\n\n- largura × (largura + 3) = 40.\n- Testando inteiros: **5 × 8 = 40**! Logo, a largura mede **5 m** (e o comprimento, 8 m).",
    cuidados: [
      "Na fórmula de Bhaskara, não esqueça de inverter o sinal de 'b' (−b) e de conferir se o problema pede a largura, o comprimento ou o perímetro!",
    ],
  },

  D32: {
    conceito:
      "Encontrar a expressão algébrica de uma sequência (de números ou figuras com palitos/quadradinhos) é descobrir a regra geral que calcula qualquer posição sem precisar desenhar até o termo 100!",
    oQueSaber: [
      "Observe de quanto em quanto a sequência aumenta a cada passo — esse salto constante multiplica a posição!",
      "Depois descubra quanto precisa somar ou tirar para bater com o 1º termo.",
      "Sempre teste a regra encontrada na posição 1, na posição 2 e na posição 3!",
    ],
    dica: "Teste todas as fórmulas das alternativas trocando a posição por 1, 2 e 3: a única fórmula correta tem que acertar TODOS os termos da tabela!",
    formulaPalavras: ["Regra linear = (salto constante × posição) + ajuste inicial"],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** Sequência de palitos: Figura 1 tem **4**, Figura 2 tem **7**, Figura 3 tem **10**.\n\n1. Sobe sempre de **3 em 3** → começa com `3 × posição`.\n2. Na posição 1: 3 × 1 = 3; para dar 4, somamos **+1**.\n3. Regra geral: **3 × posição + 1**. Teste na 3ª: 3 × 3 + 1 = 10 ✓.",
    cuidados: [
      "Não teste a fórmula apenas no 1º termo — duas fórmulas diferentes podem coincidir no termo 1 e divergir no termo 2!",
    ],
  },

  D33: {
    conceito:
      "Montar e resolver uma equação ou inequação do 1º grau é traduzir uma frase em português para uma balança matemática onde um valor desconhecido precisa ser descoberto.",
    oQueSaber: [
      "Traduções comuns: 'o dobro' (2×), 'o triplo' (3×), 'a metade' (÷ 2), 'aumentado de 5' (+ 5), 'diminuído de 3' (− 3).",
      "Para isolar o valor desconhecido, passe os termos para o outro lado fazendo a operação inversa.",
      "Inequação usa sinais de desigualdade: maior (>), menor (<), no mínimo (≥) e no máximo (≤).",
    ],
    dica: "Traduziu o texto para a equação? Resolva e coloque o resultado de volta na frase original para conferir se a história fecha!",
    formulaPalavras: ["Resolver equação = isolar o desconhecido aplicando operações inversas nos dois lados"],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** *'Um motorista cobra R$ 6 de taxa fixa mais R$ 2 por quilômetro. Se a corrida deu R$ 24, quantos quilômetros foram rodados?'*\n\n1. Equação: 6 + (2 × quilômetros) = 24.\n2. Tirando a taxa fixa: 2 × quilômetros = 24 − 6 = 18.\n3. Dividindo por 2: quilômetros = 18 ÷ 2 = **9 km**.",
    cuidados: [
      "Na inequação, se multiplicar ou dividir os dois lados por um número negativo, lembre de inverter o sinal de desigualdade!",
    ],
  },

  D34: {
    conceito:
      "Um sistema de equações do 1º grau aparece quando há DOIS valores desconhecidos (como preço do pastel e preço do suco, ou quantidade de carros e motos) e o problema dá DUAS informações sobre eles.",
    oQueSaber: [
      "Cada frase do problema vira uma equação ligando as duas incógnitas.",
      "Método da adição: some (ou subtraia) as equações para eliminar uma incógnita na hora.",
      "Método da substituição: isole uma incógnita na equação mais simples e substitua na outra.",
    ],
    dica: "Se uma questão pede apenas qual sistema representa o problema, confira se cada equação mistura os coeficientes certos com o total certo (ex.: rodas com total de rodas, veículos com total de veículos)!",
    formulaPalavras: ["Sistema = 2 equações simultâneas para encontrar 2 valores desconhecidos"],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** Num estacionamento há **10 veículos** entre carros (4 rodas) e motos (2 rodas), somando **32 rodas**.\n\n- Equação 1 (veículos): carros + motos = 10.\n- Equação 2 (rodas): (4 × carros) + (2 × motos) = 32.\n- Resolvendo: **6 carros** (24 rodas) e **4 motos** (8 rodas) → 6 + 4 = 10 e 24 + 8 = 32 ✓.",
    cuidados: [
      "Não misture unidades na mesma equação (ex.: nunca some quantidade de carros com total de rodas!).",
    ],
  },

  D35: {
    conceito:
      "Cada equação do 1º grau com duas variáveis desenha uma reta no plano cartesiano. A solução do sistema de duas equações é exatamente o PONTO ONDE AS DUAS RETAS SE CRUZAM!",
    oQueSaber: [
      "Para achar a solução olhando o gráfico, basta ler as coordenadas (X, Y) do ponto de interseção das duas retas.",
      "Esse ponto (X, Y) satisfaz as DUAS equações ao mesmo tempo.",
      "Retas paralelas nunca se cruzam → sistema sem solução.",
    ],
    dica: "Achou o ponto onde as retas se cruzam no gráfico? Substitua o X e o Y desse ponto nas duas equações para confirmar 100%!",
    formulaPalavras: ["Solução gráfica do sistema = ponto (X, Y) onde as duas retas se cruzam"],
    desenho: "PLANO_CARTESIANO",
    exemplo:
      "**Exemplo resolvido:** Se duas retas se cruzam no ponto **(3, 2)** no plano cartesiano, então a solução do sistema é **X = 3 e Y = 2** (por exemplo, X + Y = 5 e X − Y = 1).",
    cuidados: [
      "Leia primeiro o valor no eixo horizontal (X) e depois no eixo vertical (Y) — inverter (3, 2) para (2, 3) é o erro clássico!",
    ],
  },

  D36: {
    conceito:
      "No 9º ano, tabelas e gráficos (de barras, linhas e setores/pizza) exigem interpretar variações, comparar tendências de crescimento/queda e calcular médias ou porcentagens a partir dos dados exibidos.",
    oQueSaber: [
      "Gráfico de linhas mostra evolução ao longo do tempo (subidas, quedas e estabilidade).",
      "Gráfico de setores (pizza) mostra partes de um todo de 100%.",
      "Leia título, legenda, eixos e a unidade dos números (às vezes está escrito 'em milhares'!).",
    ],
    dica: "Antes de fazer qualquer conta, olhe a unidade no topo do eixo (reais? milhares? porcentagem?) e confirme qual curva ou cor a legenda indica.",
    formulaPalavras: ["Variação entre dois períodos = valor final − valor inicial"],
    desenho: "GRAFICO_BARRAS",
    exemplo:
      "**Exemplo resolvido:** No gráfico acima, **Futebol = 12**, **Vôlei = 8** e **Basquete = 4** (total = 24 votos). Logo, Futebol representa **12 ÷ 24 = 0,5 = 50%** dos votos!",
    cuidados: [
      "Em gráficos de linhas, o maior **crescimento** acontece no trecho mais inclinado para cima — nem sempre no ponto mais alto!",
    ],
  },

  D37: {
    conceito:
      "Associar uma tabela ao seu gráfico correspondente (ou vice-versa) é conferir se cada categoria da tabela bate com a altura da barra, a fatia da pizza ou o ponto da linha no gráfico.",
    oQueSaber: [
      "Comece conferindo o maior e o menor valor da tabela — isso já elimina 2 ou 3 gráficos errados em segundos!",
      "Verifique se os valores intermediários respeitam as proporções (ex.: se um valor é o dobro do outro, a barra também deve ter o dobro da altura).",
      "Em gráfico de setores (pizza), 50% ocupa exatamente metade do círculo e 25% ocupa um quarto.",
    ],
    dica: "Não tente conferir tudo de uma vez: cheque o MAIOR valor, o MENOR valor e o 1º item da tabela para filtrar as opções rapidamente!",
    formulaPalavras: ["Tabela ↔ Gráfico = mesmas categorias + mesmas proporções exatas"],
    desenho: "GRAFICO_BARRAS",
    exemplo:
      "**Exemplo resolvido:** Uma tabela mostra **A = 50%**, **B = 25%** e **C = 25%**. No gráfico de setores (pizza), o único desenho correto precisa mostrar **A ocupando metade exata** e **B e C dividindo a outra metade em duas fatias iguais**.",
    cuidados: [
      "Fique atento a gráficos com os rótulos das barras trocados de lugar mesmo com as alturas parecidas!",
    ],
  },

  "BNCC-MT9-N": {
    conceito:
      "Este bloco reúne três tipos especiais de números do 9º ano: notação científica (para números gigantes ou minúsculos), dízimas periódicas (decimais infinitos que se repetem, como 0,333... = 1/3) e números irracionais (decimais infinitos sem repetição, como pi e raiz de 2).",
    oQueSaber: [
      "Notação científica escreve o número como: (número entre 1 e menor que 10) × potência de 10.",
      "Número grande (> 1) usa expoente POSITIVO (ex.: 450 000 = 4,5 × 10⁵); número muito pequeno (< 1) usa expoente NEGATIVO (ex.: 0,003 = 3 × 10⁻³).",
      "Racionais viram fração (incluindo dízimas periódicas); irracionais (raiz não exata, pi) NÃO viram fração.",
    ],
    dica: "Para achar o expoente na notação científica, conte exatamente quantas casas a vírgula andou até deixar apenas 1 algarismo diferente de zero antes dela!",
    formulaPalavras: ["Notação científica = (valor de 1 até menor que 10) × potência de 10"],
    desenho: "RETA_DECIMAIS",
    exemplo:
      "**Exemplo resolvido:** Escreva **320 000** em notação científica:\n\n- A vírgula sai do final e anda **5 casas para a esquerda** até ficar após o 3: **3,2 × 10⁵**.",
    cuidados: [
      "32 × 10⁴ NÃO está em notação científica padrão porque 32 é maior ou igual a 10 — o fator da frente precisa ficar entre 1 e 9,99...!",
    ],
  },

  "BNCC-MT9-A": {
    conceito:
      "Uma função liga cada valor de entrada (X) a um único valor de saída (Y) por uma lei de formação. A função afim (1º grau) tem gráfico em linha reta e aparece em tarifas com valor fixo + taxa variável.",
    oQueSaber: [
      "Função afim: valor final = (taxa por unidade × quantidade) + valor fixo inicial.",
      "No gráfico, o valor fixo é exatamente o ponto onde a reta corta o eixo vertical Y!",
      "Se a taxa por unidade é positiva, a reta sobe (crescente); se é negativa, a reta desce (decrescente).",
    ],
    dica: "Para descobrir a fórmula olhando uma tabela ou gráfico: 1) olhe onde X = 0 para achar o valor fixo; 2) veja quanto Y muda quando X aumenta 1 para achar a taxa!",
    formulaPalavras: ["Função afim = (taxa por unidade × entrada) + valor fixo inicial"],
    desenho: "PLANO_CARTESIANO",
    exemplo:
      "**Exemplo resolvido:** Uma academia cobra **R$ 50 de matrícula** (fixo) mais **R$ 80 por mês**.\n\n- Lei de formação: **Total = (80 × meses) + 50**.\n- Em 4 meses: 80 × 4 + 50 = 320 + 50 = **R$ 370**.",
    cuidados: [
      "Não multiplique o valor fixo pelo número de meses — a taxa fixa entra apenas UMA vez na soma!",
    ],
  },

  "BNCC-MT9-G": {
    conceito:
      "Quando retas paralelas são cortadas por retas transversais, os ângulos formados repetem medidas iguais (ou somam 180°) e os segmentos ficam proporcionais — esse é o Teorema de Tales!",
    oQueSaber: [
      "Retas paralelas cortadas por transversal formam ângulos correspondentes e alternos IGUAIS; ângulos adjacentes numa linha reta somam 180°.",
      "Teorema de Tales: os pedaços de uma transversal são proporcionais aos pedaços correspondentes da outra.",
      "Triângulos com dois ângulos iguais são semelhantes e têm lados proporcionais.",
    ],
    dica: "Em retas paralelas com transversal, só existem DOIS tamanhos de ângulo no desenho todo: todos os agudos são iguais entre si, todos os obtusos são iguais entre si, e um agudo + um obtuso somam 180°!",
    formulaPalavras: ["Teorema de Tales: parte de cima ÷ parte de baixo (lado esquerdo) = parte de cima ÷ parte de baixo (lado direito)"],
    desenho: "AMPLIACAO_MALHA",
    exemplo:
      "**Exemplo resolvido:** Três ruas paralelas cortam duas avenidas: na primeira avenida os trechos medem **40 m** e **60 m**; na segunda, o primeiro trecho mede **50 m**. Quanto mede o segundo?\n\n- 40 ÷ 60 = 50 ÷ segundo → 40 × segundo = 3 000 → segundo = **75 metros**.",
    cuidados: [
      "Mantenha sempre a mesma ordem nas frações do Teorema de Tales (cima sobre baixo dos dois lados)!",
    ],
  },

  "BNCC-MT9-M": {
    conceito:
      "Este bloco reúne o volume do cilindro (latas, caixas-d'água redondas) e grandezas compostas do dia a dia, como velocidade média e densidade demográfica.",
    oQueSaber: [
      "Volume do cilindro = área da base circular × altura = pi × raio × raio × altura.",
      "Velocidade média = distância percorrida ÷ tempo gasto (ex.: km/h).",
      "Densidade demográfica = número de habitantes ÷ área da região (hab/km²).",
    ],
    dica: "Em problemas de cilindro, confira se o enunciado deu o DIÂMETRO — se deu o diâmetro, divida por 2 antes de elevar o raio ao quadrado!",
    formulaPalavras: [
      "Volume do cilindro = pi × raio × raio × altura",
      "Velocidade média = distância ÷ tempo",
      "Densidade demográfica = população ÷ área",
    ],
    desenho: "CIRCULO_ELEMENTOS",
    exemplo:
      "**Exemplo resolvido:** Um carro percorre **240 km** em **3 horas**. Qual foi sua velocidade média?\n\n- Velocidade média = 240 ÷ 3 = **80 km/h**.",
    cuidados: [
      "Em velocidade média, confira se distância e tempo combinam (km com horas → km/h; metros com segundos → m/s)!",
    ],
  },

  "BNCC-MT9-E": {
    conceito:
      "Estatística resume conjuntos de dados com três medidas centrais — média, mediana e moda — além de calcular a probabilidade de eventos em experimentos aleatórios.",
    oQueSaber: [
      "Média aritmética = soma de todos os valores ÷ quantidade de valores.",
      "Mediana = valor bem do MEIO depois de colocar os dados em ordem crescente (se houver quantidade par, faz a média dos dois centrais).",
      "Moda = valor que mais se repete no conjunto.",
      "Probabilidade = casos favoráveis ÷ total de casos possíveis.",
    ],
    dica: "NUNCA calcule a mediana antes de ordenar os números do menor para o maior! Guarde o truque dos nomes: MOda = o que está na moda (mais aparece); MEdiana = o do MEio.",
    formulaPalavras: [
      "Média = soma de todos os valores ÷ total de valores",
      "Mediana = termo central da lista em ordem crescente",
      "Moda = valor mais frequente",
    ],
    desenho: "GRAFICO_BARRAS",
    exemplo:
      "**Exemplo resolvido:** Notas de um aluno: **6, 8, 10, 6, 5**. Ordenando: **5, 6, 6, 8, 10**.\n\n- **Média:** (5 + 6 + 6 + 8 + 10) ÷ 5 = 35 ÷ 5 = **7**.\n- **Mediana (meio):** **6**.\n- **Moda (mais repete):** **6**.",
    cuidados: [
      "Achar a mediana sem ordenar os dados antes é o erro mais comum em estatística!",
    ],
  },
};
