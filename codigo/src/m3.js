/* Módulo 3: Imagem, vídeo e áudio */
/* Carrega uma cena SVG em um canvas pequeno, para a simulação de difusão */
const sceneImg = o =>
  new Promise(r => {
    const im = new Image();
    im.onload = () => r(im);
    im.onerror = () => r(null);
    im.src =
      'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(scene(o).replace('<svg ', '<svg width="320" height="200" '));
  });
const gauss = (() => {
  let s = 7;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  return n => Float32Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.28318 * r()));
})();
const sceneBox = () => h('div.scene', { 'aria-live': 'polite' });
gloss({
  difusão: [
    'Difusão',
    'Família de métodos que aprende a desfazer ruído. A ideia veio da física, de um artigo de 2015 que se inspirou no modo como a ordem se desmancha com o tempo, e hoje está por trás de muitos geradores de imagem e de vídeo.',
    'm3-imagens'
  ],
  seed: [
    'Seed (semente)',
    'O número que define o chiado de partida. Funciona como o ponto em que se corta o baralho: com o mesmo corte e as mesmas cartas, o jogo sai igual.',
    'm3-imagens'
  ],
  máscara: [
    'Máscara',
    'A área que você marca para dizer onde a ferramenta pode mexer. É a fita crepe do pintor ao contrário: ela marca o que vai mudar, e o resto fica protegido.',
    'm3-editar'
  ],
  inpainting: [
    'Inpainting',
    'Refazer um pedaço de dentro da imagem. Nos aplicativos pode aparecer como “preenchimento generativo”, “apagar objeto” ou “remover”. O nome vem do inglês, “pintar dentro”.',
    'm3-editar'
  ],
  outpainting: [
    'Outpainting',
    'Aumentar a imagem para além da borda. Nos aplicativos costuma se chamar “expandir” ou “ampliar tela”. Tudo o que surge ali é invenção.',
    'm3-editar'
  ],
  'credenciais de conteúdo': [
    'Credenciais de Conteúdo',
    'Um registro anexado ao arquivo que informa como a imagem foi feita e editada, inclusive com IA. A Adobe e outras empresas usam. Se o registro não está lá, isso não prova que a imagem é uma foto.',
    'm3-editar'
  ],
  'coerência temporal': [
    'Coerência temporal',
    'O quanto os quadros de um vídeo concordam entre si. Quando falha, a camisa muda de cor, o anel troca de dedo e a janela do fundo some por meio segundo.',
    'm3-videos'
  ],
  diarização: [
    'Diarização',
    'Descobrir quem falou cada trecho. Muitas ferramentas entregam “Pessoa 1” e “Pessoa 2”, e você troca pelos nomes. Vozes parecidas e gente falando junto são os casos mais difíceis.',
    'm3-audio'
  ],
  whisper: [
    'Whisper',
    'Modelo de reconhecimento de fala que a OpenAI publicou de graça. Muitos aplicativos de transcrição usam o Whisper por dentro, com outro nome na fachada.',
    'm3-audio'
  ]
});
COURSE.push({
  id: 'm3',
  t: 'Como dirigir imagem, vídeo e som',
  s: 'O que pedir, o que a IA decide sozinha e como consertar',
  abre: [
    'Peça a um gerador “um farol ao entardecer” e conte o que volta. O farol tem listras. Há um veleiro à esquerda e duas nuvens. A câmera está longe, mais ou menos na altura da água. Você escreveu quatro palavras e recebeu umas vinte decisões prontas.',
    'Se você queria o farol de perto, de noite e debaixo de chuva, a imagem veio errada, e o pedido não tinha como evitar isso.',
    'No cinema, quem resolve isso é a direção: de onde vem a luz, onde fica a câmera, o que acontece na cena, o que precisa continuar igual de um plano para o outro. As cinco lições daqui são esse ofício em tamanho pequeno. Você começa com uma imagem parada, aprende a consertá-la, põe a cena em movimento, costura uma história de vários clipes e termina no som.'
  ],
  cor: '#FFC649',
  ic: 'imagem',
  lessons: [
    {
      id: 'm3-imagens',
      t: 'De onde sai uma imagem e qual IA escolher',
      tema: 'Qual IA gera as melhores imagens?',
      ic: 'imagem',
      s: 'Do chiado à cena, e o que comparar entre geradores',
      abre: [
        'Em março de 2023 correu o mundo uma foto do papa Francisco com um casacão branco acolchoado, desses de grife. Milhões de pessoas viram e muita gente acreditou. O autor era um trabalhador da construção civil da região de Chicago, que se divertia com um gerador de imagens chamado Midjourney. O pedido dele falava em papa, casaco Balenciaga e ruas de Roma.',
        'O papa nunca vestiu aquele casaco. Também não havia, em canto nenhum, uma foto do casaco onde alguém tivesse colado o rosto dele. Então de onde saiu a imagem?',
        'Parece colagem: a IA buscaria pedaços de fotos na internet e juntaria tudo. A explicação é razoável e leva a pedidos ruins, porque quem imagina uma colagem só pensa em pedir objetos. Falta pedir a luz, a distância e o ponto de vista, que são justamente as primeiras coisas que o modelo resolve.'
      ],
      cards: [
        {
          t: 'Uma imagem nasce do chiado',
          p: [
            'Para treinar um modelo de {{difusão}}, pega-se uma foto com legenda e joga-se chiado por cima, aos poucos, até sobrar uma tela de TV fora do ar. O modelo aprende o caminho de volta: o que tirar daquele chiado para a imagem ficar um pouco mais parecida com a legenda.',
            'Para criar, ele parte de chiado puro e repete esse passo dezenas de vezes.'
          ],
          w: (el, done) => {
            const W0 = 160,
              H0 = 100,
              N = gauss(W0 * H0 * 3),
              P = [
                ['Farol ao entardecer', { hora: 'poente' }],
                ['Farol à noite', { hora: 'noite' }],
                ['Veleiro de dia, sem farol', { hora: 'dia', mostra: 'barco,sol,nuvem' }]
              ],
              D = [];
            let k = 0,
              t = 0,
              ready = false;
            const seen = new Set();
            const off = document.createElement('canvas');
            off.width = W0;
            off.height = H0;
            const og = off.getContext('2d', { willReadFrequently: true });
            const c = cv(0.625, (g, W, H) => {
              if (!ready) return;
              const img = og.createImageData(W0, H0),
                d = D[k],
                a = Math.pow(t / 30, 1.35),
                sa = Math.sqrt(a),
                sn = Math.sqrt(1 - a);
              for (let i = 0, j = 0; i < d.length; i += 4, j += 3) {
                for (let q = 0; q < 3; q++) {
                  const x = (d[i + q] - 128) / 110;
                  img.data[i + q] = 128 + (x * sa + N[j + q] * sn * 0.72) * 110;
                }
                img.data[i + 3] = 255;
              }
              og.putImageData(img, 0, 0);
              g.imageSmoothingEnabled = t > 16;
              g.drawImage(off, 0, 0, W, H);
              if (t > 25 && D[k].im) {
                g.globalAlpha = (t - 25) / 5;
                g.drawImage(D[k].im, 0, 0, W, H);
                g.globalAlpha = 1;
              }
            });
            Promise.all(P.map(p => sceneImg(p[1]))).then(l => {
              l.forEach((im, i) => {
                og.clearRect(0, 0, W0, H0);
                if (im) og.drawImage(im, 0, 0, W0, H0);
                const d = og.getImageData(0, 0, W0, H0).data;
                D[i] = new Uint8ClampedArray(d);
                D[i].im = im;
              });
              ready = true;
              c.redraw();
            });
            const n = h('p.note');
            const conta = () => falta(done, 2 - seen.size, 'imagem', 'imagens');
            conta();
            const r = range('Chiado retirado', {
              min: 0,
              max: 30,
              value: 0,
              fmt: v => v + ' de 30',
              on: (v, u) => {
                t = v;
                c.redraw();
                n.textContent =
                  v < 6
                    ? 'Chiado puro. Ainda pode virar qualquer coisa.'
                    : v < 14
                      ? 'Aparecem as grandes manchas: céu, mar, claro e escuro.'
                      : v < 24
                        ? 'As manchas ganham contorno. Já dá para apostar em torre ou vela.'
                        : v < 30
                          ? 'Falta o acabamento: borda, reflexo, textura.'
                          : 'Pronto. Escolha outro pedido e comece de novo do chiado.';
                if (v > 27) {
                  seen.add(k);
                  conta();
                  if (seen.size >= 2) done();
                }
              }
            });
            let an = 0;
            el.append(
              seg(
                P.map(p => p[0]),
                0,
                i => {
                  k = i;
                  c.redraw();
                  if (t > 27) {
                    seen.add(k);
                    conta();
                    if (seen.size >= 2) done();
                  }
                },
                'Pedido'
              ),
              c,
              r,
              n,
              h(
                'div.row',
                h(
                  'button.btn.sm',
                  {
                    onclick: () => {
                      const id = ++an;
                      let v = 0;
                      const st = () => {
                        if (id !== an || !c.isConnected) return;
                        r.value = v;
                        if (v++ < 30) setTimeout(st, 70);
                      };
                      st();
                    }
                  },
                  'Gerar do zero'
                )
              )
            );
            r.refresh();
          },
          faz: 'Arraste o controle até o fim e veja a cena sair do chiado. Depois troque o pedido e faça de novo, para completar duas imagens.',
          veja: 'Em que momento você reconhece a cena. O chiado de partida é igual nos três pedidos, e mesmo assim a imagem sai outra.',
          ok: [
            'Lá pelo passo 14 já estava decidido se era dia ou noite, onde ficava o horizonte e o que ocupava o centro. O resto foi acabamento. Por isso uma pose errada ou um enquadramento torto quase nunca se resolve com retoque: gerar de novo sai mais barato do que brigar com uma decisão tomada no começo.',
            'Num ponto o brinquedo trapaceia, porque aqui a cena pronta estava escondida atrás do ruído. No modelo não há cena escondida nem gaveta de fotos. As primeiras versões do Stable Diffusion aprenderam com um acervo de 2,3 bilhões de imagens legendadas e cabem num arquivo de uns 2 GB. Dá cerca de um byte por imagem, o espaço de uma letra. O que sobra ali dentro é o jeito que faróis, casacos e entardeceres costumam ter.'
          ],
          deep: [
            'Então ela nunca copia?',
            '<p>Às vezes copia. Em 2023, um grupo com pesquisadores do Google e de universidades conseguiu arrancar de dois geradores mais de cem imagens quase idênticas às do treino. Eles miraram nas que apareciam repetidas muitas vezes no acervo, que é onde a decoreba acontece. Com a grande maioria isso não ocorre, mas um pedido que cita uma obra famosa pode chegar perto demais dela. Para uso comercial, descreva o que você gosta naquela obra e deixe o nome de fora.</p><p>Repetir uma imagem sua é mais fácil. O chiado de partida sai de um número, a {{seed}}. Mesma seed e mesmo texto tendem a dar a mesma imagem, e trocar só a seed dá variações do mesmo pedido. Alguns aplicativos deixam fixar esse número. Aí você muda uma palavra e vê exatamente o que ela fez.</p><p>Nem todo gerador parte do chiado. O que a OpenAI pôs no ChatGPT em 2025 monta a figura em sequência, um pedaço depois do outro, num processo mais parecido com o do texto. Para quem pede, as decisões continuam as mesmas.</p>'
          ]
        },
        {
          t: 'O que você não diz, ela decide',
          p: [
            '“Uma foto linda, épica e ultrarrealista de um farol.” São três elogios e nenhuma instrução. Quem vai escolher a hora do dia, pôr a câmera no lugar e decidir se chove é o modelo.',
            'Um fotógrafo resolveria essas coisas antes de apertar o botão.'
          ],
          w: (el, done) => {
            falta(done, 4, 'direção', 'direções');
            const A = {
                hora: [
                  ['ao meio-dia', 'dia'],
                  ['ao entardecer', 'poente'],
                  ['à noite', 'noite']
                ],
                quadro: [
                  ['plano aberto', 'aberto'],
                  ['plano médio', 'medio'],
                  ['close', 'close']
                ],
                estilo: [
                  ['ilustração chapada', 'plano'],
                  ['aquarela', 'aquarela'],
                  ['desenho a traço', 'traço']
                ],
                clima: [
                  ['céu limpo', 'limpo'],
                  ['névoa', 'névoa'],
                  ['chuva', 'chuva']
                ]
              },
              NM = { hora: 'Luz', quadro: 'Enquadramento', estilo: 'Estilo', clima: 'Clima' };
            const st = { hora: 1, quadro: 0, estilo: 0, clima: 0 },
              seen = new Set(),
              bx = sceneBox(),
              pr = h('div.paper');
            const up = () => {
              const o = {};
              for (const k in A) o[k] = A[k][st[k]][1];
              bx.innerHTML = scene(o);
              pr.innerHTML = `“Um <b>farol listrado</b> na costa ${A.hora[st.hora][0]}, <b>${A.quadro[st.quadro][0]}</b>, ${A.clima[st.clima][0]}, em <b>${A.estilo[st.estilo][0]}</b>.”`;
            };
            el.append(bx, pr);
            for (const k in A)
              el.append(
                h(
                  'div.stack',
                  { style: { gap: '6px' } },
                  h('span.lab', NM[k]),
                  seg(
                    A[k].map(x => x[0]),
                    st[k],
                    i => {
                      st[k] = i;
                      seen.add(k);
                      up();
                      falta(done, 4 - seen.size, 'direção', 'direções');
                      if (seen.size === 4) done();
                    },
                    NM[k]
                  )
                )
              );
            up();
          },
          faz: 'Mude as quatro direções, uma por vez: luz, enquadramento, estilo e clima.',
          veja: 'O farol é sempre o mesmo. A cada troca, pergunte que tipo de história a imagem passou a contar.',
          ok: [
            'De noite e em close, o farol parece esconder alguma coisa. Ao meio-dia e em plano aberto, é cartão-postal. O assunto foi o mesmo o tempo todo. O guia do Google para o gerador do Gemini aconselha a descrever a cena em frases, como quem conta o que está vendo, porque um parágrafo dá uma imagem mais coerente do que uma pilha de palavras soltas.',
            'Descreva também o que existe, e deixe de lado o que falta. Para uma rua vazia, o mesmo guia sugere “rua deserta, sem sinal de trânsito”. Quem escreve apenas “sem carros” deixou a palavra “carros” no pedido, e é com as palavras do pedido que o modelo trabalha.'
          ],
          deep: [
            'Palavras de fotógrafo para você usar',
            '<p>“Luz de janela vinda da esquerda” dá volume a um rosto ou a um pão. “Contraluz” põe o sol atrás e transforma o assunto em silhueta. “Sol a pino” endurece as sombras; “dia nublado” apaga quase todas, e por isso serve tão bem para fotografar produto.</p><p>“Plano aberto” mostra o lugar, “plano médio” pega da cintura para cima, “plano detalhe” mostra só as mãos. A altura da câmera também fala. De baixo para cima, a pessoa cresce. De cima para baixo, encolhe. Na altura dos olhos, ela conversa com quem vê.</p><p>Tudo junto: “Pão de queijo recém-saído do forno numa tábua de madeira, luz de janela vinda da esquerda, câmera na altura da mesa, fundo desfocado, farelo espalhado”. Não há um elogio nessa frase, e ela diz muito mais que “foto profissional e apetitosa de pão de queijo”.</p>'
          ]
        },
        {
          t: 'Qual gerador para qual trabalho',
          p: [
            'Perguntar qual é a melhor IA de imagem é como perguntar qual é o melhor sapato. Depende de onde você vai pisar. Pense numa imagem de que você precisa, como um cartaz, um rótulo ou um mascote, e guarde-a na cabeça.'
          ],
          w: 'flip',
          d: {
            need: 4,
            items: [
              {
                t: 'Texto legível dentro da imagem',
                i: 'escrever',
                b: '<p>Cartaz, rótulo, placa. Durante anos as letras saíam embaralhadas, porque o modelo desenhava a aparência de uma palavra sem soletrar. O Imagen 3 e o DALL·E 3 marcaram o avanço, e hoje o ponto de partida é o gerador de dentro do <b>Gemini</b> ou do <b>ChatGPT</b>. Ponha o texto entre aspas no pedido e confira letra por letra.</p>'
              },
              {
                t: 'Seguir instruções longas',
                i: 'ptcf',
                b: '<p>“Três xícaras, a do meio azul, colher à direita.” Contar e posicionar é onde muita imagem bonita falha. Prefira um gerador ligado a um assistente, que lê o pedido inteiro e aceita correção na conversa.</p>'
              },
              {
                t: 'Uso comercial com cautela',
                i: 'cadeado',
                b: '<p>Aqui a pergunta é com que imagens o modelo aprendeu. Segundo a Adobe, o <b>Firefly</b> foi treinado com Adobe Stock licenciado e domínio público, e anexa ao arquivo as Credenciais de Conteúdo, um registro de como ele foi feito. Mesmo assim, leia os termos do seu plano antes de imprimir mil caixas.</p>'
              },
              {
                t: 'Realismo de luz e textura',
                i: 'camera',
                b: '<p>Faça o mesmo pedido em dois geradores e olhe para onde a propaganda não aponta: mãos, reflexo no vidro, direção das sombras, letreiro ao fundo.</p>'
              },
              {
                t: 'Manter um personagem',
                i: 'estrela',
                b: '<p>Se a mesma pessoa ou o mesmo mascote vai aparecer em várias peças, procure quem aceite <b>imagens de referência</b>. Mande frente, perfil e um detalhe, e diga o que não pode mudar. Nos vídeos longos isso vira obrigação.</p>'
              }
            ]
          },
          faz: 'Aposte qual dos cinco critérios mais pesa para a sua imagem e abra pelo menos quatro cartas.',
          veja: 'Cada carta diz por onde começar quando aquele critério é o que importa. Veja se a sua aposta muda.',
          ok: [
            'Para escolher de verdade, escreva um pedido difícil e use sempre o mesmo. Um exemplo: “Vitrine de padaria às seis da manhã, vista da calçada, placa com ‘Pão de queijo R$ 4’, duas pessoas lá dentro, uma delas servindo café com a mão esquerda”. Ele testa letras, contagem, mãos, reflexo e uma luz que mistura rua e lâmpada.',
            'O resto é o teste às cegas do módulo 2, com uma nota para cada um desses itens. Salve o pedido, porque ele serve de novo quando aparecer um gerador que todos juram ser o melhor.'
          ]
        }
      ],
      fica: 'A IA de imagem não recorta fotos da internet. Ela parte de um chiado e vai tirando o que não combina com as suas palavras. Por isso elogio no pedido adianta pouco: diga de onde vem a luz, onde está a câmera e o que há na cena.',
      agora: 'Escolha uma foto de que você gosta e descreva-a com assunto, luz, enquadramento e estilo, sem nenhum elogio. Cole só a descrição num gerador, sem mandar a foto, e ponha as duas imagens lado a lado. Cada diferença mostra uma coisa que você esqueceu de dizer.'
    },

    {
      id: 'm3-editar',
      t: 'Como mudar uma coisa só na imagem',
      tema: 'Como editar imagens com precisão usando IA',
      ic: 'pincel',
      s: 'Cercar a mudança e desconfiar do que aparece no lugar',
      abre: [
        'Na melhor foto do almoço de família, um poste sai da cabeça da sua avó. Você pede à IA: “tire o poste”. O poste some. Some também a pinta do queixo, a blusa ganha outra estampa, e o primo da ponta agora tem um sorriso que nunca foi dele.',
        'O pedido estava claro. Faltou dizer até onde a ferramenta podia ir. Muitos modelos não retocam a foto que você mandou: desenham outra, muito parecida, e devolvem como se fosse a mesma.',
        'Editar com IA é, em boa parte, cercar. A cerca pode ser feita com um pincel ou com palavras. E mesmo quando ela segura, a parede que aparece no lugar do poste não é a parede que estava atrás dele.'
      ],
      cards: [
        {
          t: 'Pinte onde a IA pode mexer',
          p: [
            'A cerca mais segura é a {{máscara}}: você pinta uma área e só ela é refeita. O Preenchimento Generativo da Adobe funciona assim, e ainda põe a mudança em outra camada, com o original intacto embaixo.'
          ],
          w: (el, done) => {
            falta(done, 2, 'edição', 'edições');
            const E = [
              [
                'Trocar o barco por um vermelho',
                { x: 0.17, y: 0.55, w: 0.24, h: 0.42, to: { barco: '#D6285E', vela: '#FF9DBD' } },
                'o barco'
              ],
              ['Remover a nuvem da esquerda', { x: 0.02, y: 0.1, w: 0.2, h: 0.22, to: { nv: 1 } }, 'a nuvem da esquerda'],
              ['Pintar o farol de azul', { x: 0.66, y: 0.32, w: 0.18, h: 0.42, to: { faixa: '#1862BC' } }, 'o farol']
            ];
            let k = 0,
              ap = {},
              pts = [],
              oks = 0;
            const wrap = h('div.scene', { style: { position: 'relative', touchAction: 'none', cursor: 'crosshair' } }),
              pic = h('div'),
              mk = h('canvas', {
                style: { position: 'absolute', inset: 0, width: '100%', height: '100%', borderRadius: 0, touchAction: 'none' }
              }),
              f = fb('Pinte sobre o barco com o dedo ou o mouse.');
            wrap.append(pic, mk);
            const draw = () => {
              let s = scene(ap);
              if (ap.nv) s = s.replace(/<path d="M20 52[^>]*>/, '');
              pic.innerHTML = s;
            };
            const sz = () => {
                mk.width = wrap.clientWidth;
                mk.height = wrap.clientHeight;
                paint();
              },
              paint = () => {
                const g = mk.getContext('2d');
                g.clearRect(0, 0, mk.width, mk.height);
                g.fillStyle = 'rgba(255,157,189,.55)';
                g.beginPath();
                pts.forEach(p => {
                  g.moveTo(p[0] * mk.width + 18, p[1] * mk.height);
                  g.arc(p[0] * mk.width, p[1] * mk.height, 18, 0, 7);
                });
                g.fill();
              };
            new ResizeObserver(sz).observe(wrap);
            const add = e => {
              const r = mk.getBoundingClientRect();
              pts.push([(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]);
              paint();
            };
            let dn = false;
            mk.onpointerdown = e => {
              dn = true;
              try {
                mk.setPointerCapture(e.pointerId);
              } catch (_) {}
              add(e);
            };
            mk.onpointermove = e => dn && add(e);
            mk.onpointerup = mk.onpointercancel = () => {
              if (dn) anota(mk, pts.map(p => p.map(x => +x.toFixed(2))).filter((p, i, l) => !i || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1]), true);
              dn = false;
            };
            mk._volta = l => {
              pts = l;
              sz();
            };
            const cover = () => {
              const b = E[k][1];
              let hit = 0,
                tot = 0;
              for (let i = 0; i < 8; i++)
                for (let j = 0; j < 8; j++) {
                  const x = b.x + (b.w * (i + 0.5)) / 8,
                    y = b.y + (b.h * (j + 0.5)) / 8;
                  tot++;
                  if (pts.some(p => Math.hypot((p[0] - x) * mk.width, (p[1] - y) * mk.height) < 22)) hit++;
                }
              const out =
                pts.filter(p => p[0] < b.x - 0.09 || p[0] > b.x + b.w + 0.09 || p[1] < b.y - 0.12 || p[1] > b.y + b.h + 0.12)
                  .length / (pts.length || 1);
              return [hit / tot, out];
            };
            const s = seg(
              E.map(e => e[0]),
              0,
              i => {
                k = i;
                pts = [];
                paint();
                f.say(`Pinte sobre ${E[i][2]}.`);
              },
              'Pedido de edição'
            );
            const auto = h(
              'button.btn.sm.ghost',
              {
                onclick: () => {
                  const b = E[k][1];
                  pts = [];
                  for (let i = 0; i < 7; i++)
                    for (let j = 0; j < 7; j++) pts.push([b.x + (b.w * (i + 0.5)) / 7, b.y + (b.h * (j + 0.5)) / 7]);
                  paint();
                }
              },
              'Selecionar por mim'
            );
            const go = h(
              'button.btn.sm',
              {
                onclick: () => {
                  if (!pts.length) {
                    f.say('Você ainda não pintou nada. Sem área marcada, a IA não tem como saber onde mexer.', 'n');
                    return;
                  }
                  const [c, o] = cover();
                  if (c < 0.35) {
                    f.say(`A tinta quase não cobre ${E[k][2]}. Sairia um remendo, metade novo e metade antigo.`, 'n');
                    S.no();
                    return;
                  }
                  Object.assign(ap, E[k][1].to);
                  draw();
                  pts = [];
                  paint();
                  oks++;
                  falta(done, 2 - oks, 'edição', 'edições');
                  S.ok();
                  f.say(
                    o > 0.3
                      ? 'Funcionou, mas a tinta passou bastante do objeto. Numa ferramenta real, esse fundo em volta também seria refeito.'
                      : 'Mudou só a área pintada. O resto continua sendo a imagem original.',
                    'y'
                  );
                  if (oks >= 2) done();
                }
              },
              'Aplicar edição'
            );
            el.append(
              s,
              wrap,
              h(
                'div.row',
                go,
                auto,
                h(
                  'button.btn.sm.ghost',
                  {
                    onclick: () => {
                      ap = {};
                      pts = [];
                      draw();
                      paint();
                    }
                  },
                  'Original'
                )
              ),
              f
            );
            draw();
          },
          faz: 'Escolha um pedido, pinte o objeto com o dedo e toque em “Aplicar edição”. Faça isso com dois pedidos.',
          veja: 'Só a área pintada muda. Numa das vezes, pinte só um pedacinho, de propósito, e leia o que a ferramenta responde.',
          ok: [
            'Deixe a máscara um pouco maior que o objeto. Um copo não termina no vidro: tem sombra na toalha e reflexo na mesa. Se a cerca passa rente, sobra a sombra de um copo que não está mais lá.',
            'Quando o objeto some, parece que a IA o levantou e mostrou o que havia atrás. Ela nunca viu o que havia atrás. Inventou um fundo que combina com a vizinhança, do mesmo jeito que inventaria um farol. Para tirar um turista da foto de viagem, tanto faz. Na foto do carro batido que vai para o seguro, ou no anúncio de um apartamento, o pedaço inventado vira informação falsa.'
          ]
        },
        {
          t: 'Diga o que muda e o que fica',
          p: [
            'Em modelos como o Gemini dá para editar conversando, sem pintar nada. A cerca passa a ser feita de palavras, e é comum esquecer metade dela: a gente diz o que quer mudar e não diz o que precisa ficar.'
          ],
          w: 'mix',
          d: {
            need: 4,
            axes: [
              { t: 'Mudar', o: ['a hora para noite', 'a cor das listras para azul', 'o barco para vermelho'] },
              { t: 'Trava', o: ['(sem trava)', 'mantendo todo o resto igual'] }
            ],
            out: (a, b) => {
              const o = [{ hora: 'noite' }, { faixa: '#1862BC' }, { barco: '#D6285E', vela: '#FF9DBD' }][a];
              if (!b)
                Object.assign(
                  o,
                  [
                    { bx: 140, faixa: '#0B8978', clima: 'névoa' },
                    { hora: 'dia', bx: 60, sx: 180 },
                    { hora: 'dia', faixa: '#FFC649', quadro: 'medio', bx: 178, by: 150 }
                  ][a]
                );
              return `<div class="stack"><div class="scene">${scene(o)}</div><div class="paper">“Mude ${['a hora para noite', 'a cor das listras do farol para azul', 'o barco para vermelho'][a]}${b ? ', <b>mantendo todo o resto igual</b>: composição, posição dos objetos e estilo' : ''}.”</div><p class="note">${b ? 'Mudou o que foi pedido, e mais nada.' : 'Mudou o que foi pedido e mais algumas coisas. Compare com a versão travada para achar quais.'}</p></div>`;
            }
          },
          faz: 'Escolha o que mudar e veja o resultado com a trava e sem ela, até completar quatro combinações.',
          veja: 'Sem a trava, procure na cena o que mudou sem ninguém pedir.',
          ok: [
            '“Mude a hora para noite” não diz uma palavra sobre o barco, então o barco fica por conta do modelo. A trava fecha essa brecha: “mantendo todo o resto igual: composição, posição dos objetos e estilo”. É o mesmo princípio da lição anterior, o que você não diz ela decide, aplicado a uma imagem que já existe.',
            'A brecha não fecha por completo. Muitos modelos redesenham o quadro inteiro a cada pedido, e um nariz pode sair um pouquinho diferente, o bastante para a mãe da pessoa estranhar. Quando a precisão importa, volte à máscara, ou abra as duas versões num editor comum e cole só o pedaço alterado sobre a original.'
          ],
          deep: [
            'Faça uma mudança por vez',
            '<p>A documentação do Google recomenda trabalhar em conversa: mude a luz, aprove, depois mude a cor. Quatro alterações no mesmo pedido dão um resultado difícil de consertar, porque você não sabe qual delas estragou a imagem.</p><p>Esse caminho também tem limite. Cada rodada parte da imagem da rodada anterior, já um pouco diferente da sua foto, e as diferenças se somam. Depois de algumas edições, compare com o arquivo original, a começar pelos rostos. Se desandou, volte à última versão boa e reúna num pedido só as mudanças que já deram certo.</p>'
          ]
        },
        {
          t: 'Quatro técnicas com nome próprio',
          p: [
            'Os menus dessas ferramentas usam nomes que ninguém explica: {{inpainting}}, {{outpainting}}, transferência de estilo, referência. Para saber qual botão procurar, pergunte onde está o que falta. Pode estar dentro da imagem, além da borda, no acabamento ou em outra foto.'
          ],
          w: 'sort',
          d: {
            zones: [
              { id: 'i', t: 'Preencher dentro', s: 'Inpainting: refaz uma área' },
              { id: 'o', t: 'Expandir para fora', s: 'Outpainting: continua além da borda' },
              { id: 's', t: 'Mudar o estilo', s: 'Mesma cena, outro acabamento' },
              { id: 'r', t: 'Usar referência', s: 'Traz algo de outra foto' }
            ],
            items: [
              {
                t: 'Apagar um turista do fundo',
                z: 'i',
                why: 'A área do turista é refeita com um fundo que combine. O que havia atrás dele, ninguém sabe.'
              },
              {
                t: 'Transformar foto quadrada em capa larga',
                z: 'o',
                why: 'O que falta está além da borda. A IA inventa a continuação dos dois lados.'
              },
              { t: 'Deixar o retrato com cara de gravura', z: 's', why: 'A pessoa e a pose ficam. Muda o acabamento.' },
              {
                t: 'Colocar o seu produto em uma mesa',
                z: 'r',
                why: 'Tem de ser o seu, com o seu rótulo. Sem a foto de referência, sai um parecido.'
              },
              { t: 'Trocar um copo por um vaso', z: 'i', why: 'É uma troca dentro de uma área. O resto da mesa fica.' }
            ]
          },
          faz: 'Leve cada um dos cinco casos à técnica que resolve.',
          veja: 'A explicação diz onde estava o que faltava. É essa a pista para achar o botão certo no menu.',
          ok: [
            'O turista e o copo caíram no mesmo lugar porque, nos dois casos, o que falta está dentro da imagem. A capa larga pede para inventar além da borda. O seu produto só sai certo com a foto de referência, porque descrição nenhuma faz o modelo adivinhar o seu rótulo.',
            'Mexer em foto é bem mais antigo que a IA. Em 1982, a National Geographic aproximou duas pirâmides de Gizé por computador, para a foto caber na capa, e não avisou os leitores. Virou escândalo.',
            'Tirar um poste melhora a foto. Aproximar pirâmides muda o que a foto afirma, e isso pede aviso. Se há uma pessoa real na imagem, pede também a autorização dela. As {{Credenciais de Conteúdo|credenciais de conteúdo}}, quando presentes, ajudam a mostrar que houve edição com IA.'
          ]
        }
      ],
      fica: 'Quando a IA apaga alguma coisa de uma foto, ela não revela o que estava atrás. Inventa um pedaço que combine. Então cerque a área, com pincel ou com palavras, faça uma mudança por vez e compare com o original antes de guardar. E não use foto editada para provar nada.',
      agora: 'Pegue uma foto sua e peça: “Mude apenas o céu para fim de tarde, mantendo todo o resto igual: pessoas, roupas, posição e enquadramento”. Abra as duas em tela cheia, alterne entre elas e procure três coisas que mudaram sem você pedir. Comece pelos rostos e pelas mãos.'
    },

    {
      id: 'm3-videos',
      t: 'Como dirigir um vídeo e comparar geradores',
      tema: 'Qual IA gera os melhores vídeos?',
      ic: 'camera',
      s: 'Câmera, ação e o que olhar no último segundo',
      abre: [
        'Um clipe de oito segundos, a 24 quadros por segundo, tem 192 imagens. Em todas elas o cachorro precisa ter a mesma mancha na orelha, a bola precisa continuar redonda depois de passar atrás da cadeira, e a sombra precisa cair para o mesmo lado.',
        'Numa foto, um erro pequeno passa despercebido. Em vídeo ele pisca, escorre, cresce. O primeiro quadro costuma ser lindo e o último, esquisito. E quem pede “um vídeo de um cachorro brincando” costuma receber um cachorro que mal se mexe, filmado por uma câmera que também não sai do lugar.',
        'O cachorro parado é culpa do pedido, que descreveu uma foto e esqueceu de dizer o que muda entre o começo e o fim.'
      ],
      cards: [
        {
          t: 'Diga o que a câmera faz',
          p: [
            'Na imagem você escolheu luz, distância, clima e estilo. Com o tempo entram mais duas escolhas: o que se mexe na cena e como a câmera se mexe. O que está perto passa mais depressa do que o que está longe, como o mato na janela do ônibus, e é essa diferença que faz uma cena chapada parecer funda.'
          ],
          w: (el, done) => {
            const V = [
              ['Panorâmica', 'A câmera varre a cena de lado. Serve para apresentar um lugar.', t => ({ cx: -40 + 80 * t })],
              [
                'Aproximação',
                'Dolly in: a câmera chega perto e avisa que aquilo importa.',
                t => ({ z: 1 + 0.75 * t, cx: 46 * t, cy: -16 * t })
              ],
              ['Grua', 'Sobe do chão ao alto e mostra o tamanho do lugar.', t => ({ cy: 34 - 60 * t })],
              [
                'Câmera na mão',
                'Treme um pouco, como quem filma correndo. Passa urgência.',
                t => ({ cx: Math.sin(t * 23) * 4, cy: Math.cos(t * 31) * 3, rot: Math.sin(t * 17) * 1.2 })
              ],
              [
                'Afastamento',
                'Dolly out: sai de perto e revela o que havia em volta. Bom para terminar.',
                t => ({ z: 1.75 - 0.75 * t, cx: 46 * (1 - t), cy: -16 * (1 - t) })
              ]
            ];
            const bx = sceneBox(),
              pr = h('div.paper'),
              seen = new Set();
            let id = 0;
            const play = i => {
              const me = ++id,
                t0 = performance.now();
              pr.innerHTML = `<b>${V[i][0]}.</b> ${V[i][1]}<br><span class="mono">“…${['panorâmica lenta para a direita', 'câmera se aproxima devagar do farol', 'a câmera sobe da pedra até o alto', 'câmera na mão, leve tremor', 'a câmera se afasta e revela a baía'][i]}…”</span>`;
              seen.add(i);
              falta(done, 4 - seen.size, 'movimento');
              const f = n => {
                if (me !== id || !bx.isConnected) return;
                const t = Math.min(1, (n - t0) / 2600),
                  e = i === 3 ? t : t * t * (3 - 2 * t);
                bx.innerHTML = scene({ uid: 'cam', ...V[i][2](calm() ? 1 : e) });
                if (t < 1 && !calm()) requestAnimationFrame(f);
                else if (seen.size >= 4) done();
              };
              requestAnimationFrame(f);
            };
            bx.innerHTML = scene({ uid: 'cam' });
            pr.textContent = 'O que cada movimento diz aparece aqui.';
            falta(done, 4, 'movimento');
            el.append(
              bx,
              h(
                'div.chips',
                V.map((v, i) =>
                  h(
                    'button.chip',
                    {
                      onclick: () => {
                        S.tick();
                        play(i);
                      }
                    },
                    h('span', { html: I.play, style: { width: '18px' } }),
                    v[0]
                  )
                )
              ),
              pr
            );
          },
          faz: 'Toque em quatro movimentos, um por vez, e deixe cada cena correr até o fim.',
          veja: 'Compare as pedras da frente com o farol lá atrás. Depois pergunte que sensação aquele movimento passou.',
          ok: [
            'O farol era sempre o mesmo, e cada movimento disse uma coisa sobre ele. A aproximação avisa que ele importa. O afastamento mostra onde ele está. Escolha o movimento pelo que você quer dizer e comece o pedido por ele. Depois vêm a ação, o cenário, a luz, o estilo e o som: “A câmera se aproxima devagar de uma senhora que fecha a janela da cozinha, fim de tarde, luz alaranjada vinda da rua, cara de filme antigo, som de chuva começando”. É um plano com uma ação só.',
            'O limite de uma ação por clipe é questão de relógio. Levantar da cadeira, atravessar a sala, abrir a porta e cumprimentar alguém leva uns vinte segundos na vida real. Em oito, o modelo atropela os gestos ou pula algum. Se a cena tem três ações, são três clipes.'
          ],
          deep: [
            'Quando deixar a câmera parada',
            '<p>Depois de conhecer os movimentos dá vontade de usar todos. Movimento chama atenção para si. Numa fala, numa receita ou numa piada, a câmera quieta costuma funcionar melhor, e convém pedir com todas as letras: “câmera fixa, em tripé”.</p><p>Há também um motivo técnico. Quando a câmera gira, cada pedaço de cenário que entra no quadro precisa ser inventado naquele instante, e precisa continuar lá se ela voltar. Câmera parada dá menos trabalho ao modelo e menos chance de a cozinha ganhar uma segunda geladeira.</p>'
          ]
        },
        {
          t: 'Por que a cena muda sozinha no meio',
          p: [
            'Quem faz desenho animado no papel levanta a folha anterior para conferir o traço antes de seguir. O gerador de vídeo também tenta manter os quadros de acordo uns com os outros, e o nome disso é {{coerência temporal}}.'
          ],
          w: (el, done) => {
            let q = 0,
              a = false,
              b = false,
              mx = 0;
            const bx = sceneBox(),
              n = h('p.note');
            const conta = () =>
              falta(done, mx === 3 ? '' : mx & 1 ? 'Falta o quadro 24 com as duas chaves' : mx ? 'Falta o quadro 24 sem as chaves' : 'Falta chegar ao quadro 24');
            conta();
            const up = () => {
              const p = q / 24,
                e = (a ? 0 : 1) * p,
                c = (b ? 0 : 1) * p;
              const mix = (h1, h2, t) => `color-mix(in srgb,${h1} ${100 - t * 100}%,${h2})`;
              bx.innerHTML = scene({
                uid: 'tmp',
                bx: 92 + p * 70 * 1,
                faixa: mix('#C62368', '#0B8978', clamp(e * 1.3, 0, 1)),
                vela: mix('#FFC649', '#6DB3FF', clamp(e * 1.2, 0, 1)),
                barco: e > 0.75 ? '#AC145A' : '#fff',
                sx: 112 + c * 130,
                hora: c > 0.7 ? 'dia' : 'poente',
                clima: c > 0.45 && c < 0.7 ? 'névoa' : 'limpo'
              });
              n.textContent =
                q < 3
                  ? 'Primeiro quadro. Decore as cores do farol e o lugar do sol.'
                  : a && b
                    ? 'O barco andou e o resto ficou onde estava. Era esse o pedido.'
                    : a
                      ? 'Farol e vela firmes. A luz do dia, porém, muda sozinha.'
                      : b
                        ? 'A luz ficou. As cores do farol e da vela foram embora.'
                        : 'Cor, sol e clima vão mudando, e ninguém pediu.';
              if (q > 20) {
                mx |= a && b ? 2 : !a && !b ? 1 : 0;
                conta();
                if (mx === 3) done();
              }
            };
            el.append(
              bx,
              range('Quadro', {
                min: 0,
                max: 24,
                value: 0,
                fmt: v => v + ' de 24',
                on: v => {
                  q = v;
                  up();
                }
              }),
              n,
              sw('Imagem de referência do sujeito', 'Segura a forma e as cores do farol e do barco', false, v => {
                a = v;
                up();
              }),
              sw('Primeiro e último quadro definidos', 'Segura a luz, a posição do sol e o clima', false, v => {
                b = v;
                up();
              })
            );
            up();
          },
          faz: 'Leve o controle até o quadro 24 com as duas chaves desligadas. Depois ligue as duas e leve até o 24 de novo.',
          veja: 'As listras do farol, a cor da vela e o lugar do sol. Na primeira vez eles mudam sem ninguém pedir. Veja o que fica firme na segunda.',
          ok: [
            'Não existe dentro do modelo um farol de cor fixa que a câmera vai filmando. Existe, para cada quadro, uma aparência provável. Quadros vizinhos ficam muito parecidos, mas uma diferença mínima repetida 24 vezes leva o vermelho até o verde. A imagem de referência e os quadros de começo e fim dão ao modelo alguma coisa parada com que se comparar.',
            'Ao avaliar um clipe, pule para o fim. No primeiro segundo quase todos acertam. No último, veja se o rosto ainda é o mesmo, se a camisa manteve a cor e se a sombra continua saindo do lugar certo.'
          ],
          deep: [
            'Onde o defeito costuma se esconder',
            '<p>Procure o momento em que uma coisa passa na frente de outra: um carro cruza o portão, uma mão passa diante do copo. O que ficou tapado precisa voltar igual, e nessa hora muita cena se desfaz.</p><p>Depois olhe para o que se conta, como dedos, botões, janelas e pessoas ao fundo. Olhe para o que tem peso, como o pé que toca o chão e a água que cai. E olhe para letreiros, que às vezes parecem ferver.</p><p>Se o estrago aparece só nos dois últimos segundos, talvez nem seja preciso gerar de novo. Corte antes. Cinco segundos bons servem melhor que oito com final torto, e na lição seguinte você vai ver que cinco segundos já são um plano de bom tamanho.</p>'
          ]
        },
        {
          t: 'Como comparar geradores de vídeo',
          p: [
            'O vídeo de lançamento mostra o melhor entre sabe-se lá quantas tentativas, escolhido por quem vende. Serve para saber até onde a ferramenta chega num dia bom. Falta saber o que ela faz numa terça-feira comum, com o seu pedido.',
            'Dá para testar sem pagar. Conferido em dezembro de 2026: quem tem conta Google pode gerar <b>25 vídeos de graça</b> no Google Vids até 31 de janeiro de 2027, pelo computador, em vids.new. Fora da promoção eram quatro por mês. Pagando, cada segundo de vídeo sai entre 7 e 29 centavos de dólar, o que dá de 56 centavos a 2,30 dólares por clipe de oito segundos.'
          ],
          w: 'flip',
          d: {
            items: [
              {
                t: 'Google: Veo e Gemini Omni',
                i: 'globo',
                b: '<p>O <b>Veo</b> gera clipes de 8 segundos já com áudio e aceita as travas que você acabou de ligar: imagens de referência e primeiro e último quadro. No aplicativo do Gemini, ele deu lugar à família <b>Gemini Omni</b>, que também edita e estende vídeos por conversa e é a mesma do Google Vids gratuito.</p>'
              },
              {
                t: 'Runway',
                i: 'camera',
                b: '<p>A linha <b>Gen</b> trabalha com texto ou imagem e clipes de 2 a 10 segundos, num estúdio pensado para edição. A conta gratuita traz 125 créditos, uma vez só, e eles não valem para a Gen-4.5, a mais nova. Com ela, o plano de entrada rende uns 52 segundos por mês.</p>'
              },
              {
                t: 'OpenAI: Sora',
                i: 'filme',
                b: '<p>Marcou época ao tratar vídeo como simulação do mundo e saiu de cena: o app foi encerrado em <b>abril de 2026</b> e a API em setembro. Tutoriais antigos ainda o recomendam; se você cair em um, aproveite os pedidos e use em outro gerador.</p>'
              },
              {
                t: 'Sua ficha de avaliação',
                i: 'lupa',
                b: '<p>Nota de 0 a 5 para cada pergunta. Seguiu o pedido? O movimento tem peso? O sujeito chega igual ao fim? A câmera obedeceu? O som combina?</p>'
              }
            ]
          },
          faz: 'Abra as quatro cartas, uma por vez.',
          veja: 'O tamanho do clipe e o que cada ferramenta tem de próprio. A última carta traz cinco perguntas para você dar nota a qualquer uma delas.',
          ok: [
            'Existe um teste informal que ficou famoso por repetir sempre a mesma cena: o ator Will Smith comendo espaguete. Em março de 2023, alguém publicou no Reddit uma versão feita com o ModelScope em que o rosto dele se deformava a cada garfada. Desde então, a cada gerador novo, alguém refaz o espaguete. Em maio de 2025, o do Veo 3 já convencia, embora a massa fizesse barulho de coisa crocante.',
            'A piada tem método. Com a cena fixa, a diferença entre os clipes é a diferença entre os modelos. Escolha o seu espaguete: uma cena parecida com o que você quer produzir de verdade, com mão, objeto e movimento. Rode-a em cada gerador e preencha a ficha.'
          ]
        }
      ],
      fica: 'Pedido de vídeo diz o que a câmera faz e o que acontece, uma ação por clipe. No caminho o modelo tende a perder cor, rosto e luz, então dê a ele uma imagem de referência e julgue pelo último segundo. Para comparar geradores, use sempre a mesma cena, como fazem com o espaguete do Will Smith.',
      agora: 'Escolha três planos seguidos de um filme ou de uma novela e assista sem som. Para cada um, escreva uma linha com movimento de câmera, ação, luz e o som que você colocaria ali. Quando estiver num computador, use uma dessas linhas como pedido no Google Vids.'
    },

    {
      id: 'm3-longos',
      t: 'Vídeo longo é montagem de clipes curtos',
      tema: 'Como criar vídeos longos com IA',
      ic: 'filme',
      s: 'A conta, a continuidade e a ordem que evita retrabalho',
      abre: [
        'Em 1948, Alfred Hitchcock quis que “Festim Diabólico” parecesse filmado de uma vez, quase sem corte, como uma peça de teatro. A câmera da época não deixava: o rolo de filme acabava em cerca de dez minutos.',
        'A saída foi esconder boa parte das emendas. Perto do fim do rolo, a câmera chegava tão perto das costas de um paletó que a tela escurecia. Trocava-se o rolo, a filmagem recomeçava no mesmo paletó, a câmera se afastava, e a conversa seguia como se nada tivesse acontecido.',
        'Os geradores de vídeo têm o problema de Hitchcock com um rolo muito menor, de poucos segundos. Cinco minutos de história não saem de um pedido só. Saem de muitos clipes curtos, e o trabalho passa a ser o de Hitchcock: decidir onde vão ficar as emendas e o que mostrar em cada uma para ninguém estranhar.'
      ],
      cards: [
        {
          t: 'Faça a conta antes de gerar',
          p: [
            'Digamos que você quer um minuto de vídeo para apresentar a pousada da família. Cada clipe sai com oito segundos, e nem todo clipe presta. Quantos pedidos isso dá? E quanto custa? É melhor saber antes de prometer o vídeo para amanhã.'
          ],
          w: (el, done) => {
            const v = { d: 60, c: 8, t: 3 },
              o = h('div.stats'),
              cu = h('div.box'),
              st = h('div.chips', { style: { gap: '4px' } });
            const viu = new Set();
            const mexe = (q, x) => {
              v[q] = x;
              up();
              viu.add(q);
              falta(done, 3 - viu.size, 'controle');
              if (viu.size > 2) done();
            };
            falta(done, 3, 'controle');
            const up = () => {
              const k = Math.ceil(v.d / v.c),
                g = k * v.t;
              o.innerHTML = [
                [k, 'clipes na edição final'],
                [g, 'gerações no total'],
                [nf((g * 2) / 60, 1) + ' h', 'de espera, supondo 2 min cada']
              ]
                .map(([a, b]) => `<div class="box"><b>${a}</b><br><span>${b}</span></div>`)
                .join('');
              const us = x => 'US$ ' + nf(g * v.c * x, 0);
              cu.innerHTML = `<b>De ${us(0.07)} a ${us(0.29)}</b><br><span class="note">pelas gerações todas, inclusive as que você vai jogar fora. Preço por segundo conferido em dezembro de 2026.</span>`;
              st.replaceChildren(
                ...Array.from({ length: Math.min(k, 90) }, (_, i) =>
                  h('i', {
                    style: {
                      width: '26px',
                      height: '17px',
                      borderRadius: '5px',
                      background: ['#01CFB5', '#6DB3FF', '#FFC649'][Math.floor((i / k) * 3)]
                    }
                  })
                )
              );
            };
            el.append(
              range('Duração desejada', {
                min: 15,
                max: 300,
                step: 5,
                value: 60,
                fmt: s => (s < 60 ? s + ' s' : Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + (s % 60) + ' s' : '')),
                on: x => mexe('d', x)
              }),
              range('Duração de cada clipe', {
                min: 4,
                max: 15,
                value: 8,
                fmt: s => s + ' s',
                on: x => mexe('c', x)
              }),
              range('Tentativas por clipe', {
                min: 1,
                max: 6,
                value: 3,
                fmt: s => s,
                on: x => mexe('t', x)
              }),
              o,
              cu,
              h('div.stack', { style: { gap: '7px' } }, h('span.lab', 'Sua linha do tempo: começo, meio e fim'), st)
            );
            up();
          },
          faz: 'Mexa nos três controles: a duração do vídeo, a de cada clipe e quantas tentativas você faz por clipe.',
          veja: 'Quantos pedidos dá, quanto você espera e quanto custa. Descubra qual dos três controles mais pesa na conta.',
          ok: [
            'Um minuto em clipes de oito segundos são oito clipes. Com três tentativas para cada um, dá 24 pedidos, uns 48 minutos só de espera e de 13 a 56 dólares. Em projeto ambicioso o gasto é outro: no curta “Air Head”, de 2024, vitrine do Sora, o grupo Shy Kids calculou uma proporção de trezentos para um entre o material gerado e o que entrou no filme.',
            'O corte joga a seu favor. Num estudo da Universidade Cornell com filmes de 1935 a 2005, cada plano dos mais recentes durava, em média, uns quatro segundos. Clipes de 3 a 5 segundos parecem naturais porque é nesse ritmo que você assiste a cinema há anos, sem contar.'
          ],
          deep: [
            'Estender em vez de cortar',
            '<p>Alguns modelos continuam um clipe a partir do ponto em que ele parou. É bom para plano contínuo, como alguém andando por um corredor ou a câmera descendo um rio.</p><p>O preço é o que você viu no quadro 24. O final um pouco torto de um trecho vira o começo do seguinte, e o desvio se acumula. Para contar uma história, clipes separados, todos com a mesma referência, dão mais controle: se um sair ruim, você refaz só aquele.</p>'
          ]
        },
        {
          t: 'Quatro clipes que parecem um lugar só',
          p: [
            'Quando você pede o clipe 2, o gerador não se lembra do clipe 1. Para ele é o primeiro pedido do dia. É assim que a protagonista troca de cabelo e a tarde vira manhã entre um plano e outro. No cinema existe uma pessoa só para vigiar isso, a continuísta. Quem gera vídeo com IA faz esse papel com três técnicas.'
          ],
          w: 'switches',
          d: {
            resFirst: true,
            items: [
              { t: 'Ficha do personagem', s: 'O mesmo parágrafo de descrição em todos os pedidos' },
              { t: 'Imagem de referência', s: 'As mesmas fotos do sujeito em cada geração' },
              { t: 'Último quadro vira o primeiro', s: 'O clipe 2 começa onde o 1 terminou, como no paletó de Hitchcock' }
            ],
            bars: (a, b, c) => [
              ['Personagem', 20 + (a ? 30 : 0) + (b ? 48 : 0)],
              ['Luz e lugar', 25 + (c ? 55 : 0) + (a ? 15 : 0)],
              ['Fluidez', 30 + (c ? 60 : 0)]
            ],
            out: (a, b, c) => {
              const hr = c ? ['poente', 'poente', 'poente', 'noite'] : ['poente', 'dia', 'noite', 'dia'],
                fx = b
                  ? ['#C62368', '#C62368', '#C62368', '#C62368']
                  : a
                    ? ['#C62368', '#B0205E', '#D2447F', '#C62368']
                    : ['#C62368', '#0B8978', '#FFC649', '#1862BC'],
                vl = b || a ? ['#FFC649', '#FFC649', '#FFC649', '#FFC649'] : ['#FFC649', '#FF9DBD', '#3DF3D5', '#fff'],
                bx = c ? [70, 104, 138, 172] : [70, 190, 60, 150];
              return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${[0, 1, 2, 3].map(i => `<div class="scene" style="border-radius:12px;position:relative">${scene({ hora: hr[i], faixa: fx[i], vela: vl[i], bx: bx[i], alt: 'Clipe ' + (i + 1) })}<b style="position:absolute;left:7px;top:7px;background:#fff;color:#00205B;border-radius:7px;padding:2px 8px;font:800 .8rem/1.4 var(--disp)">${i + 1}</b></div>`).join('')}</div><p class="note" style="margin-top:8px">As barras são ilustrativas.${c ? ' Agora a noite só chega no clipe 4, depois da tarde.' : ''}</p>`;
            }
          },
          faz: 'Ligue as três técnicas, uma por vez.',
          veja: 'Compare os quatro clipes depois de cada chave e descubra o que ela segura: a personagem, a luz e o lugar ou a passagem de um clipe para o outro.',
          ok: [
            'A ficha precisa ser colada igualzinha em cada pedido. Algo assim: “Dona Célia, 70 anos, cabelo branco preso em coque, óculos de aro vermelho, casaco amarelo de lã, sacola de feira xadrez”. Trocar “casaco amarelo” por “jaqueta dourada” no terceiro pedido já gera outra pessoa. O modelo não tem como saber que você falava da mesma roupa.',
            'Ponha na ficha duas ou três coisas que se enxergam de longe. Óculos vermelhos e sacola xadrez seguram a identidade até num plano em que o rosto sai diferente. Já “olhar sonhador” sai de um jeito em cada clipe.'
          ],
          deep: [
            'O rosto parado de Kuleshov',
            '<p>Por volta de 1920, o cineasta russo Lev Kuleshov intercalou o mesmo plano de um ator de rosto parado com outras imagens, entre elas um prato de sopa e um caixão. Conta-se que a plateia elogiou a atuação: via fome num caso e tristeza no outro. O filme se perdeu, e quem refez o experimento teve resultado misto. Ainda assim, a ideia de que um plano muda o sentido do vizinho ficou na base da montagem.</p><p>Para quem gera vídeo, isso economiza tentativas. Conseguir “tristeza contida” do modelo pode custar uma tarde. Um rosto quieto é fácil. Gere o rosto quieto, corte para a cadeira vazia e deixe quem assiste completar.</p><p>O mesmo recurso esconde defeito. Entre dois planos que não combinam, entre com um detalhe de três segundos: as mãos, a chaleira, a janela.</p>'
          ]
        },
        {
          t: 'Aprove parado antes de animar',
          p: [
            'São seis etapas, e a ordem delas decide se você vai trabalhar uma tarde ou uma semana. O critério é o preço do erro: uma frase ruim se apaga em segundos, um clipe ruim custa espera e créditos.'
          ],
          w: 'order',
          d: {
            items: [
              '<b>Roteiro:</b> uma frase por cena',
              '<b>Storyboard:</b> uma imagem parada por cena',
              '<b>Ficha e referências:</b> travar personagem e lugar',
              '<b>Gerar clipes:</b> a partir das imagens aprovadas',
              '<b>Montar:</b> cortes, narração, música e som',
              '<b>Revisar:</b> continuidade, direitos e aviso de IA'
            ],
            mix: [3, 0, 4, 2, 5, 1],
            why: 'As decisões ficam nas etapas baratas. Errar em uma frase custa segundos; errar em um clipe custa minutos e créditos.',
            tip: 'O que é mais barato corrigir: uma imagem parada ou um clipe pronto?'
          },
          faz: 'Ponha as seis etapas em ordem, da mais barata de refazer para a mais cara, e toque em “Conferir ordem”.',
          veja: 'Cada etapa aprova alguma coisa parada antes que ela vire clipe. As peças rosadas ainda estão fora do lugar.',
          ok: [
            'A etapa que mais dá vontade de pular é o storyboard, e é nela que a continuidade se resolve. São as cenas em imagem parada, todas na mesma tela, lado a lado. Se o casaco muda de cor entre a terceira e a quarta, você vê na hora e conserta com uma edição. Depois de animado, o mesmo erro só aparece quando os clipes já estão na montagem.',
            'Na montagem, comece pela narração. Com a voz gravada, você descobre que a cena da cozinha precisa de seis segundos, e não de oito, e corta a imagem para servir à fala. O contrário, esticar a fala para cobrir a imagem, qualquer pessoa percebe.'
          ]
        }
      ],
      fica: 'Nenhum pedido devolve cinco minutos de história. O que existe são clipes de poucos segundos, feitos por um modelo que não se lembra do anterior, e quem costura é você: a mesma ficha, as mesmas fotos de referência, as cenas aprovadas em imagem parada antes de animar.',
      agora: 'Escreva a ficha de um personagem em três linhas, só com o que se enxerga: idade, cabelo, roupa, objeto. Cole a mesma ficha em dois pedidos de imagem, cada um numa conversa nova: “na feira, de manhã” e “na cozinha, à noite”. O que mudar no personagem entre as duas imagens é o que falta escrever na ficha.'
    },

    {
      id: 'm3-audio',
      t: 'Do áudio bagunçado ao texto útil',
      tema: 'Áudio e transcrição: do áudio bagunçado ao texto pronto',
      ic: 'onda',
      s: 'Transcrever, marcar as dúvidas e voltar do texto para a voz',
      abre: [
        '“Ouve aí o áudio da Bia e me diz o que ficou combinado.” O áudio tem sete minutos. Nos dois primeiros ela procura um lugar com sinal. A data da feira aparece no quarto, o orçamento no quinto, e a frase mais importante é dita bem na hora em que passa uma moto.',
        'Uma hora de conversa dá umas nove mil palavras, calculando 150 por minuto, uma estimativa usual para conversa. Ouvir tudo de novo toma outra hora. A IA põe tudo no papel em minutos, e a tentação é parar por aí.',
        'Só que fala transcrita continua sendo fala. Vem com “é…”, com “tipo”, com três assuntos misturados e com um “acho que foi mil e oitocentos” que, passado a limpo sem cuidado, vira mil e oitocentos. Boa parte desta lição trata desse “acho”.'
      ],
      cards: [
        {
          t: 'Do falatório à lista de decisões',
          p: [
            'O texto abaixo é a transcrição fiel de uma reunião curta sobre uma feira de bairro, palavra por palavra, do jeito que a máquina ouviu. Ainda não serve para mandar a ninguém.'
          ],
          w: 'switches',
          d: {
            resFirst: true,
            need: 4,
            items: [
              { t: 'Tirar hesitações', s: '“é…”, “tipo”, “né” e palavras repetidas' },
              { t: 'Pontuar e separar quem fala', s: 'O nome técnico é diarização: cada fala com o seu dono' },
              { t: 'Marcar o que ficou duvidoso', s: 'Nome, número e trecho que não deu para ouvir' },
              { t: 'Extrair decisões', s: 'O que foi decidido, quem faz, até quando' }
            ],
            out: (a, b, c, d) => {
              let L0 = [
                [
                  'Bia',
                  'é… então gente tipo a gente fechou o a feira pro dia pro dia 14 né',
                  'Então, gente, fechamos a feira para o dia 14.'
                ],
                [
                  'Rui',
                  'isso e… o orçamento ficou em tipo mil e oitocentos eu acho',
                  'O orçamento ficou em mil e oitocentos, eu acho.'
                ],
                ['Bia', 'beleza aí o o Caio vê o som até sexta né', 'O Caio vê o som até sexta.']
              ];
              const w = t => (c ? t.replace('mil e oitocentos', '<span class="warn">mil e oitocentos [confirmar]</span>') : t);
              const raw = L0.map(l => (a ? (b ? l[2] : l[2].toLowerCase().replace(/[.,]/g, '')) : l[1]));
              const tx = b
                ? raw
                    .map(
                      (t, i) =>
                        `<p style="margin-bottom:6px"><b>${L0[i][0]}:</b> ${w(a ? t : t.charAt(0).toUpperCase() + t.slice(1) + '.')}</p>`
                    )
                    .join('')
                : `<p>${w(raw.join(' '))}</p>`;
              return `<div class="stack"><div style="height:54px;display:flex;align-items:center;gap:3px" aria-hidden="true">${Array.from({ length: 48 }, (_, i) => `<i style="flex:1;border-radius:4px;height:${a && i % 7 === 3 ? 6 : 18 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 78}%;background:${b ? (i < 17 || i > 33 ? '#01CFB5' : '#FFC649') : '#6DB3FF'}"></i>`).join('')}</div><div class="paper">${tx}${d ? '<hr style="border:0;border-top:1px solid #C9D7EE;margin:10px 0"><b>Decisões</b><br>• Feira no dia 14<br>• Caio cuida do som até sexta<br>• Orçamento: R$ 1.800' + (c ? ' <span class="warn">[confirmar com Rui]</span>' : '') : ''}</div></div>`;
            }
          },
          faz: 'Ligue as quatro camadas, uma por vez, de cima para baixo.',
          veja: 'O falatório vai virando uma lista de decisões. Fique de olho no orçamento que o Rui deu de cabeça.',
          ok: [
            'Desligue a terceira camada e olhe a lista de decisões. O Rui disse “mil e oitocentos, eu acho”. Na lista aparece “R$ 1.800”, com cara de valor aprovado. Ninguém mentiu. A dúvida estava em duas palavrinhas, e resumir é justamente jogar palavrinhas fora.',
            'O remédio é pedir a marca antes do resumo: “assinale com [confirmar] todo nome, número ou data dito com hesitação ou que não deu para ouvir bem”. Peça também o minuto de cada fala e guarde a transcrição bruta. No dia em que alguém disser que nunca combinou aquilo, é por ela que vocês chegam ao trecho certo do áudio.'
          ]
        },
        {
          t: 'Como transcrever pelo celular',
          p: [
            'Áudio de WhatsApp, o próprio aplicativo transcreve de graça. Em <b>Configurações, Conversas</b>, ligue “Transcrição de mensagens de voz” e escolha português. Depois segure o dedo no áudio e toque em “Transcrever”. Em alguns aparelhos a opção não aparece.',
            'Para outra gravação, ou para pedir a lista de decisões, use o aplicativo do <b>Gemini</b>. Salve o áudio no celular, toque no +, escolha o arquivo e escreva: “Transcreva palavra por palavra e marque com [confirmar] o que ficou duvidoso”. A conta gratuita aceita até dez minutos de áudio por pedido.',
            'O que você controla mesmo é a gravação. O programa que transcreve pode ser leve ou grande, e o barulho em volta atrapalha os dois.'
          ],
          w: (el, done) => {
            const M = [
              ['Leve', 0.55],
              ['Médio', 0.26],
              ['Grande', 0.07]
            ];
            const T0 =
                'a palestra sobre recifes de coral começa às nove no auditório azul com a doutora Helena Prado e termina com perguntas'.split(
                  ' '
                ),
              ER = {
                palestra: 'pelestra',
                recifes: 'recibos',
                nove: 'nova',
                auditório: 'auditor',
                azul: 'a sul',
                doutora: 'doutora',
                Helena: 'Elena',
                Prado: 'brado',
                termina: 'termino',
                perguntas: 'pergunta',
                coral: 'curral'
              },
              ord = ['Prado', 'recifes', 'Helena', 'coral', 'auditório', 'nove', 'azul', 'perguntas', 'palestra', 'termina'];
            let m = 0,
              r = 20;
            const out = h('div.paper'),
              b = bars([['Acerto', 0]]),
              seen = new Set();
            let rz = false;
            const up = () => {
              const x = M[m],
                e = clamp(x[1] * (0.35 + r / 45), 0, 1),
                n = Math.round(e * ord.length),
                bad = new Set(ord.slice(0, n));
              out.innerHTML = T0.map(w => (bad.has(w) && ER[w] ? `<span class="bad">${ER[w]}</span>` : w)).join(' ');
              b.set([['Acerto', 100 - (n / T0.length) * 100, n > 4 ? 'var(--rose)' : n > 1 ? 'var(--yellow)' : 'var(--teal)']]);
              seen.add(m);
              falta(done, seen.size < 3 ? 3 - seen.size : rz ? '' : 'Falta mudar o ruído', 'tamanho de programa', 'tamanhos de programa');
              if (seen.size >= 3 && rz) done();
            };
            el.append(
              seg(
                M.map(x => x[0]),
                0,
                i => {
                  m = i;
                  up();
                },
                'Tamanho do programa que transcreve'
              ),
              range('Ruído do ambiente', {
                value: 20,
                fmt: v => (v < 25 ? 'sala silenciosa' : v < 60 ? 'cafeteria' : 'rua movimentada'),
                on: v => {
                  r = v;
                  rz = true;
                  up();
                }
              }),
              out,
              b,
              h('p.note', 'Simulação ilustrativa: os erros foram escolhidos para o exercício.')
            );
            up();
          },
          faz: 'Teste os três tamanhos de programa e aumente o ruído até a rua movimentada.',
          veja: 'As palavras marcadas são os erros. Descubra o que ajuda mais: trocar de programa ou gravar num lugar silencioso.',
          ok: [
            'Com o ruído no zero, o programa leve errou duas palavras. Com o ruído no máximo, o grande errou as mesmas duas. Neste exemplo, sair da rua valeu tanto quanto trocar de programa, e sair da rua é de graça: celular perto da boca, lugar quieto, uma pessoa por vez.',
            'Mande os nomes junto com o áudio: “aparecem Helena Prado, Rui e Caio”. “Auditório” o programa recupera pelo contexto, porque combina com palestra. Um sobrenome podia ser qualquer um.',
            'Se o Gemini recusar o arquivo do WhatsApp, que costuma vir no formato opus, tente o aplicativo do Gemini Notebook. Ele aceita esse formato e guarda a transcrição para você fazer perguntas.',
            'Pesquisadores que testaram em 2023 o {{Whisper}}, da OpenAI, encontraram em cerca de 1% dos trechos frases inteiras que ninguém tinha dito, mais comuns nas pausas longas. O modelo melhorou depois disso. Mesmo assim, em gravação importante, ouça os silêncios compridos.'
          ],
          deep: [
            'Quando o áudio não pode sair de casa',
            '<p>O Gemini recebe o seu áudio nos servidores do Google. Para a gravação de uma consulta ou de uma conversa delicada, existe outro caminho: o Whisper é gratuito e pode ser instalado no seu computador, sem mandar o áudio a ninguém.</p><p>Ele vem em seis tamanhos. O menor roda em máquina modesta, e o maior pede uma placa de vídeo com uns 10 GB de memória. Comece pelo que se chama turbo, que acerta quase tanto quanto o maior e é cerca de oito vezes mais rápido.</p><p>A instalação é feita digitando comandos e pede dois programas de apoio. Se você nunca fez isso, peça ao seu assistente o passo a passo para o seu computador. E avise o Whisper de que o áudio está em português, para ele não tentar adivinhar pelo começo e errar.</p>'
          ]
        },
        {
          t: 'Faça um texto virar conversa em áudio',
          p: [
            'O Gemini Notebook também faz a viagem contrária: recebe os seus PDFs e devolve duas vozes conversando sobre eles. Dá para apertar o botão e aceitar a primeira versão, mas o formato e o público que você informa mudam bastante o que sai. O material aqui é uma apostila sobre fotossíntese.'
          ],
          w: 'mix',
          d: {
            need: 4,
            axes: [
              { t: 'Formato', o: ['Aprofundado', 'Breve', 'Crítica', 'Debate'] },
              { t: 'Foco', o: ['Para revisar antes da prova', 'Para quem nunca viu o tema'] }
            ],
            out: (a, b) => {
              const D = [
                  [
                    'Hoje a gente vai destrinchar a fotossíntese. E a parte que mais cai é a fase clara, certo?',
                    'Certo. E o erro clássico é achar que o oxigênio vem do gás carbônico. Ele vem da água.'
                  ],
                  [
                    'Em dois minutos: luz, água e gás carbônico entram.',
                    'Açúcar e oxigênio saem. Se lembrar disso, você lembra do resto.'
                  ],
                  [
                    'O material explica bem as fases, mas não traz nenhum exercício.',
                    'E falta comparar com a respiração celular, que costuma cair junto.'
                  ],
                  [
                    'Eu defendo que a fase clara é a mais importante, porque gera a energia.',
                    'Discordo: sem o ciclo de Calvin, essa energia não vira açúcar.'
                  ]
                ][a],
                N = [
                  [
                    'Imagine que uma folha é uma cozinha movida a sol.',
                    'Gostei. E os ingredientes são água e ar. O prato pronto é o açúcar.'
                  ],
                  ['Plantas fazem comida com luz. É isso.', 'E, de brinde, soltam o oxigênio que a gente respira.'],
                  ['Para iniciantes, o texto usa siglas demais logo no começo.', 'Uma figura simples na página 1 resolveria.'],
                  ['Planta come terra? Muita gente acha que sim.', 'E é o contrário: quase toda a massa dela vem do ar.']
                ][a];
              return `<div class="bubs">${(b ? N : D).map((x, i) => `<div class="${i ? 'u' : ''}">${x}</div>`).join('')}</div>`;
            }
          },
          faz: 'Combine um formato com um público e leia quatro combinações.',
          veja: 'O material é sempre o mesmo. Compare por onde a conversa começa e o que ela deixa de explicar.',
          ok: [
            'A escolha que mais pesou foi a do público. Para quem nunca viu o tema, apareceu a folha que funciona como cozinha. Para quem vai fazer prova, apareceu o erro que derruba gente: o oxigênio vem da água, e não do gás carbônico.',
            'Use para o primeiro contato com um assunto ou para revisar no ônibus. Como fonte única é arriscado, porque para caber em dez minutos de conversa simpática as vozes deixam coisas de fora e não avisam quais. Um bom jeito de aproveitar é ouvir no caminho e, ao chegar, explicar o tema em voz alta sem consultar nada. Onde você travar é o trecho que precisa ler no original.'
          ],
          deep: [
            'Quando a voz é de alguém que você conhece',
            '<p>A técnica que dá voz a um PDF também imita a voz de uma pessoa a partir de uma gravação dela. Em dezembro de 2024, o FBI publicou um alerta sobre golpes com IA que inclui esse caso: a ligação chega com a voz de um filho ou de uma neta, conta uma urgência e pede dinheiro já.</p><p>A recomendação do alerta é bem caseira. Combine com a família uma palavra secreta, de preferência pessoalmente, e peça essa palavra quando alguém ligar em apuros. Sem ela, desligue e telefone para o número que você já tinha. Prestar atenção ao tom da voz também está na lista, só que no susto é difícil.</p>'
          ]
        }
      ],
      fica: 'Transcrever ficou fácil. O cuidado está no que se perde quando a fala é passada a limpo, e a primeira coisa a sumir é o “eu acho”. Peça sempre que a IA marque nome, número e data duvidosos, fique com o texto bruto e, se puder escolher onde gastar energia, gaste em gravar bem.',
      agora: 'Grave um minuto contando o que você fez ontem e cite um valor em dinheiro do qual não tem certeza. Transcreva e peça: “Tire as hesitações, mantenha meu jeito de falar e marque com [confirmar] o que foi dito com dúvida”. Veja se o valor voltou marcado.'
    }
  ],

  quiz: [
    {
      t: 'O casaco que muda de cor no fim',
      p: [
        'Dona Célia atravessa a feira de casaco amarelo, num clipe de oito segundos. Seis estão ótimos. Nos dois últimos o casaco vai ficando laranja. O vídeo tem mais três cenas com ela, e a entrega é hoje. O que você faz primeiro?'
      ],
      w: 'mcq',
      d: {
        o: [
          [
            'Gero de novo, pedindo “casaco perfeito, qualidade máxima”.',
            false,
            'São dois elogios. Nenhum diz ao modelo que o amarelo do começo tem de chegar ao fim, e você joga fora seis segundos bons.'
          ],
          [
            'Corto no sexto segundo e gero as outras cenas com a mesma ficha e a mesma foto dela.',
            true,
            'Seis segundos já são um plano longo. E é a referência que segura o casaco nas cenas que faltam.'
          ],
          [
            'Estendo o clipe, para a cor ter tempo de voltar.',
            false,
            'A extensão parte do último quadro, que já está laranja. O desvio vira o ponto de partida.'
          ],
          [
            'Peço no próximo clipe que ela use o mesmo casaco do anterior.',
            false,
            'O gerador não viu o clipe anterior. “O mesmo” não quer dizer nada para ele.'
          ]
        ]
      }
    }
  ]
});
