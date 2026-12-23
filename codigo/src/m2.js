/* Módulo 2: pedir, corrigir e escolher a ferramenta */
gloss({
  prompt: [
    'Prompt',
    'O texto que você manda para a IA. Pode ser uma pergunta de cinco palavras ou duas páginas com instruções, exemplos e documentos colados. A palavra é a mesma que se usa para aquela linha em que o computador fica esperando um comando.',
    'm2-usar'
  ],
  'few-shot': [
    'Few-shot',
    'Em português seria “com poucos exemplos”. É pôr no pedido algumas amostras já resolvidas, para o modelo continuar o padrão. Quando não há amostra nenhuma, o nome vira zero-shot.',
    'm2-escrever'
  ],
  xml: [
    'XML',
    'Um jeito de marcar texto com pares de etiquetas, como &lt;endereco&gt; no começo e &lt;/endereco&gt; no fim. É muito usado para trocar dados entre programas. A nota fiscal eletrônica brasileira, por baixo do papel impresso, é um arquivo XML.',
    'm2-iteracao'
  ],
  projeto: [
    'Projeto',
    'No Claude, é uma pasta de conversas com instruções fixas e arquivos que valem para todas elas. Você explica uma vez que trabalha com reforma de casas, por exemplo, e não precisa repetir em cada conversa nova.',
    'm5-skills'
  ],
  conector: [
    'Conector',
    'A ligação que deixa um assistente consultar outro serviço seu, como o e-mail, a agenda ou uma pasta na nuvem. Você autoriza, usa e pode desligar quando quiser.',
    'm5-plugins'
  ],
  ancoragem: [
    'Ancoragem em fontes',
    'Pôr o modelo para responder a partir de documentos indicados, com a citação do trecho. Um chatbot de farmácia ancorado na bula responde com base na bula; sem isso, com o que guardou de tudo o que leu no treino.',
    'm2-gratis'
  ]
});

COURSE.push({
  id: 'm2',
  t: 'Como pedir e a quem pedir',
  s: 'Do pedido vago à resposta que dá para usar',
  abre: [
    '“Escreva um aviso para os pais sobre a reunião.” Uma professora digita isso às dez da noite e recebe de volta: “Prezadas famílias, é com grande alegria que convidamos vocês para um momento especial de parceria entre escola e lar.” Não tem data, não tem sala, não diz que o horário mudou. Ela fecha o aplicativo e escreve sozinha, convencida de que aquilo não serve para nada.',
    'O horário novo estava na cabeça dela e não chegou à mensagem. No lugar dele entrou a alegria de papel timbrado de qualquer aviso de escola.',
    'As três primeiras lições tratam da distância entre o que você sabe e o que você digitou, incluindo o que responder quando volta ruim. As outras quatro são sobre a quem pedir: que ferramenta faz o quê, que tarefa não compensa entregar a nenhuma delas e até onde dá para ir sem pagar.'
  ],
  cor: '#6DB3FF',
  ic: 'escrever',
  lessons: [
    {
      id: 'm2-usar',
      t: 'O que colocar num pedido',
      tema: 'Como usar a IA?',
      ic: 'ptcf',
      s: 'Um cardápio que começa no salmão e termina no ovo com couve',
      abre: [
        'Existe um comércio de {{prompts|prompt}} prontos, vendidos às centenas em arquivos com desconto. Você copia “Aja como um chef renomado e crie um cardápio semanal saudável e delicioso”, cola, e recebe salmão com aspargos na segunda e risoto de cogumelos na terça.',
        'Só que você chega em casa às sete, tem uma filha que não pode com leite e, na geladeira, ovos, couve e metade de um frango.',
        'O prompt comprado trouxe tudo, menos essa informação, e não havia como trazer, porque quem o escreveu nunca viu a sua cozinha.'
      ],
      cards: [
        {
          t: 'Monte o pedido peça por peça',
          p: [
            'O guia de prompts do Google divide um bom pedido em quatro áreas: persona, tarefa, contexto e formato. Só a tarefa é obrigatória, e ela começa com um verbo. Aqui já está escrita: “Crie um cardápio de jantares para a semana.”'
          ],
          w: 'switches',
          d: {
            resFirst: true,
            items: [
              { t: 'Persona', s: 'Quem deve responder' },
              { t: 'Contexto', s: 'O que só você sabe' },
              { t: 'Formato', s: 'Como a resposta deve chegar' }
            ],
            bars: (p, c, f) => [
              ['Cabe na sua casa', 20 + (c ? 66 : 0) + (p ? 8 : 0)],
              ['Pronto para usar', 22 + (f ? 58 : 0) + (c ? 14 : 0)],
              ['Jeito de quem cozinha', 18 + (p ? 66 : 0) + (c ? 10 : 0)]
            ],
            out: (p, c, f) => {
              const tab = l =>
                `<table style="width:100%;border-collapse:collapse;font-size:.93rem"><tr><th align="left">Dia</th><th align="left">Jantar</th><th align="left">Fogão</th></tr>${l
                  .map(
                    r =>
                      `<tr style="border-top:1px solid #C9D7EE">${r.map(x => `<td style="padding:6px 8px 6px 0;vertical-align:top">${x}</td>`).join('')}</tr>`
                  )
                  .join('')}</table>`;
              const [R, N] = {
                '000': [
                  'Segunda: salmão grelhado com aspargos. Terça: risoto de cogumelos. Quarta: frango ao molho branco. Quinta: salada de quinoa. Sexta: lasanha de berinjela. Bom apetite!',
                  'Três dos cinco jantares levam leite ou queijo. E ninguém na sua casa comprou salmão.'
                ],
                100: [
                  'Aqui nada vai para o lixo! Segunda: frango assado. Terça: risoto com o que sobrou do frango. Quarta: sopa feita com os ossos. Quinta: torta de legumes e queijo. Sexta: omelete com tudo o que ficou na gaveta.',
                  'Agora um jantar aproveita o outro. A torta de queijo continua ali, porque ninguém avisou do leite.'
                ],
                '001': [
                  tab([
                    ['Seg', 'Salmão com aspargos', '25 min'],
                    ['Ter', 'Risoto de cogumelos', '45 min'],
                    ['Qua', 'Frango ao molho branco', '40 min'],
                    ['Qui', 'Salada de quinoa', '20 min'],
                    ['Sex', 'Lasanha de berinjela', '70 min']
                  ]),
                  'Dá para pregar na geladeira. É a mesma comida errada, mais bem arrumada.'
                ],
                101: [
                  tab([
                    ['Seg', 'Frango assado inteiro', '60 min'],
                    ['Ter', 'Risoto com a sobra do frango', '35 min'],
                    ['Qua', 'Sopa com os ossos', '50 min'],
                    ['Qui', 'Torta de legumes e queijo', '45 min'],
                    ['Sex', 'Omelete da gaveta', '15 min']
                  ]),
                  'Econômico e bem organizado. Só não serve para a sua filha nem para quem chega às sete.'
                ],
                '010': [
                  'Segunda: frango desfiado, arroz e couve. Terça: omelete de couve. Quarta: macarrão ao sugo com ovo cozido. Quinta: arroz, feijão e ovo frito. Sexta: sopa com o resto do frango. Tudo sem leite e em até 30 minutos.',
                  'Uma frase sobre a sua casa tirou o salmão, o queijo e o forno.'
                ],
                110: [
                  'Na segunda, cozinhe o meio frango de uma vez e desfie tudo. Terça: arroz de frango com couve, usando metade. Quarta: omelete com os talos da couve, que ninguém precisa jogar fora. Quinta: arroz, feijão e ovo frito. Sexta: sopa com o que restou do frango. Tudo sem leite e em até 30 minutos.',
                  'Com a cozinheira no papel, o frango de segunda foi planejado para durar até sexta.'
                ],
                '011': [
                  tab([
                    ['Seg', 'Frango desfiado, arroz e couve', '30 min'],
                    ['Ter', 'Omelete de couve', '15 min'],
                    ['Qua', 'Macarrão ao sugo com ovo cozido', '20 min'],
                    ['Qui', 'Arroz, feijão e ovo frito', '25 min'],
                    ['Sex', 'Sopa com o resto do frango', '30 min']
                  ]) + '<p style="margin-top:8px">Tudo sem leite.</p>',
                  'A comida da sua casa, com o tempo de fogão à vista de quem chega às sete.'
                ],
                111: [
                  tab([
                    ['Seg', 'Meio frango na pressão; desfie e guarde metade', '30 min'],
                    ['Ter', 'Arroz de frango com couve', '25 min'],
                    ['Qua', 'Omelete com os talos da couve', '15 min'],
                    ['Qui', 'Arroz, feijão e ovo frito', '25 min'],
                    ['Sex', 'Sopa com o que restou do frango', '30 min']
                  ]) + '<p style="margin-top:8px">Tudo sem leite. Falta comprar arroz, feijão e legumes para a sopa.</p>',
                  'São quatro frases no pedido, e nenhuma é bonita. Todas dizem alguma coisa.'
                ]
              }[`${+p}${+c}${+f}`];
              const mk = (cor, x) => `<span style="background:${cor};border-radius:5px;padding:1px 4px">${x}</span>`;
              return `<div class="stack"><div class="box mono">${mk('rgba(1,207,181,.3)', 'Crie um cardápio de jantares para a semana.')}${p ? ' ' + mk('rgba(255,198,73,.32)', 'Aja como uma cozinheira de família que detesta desperdício.') : ''}${c ? ' ' + mk('rgba(109,179,255,.36)', 'Somos quatro, uma filha não pode com leite, chego às 19h e tenho ovos, couve e meio frango.') : ''}${f ? ' ' + mk('rgba(255,157,189,.34)', 'Responda em tabela com dia, jantar e minutos no fogão.') : ''}</div><div class="paper">${R}</div><p class="note">${N} As barras são ilustrativas.</p></div>`;
            }
          },
          faz: 'Ligue as outras três peças, uma de cada vez e na ordem que quiser.',
          veja: 'Releia o cardápio depois de cada uma e procure o que mudou no prato. Cada peça conserta um problema diferente.',
          ok: [
            'Sem contexto, vieram salmão e risoto porque é o tipo de prato que aparece quando alguém escreve a palavra “cardápio”. O modelo respondeu à média de todas as pessoas que já fizeram esse pedido, e a média, no papel, come muito bem.',
            'Por isso o <b>contexto</b> dá o maior salto: das quatro peças, é a única que só você tem. A persona decide tom e prioridades, e foi ela que fez o frango render. O formato poupa o trabalho de copiar e arrumar depois.',
            'Nem todo pedido precisa das quatro. “Quanto tempo cozinha um ovo mole?” se resolve em uma linha. As peças compensam quando você vai usar o resultado ou mostrá-lo a alguém.'
          ],
          deep: [
            'O que decidir antes de digitar',
            '<p>Antes de mexer nas palavras do prompt, a Anthropic sugere ter três coisas: uma definição do que é um bom resultado, um jeito de testar se você chegou lá e um primeiro rascunho para melhorar.</p><p>Parece formalidade até a hora em que faz falta. Pense no anúncio de uma geladeira usada. “Ficar bonito” não dá para testar. “Quem ler não vai precisar perguntar a largura nem o preço” dá: basta reler o anúncio fingindo ser o comprador. Com esse critério você sabe o que pedir e sabe, também, a hora de parar de mexer.</p>'
          ]
        },
        {
          t: 'Quem fala e para quem',
          p: [
            '“O que é inflação?” tem uma resposta de dicionário, e é ela que volta quando você não diz mais nada. Basta dizer quem responde e quem vai ouvir para a mesma pergunta render outra explicação.'
          ],
          w: 'mix',
          d: {
            need: 4,
            axes: [
              { t: 'A IA fala como', o: ['Sem papel', 'Professor de história', 'Feirante'] },
              { t: 'Para quem', o: ['Criança de 8 anos', 'Dona de um pequeno negócio'] }
            ],
            out: (a, b) =>
              `<div class="paper">${
                [
                  [
                    'Inflação é quando as coisas ficam mais caras com o passar do tempo. Com o mesmo dinheiro, você consegue comprar menos.',
                    'Inflação é o aumento geral dos preços. Ela reduz o poder de compra dos clientes e encarece o que você compra dos fornecedores.'
                  ],
                  [
                    'Imagine uma vila em que todo mundo acordou com o dobro de moedas, mas a padaria fez a mesma quantidade de pães. Formou fila, e o padeiro subiu o preço. No fim do dia, cada pão custava o dobro e ninguém tinha ficado mais rico.',
                    'Nos anos 80, lojas brasileiras remarcavam preços todo dia, e quem esquecia vendia no prejuízo. Hoje é mais lento, e por isso passa despercebido. Confira sua margem todo mês, não uma vez por ano.'
                  ],
                  [
                    'Sabe a moeda que ontem comprava duas bananas? Hoje compra uma e meia. A banana não cresceu. O dinheiro é que encolheu.',
                    'A caixa de tomate subiu 10% e você segurou o preço para não perder freguês? Então quem pagou a diferença foi você. Refaça a conta toda segunda, antes de abrir a banca.'
                  ]
                ][a][b]
              }</div>`
          },
          faz: 'Troque quem fala e para quem fala, até ler quatro combinações.',
          veja: 'A pergunta é sempre a mesma. Procure o que cada papel escolheu contar e o que deixou de fora.',
          ok: [
            'O professor foi buscar um caso antigo. O feirante foi direto ao bolso. O papel puxa o vocabulário, os exemplos e as preocupações que costumam andar com aquela profissão. Dizer para quem é a resposta mexe tanto quanto.',
            'O que o papel não faz é ensinar. Um estudo publicado em 2024 testou 162 papéis em 2.410 perguntas com resposta certa ou errada, com quatro famílias de modelos, e acrescentar um papel não fez nenhuma delas acertar mais. “Você é o maior economista do mundo” muda a pose de quem responde. O que ele sabe sobre economia continua igual.'
          ],
          deep: [
            'Dê uma situação ao papel',
            '<p>“Você é um recrutador” traz conselhos genéricos de recrutador. Compare com este: “Você tem quarenta currículos na mesa e vinte minutos até o almoço. Leia o meu e diga em que linha parou.”</p><p>Volta algo assim: “Parei na quarta linha. Até ali havia três qualidades suas e nenhum emprego. O curso de refrigeração, que é o que a vaga pede, está no fim da segunda página.”</p><p>Serve também para ensaiar uma briga com a operadora (“leia como o atendente que procura um motivo para recusar”) ou testar uma receita antes de publicar (“leia como quem nunca acendeu um forno”). A profissão dá o assunto; a situação diz o que procurar.</p>'
          ]
        },
        {
          t: 'Por onde começar e quando parar',
          p: [
            'Uma cobrança de R$ 89 que você nunca contratou apareceu na conta do telefone. Você quer reclamar por escrito e decidiu pedir ajuda à IA.'
          ],
          w: 'order',
          d: {
            items: [
              '<b>Decidir o que é dar certo:</b> o estorno dos R$ 89 até o dia 10',
              '<b>Juntar o material:</b> a fatura, a data e o protocolo da ligação',
              '<b>Pedir um rascunho:</b> “escreva uma reclamação de até dez linhas”',
              '<b>Corrigir apontando:</b> “tire o juridiquês e comece pelo protocolo”',
              '<b>Conferir e assinar:</b> valor, datas e protocolo, um por um'
            ],
            mix: [2, 4, 0, 3, 1],
            why: 'Objetivo, material, rascunho, correção, conferência. A última ninguém faz por você, porque é o seu nome que vai embaixo.',
            tip: 'Dá para apontar um erro no rascunho sem ter decidido o que é um bom resultado?'
          },
          faz: 'Arraste as cinco etapas, ou use as setas, até a ordem que você seguiria. Depois toque em “Conferir ordem”.',
          veja: 'Uma pista: a primeira acontece antes de abrir o aplicativo. As peças rosadas ainda estão fora do lugar.',
          ok: [
            '“Escrever o prompt perfeito” não está na lista. O primeiro pedido só precisa ser bom o bastante para produzir algo que você consiga corrigir. A reclamação melhora mesmo na quarta etapa, quando você lê o rascunho e percebe que o protocolo ficou escondido no meio do segundo parágrafo.',
            'O pedido também não precisa ser longo. O Google conta em seu guia que os prompts que mais funcionaram tinham em média 21 palavras, com contexto, e que as primeiras tentativas das pessoas costumam ter menos de nove. Vinte e uma palavras são duas linhas no celular. Dá para dizer o que aconteceu, para quem é o texto e o que você quer no fim.'
          ]
        }
      ],
      fica: 'Conte o que só você sabe, diga para quem é e como quer receber. Mande um pedido razoável, leia o que voltou e corrija dali.',
      agora:
        'Pense numa mensagem que você está adiando: a reclamação, o pedido de prazo, o recado para o vizinho. Diga à IA o que aconteceu, para quem é o texto e o que você quer no fim. Corrija o rascunho uma vez, confira os dados e envie hoje.'
    },

    {
      id: 'm2-escrever',
      t: 'Como escrever sem deixar a IA adivinhar',
      tema: 'Como escrever e o que não escrever?',
      ic: 'escrever',
      s: 'O que acontece com cada palavra vaga do outro lado',
      abre: [
        'Professores de computação usam um exercício antigo. As crianças escrevem como se faz um sanduíche e o professor obedece ao pé da letra. “Passe a geleia no pão.” Ele esfrega o pote fechado no pacote fechado, a turma protesta, e alguém acrescenta a frase que faltava: “primeiro abra o pote”.',
        'Com a IA acontece o contrário, e o contrário atrapalha mais. Diante de um buraco na instrução ela segue em frente e entrega um sanduíche bem montado, que talvez não seja o que você queria.',
        'A Anthropic dá um conselho que ajuda a enxergar o buraco: trate o modelo como uma pessoa brilhante no primeiro dia de trabalho, muito capaz e sem nenhum contexto.'
      ],
      cards: [
        {
          t: 'Ache as palavras que viram chute',
          p: [
            'A síndica de um prédio pequeno digitou o pedido abaixo para avisar sobre uma reunião. Ele parece claro porque você preenche os vãos sem perceber. Quem chegou hoje também vai preencher, só que com o palpite dela.'
          ],
          w: 'hunt',
          d: {
            text: 'Escreva {uma coisa legal|x|Pode ser cartaz, e-mail ou mensagem de grupo. Cada um tem um tamanho, e a IA vai escolher sozinha.|uma mensagem de WhatsApp de até 80 palavras} para {o pessoal|x|“O pessoal” pode ser a família, a equipe ou a torcida. É quem lê que define o vocabulário.|os 14 moradores do prédio} sobre {a reunião de condomínio|k|Este está bom. O assunto ficou claro, e os detalhes da reunião vêm no fim do pedido.} e {capricha|x|Cada um capricha de um jeito, e o da IA costuma ser empilhar adjetivos. Diga qual qualidade você quer.|use tom cordial, sem formalidade}. Não esqueça {as informações importantes|x|A síndica sabe quais são. Do outro lado, pode aparecer um horário inventado que pareça razoável.|a data (quinta, 19h), o lugar (salão) e o assunto (trocar o portão)}.'
          },
          faz: 'Toque nos quatro trechos sublinhados que fariam essa pessoa adivinhar. Um quinto está bom do jeito que está.',
          veja: 'A cada toque aparece o que a síndica queria dizer. Compare com o que você tinha entendido.',
          ok: [
            'Do pedido original volta algo assim: “Olá, pessoal! Vem aí um encontro muito especial para fortalecer os laços da nossa comunidade. Em breve, mais informações. Contamos com você!” Cada trecho vago virou uma frase vazia.',
            'Do pedido consertado: “Boa noite, vizinhos. Quinta, às 19h, no salão, vamos decidir a troca do portão. Quem não puder ir pode mandar a opinião por aqui até quarta.” Dá para enviar, com uma ressalva. A frase da quarta-feira a IA acrescentou por conta própria. É uma boa ideia, e só fica se a síndica concordar.',
            'Antes de mandar um pedido importante, faça um teste: mostre o texto a alguém que não conhece o assunto e pergunte o que essa pessoa faria. Onde ela hesitar, falta uma informação.'
          ]
        },
        {
          t: 'Troque a proibição pelo motivo',
          p: [
            'O aviso da síndica agora vai ser lido em voz alta por um aplicativo, para um morador que não enxerga. Um pedido lista o que é proibido. O outro conta para que o texto serve.'
          ],
          w: 'wipe',
          d: {
            la: 'Só proibições',
            lb: 'Com o motivo',
            a: '<p><b>“Não use reticências. Não use emoji. Não escreva muito.”</b></p><p style="margin-top:12px">Reunião qui., 24/9, 19h, salão (térreo). Pauta: portão c/ motor, R$ 4.850,00. Dúvidas: ap. 12.</p>',
            b: '<p><b>“Este texto vai ser lido em voz alta por um aplicativo, para um morador que não enxerga.”</b></p><p style="margin-top:12px">A reunião vai ser na quinta-feira, vinte e quatro de setembro, às sete da noite, no salão do térreo. Vamos decidir sobre o portão com motor, que custa quatro mil, oitocentos e cinquenta reais.</p>',
            foot: 'Adaptado de um exemplo das boas práticas de prompt da Anthropic.'
          },
          faz: 'Arraste a cortina até os dois lados e leia as duas respostas em voz alta, como o aplicativo faria.',
          veja: 'Qual delas o morador entenderia só de ouvir, e o que cada pedido fez para chegar ali.',
          ok: [
            'O primeiro pedido foi obedecido à risca. Não há reticências nem emoji, o texto é curto, e o aplicativo vai dizer “cê barra motor”. Uma proibição resolve um caso. Abreviação, barra e parêntese atrapalham tanto quanto, e ninguém se lembrou de proibi-los.',
            'Com o motivo, o modelo deduz o resto. Ninguém pediu número por extenso; ele chegou lá porque sabia para que o texto servia. Quase todo pedido aceita uma emenda dessas: “porque vou ler no ônibus, pelo celular”, “porque minha avó vai imprimir e pregar na parede”.',
            'Proibir continua útil quando o limite é sério, e funciona melhor com a saída junto: “não invente preços; se faltar algum, escreva [confirmar]”.'
          ]
        },
        {
          t: 'Mostre como você quer que fique',
          p: [
            'Uma loja de roupas quer separar as mensagens que recebe. Hoje chegaram quatro: “a blusa veio com um furo e a festa é amanhã”, “adorei, a moça que me atendeu é um amor”, “vcs trocam se não servir?” e “amei a cor, pena que veio outra”.'
          ],
          w: 'stops',
          d: {
            label: 'Exemplos no pedido',
            at: 0,
            stops: [
              [
                'nenhum',
                34,
                [
                  'O cliente relata um defeito e parece estar com pressa.',
                  'Elogio! 😊 Que bom que gostou!',
                  'Trata-se de uma dúvida sobre a política de trocas.',
                  'Cliente satisfeita com a cor do produto.'
                ],
                'Quatro mensagens, quatro jeitos de responder. Ninguém consegue pôr isso numa planilha.'
              ],
              [
                '1 exemplo',
                62,
                ['reclamação | defeito', 'elogio | atendimento', 'Dúvida: troca de produto', 'elogio | cor'],
                'Com uma linha para imitar, ela pegou o jeito em três das quatro. A última saiu no formato certo e com a classificação errada.'
              ],
              [
                '3 exemplos',
                90,
                [
                  'reclamação | defeito | alta',
                  'elogio | atendimento | baixa',
                  'dúvida | troca | média',
                  'elogio | cor | baixa'
                ],
                'O formato firmou: tipo, assunto e urgência. Mas “pena que veio outra” é uma reclamação educada, e nenhum exemplo mostrou que isso existe.'
              ],
              [
                '5, um deles difícil',
                96,
                [
                  'reclamação | defeito | alta',
                  'elogio | atendimento | baixa',
                  'dúvida | troca | média',
                  'reclamação | cor trocada | média'
                ],
                'Um dos exemplos novos era “linda a embalagem, só faltou o produto dentro”. Bastou para ela ler a última mensagem direito.'
              ]
            ].map(([t, q, o, n]) => ({
              t,
              h: `<div class="stack"><div class="paper mono">${o.join('\n')}</div><div class="bar"><span>Consistência</span><i style="--v:${q};--c:${q > 80 ? 'var(--teal)' : q > 50 ? 'var(--yellow)' : 'var(--rose)'}"></i><b>${q}%</b></div><p class="note">${n} O percentual é ilustrativo e mede só o formato.</p></div>`
            }))
          },
          faz: 'Aumente aos poucos o número de exemplos que vão junto com o pedido, passando pelos quatro níveis.',
          veja: 'Leia as quatro linhas da resposta em cada nível. A última mensagem elogia e reclama ao mesmo tempo, e é a que dá trabalho.',
          ok: [
            'Essa técnica se chama {{few-shot|few-shot}}, e a Anthropic recomenda de três a cinco exemplos, variados e parecidos com o caso real. Ela funciona porque o modelo é, na origem, um continuador de padrões. Três linhas prontas mostram o que um parágrafo inteiro explicaria pior.',
            'O cuidado é que ele imita tudo, inclusive o que você não queria. Se os cinco exemplos forem reclamações, vai achar reclamação onde não há. Escolha casos diferentes entre si e ponha ao menos um que engane.',
            'Serve também para o seu jeito de escrever. “Tom leve e próximo” qualquer um pede. Colar dois e-mails seus e dizer “escreva como estes” traz um texto que a sua família reconheceria.'
          ]
        },
        {
          t: 'Este pedido já pode ir?',
          p: [
            'Seis trechos como os que as pessoas digitam todo dia. Uns já podem ir para a IA como estão. Outros vão voltar com uma resposta que serve para qualquer pessoa, e portanto não serve para quem pediu.'
          ],
          w: 'deck',
          d: {
            L: 'Refazer',
            R: 'Pode ir',
            items: [
              {
                t: '“GERAR TEXTO. TEMA: RECLAMAÇÃO. TOM: FORMAL. QTD: 1.”',
                s: 'L',
                why: 'Falar como robô não ajuda. Esses modelos aprenderam com texto de gente, e as palavras cortadas (quem, por quê, para quem) eram a informação.'
              },
              {
                t: '“Sei que depende, mas se tivesse de escolher uma só máquina de lavar para um casal sem quintal, qual seria e por quê?”',
                s: 'R',
                why: 'Sem esse começo, voltaria um “depende das suas necessidades”. Aqui a IA está autorizada a tomar partido e obrigada a dar o motivo.'
              },
              {
                t: '“Use linguagem clara, simples, acessível, direta, objetiva, didática e de fácil entendimento.”',
                s: 'L',
                why: 'São sete jeitos de dizer a mesma coisa. Ficou comprido e continuou vago. “Explique para minha mãe, que nunca usou aplicativo de banco” diz mais em metade do espaço.'
              },
              {
                t: '“Escreva o convite do batizado da minha neta, para mandar no WhatsApp. Se faltar alguma informação, me pergunte antes de escrever.”',
                s: 'R',
                why: 'Uma pessoa nova no emprego perguntaria sozinha. O modelo costuma supor e seguir em frente, a menos que você peça isto.'
              },
              {
                t: '“URGENTE!!! VOCÊ É OBRIGADO A ACERTAR!!!”',
                s: 'L',
                why: 'O pedido continua sem dizer o que é acertar. Gritar gasta a sua energia e não acrescenta informação.'
              },
              {
                t: '“Você consegue sugerir mudanças neste parágrafo?”, quando você quer receber o parágrafo já mudado',
                s: 'L',
                why: 'Quem pede sugestões recebe uma lista de sugestões. Se quer o texto pronto, o verbo é “reescreva”.'
              }
            ]
          },
          faz: 'Leia cada pedido e deslize a carta: para a esquerda se precisa ser refeito, para a direita se já pode ir. São seis, e os botões fazem o mesmo.',
          veja: 'O porquê aparece logo depois de cada decisão. Dois pedidos parecem caprichados e não dizem quase nada.',
          ok: [
            'Os dois que passaram têm algo em comum: lendo a resposta, dá para saber se foram atendidos. Ou a IA escolheu uma máquina e explicou, ou enrolou. Ou perguntou a data e o lugar, ou inventou. Já “didático e objetivo” não permite essa conferência, e por isso não orienta ninguém.',
            'Antes de enviar um pedido que importa, tente responder o que deve voltar, para quem é e como você vai saber que ficou bom. Se empacar em alguma, já sabe o que está faltando escrever.'
          ],
          deep: [
            'Ameaça e gorjeta funcionam?',
            '<p>Em maio de 2025, Sergey Brin, um dos fundadores do Google, disse num podcast que os modelos tendem a render mais quando são ameaçados. Pesquisadores da Wharton, a escola de negócios da Universidade da Pensilvânia, foram conferir. Prometeram gorjeta, fizeram ameaças, contaram que a mãe estava com câncer, e mediram os acertos em provas difíceis.</p><p>No conjunto, as diferenças foram pequenas e quase nunca significativas. Uma pergunta isolada podia melhorar ou piorar bastante, sem que desse para prever qual. A história da mãe ajudou um único modelo e não fez diferença nos outros. Já um e-mail ameaçando desligar a IA derrubou os acertos de dois deles, que se puseram a responder ao e-mail e deixaram a pergunta de lado.</p><p>A recomendação dos autores é usar instruções simples e claras. Os modelos testados eram os de 2025, então pode ser que algum novo reaja de outro modo, mas não há motivo para começar por aí.</p>'
          ]
        }
      ],
      fica: 'Antes de enviar, procure as palavras que cada pessoa entenderia de um jeito, como “capricha” e “o pessoal”, e troque por algo que dê para conferir, como “até 80 palavras, para os vizinhos”. Conte para que o texto serve, e detalhes que você nem lembraria de pedir se resolvem sozinhos. Quando a descrição ficar comprida, mostre um exemplo pronto.',
      agora:
        'Cole numa conversa um pedido que você faz com frequência e acrescente no fim: “Não responda ainda. Liste o que eu não disse e que você teria de supor.” A lista que volta é o contexto que estava faltando. Complete e mande de novo.'
    },

    {
      id: 'm2-iteracao',
      t: 'O que dizer quando a resposta vem ruim',
      tema: 'Iteração: o poder de pedir de novo e corrigir',
      ic: 'iterar',
      s: 'Do “melhora isso aí” à correção que funciona',
      abre: [
        '“Escreva um convite para o mutirão da horta.” Volta um texto de repartição.',
        '“Melhora isso aí.” Volta o mesmo texto de repartição, com adjetivos novos.',
        '“Não gostei.” “Peço desculpas! Aqui está uma versão mais envolvente.” É o texto de repartição com um emoji de plantinha.',
        'Na quarta tentativa a pessoa desiste e conclui que a ferramenta é fraca. Só que em nenhum momento ela contou do que não gostou. No cabeleireiro ninguém faz isso: a gente aponta o lado e mostra com os dedos quanto é para tirar. Com a IA também dá para apontar, e as mensagens que vêm depois da primeira costumam decidir a qualidade do texto.'
      ],
      cards: [
        {
          t: 'Conserte o convite do mutirão',
          p: [
            'Este é o primeiro rascunho. A informação está ali, enterrada na formalidade. As seis mensagens embaixo são coisas que se costuma responder depois de ler um texto assim, e duas delas não ajudam em nada.'
          ],
          w: (el, done) => {
            const LONGO = [
                'Prezados moradores, gostaríamos de informar que será realizada, no próximo sábado, no período das 9h às 12h, atividade coletiva voltada à manutenção e à revitalização da horta comunitária, com a finalidade de promover a integração entre os participantes.',
                'Estimados moradores, temos a satisfação de comunicar que ocorrerá, no próximo sábado, no período das 9h às 12h, uma enriquecedora atividade coletiva dedicada ao cuidado e à renovação da nossa querida horta, visando fortalecer os laços entre todos.',
                'Caros vizinhos e vizinhas, é com imensa alegria que convidamos vocês para uma experiência única, no próximo sábado, no período das 9h às 12h, em torno da nossa horta comunitária, onde cultivaremos muito mais do que hortaliças. 🌱'
              ],
              CURTO = [
                'Sábado, das 9h às 12h, tem <b>mutirão na horta</b>.',
                'Neste sábado, das 9h às 12h, acontece o <b>mutirão da horta</b>.',
                'Sábado, das 9h às 12h, vem aí o nosso <b>mutirão na horta</b>.'
              ];
            const st = { curto: 0, ex: 0, tom: 0, cta: 0 },
              tx = h('div.paper', { 'aria-live': 'polite' }),
              f = fb('Você acabou de ler o rascunho 1. O que responderia?');
            let n = 1,
              vg = 0;
            const b = bars([['Pronto para enviar', 38]]);
            const render = () => {
              const oi = st.tom ? 'Oi, vizinhança! ' : '';
              tx.innerHTML =
                `<p>${oi}${st.curto ? CURTO[vg % 3] : oi ? LONGO[vg % 3].replace(/^[^,]+, (.)/, (_, c) => c.toUpperCase()) : LONGO[vg % 3]}</p>` +
                (st.ex ? '<p style="margin-top:8px">No último, nove pessoas plantaram 40 mudas em uma manhã.</p>' : '') +
                (st.cta ? '<p style="margin-top:8px"><b>Responda “eu vou” até quinta.</b></p>' : '');
              const q = 38 + st.curto * 18 + st.ex * 14 + st.tom * 12 + st.cta * 18;
              b.set([['Pronto para enviar', q, q < 60 ? 'var(--yellow)' : 'var(--teal)']]);
              falta(done, 4 - st.curto - st.ex - st.tom - st.cta, 'ajuste no convite', 'ajustes no convite');
              if (q === 100) {
                f.say(`Pode mandar. Foram ${n} mensagens, contando o pedido inicial. As que ajudaram diziam o que mudar.`, 'y');
                done();
              }
            };
            const C = [
              [
                '“Melhora isso aí.”',
                () => {
                  vg++;
                  f.say(
                    'Ela trocou palavras por outras do mesmo tamanho. Sem saber o que incomodou você, mexeu em qualquer coisa.',
                    'n'
                  );
                }
              ],
              [
                '“Corte pela metade e comece pela data.”',
                () => {
                  st.curto = 1;
                  f.say('Um tamanho e uma ordem. Num relance você confere se ela obedeceu.', 'y');
                }
              ],
              [
                '“Conte como foi o último: nove pessoas, 40 mudas.”',
                () => {
                  st.ex = 1;
                  f.say('Só você sabia das 40 mudas. A IA não teria como escrever essa frase sem inventar.', 'y');
                }
              ],
              [
                '“Mais caloroso, como um vizinho falando no portão.”',
                () => {
                  st.tom = 1;
                  f.say(
                    st.curto
                      ? 'Uma cena conhecida explica o tom melhor do que “amigável”.'
                      : 'Ficou um “oi” na porta de um ofício. Com esse tamanho, o tom não aparece. Corte também.',
                    'y'
                  );
                }
              ],
              [
                '“Termine pedindo para confirmar até quinta.”',
                () => {
                  st.cta = 1;
                  f.say('Agora quem lê sabe o que fazer e até quando.', 'y');
                }
              ],
              [
                '“Não gostei.”',
                () => {
                  vg++;
                  f.say('É uma nota sem comentário. Para agradar, ela enfeita, porque enfeite é o palpite mais comum de melhora.', 'n');
                }
              ]
            ];
            el.append(
              tx,
              b,
              h('span.lab', 'Sua próxima mensagem'),
              h(
                'div.stack',
                { style: { gap: '8px' } },
                C.map(([t, fn]) =>
                  h(
                    'button.chip',
                    {
                      onclick: e => {
                        n++;
                        S.tick();
                        fn();
                        if (!/Melhora|gostei/.test(t)) e.currentTarget.classList.add('on');
                        render();
                      }
                    },
                    t
                  )
                )
              ),
              f
            );
            render();
          },
          faz: 'Toque nas mensagens, uma por vez, até a barra “Pronto para enviar” chegar a 100%.',
          veja: 'Releia o convite depois de cada toque. A mensagem que ajuda diz o que mudar, e dá para achar no texto onde foi.',
          ok: [
            'As quatro mensagens que funcionaram dizem qual parte mudar e para onde: a data vai para a frente, o texto cai pela metade, o fim ganha um prazo. A das 40 mudas faz algo a mais, porque entrega um fato que faltava. “Melhora” deixa o modelo com a mesma informação que ele já tinha, e com ela só sai outra versão da mesma resposta.',
            'Quando você não souber explicar o que incomoda, peça para escolher: “me dê três versões bem diferentes deste convite”. Comparar é mais fácil que descrever. Depois basta dizer “a segunda, com o final da primeira”.'
          ],
          deep: [
            'Quando abrir outra conversa',
            '<p>Às vezes você corrige a mesma coisa duas vezes e ela volta errada. Dá vontade de explicar de novo, com mais força. A Anthropic, que faz o Claude, sugere parar aí. Uma terceira correção entra numa conversa que já tem duas tentativas fracassadas, e o modelo relê todas elas a cada resposta.</p><p>Funciona melhor abrir uma conversa nova com um pedido único, que já traga o que você aprendeu. No caso do convite: “Convite de WhatsApp para o mutirão da horta, sábado, das 9h às 12h. Três frases, começando pela data, no tom de um vizinho falando no portão. No último, nove pessoas plantaram 40 mudas. Termine pedindo para confirmar até quinta.”</p><p>Você dificilmente teria escrito isso na primeira mensagem. Foi preciso ver os rascunhos ruins para descobrir o que queria.</p>'
          ]
        },
        {
          t: 'Peça que ela confira pela sua lista',
          p: [
            'Em vez de apontar você mesmo cada defeito, dá para pedir que a IA escreva, avalie o próprio texto por uma lista de critérios e reescreva até passar. A lista precisa ser sua. Se você só pedir “avalie se ficou bom”, ela responde que ficou.',
            'O texto é o anúncio de uma geladeira usada. Você já contou que ela é branca, gela bem, tem quatro anos de uso e 60 cm de largura, custa R$ 650 e está no segundo andar.'
          ],
          w: (el, done) => {
            const CR = ['Diz a largura e o preço', 'Tem menos de 20 palavras', 'Não tem elogio vazio'],
              on = [true, true, false];
            const D = [
              [
                'Linda geladeira, super conservada, perfeita para deixar a sua cozinha ainda mais bonita e funcional. Imperdível!',
                [0, 1, 0]
              ],
              [
                'Linda geladeira branca, 4 anos de uso, 60 cm de largura, super conservada. Uma oportunidade imperdível por R$ 650.',
                [1, 1, 0]
              ],
              ['Geladeira branca, 4 anos de uso, 60 cm de largura. Gela bem. R$ 650, retirada no 2º andar.', [1, 1, 1]]
            ];
            let k = -1;
            const log = h('div.stack'),
              btn = h('button.btn.sm', { onclick: () => run() }, 'Rodar o ciclo');
            const need = () => CR.map((_, i) => i).filter(i => on[i]);
            const tg = h(
              'div.stack',
              { style: { gap: '8px' } },
              CR.map((c, i) =>
                sw(c, null, on[i], v => {
                  on[i] = v;
                  log.replaceChildren();
                  k = -1;
                  btn.textContent = 'Rodar o ciclo';
                  btn.disabled = false;
                })
              )
            );
            const run = () => {
              if (!need().length) {
                toast('Escolha ao menos um critério.');
                return;
              }
              k++;
              const [t, r] = D[k],
                ok = need().every(i => r[i]);
              log.append(
                h(
                  'div.box',
                  h('b', 'Rodada ' + (k + 1)),
                  h('p', { style: { margin: '6px 0' } }, t),
                  h('p.note', {
                    html: need()
                      .map(
                        i =>
                          `<span style="color:${r[i] ? 'var(--teal-l)' : 'var(--rose)'};font-weight:700">${r[i] ? '✓' : '✗'} ${CR[i]}</span>`
                      )
                      .join('<br>')
                  })
                )
              );
              S.tick();
              if (ok || k === 2) {
                btn.disabled = true;
                btn.textContent = ok ? 'Aprovado' : 'Fim';
                ok && S.ok();
                done();
              } else btn.textContent = 'Corrigir e rodar de novo';
              log.lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            };
            el.append(h('span.lab', 'O que o avaliador vai cobrar'), tg, h('div.row', btn), log);
            falta(done, 'Falta rodar até a aprovação');
          },
          faz: 'Toque em “Rodar o ciclo” até o anúncio ser aprovado. Quer ir além? Ligue “Não tem elogio vazio” e rode de novo.',
          veja: 'O que não está na lista passa sem ninguém notar. Compare o anúncio aprovado nas duas vezes.',
          ok: [
            'Rode de novo deixando ligado só o limite de palavras. O primeiro anúncio passa, e é o pior dos três: “perfeita para deixar a sua cozinha ainda mais bonita”, sem uma medida sequer. O avaliador cobra o que está na lista e mais nada. Quando o resultado sai ruim e aprovado, falta um critério.',
            'No chat, peça assim: “Avalie seu texto por estes três critérios, diga qual falhou e reescreva.” Só tenha o cuidado de cobrar dados que você forneceu. Se a lista exige um número e você não deu nenhum, o jeito mais fácil de passar na prova é inventar.'
          ],
          deep: [
            'Etapas e um avaliador de fora',
            '<p>Existe outro arranjo, o encadeamento: partir o trabalho em etapas, com a saída de uma alimentando a seguinte. Num discurso de formatura, você pediria primeiro o roteiro, conferiria o roteiro, e só então pediria o texto. Quando algo sai torto, você sabe em que etapa entortou.</p><p>Sobre a IA avaliar a si mesma, há um problema já medido. Um estudo apresentado em 2024 na conferência NeurIPS mostrou que modelos dão nota maior aos próprios textos que aos de outros autores, mesmo quando leitores humanos consideram os dois equivalentes. Para uma crítica mais dura, cole o texto em outra ferramenta, sem dizer de onde veio, e peça os três pontos mais fracos.</p>'
          ]
        },
        {
          t: 'Separe a ordem do material',
          p: [
            'Às vezes a resposta vem ruim porque o modelo confundiu a ordem com o texto que era para trabalhar. Num exemplo do curso de prompts da Anthropic, a pessoa cumprimenta o Claude, cola um e-mail do chefe e, na mesma linha, pede uma versão mais educada. O e-mail volta educadíssimo, começando por “Caro Claude”: o cumprimento foi tratado como parte do texto.',
            'Para evitar a confusão, escreva TEXTO DO CLIENTE: e cole embaixo. Depois escreva TAREFA: e diga o que quer. Aqui está o pedido de uma loja de cerâmica, em cinco trechos soltos. As caixas já estão na ordem em que ele rende mais.'
          ],
          w: 'sort',
          d: {
            zones: [
              { id: 'c', t: 'SITUAÇÃO:', s: 'Quem pede e para quem é' },
              { id: 'd', t: 'TEXTO DO CLIENTE:', s: 'O que você colou' },
              { id: 'e', t: 'EXEMPLO:', s: 'Como cada linha deve ficar' },
              { id: 'i', t: 'TAREFA:', s: 'O que fazer' }
            ],
            items: [
              {
                t: 'Resuma cada avaliação em uma linha.',
                z: 'i',
                why: 'Tem verbo e tarefa para cumprir. É uma ordem.',
                no: 'Procure o verbo. “Resuma” manda fazer alguma coisa.'
              },
              {
                t: '“Chegou rápido, mas veio amassado.”',
                z: 'd',
                why: 'São palavras de um cliente. Solta no meio do pedido, a frase passaria por uma reclamação sua.',
                no: 'Ninguém da loja escreveu isso. É o texto que vai ser resumido.'
              },
              {
                t: 'Somos uma loja de cerâmica e o resumo vai para quem embala.',
                z: 'c',
                why: 'Conta para que o resumo serve. Sabendo disso, a IA destaca o amassado e deixa a cor do vaso em segundo plano.',
                no: 'Esta frase não manda fazer nada nem é para resumir. Ela explica a situação.'
              },
              {
                t: 'positivo: prazo / negativo: embalagem',
                z: 'e',
                why: 'É uma linha pronta, para as outras saírem iguais.',
                no: 'Nenhum cliente fala assim. É a amostra de como a resposta deve sair.'
              },
              {
                t: 'Se não houver ponto negativo, escreva “nenhum”.',
                z: 'i',
                why: 'Também é ordem: diz o que fazer quando a regra geral não cabe.',
                no: 'Começa descrevendo um caso e termina mandando escrever alguma coisa.'
              }
            ]
          },
          faz: 'Leve cada um dos cinco trechos à caixa com o rótulo certo.',
          veja: 'No fim, leia as caixas de cima para baixo. É o pedido inteiro, com cada parte no seu lugar.',
          ok: [
            'A situação abre, o texto colado e o exemplo ficam no meio, e a tarefa fecha, logo antes da resposta. Com cinco linhas a ordem pesa pouco. Com quarenta páginas coladas, é a tarefa no fim que faz diferença.',
            'Os rótulos ajudam mais quando o texto colado traz ordens dentro, como um e-mail que diz “responda até amanhã”. Sem eles, o modelo precisa adivinhar se isso é com ele. Um pedido de duas linhas dispensa tudo isso.',
            'No computador há uma opção mais precisa: etiquetas que abrem e fecham, como &lt;texto&gt; e &lt;/texto&gt;, que mostram também onde o material acaba. Esse jeito de marcar se chama {{XML|xml}}.'
          ]
        }
      ],
      fica: 'A primeira resposta é um rascunho feito com o que você contou até ali. Para a próxima sair melhor, diga qual parte mudar, em que direção, e entregue algum fato que faltava. Se a mesma coisa voltar errada duas vezes, abra outra conversa e leve junto o que você descobriu.',
      agora:
        'Ache no histórico uma resposta morna, escolha a pior frase, copie e escreva na mesma conversa: “Esta frase está vaga. O que eu queria dizer é…” Complete do seu jeito, mesmo mal escrito. Veja se a frase nova ficou mais parecida com você do que com um folheto.'
    },

    {
      id: 'm2-ferramentas',
      t: 'As principais ferramentas e para que servem',
      tema: 'Quais as principais ferramentas de IA que existem?',
      ic: 'caixa',
      s: 'Um mapa pelo que entra e pelo que sai',
      abre: [
        'O Sora não chegou a fazer sete meses. O aplicativo de vídeos da OpenAI passou de um milhão de downloads em menos de cinco dias, segundo o anúncio de outubro de 2025, mais depressa que o próprio ChatGPT. Em 26 de abril de 2026 foi desligado.',
        'Quem tinha decorado o nome precisou recomeçar. Quem tinha entendido que aquilo era um programa em que entra uma descrição e sai um vídeo procurou outro que fizesse a mesma troca e continuou trabalhando.',
        'É provável que algum nome desta lição também tenha mudado quando você chegar a ela. Por isso o mapa começa pela troca que cada ferramenta faz, e as marcas entram depois.'
      ],
      cards: [
        {
          t: 'O que entra e o que sai',
          p: [
            'Um aplicativo promete “transformar as suas aulas”. Você olha de perto e ele recebe um PDF e devolve um texto. Dito assim ele perde o brilho, mas agora você sabe para que serve e com quem compará-lo.'
          ],
          w: 'mix',
          d: {
            need: 5,
            axes: [
              { t: 'Tenho', o: ['Uma ideia em texto', 'Documentos', 'Uma gravação', 'Uma foto'] },
              { t: 'Quero', o: ['Texto', 'Imagem', 'Áudio', 'Vídeo'] }
            ],
            out: (a, b) => {
              const M = [
                [
                  [
                    'Assistente geral',
                    'ChatGPT, Claude, Gemini',
                    '“Vou pedir aumento na sexta. Me ajude a montar três argumentos com o que fiz este ano.”'
                  ],
                  [
                    'Gerador de imagem',
                    'Imagem no Gemini e no ChatGPT, Adobe Firefly',
                    '“Cartaz para uma feira de troca de mudas, com folhas desenhadas e espaço para a data.”'
                  ],
                  [
                    'Voz sintética',
                    'Recursos de voz dos assistentes e apps de narração',
                    'O recado de horário de funcionamento que toca no telefone de uma clínica.'
                  ],
                  [
                    'Gerador de vídeo',
                    'Google (Veo e Gemini Omni), Runway',
                    '“A câmera desce devagar até uma xícara fumegando na janela.”'
                  ]
                ],
                [
                  [
                    'Caderno com fontes',
                    'Gemini Notebook, Projetos do Claude',
                    '“Segundo a minha apólice, tela de celular quebrada está coberta?”'
                  ],
                  [
                    'Assistente que faz infográfico',
                    'Peça o resumo visual ao assistente geral',
                    'Quatro páginas de orientação de alta do hospital em um quadro de horários de remédio.'
                  ],
                  [
                    'Resumo em áudio',
                    'Gemini Notebook: conversa em estilo podcast',
                    'A apostila do concurso, para ouvir no ônibus.'
                  ],
                  [
                    'Resumo em vídeo',
                    'Gemini Notebook: vídeo narrado a partir das fontes',
                    'O manual da máquina nova, explicado para a equipe da cozinha.'
                  ]
                ],
                [
                  [
                    'Transcrição',
                    'Whisper e recursos de gravação dos assistentes',
                    'O áudio de oito minutos da sua tia, em um parágrafo.'
                  ],
                  [
                    'Transcrever, depois ilustrar',
                    'Duas etapas: texto primeiro, imagem depois',
                    'O caso que seu avô contou no almoço, transcrito e depois desenhado.'
                  ],
                  [
                    'Limpeza e tradução de voz',
                    'Editores de áudio com IA',
                    'A entrevista gravada na calçada, sem o ônibus passando.'
                  ],
                  [
                    'Legenda automática',
                    'Editores de vídeo com transcrição',
                    'A aula gravada no celular, com legenda para quem não ouve.'
                  ]
                ],
                [
                  [
                    'Visão',
                    'Assistentes gerais leem fotos, gráficos e manuscritos',
                    'O cardápio em alemão, fotografado e traduzido na mesa.'
                  ],
                  [
                    'Edição de imagem',
                    'Gemini, ChatGPT, Firefly e Photoshop',
                    'A foto da casa que vai para o anúncio, sem o varal no fundo.'
                  ],
                  [
                    'Audiodescrição',
                    'Assistente descreve, voz sintética narra',
                    'O álbum de família descrito em voz alta para quem perdeu a visão.'
                  ],
                  [
                    'Imagem para vídeo',
                    'A foto vira o primeiro quadro em geradores como o Runway',
                    'A capa do seu livro de receitas, com o vapor subindo da panela.'
                  ]
                ]
              ][a][b];
              return `<div class="paper"><b style="font-size:1.12rem">${M[0]}</b><br>${M[1]}<p style="margin-top:10px;padding-top:10px;border-top:1px solid #C9D7EE">${M[2]}</p></div>`;
            }
          },
          faz: 'Escolha o que você tem na mão e o que gostaria de receber. Experimente cinco combinações.',
          veja: 'O quadro mostra que tipo de ferramenta faz esse caminho, com um exemplo. Em alguns casos uma só não basta, e aparecem duas.',
          ok: [
            'Quando aparecer uma ferramenta nova prometendo mudar a sua vida, pergunte o que entra e o que sai antes de criar a conta. Na maior parte das vezes ela cai num quadrado em que você já tem algo que resolve, e só compensa trocar se ela resolver visivelmente melhor.',
            'Os caminhos de duas etapas parecem uma limitação e têm uma vantagem. Transcrever o áudio do avô e só depois pedir o desenho dá um pouco mais de trabalho, mas entre uma coisa e outra você lê o texto e descobre que a máquina entendeu “Tião” como “tigrão”.'
          ]
        },
        {
          t: 'Oito nomes que você vai ouvir',
          p: [
            'Quando alguém recomenda uma ferramenta, ajuda saber quem faz e o que ela tem de próprio. É o que está dentro de cada carta.'
          ],
          w: 'flip',
          d: {
            need: 5,
            items: [
              {
                t: 'ChatGPT',
                i: 'escrever',
                b: '<p>Assistente da OpenAI. Conversa por texto e voz, lê imagens, analisa planilhas, cria imagens e busca na web.</p><p>Faz um pouco de tudo no mesmo lugar.</p>'
              },
              {
                t: 'Meta AI',
                i: 'coracao',
                b: '<p>Assistente da Meta, dona do WhatsApp, e fica dentro do próprio aplicativo. Você abre a conversa com ele ou o chama num grupo com @Meta AI. Tira dúvidas e cria imagens.</p><p>Ele lê o que você manda para ele, e a Meta pode usar isso para treinar os modelos. As conversas com a família continuam criptografadas.</p>'
              },
              {
                t: 'Copilot',
                i: 'caixa',
                b: '<p>Assistente da Microsoft. O gratuito conversa no site e no aplicativo. Dentro do Word, do Excel e do Outlook, o Copilot vem com a assinatura do Microsoft 365.</p><p>Interessa a quem passa o dia em arquivos do Office.</p>'
              },
              {
                t: 'Claude',
                i: 'estrela',
                b: '<p>Assistente da Anthropic. Forte em escrita natural, instruções complexas, documentos longos e código.</p><p>Lembre dele quando o trabalho for ler muito e escrever com cuidado.</p>'
              },
              {
                t: 'Gemini',
                i: 'globo',
                b: '<p>Assistente do Google. Conecta-se a Gmail, Documentos, Planilhas e Drive e trabalha com texto, imagem, áudio e vídeo.</p><p>Rende mais para quem já guarda a vida inteira no Google.</p>'
              },
              {
                t: 'Gemini Notebook',
                i: 'livro',
                b: '<p>O antigo NotebookLM, também do Google, renomeado em julho de 2026. Você envia as fontes, ele responde com base nelas e mostra de onde tirou.</p><p>Serve pouco para ter ideias do zero: sem fonte, fica quase sem assunto.</p>'
              },
              {
                t: 'Perplexity',
                i: 'lupa',
                b: '<p>Buscador com IA. Pesquisa na web e entrega uma resposta curta, com links numerados para conferir.</p><p>Os números só valem para quem clica. A última lição desta unidade mostra por quê.</p>'
              },
              {
                t: 'Adobe Firefly',
                i: 'pincel',
                b: '<p>Gera e edita imagens, ligado ao Photoshop. A Adobe diz treinar com conteúdo licenciado do Adobe Stock e de domínio público.</p><p>Essa origem interessa a quem vai pôr a imagem num produto à venda.</p>'
              }
            ]
          },
          faz: 'Abra pelo menos cinco das oito cartas. Antes de cada uma, tente dizer o que entra e o que sai daquela ferramenta.',
          veja: 'Quem faz e o que ela tem de próprio. É o que ajuda a decidir quando alguém recomenda um nome.',
          ok: [
            'Cinco dessas cartas são assistentes gerais e fazem quase o mesmo serviço. As outras três têm especialidade. Para responder “o que o meu contrato diz sobre multa?”, o Gemini Notebook ganha do ChatGPT, porque foi feito para ficar com o documento aberto e mostrar o trecho. Para ensaiar a conversa em que você vai pedir desconto nessa multa, ele perde.'
          ]
        },
        {
          t: 'De qual família você precisa',
          p: [
            'No uso diário, os quadrados do mapa se juntam em três famílias. O assistente geral conversa e escreve. A pesquisa com fontes procura e mostra de onde tirou. O estúdio de mídia mexe em imagem, vídeo e som.'
          ],
          w: 'sort',
          d: {
            zones: [
              { id: 'a', t: 'Assistente geral', s: 'Escrever, pensar, analisar' },
              { id: 'f', t: 'Pesquisa com fontes', s: 'Encontrar e comprovar' },
              { id: 'm', t: 'Estúdio de mídia', s: 'Imagem, vídeo e áudio' }
            ],
            items: [
              {
                t: 'Preparar uma conversa difícil com o chefe',
                z: 'a',
                why: 'É ensaio: “e se ele disser não?”. O assistente pode até fazer o papel do chefe.',
                no: 'Não há fato para procurar nem imagem para editar. O que falta é alguém com quem ensaiar.'
              },
              {
                t: 'Saber o que mudou numa lei este mês',
                z: 'f',
                why: 'A mudança pode ser mais nova que o treino do modelo, e você vai querer abrir o link.',
                no: 'Um assistente sem busca responde com o que aprendeu no treino. Pode ser a lei antiga, e ele não avisa.'
              },
              {
                t: 'Clarear a foto escura do bolo para o anúncio',
                z: 'm',
                why: 'Entra foto, sai foto. A unidade 3 trata de como pedir isso.',
                no: 'A resposta que você quer é uma foto, e só uma das famílias devolve foto editada.'
              },
              {
                t: 'Tirar dúvidas de 6 PDFs da disciplina',
                z: 'f',
                why: 'Um caderno que responde só com base nas suas fontes inventa menos e mostra a página.',
                no: 'O assistente geral até tenta, mas mistura a apostila com o que já tinha lido por aí. Na prova cai a apostila.'
              },
              {
                t: 'Transformar anotações em plano de aula',
                z: 'a',
                why: 'O conteúdo é seu. Falta reorganizar e escrever, e nisso o assistente geral é bom.',
                no: 'Os fatos já estão nas anotações. Procurar mais fontes só atrasaria.'
              },
              {
                t: 'Animar a ilustração de um convite',
                z: 'm',
                why: 'Entra imagem, sai vídeo.',
                no: 'Pense no que sai: alguma coisa que se mexe na tela.'
              }
            ]
          },
          faz: 'Leve cada uma das seis situações à família que resolve com menos remendo.',
          veja: 'O que decide é o que você quer receber no final: uma conversa, uma resposta com fonte ou um arquivo de mídia.',
          ok: [
            'Boa parte das decepções com IA vem de bater na porta errada. A pessoa pergunta o placar do jogo de ontem a um assistente que não está pesquisando na web, recebe um placar inventado e conclui que a IA mente. Ou pede nomes criativos para a loja a um caderno que só fala do que está nos PDFs, e conclui que ela não tem imaginação.',
            'As paredes entre as famílias são finas. Os assistentes gerais hoje buscam na web e criam imagens, e os buscadores também conversam. A família diz por onde começar. Se o resultado exigir conserto demais, troque de família antes de reescrever o pedido pela quinta vez.'
          ]
        }
      ],
      fica: 'ChatGPT, Gemini, Claude, Meta AI e Copilot conversam e escrevem. O Gemini Notebook responde com base nos seus documentos, o Perplexity busca na web e dá os links, o Firefly mexe em imagem. Se um desses nomes sumir, procure outro que receba e devolva a mesma coisa.',
      agora:
        'Escreva três tarefas que se repetem na sua semana, dizendo o que entra e o que sai em cada uma. Por exemplo: entra a foto da nota fiscal, sai uma linha na planilha. Depois veja se você usa a mesma ferramenta nas três por escolha ou por costume.'
    },

    {
      id: 'm2-diferenca',
      t: 'A mesma tarefa em quatro ferramentas',
      tema: 'Qual a diferença prática entre elas?',
      ic: 'balanca',
      s: 'Por que duas pessoas discordam sobre a melhor e as duas têm razão',
      abre: [
        'Renata diz que o Gemini é disparado o melhor. Otávio, que senta ao lado, garante que ele não chega aos pés do Claude. Já mostraram as respostas um ao outro, e cada um voltou para a mesa achando que tinha ganhado a discussão.',
        'Renata vive no Gmail. Pergunta o que ficou combinado com o fornecedor e a resposta vem na hora, porque o e-mail já estava ali. Otávio revisa contratos de sessenta páginas e briga por vírgula. Cada um tem razão sobre o próprio trabalho e nenhuma sobre o do outro.',
        'Quando a pergunta é simples, as respostas dessas ferramentas se parecem bastante. A diferença aparece no que você precisa fazer antes de perguntar e depois de receber.'
      ],
      cards: [
        {
          t: 'Uma reunião, quatro caminhos',
          p: [
            'Você tem uma reunião amanhã cedo. O que precisa saber está espalhado em e-mails, num relatório de 60 páginas e em notícias do setor. As respostas são exemplos inventados.'
          ],
          w: 'mix',
          d: {
            need: 4,
            conta: 'ferramenta',
            contas: 'ferramentas',
            axes: [
              {
                t: 'Ferramenta',
                o: ['Gemini, no Gmail', 'Claude, com um Projeto', 'ChatGPT', 'Perplexity']
              }
            ],
            out: a => {
              const D = [
                [
                  'Gemini no Google Workspace',
                  [
                    'Você pergunta dentro do próprio Gmail',
                    'Ele encontra os e-mails da reunião',
                    'O resumo já nasce no Documentos'
                  ],
                  1,
                  'O material já estava ali. Nada precisou sair do lugar.',
                  'Se os seus arquivos moram em outro serviço, a vantagem some.',
                  '“Na terça, Paula pediu para tirar o orçamento da pauta. Ninguém respondeu.”'
                ],
                [
                  'Claude, com um Projeto',
                  [
                    'Você envia o relatório e as instruções',
                    'Ele cruza as 60 páginas e segue o seu modelo de pauta',
                    'Devolve a pauta com as perguntas difíceis'
                  ],
                  2,
                  'Leitura longa, instrução detalhada e texto que pede pouca revisão.',
                  'Você precisa enviar os arquivos ou ligar um {{conector}}.',
                  '“A página 12 fala em reajuste de 4%, e a tabela da página 41 usa 6%. Pergunte qual dos dois vale.”'
                ],
                [
                  'ChatGPT',
                  [
                    'Você cola os trechos ou envia os arquivos',
                    'Ensaia a reunião conversando por voz',
                    'Pede um gráfico e uma imagem para o slide'
                  ],
                  3,
                  'Voz, imagem, planilha e busca no mesmo lugar.',
                  'Com tanta opção, é fácil passar a noite no slide e esquecer o relatório.',
                  '“Vou fazer o papel da diretora. Por que o prazo dobrou desde março?”'
                ],
                [
                  'Perplexity',
                  ['Você pergunta sobre o setor', 'Recebe a resposta com links numerados', 'Abre as fontes que importam'],
                  2,
                  'Cada afirmação vem com um endereço para conferir.',
                  'Não conhece os seus e-mails nem o relatório.',
                  '“O preço do aço subiu pelo terceiro mês seguido [1], e duas concorrentes já repassaram a alta [2].”'
                ]
              ][a];
              return `<div class="stack"><div class="paper"><b>${D[0]}</b><ol style="padding-left:20px;margin:8px 0 0;list-style:decimal">${D[1].map(x => `<li>${x}</li>`).join('')}</ol><p style="margin-top:10px;padding-top:10px;border-top:1px solid #C9D7EE">${D[5]}</p></div><div class="two"><div class="box"><b style="color:var(--teal-l)">Ganha</b><br>${D[3]}</div><div class="box"><b style="color:var(--yellow)">Cuidado</b><br>${rich(D[4])}</div></div><p class="note">Cópias e colagens manuais: ${D[2] === 1 ? 'quase nenhuma' : D[2] === 2 ? 'algumas' : 'várias'}</p></div>`;
            }
          },
          faz: 'Passe pelas quatro ferramentas, uma por vez.',
          veja: 'O trecho da resposta que volta e quantas vezes foi preciso copiar e colar para chegar nele.',
          ok: [
            'Nenhuma das quatro deu conta de tudo. O Gemini achou o pedido da Paula que ninguém respondeu, o Claude pegou a contradição entre as páginas 12 e 41, o Perplexity trouxe o preço do aço, e com o ChatGPT houve ensaio em voz alta. Quem chegar bem preparado amanhã talvez tenha aberto duas.',
            'As respostas você compara lendo. O <b>atrito</b>, que é a soma de copiar, colar, explicar de novo e conferir, só aparece quando a tarefa é sua. Conte-o também.'
          ]
        },
        {
          t: 'Quanto cada coisa pesa para você',
          p: [
            'Nenhum ranking da internet sabe onde ficam os seus arquivos nem quantas páginas você lê por semana. Aqui você conta, e a ordem se ajusta.'
          ],
          w: (el, done) => {
            const K = [
                'Meus arquivos já estão na nuvem',
                'Leio e escrevo textos longos',
                'Uso voz e imagem',
                'Preciso provar de onde veio'
              ],
              N = ['Integrado (Gemini, Copilot)', 'Texto longo (Claude)', 'Multiuso (ChatGPT)', 'Com fontes (Perplexity)'],
              M = [
                [95, 45, 35, 30],
                [55, 96, 55, 40],
                [45, 40, 96, 20],
                [45, 60, 45, 97]
              ],
              w = [60, 60, 40, 40],
              b = h('div'),
              seen = new Set();
            const up = () => {
              const s = N.map((_, j) => {
                let a = 0,
                  t = 0;
                w.forEach((x, i) => {
                  a += x * M[i][j];
                  t += x;
                });
                return t ? a / t : 0;
              });
              const o = s.map((v, i) => [N[i], v]).sort((x, y) => y[1] - x[1]);
              b.replaceChildren(bars(o.map(([n, v], i) => [n, v, i ? 'var(--sky)' : 'var(--teal)', String(Math.round(v))])));
              $$('.bar', b).forEach(x => (x.style.gridTemplateColumns = 'minmax(0,1.2fr) minmax(0,1fr) 36px'));
              seen.add(o[0][0]);
              falta(done, 3 - seen.size, 'tipo no primeiro lugar', 'tipos no primeiro lugar');
              if (seen.size >= 3) done();
            };
            K.forEach((k, i) =>
              el.append(
                range(k, {
                  value: w[i],
                  fmt: v => (v < 20 ? 'nada' : v < 50 ? 'pouco' : v < 80 ? 'bastante' : 'muito'),
                  on: v => {
                    w[i] = v;
                    up();
                  }
                })
              )
            );
            el.append(h('div.sep'), b, h('p.note', 'Números ilustrativos.'));
            up();
          },
          faz: 'Mova os quatro controles conforme a sua rotina. Depois exagere em um por vez, até três tipos diferentes passarem pelo primeiro lugar.',
          veja: 'A ordem muda com o seu uso. A mesma ferramenta pode ser a primeira para você e a última para outra pessoa.',
          ok: [
            'Os quatro candidatos continuaram iguais e a ordem virou várias vezes, porque mudou o que você disse que importava. É o que falta nas listas de “melhor IA do ano”: quem fez a lista escolheu os pesos por você e raramente conta quais foram.',
            'O quadro serve para reduzir a lista. Fique com os dois primeiros da sua rotina e teste esses.'
          ]
        },
        {
          t: 'Escolha sem ver a marca',
          p: [
            'O pedido era “avise à cliente que a encomenda vai atrasar dois dias”. Três ferramentas responderam, e os nomes foram retirados para que você julgue só o texto.'
          ],
          w: (el, done) => {
            falta(done, 3, 'resposta');
            const R = [
              [
                'Olá, Marina. Sua encomenda chega na sexta, dois dias depois do combinado. O atraso foi nosso, na separação. Se a nova data atrapalhar, cancelo sem custo. O que prefere?',
                '<span><b>Direta.</b> Dá a data, assume a culpa e oferece uma saída. Só confira se você pode mesmo cancelar sem custo: isso a IA prometeu por conta própria.</span>'
              ],
              [
                'Prezada cliente, informamos que, devido a questões logísticas alheias à nossa vontade, seu pedido sofrerá um pequeno atraso. Agradecemos a compreensão.',
                '<span><b>De repartição.</b> É educada, e a Marina vai ter de ligar para perguntar quando chega.</span>'
              ],
              [
                'Oi, Marina!! 😊 Ótimas notícias: seu pedido está quase aí! Só mais dois diazinhos e ele chega, prometo! 💙',
                '<span><b>Animada.</b> Simpática até a pessoa perceber que a ótima notícia é um atraso.</span>'
              ]
            ];
            const f = fb('O comentário de cada resposta aparece aqui.'),
              seen = new Set();
            el.append(
              h(
                'div.stack',
                R.map(([t, w], i) =>
                  h(
                    'button.fl',
                    {
                      onclick: e => {
                        seen.add(i);
                        e.currentTarget.classList.add('on');
                        f.say(w, 'y');
                        S.tick();
                        falta(done, 3 - seen.size, 'resposta');
                        if (seen.size === 3) done();
                      }
                    },
                    h('header', 'Resposta ' + 'ABC'[i]),
                    t
                  )
                )
              ),
              f
            );
          },
          faz: 'Leia as três respostas e escolha, em silêncio, qual você enviaria. Só depois toque em cada uma, até abrir as três.',
          veja: 'O comentário diz o que cada resposta faz bem e onde escorrega. Confira se a sua escolhida tem um problema que passou batido.',
          ok: [
            'Saber a marca muda o gosto. Num experimento publicado em 2004, voluntários que provavam Coca e Pepsi sem rótulo se dividiam meio a meio. Outro grupo recebeu dois copos, um com o nome Coca-Cola e outro sem nome nenhum, e preferiu o copo com nome. Os dois tinham Coca-Cola.',
            'Com IA, um teste parecido leva dez minutos. Mande um pedido real a três ferramentas, cole as respostas num documento sem os nomes e só escolha no dia seguinte, quando já tiver esquecido qual é qual.'
          ],
          deep: [
            'O teste cego do site Arena',
            '<p>O site Arena, que nasceu em 2023 como Chatbot Arena, faz isso em público. Você digita um pedido, recebe duas respostas sem nome, vota na melhor e só então descobre quais eram os modelos. Dos votos sai um ranking que as próprias empresas acompanham de perto.</p><p>Ele mede preferência, e preferência tem um defeito conhecido. Em 2024, os criadores do site analisaram os votos e viram que o estilo pesa bastante, a começar pelo tamanho: respostas mais longas levam vantagem. Quando descontaram esse efeito, a ordem dos modelos mudou.</p><p>Tenha isso em mente no seu teste. A resposta comprida e cheia de negrito parece mais completa à primeira vista. Conte quantas linhas dela você usaria.</p>'
          ]
        }
      ],
      fica: 'Para escolher entre duas ferramentas, use uma tarefa sua. Mande o mesmo pedido às duas, esconda os nomes, decida no dia seguinte e some o trabalho que cada uma deu. Quando a tarefa mudar, repita: quem ganhou no recado pode perder no relatório.',
      agora:
        'Escolha uma tarefa pequena que você precisa fazer hoje. Mande o mesmo pedido a duas ferramentas gratuitas. Em cada resposta, conte quantas frases você usaria sem mexer e quantas vezes precisou copiar, colar ou explicar de novo. Fique com a que deu menos trabalho, mesmo que a outra impressione mais.'
    },

    {
      id: 'm2-sobressai',
      t: 'Onde a IA vai bem e onde tropeça',
      tema: 'Onde cada uma se sobressai?',
      ic: 'pico',
      s: 'Por que ela acerta o difícil e erra o fácil',
      abre: [
        'Mostre um relógio de ponteiros a uma IA e pergunte as horas. Num teste citado pelo relatório anual sobre IA da Universidade Stanford, o melhor modelo acertou cerca de metade das vezes, e as pessoas, nove em cada dez. O mesmo relatório registra que, em 2025, um modelo do Google chegou à pontuação de medalha de ouro na Olimpíada Internacional de Matemática.',
        'Com gente a coisa não funciona assim. Se o seu sobrinho resolve integrais, você supõe que ele sabe ver as horas, e supõe bem, porque uma habilidade foi construída em cima da outra.',
        'É fácil levar essa suposição para a IA sem perceber: se ela escreveu um parecer impecável, a soma no fim da página deve estar certa.'
      ],
      cards: [
        {
          t: 'A fronteira passa onde não parece',
          p: [
            'Pesquisadores que acompanharam consultores usando IA chamaram de <b>fronteira irregular</b> a linha entre o que ela faz bem e o que faz mal. Duas tarefas que parecem ter a mesma dificuldade podem cair em lados opostos.',
            'Aqui estão sete tarefas, da mais fácil à mais difícil para uma pessoa. Se a IA seguisse a mesma ordem, iria bem nas primeiras e tropeçaria nas últimas.'
          ],
          w: (el, done) => {
            const P = [
              ['Contar as cadeiras de um salão numa foto', 0, 'Uma criança conta apontando com o dedo. O modelo costuma dar um número próximo.'],
              ['Mudar o tom de um texto', 1, 'O conteúdo já existe, e ela só troca a maneira de dizer.'],
              ['Criar 30 nomes para uma loja', 1, 'Vinte e oito serão ruins, mas você só precisa de um.'],
              ['Resumir 20 páginas', 1, 'O texto está todo ali, e condensar é uma das coisas que ela faz melhor.'],
              ['Prever vendas com dados incompletos', 0, 'Vem um número redondo e convincente, e o que faltava nos dados continua faltando.'],
              ['Decidir uma demissão', 0, 'Ela não conhece a pessoa e não vai responder pela decisão.'],
              ['Traduzir um manual técnico', 1, 'Um tradutor levaria dias. Com uma lista dos termos da sua área, a dela melhora ainda mais.']
            ];
            const viu = new Set(),
              l = h('div.fronteira', { role: 'group', 'aria-label': 'Sete tarefas, da mais fácil para a mais difícil' });
            const conta = () => falta(done, 7 - viu.size, 'tarefa');
            P.forEach(([t, bom, why], i) => {
              const s = h('span.lado', 'Toque para ver'),
                w = h('span.m', { 'aria-live': 'polite' }),
                b = h('button', { onclick: () => abre() }, h('b', t), s, w);
              const abre = () => {
                if (viu.has(i)) return;
                viu.add(i);
                b.classList.add(bom ? 'bom' : 'ruim');
                s.textContent = bom ? 'A IA vai bem' : 'A IA tropeça';
                w.textContent = why;
                S.tick();
                conta();
                if (viu.size === 7) done();
              };
              l.append(b);
            });
            el.append(
              h('span.lab', 'Mais fácil para uma pessoa'),
              l,
              h('span.lab', 'Mais difícil para uma pessoa'),
              h('p.note', 'A ordem de dificuldade é estimativa nossa, para efeito do exercício.')
            );
            conta();
          },
          faz: 'Antes de cada toque, aposte: a IA vai bem ou tropeça? Depois toque e confira, até abrir as sete tarefas.',
          veja: 'Os dois resultados se misturam ao longo da lista. Compare a primeira tarefa, a mais fácil para você, com a última.',
          ok: [
            'Traduzir um manual, o serviço mais difícil da lista para uma pessoa, ela faz bem. Contar as cadeiras de uma foto, que uma criança faz com o dedo, ela faz mal. Por isso não adianta medir a tarefa pela dificuldade que ela tem para você.',
            'O experimento que deu nome à fronteira é de 2023, foi publicado em revista científica em 2026 e acompanhou 758 consultores da empresa BCG. Nas tarefas de dentro da fronteira, quem usou IA entregou um trabalho avaliado como mais de 30% melhor. Numa tarefa escolhida para ficar de fora, quem usou IA acertou, em média, 19 pontos percentuais a menos do que quem trabalhou sem ela.',
            'O autor principal contou depois que as pessoas meio que desligavam o cérebro e seguiam a IA. Quem ficou sozinho com o problema na frente se saiu melhor.'
          ],
          deep: [
            'A aula que piorou o resultado',
            '<p>Há um detalhe desconfortável para uma unidade que ensina a pedir. Na tarefa de fora, quem trabalhou sem IA acertou 84,5% das vezes. Quem usou IA, 70,6%. Quem usou IA depois de receber uma aula sobre como escrever prompts, 60%.</p><p>O número sozinho não explica por que a aula atrapalhou. Uma leitura possível é que quem foi treinado confia mais no que recebe. De todo modo, um pedido bem feito não traz para dentro da fronteira uma tarefa que está fora dela.</p><p>Para achar a sua, liste dez tarefas suas e teste cada uma três vezes, com casos em que você já sabe a resposta. Se a IA acertar os três, delegue com conferência leve. Se errar um, use só como rascunho. A linha anda a cada geração de modelos, então refaça de tempos em tempos.</p>'
          ]
        },
        {
          t: 'Quanto entregar de cada tarefa',
          p: [
            'Saber o que a IA consegue fazer responde metade da dúvida. A outra metade é quanto você quer entregar, porque há tarefas que ela faria direitinho e que continuam sendo suas.'
          ],
          w: 'sort',
          d: {
            zones: [
              { id: 'd', t: 'Delegar', s: 'Fácil de conferir, baixo risco' },
              { id: 'j', t: 'Fazer junto', s: 'A IA propõe, você escolhe e corta' },
              { id: 'v', t: 'Manter com você', s: 'Importa quem fez ou quem assina' }
            ],
            items: [
              {
                t: 'Padronizar 200 endereços',
                z: 'd',
                why: 'É arrumação. Você confere vinte ao acaso e segue a vida.',
                no: 'Não há nada de pessoal numa lista de CEPs. Um erro ali aparece logo e se conserta fácil.'
              },
              {
                t: 'Escrever o discurso para o casamento de um amigo',
                z: 'j',
                why: 'Ela arma a estrutura e corta o excesso. A história do carro que quebrou na estrada só você conhece.',
                no: 'Se a IA fizer tudo, sai um discurso que serve para qualquer noivo. Se você dispensar a ajuda, volta a encarar a página em branco.'
              },
              {
                t: 'Dar uma notícia difícil à família',
                z: 'v',
                why: 'Ela pode ajudar você a pensar no que dizer. Quem senta na sala e fala é você.',
                no: 'O texto sairia bom. A família percebe quando está ouvindo um texto.'
              },
              {
                t: 'Gerar 15 títulos para escolher um',
                z: 'd',
                why: 'Quantidade custa pouco, e a escolha continua na sua mão.',
                no: 'Um título ruim na lista não faz mal a ninguém. Você só vai usar um.'
              },
              {
                t: 'Planejar os gastos da casa no ano',
                z: 'j',
                why: 'Ela soma, projeta e lembra do IPVA. O que cortar é decisão de quem mora na casa.',
                no: 'Metade disso é conta e metade é prioridade. Só uma das metades dá para passar adiante.'
              },
              {
                t: 'Aprovar um tratamento médico',
                z: 'v',
                why: 'Exige um profissional que examine, responda e assine.',
                no: 'Ela explica um laudo e ajuda a preparar as perguntas da consulta. Aprovar é de quem responde pelo paciente.'
              }
            ]
          },
          faz: 'Leve cada uma das seis tarefas a um dos três graus: delegar, fazer junto ou manter com você.',
          veja: 'Em cada uma, pense no que acontece se vier errada e em quanto tempo você perceberia.',
          ok: [
            'Uma pergunta resolve a maioria dos casos: quanto tempo levo para conferir? Nos duzentos endereços, cinco minutos. Numa conta de rescisão que você não sabe fazer, a tarde inteira, e sem terminar com certeza. Quando conferir custa mais que fazer, entregar não economizou nada.'
          ]
        },
        {
          t: 'Passe o trabalho de uma para outra',
          p: [
            'Um grupo de vizinhos quer distribuir um guia ilustrado de compostagem, de quatro páginas. Nenhuma ferramenta faz isso bem do começo ao fim, mas cada uma faz bem um pedaço.'
          ],
          w: 'order',
          d: {
            items: [
              '<b>Buscador com fontes:</b> achar o que pode e o que não pode ir na composteira',
              '<b>Caderno de fontes:</b> cruzar os três manuais e anotar onde discordam',
              '<b>Assistente geral:</b> escrever as quatro páginas em linguagem de vizinho',
              '<b>Estúdio de imagem:</b> desenhar as camadas da caixa',
              '<b>Você:</b> montar uma composteira seguindo o guia e corrigir onde travar'
            ],
            mix: [3, 1, 4, 0, 2],
            why: 'Cada etapa entrega o material da seguinte. A última depende da única coisa que nenhuma ferramenta tem, um balde com casca de banana na frente.',
            tip: 'Dá para desenhar as camadas antes de saber quais são?'
          },
          faz: 'Ponha as cinco etapas em ordem, arrastando ou com as setas, e toque em “Conferir ordem”.',
          veja: 'Se empacar, pergunte de que cada etapa precisa para começar. A resposta costuma ser a etapa anterior.',
          ok: [
            'Passar o trabalho adiante tem um custo: o erro viaja junto. Suponha que o buscador tenha trazido, de um site qualquer, que casca de ovo estraga a composteira. Se ninguém conferir, o caderno resume, o assistente escreve bonito e o estúdio desenha um ovo riscado de vermelho. Na quarta etapa aquilo já parece consenso.',
            'Por isso a conferência rende mais no começo da fila, onde corrigir é apagar uma linha. E, para a maioria das tarefas, uma ferramenta basta. Monte uma sequência quando notar que está brigando com o mesmo trecho pela terceira vez.'
          ]
        }
      ],
      fica: 'A IA acerta coisas difíceis e erra coisas fáceis, e uma não ajuda a prever a outra. Teste com casos em que você já sabe a resposta, entregue mais onde conferir é rápido e fique com o que precisa da sua presença ou da sua assinatura.',
      agora:
        'Pegue uma tarefa sua cuja resposta você já conhece, como o total de uma planilha do mês passado. Peça à IA sem contar o resultado. Se ela errar, observe com que segurança errou. Repita com outras duas antes de confiar nela para isso.'
    },

    {
      id: 'm2-gratis',
      t: 'O que dá para fazer sem pagar',
      tema: 'Qual ferramenta usar sem pagar nada (por função)',
      ic: 'zero',
      s: 'Uma ferramenta para cada função, a custo zero',
      abre: [
        '“Qual delas eu assino?” é das primeiras perguntas de quem começa a gostar de IA. Quase sempre a melhor resposta é outra pergunta: em qual limite você esbarrou?',
        'Há quem assine só porque ouviu dizer que a versão grátis não presta, e isso já foi mais verdade. Em agosto de 2026, para dar um exemplo, a OpenAI acabou com o limite de mensagens de texto na conta gratuita do ChatGPT. Continuaram com cota os arquivos, as imagens e a voz.',
        'O plano gratuito costuma perder em quantidade, principalmente nas tarefas pesadas. Quem divide o trabalho entre duas ou três ferramentas contorna boa parte disso. Monte a sua combinação antes de decidir se alguma merece o seu dinheiro.'
      ],
      cards: [
        {
          t: 'Monte o seu kit sem pagar',
          p: [
            'São cinco funções, e em cada uma há opções que não cobram. Toda versão gratuita tem um limite em algum lugar, e convém saber qual antes de depender dela.'
          ],
          w: (el, done) => {
            const K = [
                [
                  'Conversar e escrever',
                  [
                    ['Claude', 'Bom de escrita e de documentos. O uso é limitado e se renova ao longo do dia.'],
                    ['ChatGPT', 'Conversa por texto sem limite de mensagens. Arquivo, imagem e voz têm cota.'],
                    ['Gemini', 'Entra com a conta Google que você já tem. Os recursos mais pesados têm cota diária.']
                  ]
                ],
                [
                  'Estudar com PDFs',
                  [
                    ['Gemini Notebook', 'Até 50 fontes por caderno, com resumo em áudio.'],
                    ['Projetos do Claude', 'Até 5 projetos, cada um com os seus documentos e instruções.']
                  ]
                ],
                [
                  'Pesquisar com fontes',
                  [
                    ['Perplexity', 'Busca com citações. As pesquisas avançadas têm cota diária.'],
                    ['Busca do assistente', 'Já vem no app que você usa. Confira se a pesquisa na web está ligada.']
                  ]
                ],
                [
                  'Criar imagens',
                  [
                    ['Gemini', 'Cria e edita conversando, com cota diária.'],
                    ['Adobe Firefly', 'Poucos créditos gratuitos. Permite mexer só num pedaço da imagem.']
                  ]
                ],
                [
                  'Transcrever áudio',
                  [
                    ['Whisper', 'Código aberto. Roda no seu computador, sem enviar o áudio a ninguém, mas precisa ser instalado.'],
                    ['Gemini Notebook', 'Aceita o áudio como fonte e responde perguntas sobre ele.']
                  ]
                ]
              ],
              pick = K.map(() => -1),
              sum = h('div.paper', { 'aria-live': 'polite' });
            const up = () => {
              const n = pick.filter(x => x >= 0).length;
              sum.innerHTML = n
                ? `<b>Seu kit (${n} de 5)</b><br>${K.map((k, i) => (pick[i] >= 0 ? `<div style="margin-top:7px"><b>${k[1][pick[i]][0]}</b> para ${k[0][0].toLowerCase() + k[0].slice(1)}<br><span style="font-size:.92rem">${k[1][pick[i]][1]}</span></div>` : '')).join('')}`
                : 'O seu kit aparece aqui, com o limite de cada escolha.';
              falta(done, 5 - n, 'função', 'funções');
              if (n === 5) {
                done();
              }
            };
            K.forEach((k, i) =>
              el.append(
                h(
                  'div.stack',
                  { style: { gap: '7px' } },
                  h('span.lab', k[0]),
                  seg(
                    k[1].map(x => x[0]),
                    -1,
                    j => {
                      pick[i] = j;
                      up();
                    },
                    k[0]
                  )
                )
              )
            );
            el.append(sum);
            up();
          },
          faz: 'Escolha uma opção em cada uma das cinco funções.',
          veja: 'O resumo embaixo vai montando o seu kit. Leia o que cada escolha oferece e onde ela aperta.',
          ok: [
            'Repetiu alguma? Melhor ainda. Duas ferramentas que você conhece bem rendem mais que cinco abertas uma vez por mês. O kit serve para você saber aonde ir quando bater num limite, sem sair assinando.',
            'Pagar começa a fazer sentido quando o mesmo limite atrapalha toda semana, numa tarefa que você faz de verdade. Aí a escolha fica fácil, porque o limite já diz qual assinatura resolve.',
            'As cotas mudam com frequência e variam por país. Antes de contar com uma delas para um prazo, olhe a página oficial.'
          ]
        },
        {
          t: 'Um caderno que admite não saber',
          p: [
            'O Gemini Notebook responde com base no que você envia e cita de onde tirou. Aqui ele recebeu três materiais de uma estudante. As respostas são uma simulação do comportamento dele.'
          ],
          w: (el, done) => {
            const F = [
                ['Apostila de biologia', true],
                ['Artigo sobre sono', false],
                ['Anotações da aula', false]
              ],
              on = F.map(x => x[1]),
              Q = ['O que é mitose?', 'Dormir ajuda a memorizar?', 'Quem descobriu o Brasil?'];
            let q = 0;
            const seen = new Set(),
              a = h('div.paper', { 'aria-live': 'polite' });
            const cit = n =>
              `<span style="display:inline-grid;place-items:center;width:22px;height:22px;border-radius:7px;background:#01CFB5;font:800 .8rem/1 var(--disp);vertical-align:1px">${n}</span>`;
            const up = () => {
              let r;
              if (q === 0)
                r =
                  on[0] || on[2]
                    ? `É a divisão em que uma célula origina duas geneticamente iguais ${on[0] ? cit(1) : ''}${on[2] ? ' ' + cit(3) + ' A professora resumiu como “copiar e separar”.' : ''}`
                    : '';
              if (q === 1)
                r = on[1]
                  ? `Sim. O sono depois do estudo ajuda a consolidar memórias ${cit(2)}${on[2] ? ' e a aula sugeriu revisar antes de dormir ' + cit(3) : ''}`
                  : '';
              if (q === 2) r = '';
              a.innerHTML = r
                ? r
                : '<b>As fontes selecionadas não tratam disso.</b><br>Você pode adicionar outra fonte ou refazer a pergunta.';
              seen.add((r ? 'y' : 'n') + q);
              falta(done, 3 - seen.size, 'pergunta');
              if ([...seen].some(x => x[0] === 'y') && [...seen].some(x => x[0] === 'n') && seen.size >= 3) done();
            };
            el.append(
              h(
                'div.stack',
                { style: { gap: '8px' } },
                F.map((f, i) =>
                  sw(`${i + 1}. ${f[0]}`, null, f[1], v => {
                    on[i] = v;
                    up();
                  })
                )
              ),
              h('span.lab', 'Pergunte'),
              seg(
                Q,
                0,
                i => {
                  q = i;
                  up();
                },
                'Pergunta'
              ),
              a
            );
            up();
          },
          faz: 'Faça as três perguntas, uma por vez. Quer ir além? Desligue uma fonte e repita a pergunta.',
          veja: 'O número ao lado da frase aponta de que material ela saiu. A terceira pergunta qualquer livro de escola responde, e mesmo assim ele recusa.',
          ok: [
            '“Pedro Álvares Cabral” aparece em uma infinidade de textos lidos no treino, e mesmo assim a resposta foi que as fontes não tratam disso. A ferramenta foi montada para usar só o que está na mesa. Isso se chama {{ancoragem em fontes|ancoragem}}.',
            'Para estudar, a teimosia é uma vantagem. Se a prova vai cobrar a apostila do professor, interessa o que a apostila diz, mesmo que a internet discorde. E cada número leva ao trecho original, o que faz a conferência durar segundos.',
            'Ainda dá para errar. Ele pode entender mal um parágrafo ou juntar duas fontes que falam de coisas diferentes. A unidade 4 volta a esse assunto.'
          ]
        },
        {
          t: 'Clique no número antes de acreditar',
          p: [
            'Buscadores com IA põem um número depois da frase, e o número dá uma sensação de coisa conferida. Só que às vezes a fonte existe, abre direitinho e diz outra coisa.',
            'Isto é o que as três fontes dizem de fato:',
            '[1] manual: “autonomia de até 45 km”<br>[2] revista: “rodou 38 km na cidade”<br>[3] loja: “bateria com garantia de 1 ano”'
          ],
          w: 'hunt',
          d: {
            text: 'A bicicleta elétrica promete {até 45 km de autonomia [1]|k|Confere. É o que o manual diz, com o “até” e tudo.}, mas {rodou 38 km na cidade [2]|k|Confere com o teste da revista.}. A bateria {dura 1 ano antes de precisar de troca [3]|x|A loja fala em garantia de 1 ano. Garantia é até quando trocam de graça, e a bateria pode durar bem mais que isso.|tem garantia de 1 ano [3]}, e o conjunto é {aprovado por especialistas|x|Procure o número desta frase. Não tem, e nenhuma das três fontes fala em especialista.|(cortar, sem fonte)}.'
          },
          faz: 'Compare cada trecho sublinhado com a fonte e toque nos dois que dizem mais do que ela.',
          veja: 'Um deles tem número e tudo. O problema só aparece para quem lê o que a fonte diz.',
          ok: [
            'O erro da bateria é o mais traiçoeiro, porque tem fonte. A IA leu “garantia de 1 ano” e escreveu “dura 1 ano”. A troca passa batida por quem não clica e pode fazer alguém desistir de uma compra boa.',
            'Antes de usar um dado que importa, abra a fonte e procure a frase com a busca da própria página. Se não achar, não use.'
          ],
          deep: [
            'Quanto os buscadores erram',
            '<p>Em março de 2025, o Tow Center, da Universidade Columbia, deu a oito buscadores com IA trechos de notícias e pediu que dissessem de onde vinham. Em 1.600 consultas, erraram mais de 60% das vezes. O Perplexity foi o que menos errou, com 37%. Quase todos respondiam com segurança, sem um “talvez”.</p><p>Um detalhe interessa a quem pensa em assinar. As versões pagas testadas acertaram mais perguntas que as gratuitas, e também deram mais respostas erradas com convicção, porque raramente deixavam de responder.</p><p>O teste é daquele ano e cobrava uma tarefa difícil, identificar a origem exata de um trecho. Os buscadores mudaram desde então.</p>'
          ]
        }
      ],
      fica: 'Duas ou três ferramentas gratuitas cobrem quase tudo o que uma pessoa faz com IA no dia a dia. Pague quando o mesmo limite atrapalhar toda semana. E, no grátis ou no pago, o número depois da frase só vale alguma coisa depois que você clica nele.',
      agora:
        'Abra o Gemini Notebook, crie um caderno com um PDF seu e faça duas perguntas: uma cuja resposta está nele e outra que você sabe que não está. Observe como ele lida com a segunda. Depois clique numa citação da primeira e confira se a frase existe mesmo.'
    }
  ],

  quiz: [
    {
      t: 'Três defeitos num pedido só',
      p: ['Este pedido vai para uma IA, e três trechos dele vão dar errado. Toque nos defeitos e deixe em paz o que está bom.'],
      w: 'hunt',
      score: 1,
      d: {
        start: 'Toque só no que é defeito.',
        text: '“{Escreva um roteiro de 60 segundos|k|Este está bom. Tem verbo, formato e um tamanho que dá para conferir.} para apresentar nossa oficina de cerâmica. {O público são adultos que nunca mexeram com argila.|k|Este está bom. Conta quem vai ouvir, e com isso a IA escolhe as palavras.} {Seja criativo, mas não muito.|x|Quanto é muito? Ela vai decidir por você. “Uma comparação engraçada no começo e mais nenhuma” dá para conferir.} {Use as informações do documento|x|Que documento? Nada foi anexado. Ela pode avisar, ou pode inventar um horário com toda a calma.} e {termine com “inscrições até sexta, na recepção”|k|Este está bom. Diz como acaba e já traz a informação pronta.}. {Não faça nada errado.|x|Proíbe sem dizer o quê. Funciona melhor explicar o que fazer na dúvida, como “se faltar algum dado, me pergunte”.}”'
      }
    },
    {
      t: 'Cento e vinte respostas até amanhã',
      p: [
        'Uma associação de moradores recebeu 120 respostas por escrito e precisa saber, até amanhã, quantas reclamam de barulho. O que você faz?'
      ],
      w: 'mcq',
      d: {
        o: [
          [
            'Peço: “Conte quantas pessoas reclamam de barulho.”',
            false,
            'Vem um número só, e contar é das coisas em que ela tropeça. Você não teria como saber quais respostas entraram na conta.'
          ],
          [
            'Peço: “Você é um estatístico experiente. Analise a pesquisa com rigor e me dê o total.”',
            false,
            'O papel muda o vocabulário da resposta. A conta continua sendo feita do mesmo jeito, e “com rigor” não diz o que conferir.'
          ],
          [
            'Peço: “Copie cada resposta numa linha e marque ‘barulho’ ou ‘outro assunto’.” Depois somo na planilha e confiro vinte ao acaso.',
            true,
            'Ela faz o que faz bem, que é classificar texto. A soma fica com a planilha, e a conferência leva cinco minutos.'
          ],
          [
            'Peço o mesmo “conte quantas reclamam”, na versão paga.',
            false,
            'Pagar aumenta a cota. O problema aqui é um resultado sem nada que se possa conferir.'
          ]
        ]
      }
    }
  ]
});
