import type { ConteudoTeoria } from "./tipos";

/** Teoria completa estilo Promover 5.0 para TODAS as 18 habilidades de Língua Portuguesa do 5º ano. */
export const TEORIA_LP5: Record<string, ConteudoTeoria> = {
  D1: {
    conceito:
      "Informação explícita é aquela que está escrita diretamente no texto — basta localizar o trecho certo e confirmar os detalhes, às vezes ditos com palavras parecidas (sinônimos).",
    oQueSaber: [
      "Leia a pergunta identificando a palavra-chave (quem, onde, quando, o que aconteceu).",
      "Volte ao texto e encontre o parágrafo exato que fala daquele assunto.",
      "Compare com cuidado cada alternativa para não cair em trocas de nomes ou números.",
    ],
    dica: "Não responda confiando só na memória! Volte sempre ao texto e aponte com o dedo a frase que comprova sua resposta.",
    formulaPalavras: ["Informação explícita = está escrita claramente no texto"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** *'Na manhã de terça-feira, a turma do 5º ano visitou o jardim botânico com a professora Clara.'*\n\nSe a pergunta for *'Quando aconteceu a visita?'*, a pista explícita está logo no início: **na manhã de terça-feira**.",
    cuidados: [
      "Não escolha uma alternativa só porque ela repete uma palavra do texto — leia a frase inteira para ver se responde ao que foi perguntado.",
    ],
  },

  D2: {
    conceito:
      "Para não repetir a mesma palavra toda hora, o autor usa pronomes (ele, ela, isso, seu, -lo) ou sinônimos que retomam alguém ou algo mencionado antes. Entender essas retomadas é entender a coesão do texto.",
    oQueSaber: [
      "Observe o gênero (masculino/feminino) e o número (singular/plural) da palavra destacada.",
      "Releia a frase anterior procurando quem ou o que combina com essa palavra.",
      "Faça o teste da substituição: troque o pronome pelo termo escolhido e veja se a frase faz sentido!",
    ],
    dica: "Substitua a palavra destacada pela opção que você escolheu e releia a frase em voz baixa — se o sentido continuar natural e certo, você acertou!",
    formulaPalavras: ["Teste da retomada = trocar o pronome pelo nome anterior e verificar se faz sentido"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** *'Mariana guardou o caderno na mochila. **Ela** não queria esquecê-**lo**.'*\n\n- **Ela** (feminino singular) retoma **Mariana**.\n- **-lo** (masculino singular) retoma **o caderno**.",
    cuidados: [
      "Nem sempre o pronome retoma a palavra mais perto — confira sempre quem pratica ou sofre a ação na frase!",
    ],
  },

  D3: {
    conceito:
      "Inferir o sentido de uma palavra ou expressão é descobrir o que ela significa usando as pistas da frase ao redor (o contexto), mesmo que você nunca tenha visto aquela palavra antes.",
    oQueSaber: [
      "Uma mesma palavra pode ter sentidos diferentes conforme a frase (sentido real ou sentido figurado).",
      "As frases antes e depois funcionam como um dicionário escondido dentro do texto.",
      "Teste substituir a palavra destacada por cada alternativa para ver qual mantém exatamente a mesma ideia.",
    ],
    dica: "Finge que há um espaço em branco no lugar da palavra difícil e pense: qual palavra das opções encaixa certinho ali sem mudar a história?",
    formulaPalavras: ["Sentido pelo contexto = ler a frase antes + frase depois + testar substituição"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** *'Depois da longa caminhada sob o sol, os meninos estavam **exaustos** e logo adormeceram.'*\n\nAs pistas ('longa caminhada', 'logo adormeceram') mostram que **exaustos** significa **muito cansados**.",
    cuidados: [
      "Não escolha o sentido literal (ao pé da letra) quando o texto usar uma expressão figurada, como 'morrer de rir' (= rir muito) ou 'estar com a cabeça nas nuvens' (= distraído).",
    ],
  },

  D4: {
    conceito:
      "Informação implícita é aquela que o autor não escreveu com todas as letras, mas deixou pistas suficientes para o leitor descobrir nas entrelinhas (inferir).",
    oQueSaber: [
      "Inferir é juntar as pistas do texto com o que você já conhece do dia a dia.",
      "Repare em ações, gestos, objetos citados e reações dos personagens.",
      "Toda conclusão válida precisa ter pelo menos uma pista real no texto — nunca chute algo inventado.",
    ],
    dica: "Pergunte: 'O que o texto me mostrou sem precisar dizer diretamente?' e confira qual pista apoia sua conclusão.",
    formulaPalavras: ["Informação implícita = pistas do texto + conhecimento de mundo"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** *'Ao olhar pela janela, Pedro calçou as galochas e pegou o guarda-chuva.'*\n\nO texto não escreveu a palavra 'chuva', mas as pistas (**galochas + guarda-chuva**) revelam que **estava chovendo**.",
    cuidados: [
      "Cuidado para não exagerar e inventar informações que o texto não sugere de jeito nenhum.",
    ],
  },

  D5: {
    conceito:
      "Em tirinhas, quadrinhos, propagandas, infográficos e cartazes, a mensagem nasce da mistura entre as palavras e as imagens. Ler só o texto faz você perder metade da história!",
    oQueSaber: [
      "Observe o rosto dos personagens (alegria, susto, raiva, dúvida) e a postura do corpo.",
      "Preste atenção nos formatos dos balões (fala normal, pensamento em nuvem, grito com pontas).",
      "Veja o contraste entre o que o personagem fala e o que realmente está acontecendo no desenho.",
    ],
    dica: "Primeiro leia os desenhos de cada quadrinho em silêncio, depois junte com as falas dos balões — assim você entende a piada ou a mensagem na hora!",
    formulaPalavras: ["Leitura completa = palavras dos balões + expressões e detalhes da imagem"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** Numa tirinha, um garoto diz *'Adoro arrumar meu quarto!'* enquanto o desenho mostra roupas espalhadas, suor no rosto e a mãe de braços cruzados na porta. A imagem revela que ele só está dizendo isso porque a mãe mandou!",
    cuidados: [
      "Não ignore o último quadrinho nem pequenos detalhes visuais (como uma placa no fundo ou o formato do balão).",
    ],
  },

  D6: {
    conceito:
      "O tema é o assunto principal do texto inteiro — aquilo sobre o que o autor fala do começo ao fim, e não um detalhe solto de uma frase só.",
    oQueSaber: [
      "Leia o título e o primeiro parágrafo: eles quase sempre dão uma grande pista do assunto central.",
      "Note quais palavras e ideias se repetem ao longo de todo o texto.",
      "O tema responde à pergunta: 'De forma resumida, sobre o que trata este texto?'",
    ],
    dica: "Imagine contar para um colega, em apenas uma frase curta, sobre o que o texto inteiro fala — essa frase é o tema!",
    formulaPalavras: ["Tema central = ideia principal que une o texto do início ao fim"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** Um texto fala de onde vêm as abelhas, como produzem mel e por que ajudam as plantas a dar frutos. Mesmo citando flores em uma linha, o **tema** é **a importância e o trabalho das abelhas**.",
    cuidados: [
      "Não escolha um detalhe muito pequeno (que só aparece em 1 linha) nem um assunto amplo demais (como 'todos os animais da Terra').",
    ],
  },

  D7: {
    conceito:
      "Toda história (conto, fábula, crônica) tem um enredo organizado em partes: situação inicial (tudo calmo), conflito gerador (o problema que faz a história acontecer), clímax (momento mais tenso) e desfecho (como tudo se resolve).",
    oQueSaber: [
      "Conflito gerador é o acontecimento que quebra a tranquilidade inicial e dá início à aventura ou ao problema.",
      "Personagens (quem participa), espaço (onde) e tempo (quando) constroem a narrativa.",
      "Desfecho é o final, quando o conflito se resolve (ou ganha uma conclusão).",
    ],
    dica: "Para achar o conflito gerador, pergunte: 'Qual foi o problema que estragou a calma do começo e obrigou o personagem a agir?'",
    formulaPalavras: ["Início calmo → Conflito (o problema) → Clímax → Desfecho (solução)"],
    desenho: "ENREDO_NARRATIVA",
    exemplo:
      "**Exemplo resolvido:** Numa história, um menino brinca feliz com sua pipa no parque até que a linha arrebenta e a pipa prende no alto de uma árvore. O **conflito gerador** é **a linha arrebentar e a pipa ficar presa** — é a partir daí que começa a busca para recuperá-la.",
    cuidados: [
      "Não confunda o conflito (o problema que começa a ação) com o desfecho (a solução no fim da história).",
    ],
  },

  D8: {
    conceito:
      "Nos textos, um fato costuma provocar outro: a causa é o motivo (por que aconteceu) e a consequência é o resultado (o que aconteceu por causa disso).",
    oQueSaber: [
      "A causa responde à pergunta: 'Por que isso aconteceu?'",
      "A consequência responde à pergunta: 'O que aconteceu depois / qual foi o resultado?'",
      "Palavras que ligam causa e consequência: porque, pois, como, já que (causa); por isso, então, assim (consequência).",
    ],
    dica: "Teste ligar os dois fatos com a palavra 'PORQUE': o que vier depois de 'porque' é sempre a CAUSA!",
    formulaPalavras: ["Causa = o motivo (por quê?) → Consequência = o resultado"],
    desenho: "CAUSA_CONSEQUENCIA",
    exemplo:
      "**Exemplo resolvido:** *'Como choveu forte a noite inteira, o jogo da escola foi adiado.'*\n\n- **Causa (motivo):** choveu forte a noite inteira.\n- **Consequência (resultado):** o jogo da escola foi adiado.",
    cuidados: [
      "Atenção à ordem das frases: às vezes a consequência vem escrita primeiro e a causa só aparece no final ('O jogo foi adiado porque choveu forte').",
    ],
  },

  D9: {
    conceito:
      "Cada texto nasce com uma finalidade (objetivo principal): informar, ensinar a fazer algo, divertir, convencer, avisar ou emocionar. O gênero textual (notícia, receita, cartaz, bilhete, fábula) já indica essa intenção!",
    oQueSaber: [
      "Notícia e verbete de enciclopédia → informar ou explicar fatos.",
      "Receita e manual de regras → instruir, ensinar passo a passo.",
      "Propaganda e cartaz de campanha → convencer, alertar ou incentivar uma atitude.",
      "Tirinha, piada e anedota → divertir, entreter.",
    ],
    dica: "Olhe para o formato do texto e pergunte: 'Onde eu encontraria esse texto na vida real e para que ele serve?'",
    formulaPalavras: ["Finalidade = objetivo principal pelo qual o autor escreveu o texto"],
    tabela: {
      cabecalho: ["Gênero do texto", "Finalidade principal"],
      linhas: [
        ["Notícia / reportagem", "Informar sobre um fato"],
        ["Receita / regras de jogo", "Instruir (ensinar a fazer)"],
        ["Cartaz / anúncio", "Convencer ou alertar o leitor"],
        ["Tirinha / anedota", "Divertir / gerar humor"],
        ["Bilhete / convite", "Dar um recado ou convidar"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** Um texto dividido em *'Ingredientes'* e *'Modo de preparo'* com verbos como *misture, corte, asse* é uma **receita culinária**, e sua finalidade é **ensinar a preparar um alimento**.",
    cuidados: [
      "Não confunda o assunto do texto (ex.: 'fala de dengue') com a finalidade (ex.: 'alertar a população sobre como evitar o mosquito').",
    ],
  },

  D10: {
    conceito:
      "O jeito de falar muda conforme quem fala (locutor), para quem se fala (interlocutor) e a situação: com amigos usamos linguagem informal (gírias, apelidos); em jornais ou cartas oficiais usamos linguagem formal; em diferentes regiões há expressões típicas (regionalismos).",
    oQueSaber: [
      "Linguagem formal: vocabulário cuidado, sem gírias (ex.: notícias, comunicados da escola).",
      "Linguagem informal/coloquial: conversa espontânea com amigos e família (ex.: 'tá', 'cara', 'beleza').",
      "Marcas regionais ou de profissão mostram de onde vem ou qual é o grupo de quem fala (ex.: 'oxente', 'bah', 'uai').",
    ],
    dica: "Observe as gírias, a forma de tratamento ('senhor' ou 'ei, mano') e o assunto — eles revelam quem está falando e com quem!",
    formulaPalavras: ["Jeito de falar = muda conforme quem fala, com quem fala e o lugar"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** *'E aí, galera! Bora jogar bola depois da aula?'*\n\nAs expressões **'E aí, galera'** e **'Bora'** mostram linguagem **informal**, típica de uma conversa entre crianças ou jovens amigos.",
    cuidados: [
      "Linguagem informal NÃO é 'errada' — ela só é adequada a situações descontraídas, e inadequada em documentos formais.",
    ],
  },

  D11: {
    conceito:
      "Saber separar fato de opinião é uma das habilidades mais importantes da leitura. Fato é algo real que pode ser comprovado; opinião é o ponto de vista ou julgamento pessoal de alguém sobre esse fato.",
    oQueSaber: [
      "Fato traz acontecimentos, datas, lugares ou números verificáveis.",
      "Opinião costuma trazer adjetivos de valor (lindo, chato, melhor, absurdo, incrível) ou expressões como 'acho que', 'na minha opinião'.",
      "Duas pessoas concordam sobre um fato, mas podem ter opiniões diferentes sobre ele.",
    ],
    dica: "Pergunte para a frase: 'Dá para provar se isso é verdade ou outra pessoa pode pensar diferente?'. Se outra pessoa puder discordar por gosto pessoal, é OPINIÃO!",
    formulaPalavras: ["Fato = pode ser comprovado · Opinião = julgamento pessoal"],
    desenho: "FATO_OPINIAO",
    exemplo:
      "**Exemplo resolvido:**\n- **Fato:** *'A biblioteca da escola tem 450 livros.'* (podemos contar e provar).\n- **Opinião:** *'A biblioteca é o lugar mais legal da escola.'* (é um gosto pessoal).",
    cuidados: [
      "Uma opinião pode estar escondida no meio de uma notícia cheia de fatos — fique atento às palavras que elogiam ou criticam!",
    ],
  },

  D12: {
    conceito:
      "Conectivos (como 'mas', 'porque', 'quando', 'por isso', 'além disso') são pontes que ligam as ideias do texto e mostram qual é a relação de sentido entre elas.",
    oQueSaber: [
      "Tempo: quando, depois, enquanto, antes.",
      "Oposição / contraste: mas, porém, contudo, embora.",
      "Causa / explicação: porque, pois, já que · Conclusão: por isso, portanto, logo.",
      "Adição: e, também, além disso · Lugar: onde, ali, lá.",
    ],
    dica: "Para descobrir o sentido de um conectivo difícil, troque-o mentalmente por um bem conhecido (como 'mas', 'porque' ou 'depois') e veja qual mantém o sentido da frase!",
    formulaPalavras: ["Conectivo = palavra-ponte que dá sentido lógico entre duas frases"],
    tabela: {
      cabecalho: ["Ideia transmitida", "Exemplos de conectivos"],
      linhas: [
        ["Oposição (contrário)", "mas, porém, embora, todavia"],
        ["Causa (motivo)", "porque, pois, já que, como"],
        ["Conclusão / resultado", "por isso, portanto, logo, então"],
        ["Tempo", "quando, enquanto, depois que"],
        ["Adição (soma)", "e, além disso, também"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** *'Lucas estudou muito, **mas** ficou nervoso na hora da prova.'*\n\nA palavra **mas** liga duas ideias contrárias — portanto, expressa **oposição**.",
    cuidados: [
      "A palavra 'como' pode indicar comparação ('rápido como um raio') ou causa ('como choveu, fiquei em casa') — leia sempre a frase inteira!",
    ],
  },

  D13: {
    conceito:
      "Humor nasce de uma surpresa, quebra de expectativa ou jogo de palavras (duplo sentido). Ironia acontece quando alguém diz o contrário do que pensa para brincar ou fazer uma crítica.",
    oQueSaber: [
      "Quebra de expectativa: a história caminha para um final esperado, mas termina de um jeito inesperado e engraçado.",
      "Duplo sentido: uma palavra pode ser entendida de dois jeitos diferentes na mesma piada ou tirinha.",
      "Ironia: elogiar algo claramente ruim para criticar com bom humor.",
    ],
    dica: "Pergunte: 'O que eu esperava que acontecesse e o que realmente aconteceu no final?'. É exatamente nesse contraste que está a graça!",
    formulaPalavras: ["Humor = quebra de expectativa ou duplo sentido · Ironia = dizer o oposto do que se pensa"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** Um aluno chega 40 minutos atrasado e o amigo diz: *'Nossa, chegou bem cedinho hoje!'*. Como ele chegou muito atrasado, a frase usa **ironia** (diz o contrário da realidade).",
    cuidados: [
      "Na questão sobre humor, não explique só o assunto da tirinha — aponte exatamente qual fala ou situação causou a surpresa!",
    ],
  },

  D14: {
    conceito:
      "A pontuação não serve só para dar pausas na leitura: ela cria emoções e sentidos! Exclamação, interrogação, reticências, aspas e letras maiúsculas mudam completamente o tom da frase.",
    oQueSaber: [
      "Ponto de exclamação (!): entusiasmo, susto, admiração, ordem ou raiva.",
      "Ponto de interrogação (?): pergunta ou dúvida (usado junto com ! → '?!' mostra espanto).",
      "Reticências (...): suspense, hesitação, pausa de pensamento ou ideia que continua.",
      "Aspas (\" \"): fala de outra pessoa, destaque especial ou ironia.",
    ],
    dica: "Leia a frase em voz alta imaginando a entonação do sinal de pontuação — você vai sentir na hora se é surpresa, dúvida, suspense ou ironia!",
    formulaPalavras: ["Pontuação = muda a entonação e revela emoções no texto escrito"],
    tabela: {
      cabecalho: ["Sinal", "Efeito de sentido comum"],
      linhas: [
        ["! (exclamação)", "Espanto, alegria, ordem ou ênfase"],
        ["? (interrogação)", "Pergunta, dúvida ou curiosidade"],
        ["... (reticências)", "Suspense, indecisão ou continuidade"],
        ["\" \" (aspas)", "Citação de fala, destaque ou ironia"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** *'Você realmente comeu o bolo inteiro?!'*\n\nA mistura de **?** e **!** mostra que quem fala não está só fazendo uma pergunta calma — está **espantado / indignado**!",
    cuidados: [
      "Nunca responda apenas 'serve para terminar a frase' — no SAEB, a questão sempre quer saber o **efeito de sentido** (susto, suspense, ironia, destaque).",
    ],
  },

  D15: {
    conceito:
      "Comparar dois textos sobre o mesmo assunto é observar o que eles têm em comum e o que muda: um pode informar de forma séria (notícia) e o outro divertir (tirinha), ou um defender uma ideia e o outro focar num detalhe diferente.",
    oQueSaber: [
      "Identifique o tema em comum entre o Texto 1 e o Texto 2.",
      "Compare o gênero (notícia, poema, cartaz, tirinha), a linguagem (formal ou descontraída) e o foco de cada um.",
      "Veja se eles se complementam ou se trazem informações diferentes sobre o mesmo tema.",
    ],
    dica: "Faça duas perguntas rápidas: 'Sobre o que os dois falam?' e 'Qual é a diferença no jeito como cada um trata esse assunto?'.",
    formulaPalavras: ["Comparar textos = achar o tema comum + notar o que muda no jeito de abordar"],
    desenho: "COMPARAR_TEXTOS",
    exemplo:
      "**Exemplo resolvido:** O **Texto 1** é uma notícia com dados sobre reciclagem na cidade; o **Texto 2** é um cartaz incentivando crianças a separar o lixo. Os dois tratam de **reciclagem**, mas o Texto 1 **informa dados** enquanto o Texto 2 **convida à ação**.",
    cuidados: [
      "Leia os dois textos com a mesma atenção — não marque uma opção que só vale para o Texto 1 quando a pergunta falar dos dois!",
    ],
  },

  "BNCC-LP5-1": {
    conceito:
      "Textos digitais — como postagens em redes sociais, legendas com hashtags (#), comentários e emojis — misturam palavras curtas, imagens e símbolos para comunicar rápido e interagir com os leitores.",
    oQueSaber: [
      "Hashtags (#) resumem o tema ou destacam uma campanha (ex.: #EscolaLimpa).",
      "Emojis reforçam emoções, humor ou tom amigável da mensagem.",
      "Comentários e curtidas mostram a interação entre quem postou e o público.",
    ],
    dica: "Leia tudo junto na tela: imagem + legenda + hashtags + emojis. Muitas vezes o sentido principal ou o humor está justamente no emoji ou na hashtag final!",
    formulaPalavras: ["Postagem digital = imagem + legenda + emojis + hashtags trabalhando juntos"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** Em uma postagem da escola com foto de mudas plantadas, a legenda diz *'Sábado incrível no pátio!'* acompanhada de **#MaisVerde #MeioAmbiente**. As hashtags resumem o tema da ação: cuidar do meio ambiente na escola.",
    cuidados: [
      "Nem tudo que está na internet é verdade — observe sempre quem publicou o perfil e se a postagem é oficial ou apenas opinião.",
    ],
  },

  "BNCC-LP5-2": {
    conceito:
      "Diminutivos (-inho/-inha) e aumentativos (-ão/-ona) nem sempre indicam só tamanho! Eles podem expressar carinho, admiração, ironia ou até desprezo, dependendo da situação.",
    oQueSaber: [
      "Tamanho real: 'casinha' (casa pequena), 'livrão' (livro grande).",
      "Valor afetivo / carinho: 'amiguinho', 'mãezinha', 'cafezinho gostoso'.",
      "Valor negativo ou irônico: 'joguinho chato', 'gentinha', 'problemão'.",
    ],
    dica: "Olhe para o sentimento da frase! Em 'toma um chazinho para melhorar', o diminutivo não fala do tamanho da xícara — ele expressa **carinho e cuidado**.",
    formulaPalavras: ["Diminutivo ou aumentativo = pode indicar tamanho OU sentimento (carinho, crítica, ênfase)"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** *'Que **golaço** você marcou, amigão!'*\n\nAqui, o aumentativo em **amigão** não significa que o amigo é gigante — expressa **carinho e entusiasmo**!",
    cuidados: [
      "Não marque automaticamente 'indica tamanho pequeno' ao ver '-inho' — confirme sempre se o contexto mostra carinho ou crítica.",
    ],
  },

  "BNCC-LP5-3": {
    conceito:
      "Produzir uma boa narrativa ou relato curto significa contar uma história organizada em começo, meio e fim, mantendo o tema, usando parágrafos claros e ligando as frases com boa pontuação.",
    oQueSaber: [
      "Começo: apresente quem participa, onde e quando a história acontece.",
      "Meio: conte o problema ou acontecimento principal com detalhes claros.",
      "Fim: mostre como tudo se resolveu e revise pontuação e ortografia.",
    ],
    dica: "Antes de escrever, anote em 3 linhas rápidas: 1) Quem e onde? 2) O que aconteceu? 3) Como terminou? Depois transforme em parágrafos!",
    formulaPalavras: ["Boa história = Início (cenário) + Meio (conflito) + Fim (desfecho) + Revisão"],
    desenho: "ENREDO_NARRATIVA",
    exemplo:
      "**Exemplo resolvido:** Em vez de repetir 'aí... aí... aí...', varie os conectivos (*então, de repente, depois, finalmente*) e separe cada momento importante em um novo parágrafo.",
    cuidados: [
      "Não esqueça de reler seu texto no final para conferir letras maiúsculas, travessão nas falas e ponto final.",
    ],
  },
};
