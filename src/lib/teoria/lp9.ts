import type { ConteudoTeoria } from "./tipos";

/** Teoria completa estilo Promover 5.0 para TODAS as 25 habilidades de Língua Portuguesa do 9º ano. */
export const TEORIA_LP9: Record<string, ConteudoTeoria> = {
  D1: {
    conceito:
      "Localizar informações explícitas no 9º ano significa encontrar dados, datas, causas ou declarações que estão claramente escritos no texto — muitas vezes reformulados com sinônimos nas alternativas.",
    oQueSaber: [
      "Identifique no comando exatamente qual informação é pedida antes de voltar ao texto.",
      "Busque o trecho correspondente observando sinônimos e paráfrases (a mesma ideia dita com outras palavras).",
      "Confira se a alternativa não altera nenhum detalhe importante (como trocar 'maioria' por 'todos').",
    ],
    dica: "Volte sempre ao parágrafo exato que trata da pergunta e elimine opções que distorcem ou acrescentam informações que não estão lá.",
    formulaPalavras: ["Informação explícita = está comprovada diretamente no texto (mesmo com sinônimos)"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** Se o texto diz *'Pesquisadores registraram redução de 30% no consumo de água após a campanha'*, a alternativa *'O uso de água diminuiu 30% depois da iniciativa'* diz exatamente o mesmo com outras palavras ✓.",
    cuidados: [
      "Cuidado com palavras extremas nas opções ('sempre', 'nunca', 'apenas', 'todos') quando o texto usa termos moderados ('alguns', 'em geral').",
    ],
  },

  D2: {
    conceito:
      "A coesão textual conecta frases e parágrafos por meio de pronomes (ele, isso, cujo, onde, lhe, -lo) e expressões que retomam termos ou ideias inteiras já apresentadas no texto.",
    oQueSaber: [
      "Um pronome pode retomar apenas uma palavra ('o projeto') ou uma ideia inteira ('isso' retomando a frase anterior).",
      "Pronomes relativos (que, o qual, onde, cujo) geralmente se ligam ao termo imediatamente anterior — confirme concordância de gênero e número.",
      "Faça sempre o teste da substituição relendo a frase completa.",
    ],
    dica: "Substitua o termo destacado pela alternativa escolhida e releia o trecho: a frase precisa continuar coerente com o parágrafo inteiro!",
    formulaPalavras: ["Coesão referencial = palavra substituta que retoma pessoa, objeto ou ideia anterior"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** *'A cidade ampliou as ciclovias no último ano. **Essa medida** reduziu os congestionamentos.'*\n\nA expressão **Essa medida** retoma toda a ação anterior: **ampliar as ciclovias**.",
    cuidados: [
      "Nem sempre o referente é o substantivo mais próximo — analise quem faz sentido na ação verbal!",
    ],
  },

  D3: {
    conceito:
      "Inferir o sentido de uma palavra ou expressão exige ler o contexto ao redor para identificar sinônimos, usos figurados (metáforas) ou sentidos técnicos que a palavra assume naquele texto específico.",
    oQueSaber: [
      "Uma palavra pode ter sentido denotativo (dicionário/literal) ou conotativo (figurado/simbólico).",
      "Pistas de contraste ('mas', 'enquanto') e explicação (entre vírgulas ou travessões) revelam o significado de termos difíceis.",
      "Teste trocar a expressão destacada por cada alternativa dentro da própria frase.",
    ],
    dica: "Nunca decore um único sentido para uma palavra — no SAEB, vale sempre o sentido que ela ganha DENTRO daquela frase!",
    formulaPalavras: ["Sentido no contexto = pistas das frases vizinhas + teste de substituição"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** *'O plano parecia ótimo no papel, mas **esbarrou** na falta de recursos.'*\n\nPelo contexto, **esbarrou** está em sentido figurado e significa **encontrou um obstáculo / foi barrado**.",
    cuidados: [
      "Desconfie da alternativa que traz o sentido físico/literal quando o texto está falando de ideias ou sentimentos!",
    ],
  },

  D4: {
    conceito:
      "Inferir uma informação implícita é ler nas entrelinhas: deduzir uma conclusão que o autor não escreveu literalmente, mas deixou sugerida por pistas concretas do texto.",
    oQueSaber: [
      "Una as pistas verbais (escolha de palavras, ações, consequências) com seu conhecimento de mundo.",
      "Uma boa inferência é sustentada pelo texto — nunca contradiz o autor nem inventa fatos sem pista.",
      "Preste atenção em sentimentos, intenções e críticas que aparecem de forma sutil.",
    ],
    dica: "Para testar sua escolha, pergunte: 'Qual pista do texto me permite concluir isso com segurança?'. Se não houver pista, descarte a opção!",
    formulaPalavras: ["Inferência válida = pista concreta no texto + raciocínio lógico"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** *'Quando a conta chegou, Marcos conferiu os bolsos duas vezes, ficou vermelho e pediu um minuto para ir ao caixa eletrônico.'*\n\nMesmo sem dizer explicitamente, inferimos que **Marcos estava sem dinheiro suficiente (ou sem cartão) na hora de pagar**.",
    cuidados: [
      "Não confunda inferência (dedução com pista) com achismo pessoal sem base no texto.",
    ],
  },

  D5: {
    conceito:
      "Charges, tirinhas, cartazes, memes e infográficos constroem sentido integrando linguagem verbal (palavras) e linguagem não verbal (imagens, expressões, cores, gráficos e enquadramento).",
    oQueSaber: [
      "Em charges, a imagem costuma fazer uma crítica social ou política a um tema atual usando humor ou ironia.",
      "Em infográficos, compare números, ícones, setas e legendas em conjunto.",
      "Muitas vezes o contraste entre a fala e o desenho é a chave da resposta!",
    ],
    dica: "Analise a imagem como se fosse um parágrafo de texto: observe cenários, roupas, expressões faciais e detalhes no fundo antes de escolher a opção!",
    formulaPalavras: ["Texto multimodal = sentido nasce da união entre palavras + elementos visuais"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** Numa charge, um cidadão segura uma placa dizendo *'Progresso!'* enquanto ao fundo uma floresta inteira aparece desmatada. O contraste entre a palavra positiva e o desenho destruído cria uma **crítica ao desmatamento**.",
    cuidados: [
      "Não marque uma alternativa que descreve apenas o desenho ou apenas a frase ignorando a crítica que nasce da mistura dos dois!",
    ],
  },

  D6: {
    conceito:
      "Identificar o tema central é sintetizar o assunto principal que atravessa o texto inteiro, diferenciando o foco geral dos exemplos secundários.",
    oQueSaber: [
      "Título, subtítulo, primeiro e último parágrafos costumam concentrar o tema.",
      "O tema é mais específico que um grande campo ('saúde'), mas mais amplo que um detalhe de uma linha.",
      "Teste: todos os parágrafos do texto giram em torno dessa ideia?",
    ],
    dica: "Resuma o texto em uma frase curta sem olhar as opções; depois escolha a alternativa mais próxima do seu resumo!",
    formulaPalavras: ["Tema central = assunto abrangente que une todos os parágrafos do texto"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** Um artigo explica como o sono afeta a memória, a concentração nas aulas e o humor dos adolescentes. O tema não é só 'notas na escola' — é **a importância do sono para a saúde e o aprendizado dos adolescentes**.",
    cuidados: [
      "Não confunda um exemplo citado em um único parágrafo com o tema do texto inteiro.",
    ],
  },

  D7: {
    conceito:
      "Em textos argumentativos (artigos de opinião, editoriais, cartas abertas), a tese é o ponto de vista central que o autor defende e tenta fazer o leitor aceitar.",
    oQueSaber: [
      "A tese é sempre uma POSIÇÃO/OPINIÃO defensável sobre um tema (não apenas o nome do tema!).",
      "Costuma aparecer na introdução ou ser reafirmada na conclusão.",
      "Pergunta-chave: 'Do que exatamente o autor quer me convencer?'.",
    ],
    dica: "Diferencie tema e tese: 'Uso do celular na escola' é o TEMA; 'O celular deve ter uso pedagógico orientado, e não proibição cega' é a TESE!",
    formulaPalavras: ["Tese = posicionamento central que o autor defende sobre o tema"],
    desenho: "TESE_ARGUMENTOS",
    exemplo:
      "**Exemplo resolvido:** Se um editorial apresenta dados de acidentes e conclui que *'investir em transporte público de qualidade é o único caminho duradouro para reduzir os engarrafamentos'*, essa frase final sintetiza a **tese** do texto.",
    cuidados: [
      "Cuidado para não marcar uma frase que traz apenas a opinião de um adversário citada pelo autor para ser rebatida!",
    ],
  },

  D8: {
    conceito:
      "Argumentos são as provas, razões e exemplos que o autor apresenta para sustentar e convencer o leitor de que sua tese é verdadeira.",
    oQueSaber: [
      "Tipos comuns de argumentos: dados estatísticos, citações de especialistas (autoridade), exemplos concretos, comparações e relações de causa e consequência.",
      "A tese é 'o que o autor defende'; o argumento responde 'por que devemos concordar com ele'.",
      "Conectivos como 'pois', 'visto que', 'segundo dados de' costumam introduzir argumentos.",
    ],
    dica: "Teste ligar a tese com a frase candidata usando 'PORQUE': se a frase explica ou prova a tese, ela é um ARGUMENTO!",
    formulaPalavras: ["Tese (ideia defendida) ← sustentada por ← Argumentos (provas, dados, exemplos)"],
    desenho: "TESE_ARGUMENTOS",
    exemplo:
      "**Exemplo resolvido:**\n- **Tese:** *'Ler diariamente melhora a escrita dos estudantes.'*\n- **Argumento:** *'Pesquisa com 2 mil alunos mostrou que leitores frequentes obtiveram notas 25% maiores em redação.'*",
    cuidados: [
      "Não troque a tese pelo argumento na hora de marcar — releia se a pergunta pede a **tese** ou o **argumento que a sustenta**!",
    ],
  },

  D9: {
    conceito:
      "Todo texto informativo combina informações principais (essenciais para entender a mensagem) e informações secundárias (exemplos, datas acessórias, explicações extras que detalham a ideia central).",
    oQueSaber: [
      "A informação principal, se retirada, faz o texto perder o sentido central.",
      "Informações secundárias (exemplos, parênteses, estatísticas de apoio) enriquecem o texto, mas dependem da ideia principal.",
      "Em notícias, o primeiro parágrafo (lide: o quê, quem, quando, onde) concentra as informações principais.",
    ],
    dica: "Faça o teste do corte: se você apagar aquela frase e a mensagem principal do texto continuar de pé, ela era uma informação SECUNDÁRIA!",
    formulaPalavras: ["Principal = núcleo indispensável · Secundária = detalhe, exemplo ou explicação extra"],
    desenho: "TESE_ARGUMENTOS",
    exemplo:
      "**Exemplo resolvido:** Numa notícia sobre a abertura de uma nova biblioteca municipal, a inauguração e o horário de funcionamento são informações **principais**; a cor das cadeiras da sala infantil é um detalhe **secundário**.",
    cuidados: [
      "Não ache que a frase mais longa ou com mais números é automaticamente a principal — avalie sua importância para o texto todo!",
    ],
  },

  D10: {
    conceito:
      "Em narrativas (contos, crônicas, romances), a história se estrutura em torno de um narrador (quem conta), personagens, tempo, espaço e do enredo (situação inicial → conflito gerador → clímax → desfecho).",
    oQueSaber: [
      "Narrador em 1ª pessoa (personagem) participa da história ('eu vi, nós corremos'); narrador em 3ª pessoa (observador ou onisciente) conta de fora ('ele viu, ela pensava').",
      "Conflito gerador é o fato que dispara o problema da narrativa; clímax é o pico de tensão; desfecho é a resolução.",
      "Verbos no passado e expressões de tempo marcam a sequência dos acontecimentos.",
    ],
    dica: "Para identificar o conflito gerador, ache o exato momento em que a rotina inicial é quebrada por um problema ou imprevisto!",
    formulaPalavras: ["Enredo = Situação inicial → Conflito gerador → Clímax → Desfecho"],
    desenho: "ENREDO_NARRATIVA",
    exemplo:
      "**Exemplo resolvido:** Em um conto, um jovem guarda um bilhete misterioso encontrado no ônibus e passa o dia tentando descobrir quem o escreveu. O **conflito gerador** é **encontrar o bilhete misterioso** — sem ele, a busca não aconteceria.",
    cuidados: [
      "Não confunda o conflito gerador (que inicia o problema) com o clímax (o momento mais tenso perto do fim).",
    ],
  },

  D11: {
    conceito:
      "Relação de causa e consequência mostra o encadeamento lógico entre um motivo (causa) e o efeito que ele provoca (consequência), mesmo quando não há a palavra 'porque' escrita explicitamente.",
    oQueSaber: [
      "Causa responde 'por que aconteceu?'; consequência responde 'o que resultou disso?'.",
      "Marcadores de causa: porque, visto que, já que, devido a, uma vez que.",
      "Marcadores de consequência: tanto que, de modo que, portanto, por isso, logo.",
    ],
    dica: "Verifique a ordem no tempo: na vida real, a CAUSA sempre acontece antes (ou gera) a CONSEQUÊNCIA, mesmo que o texto escreva a consequência primeiro!",
    formulaPalavras: ["Causa (origem/motivo) → gera → Consequência (efeito/resultado)"],
    desenho: "CAUSA_CONSEQUENCIA",
    exemplo:
      "**Exemplo resolvido:** *'Devido ao prolongado período de estiagem, o reservatório atingiu o menor nível da década.'*\n\n- **Causa:** prolongado período de estiagem.\n- **Consequência:** o reservatório atingiu o menor nível da década.",
    cuidados: [
      "Cuidado para não inverter causa e consequência quando a pergunta pedir especificamente 'a causa de...' ou 'a consequência de...'!",
    ],
  },

  D12: {
    conceito:
      "Cada gênero textual tem uma finalidade comunicativa própria: informar (notícia), convencer/defender opinião (artigo de opinião/editorial), instruir (manual), divertir/criticar (charge/crônica) ou divulgar conhecimento (artigo científico).",
    oQueSaber: [
      "Observe o veículo/fonte no rodapé do texto (jornal, revista científica, blog, campanha pública, livro literário).",
      "Veja o tipo de verbo predominante: imperativos ('faça, participe') indicam instrução ou apelo; argumentos indicam persuasão.",
      "Verbos típicos de finalidade nas respostas: informar, conscientizar, criticar, instruir, defender um ponto de vista, entreter.",
    ],
    dica: "Leia sempre a fonte abaixo do texto e pergunte: 'Qual reação o autor espera provocar em quem lê isso?'.",
    formulaPalavras: ["Finalidade = intenção comunicativa principal do gênero textual"],
    tabela: {
      cabecalho: ["Gênero", "Finalidade principal"],
      linhas: [
        ["Notícia / reportagem", "Informar fatos de interesse público"],
        ["Artigo de opinião / editorial", "Defender uma tese e convencer o leitor"],
        ["Charge / crônica humorística", "Criticar e/ou gerar humor sobre o cotidiano"],
        ["Texto de divulgação científica", "Explicar descobertas em linguagem acessível"],
        ["Campanha comunitária", "Conscientizar e mobilizar o público"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** Uma campanha do Ministério da Saúde com título *'Vacinar é proteger quem você ama'* tem como finalidade **conscientizar e incentivar a população a se vacinar**.",
    cuidados: [
      "Não confunda o gênero com o tema: uma reportagem sobre vacina informa dados; um cartaz sobre vacina convida a população à ação!",
    ],
  },

  D13: {
    conceito:
      "Variação linguística mostra que a língua portuguesa muda conforme a região (geográfica), a idade/grupo social (gírias, jargões técnicos), a época (histórica) e o grau de formalidade da situação.",
    oQueSaber: [
      "Registro formal (norma-padrão): textos jornalísticos, acadêmicos, discursos oficiais.",
      "Registro informal/coloquial: conversas cotidianas, mensagens entre amigos, crônicas leves.",
      "Jargão técnico/profissional: termos próprios de medicina, direito, informática ou esportes.",
    ],
    dica: "Identifique palavras marcantes (termos técnicos, gírias, regionalismos ou pronomes de tratamento) para descobrir quem fala, para quem fala e em qual contexto!",
    formulaPalavras: ["Marcas linguísticas = pistas na linguagem que revelam quem fala, o público e a situação"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** *'O paciente apresentou quadro de cefaleia persistente, recomendando-se repouso.'*\n\nTermos como **quadro de cefaleia** e **paciente** revelam linguagem **técnica da área médica**.",
    cuidados: [
      "Todas as variedades linguísticas são válidas na comunicação — a questão avalia a adequação ao contexto, não 'certo ou errado' preconceituoso.",
    ],
  },

  D14: {
    conceito:
      "Distinguir fato de opinião no 9º ano exige atenção redobrada, porque textos jornalísticos e artigos misturam dados objetivos com avaliações sutis do autor ou de entrevistados.",
    oQueSaber: [
      "Fato: acontecimento, dado numérico, lei, data ou declaração verificável na realidade.",
      "Opinião: juízo de valor, hipótese subjetiva ou crítica — frequentemente marcada por adjetivos valorativos ('preocupante', 'brilhante', 'ineficaz') e advérbios ('infelizmente', 'certamente').",
      "Mesmo entre aspas, uma fala de especialista pode expressar uma opinião!",
    ],
    dica: "Procure palavras que carregam julgamento ('melhor', 'absurdo', 'essencial', 'decepcionante', 'deveria') — elas denunciam uma OPINIÃO!",
    formulaPalavras: ["Fato = verificável objetivamente · Opinião = avaliação ou julgamento pessoal"],
    desenho: "FATO_OPINIAO",
    exemplo:
      "**Exemplo resolvido:**\n- **Fato:** *'O projeto reduziu em 18% o consumo de energia da escola.'*\n- **Opinião:** *'O resultado foi surpreendente e merece aplausos de toda a cidade.'*",
    cuidados: [
      "Não ache que toda frase com tom sério é um fato — uma opinião bem escrita continua sendo opinião!",
    ],
  },

  D15: {
    conceito:
      "Relações lógico-discursivas são os elos de sentido criados por conjunções e advérbios (oposição, concessão, causa, condição, finalidade, consequência, tempo, comparação e conclusão).",
    oQueSaber: [
      "Oposição / adversidade: mas, porém, contudo, entretanto, todavia.",
      "Concessão (ideia contrária que NÃO impede o fato principal): embora, ainda que, apesar de, mesmo que.",
      "Condição: se, caso, desde que · Finalidade: para que, a fim de.",
      "Conclusão: portanto, logo, assim, por conseguinte.",
    ],
    dica: "Para não errar conectivos formais ('todavia', 'conquanto', 'a fim de'), substitua na frase por um equivalente simples ('mas', 'embora', 'para') e confirme o sentido!",
    formulaPalavras: ["Conectivo = define a relação lógica exata entre duas orações"],
    tabela: {
      cabecalho: ["Relação lógica", "Principais conectivos"],
      linhas: [
        ["Oposição / contraste", "mas, porém, contudo, entretanto, todavia"],
        ["Concessão", "embora, apesar de, ainda que, mesmo que"],
        ["Causa", "porque, visto que, já que, uma vez que"],
        ["Conclusão", "portanto, logo, assim, por isso"],
        ["Condição / finalidade", "se, caso (condição) · para que, a fim de (finalidade)"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** *'**Embora** estivesse cansada, Sofia concluiu a revisão antes de dormir.'*\n\n**Embora** indica **concessão**: o cansaço era um obstáculo, mas não impediu Sofia de concluir a revisão.",
    cuidados: [
      "Atenção ao 'e': quase sempre soma ideias (adição), mas às vezes equivale a 'mas' ('Estudou pouco e passou') — leia o sentido completo!",
    ],
  },

  D16: {
    conceito:
      "Humor e ironia exigem captar o subentendido: no humor há surpresa, exagero ou duplo sentido; na ironia o autor diz o oposto do que realmente pensa para criticar de modo inteligente.",
    oQueSaber: [
      "Na ironia, o contexto contradiz o sentido literal das palavras (elogio falso para criticar).",
      "Em crônicas, charges e tirinhas, o efeito cômico costuma explodir na última frase ou no último quadrinho.",
      "Aspas e exclamações muitas vezes reforçam o tom irônico.",
    ],
    dica: "Compare o que a frase diz ao pé da letra com a situação real mostrada no texto: se forem opostos, é IRONIA!",
    formulaPalavras: ["Ironia = dizer o contrário da realidade com intenção crítica ou bem-humorada"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** Ao ver uma rua cheia de buracos, um cronista escreve: *'Nosso asfalto é uma verdadeira obra de arte lunar!'*. Ele não elogia a rua — usa **ironia** comparando os buracos a crateras da Lua.",
    cuidados: [
      "Nunca interprete uma frase irônica ao pé da letra — sempre olhe o tom crítico do texto inteiro.",
    ],
  },

  D17: {
    conceito:
      "Pontuação e recursos gráficos (aspas, travessão, parênteses, reticências, itálico, caixa alta) acrescentam camadas de sentido: dúvida, ironia, interrupção, destaque, explicação ou mudança de voz.",
    oQueSaber: [
      "Aspas: citação de fala alheia, gíria/estrangeirismo, destaque ou ironia.",
      "Parênteses e travessões duplos: inserem uma explicação, comentário paralelo ou aparte do autor.",
      "Reticências: hesitação, emoção contida, suspense ou ideia deixada em aberto para o leitor completar.",
      "Dois-pontos: anunciam uma explicação, enumeração ou fala.",
    ],
    dica: "Pergunte: 'Se eu tirasse esse sinal de pontuação, o que se perderia no tom da frase?'. A resposta mostra exatamente o efeito de sentido!",
    formulaPalavras: ["Sinais gráficos e pontuação = indicam intenções, pausas expressivas e vozes no texto"],
    tabela: {
      cabecalho: ["Recurso", "Efeitos mais cobrados no SAEB"],
      linhas: [
        ["Aspas (\" \")", "Fala de outra pessoa, ironia ou destaque de expressão"],
        ["Reticências (...)", "Suspense, hesitação, ironia ou continuidade"],
        ["Parênteses / travessões", "Explicação adicional ou comentário paralelo"],
        ["Exclamação / interrogação", "Ênfase, indignação ou pergunta retórica"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** *'Aquele aplicativo \"gratuito\" cobrava taxa para quase todas as funções.'*\n\nAs aspas em **\"gratuito\"** criam **ironia**, mostrando que o aplicativo não era realmente gratuito.",
    cuidados: [
      "Uma pergunta no texto nem sempre espera resposta — às vezes é uma **pergunta retórica** feita para provocar reflexão!",
    ],
  },

  D18: {
    conceito:
      "Nenhuma palavra é escolhida por acaso: trocar 'pediu' por 'exigiu' ou 'casa' por 'palacete' revela o ponto de vista, a emoção e a intenção persuasiva do autor.",
    oQueSaber: [
      "Observe a carga expressiva de adjetivos, verbos e substantivos (elogio, crítica, urgência, exagero).",
      "Metáforas, hipérboles (exageros) e eufemismos (suavizações) reforçam o efeito pretendido.",
      "Compare mentalmente com uma palavra neutra para perceber o que a escolha original acrescenta.",
    ],
    dica: "Troque a palavra destacada por um sinônimo neutro (ex.: trocar 'despencou' por 'caiu') — a diferença de força entre elas é exatamente o efeito buscado pelo autor!",
    formulaPalavras: ["Escolha lexical = cada palavra revela intensidade, emoção ou julgamento do autor"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** Uma manchete escreve *'Preço dos alimentos **dispara** no mês'* em vez de *'sobe'*. O verbo **dispara** foi escolhido para enfatizar que o aumento foi **muito rápido e intenso**.",
    cuidados: [
      "Não fique só na definição de dicionário — explique o **efeito** que aquela palavra produz no leitor dentro do texto.",
    ],
  },

  D19: {
    conceito:
      "Recursos ortográficos e morfológicos — como repetições de palavras, sufixos (-inho, -ão, -íssimo), alongamento de letras ('nooossa!'), trocadilhos e neologismos (palavras inventadas) — produzem ênfase, ritmo, afetividade ou humor.",
    oQueSaber: [
      "Repetição proposital de uma palavra reforça intensidade, insistência ou passagem lenta do tempo ('andou, andou, andou...').",
      "Alongamento de vogais ('muitoooo') imita a fala viva para exagerar a emoção.",
      "Sufixos como -íssimo, -ão e -inho podem expressar exagero, carinho ou ironia.",
    ],
    dica: "Quando vir uma palavra escrita fora do padrão de propósito (como 'longeeee' ou repetida 3 vezes), pergunte: 'Que sensação ou ritmo o autor quis criar?'.",
    formulaPalavras: ["Forma das palavras = repetições, sufixos e alongamentos reforçam intensidade e emoção"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** *'Esperamos, esperamos e esperamos, mas o ônibus não veio.'*\n\nA repetição do verbo **esperamos** reforça a sensação de **demora longa e cansativa**.",
    cuidados: [
      "Em textos literários ou publicitários, uma palavra inventada ou alongada não é erro de português — é um recurso expressivo intencional!",
    ],
  },

  D20: {
    conceito:
      "Comparar dois textos sobre o mesmo assunto no 9º ano significa identificar semelhanças temáticas e diferenças de abordagem: foco, gênero, público-alvo, linguagem (técnica vs. acessível) e intenção.",
    oQueSaber: [
      "Primeiro identifique o ponto em comum (o tema compartilhado pelos dois textos).",
      "Depois compare o enfoque: um texto pode focar causas e o outro soluções; um pode ser objetivo (informativo) e o outro emotivo ou poético.",
      "Observe também a diferença de público (especialistas vs. jovens leitores).",
    ],
    dica: "Monte um resumo mental em 2 colunas: 'Texto 1 foca em...' vs. 'Texto 2 foca em...'. A diferença fica evidente na hora!",
    formulaPalavras: ["Comparação de abordagens = mesmo tema + diferentes focos, gêneros ou linguagens"],
    desenho: "COMPARAR_TEXTOS",
    exemplo:
      "**Exemplo resolvido:** O **Texto 1** traz estatísticas sobre desperdício de água no país; o **Texto 2** é uma crônica contando a rotina de uma família economizando água. Ambos tratam do **uso da água**, mas o 1º usa **dados científicos** e o 2º usa **relato cotidiano**.",
    cuidados: [
      "Fique atento se a questão pede o que há de **semelhante** ou o que há de **diferente** entre os textos!",
    ],
  },

  D21: {
    conceito:
      "Reconhecer posições distintas sobre o mesmo fato é identificar se dois textos (ou dois entrevistados) concordam, se complementam ou defendem opiniões opostas/divergentes diante da mesma questão.",
    oQueSaber: [
      "Posições convergentes/semelhantes: defendem a mesma ideia principal.",
      "Posições divergentes/opostas: um defende (a favor) e o outro critica ou propõe o contrário (contra).",
      "Posições complementares: não se contradizem, mas cada um acrescenta um lado diferente da solução.",
    ],
    dica: "Anote ao lado de cada texto um sinal rápido: '+' (a favor), '−' (contra) ou '±' (com ressalvas). Assim você vê imediatamente se eles concordam ou divergem!",
    formulaPalavras: ["Confronto de opiniões = identificar se os autores concordam, divergem ou se complementam"],
    desenho: "COMPARAR_TEXTOS",
    exemplo:
      "**Exemplo resolvido:** Sobre tarefas de casa, o **Texto 1** afirma que elas consolidam a aprendizagem; o **Texto 2** argumenta que o excesso gera estresse e reduz o tempo de descanso. Os dois textos apresentam **posições opostas/divergentes** sobre o tema.",
    cuidados: [
      "Não deixe sua própria opinião pessoal influenciar a resposta — avalie apenas o que os autores dos dois textos realmente defendem!",
    ],
  },

  "BNCC-LP9-1": {
    conceito:
      "Curadoria da informação e checagem crítica servem para avaliar se uma notícia é confiável: comparar se a manchete (título chamativo) corresponde de verdade ao corpo do texto, verificar a fonte, a data e sinais de sensacionalismo (clickbait).",
    oQueSaber: [
      "Clickbait (isca de clique): manchete exagerada ou assustadora que distorce o que está realmente escrito no corpo da notícia.",
      "Checagem básica: conferir veículo/fonte, data de publicação, citações reais e se há provas dos dados.",
      "Uma notícia séria apresenta fatos verificáveis e ouve mais de um lado quando há polêmica.",
    ],
    dica: "Compare SEMPRE a manchete com o último parágrafo do texto — muitas notícias sensacionalistas escondem no final o detalhe que desmente o título!",
    formulaPalavras: ["Leitura crítica = conferir manchete × corpo do texto + fonte + data + provas"],
    desenho: "FATO_OPINIAO",
    exemplo:
      "**Exemplo resolvido:** Manchete: *'Bebida milagrosa elimina o cansaço para sempre!'*. Corpo do texto: *'Estudo pequeno com 15 voluntários sugere melhora leve na disposição matinal.'*\n\nA manchete **exagera e distorce** a descoberta real (sensacionalismo).",
    cuidados: [
      "Nunca julgue uma notícia só pela manchete — a pegadinha desse descritor quase sempre está no contraste entre título e corpo!",
    ],
  },

  "BNCC-LP9-2": {
    conceito:
      "Modalização é o conjunto de pistas linguísticas que mostra o grau de certeza, dúvida, obrigação ou sentimento do autor diante do que ele afirma (por exemplo: 'é certo que' vs. 'talvez' vs. 'deve').",
    oQueSaber: [
      "Certeza: certamente, sem dúvida, comprovadamente, é fato que.",
      "Dúvida / hipótese: talvez, possivelmente, parece que, pode ser que.",
      "Obrigação / necessidade: deve, precisa, é obrigatório, é indispensável.",
      "Avaliação emocional: felizmente, infelizmente, lamentavelmente.",
    ],
    dica: "Sublinhe mentalmente verbos como 'deve/pode/parece' e advérbios terminados em '-mente' ('possivelmente', 'infelizmente') — eles mostram exatamente a postura do autor!",
    formulaPalavras: ["Modalizadores = palavras que marcam certeza, hipótese, obrigação ou avaliação"],
    tabela: {
      cabecalho: ["Postura do autor", "Palavras modalizadoras"],
      linhas: [
        ["Certeza", "certamente, sem dúvida, indiscutivelmente"],
        ["Hipótese / dúvida", "talvez, possivelmente, pode, parece"],
        ["Obrigação / dever", "deve, precisa, é necessário, tem de"],
        ["Avaliação / emoção", "infelizmente, felizmente, lamentavelmente"],
      ],
    },
    exemplo:
      "**Exemplo resolvido:** Em *'A medida **pode** reduzir o trânsito, mas **precisa** de fiscalização'*, **pode** expressa **possibilidade**, enquanto **precisa** expressa **necessidade**.",
    cuidados: [
      "Não confunda uma hipótese ('pode causar') com uma certeza absoluta ('causa') — essa nuance muda o sentido da frase inteira!",
    ],
  },

  "BNCC-LP9-3": {
    conceito:
      "Gêneros digitais contemporâneos — memes, fios/threads argumentativos, transcrições de podcasts e vídeos — combinam oralidade, humor, referências culturais e argumentos rápidos para engajar o público.",
    oQueSaber: [
      "Memes misturam uma imagem conhecida com uma legenda nova para criar humor ou crítica sobre uma situação do dia a dia.",
      "Fios (threads) dividem um argumento em vários blocos curtos numerados que se conectam do 1º ao último post.",
      "Podcasts usam tom de conversa (oralidade) para debater temas sérios ou informativos de forma próxima do ouvinte.",
    ],
    dica: "Em fios/threads ou memes, leia a sequência inteira até o último post ou quadrinho — muitas vezes a conclusão ou a virada crítica fica bem no final!",
    formulaPalavras: ["Gêneros digitais = combinam linguagem rápida, referências culturais e interação"],
    desenho: "FLUXO_LEITURA",
    exemplo:
      "**Exemplo resolvido:** Um meme usa a foto de alguém comemorando antes da linha de chegada com a legenda *'Eu achando que já sabia tudo sem revisar a matéria'*. A união da imagem com a legenda critica, com humor, o excesso de confiança antes da prova.",
    cuidados: [
      "Mesmo em tom descontraído e engraçado, memes e podcasts quase sempre carregam uma crítica ou opinião definida — identifique qual é!",
    ],
  },

  "BNCC-LP9-4": {
    conceito:
      "Intertextualidade acontece quando um texto dialoga com outro texto conhecido (livro, conto de fadas, música, provérbio, notícia ou obra de arte), seja citando diretamente ou fazendo uma referência criativa.",
    oQueSaber: [
      "Citação: reproduz um trecho de outro texto (geralmente entre aspas e indicando o autor).",
      "Paráfrase: reescreve a mesma ideia de outro texto com novas palavras, mantendo o sentido original.",
      "Paródia: recria um texto famoso mudando o sentido para gerar humor, ironia ou crítica.",
      "Alusão: faz uma referência rápida a um personagem, fato histórico ou ditado popular.",
    ],
    dica: "Percebeu a lembrança de um ditado popular, conto clássico ou música famosa? Pergunte: o texto novo MANTEVE a ideia original (paráfrase) ou INVERTEU com humor/crítica (paródia)?",
    formulaPalavras: [
      "Paráfrase = mesma ideia com outras palavras",
      "Paródia = recria um texto conhecido mudando o sentido (humor ou crítica)",
    ],
    desenho: "COMPARAR_TEXTOS",
    exemplo:
      "**Exemplo resolvido:** O provérbio original diz *'Água mole em pedra dura tanto bate até que fura'*. Uma campanha ambiental escreve *'Torneira aberta em conta dura tanto pinga até que estoura'*. Como muda o sentido para criticar o desperdício com humor, temos uma **paródia**!",
    cuidados: [
      "Não confunda paráfrase (concorda com o texto original) com paródia (subverte/ironiza o texto original).",
    ],
  },
};
