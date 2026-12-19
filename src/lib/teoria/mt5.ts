import type { ConteudoTeoria } from "./tipos";

/** Teoria completa estilo Promover 5.0 para TODAS as 32 habilidades de Matemática do 5º ano. */
export const TEORIA_MT5: Record<string, ConteudoTeoria> = {
  D1: {
    conceito:
      "Ler mapas, plantas de sala e trajetos em quadriculados significa descobrir onde um objeto está ou qual caminho alguém deve seguir, sempre observando a partir de quem está olhando.",
    oQueSaber: [
      "Diferenciar esquerda, direita, frente e atrás a partir da posição do personagem.",
      "Ler coordenadas simples de letra e número em mapas (como B3: coluna B, linha 3).",
      "Contar passos em quadriculados seguindo setas e giros.",
    ],
    dica: "Antes de escolher esquerda ou direita, pergunte: 'Para que lado o personagem está olhando?'. Se ajudar, gire levemente o caderno na direção dele.",
    formulaPalavras: ["Direita ou esquerda = sempre pelo ponto de vista de quem se movimenta"],
    desenho: "PLANO_CARTESIANO",
    exemplo:
      "**Exemplo resolvido:** Em um mapa da escola, Ana sai da porta e anda **2 quarteirões para frente**, depois vira à **direita** e anda **1 quarteirão**. Ao contar os passos, o número 1 começa no primeiro quarteirão andado — nunca no ponto onde ela já estava parada.",
    cuidados: [
      "Não use a sua própria direita quando o personagem estiver de frente para você (a direita dele fica do lado oposto).",
      "Não conte a casa de saída como se já fosse o primeiro passo.",
    ],
  },

  D2: {
    conceito:
      "Figuras 3D (tridimensionais) têm altura, largura e profundidade. Elas se dividem em poliedros (feitos só de partes retas, como caixas e pirâmides) e corpos redondos (que têm parte curva, como bola, lata e casquinha de sorvete). Planificação é o desenho da figura desmontada sobre a mesa.",
    oQueSaber: [
      "Poliedros têm faces (lados planos), arestas (linhas onde as faces se encontram) e vértices (pontas/quinas).",
      "Prisma tem duas bases iguais e lados retangulares; pirâmide tem uma base e lados triangulares que se encontram num bico.",
      "Corpos redondos principais: cilindro (lata), cone (chapéu de festa) e esfera (bola).",
    ],
    dica: "Imagine desmontar uma embalagem de papelão (caixa de creme dental ou de leite) e abrir sobre a mesa para visualizar a planificação.",
    formulaPalavras: [
      "Poliedro = só faces planas (cubo, bloco retangular, pirâmide)",
      "Corpo redondo = tem superfície curva que rola (cilindro, cone, esfera)",
    ],
    desenho: "SOLIDOS_PLANIFICACAO",
    exemplo:
      "**Exemplo resolvido:** Um **cubo** tem **6 faces quadradas**, **12 arestas** e **8 vértices**. Se abrirmos o cubo, sua planificação precisa ter exatamente **6 quadrados** que, ao dobrar, não fiquem um por cima do outro.",
    cuidados: [
      "Não confunda prisma triangular (tem 2 triângulos nas pontas, como uma barra de chocolate) com pirâmide triangular (tem só 1 base e fecha num bico).",
      "Na planificação, se duas abas se dobrarem para o mesmo lugar, a caixa fica aberta de um lado — logo, não fecha o sólido.",
    ],
  },

  D3: {
    conceito:
      "Polígonos são figuras planas fechadas feitas apenas com linhas retas. Podemos classificá-los pelo número de lados e pelos tipos de ângulos (aberturas entre dois lados).",
    oQueSaber: [
      "Nomes pelos lados: triângulo (3), quadrilátero (4), pentágono (5), hexágono (6).",
      "Ângulo reto mede exatamente 90° (igual ao canto de uma folha de caderno).",
      "Ângulo agudo é mais fechado que o reto (< 90°); ângulo obtuso é mais aberto (> 90°).",
    ],
    dica: "Use o canto reto de uma folha ou régua para comparar se o ângulo da figura é igual (reto), menor (agudo) ou maior (obtuso).",
    formulaPalavras: ["Ângulo reto = 90° · Agudo = menor que 90° · Obtuso = maior que 90°"],
    desenho: "ANGULOS",
    exemplo:
      "**Exemplo resolvido:** Uma placa de trânsito em formato de **hexágono** tem **6 lados** e **6 vértices**. Mesmo que o desenho esteja inclinado ou girado na folha, ele continua sendo o mesmo polígono!",
    cuidados: [
      "Um quadrado girado (apoiado em uma ponta) continua sendo um quadrado — girar não muda o tamanho dos lados nem os ângulos retos.",
      "Não confunda agudo (fechado, pontudo) com obtuso (aberto).",
    ],
  },

  D4: {
    conceito:
      "Quadriláteros são polígonos com exatamente 4 lados. Eles recebem nomes especiais conforme seus lados paralelos (que nunca se cruzam, como trilhos de trem) e seus ângulos retos.",
    oQueSaber: [
      "Retas paralelas nunca se encontram; concorrentes se cruzam; perpendiculares se cruzam formando canto reto (90°).",
      "Trapézio tem apenas 1 par de lados paralelos.",
      "Paralelogramo tem 2 pares de lados paralelos (retângulo, losango e quadrado são tipos de paralelogramo).",
    ],
    dica: "Faça sempre duas perguntas na ordem: 1) Quantos pares de lados paralelos existem? 2) Os 4 cantos são retos ou os 4 lados têm a mesma medida?",
    formulaPalavras: [
      "Trapézio = 1 par paralelo · Paralelogramo = 2 pares paralelos",
      "Quadrado = 4 lados iguais + 4 cantos retos (90°)",
    ],
    desenho: "QUADRILATEROS",
    tabela: {
      cabecalho: ["Quadrilátero", "Pares paralelos", "Destaque principal"],
      linhas: [
        ["Trapézio", "1 par", "Só dois lados opostos são paralelos"],
        ["Retângulo", "2 pares", "4 ângulos retos (90°)"],
        ["Losango", "2 pares", "4 lados com a mesma medida"],
        ["Quadrado", "2 pares", "4 lados iguais E 4 ângulos retos"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** Um campo de futebol tem **2 pares de lados paralelos**, **4 cantos de 90°** e comprimento maior que a largura. Por isso, ele tem formato de **retângulo**.",
    cuidados: [
      "Nem toda reta que cruza outra é perpendicular — só é perpendicular quando forma canto reto (90°).",
      "Não confunda trapézio (só 1 par paralelo) com paralelogramo (2 pares paralelos).",
    ],
  },

  D5: {
    conceito:
      "Ampliar uma figura significa aumentar todos os lados na mesma proporção (por exemplo, dobrar). Reduzir significa diminuir todos os lados na mesma proporção (por exemplo, dividir pela metade). Os ângulos e o formato nunca mudam!",
    oQueSaber: [
      "Ao dobrar os lados de uma figura, o perímetro (contorno) também dobra.",
      "Ao dobrar os lados, a área (espaço de dentro) fica 4 vezes maior (2 × 2 = 4)!",
      "Os ângulos continuam exatamente iguais após ampliar ou reduzir.",
    ],
    dica: "Desenhe ou conte os quadradinhos da malha: se um retângulo 2×1 vira 4×2, conte quantos quadradinhos cabem dentro (passa de 2 para 8, ou seja, 4 vezes mais!).",
    formulaPalavras: [
      "Lados dobrados (× 2) → Perímetro dobra (× 2) e Área quadruplica (× 4)",
      "Ângulos = nunca mudam na ampliação ou redução",
    ],
    desenho: "AMPLIACAO_MALHA",
    exemplo:
      "**Exemplo resolvido:** Um quadrado tem lados de **3 quadradinhos** (perímetro = 12, área = 9). Se dobrarmos os lados para **6 quadradinhos**:\n- Novo perímetro: 6 + 6 + 6 + 6 = **24** (dobrou!)\n- Nova área: 6 × 6 = **36** (9 × 4 = 36, quadruplicou!).",
    cuidados: [
      "Não ache que a área apenas dobra quando o lado dobra — como crescem a largura E a altura, a área multiplica por 2 × 2 = 4.",
      "Aumentar só a largura sem aumentar a altura estica a figura e NÃO é uma ampliação proporcional.",
    ],
  },

  D6: {
    conceito:
      "Estimar uma medida é escolher a unidade e o valor mais razoáveis para um objeto real, sem precisar de régua ou balança na hora.",
    oQueSaber: [
      "Comprimento: milímetro (ponta do lápis), centímetro (caderno), metro (altura de porta), quilômetro (distância entre cidades).",
      "Massa (peso): grama (maçã, pacote de biscoito) e quilograma (pessoa, saco de arroz).",
      "Capacidade (líquidos): mililitro (copo, remédio) e litro (garrafa grande, caixa-d'água).",
    ],
    dica: "Use objetos do seu dia a dia como referência: uma porta tem cerca de 2 metros; um copo comum tem cerca de 200 mL; um caderno tem cerca de 30 cm.",
    formulaPalavras: ["Estimar bem = escolher a unidade que faz sentido para o tamanho real do objeto"],
    desenho: "MEDIDAS_CONVERSAO",
    exemplo:
      "**Exemplo resolvido:** Qual medida faz sentido para a **altura de uma sala de aula**?\n- 3 cm? Muito pequeno (menor que um dedo).\n- 3 km? Gigantesco (distância de vários bairros).\n- **3 metros (3 m)**? Perfeito!",
    cuidados: [
      "Cuidado para não trocar metros por centímetros ou litros por mililitros — leia sempre a unidade no final de cada alternativa.",
    ],
  },

  D7: {
    conceito:
      "Para somar, subtrair ou comparar medidas diferentes (como metros com centímetros ou litros com mililitros), precisamos primeiro transformar tudo para a mesma unidade.",
    oQueSaber: [
      "1 quilômetro (km) = 1 000 metros (m) · 1 metro (m) = 100 centímetros (cm).",
      "1 quilograma (kg) = 1 000 gramas (g).",
      "1 litro (L) = 1 000 mililitros (mL).",
    ],
    dica: "Sempre converta tudo para a unidade menor antes de somar ou dividir — assim você evita trabalhar com números com vírgula!",
    formulaPalavras: [
      "Unidade maior → menor: multiplica (por 100 ou por 1 000)",
      "Unidade menor → maior: divide (por 100 ou por 1 000)",
    ],
    desenho: "MEDIDAS_CONVERSAO",
    tabela: {
      cabecalho: ["Grandeza", "Relação principal", "Exemplo"],
      linhas: [
        ["Comprimento", "1 km = 1 000 m · 1 m = 100 cm", "2,5 m = 250 cm"],
        ["Massa", "1 kg = 1 000 g", "1,5 kg = 1 500 g"],
        ["Capacidade", "1 L = 1 000 mL", "2 L = 2 000 mL"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** Uma jarra tem **1,5 litro** de suco e será servida em copos de **250 mL**. Quantos copos enchem?\n\n1. Converta litros para mL: 1,5 × 1 000 = **1 500 mL**.\n2. Divida pelo copo: 1 500 ÷ 250 = **6 copos**.",
    cuidados: [
      "Nunca faça conta misturando unidades diferentes (como somar 2 m + 30 cm e achar 32).",
      "Lembre: 1 metro tem 100 centímetros (× 100), enquanto 1 km, 1 kg e 1 L usam 1 000 (× 1 000).",
    ],
  },

  D8: {
    conceito:
      "O tempo não usa sistema de 10 em 10 — ele usa relações próprias entre segundos, minutos, horas, dias, semanas, meses e anos.",
    oQueSaber: [
      "1 minuto = 60 segundos · 1 hora = 60 minutos.",
      "1 dia = 24 horas · 1 semana = 7 dias.",
      "1 trimestre = 3 meses · 1 semestre = 6 meses · 1 ano = 12 meses (365 dias).",
    ],
    dica: "Para passar horas para minutos, multiplique por 60. Meia hora vale sempre 30 minutos (e NÃO 50 minutos!).",
    formulaPalavras: ["1 hora = 60 minutos · Meia hora = 30 minutos · 1 dia = 24 horas"],
    desenho: "RELOGIO_TEMPO",
    tabela: {
      cabecalho: ["Unidade", "Equivale a"],
      linhas: [
        ["1 hora", "60 minutos"],
        ["Meia hora (0,5 h)", "30 minutos"],
        ["1 dia", "24 horas"],
        ["1 semana", "7 dias"],
        ["1 bimestre / trimestre / semestre", "2 / 3 / 6 meses"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** Um filme dura **2 horas e 15 minutos**. Quantos minutos ele dura ao todo?\n\n1. 2 horas = 2 × 60 = **120 minutos**.\n2. Somando os 15 minutos: 120 + 15 = **135 minutos**.",
    cuidados: [
      "Nunca ache que 1 hora tem 100 minutos! Por exemplo, 1h30 não são 130 minutos — são 60 + 30 = 90 minutos.",
    ],
  },

  D9: {
    conceito:
      "Calcular horários significa encontrar a que horas uma atividade termina, a que horas começou ou quanto tempo durou entre o início e o fim.",
    oQueSaber: [
      "Contar a passagem do tempo por etapas (completando primeiro a hora cheia).",
      "Quando os minutos passam de 60, transforme cada 60 minutos em +1 hora.",
      "Relógio de 24h: 13h = 1h da tarde, 14h = 2h da tarde, 18h = 6h da tarde.",
    ],
    dica: "Para não errar com minutos, faça 'saltos' até a hora redonda mais próxima e depois some o que sobrou!",
    formulaPalavras: ["Horário final = horário inicial + duração (cada 60 minutos vira 1 hora)"],
    desenho: "RELOGIO_TEMPO",
    exemplo:
      "**Exemplo resolvido:** Uma aula começou às **14h40** e durou **50 minutos**. Que horas terminou?\n\n1. De 14h40 até **15h00** passam **20 minutos**.\n2. Ainda faltam 50 − 20 = **30 minutos**.\n3. 15h00 + 30 minutos = **15h30**.",
    cuidados: [
      "Não some 14,40 + 0,50 como se fossem reais (daria 14h90, que não existe — 90 minutos são 1 hora e 30 minutos!).",
    ],
  },

  D10: {
    conceito:
      "No nosso sistema monetário (Real), podemos montar o mesmo valor usando diferentes combinações de cédulas e moedas. Saber fazer trocas ajuda a pagar certo e conferir o troco.",
    oQueSaber: [
      "1 real (R$ 1,00) = 100 centavos.",
      "2 moedas de 50 centavos = R$ 1,00 · 4 moedas de 25 centavos = R$ 1,00 · 10 moedas de 10 centavos = R$ 1,00.",
      "Cédulas comuns: R$ 2, R$ 5, R$ 10, R$ 20, R$ 50, R$ 100 e R$ 200.",
    ],
    dica: "Agrupe sempre as moedas em montinhos de R$ 1,00 (100 centavos) antes de somar com as notas.",
    formulaPalavras: ["1 real = 100 centavos (2 × 50 centavos = 4 × 25 centavos = 10 × 10 centavos)"],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** Lucas tem **1 nota de R$ 20**, **2 notas de R$ 5** e **6 moedas de 50 centavos**.\n\n- Notas: 20 + 10 = **R$ 30,00**.\n- Moedas: 6 moedas de 50 centavos formam 3 pares de R$ 1 = **R$ 3,00**.\n- Total: **R$ 33,00**.",
    cuidados: [
      "Não conte apenas a quantidade de moedas — olhe o valor de cada uma! Cinco moedas de 10 centavos valem R$ 0,50 (e não R$ 5,00).",
    ],
  },

  D11: {
    conceito:
      "Perímetro é a medida de todo o contorno de uma figura plana — imagine dar uma volta completa cercando um terreno com fio ou muro.",
    oQueSaber: [
      "Para achar o perímetro, somamos o comprimento de TODOS os lados da figura.",
      "Em malha quadriculada, conte os tracinhos que formam a borda externa da figura (não os quadradinhos de dentro!).",
      "Se cada quadradinho tem lado de 2 cm, multiplique o número de tracinhos do contorno por 2 cm.",
    ],
    dica: "Passe o lápis pela borda inteira da figura marcando um ponto onde começou, para não contar nenhum lado duas vezes nem esquecer algum pedacinho.",
    formulaPalavras: ["Perímetro = soma de todos os lados do contorno"],
    desenho: "PERIMETRO_AREA",
    exemplo:
      "**Exemplo resolvido:** Um retângulo na malha tem **4 quadradinhos de largura** e **3 de altura** (cada lado mede 1 cm).\n\n- Contorno: 4 + 3 + 4 + 3 = **14 cm** de perímetro.",
    cuidados: [
      "Não confunda perímetro (contorno) com área (espaço de dentro).",
      "Em figuras em formato de 'L', não esqueça de contar os dois degraus internos que também fazem parte do contorno!",
    ],
  },

  D12: {
    conceito:
      "Área é a medida da superfície que fica dentro de uma figura — imagine quantos pisos ou quadradinhos cabem certinho cobrindo o chão.",
    oQueSaber: [
      "Na malha quadriculada, cada quadradinho inteiro conta como 1 unidade de área.",
      "Dois meios quadradinhos (triângulos iguais) juntos formam 1 quadradinho inteiro!",
      "Em retângulos, basta multiplicar linhas × colunas.",
    ],
    dica: "Em figuras com lados inclinados na malha, conte primeiro os quadradinhos inteiros e depois junte as metades em pares para formar inteiros.",
    formulaPalavras: ["Área na malha = total de quadradinhos inteiros dentro da figura", "Área do retângulo = comprimento × largura"],
    desenho: "PERIMETRO_AREA",
    exemplo:
      "**Exemplo resolvido:** Uma sala desenhada na malha ocupa **4 colunas** por **3 linhas** de quadradinhos (cada quadradinho vale 1 m²).\n\n- Área = 4 × 3 = **12 m²**.",
    cuidados: [
      "Não conte a borda (isso é perímetro) — para área, conte o preenchimento de dentro.",
      "Confira sempre quanto vale 1 quadradinho na legenda do problema (às vezes vale 1 cm², às vezes vale 4 m²).",
    ],
  },

  D13: {
    conceito:
      "No nosso sistema de numeração decimal, cada posição (ordem) vale 10 vezes mais que a posição à sua direita. Por isso, o mesmo algarismo muda de valor dependendo de onde está escrito!",
    oQueSaber: [
      "Da direita para a esquerda: Unidade (×1), Dezena (×10), Centena (×100), Unidade de Milhar (×1 000), Dezena de Milhar (×10 000).",
      "10 unidades = 1 dezena · 10 dezenas = 1 centena · 10 centenas = 1 milhar.",
      "O algarismo 0 indica que aquela casa está vazia, mas segura a posição das outras casas.",
    ],
    dica: "Escreva as letras das ordens (UM - C - D - U) bem em cima dos algarismos do número para enxergar o valor real na hora.",
    formulaPalavras: ["Valor posicional = algarismo × valor da ordem onde ele está"],
    desenho: "VALOR_POSICIONAL",
    exemplo:
      "**Exemplo resolvido:** No número **34 782**, quanto vale o algarismo **4**?\n\n- 2 está na unidade (2)\n- 8 está na dezena (80)\n- 7 está na centena (700)\n- **4 está na unidade de milhar = 4 000**.",
    cuidados: [
      "Não responda apenas '4' quando perguntarem o valor posicional do algarismo 4 em 34 782 — ele vale 4 000!",
      "Cuidado ao perguntar 'quantas dezenas tem 350?': 350 ÷ 10 = 35 dezenas ao todo (não apenas o algarismo 5).",
    ],
  },

  D14: {
    conceito:
      "A reta numérica organiza os números em ordem crescente da esquerda para a direita, sempre com espaços iguais valendo a mesma quantidade.",
    oQueSaber: [
      "Nem toda reta pula de 1 em 1 — ela pode pular de 2 em 2, de 5 em 5, de 10 em 10 ou de 100 em 100.",
      "Primeiro descubra quanto vale cada intervalo entre dois tracinhos vizinhos.",
      "Depois conte os intervalos a partir do número conhecido mais próximo.",
    ],
    dica: "Nunca chute olhando só o desenho: sempre calcule primeiro quanto vale 1 espaço entre dois números marcados na reta.",
    formulaPalavras: ["Valor de cada espaço = (número maior − número menor) ÷ número de espaços entre eles"],
    desenho: "RETA_NUMERICA",
    exemplo:
      "**Exemplo resolvido:** Entre **20** e **30**, a reta tem **5 espaços iguais**:\n\n1. Diferença: 30 − 20 = 10.\n2. Cada espaço vale: 10 ÷ 5 = **2**.\n3. Logo, os pontos são **20, 22, 24, 26, 28 e 30**.",
    cuidados: [
      "Conte os **espaços** (os saltos), e não a quantidade de risquinhos! De 20 até 30 há 6 risquinhos, mas apenas 5 espaços.",
    ],
  },

  D15: {
    conceito:
      "Decompor um número natural é desmontá-lo mostrando quanto vale cada uma das suas ordens (milhares, centenas, dezenas e unidades).",
    oQueSaber: [
      "Decomposição aditiva (com somas): 2 543 = 2 000 + 500 + 40 + 3.",
      "Decomposição por nomes das ordens: 2 unidades de milhar, 5 centenas, 4 dezenas e 3 unidades.",
      "O zero significa 0 naquela casa e mantém os outros algarismos no lugar certo.",
    ],
    dica: "Pense no zero como um 'guardador de vaga': se um número tem 4 milhares, 0 centenas, 6 dezenas e 9 unidades, você precisa escrever o 0 nas centenas → 4 069!",
    formulaPalavras: ["Número decomposto = milhares + centenas + dezenas + unidades"],
    desenho: "VALOR_POSICIONAL",
    exemplo:
      "**Exemplo resolvido:** Qual número corresponde a **4 unidades de milhar, 6 dezenas e 9 unidades**?\n\n- Milhar: 4 000\n- Centena: 0 (não foi citada!)\n- Dezena: 60\n- Unidade: 9\n\nSomando tudo: 4 000 + 60 + 9 = **4 069**.",
    cuidados: [
      "Se faltar uma ordem (como centenas), nunca junte os algarismos sem o zero! 4 milhares + 6 dezenas + 9 unidades é 4 069, e NÃO 469.",
    ],
  },

  D16: {
    conceito:
      "A forma polinomial é a decomposição escrita com multiplicações por 10, 100, 1 000 e assim por diante. Compor é fazer o caminho de volta e juntar tudo em um só número.",
    oQueSaber: [
      "Unidade = × 1 · Dezena = × 10 · Centena = × 100 · Milhar = × 1 000.",
      "Resolva cada multiplicação primeiro e depois some os resultados.",
      "As parcelas podem aparecer fora de ordem no enunciado — fique atento!",
    ],
    dica: "Calcule cada multiplicação separada (como 5 × 100 = 500) e depois monte a conta de somar alinhada pela direita.",
    formulaPalavras: ["Forma polinomial = (milhares × 1 000) + (centenas × 100) + (dezenas × 10) + unidades"],
    desenho: "VALOR_POSICIONAL",
    exemplo:
      "**Exemplo resolvido:** Componha **3 × 1 000 + 7 × 10 + 4 × 1**:\n\n- 3 × 1 000 = 3 000\n- 7 × 10 = 70\n- 4 × 1 = 4\n- Total: 3 000 + 70 + 4 = **3 074**.",
    cuidados: [
      "Não some os algarismos da frente direto (3 + 7 + 4 = 14 está errado!). Sempre multiplique pela casa decimal primeiro.",
      "Atenção quando faltar a parcela '× 100' ou '× 10': coloque 0 na casa que faltou.",
    ],
  },

  D17: {
    conceito:
      "Calcular adição (soma) e subtração (tirar ou comparar) exige alinhar corretamente as ordens — unidade embaixo de unidade, dezena embaixo de dezena — e cuidar do 'vai um' e do empréstimo.",
    oQueSaber: [
      "Na adição, quando uma coluna soma 10 ou mais, fica a unidade e sobe a dezena para a próxima casa.",
      "Na subtração com zeros no número de cima (ex.: 405 − 128), empreste da centena para a dezena antes de emprestar para a unidade.",
      "A adição e a subtração são operações inversas: dá sempre para tirar a prova real!",
    ],
    dica: "Depois de subtrair, faça a prova real somando seu resultado com o número de baixo — se voltar ao número de cima, você acertou com 100% de certeza!",
    formulaPalavras: ["Prova real da subtração: resultado + número subtraído = número inicial"],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** Calcule **405 − 128**:\n\n1. O 4 das centenas empresta 1 (vira 3); o 0 das dezenas vira 10 e empresta 1 (vira 9); o 5 vira 15.\n2. Unidades: 15 − 8 = **7** · Dezenas: 9 − 2 = **7** · Centenas: 3 − 1 = **2**.\n3. Resultado: **277**. Conferência: 277 + 128 = **405** ✓.",
    cuidados: [
      "Nunca inverta a ordem dos algarismos numa coluna só porque o de cima é menor (em 405 − 128, fazer 8 − 5 = 3 é erro clássico!).",
      "Lembre de diminuir 1 da casa que emprestou.",
    ],
  },

  D18: {
    conceito:
      "Multiplicação é a soma rápida de parcelas iguais; divisão é repartir igualmente ou descobrir quantas vezes um número cabe dentro de outro.",
    oQueSaber: [
      "Na multiplicação por 2 algarismos (ex.: × 24), lembre do zero (ou espaço vazio) na segunda linha ao multiplicar pela dezena.",
      "Na divisão, quando abaixar um algarismo e ele for menor que o divisor, coloque 0 no quociente antes de abaixar o próximo!",
      "Resto na divisão é sempre menor que o divisor.",
    ],
    dica: "Sempre faça a conferência: multiplique o resultado da divisão pelo divisor (e some o resto, se houver) para conferir se volta ao número inicial.",
    formulaPalavras: ["Prova real da divisão: resultado × divisor + resto = número dividido"],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** Calcule **618 ÷ 6**:\n\n1. 6 ÷ 6 = **1** (resto 0).\n2. Abaixa o 1: como 1 é menor que 6, coloca **0** no resultado!\n3. Abaixa o 8, formando 18: 18 ÷ 6 = **3**.\n4. Resultado: **103**. Prova real: 103 × 6 = **618** ✓.",
    cuidados: [
      "Esquecer o zero no meio do quociente (responder 13 em vez de 103 em 618 ÷ 6) é a pegadinha nº 1 da divisão!",
    ],
  },

  D19: {
    conceito:
      "Nos problemas de adição e subtração, o segredo é entender a história do enunciado — não apenas caçar palavras soltas como 'ganhou' ou 'perdeu'.",
    oQueSaber: [
      "Juntar ou acrescentar normalmente pede adição (+).",
      "Tirar, comparar ('quantos a mais?') ou descobrir quanto falta para completar pede subtração (−).",
      "Problemas podem exigir duas etapas seguidas (por exemplo, somar dois gastos e depois subtrair do dinheiro total).",
    ],
    dica: "Desenhe uma barra ou esquema rápido com o que tinha antes, o que mudou e o que ficou no final — assim você enxerga logo se precisa somar ou subtrair.",
    formulaPalavras: ["Diferença ('a mais' ou 'a menos') = valor maior − valor menor"],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** *'Bia tinha 45 figurinhas, ganhou algumas do primo e ficou com 72. Quantas ela ganhou?'*\n\nMesmo aparecendo a palavra 'ganhou', queremos achar a diferença para chegar a 72:\n- Conta: 72 − 45 = **27 figurinhas**.\n- Conferência: 45 + 27 = 72 ✓.",
    cuidados: [
      "Não caia na armadilha de somar sempre que ler 'a mais' ou 'ganhou' — leia a pergunta inteira para saber se o valor procurado é maior ou menor que os dados.",
    ],
  },

  D20: {
    conceito:
      "Problemas de multiplicação e divisão envolvem grupos iguais, organização em fileiras, combinações (ex.: camisetas × bermudas) e partilha justa.",
    oQueSaber: [
      "Grupos iguais ou fileiras × colunas → multiplicação.",
      "Combinar opções (3 blusas × 4 calças = 12 combinações) → multiplicação.",
      "Repartir em partes iguais ou descobrir quantos pacotes/ônibus cabem → divisão (atenção ao resto!).",
    ],
    dica: "Em problemas de transporte ou embalagens ('quantos ônibus para levar todos os alunos?'), se sobrar resto na divisão, você precisa de +1 ônibus para não deixar ninguém de fora!",
    formulaPalavras: [
      "Total em grupos iguais = número de grupos × quantidade em cada grupo",
      "Combinações = opções do 1º item × opções do 2º item",
    ],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** Uma escola tem **46 alunos** e cada van leva **10 alunos**. Quantas vans são necessárias para levar **todos**?\n\n- 46 ÷ 10 = **4 vans cheias** e sobram **6 alunos**.\n- Para levar os 6 alunos restantes, precisamos de mais 1 van → **5 vans ao todo**!",
    cuidados: [
      "Não pare no quociente ignorando o resto quando o problema exige acomodar todas as pessoas ou objetos.",
      "Em problemas de combinação (ex.: 3 sucos e 4 lanches), multiplique (3 × 4 = 12), não some (3 + 4 = 7 está errado!).",
    ],
  },

  D21: {
    conceito:
      "Um mesmo número pode ser escrito em roupas diferentes: como fração, como número decimal (com vírgula) ou como porcentagem — e todos representam a mesma quantidade!",
    oQueSaber: [
      "Metade: 1/2 = 0,5 = 50%.",
      "Um quarto: 1/4 = 0,25 = 25% · Três quartos: 3/4 = 0,75 = 75%.",
      "Um décimo: 1/10 = 0,1 = 10% · Um centésimo: 1/100 = 0,01 = 1%.",
    ],
    dica: "Se esquecer qual decimal corresponde a uma fração, basta dividir o número de cima pelo número de baixo!",
    formulaPalavras: ["Decimal da fração = numerador (de cima) ÷ denominador (de baixo)"],
    desenho: "FRACAO_BARRA",
    tabela: {
      cabecalho: ["Fração", "Decimal", "Porcentagem"],
      linhas: [
        ["1/2", "0,5", "50%"],
        ["1/4", "0,25", "25%"],
        ["3/4", "0,75", "75%"],
        ["1/5", "0,2", "20%"],
        ["1/10", "0,1", "10%"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** Em uma receita, pede-se **3/4 de xícara** de açúcar. Como isso aparece em decimal?\n\n- 1/4 vale 0,25. Três vezes 0,25 = **0,75** (ou 3 ÷ 4 = **0,75**).",
    cuidados: [
      "Nunca transforme fração em decimal apenas colocando vírgula entre os números! 3/4 NÃO é 3,4 — é 0,75.",
    ],
  },

  D22: {
    conceito:
      "Números decimais ficam localizados nos espaços entre os números inteiros na reta numérica. Por exemplo, entre 1 e 2 ficam 1,1; 1,2; 1,3... até 1,9.",
    oQueSaber: [
      "Quando o intervalo entre dois inteiros é dividido em 10 partes iguais, cada tracinho vale 0,1 (um décimo).",
      "O tracinho bem no meio entre dois inteiros sempre termina em ,5 (ex.: 1,5 fica no meio entre 1 e 2).",
      "Para comparar decimais, iguale as casas com zero (ex.: 1,5 = 1,50 é maior que 1,45).",
    ],
    dica: "Pense nos números decimais na reta como se fossem uma régua escolar em centímetros e milímetros: 1,7 fica 7 tracinhos depois do 1!",
    formulaPalavras: ["Intervalo de 1 unidade dividido em 10 partes = cada tracinho vale 0,1"],
    desenho: "RETA_DECIMAIS",
    exemplo:
      "**Exemplo resolvido:** Na reta entre **1,0** e **2,0** dividida em 10 espaços iguais, conte **7 espaços** depois do 1,0:\n\n- 1,1 → 1,2 → 1,3 → 1,4 → 1,5 → 1,6 → **1,7**!",
    cuidados: [
      "Não ache que 1,25 é maior que 1,5 só porque 25 é maior que 5! Colocando o zero, 1,50 > 1,25.",
    ],
  },

  D23: {
    conceito:
      "Resolver problemas de compras e troco é aplicar soma, subtração e multiplicação com reais e centavos, mantendo sempre vírgula embaixo de vírgula.",
    oQueSaber: [
      "Em reais, sempre usamos duas casas depois da vírgula para os centavos (R$ 5 = R$ 5,00; R$ 2,5 = R$ 2,50).",
      "Troco = dinheiro entregue ao caixa − valor total da compra.",
      "Quando comprar vários itens iguais, multiplique primeiro ou some os preços com cuidado.",
    ],
    dica: "Escreva sempre os dois zeros dos centavos (como R$ 50,00) antes de armar a conta de troco — isso evita quase todos os erros de empréstimo!",
    formulaPalavras: ["Troco = valor pago − valor total da compra"],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** Pedro comprou um caderno de **R$ 18,50** e uma caneta de **R$ 4,25**, pagando com uma nota de **R$ 50,00**.\n\n1. Total gasto: 18,50 + 4,25 = **R$ 22,75**.\n2. Troco: 50,00 − 22,75 = **R$ 27,25**.\n3. Prova real: 22,75 + 27,25 = 50,00 ✓.",
    cuidados: [
      "Não esqueça de somar todos os itens antes de subtrair da nota paga.",
      "Ao subtrair de R$ 50,00, lembre do empréstimo nos zeros dos centavos!",
    ],
  },

  D24: {
    conceito:
      "Fração representa uma ou mais partes de um todo que foi dividido em pedaços exatamente iguais. O número de cima (numerador) mostra quantas partes pegamos; o de baixo (denominador) mostra em quantas partes iguais o todo foi dividido.",
    oQueSaber: [
      "Partes de uma figura só viram fração direta se todas as partes tiverem o mesmo tamanho.",
      "Fração também pode representar parte de um grupo de objetos (ex.: 3 bolas vermelhas num grupo de 10 bolas = 3/10).",
      "O denominador (embaixo) é sempre o TOTAL de partes iguais.",
    ],
    dica: "Conte primeiro o TOTAL de pedaços (pintados + brancos) para colocar embaixo; depois conte só os pintados para colocar em cima.",
    formulaPalavras: ["Fração = partes consideradas (cima) ÷ total de partes iguais (baixo)"],
    desenho: "FRACAO_BARRA",
    exemplo:
      "**Exemplo resolvido:** Uma barra foi dividida em **8 pedaços iguais** e **3 foram pintados**.\n\n- Pintados (em cima): **3**\n- Total de pedaços (embaixo): **8**\n- Fração pintada: **3/8** (e sobraram **5/8** sem pintar).",
    cuidados: [
      "Nunca coloque embaixo apenas os pedaços que sobraram (escrever 3/5 em vez de 3/8 é o erro mais comum em frações!).",
    ],
  },

  D25: {
    conceito:
      "Problemas com números decimais (alturas, pesos, distâncias, preços) seguem as mesmas regras da adição e subtração normal — a única regra extra é alinhar vírgula embaixo de vírgula.",
    oQueSaber: [
      "Se um número tem menos casas depois da vírgula, complete com zero à direita (ex.: 3,4 = 3,40).",
      "Números inteiros têm uma vírgula invisível no final (ex.: 10 = 10,00).",
      "A vírgula do resultado desce exatamente na mesma coluna.",
    ],
    dica: "Complete sempre com zeros até todos os números ficarem com a mesma quantidade de casas depois da vírgula — a conta fica igual à de inteiros!",
    formulaPalavras: ["Soma e subtração com decimais = igualar casas com zero + vírgula embaixo de vírgula"],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** Uma fita tinha **4 metros** e foram cortados **1,35 metro**. Quanto sobrou?\n\n1. Escreva 4 como **4,00**.\n2. Subtraia alinhando a vírgula: 4,00 − 1,35 = **2,65 metros**.\n3. Prova real: 2,65 + 1,35 = 4,00 ✓.",
    cuidados: [
      "Nunca alinhe os números apenas pela direita quando eles têm quantidades diferentes de casas decimais (como somar 1,2 + 0,35 e achar 0,47).",
    ],
  },

  D26: {
    conceito:
      "Porcentagem (%) significa 'em cada 100'. No 5º ano, as porcentagens mais cobradas são atalhos super fáceis ligados a frações: 100% é o todo, 50% é a metade e 25% é um quarto!",
    oQueSaber: [
      "100% = o valor inteiro (tudo).",
      "50% = metade (basta dividir o total por 2).",
      "25% = um quarto, ou metade da metade (basta dividir o total por 4).",
      "10% = um décimo (basta dividir o total por 10).",
    ],
    dica: "Quando vir 50%, divida por 2; quando vir 25%, divida por 4! E se o problema falar de desconto, lembre de subtrair esse valor do preço inicial.",
    formulaPalavras: [
      "50% de um valor = valor ÷ 2",
      "25% de um valor = valor ÷ 4",
      "10% de um valor = valor ÷ 10",
    ],
    desenho: "PORCENTAGEM",
    exemplo:
      "**Exemplo resolvido:** Uma mochila custa **R$ 80** e está com **25% de desconto**. Quanto você vai pagar?\n\n1. Valor do desconto (25% = ÷ 4): 80 ÷ 4 = **R$ 20**.\n2. Preço com desconto: 80 − 20 = **R$ 60**.",
    cuidados: [
      "25% de R$ 80 NÃO é tirar R$ 25! Porcentagem é sempre proporcional ao total.",
      "Leia a pergunta final: às vezes ela pede o valor do desconto (R$ 20) e às vezes pede o preço final com desconto (R$ 60).",
    ],
  },

  D27: {
    conceito:
      "Tabelas organizam informações em linhas (horizontais) e colunas (verticais) para facilitar comparações e contas rápidas.",
    oQueSaber: [
      "Leia sempre o título da tabela para entender do que se trata.",
      "Cruze o nome da linha com o nome da coluna correta para localizar o dado exato.",
      "Muitas questões pedem para somar uma linha/coluna ou calcular a diferença entre o maior e o menor valor.",
    ],
    dica: "Passe o dedo acompanhando a linha e a coluna pedidas no enunciado — assim você nunca pega o número da linha de cima ou de baixo por distração.",
    formulaPalavras: ["Dado na tabela = cruzamento exato entre linha e coluna"],
    desenho: "GRAFICO_BARRAS",
    exemplo:
      "**Exemplo resolvido:** Se uma tabela mostra a arrecadação de alimentos em 3 turmas (5ºA: 34 kg, 5ºB: 42 kg, 5ºC: 29 kg), o total arrecadado é 34 + 42 + 29 = **105 kg**, e a diferença entre a maior e a menor é 42 − 29 = **13 kg**.",
    cuidados: [
      "Fique atento à linha ou coluna de 'Total' — não a confunda com o valor de uma categoria isolada!",
    ],
  },

  D28: {
    conceito:
      "Gráficos de colunas e barras transformam números em desenhos: quanto mais alta (ou comprida) a barra, maior é a quantidade representada.",
    oQueSaber: [
      "Leia primeiro o título, as legendas (quando houver barras de cores diferentes) e a escala numérica do eixo.",
      "Verifique de quanto em quanto os números da escala sobem (de 2 em 2, de 5 em 5, de 10 em 10).",
      "Compare alturas ou faça somas e diferenças entre as barras pedidas.",
    ],
    dica: "Olhe sempre o valor no eixo lateral antes de ler a altura da barra — uma barra no meio entre 10 e 20 vale 15!",
    formulaPalavras: ["Valor da barra = altura da barra lida na escala do eixo"],
    desenho: "GRAFICO_BARRAS",
    exemplo:
      "**Exemplo resolvido:** No gráfico acima, **Futebol = 12**, **Vôlei = 8** e **Basquete = 4**.\n\n- Total de votos: 12 + 8 + 4 = **24 alunos**.\n- Diferença entre Futebol e Basquete: 12 − 4 = **8 votos**.",
    cuidados: [
      "Em gráficos com duas barras por item (ex.: meninos e meninas), confira a legenda de cores antes de escolher o número.",
    ],
  },

  "BNCC-MT5-A": {
    conceito:
      "A álgebra no 5º ano trabalha com padrões em sequências numéricas, igualdades equilibradas (como uma balança) e partilha em duas partes desiguais (por exemplo, um recebe o dobro do outro).",
    oQueSaber: [
      "Em sequências, descubra a regra que leva de um número para o próximo (somar sempre o mesmo valor ou multiplicar).",
      "Em uma igualdade, o que você faz de um lado (somar, tirar ou multiplicar) deve fazer igual do outro para manter o equilíbrio.",
      "Na partilha em que um ganha o dobro do outro, o total é dividido em 3 partes iguais (1 parte + 2 partes).",
    ],
    dica: "Para problemas de 'um ganha o dobro do outro', desenhe 1 bloquinho para um e 2 bloquinhos para o outro (3 bloquinhos ao todo) e divida o total por 3!",
    formulaPalavras: [
      "Balança equilibrada = mesmo valor do lado esquerdo e do lado direito",
      "Um tem o dobro do outro → dividir o total em 3 partes iguais (1 + 2)",
    ],
    desenho: "FLUXO_PROBLEMA",
    exemplo:
      "**Exemplo resolvido:** Ana e Leo vão dividir **30 adesivos**, mas Leo deve receber o **dobro** de Ana.\n\n1. Juntando as partes: 1 parte (Ana) + 2 partes (Leo) = **3 partes iguais**.\n2. Cada parte vale: 30 ÷ 3 = **10 adesivos**.\n3. Logo, Ana fica com **10** e Leo com **20** (10 + 20 = 30 ✓).",
    cuidados: [
      "Na partilha desigual ('o dobro'), não divida o total por 2! Dividir por 2 daria partes iguais, não o dobro.",
    ],
  },

  "BNCC-MT5-E": {
    conceito:
      "Probabilidade mede a chance de um acontecimento ocorrer em sorteios justos (como lançar um dado, uma moeda ou sortear uma bola de olhos fechados).",
    oQueSaber: [
      "Espaço amostral é a lista de TODOS os resultados possíveis (num dado comum: 1, 2, 3, 4, 5 e 6 → 6 possibilidades).",
      "Evento favorável é a quantidade de resultados que servem para o que você quer.",
      "A chance pode ser escrita como fração: favoráveis em cima, total de possibilidades embaixo.",
    ],
    dica: "Liste rapidamente todos os resultados possíveis antes de montar a fração — o total sempre vai embaixo!",
    formulaPalavras: ["Probabilidade = casos favoráveis ÷ total de casos possíveis"],
    desenho: "FRACAO_BARRA",
    exemplo:
      "**Exemplo resolvido:** Em uma sacola há **3 bolas azuis** e **5 bolas amarelas** (8 bolas ao todo). Qual a chance de sortear uma bola azul?\n\n- Casos favoráveis (azuis): **3**\n- Total de bolas: 3 + 5 = **8**\n- Probabilidade: **3/8**.",
    cuidados: [
      "Nunca coloque embaixo apenas as bolas da outra cor (3/5 está errado — o total é 3 + 5 = 8!).",
    ],
  },

  "BNCC-MT5-GM": {
    conceito:
      "Este bloco reúne três habilidades práticas da BNCC: localizar pontos no plano cartesiano (sempre na ordem horizontal, depois vertical), ler termômetros em graus Celsius (°C) e calcular volume contando cubinhos empilhados.",
    oQueSaber: [
      "No plano cartesiano (x, y), o 1º número anda para a direita (horizontal) e o 2º número sobe (vertical).",
      "Na temperatura, quanto maior o número em °C, mais quente; variação = temperatura máxima − temperatura mínima.",
      "Volume por empilhamento = contar todos os cubinhos da caixa (comprimento × largura × altura), inclusive os escondidos atrás!",
    ],
    dica: "Para não inverter coordenadas no plano cartesiano, lembre: primeiro você caminha no chão (horizontal) e só depois sobe o elevador (vertical)!",
    formulaPalavras: [
      "Coordenada (horizontal, vertical) = primeiro anda para o lado, depois sobe",
      "Volume em cubinhos = cubinhos de uma camada × número de camadas",
    ],
    desenho: "PLANO_CARTESIANO",
    exemplo:
      "**Exemplo resolvido:** Uma pilha retangular tem **3 cubinhos na frente**, **2 de profundidade** e **2 andares de altura**.\n\n- 1 camada: 3 × 2 = **6 cubinhos**.\n- Em 2 camadas: 6 × 2 = **12 cubinhos**.",
    cuidados: [
      "Não inverta (3, 2) com (2, 3) no plano cartesiano — a ordem importa!",
      "Ao contar cubinhos empilhados, lembre que os cubinhos de cima precisam de cubinhos embaixo para se apoiar.",
    ],
  },

  "BNCC-MT5-N": {
    conceito:
      "Aqui ampliamos o trabalho com frações e decimais: reconhecer frações equivalentes (escritas diferentes para a mesma parte), frações maiores que 1 inteiro e multiplicação ou divisão simples de decimais por números naturais.",
    oQueSaber: [
      "Frações equivalentes surgem quando multiplicamos ou dividimos cima e baixo pelo mesmo número (ex.: 1/2 = 2/4 = 3/6).",
      "Quando o número de cima é maior que o de baixo (ex.: 5/4), a fração vale mais do que 1 inteiro (1 inteiro e 1/4).",
      "Para multiplicar um decimal por um número natural (ex.: 1,5 × 3), multiplique normalmente e mantenha a mesma quantidade de casas depois da vírgula.",
    ],
    dica: "Para testar se duas frações são equivalentes, veja se multiplicando o numerador e o denominador pelo mesmo número uma vira a outra!",
    formulaPalavras: [
      "Frações equivalentes = multiplicar (ou dividir) cima e baixo pelo mesmo número",
      "Fração maior que 1 = numerador maior que o denominador",
    ],
    desenho: "FRACAO_BARRA",
    exemplo:
      "**Exemplo resolvido:** Cada garrafinha tem **0,5 litro** de água. Quantos litros há em **5 garrafinhas**?\n\n- 5 × 5 = 25 → com 1 casa decimal = **2,5 litros** (ou 5/2 litros, que equivale a 2 inteiros e meio).",
    cuidados: [
      "Para achar fração equivalente, nunca some o mesmo número em cima e embaixo (1/2 NÃO é igual a 2/3!). Sempre multiplique ou divida.",
    ],
  },
};
