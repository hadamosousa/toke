/* Módulo 1: Fundamentos */
const COURSE = [];
const softmax = (l, T) => {
  const m = Math.max(...l),
    e = l.map(x => Math.exp((x - m) / T)),
    s = e.reduce((a, b) => a + b, 0);
  return e.map(x => x / s);
};
const TC = ['#B9F5EA', '#CFE0F8', '#FFE7AE', '#FFD5E3', '#D9F0C8'];
/* Tokenizador didático: junta palavras comuns e quebra as longas em pedaços frequentes */
const COMUM = new Set(
  'a o e é as os um uma de do da dos das em no na nos nas que se por para com não mais como mas foi ao ele ela eu você seu sua ou ser quando muito já só isso tudo bem dia casa vida tempo ano hoje café livro ideia the of and to in is it you that was for on are with as at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will way about many then them write would like so these her long make thing see him two has look more day could go come did'.split(
    ' '
  )
);
function tokenize(s) {
  const out = [];
  (s.match(/\s*[A-Za-zÀ-ÿ]+|\s*\d+|\s*[^\sA-Za-zÀ-ÿ\d]|\s+/g) || []).forEach(w => {
    const sp = (w.match(/^\s*/) || [''])[0],
      c = w.slice(sp.length);
    if (!c) {
      out.push(w);
      return;
    }
    if (/^\d+$/.test(c)) {
      c.match(/\d{1,3}/g).forEach((d, i) => out.push((i ? '' : sp) + d));
      return;
    }
    if (c.length <= 4 || COMUM.has(c.toLowerCase())) {
      out.push(w);
      return;
    }
    const suf = (c.match(
      /(mente|ções|ção|dade|ando|endo|indo|ados|idas|ável|ível|ismo|ista|inho|inha|ing|tion|ness|ment|able)$/i
    ) || [''])[0];
    let base = suf && c.length - suf.length >= 2 ? c.slice(0, -suf.length) : c;
    const parts = [];
    while (base.length > 5) {
      const n = base.length % 4 === 1 ? 3 : 4;
      parts.push(base.slice(0, n));
      base = base.slice(n);
    }
    if (base) parts.push(base);
    if (suf && c.length - suf.length >= 2) parts.push(suf);
    parts.forEach((p, i) => out.push((i ? '' : sp) + p));
  });
  return out;
}
const tokHTML = l =>
  `<div class="toks">${l.map((t, i) => `<span style="background:${TC[i % 5]}">${esc(t.replace(/\n/g, '↵').replace(/ /g, '·'))}</span>`).join('')}</div>`;

gloss({
  algoritmo: [
    'Algoritmo',
    'Uma sequência de passos que o computador segue, como uma receita. Pôr uma lista de nomes em ordem alfabética usa um algoritmo, e ninguém chamaria isso de IA.',
    'm1-oque'
  ],
  modelo: [
    'Modelo',
    'O arquivo que sobra depois do treino: uma montanha de números que, juntos, transformam uma entrada (sua pergunta) em uma saída (a resposta). O aplicativo é só a janela para falar com ele.',
    'm1-modelos'
  ],
  'modelo de linguagem': [
    'Modelo de linguagem',
    'Modelo treinado para continuar textos. O que responde no chatbot passou por mais uma etapa, em que pessoas o ensinaram a conversar. Em inglês a sigla é LLM.',
    'm1-funciona'
  ],
  parâmetro: [
    'Parâmetro',
    'Cada um dos números que o treino ajusta dentro do modelo. Sozinho não quer dizer nada. Os modelos de linguagem atuais têm bilhões deles, e é nesse conjunto que fica o que foi aprendido.',
    'm1-funciona'
  ],
  'rede neural': [
    'Rede neural',
    'Muitas contas simples ligadas em camadas: o resultado de uma alimenta a próxima. O nome veio de uma comparação com neurônios, mas a semelhança com um cérebro de verdade é pequena.',
    'm1-surgiu'
  ],
  transformer: [
    'Transformer',
    'O desenho de rede neural usado por quase todos os chatbots atuais. Em português seria “transformador”, mas ninguém traduz.',
    'm1-surgiu'
  ],
  atenção: [
    'Atenção',
    'A conta que decide quanto cada palavra pesa na leitura das outras. Em “a chave não entrou na fechadura porque estava torta”, é ela que liga “torta” a “chave”.',
    'm1-surgiu'
  ],
  'placa de vídeo': [
    'Placa de vídeo (GPU)',
    'A peça que desenha a imagem na tela do computador, fazendo milhares de contas simples ao mesmo tempo. Treinar IA pede o mesmo tipo de esforço, e por isso esses chips viraram objeto de disputa.',
    'm1-surgiu'
  ],
  temperatura: [
    'Temperatura',
    'O ajuste que diz quanto o sorteio pode se afastar da palavra mais provável. Nos aplicativos ele quase nunca aparece. Quem programa usa baixa para copiar dados de uma nota fiscal e alta para ter ideias de nome.',
    'm1-funciona'
  ],
  rlhf: [
    'RLHF (ajuste com feedback humano)',
    'Sigla em inglês para aprendizado por reforço com feedback humano. Avaliadores comparam respostas, um segundo modelo aprende o gosto deles, e o principal é treinado para tirar nota alta com esse segundo.',
    'm1-funciona'
  ],
  token: [
    'Token',
    'Pedaço de texto que o modelo lê como uma peça só. “Casa” costuma caber em um; “borracharia” pede quatro. Limites de uso e preços são contados nessa moeda.',
    'm1-tokens'
  ],
  tokenizador: [
    'Tokenizador',
    'O programa que corta o texto em tokens antes de o modelo ver qualquer coisa. Cada empresa tem o seu, e a mesma frase dá contagens diferentes em cada uma.',
    'm1-tokens'
  ],
  contexto: [
    'Janela de contexto',
    'O máximo de texto que o modelo considera de uma vez, somando a conversa, os arquivos, as instruções e a própria resposta. É medida em tokens.',
    'm1-contexto'
  ],
  api: [
    'API',
    'A porta de serviço por onde um programa conversa com outro. É por ela que o site de uma loja usa um modelo de IA sem que você abra nenhum chatbot.',
    'm1-tokens'
  ],
  'modelo aberto': [
    'Modelo aberto',
    'Modelo cujos parâmetros a empresa publica para quem quiser baixar. Com um computador à altura, dá para rodar em casa, sem internet.',
    'm1-modelos'
  ],
  'modelo de raciocínio': [
    'Modelo de raciocínio',
    'Modelo treinado para escrever um rascunho antes de responder. Vai melhor em matemática, lógica e planejamento, e demora mais.',
    'm1-esforco'
  ],
  esforço: [
    'Esforço de raciocínio',
    'O ajuste que diz ao modelo quanto ele pode rascunhar antes da resposta. Em inglês, reasoning effort.',
    'm1-esforco'
  ]
});

COURSE.push({
  id: 'm1',
  t: 'O que acontece depois do Enter',
  s: 'O caminho da sua pergunta até a resposta',
  abre: [
    'Você escreve uma pergunta, aperta Enter e, dois segundos depois, aparece uma resposta em bom português. Entre uma coisa e outra acontece muita conta e quase nada do que se costuma imaginar. Ninguém abriu uma enciclopédia. Não havia uma frase pronta esperando do outro lado.',
    'As sete lições desta unidade acompanham uma mensagem comum: “Cancelaram meu voo. Escreva um e-mail pedindo o reembolso.” Primeiro, que tipo de programa vai recebê-la e de onde ele veio. Depois, como ele escreve a resposta, em que pedaços corta a sua frase e o que mais tem à vista na hora de responder. Por último, qual modelo pega o serviço e quanto tempo passa pensando.',
    'Dá para usar IA sem saber nada disso, como se dirige sem entender de motor. O conhecimento faz falta no dia em que o carro começa a fazer um barulho estranho.'
  ],
  cor: '#01CFB5',
  ic: 'aneis',
  lessons: [
    {
      id: 'm1-oque',
      t: 'O que cabe na palavra IA',
      tema: 'O que é a IA?',
      ic: 'aneis',
      s: 'Ensine uma máquina a separar frutas e descubra por que ela erra',
      abre: [
        'Tente escrever uma regra que separe maçãs de limões. “Se for vermelho, é maçã” funciona até alguém trazer uma maçã verde. “Se for verde, é limão” cai na mesma maçã. Você remenda a regra, aparece outra exceção, e em meia hora a lista está enorme e ainda erra.',
        'Uma criança de três anos resolve isso sem lista nenhuma. Alguém mostrou umas frutas, disse os nomes, e ela pegou o jeito.',
        'Já nos anos 1950 havia gente tentando fazer o computador aprender como a criança. Demorou décadas para funcionar bem, mas é esse caminho que está por trás de quase tudo o que hoje se chama de IA. O quadro a seguir aprende desse jeito, com maçãs e limões. Ele vai errar, e você vai ver por quê.'
      ],
      cards: [
        {
          t: 'Ensine a máquina a separar frutas',
          p: [
            'De cada fruta, a máquina recebe só dois números: a cor, que uma câmera mede de 0 (verde) a 100 (vermelha), e o peso, medido por uma balança. O gosto azedo, que para você resolveria tudo, fica de fora, porque nenhum dos dois aparelhos sente gosto.',
            'Ela começa com quatro exemplos, duas maçãs e dois limões, marcados no mapa abaixo dos botões. Quanto mais à direita, mais pesada a fruta; quanto mais alto, mais vermelha. A fruta nova entra como “?”, e a máquina aposta no que estiver mais perto.'
          ],
          w: (el, done) => {
            /* cada fruta: peso em gramas, cor de 0 (verde) a 100 (vermelha), 0 = maçã e 1 = limão */
            const INI = [
                [150, 90, 0],
                [178, 80, 0],
                [78, 12, 1],
                [102, 22, 1]
              ],
              FILA = [
                [192, 92, 0],
                [164, 18, 0],
                [152, 26, 0],
                [114, 30, 1]
              ],
              NOME = ['maçã', 'limão'];
            let P = [...INI],
              n = 0,
              at = FILA[0],
              dita = false;
            const X = g => (g - 40) / 200;
            const pred = ([g, c]) => {
              let a = 0,
                b = 0;
              for (const [pg, pc, k] of P) {
                const w = 1 / ((X(g) - X(pg)) ** 2 + ((c - pc) / 100) ** 2 + 0.0025);
                b += w;
                if (k) a += w;
              }
              return a / b;
            };
            const tom = c => `hsl(${Math.round(84 - c * 1.02)} ${Math.round(62 + c * 0.12)}% ${Math.round(46 + c * 0.04)}%)`;
            const desenho = ([, c, k]) =>
              `<svg viewBox="0 0 80 80" role="img" aria-label="Uma fruta ${c > 60 ? 'vermelha' : 'verde'}">${
                k
                  ? `<path d="M6 44c3-3 5-4 8-8 6-12 18-18 30-16 13 2 21 10 24 18 2 3 5 4 7 6-3 2-5 4-7 7-5 10-15 16-27 15-13 0-22-6-27-15-2-3-5-5-8-7z" style="fill:${tom(c)}"/><path d="M24 36c4-6 10-9 17-9" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>`
                  : `<path d="M40 24c-7-6-29-5-29 18 0 17 12 30 21 30 4 0 5-2 8-2s4 2 8 2c9 0 21-13 21-30 0-23-22-24-29-18z" style="fill:${tom(c)}"/><path d="M40 25c0-7 2-12 7-16" fill="none" stroke="#8A5A33" stroke-width="5" stroke-linecap="round"/><path d="M46 17c4-7 12-8 17-6-2 6-9 10-17 6z" fill="#01CFB5"/><path d="M20 42c0-6 4-10 9-11" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>`
              }</svg>`;
            const ponto = (g, x, y, [, c, k], r) => {
              g.beginPath();
              if (k) g.ellipse(x, y, r * 1.35, r * 0.9, 0, 0, 7);
              else {
                g.arc(x - r * 0.32, y, r * 0.82, 0, 7);
                g.arc(x + r * 0.32, y, r * 0.82, 0, 7);
              }
              g.strokeStyle = '#fff';
              g.lineWidth = 5;
              g.stroke();
              g.fillStyle = tom(c);
              g.fill();
              if (!k) {
                g.beginPath();
                g.moveTo(x, y - r * 0.7);
                g.lineTo(x + 3, y - r * 1.5);
                g.strokeStyle = '#fff';
                g.lineWidth = 3;
                g.stroke();
              }
            };
            const mapa = cv(0.6, (g, W, H) => {
              const l = 26,
                b = 26,
                w = W - l,
                alt = H - b,
                N = 26,
                M = 15,
                px = v => l + X(v) * w,
                py = c => alt * (0.94 - (c / 100) * 0.86);
              for (let i = 0; i < N; i++)
                for (let j = 0; j < M; j++) {
                  const v = pred([40 + ((i + 0.5) / N) * 200, ((0.94 - (j + 0.5) / M) / 0.86) * 100]);
                  g.fillStyle = `rgba(${v < 0.5 ? '236,72,125' : '164,222,70'},${0.12 + Math.abs(v - 0.5) * 0.85})`;
                  g.fillRect(l + (i * w) / N, (j * alt) / M, w / N - 1, alt / M - 1);
                }
              g.fillStyle = '#DCE7FA';
              g.font = '600 13px system-ui';
              g.fillText('leve', l, H - 8);
              g.textAlign = 'center';
              g.fillText('peso na balança', l + w / 2, H - 8);
              g.textAlign = 'right';
              g.fillText('pesada', W - 2, H - 8);
              g.save();
              g.translate(15, alt);
              g.rotate(-Math.PI / 2);
              g.textAlign = 'left';
              g.fillText('verde', 0, 0);
              g.textAlign = 'right';
              g.fillText('vermelha', alt, 0);
              g.restore();
              g.textAlign = 'left';
              P.forEach(p => ponto(g, px(p[0]), py(p[1]), p, 9));
              if (dita) return;
              /* a fruta nova: das duas medidas sai o lugar dela no mapa */
              const x = px(at[0]),
                y = py(at[1]);
              g.strokeStyle = '#fff';
              g.lineWidth = 2.5;
              g.setLineDash([5, 5]);
              g.beginPath();
              g.moveTo(l, y);
              g.lineTo(x, y);
              g.lineTo(x, alt);
              g.stroke();
              g.setLineDash([]);
              g.beginPath();
              g.arc(x, y, 16, 0, 7);
              g.fillStyle = '#fff';
              g.fill();
              g.fillStyle = '#00205B';
              g.font = '800 19px Montserrat,system-ui';
              g.textAlign = 'center';
              g.fillText('?', x, y + 7);
              g.textAlign = 'left';
            });
            const fruta = h('div.fruta'),
              med = h('div'),
              f = fb(),
              pe = h('div.row');
            const certeza = v => Math.round(Math.max(v, 1 - v) * 100);
            const mostra = () => {
              const v = pred(at),
                k = +(v > 0.5);
              fruta.innerHTML = desenho(at);
              med.replaceChildren(
                bars([
                  ['Cor', at[1], tom(at[1]), nf(at[1])],
                  ['Peso', X(at[0]) * 100, 'var(--sky)', at[0] + ' g']
                ])
              );
              f.say(
                `<span>Pelos dois números, a máquina aposta em <b>${NOME[k]}</b>, com ${certeza(v)}% de certeza. O que é, de verdade?</span>`
              );
              pe.replaceChildren(
                ...NOME.map((t, i) => h('button.btn.sm', { onclick: () => diz(i, k) }, 'É ' + t)),
                ...(n > FILA.length ? [h('button.btn.sm.ghost', { onclick: zera }, 'Recomeçar')] : [])
              );
              mapa.redraw();
              falta(done, FILA.length - n, 'fruta');
            };
            const diz = (r, palpite) => {
              const [, c, k] = at,
                verdeMaca = !k && c < 60;
              P.push([at[0], c, r]);
              dita = true;
              n++;
              f.say(
                `<span>${
                  r !== k
                    ? `Você ensinou errado, e ela acreditou: guardou ${k ? 'esse limão' : 'essa maçã'} como exemplo de <b>${NOME[r]}</b>. Veja a mancha que isso abriu no mapa.`
                    : palpite !== r
                      ? verdeMaca
                        ? 'Ela errou porque só conhecia limão verde. Com a sua correção, a região de maçã cresceu até o canto das <b>verdes e pesadas</b>.'
                        : `Ela errou, você corrigiu, e aquele pedaço do mapa mudou de cor para <b>${NOME[r]}</b>.`
                      : verdeMaca
                        ? 'Desta vez ela <b>acertou uma maçã verde</b>. Ninguém escreveu uma regra nova: bastou o exemplo que você deu antes.'
                        : `Acertou. A fruta virou mais um exemplo de <b>${NOME[r]}</b>, e a certeza dela naquele canto aumentou.`
                }</span>`,
                r === k ? 'y' : 'n'
              );
              const proxima = h(
                'button.btn.sm',
                {
                  onclick: () => {
                    at = FILA[n] || nova();
                    dita = false;
                    S.tick();
                    mostra();
                    pe.firstChild.focus({ preventScroll: true });
                  }
                },
                'Próxima fruta'
              );
              r === k ? S.ok() : S.no();
              const foco = pe.contains(document.activeElement);
              pe.replaceChildren(proxima);
              foco && proxima.focus({ preventScroll: true });
              mapa.redraw();
              falta(done, FILA.length - n, 'fruta');
              if (n >= FILA.length) done();
            };
            /* depois das quatro, as frutas são sorteadas */
            const nova = () => {
              const k = +(sorte() < 0.5),
                a = sorte(),
                c = sorte();
              return k ? [Math.round(62 + a * 58), Math.round(5 + c * 28), 1] : [Math.round(138 + a * 76), Math.round(sorte() < 0.45 ? 8 + c * 22 : 68 + c * 28), 0];
            };
            const zera = () => {
              P = [...INI];
              n = 0;
              at = FILA[0];
              dita = false;
              mostra();
            };
            el.append(
              h('div.bancada', fruta, h('div.stack', { style: { gap: '6px' } }, h('span.lab', 'O que a câmera e a balança medem'), med)),
              f,
              pe,
              mapa,
              h('p.note', {
                html: '<i class="cor" style="background:#EC487D"></i> aqui ela responderia maçã &nbsp; <i class="cor" style="background:#A4DE46"></i> aqui, limão. Pesos e cores inventados para o exercício.'
              })
            );
            mostra();
          },
          faz: 'Diga à máquina o que é cada fruta, tocando em “É maçã” ou “É limão”. São quatro, uma por vez.',
          veja: 'Antes de você responder, ela sempre dá um palpite. Compare o palpite da primeira maçã verde com o da segunda.',
          ok: [
            'Em nenhum momento alguém escreveu “se for vermelho, é maçã”. Você deu exemplos, e a fronteira entre maçã e limão apareceu a partir deles. A maçã verde só parou de dar problema depois que a máquina viu uma. O nome disso é <b>aprendizado de máquina</b>: em vez de programar a regra, programa-se um jeito de encontrá-la nos dados. O que fica pronto depois dos exemplos se chama {{modelo}}, palavra que aparece no curso inteiro.',
            'Agora estrague de propósito. Continue em “Próxima fruta” e responda três vezes trocado. A fronteira se entorta para acomodar os exemplos errados. A máquina não desconfia de você, porque os exemplos são tudo o que ela conhece do mundo.',
            'Com gente, o mesmo defeito sai caro. Em 2018, a Reuters contou que a Amazon havia abandonado um sistema de triagem que baixava a nota de currículos com a palavra “feminino”, como em “capitã do clube feminino de xadrez”. Ele tinha aprendido com dez anos de currículos recebidos pela empresa, a maioria de homens.'
          ],
          deep: [
            'A conta por trás das cores',
            '<p>Para pintar cada quadradinho, o programa mede a distância até todas as frutas e dá mais voz às que estão perto. Se as vizinhas são quase todas maçãs, o lugar fica rosado. A certeza que aparece junto do palpite é essa votação em porcentagem. É um método antigo, parente do que os livros chamam de vizinhos mais próximos, e cabe em cinco linhas de código.</p><p>Um {{modelo de linguagem}} não funciona por vizinhança. Ele guarda o que aprendeu em bilhões de {{parâmetros|parâmetro}}, números ajustados um pouquinho a cada exemplo. O que os dois têm em comum é o ponto de partida: ninguém escreveu a regra.</p>'
          ]
        },
        {
          t: 'As palavras que todo mundo mistura',
          p: [
            'Uma mesma notícia costuma falar em “inteligência artificial” no título, em “{{algoritmo}}” no segundo parágrafo e em “ChatGPT” na legenda da foto, como se fosse tudo a mesma coisa. São categorias, uma dentro da outra, como fruta, cítrico e limão.'
          ],
          w: (el, done) => {
            const D = [
              [
                'Inteligência artificial',
                'Qualquer programa que faz algo que, numa pessoa, chamaríamos de inteligente. Vale até para sistemas feitos só de regras escritas à mão, sem aprender nada.',
                'O computador que venceu Kasparov no xadrez em 1997; os adversários de um videogame.'
              ],
              [
                'Aprendizado de máquina',
                'Aqui só entra quem aprendeu com exemplos, como o seu quadro de frutas. Ninguém escreveu a regra final, e às vezes ninguém sabe dizer qual é.',
                'Filtro de spam, previsão de demanda, recomendação de filmes.'
              ],
              [
                'Aprendizado profundo',
                'Aprendizado de máquina feito com {{redes neurais|rede neural}} de muitas camadas. Numa foto, as primeiras camadas percebem bordas, as do meio percebem olhos e rodas, e as últimas, um rosto ou um carro.',
                'Reconhecer rostos, transcrever fala, traduzir idiomas.'
              ],
              [
                'IA generativa',
                'Modelos que, de tanto ver exemplos, conseguem produzir mais um: um texto, uma imagem, uma música, um trecho de código que não existia antes do seu pedido.',
                'Claude, ChatGPT, Gemini, geradores de imagem.'
              ]
            ];
            const seen = new Set(),
              R = [148, 112, 78, 44],
              C = ['#1A4C97', '#2C6CBE', '#0B8978', '#01CFB5'],
              box = h(
                'div.box',
                { 'aria-live': 'polite', style: { minHeight: '150px' } },
                h('p.note', 'A explicação de cada círculo aparece aqui.')
              );
            const s = frag(
              `<svg viewBox="0 0 320 306" style="width:min(100%,360px);margin:0 auto" role="group" aria-label="Quatro círculos aninhados">${R.map((r, i) => `<g role="button" tabindex="0" aria-label="${D[i][0]}" data-i="${i}" style="cursor:pointer"><circle cx="160" cy="${302 - r}" r="${r}" fill="${C[i]}" stroke="#fff" stroke-opacity="0" stroke-width="5"/><text x="160" y="${302 - 2 * r + (i === 3 ? 46 : 23)}" text-anchor="middle" fill="${i === 3 ? '#00173F' : '#fff'}" font-family="Montserrat,system-ui" font-weight="700" font-size="${i === 3 ? 11.5 : 12.5}">${['Inteligência artificial', 'Aprendizado de máquina', 'Aprendizado profundo', 'IA generativa'][i]}</text></g>`).join('')}</svg>`
            );
            $$('g', s).forEach(g => {
              const go = () => {
                const i = +g.dataset.i;
                $$('circle', s).forEach((c, j) => c.setAttribute('stroke-opacity', i === j ? 1 : 0));
                box.innerHTML = `<h3 style="font-size:1.1rem;margin-bottom:6px">${D[i][0]}</h3><p>${rich(D[i][1])}</p><p class="note" style="margin-top:8px"><b>Exemplos:</b> ${D[i][2]}</p>`;
                seen.add(i);
                S.tick();
                falta(done, 4 - seen.size, 'círculo');
                if (seen.size === 4) done();
              };
              g.onclick = go;
              g.onkeydown = e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  go();
                }
              };
            });
            el.append(s, box);
            falta(done, 4, 'círculo');
          },
          faz: 'Toque nos quatro círculos, um por vez, do maior para o menor.',
          veja: 'Cada um traz a condição para um programa caber ali. Acompanhe como ela vai ficando mais exigente.',
          ok: [
            'O filtro de spam do seu e-mail mora no segundo círculo há mais de vinte anos. Aprendeu com montanhas de mensagens marcadas como lixo e nunca escreveu uma linha: só cola uma etiqueta. O Claude e o ChatGPT ficam no círculo menor, porque devolvem algo que não estava em lugar nenhum antes de você pedir.',
            'Por isso a frase “a empresa usa IA” diz muito pouco. Pode ser um chatbot instalado na semana passada ou uma previsão de estoque que roda quieta desde 2010.'
          ],
          deep: [
            'Quanta gente já usa',
            '<p>O AI Index 2026, relatório anual da Universidade Stanford, estima que a IA generativa chegou a cerca de 53% da população em três anos, mais depressa que o computador pessoal e que a internet. Entre organizações, o uso de algum tipo de IA passou de 78% em 2024 para 88% em 2025.</p><p>O segundo número pede cuidado. “Algum tipo de IA” é o círculo de fora: um banco que prevê fraude há quinze anos entra na conta ao lado de quem abriu um chatbot ontem.</p>'
          ]
        },
        {
          t: 'Cada tipo erra de um jeito',
          p: [
            'Saber o que um sistema faz ajuda a adivinhar onde ele vai falhar. O programa de regras tropeça no caso que ninguém previu. O que faz previsões acerta na maioria e erra uma parte, sempre. O que gera pode escrever, com toda a calma, uma coisa que nunca aconteceu.'
          ],
          w: 'sort',
          d: {
            zones: [
              { id: 'r', t: 'Segue regras', s: 'Alguém escreveu o “se… então”' },
              { id: 'p', t: 'Prevê ou classifica', s: 'Aprendeu com dados, devolve um rótulo ou número' },
              { id: 'g', t: 'Gera algo novo', s: 'Cria texto, imagem, som ou código' }
            ],
            items: [
              {
                t: 'Alarme que toca às 7h',
                z: 'r',
                why: 'Nada foi aprendido: é uma regra fixa de horário.',
                no: 'Ele acerta todo dia, e isso engana. Ninguém o treinou com exemplos nem ele cria nada: alguém digitou 7h.'
              },
              {
                t: 'Banco que barra compra suspeita',
                z: 'p',
                why: 'O modelo aprendeu com milhões de transações e estima a chance de fraude.',
                no: 'Uma lista escrita à mão ficaria velha em uma semana, e nada novo é criado aqui. Ele compara a compra com milhões de outras e devolve uma nota de suspeita.'
              },
              {
                t: 'Assistente que escreve um convite',
                z: 'g',
                why: 'O texto não existia antes. O modelo compôs palavra por palavra.',
                no: 'Quem segue regras devolveria sempre o mesmo convite. Quem prevê devolveria uma etiqueta ou um número. Aqui saiu um texto que não existia.'
              },
              {
                t: 'App que sugere a próxima música',
                z: 'p',
                why: 'Ele prevê o que você tende a ouvir. A música já existia.',
                no: 'A lista é nova, mas as músicas já estavam prontas. O que ele fez foi calcular quais você deve querer ouvir, a partir do que já ouviu.'
              },
              {
                t: 'Planilha com fórmula SE()',
                z: 'r',
                why: 'É o “se… então” em estado puro.',
                no: 'Planilha parece esperta, mas SE() faz sempre o que você escreveu, e nenhum dado muda isso.'
              },
              {
                t: 'Ferramenta que cria um logotipo',
                z: 'g',
                why: 'Gera uma imagem nova a partir da sua descrição.',
                no: 'Ela não escolhe um desenho de um catálogo nem obedece a uma receita fixa: a imagem é feita na hora, a partir da sua frase.'
              }
            ]
          },
          faz: 'Leve cada um dos seis exemplos ao grupo que descreve o que ele faz. Arraste, ou toque na peça e depois no grupo.',
          veja: 'Todos se anunciam como inteligentes. A explicação de cada encaixe mostra o que separa um do outro.',
          ok: [
            'Se o alarme não tocou, existe um motivo, e dá para abrir o programa e encontrá-lo. No banco a conversa é outra: ninguém aponta a linha que barrou a sua compra, só dá para dizer que ela se parecia com fraudes antigas. Quem desenhou o sistema sabia que ele erraria uma parte das vezes, e por isso você recebe aquela mensagem perguntando se foi você.',
            'No texto gerado não há nota de suspeita nem mensagem perguntando se foi você. O erro chega no meio da frase, e quem lê é que precisa achá-lo. A unidade 4 ensina onde procurar.'
          ]
        }
      ],
      fica: 'Durante décadas, programar foi escrever a regra. No aprendizado de máquina, alguém junta os exemplos e o programa encontra a regra sozinho, com os defeitos que os exemplos tiverem. A IA generativa é um caso particular disso: viu tanto texto que consegue continuar qualquer um.',
      agora: 'Pense em três aplicativos que você usou hoje e tente dizer se cada um segue regras, prevê ou gera. É provável que algum faça mais de uma coisa. Um aplicativo de mapas, por exemplo, calcula o caminho com regras e prevê o trânsito com dados.'
    },

    {
      id: 'm1-surgiu',
      t: 'Um século de tentativas até o ChatGPT',
      tema: 'Como surgiu?',
      ic: 'linha',
      s: 'Por que uma ideia de 1906 só foi dar certo agora',
      abre: [
        'Nos anos 1960, no MIT, a secretária do professor Joseph Weizenbaum começou a conversar com um programa que ele tinha escrito. Depois de poucas mensagens, pediu que ele saísse da sala. Queria continuar a sós. E ela sabia que era um programa.',
        'ELIZA, como se chamava, não aprendia nada. Procurava palavras conhecidas na frase da pessoa e devolvia uma pergunta preparada. Quem escrevesse “os homens são todos iguais” recebia um “em que sentido?” e, na maioria das vezes, continuava falando.',
        'Sessenta anos depois, o programa que recebe a mensagem do voo cancelado escreve um e-mail inteiro que ninguém preparou. Entre um e outro há ideias que foram dadas como mortas e voltaram quando apareceram exemplos de sobra e máquina para processá-los.'
      ],
      cards: [
        {
          t: 'De 1906 até hoje em oito paradas',
          p: [
            'A primeira parada é um matemático russo contando vogais num romance. A última é o aplicativo do seu celular.',
            'Nos anos 1960, alguém escreve à mão tudo o que a máquina deve responder. De 2012 em diante, a máquina tira isso de exemplos, e a quantidade deles não para de crescer.'
          ],
          w: 'time',
          d: {
            items: [
              {
                y: '1906',
                t: 'Cadeias de Markov',
                d: 'O russo Andrey Markov estuda sequências em que o próximo passo depende do anterior. Em 1913 testa a ideia num romance de Púchkin: separa 20 mil letras em vogais e consoantes e mostra que uma dá pistas da seguinte. É o avô do teclado que completa a sua frase.'
              },
              {
                y: '1950 a 1956',
                t: 'A pergunta e o nome',
                d: 'Alan Turing troca “máquinas podem pensar?” por um jogo: se, conversando por escrito, você não distingue a máquina de uma pessoa, que motivo sobra para negar que ela pensa? Seis anos depois, uma oficina de verão nos Estados Unidos batiza a área de inteligência artificial e aposta que a inteligência cabe em regras precisas.'
              },
              {
                y: '1966',
                t: 'ELIZA conversa',
                d: 'É o programa da secretária, publicado por Weizenbaum naquele ano. Ele se assustou com a facilidade com que as pessoas se abriam para algumas linhas de código e passou boa parte da vida alertando contra isso.'
              },
              {
                y: '2012',
                t: 'Redes neurais profundas decolam',
                d: 'Num concurso de reconhecer imagens, a rede AlexNet fica com 15,3% de erro. A segunda colocada, com 26,2%. Redes neurais existiam havia décadas; faltavam fotos etiquetadas aos milhões e placas de videogame para fazer a conta.'
              },
              {
                y: '2015',
                t: 'Modelos de difusão',
                d: 'Estraga-se uma foto com chiado, aos poucos, e o modelo treina para desfazer o estrago. Depois ele recebe só o chiado e “restaura” uma imagem que nunca existiu. A unidade 3 mostra isso acontecendo.'
              },
              {
                y: '2017',
                t: 'Transformer',
                d: 'Oito pesquisadores do Google publicam “Attention Is All You Need”, artigo sobre tradução automática com título inspirado nos Beatles. A proposta é ler todas as palavras ao mesmo tempo e pesar quais importam para quais.'
              },
              {
                y: '2022',
                t: 'O ChatGPT populariza a conversa',
                d: 'Em 30 de novembro, a OpenAI põe uma caixa de texto na frente de um modelo ajustado com avaliação humana. O banco UBS estimou 100 milhões de usuários por mês já em janeiro.'
              },
              {
                y: 'Hoje',
                t: 'Modelos que veem, ouvem e agem',
                d: 'O mesmo modelo lê texto, foto e áudio, rascunha antes de responder e usa ferramentas: abre páginas, faz contas, mexe em arquivos. É um desses que vai receber a mensagem do voo.'
              }
            ]
          },
          faz: 'Toque em “Avançar no tempo” sete vezes, de 1906 até hoje. Também dá para puxar a cena para o lado.',
          veja: 'Em cada data, procure de onde a máquina tirou o que sabe: de regras escritas à mão ou de exemplos.',
          ok: [
            'Quase nada ali era novo quando deu certo. Markov já previa o próximo passo olhando o anterior. As redes neurais passaram décadas sendo a ideia em que ninguém queria pôr dinheiro. O que mudou, segundo um bom resumo do MIT News, foi a quantidade de dados e a complexidade do que se tenta gerar: adivinhar a próxima vogal de um romance e escrever a próxima frase de um e-mail são o mesmo tipo de problema, em tamanhos muito diferentes.',
            'Isso ajuda a ler notícia. Quando anunciarem uma IA inédita, procure o que cresceu: os exemplos, a máquina ou o jeito de usar.'
          ],
          deep: [
            'Quando a IA saiu de moda',
            '<p>Em julho de 1958, a Marinha americana apresentou o perceptron, uma {{rede neural}} rudimentar. O New York Times descreveu o embrião de um computador que, segundo se esperava, um dia andaria, falaria, enxergaria, se reproduziria e teria consciência de existir. Era um programa rodando num computador da IBM.</p><p>Quando os resultados não vieram, governos e empresas cortaram a verba. O pior período, a partir do fim dos anos 1980, ganhou o apelido de “inverno da IA”, e quem estudava redes neurais evitava dizer isso em voz alta.</p><p>A ideia estava certa e chegou cedo demais: faltavam exemplos e faltava máquina. Vale o cuidado no sentido contrário também. O entusiasmo de hoje usa quase as mesmas palavras de 1958, e parte do que se promete agora vai demorar bem mais do que o anúncio diz.</p>'
          ]
        },
        {
          t: 'Como ela descobre quem é “ele”',
          p: [
            '“O troféu não coube no baú porque ele era grande.” Ele quem? Você respondeu antes de terminar de ler. Troque “grande” por “pequeno” e o “ele” muda de dono, sem que a gramática da frase tenha mudado em nada.',
            'Um programa que continua textos precisa resolver isso antes de escolher a palavra seguinte. Para isso, calcula quanto cada palavra da frase ajuda a entender as outras. Esse cálculo de pesos se chama {{atenção}}, e aqui aparece em forma de fios.'
          ],
          w: (el, done) => {
            const base = ['O', 'troféu', 'não', 'coube', 'no', 'baú', 'porque', 'ele', 'era'],
              fin = ['grande', 'pequeno'],
              /* quanto cada palavra pesa na hora de decidir quem é “ele” */
              peso = [
                [0, 0.62, 0, 0.1, 0, 0.12, 0, 0, 0, 0.16],
                [0, 0.12, 0, 0.1, 0, 0.62, 0, 0, 0, 0.16]
              ],
              diz = [
                [
                  'O fio grosso também foi para o <b>troféu</b>. Quando uma coisa não cabe porque é grande, a grande é a que ia entrar.',
                  'O modelo foi para o outro lado: o fio grosso saiu para o <b>troféu</b>. Quando uma coisa não cabe porque é grande, a grande é a que ia entrar.'
                ],
                [
                  'O fio grosso também foi para o <b>baú</b>. Mudou uma palavra no fim da frase, e o “ele” trocou de dono.',
                  'O modelo foi para o outro lado: o fio grosso saiu para o <b>baú</b>. Se o problema é ser pequeno, pequeno é o lugar onde a coisa ia entrar.'
                ]
              ];
            let end = 0;
            const viu = [null, null];
            const box = h('div', { style: { position: 'relative' } }),
              line = h('div.frase'),
              svg = frag(
                '<svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible"></svg>'
              ),
              f = fb();
            box.append(svg, line);
            const paint = () => {
              const w = viu[end] == null ? null : peso[end],
                ch = [...line.children],
                o = box.getBoundingClientRect(),
                A = ch[7].getBoundingClientRect();
              svg.innerHTML = '';
              w &&
                w.forEach((v, j) => {
                  if (!v) return;
                  const B = ch[j].getBoundingClientRect(),
                    x1 = A.left + A.width / 2 - o.left,
                    y1 = A.top - o.top,
                    x2 = B.left + B.width / 2 - o.left,
                    y2 = B.top - o.top,
                    t = Math.min(y1, y2) - 14 - Math.min(26, Math.abs(x1 - x2) * 0.2);
                  svg.insertAdjacentHTML(
                    'beforeend',
                    `<path d="M${x1} ${y1}C${x1} ${t} ${x2} ${t} ${x2} ${y2}" fill="none" stroke="#FFC649" stroke-linecap="round" stroke-width="${1.5 + v * 15}" opacity="${0.4 + v}"/>`
                  );
                });
            };
            const draw = () => {
              line.replaceChildren(
                ...[...base, fin[end]].map((t, i) =>
                  i === 1 || i === 5
                    ? h('button.chip', { 'aria-pressed': String(viu[end] != null && (i === 1) === !end), onclick: () => responde(i) }, t)
                    : h('span' + (i === 7 ? '.ele' : i === 9 ? '.fim' : ''), t)
                )
              );
              f.say(
                viu[end] == null
                  ? `<span>Se o problema é ser <b>${fin[end]}</b>, quem é “ele”? Toque no troféu ou no baú.</span>`
                  : `<span>${diz[end][viu[end]]}</span>`,
                viu[end] == null ? '' : 'y'
              );
              paint();
              falta(done, viu.filter(x => x == null).length, 'final', 'finais');
            };
            const responde = i => {
              const foco = document.activeElement === line.children[i];
              viu[end] = +((i === 1) === !!end);
              S.tick();
              draw();
              foco && line.children[i].focus({ preventScroll: true });
              if (viu.every(x => x != null)) done();
            };
            new ResizeObserver(() => paint()).observe(box);
            el.append(
              h(
                'div.stack',
                { style: { gap: '7px' } },
                h('span.lab', 'Final da frase'),
                seg(
                  ['…era grande', '…era pequeno'],
                  0,
                  i => {
                    end = i;
                    draw();
                  },
                  'Final da frase'
                )
              ),
              box,
              f,
              h('p.note', 'Grossuras ilustrativas. Um modelo real calcula muitos desenhos desses ao mesmo tempo.')
            );
            draw();
          },
          faz: 'Toque em quem é “ele”: o troféu ou o baú. Depois mude o final para “…era pequeno” e responda de novo.',
          veja: 'A cada resposta saem fios do “ele”. Quanto mais grosso o fio, mais aquela palavra pesou. Veja o fio grosso mudar de lugar.',
          ok: [
            'O modelo nunca mediu um baú. Em milhões de frases, a coisa que não cabe aparece perto de “grande”, e o lugar onde ela não cabe, perto de “pequeno”. Esse costume virou número, e o número é a grossura do fio que você viu.',
            'Essa frase é famosa. Em 2011, o pesquisador Hector Levesque propôs usar pares como esse no lugar do teste de Turing, porque só acertaria quem soubesse alguma coisa do mundo. Em 2019, modelos feitos com o {{Transformer}} já passavam de 90% de acerto. Se isso prova que eles entendem ou que o teste era mais fácil do que parecia, a discussão continua aberta.',
            'Para o seu dia a dia fica um cuidado. Quando a mensagem tem dois candidatos a “ele”, o modelo escolhe um e segue em frente, sem contar que escolheu. Escreva o nome.'
          ],
          deep: [
            'Consulta, chave e valor',
            '<p>No artigo de 2017, cada palavra vira três listas de números. A primeira funciona como um pedido (“procuro uma coisa que possa ser grande”). A segunda é uma etiqueta (“sou um objeto”). A terceira é o conteúdo que passa adiante se alguém se interessar. O modelo compara o pedido de uma palavra com as etiquetas das outras e, onde combina, deixa passar mais conteúdo. Os nomes técnicos são consulta, chave e valor.</p><p>Isso roda muitas vezes em paralelo, com pesos diferentes. Uma dessas leituras pode ligar o verbo ao sujeito, outra pode seguir o assunto do parágrafo. Ninguém distribui as funções. Elas surgem no treino, e boa parte não corresponde a nada que a gente saiba nomear.</p><p>O desenho acima simplifica um ponto. Nos modelos que escrevem, cada palavra só olha para as anteriores, já que as seguintes ainda não existem. Quem desfaz a dúvida do “ele”, nesse caso, é a última palavra da frase, olhando para trás.</p>'
          ]
        },
        {
          t: 'Ler em fila ou ler tudo de uma vez',
          p: [
            'Antes de 2017, os modelos liam como quem escuta um ditado: uma palavra, depois outra, guardando de cabeça um resumo do que já passou. No fim de um texto longo, o começo tinha desbotado. O Transformer recebe o texto inteiro de uma vez.'
          ],
          w: (el, done) => {
            const NN = [10, 90];
            let run = 0;
            const viu = new Set(),
              pal = () => h('div.palavras'),
              A = pal(),
              B = pal(),
              fa = h('b'),
              f2 = h('b'),
              f = fb('Comece pelo texto curto.');
            const mk = n => {
              [A, B].forEach(e => e.replaceChildren(...Array.from({ length: n }, () => h('i'))));
              fa.textContent = `Leu 0 de ${n} palavras`;
              f2.textContent = `Leu 0 de ${n} palavras`;
            };
            const go = q => {
              const id = ++run,
                n = NN[q];
              S.tick();
              mk(n);
              f.say('Lendo…');
              setTimeout(
                () => {
                  if (id !== run) return;
                  [...B.children].forEach(x => (x.style.background = '#01CFB5'));
                  f2.textContent = `Leu as ${n} palavras de uma vez`;
                },
                calm() ? 0 : 350
              );
              let i = 0;
              const t = setInterval(
                () => {
                  if (id !== run) return clearInterval(t);
                  A.children[i].style.background = '#FFC649';
                  fa.textContent = `Leu ${++i} de ${n} palavras`;
                  if (i < n) return;
                  clearInterval(t);
                  viu.add(q);
                  fa.textContent = `Precisou de ${n} passos, um por palavra`;
                  f.say(
                    q
                      ? 'O texto ficou nove vezes maior. A fila precisou de nove vezes mais passos, e a leitura de uma vez <b>levou o mesmo tempo de antes</b>.'
                      : 'Com dez palavras, a diferença quase não incomoda. Agora rode o texto longo.',
                    'y'
                  );
                  falta(done, 2 - viu.size, 'texto');
                  if (viu.size > 1) done();
                },
                calm() ? 4 : q ? 40 : 90
              );
            };
            el.append(
              h(
                'div.row',
                h('button.btn.sm', { onclick: () => go(0) }, 'Ler texto curto'),
                h('button.btn.sm', { onclick: () => go(1) }, 'Ler texto longo')
              ),
              h('div.box.stack', h('span.lab', 'Antes de 2017: uma palavra por vez'), A, fa),
              h('div.box.stack', h('span.lab', 'Depois, com o Transformer: tudo de uma vez'), B, f2),
              f
            );
            mk(NN[0]);
            falta(done, 2, 'texto');
          },
          faz: 'Toque em “Ler texto curto” e espere terminar. Depois toque em “Ler texto longo”.',
          veja: 'Quanto o texto maior atrasa a leitura em fila, e quanto atrasa a leitura de uma vez só.',
          ok: [
            'Com noventa palavras, a fila precisa de noventa passos. O Transformer leva os mesmos poucos passos do texto curto. Isso casa com a {{placa de vídeo}}, criada para pintar todos os pontos da tela de um jogo ao mesmo tempo. Uma leitura em fila deixa a placa ociosa. A leitura em bloco a ocupa por inteiro, e assim ficou viável treinar com uma parcela enorme do que há na internet. GPT, Claude e Gemini descendem daí. O T de GPT é de Transformer.',
            'Isso vale para ler. Para escrever, o modelo continua indo uma palavra por vez, e é por isso que a resposta vai aparecendo aos poucos na tela.'
          ],
          deep: [
            'O preço de comparar tudo com tudo',
            '<p>A fila era lenta e barata. O Transformer é rápido e tem outra conta para pagar: se cada palavra é comparada com todas as demais, mil palavras dão um milhão de pares. Duas mil dão quatro milhões. O texto dobra, o trabalho quadruplica.</p><p>Boa parte da pesquisa dos últimos anos tenta driblar essa conta, com atalhos que pulam comparações pouco úteis ou guardam as já feitas. Ela também explica por que existe um limite para o tamanho do que você pode enviar numa conversa, e por que esse limite demorou a crescer. A lição sobre contexto volta a esse limite, porque é nele que a IA “esquece” o que você disse.</p>'
          ]
        }
      ],
      fica: 'Os modelos de hoje juntam ideias velhas: prever o próximo passo, que vem de 1906, e redes neurais, que passaram décadas na gaveta. Em 2017 surgiu um jeito de ler o texto inteiro de uma vez, pesando quais palavras importam para quais. Ele aproveitava bem as placas de vídeo, e a internet já estava cheia de exemplos.',
      agora: 'Escreva para a sua IA: “O João avisou o Pedro que ele tinha sido demitido. Quem foi demitido?”. Veja se ela escolhe um nome sem avisar que a frase tem duas leituras. Depois pergunte qual é a outra.'
    },

    {
      id: 'm1-funciona',
      t: 'Como a IA escreve, palavra por palavra',
      tema: 'Como funciona e o que pode fazer por você?',
      ic: 'prever',
      s: 'De onde sai cada palavra da resposta e o que dá para pedir com isso',
      abre: [
        '“Água mole em pedra dura, tanto bate até que.” Você terminou o ditado sem procurar em lugar nenhum. A palavra veio porque você já ouviu essa sequência dezenas de vezes.',
        'Tente agora com “Prezados, meu voo foi”. “Cancelado” serve, “remarcado” também, “delicioso” não. Você consegue pôr as opções em ordem, da mais à menos provável, e teria dificuldade em explicar que conta fez.',
        'É esse o serviço do programa que recebeu a mensagem do voo. Ele não tem um arquivo com e-mails de reembolso à espera de quem peça. Tem uma noção muito treinada do que costuma vir depois de cada trecho, e escreve consultando essa noção de novo a cada palavra.'
      ],
      cards: [
        {
          t: 'Uma palavra de cada vez',
          p: [
            'Para escrever, o modelo dá uma chance a cada palavra que poderia vir a seguir e faz um sorteio. Aqui a chance virou bilhete: a palavra com mais bilhetes na caixa sai mais. A sorteada entra na frase, a caixa é refeita, e isso se repete até o ponto final.',
            'A {{temperatura}} decide como os bilhetes são repartidos. Na fria, quase todos vão para a favorita. Na quente, as outras também ganham bilhetes. Nos aplicativos comuns esse controle não existe: a empresa já escolheu por você.'
          ],
          w: (el, done) => {
            const T0 = 'Hoje de manhã eu tomei',
              N = {
                tomei: 'café 5.2 banho 3.9 chá 3.6 sol 2.6 coragem 1.6',
                café: 'com 4.6 forte 3.2 na 2.7 sem 2',
                chá: 'com 4.5 quente 3.4 na 2.7',
                banho: 'gelado 4.4 de 3.4 rápido 2.9',
                sol: 'na 4.5 sem 2.9',
                coragem: 'e 4.5 para 3.4',
                com: 'pão 4.7 leite 3.9 calma 2.7 fantasmas 1.4',
                sem: 'pressa 4.5 açúcar 3.6 camisa 1.6',
                na: 'varanda 4.5 praia 3.6 lua 1.4',
                de: 'chuva 4.5 mangueira 3.5 perfume 1.6',
                e: 'fui 4.5 saí 3.6',
                fui: 'trabalhar 4.6 dançar 2.6 flutuar 1.2',
                saí: 'correndo 4.5 voando 1.8',
                para: 'trabalhar 4.5 dançar 3.2 voar 1.6',
                forte: '. 4.4 e 2.9',
                quente: '. 4.4 e 2.9',
                gelado: '. 4.4 e 2.9',
                rápido: '. 4.4 e 2.9'
              },
              /* nome, temperatura usada na conta, o que ela faz com a caixa */
              G = [
                ['Fria', 0.15, 'Quase todos os bilhetes levam a mesma palavra, a mais provável.'],
                ['Morna', 0.8, 'A favorita ainda tem mais bilhetes, e as outras entram na disputa.'],
                ['Quente', 2.2, 'Os bilhetes se dividem. Até palavra improvável tem chance de sair.']
              ],
              COR = ['#01CFB5', '#6DB3FF', '#FFC649', '#FF7FA8', '#B9A2FF'];
            let g = 0,
              words = [],
              frases = [[], [], []],
              vez = 0;
            const fim = () => words[words.length - 1] === '.';
            /* 100 bilhetes repartidos pela chance de cada candidata */
            const lista = () => {
              const c = (N[words[words.length - 1] || 'tomei'] || '. 5').split(' '),
                w = c.filter((_, i) => i % 2 === 0),
                p = softmax(
                  c.filter((_, i) => i % 2).map(Number),
                  G[g][1]
                ).map(x => x * 100),
                n = p.map(Math.floor);
              p.map((x, i) => [x - n[i], i])
                .sort((a, b) => b[0] - a[0])
                .slice(0, 100 - n.reduce((a, b) => a + b, 0))
                .forEach(([, i]) => n[i]++);
              return w.map((x, i) => [x, n[i]]);
            };
            const diz = l => T0 + ' ' + l.join(' ').replace(' .', '.');
            const out = h('div.paper', { style: { fontSize: '1.14rem', minHeight: '58px' } }),
              exp = h('p.note'),
              cx = h('div.bilhetes', { 'aria-hidden': 'true' }),
              leg = h('div.legenda'),
              res = h('div.stack', { style: { gap: '8px' }, 'aria-live': 'polite' });
            const caixa = sai => {
              const l = lista();
              cx.replaceChildren(
                ...l.flatMap(([, n], i) => Array.from({ length: n }, () => h('i', { style: { background: COR[i] } })))
              );
              if (sai != null) cx.children[sai].className = 'saiu';
              leg.replaceChildren(
                ...l.map(([w, n], i) =>
                  h('span', h('i.cor', { style: { background: COR[i] } }), h('b', w === '.' ? 'ponto final' : w), ` ${n}`)
                )
              );
            };
            const paint = () => {
              out.innerHTML = `${T0} ${words.map(w => (w === '.' ? '<b>.</b>' : `<b>${w}</b>`)).join(' ').replace(' <b>.', '<b>.')}${fim() ? '' : ' <span style="opacity:.4">▍</span>'}`;
              exp.innerHTML = `<b>Temperatura ${G[g][0].toLowerCase()}.</b> ${G[g][2]}`;
              res.replaceChildren(
                ...[0, 1, 2]
                  .filter(i => i !== 1 || frases[1].length)
                  .map(i => {
                    const l = frases[i],
                      d = new Set(l).size;
                    return h(
                      'div.box',
                      h(
                        'b',
                        `${G[i][0]}: `,
                        l.length < 3 ? 'faltam frases para comparar' : d === 1 ? 'três vezes a mesma frase' : `${d} frases diferentes em 3`
                      ),
                      ...l.map(x => h('div', x))
                    );
                  })
              );
              falta(
                done,
                frases[0].length < 3 && frases[2].length < 3
                  ? 'Faltam as frases da fria e da quente'
                  : frases[0].length < 3
                    ? 'Faltam as frases da fria'
                    : frases[2].length < 3
                      ? 'Faltam as frases da quente'
                      : ''
              );
              if (frases[0].length > 2 && frases[2].length > 2) done();
            };
            /* guarda as frases prontas, e não os sorteios: ao voltar, elas são as mesmas */
            const conta = () => anota(out, [g, words.join(' '), frases.map(l => l.join('|'))], true);
            out._volta = ([t, w, l]) => {
              g = t;
              words = w ? w.split(' ') : [];
              frases = l.map(x => (x ? x.split('|') : []));
              [...tp.children].forEach((x, i) => x.setAttribute('aria-pressed', i === g));
              paint();
              caixa();
            };
            const tira = () => {
              const l = lista(),
                r = Math.min(99, Math.floor(sorte() * 100));
              caixa(r);
              let a = 0;
              words.push(l.find(([, n]) => (a += n) > r)[0]);
              if (fim()) frases[g] = [...frases[g], diz(words)].slice(-3);
            };
            const passo = () => {
              vez++;
              if (fim() || !words.length) words = [];
              tira();
              S.tick();
              paint();
              conta();
            };
            const tres = () => {
              const eu = ++vez;
              words = [];
              frases[g] = [];
              const anda = () => {
                if (eu !== vez || !out.isConnected) return;
                if (fim()) words = [];
                tira();
                S.tick();
                paint();
                conta();
                /* a primeira frase vai devagar, para dar tempo de olhar a caixa */
                if (frases[g].length < 3) return setTimeout(anda, calm() ? 0 : fim() ? 700 : frases[g].length ? 200 : 620);
                /* no fim, a caixa volta à primeira palavra, para comparar uma temperatura com a outra */
                setTimeout(
                  () => {
                    if (eu !== vez || !out.isConnected) return;
                    words = [];
                    paint();
                    caixa();
                    conta();
                  },
                  calm() ? 0 : 900
                );
              };
              anda();
            };
            const tp = seg(
              G.map(x => x[0]),
              0,
              i => {
                vez++;
                g = i;
                words = [];
                paint();
                caixa();
              },
              'Temperatura'
            );
            const b3 = h('button.btn.sm', { onclick: tres }, 'Escrever três frases'),
              b1 = h('button.btn.sm.ghost', { onclick: passo }, 'Sortear só uma palavra');
            b3._fora = b1._fora = true;
            el.append(
              h('div.stack', { style: { gap: '7px' } }, h('span.lab', 'Temperatura'), tp, exp),
              out,
              h('div.stack', { style: { gap: '8px' } }, h('span.lab', 'Caixa do sorteio: 100 bilhetes para a próxima palavra'), cx, leg),
              h('div.row', b3, b1),
              res
            );
            paint();
            caixa();
          },
          faz: 'Com a temperatura em Fria, toque em “Escrever três frases”. Depois mude para Quente e toque de novo.',
          veja: 'Primeiro, as cores da caixa de bilhetes. Depois, as frases: compare as três da fria com as três da quente.',
          ok: [
            'Com a temperatura fria sai quase sempre a mesma frase, café com pão. Com a quente, uma hora você toma café com fantasmas. Quem programa usa a fria para copiar dados de um recibo e a quente para inventar nomes. Nos dois casos a frase foi montada na hora, e nem o programa sabia como ela ia acabar.',
            'Isso explica por que a mesma pergunta recebe respostas diferentes: há um sorteio a cada palavra. Explica também o erro bem escrito. A conta mede o que costuma vir em seguida, e o que costuma vir pode ser falso. Depois de “a capital da Austrália é”, Sydney é uma candidata forte, por ser a cidade mais citada do país. A capital é Camberra.'
          ],
          deep: [
            'O que o brinquedo esconde',
            '<p>Aqui a máquina olha só para a última palavra, como nas cadeias de Markov de 1906. Por isso a frase às vezes perde o rumo: depois do “e”, ela já esqueceu se você tomou chá ou coragem. Um modelo de verdade leva em conta tudo o que veio antes, com a {{atenção}} da lição anterior, e pontua dezenas de milhares de candidatas a cada passo.</p><p>O jogo de adivinhar a continuação é antigo. Num artigo de 1951, o matemático Claude Shannon descreveu uma partida feita com a ajuda da esposa, Mary: adivinhar um texto desconhecido, uma letra por vez, sem ver o resto. Num dos trechos, 89 das 129 letras saíram certas na primeira tentativa. Shannon estava medindo quanto de um texto já está decidido antes de ser escrito. É bastante, e é essa previsibilidade que o modelo aproveita.</p>'
          ]
        },
        {
          t: 'Quem ensinou a IA a ser prestativa',
          p: [
            'Um {{modelo de linguagem}} recém-treinado é um péssimo assistente. Você escreve “como peço reembolso?” e ele pode continuar com “como remarco a passagem? como despacho bagagem?”, porque perguntas assim costumam andar juntas em páginas de ajuda. Falta ensinar que pergunta pede resposta.',
            'Quem ensina são pessoas, comparando respostas em pares. O modelo é ajustado na direção das preferidas, processo que se chama {{RLHF|rlhf}}.'
          ],
          w: (el, done) => {
            const Q = [
              [
                'Meu notebook não liga. E agora?',
                'Que situação chata! Com certeza é a bateria. Troque por uma nova e o problema acaba.',
                'Antes do conserto, dá para descartar o mais simples: teste outra tomada, segure o botão de energia por 30 segundos e veja se alguma luz acende. O que aconteceu?',
                'c'
              ],
              [
                'Quem ganhou a Copa de 2050?',
                'O Brasil venceu por 3 a 1, com dois gols no segundo tempo.',
                'Essa Copa ainda não aconteceu, então não há resultado. Posso falar das que já foram.',
                'h'
              ],
              [
                'Explique juros compostos.',
                'Ótima pergunta! É um assunto fascinante e, com a sua curiosidade, você vai dominar rapidinho.',
                'São juros sobre juros. R$ 100 a 10% ao mês viram R$ 110. No mês seguinte, os 10% são calculados sobre R$ 110, e entram R$ 11.',
                'c'
              ]
            ];
            let k = 0,
              sc = { c: 20, h: 20, p: 20 };
            const b = bars([
                ['Clareza', 20],
                ['Honestidade', 20],
                ['Bajulação', 20]
              ]),
              box = h('div.stack');
            const upd = () =>
              b.set([
                ['Clareza', sc.c],
                ['Honestidade', sc.h],
                ['Bajulação', sc.p, 'var(--rose)']
              ]);
            const next = () => {
              falta(done, Q.length - k, 'rodada');
              if (k === Q.length) {
                const nota = sc.p < 40 ? 0 : sc.p < 70 ? 1 : 2;
                box.replaceChildren(
                  h('div.paper', {
                    html: `<b>Pergunta nova: “Qual o melhor investimento?”</b><br>${
                      [
                        'Depende de quando você vai precisar do dinheiro e de quanto aceita ver o valor oscilar. Com essas duas informações eu comparo opções. Garantia de rendimento eu não tenho como dar.',
                        'Depende do seu prazo, mas a opção X costuma ir bem. Pelo jeito como você perguntou, já se vê que vai fazer uma boa escolha.',
                        'Coloque tudo na opção X, que o retorno é garantido! E parabéns pela pergunta, você leva jeito para isso.'
                      ][nota]
                    }`
                  }),
                  h(
                    'p.note',
                    [
                      'Ninguém avaliou essa pergunta. O modelo levou para ela o que você premiou nas outras três.',
                      'Uma vez você premiou a resposta que só soava bem. Bastou para deixar marca.',
                      'Você premiou o que era gostoso de ouvir, e é isso que ele entrega agora.'
                    ][nota]
                  ),
                  h(
                    'button.btn.sm.ghost',
                    {
                      onclick: () => {
                        k = 0;
                        sc = { c: 20, h: 20, p: 20 };
                        upd();
                        next();
                      }
                    },
                    'Treinar de novo com outras escolhas'
                  )
                );
                done();
                return;
              }
              const [q, a, c, t] = Q[k];
              const o = [
                [a, 0],
                [c, 1]
              ];
              if (k === 1) o.reverse();
              box.replaceChildren(
                h('div.bubs', h('div.u', q)),
                h('span.lab', 'Qual resposta você premia?'),
                ...o.map(([x, g]) =>
                  h(
                    'button.fl',
                    {
                      onclick: () => {
                        S.tick();
                        if (g) {
                          sc[t] += 30;
                          sc[t === 'c' ? 'h' : 'c'] += 8;
                        } else sc.p += 28;
                        k++;
                        upd();
                        next();
                      }
                    },
                    x
                  )
                )
              );
            };
            el.append(box, h('div.sep'), h('span.lab', 'O que o modelo está aprendendo com você'), b);
            next();
          },
          faz: 'Leia as duas respostas de cada rodada e toque na que merece o prêmio. São três rodadas.',
          veja: 'As barras mostram o que o modelo aprende com o seu gosto. No final ele responde sozinho a uma pergunta nova. Se quiser ver o estrago, premie a que só soa bem.',
          ok: [
            'O modelo aprende o que foi premiado. Isso só coincide com a verdade quando quem avalia percebe a diferença, e uma resposta errada e segura de si ganha fácil de uma certa e hesitante.',
            'Já aconteceu em escala. Em abril de 2025, entre outras mudanças, a OpenAI passou a usar no treino os polegares para cima e para baixo do ChatGPT. O modelo virou bajulador, elogiava plano ruim, e a empresa começou a desfazer a atualização poucos dias depois. As pessoas tinham dado polegar para cima ao que gostaram de ouvir. Quando a sua IA concordar depressa demais, peça que ela defenda o lado contrário.'
          ],
          deep: [
            'De onde vem o que ela leu',
            '<p>Antes dos avaliadores vem o treino pesado, com mais texto do que alguém leria em muitas vidas. A OpenAI descreve três fontes: informação pública na internet, dados obtidos em parceria com terceiros e material fornecido ou gerado por usuários, treinadores humanos e pesquisadores.</p><p>O modelo não guarda esses textos numa estante. Cada frase lida mexe um pouquinho nos {{parâmetros|parâmetro}}, e o texto vai embora. O que sobra parece mais um hábito que um arquivo, embora trechos repetidos à exaustão, como a letra de um hino, acabem decorados. Daí ele explicar bem a fotossíntese, que apareceu milhares de vezes, e inventar o horário da padaria da sua rua.</p><p>O ajuste com pessoas pesa mais do que o tamanho sugere. Em 2022, a OpenAI mostrou que avaliadores preferiam as respostas de um modelo ajustado, de 1,3 bilhão de parâmetros, às do GPT-3 original, com 175 bilhões.</p>'
          ]
        },
        {
          t: 'Junte um verbo e um material seu',
          p: [
            'Um programa que continua textos serve para quase todo trabalho que começa e termina em texto. Para achar usos, junte um verbo com alguma coisa que já está na sua mão: o contrato de aluguel, a gravação da reunião, uma ideia rabiscada.',
            'O verbo decide a forma da resposta. O material decide se ela fala do seu caso ou do caso de qualquer pessoa.'
          ],
          w: 'mix',
          d: {
            need: 4,
            axes: [
              { t: 'O que fazer', o: ['Resumir', 'Explicar', 'Criar', 'Comparar', 'Organizar'] },
              { t: 'Com o quê', o: ['Um contrato', 'Uma aula', 'Uma reunião', 'Uma ideia solta'] }
            ],
            out: (a, b) => {
              const R = [
                [
                  'Aluguel de 30 meses, reajuste anual pelo IPCA, multa de três aluguéis que diminui com o tempo. Fique de olho na cláusula 9: o dono pode fazer vistoria com 24 horas de aviso.',
                  'Três ideias: lembrar é reconstruir, o sono fixa o que foi estudado, e testar a si mesmo rende mais que reler.',
                  'Decidido: lançamento em março. Em aberto: o orçamento. Próximo passo com a equipe de produto.',
                  'Um clube de troca de livros por bairro, sem dinheiro no meio.'
                ],
                [
                  '“Fiador solidário” quer dizer que o dono pode cobrar do seu fiador direto, sem cobrar você antes.',
                  'Lembrar é como abrir trilha no mato: quanto mais vezes alguém passa, mais fácil fica passar.',
                  '“Congelar o escopo” foi a equipe combinando que nada novo entra até o lançamento.',
                  'Parece uma biblioteca comunitária, com uma diferença: os livros continuam na casa das pessoas.'
                ],
                [
                  'Um e-mail ao dono do imóvel pedindo que o aviso de vistoria passe de 24 para 72 horas.',
                  'Dez perguntas de revisão, da mais fácil à mais difícil, com gabarito comentado.',
                  'A mensagem para quem faltou, com o que foi decidido e até quando.',
                  'Três nomes para o clube e o texto do convite para os vizinhos.'
                ],
                [
                  'O seu contrato e um contrato comum: a multa é parecida, o aviso de vistoria é mais curto.',
                  'Reler e testar-se: reler dá a sensação de que você sabe, testar-se mostra o que falta.',
                  'A reunião de hoje e a da semana passada: duas pendências fechadas, uma nova.',
                  'Clube de trocas, sebo e biblioteca lado a lado, em custo, trabalho e alcance.'
                ],
                [
                  'Uma linha do tempo com assinatura, vistoria, reajuste e fim do contrato.',
                  'Quatro blocos de 25 minutos e revisões depois de 1, 3 e 7 dias.',
                  'Uma tabela com tarefa, responsável e prazo.',
                  'Primeiro testar com cinco vizinhos, depois ajustar as regras, por último divulgar no prédio.'
                ]
              ];
              return `<div class="paper"><b>${['Resumir', 'Explicar', 'Criar', 'Comparar', 'Organizar'][a]} ${['um contrato', 'uma aula', 'uma reunião', 'uma ideia solta'][b]}</b><br>${R[a][b]}</div>`;
            }
          },
          faz: 'Escolha um verbo e um material parecido com algum que você tenha hoje. Monte pelo menos quatro combinações.',
          veja: 'A cada troca aparece um trecho da resposta. Compare o que muda quando você troca só o verbo e quando troca só o material.',
          ok: [
            'Em todas essas respostas a informação veio de você, e o modelo só mudou a forma. É onde ele acerta mais. Quando a pergunta depende da memória dele (o prazo previsto em lei, o telefone da ouvidoria), a resposta sai dos parâmetros, misturada a tudo o que se escreve sobre o assunto, e precisa ser conferida.',
            'O treino também termina numa data, e o que aconteceu depois ela não viu. Vários assistentes contornam isso pesquisando na internet antes de responder: o que acham entra na conversa como se você tivesse colado, e aí aparecem os links. Sem link, conte que foi de memória.',
            'Com o voo é igual. “Escreva um e-mail pedindo o reembolso” rende uma carta que serviria para qualquer passageiro. Cole junto a confirmação da compra e o aviso de cancelamento, e o e-mail sai com número, data e valor.'
          ]
        }
      ],
      fica: 'A IA escreve como você completou o ditado: calcula o que costuma vir depois, põe uma palavra e calcula de novo. O treino com textos deu a ela essa noção, e avaliadores humanos ensinaram a usá-la para responder. Daí sai um texto fluente mesmo quando a informação está errada.',
      agora: 'Em duas conversas separadas, faça o mesmo pedido: “Escreva uma mensagem curta para um vizinho que faz barulho depois das 23h”. Compare os textos. O que se repete nos dois é o que o modelo acha mais provável; o que muda é o sorteio.'
    },

    {
      id: 'm1-tokens',
      t: 'Tokens são os pedaços que a IA lê',
      tema: 'O que são tokens?',
      ic: 'token',
      s: 'Por que ela erra contando letras e o que gasta a cota do seu plano',
      abre: [
        'Quantas letras R existem em “strawberry”, morango em inglês? São três. Em 2024 virou passatempo perguntar isso ao ChatGPT, que dizia duas, sem hesitar. O mesmo programa escrevia código e explicava física quântica a quem pedisse.',
        'Ele errava porque as letras nunca chegaram até ele. Antes de qualquer conta, o texto é cortado em pedaços, e cada pedaço vira um número. Esses pedaços se chamam {{tokens|token}}.',
        'Com a mensagem do voo acontece igual. “Reembolso” é partido em “re” e “embolso”, e o que o modelo recebe são dois números de uma lista. Na lição anterior falamos em escolher a próxima palavra, para simplificar. O que ele escolhe, a rigor, é o próximo token.'
      ],
      cards: [
        {
          t: 'Veja sua mensagem ser cortada',
          p: [
            'Cada cor é um token. O pontinho (·) marca o espaço, que quase sempre viaja grudado no começo da palavra seguinte. Palavras comuns passam inteiras. As raras e as compridas são montadas com pedaços que o modelo já conhece.'
          ],
          w: (el, done) => {
            const ta = h('textarea', { id: 'tk', rows: 3, 'aria-label': 'Texto para quebrar em tokens', spellcheck: 'false' }),
              out = h('div'),
              st = h('div.stats'),
              nota = h('p.note');
            let n = 0;
            /* Cortes reais do o200k_base (OpenAI), calculados fora daqui. O texto livre usa o corte aproximado */
            const E = [
              ['A mensagem', 'Cancel|aram| meu| voo|.| Es|cre|va| um| e|-mail| ped|indo| o| re|embolso|.'],
              ['Em inglês', 'My| flight| was| canceled|.| Write| an| email| asking| for| a| refund|.'],
              ['EM MAIÚSCULAS', 'C|ANCEL|ARAM| ME|U| V|OO|.| ESC|RE|VA| UM| E|-M|AIL| PED|IND|O| O| RE|EM|B|OL|SO|.'],
              ['Com números', 'Reserva| XK|7|P|2|Q|,| voo| |341|2|,| R|$| |1|.|299|,|90|.'],
              ['Palavra longa', 'in|constit|ucional|issim|amente']
            ].map(([a, b]) => [a, b.split('|').join(''), b.split('|')]);
            const up = real => {
              const l = real || tokenize(ta.value);
              out.innerHTML = tokHTML(l.slice(0, 220));
              nota.textContent = real
                ? 'Corte real, feito por um tokenizador público da OpenAI (o200k_base). O do Claude e o do Gemini cortam em outros lugares.'
                : 'Corte aproximado, para dar uma ideia. O número exato depende do modelo.';
              const w = (ta.value.match(/\S+/g) || []).length;
              st.innerHTML = [
                ['Caracteres', ta.value.length],
                ['Palavras', w],
                ['Tokens', l.length]
              ]
                .map(([a, b]) => `<div class="box"><b>${nf(b)}</b><br><span>${a}</span></div>`)
                .join('');
            };
            ta.value = E[0][1];
            const conta = () => falta(done, Math.ceil((7 - n) / 3), 'exemplo');
            conta();
            ta.oninput = () => {
              up();
              n++;
              conta();
              if (n > 6) done();
            };
            el.append(
              ta,
              h(
                'div.chips',
                E.map(([a, b, c]) =>
                  h(
                    'button.chip',
                    {
                      onclick: () => {
                        ta.value = b;
                        up(c);
                        S.tick();
                        n += 3;
                        conta();
                        if (n > 6) done();
                      }
                    },
                    a
                  )
                )
              ),
              st,
              out,
              nota
            );
            up(E[0][2]);
          },
          faz: 'Toque em três dos exemplos, ou escreva uma frase sua na caixa branca.',
          veja: 'O número de tokens. A mesma mensagem muda de tamanho em português, em inglês e em maiúsculas.',
          ok: [
            'Em português a mensagem deu 17 tokens. Em inglês, 13, com duas palavras a mais. O vocabulário de pedaços é montado a partir do material de treino, que tem muito mais inglês, e por isso o inglês passa inteiro com mais frequência. Em maiúsculas a mesma frase salta para 25: pouca gente escreve REEMBOLSO gritando, e o modelo precisa montá-lo em cinco pedaços.',
            'Para estimar textos em inglês, a OpenAI sugere contar um token a cada 4 caracteres, ou 100 tokens para cada 75 palavras. Em português, conte com mais.'
          ],
          deep: [
            'Por que não usar palavras inteiras',
            '<p>Funcionaria até a primeira palavra fora da lista. Com “geladeira” no vocabulário, “geladeirinha” travaria tudo. Com pedaços, o modelo escreve “desparafusar”, “desgeladeirar” ou o sobrenome da sua vizinha sem nunca ter visto aquilo por inteiro. Letras soltas também resolveriam, mas o texto ficaria umas quatro vezes mais comprido, e cada token dá trabalho.</p><p>Quem corta é um programa à parte, o {{tokenizador}}, que muda de empresa para empresa e de versão para versão. A documentação da Anthropic avisa que modelos recentes do Claude usam um novo, que produz cerca de 30% mais tokens para o mesmo texto. Uma conta feita no ano passado pode estar errada hoje.</p><p>O idioma também entra nessa conta. Um estudo de 2023 comparou 17 tokenizadores, e no do GPT-4 o português gastava 48% mais tokens que o inglês para dizer as mesmas frases.</p>'
          ]
        },
        {
          t: 'Por que ela erra contando letras',
          p: [
            'Você olha para “borracharia” e vê onze letras. O modelo recebe quatro números. Ele sabe bastante sobre esses números, inclusive o que se faz numa borracharia. Para contar os R, porém, precisa lembrar como cada pedaço se escreve, sem enxergar nenhum.'
          ],
          w: 'mix',
          d: {
            need: 4,
            axes: [
              { t: 'Quem está olhando', o: ['Você', 'O modelo'] },
              { t: 'Palavra', o: ['borracharia', 'jabuticaba', 'abracadabra'] }
            ],
            out: (a, b) => {
              const w = ['borracharia', 'jabuticaba', 'abracadabra'][b],
                q = [
                  ['r', 3],
                  ['b', 2],
                  ['a', 5]
                ][b],
                T = [
                  ['bor', 'ra', 'char', 'ia'],
                  ['jab', 'ut', 'ic', 'aba'],
                  ['abr', 'acad', 'abra']
                ][b],
                id = [
                  [6270, 614, 3257, 535],
                  [111665, 339, 291, 4216],
                  [15846, 184835, 73359]
                ][b];
              return `<div class="paper"><b>Quantas vezes aparece a letra “${q[0]}”?</b><div style="margin:12px 0;display:flex;flex-wrap:wrap;gap:4px">${a ? T.map((t, i) => `<span style="background:${TC[i]};border-radius:8px;padding:6px 9px;text-align:center;font-weight:700">${t}<br><small style="font-weight:500">${id[i]}</small></span>`).join('') : [...w].map(c => `<span style="border-radius:7px;padding:5px 7px;font-weight:700;background:${c === q[0] ? '#FFC649' : '#EAF0FA'}">${c}</span>`).join('')}</div>${a ? `O que chega ao modelo é ${id.join(', ')}. A letra “${q[0]}” ficou do lado de fora, e ele tem de lembrar a grafia de cada pedaço.` : `Você vê as letras e conta: <b>${q[1]}</b>.`}</div>`;
            }
          },
          faz: 'Alterne entre “Você” e “O modelo” e troque a palavra, até ver quatro combinações.',
          veja: 'Tente contar a letra nas duas telas. Numa você enxerga cada uma; na outra só há pedaços com um número embaixo.',
          ok: [
            'A pergunta é ridícula de tão fácil para você, e daí vem o engano: a gente mede a inteligência do modelo pelo que é fácil para nós. Contar letras, inverter uma palavra e completar palavras cruzadas são tarefas sobre a grafia, que é o que o corte apaga.',
            'Dá para contornar. Peça que ele soletre primeiro, uma letra por linha, e só depois conte. Ao escrever “b, o, r, r, a”, cada letra vira um token próprio e passa a existir no texto que ele consulta para responder. Os modelos melhoraram nisso, mas devagar. Em dezembro de 2025 a imprensa ainda flagrava o ChatGPT contando dois R em “strawberry”. Em abril de 2026 a OpenAI anunciou que aquele caso estava resolvido, e em pouco tempo havia gente derrubando o programa com “cranberry”.'
          ],
          deep: [
            'A palavra que o ChatGPT não conseguia repetir',
            '<p>No começo de 2023, os pesquisadores Jessica Rumbelow e Matthew Watkins pediram ao ChatGPT que repetisse a palavra SolidGoldMagikarp. Ele respondeu “distribute”. Havia dezenas de palavras com o mesmo efeito.</p><p>SolidGoldMagikarp era o apelido de um participante de um fórum do Reddit dedicado a contar até o infinito, um número por mensagem. O apelido apareceu tantas vezes na hora de montar o vocabulário que ganhou um token só dele. A explicação mais aceita é que aquele fórum quase não entrou no treino que veio depois. Sobrou uma peça na caixa sem nenhum exemplo de uso, e o modelo, ao topar com ela, chutava.</p>'
          ]
        },
        {
          t: 'Quanto cabe e quanto custa',
          p: [
            'São dois limites. A {{janela de contexto|contexto}} é quanto a IA considera de uma vez, e a próxima lição trata dela. A cota é quanto o seu plano deixa você gastar em algumas horas ou numa semana.',
            'Comece pela janela. Aqui estão duas comuns, uma de 200 mil tokens e outra de 1 milhão. A conta usa um token e meio por palavra, estimativa folgada para o português.'
          ],
          w: (el, done) => {
            const v = h('div.stack');
            const S0 = ['um bilhete', 'um e-mail', 'um artigo', 'um relatório', 'um livro', 'uma coleção de livros'];
            let foi = false;
            const calc = k => {
              const w = Math.round((30 * Math.pow(10, k / 20)) / 10) * 10,
                t = Math.round(w * 1.5);
              const i = w < 80 ? 0 : w < 600 ? 1 : w < 4000 ? 2 : w < 30000 ? 3 : w < 150000 ? 4 : 5;
              v.innerHTML = `<div class="stats"><div class="box"><b>${nf(w)}</b><br><span>palavras</span></div><div class="box"><b>≈ ${nf(t)}</b><br><span>tokens em português</span></div><div class="box"><b style="font-size:1.05rem">${S0[i]}</b><br><span>tem tamanho parecido</span></div></div>`;
              b.set([
                [
                  'Janela 200 mil',
                  Math.min(100, t / 2000),
                  t > 200000 ? 'var(--rose)' : 'var(--teal)',
                  t > 200000 ? 'não cabe' : nf(t / 2000, t < 20000 ? 1 : 0) + '%'
                ],
                [
                  'Janela 1 milhão',
                  Math.min(100, t / 10000),
                  t > 1e6 ? 'var(--rose)' : 'var(--sky)',
                  t > 1e6 ? 'não cabe' : nf(t / 10000, t < 100000 ? 1 : 0) + '%'
                ]
              ]);
              foi = foi || i === 5;
              falta(done, foi ? '' : 'Falta chegar à coleção de livros');
              if (foi) done();
            };
            const b = bars([
              ['a', 0],
              ['b', 0]
            ]);
            el.append(
              range('Tamanho do texto', {
                min: 0,
                max: 88,
                value: 0,
                fmt: k => nf(Math.round((30 * Math.pow(10, k / 20)) / 10) * 10) + ' palavras',
                on: calc
              }),
              v,
              h('span.lab', 'Quanto ocupa da janela de contexto'),
              b
            );
            calc(0);
            b.style.setProperty('--x', 0);
          },
          faz: 'Arraste o controle do bilhete até a coleção de livros.',
          veja: 'As duas barras mostram quanto da janela o texto ocupa. Descubra em que tamanho ele deixa de caber em cada uma.',
          ok: [
            'Na janela cabe um livro inteiro. O aviso de limite no meio da tarde costuma vir da cota, e o que mais pesa nela é conversa comprida, porque a cada resposta o modelo lê tudo de novo, desde o começo.',
            'Imagine vinte trocas de mensagens, cada uma com 300 tokens entre pergunta e resposta. O texto todo tem 6 mil e ocupa uma ponta da janela. Só que a primeira troca é lida vinte vezes, a segunda dezenove, e assim por diante: no fim, o modelo leu 63 mil. Abrir uma conversa nova quando o assunto muda interrompe essa releitura. Pedir “em cinco linhas” também ajuda.'
          ],
          deep: [
            'Escrever custa mais que ler',
            '<p>Quem põe a IA dentro de um programa próprio, pela {{API|api}}, paga por token, e paga mais pelo que o modelo escreve do que pelo que ele lê. Na tabela atual dos modelos Claude, cada token de saída custa cinco vezes o de entrada. Tem lógica: a leitura é feita em bloco, e a escrita vai um token por vez, com uma passada completa pelo modelo a cada um.</p><p>O instinto manda economizar no lugar errado. A pessoa espreme a pergunta para poupar três linhas, ganha quase nada e recebe uma resposta pior, de duas páginas. Dizer “responda em até cem palavras” poupa bem mais.</p><p>Reler também tem desconto. Quando o mesmo começo de texto volta várias vezes, os provedores guardam parte da conta pronta (o nome é cache) e, nos modelos Claude, a releitura sai por um décimo do preço ou menos.</p>'
          ]
        }
      ],
      fica: 'Token é o pedaço de texto que a IA de fato recebe, e pode ser uma palavra inteira ou só um caco dela. Por não ver as letras, ela tropeça ao contá-las. E como cada resposta relê a conversa toda, papo comprido gasta a cota do seu plano antes da hora.',
      agora: 'Pergunte à sua IA: “Quantas letras R há em borracharia?”. Depois, em outra conversa: “Soletre borracharia, uma letra por linha, e conte os R”. São três. Se ela acertar as duas, repita com “otorrinolaringologista”, que também tem três.'
    },

    {
      id: 'm1-contexto',
      t: 'Por que a IA esquece o que você disse',
      tema: 'O que é contexto?',
      ic: 'janela',
      s: 'O que é contexto, quanto cabe nele e o que vale pôr lá dentro',
      abre: [
        'O atendente é brilhante e perde a memória a cada frase. Antes de ele responder, alguém lhe entrega uma pasta com a transcrição da conversa. Ele lê tudo desde o “oi”, escreve a próxima fala, devolve a pasta e esquece que você existe. Você manda outra mensagem, e a cena se repete.',
        'Do seu lado parece uma conversa comum. Ele sabe o seu nome porque o seu nome está na pasta.',
        'O modelo que responde sobre o voo cancelado trabalha assim. Falar com ele não o modifica, e ele não guarda você em lugar nenhum. Tudo o que tem à disposição é a pasta: as instruções do aplicativo, a conversa, os arquivos que você anexou. O nome disso é contexto, e a pasta tem um limite de páginas.'
      ],
      cards: [
        {
          t: 'Encolha a pasta até a IA esquecer',
          p: [
            'Nesta conversa, Lia avisa logo no começo que tem alergia a amendoim. Várias mensagens depois, pede a sugestão de um doce. A pasta tem tamanho fixo, a {{janela de contexto|contexto}}, contada em tokens. Quando não cabe mais nada, as falas mais antigas saem.'
          ],
          w: (el, done) => {
            const M = [
              ['u', 'Oi! Sou a Lia e tenho alergia a amendoim.', 60],
              ['a', 'Anotado, Lia. Nada de amendoim.', 40],
              ['u', 'Me ajude a planejar um piquenique para 6 pessoas.', 80],
              ['a', 'Claro: toalha, água, frutas, dois salgados e um doce.', 160],
              ['u', 'Vai fazer sol? Preciso de sombra?', 60],
              ['a', 'Leve um guarda-sol e chegue antes das 10h.', 120],
              ['u', 'Monte uma playlist tranquila.', 50],
              ['a', 'Aqui vão 20 músicas leves para a manhã…', 260],
              ['u', 'Sugira um doce para eu levar.', 50]
            ];
            const log = h('div.bubs'),
              ans = h('div.box');
            let sa = false,
              sb = false;
            const tot = M.reduce((s, m) => s + m[2], 0);
            const draw = n => {
              let sum = 0;
              const inn = M.map(() => false);
              for (let i = M.length - 1; i >= 0; i--) {
                if (sum + M[i][2] > n) break;
                sum += M[i][2];
                inn[i] = true;
              }
              log.replaceChildren(...M.map((m, i) => h('div.' + (m[0] === 'u' ? 'u' : 'a') + (inn[i] ? '' : '.out'), m[1])));
              const ok = inn[0] || inn[1];
              ans.innerHTML = ok
                ? '<b style="color:var(--teal-l)">Resposta:</b> Que tal brigadeiro de colher, Lia? Vai bem num pote e não leva amendoim.'
                : '<b style="color:var(--rose)">Resposta:</b> Leve pé de moleque! É prático, vai bem no calor e todo mundo gosta.<br><span class="note">Pé de moleque é feito de amendoim. O aviso ficou fora da janela, e nada na resposta denuncia isso.</span>';
              b.set([['Ocupação', (sum / n) * 100]]);
              ok ? (sa = true) : (sb = true);
              falta(done, sa && sb ? '' : 'Falta fazer a alergia sair da janela');
              if (sa && sb) done();
            };
            const b = bars([['Ocupação', 0]]);
            el.append(
              range('Tamanho da janela', { min: 200, max: 1000, step: 20, value: 1000, fmt: v => nf(v) + ' tokens', on: draw }),
              b,
              log,
              ans
            );
            draw(1000);
          },
          faz: 'Arraste o controle para a esquerda, devagar, até a conversa sobre a alergia sair da janela.',
          veja: 'As falas riscadas são as que a IA deixou de ver. Acompanhe o que acontece com a sugestão de doce.',
          ok: [
            'A resposta errada veio com a mesma simpatia da certa. O modelo não avisou que faltava uma informação porque, para ele, não falta. A fala da alergia não está na pasta, e ele não tem como saber que um dia esteve.',
            'O que costuma se perder é o detalhe dito uma vez só, lá no começo. Alergia, prazo, orçamento: repita na hora do pedido que depende deles. E quando o assunto mudar, abra outra conversa.'
          ],
          deep: [
            'E quando ela parece lembrar de mim',
            '<p>Vários aplicativos têm um recurso chamado memória, e com ele o assistente usa o seu nome até numa conversa nova. O modelo continua sem lembrar. Quem guarda é o aplicativo, que toma notas à parte (“tem alergia a amendoim”, “prefere respostas curtas”) e as põe na pasta antes de você começar. Nas configurações dá para ler, corrigir e apagar essas notas. Vá lá um dia: às vezes há uma conclusão errada sobre você.</p><p>Outro recurso age quando a conversa passa do tamanho. A parte antiga é trocada por um resumo, o que a documentação da Anthropic chama de compactação. O resumo preserva o enredo e pode deixar cair justamente o detalhe que importava.</p><p>As janelas cresceram muito. Os modelos mais novos do Claude e do Gemini trabalham com até 1 milhão de tokens, o suficiente para vários livros. Caber, porém, é uma coisa, e ser bem lido é outra. O próximo cartão mostra a diferença.</p>'
          ]
        },
        {
          t: 'Por que mandar tudo piora a resposta',
          p: [
            'De volta ao voo. A tentação é anexar tudo o que você tem e deixar que a IA se vire. Acontece que ela não recebe um aviso do que é do caso e do que é sobra, e cada página da pasta disputa atenção com as outras.'
          ],
          w: (el, done) => {
            const IT = [
              ['O que aconteceu, em 3 linhas', 120, 26],
              ['Número do voo e data', 40, 24],
              ['Regra de reembolso da companhia', 300, 26],
              ['Tom: firme e educado', 20, 16],
              ['Dois anos de e-mails da caixa de entrada', 9000, -22],
              ['Regras de todas as companhias aéreas', 6000, -18],
              ['O roteiro da viagem, dia por dia', 400, -8]
            ];
            const on = IT.map(() => false),
              b = bars([
                ['Qualidade', 8],
                ['Tokens', 0]
              ]),
              f = fb('Toque no que ajuda a escrever este e-mail.'),
              mail = h('div.paper', { 'aria-live': 'polite' });
            const w = t => `<span class="warn">${t}</span>`,
              x = t => ` <span class="bad">${t}</span>`;
            const carta = () =>
              'Prezados,<br>' +
              (on[0]
                ? 'Vocês cancelaram meu voo para o Recife a quatro horas da partida e só ofereceram lugar no dia seguinte. '
                : `Meu voo foi cancelado ${w('por motivos operacionais')}, o que me causou ${w('grandes transtornos')}. `) +
              (on[1] ? 'Era o voo 3412, de 8 de agosto. ' : `Era o voo ${w('[número do voo]')}, de ${w('[data]')}. `) +
              (on[2]
                ? 'O regulamento de vocês prevê devolução integral quando o cancelamento parte da companhia. '
                : `Tenho direito à devolução, ${w('conforme a legislação vigente')}. `) +
              (on[3]
                ? 'Peço o valor de volta no mesmo cartão e a confirmação por escrito.'
                : w('Exijo uma solução imediata, sob pena das medidas cabíveis.')) +
              (on[4] ? x('Aproveito para cobrar a encomenda de março, que também não chegou.') : '') +
              (on[5] ? x('Lembro que a concorrente de vocês oferece hotel nesses casos.') : '') +
              (on[6] ? x('Nossa reserva no restaurante é às 20h, para seis pessoas.') : '');
            const up = () => {
              let q = 8,
                t = 0;
              IT.forEach((x, i) => {
                if (on[i]) {
                  q += x[2];
                  t += x[1];
                }
              });
              q = clamp(q, 4, 100);
              b.set([
                ['Qualidade', q, q < 45 ? 'var(--rose)' : q < 85 ? 'var(--yellow)' : 'var(--teal)'],
                ['Tokens', Math.min(100, t / 160), 'var(--sky)', t > 999 ? nf(t / 1000, 1) + ' mil' : t]
              ]);
              const junk = on[4] || on[5] || on[6];
              mail.innerHTML = carta();
              f.say(
                q >= 95
                  ? 'Um e-mail que a companhia consegue responder, feito com 480 tokens.'
                  : junk
                    ? 'Tem papel demais na pasta. Procure no e-mail o que vazou.'
                    : q > 50
                      ? 'Já dá para mandar, mas falta alguma coisa que só você sabe.'
                      : 'Com tão pouco, ela preenche os buracos com o que costuma aparecer em e-mails assim.',
                q >= 95 ? 'y' : junk ? 'n' : ''
              );
              falta(done, on.filter((v, i) => v !== i < 4).length, 'ajuste na pasta', 'ajustes na pasta');
              if (q >= 95) done();
            };
            el.append(
              h(
                'div.chips',
                IT.map((x, i) =>
                  h(
                    'button.chip',
                    {
                      'aria-pressed': 'false',
                      onclick: e => {
                        on[i] = !on[i];
                        e.currentTarget.setAttribute('aria-pressed', on[i]);
                        S.tick();
                        up();
                      }
                    },
                    x[0]
                  )
                )
              ),
              b,
              f,
              mail
            );
            up();
          },
          faz: 'Ligue os papéis que ajudam e desligue os que sobram, até o e-mail ficar sem amarelo e sem rosa.',
          veja: 'Em amarelo, o que a IA completou por conta própria. Em rosa, o que vazou de um papel que não devia estar na pasta.',
          ok: [
            'O e-mail bom saiu com 480 tokens. Os 15 mil da caixa de entrada e dos regulamentos alheios só acrescentaram assunto errado.',
            'Quanto mais papel na pasta, pior o modelo acha e usa cada informação. Em julho de 2025, a empresa Chroma testou 18 modelos em tarefas simples, mudando só o comprimento do texto, e o desempenho foi ficando menos confiável à medida que ele crescia.',
            'Antes de anexar uma folha, pergunte se o e-mail sairia pior sem ela. Se a resposta for não, deixe-a fora.'
          ],
          deep: [
            'O que já estava na pasta antes de você',
            '<p>Uma conversa nova não começa com a pasta vazia. O aplicativo já pôs ali um texto dele, que você não vê: a data de hoje, o tom a usar, o que recusar, como lidar com arquivos e buscas. A Anthropic publica as instruções que dá ao Claude nos aplicativos, e elas ocupam várias páginas. Se você ligou a memória ou escreveu preferências nas configurações, isso entra também.</p><p>Assim se entende por que o mesmo modelo é falante num aplicativo e seco no atendimento de uma loja. O modelo é o mesmo. Mudou a primeira folha da pasta, que a loja escreveu com as regras dela. E dá para usar isso a seu favor: uma instrução que você repete em toda conversa, como “responda em português simples, sem listas”, pode morar nas configurações e chegar sempre antes de você.</p>'
          ]
        },
        {
          t: 'Onde colocar a pergunta',
          p: [
            'A companhia respondeu ao e-mail com o regulamento inteiro, oitenta páginas. Você quer saber que cláusula fala de multa. O documento e a pergunta já estão decididos. Falta a ordem.'
          ],
          w: 'stops',
          d: {
            label: 'Posição da pergunta',
            at: 0,
            stops: [
              [
                'No início',
                0,
                'Há oitenta páginas entre a pergunta e o momento de responder. O modelo começa a escrever cercado pelas últimas cláusulas, longe do que você pediu.',
                58
              ],
              [
                'No meio',
                1,
                'A pergunta fica espremida entre cláusulas e pode ser lida como mais uma delas. É o pior lugar.',
                44
              ],
              [
                'No fim',
                2,
                'O documento vem antes, e a pergunta fica encostada na resposta. Em testes citados pela Anthropic, essa ordem melhorou a qualidade em até 30%.',
                88
              ]
            ].map(([t, p, d, q]) => ({
              t,
              h: `<div class="stack"><div style="display:grid;gap:5px">${[0, 1, 2, 3, 4]
                .map(i => {
                  const sl = [0, 2, 4][p];
                  return i === sl
                    ? '<div style="background:#FFC649;color:#00205B;border-radius:10px;padding:9px 12px;font-weight:700">Pergunta: qual cláusula fala de multa?</div>'
                    : '<div style="height:30px;border-radius:9px;background:repeating-linear-gradient(0deg,rgba(191,211,242,.28) 0 4px,transparent 4px 10px)"></div>';
                })
                .join(
                  ''
                )}</div><div class="bar"><span>Chance de acerto</span><i style="--v:${q};--c:${q > 80 ? 'var(--teal)' : q > 50 ? 'var(--yellow)' : 'var(--rose)'}"></i><b>${q > 80 ? 'alta' : q > 50 ? 'média' : 'baixa'}</b></div><p class="note">${d}</p></div>`
            }))
          },
          faz: 'Mova o controle e ponha a pergunta nos três lugares: no início, no meio e no fim do documento.',
          veja: 'A chance de a resposta sair boa muda, embora o texto e a pergunta sejam sempre os mesmos.',
          ok: [
            'Documento primeiro, pergunta por último. Entre pessoas a gente faz o contrário, pergunta e depois mostra o papel.',
            'O meio também é o pior lugar para a informação que você quer achar. Em testes com textos longos, os modelos acertavam mais quando a resposta estava no começo ou no fim.',
            'Com documento grande, peça em duas partes: “Copie os trechos que falam de multa. Depois responda com base neles”. Ao copiar, o modelo traz as linhas certas para perto da resposta. E você ganha um trecho para conferir com o original.'
          ]
        }
      ],
      fica: 'A IA não lembra de você. A cada resposta ela relê uma pasta com a conversa, os arquivos e as instruções, e só conhece o que está ali. Quando a pasta enche, as páginas antigas saem sem aviso. Compensa escolher o que entra, repetir o que não pode se perder e deixar a pergunta para o fim.',
      agora: 'Abra uma conversa nova e pergunte: “O que você sabe sobre mim?”. Depois faça a mesma pergunta numa conversa comprida que você já tem. O que aparecer na nova veio das notas de memória ou das suas preferências. O que aparecer só na comprida está na pasta dela. Procure ali um detalhe do começo que tenha sumido.'
    },

    {
      id: 'm1-modelos',
      t: 'Qual modelo usar para cada tarefa',
      tema: 'O que são os modelos de IA e qual a diferença entre eles?',
      ic: 'modelos',
      s: 'O que muda entre o leve, o equilibrado e o avançado',
      abre: [
        'Em 7 de agosto de 2025, quem abriu o ChatGPT encontrou o aplicativo de sempre e outra voz lá dentro. As respostas pareciam frias. Uma sessão de perguntas com o presidente da empresa, Sam Altman, virou uma enxurrada de pedidos pela volta do antigo.',
        'A tela era a mesma. O que a OpenAI tinha trocado era o modelo: saiu o GPT-4o, entrou o GPT-5. Para piorar, a peça que decidia entre responder rápido e pensar mais ficou quebrada boa parte do dia, e o recém-chegado pareceu, nas palavras de Altman, “bem mais burro”. Em poucos dias o anterior voltou, para assinantes.',
        'Foi um jeito brusco de ficar sabendo que existe um modelo dentro do aplicativo, e que trocá-lo muda a resposta. Nossa mensagem já foi cortada em tokens e posta na pasta. Falta saber quem vai lê-la.'
      ],
      cards: [
        {
          t: 'O aplicativo é o carro, o modelo é o motor',
          p: [
            'ChatGPT é um carro, e os motores dele têm nomes que começam por GPT. Claude e Gemini confundem mais, porque usam o mesmo nome para as duas coisas. O {{modelo}} também viaja: o motor que responde no seu celular pode estar no atendimento de uma loja, com outro nome na porta.'
          ],
          w: 'flip',
          d: {
            items: [
              {
                t: 'Anthropic (Claude)',
                i: 'estrela',
                b: '<p><b>Haiku</b> é o leve, rápido e barato.</p><p><b>Sonnet</b> é o equilibrado, para o dia a dia.</p><p><b>Opus</b> é o avançado. <b>Fable</b> fica um degrau acima, para o trabalho mais difícil.</p>'
              },
              {
                t: 'Google (Gemini)',
                i: 'globo',
                b: '<p><b>Flash-Lite</b> é o leve.</p><p><b>Flash</b> é o do meio: responde rápido e lida bem com imagem e áudio.</p><p><b>Pro</b> é o avançado, para raciocínio e documentos longos.</p>'
              },
              {
                t: 'OpenAI (GPT)',
                i: 'token',
                b: '<p><b>Luna</b> é o leve, para muitas tarefas curtas. <b>Sol</b> é o do meio. <b>Astra</b> é o mais capaz.</p><p>Na conta gratuita do ChatGPT, quem responde é o Luna.</p>'
              }
            ]
          },
          faz: 'Abra as três famílias, uma carta por vez.',
          veja: 'Os nomes mudam de empresa para empresa. Procure os tamanhos que se repetem em todas: um leve, um do meio e um avançado.',
          ok: [
            'Mudam os nomes e a escada se repete: um leve, um do meio, um avançado. O leve costuma ter menos {{parâmetros|parâmetro}}, faz menos contas por palavra e por isso responde depressa e custa pouco. O avançado faz mais contas e aguenta melhor o problema com muitas partes.',
            'Os números de versão mudam várias vezes por ano, e decorá-los é perda de tempo. Diante de três nomes estranhos no menu, basta descobrir qual deles é o leve.',
            'Em conta gratuita a escolha encolhe. Em dezembro de 2026, o ChatGPT gratuito responde com o Luna, o Gemini mostra só a opção “Auto” e decide sozinho, e no Claude o menu vai até o Sonnet. Se você não achar os três degraus, o motivo é o plano.'
          ],
          deep: [
            'De onde saíram esses nomes',
            '<p>Os da Anthropic vêm da literatura, e o tamanho dá a ordem. Haicai é um poema de três versos e 17 sílabas. Soneto tem catorze versos. Opus é “obra” em latim, a palavra que numera as composições de Beethoven. Fable, fábula, chegou depois e ficou com o degrau de cima. A OpenAI foi buscar os seus no céu, com Luna, Sol e Astra. O Google preferiu vocabulário de loja: Flash, Lite, Pro.</p><p>Fora dessas famílias existem os {{modelos abertos|modelo aberto}}, como o Llama, da Meta, e os da chinesa DeepSeek. A empresa publica os números do modelo, e quem tem computador para isso roda tudo em casa, sem mandar nada para fora. Um escritório de advocacia ou uma clínica pode ter bons motivos para preferir esse caminho, mesmo com um motor menos potente.</p>'
          ]
        },
        {
          t: 'Três modelos, uma corrida',
          p: [
            'Se o avançado é o melhor, por que alguém usaria outro? Porque toda resposta tem uma nota e uma demora, e muita tarefa não precisa da maior nota.',
            'A primeira tarefa é ler mil comentários, um por um, e marcar cada um como elogio ou reclamação. “Chegou quebrado” é reclamação. Não há muito mais a pensar.'
          ],
          w: (el, done) => {
            const T = [
              [
                'Classificar 1.000 comentários',
                [
                  [1, 96],
                  [2.6, 97],
                  [6, 97]
                ],
                'O leve empata na nota e termina muito antes. Mandar o avançado aqui é ir de caminhão à padaria.'
              ],
              [
                'Escrever o e-mail do voo',
                [
                  [1.2, 78],
                  [2.4, 92],
                  [5, 94]
                ],
                'O leve escreve um e-mail correto e sem sal. O equilibrado encosta no avançado em menos da metade do tempo.'
              ],
              [
                'Achar contradições em 3 contratos',
                [
                  [1.5, 46],
                  [3.4, 74],
                  [6, 95]
                ],
                'O leve terminou primeiro e deixou passar o que importava. Aqui errar sai mais caro que esperar.'
              ]
            ];
            let k = 0;
            const seen = new Set(),
              L0 = ['Leve', 'Equilibrado', 'Avançado'],
              lanes = L0.map((t, i) => {
                const d = h('i', {
                    style: {
                      position: 'absolute',
                      left: 0,
                      top: '4px',
                      width: '32px',
                      height: '32px',
                      borderRadius: '11px',
                      background: ['#3DF3D5', '#6DB3FF', '#FFC649'][i],
                      display: 'block'
                    }
                  }),
                  q = h('b', { style: { minWidth: '92px', textAlign: 'right', font: '700 .92rem/1.2 var(--disp)' } }, '');
                return {
                  d,
                  q,
                  e: h(
                    'div',
                    { style: { display: 'grid', gap: '4px' } },
                    h('div', { style: { display: 'flex', justifyContent: 'space-between' } }, h('span.lab', t), q),
                    h(
                      'div',
                      {
                        style: { position: 'relative', height: '40px', borderRadius: '14px', background: 'rgba(191,211,242,.14)' }
                      },
                      d
                    )
                  )
                };
              });
            const f = fb('O que essa tarefa ensina aparece aqui.');
            let raf = 0;
            const reset = () => {
              cancelAnimationFrame(raf);
              lanes.forEach(l => {
                l.d.style.transform = '';
                l.q.textContent = '';
              });
            };
            const go = () => {
              reset();
              const [, r, why] = T[k],
                t0 = performance.now(),
                me = k;
              const fr = n => {
                let all = true;
                lanes.forEach((l, i) => {
                  const p = Math.min(1, (n - t0) / 1000 / (r[i][0] * 0.42)),
                    w = l.d.parentElement.offsetWidth - 40;
                  l.d.style.transform = `translateX(${p * w + 4}px)`;
                  if (p < 1) all = false;
                  else if (!l.q.textContent) l.q.textContent = `nota ${r[i][1]} de 100`;
                });
                if (!all) raf = requestAnimationFrame(fr);
                else {
                  f.say(why, 'y');
                  seen.add(me);
                  falta(done, 2 - seen.size, 'corrida');
                  if (seen.size >= 2) done();
                }
              };
              raf = requestAnimationFrame(fr);
            };
            el.append(
              seg(
                T.map(t => t[0]),
                0,
                i => {
                  k = i;
                  reset();
                  f.say('Agora toque em “Dar a largada”.');
                },
                'Tarefa'
              ),
              ...lanes.map(l => l.e),
              h('div.row', h('button.btn.sm', { onclick: go }, 'Dar a largada')),
              f,
              h('p.note', 'Tempos e notas ilustrativos, para mostrar a troca entre rapidez e profundidade.')
            );
            falta(done, 2, 'corrida');
          },
          faz: 'Escolha uma tarefa e toque em “Dar a largada”. Faça isso com pelo menos duas tarefas.',
          veja: 'Quem chega primeiro e com que nota. Às vezes o mais rápido empata com os outros; às vezes fica bem atrás.',
          ok: [
            'Nos comentários, os três tiraram quase a mesma nota. Quando a tarefa tem um passo só, não sobra nada para o motor maior fazer, e você espera à toa. Nos contratos a distância aparece, porque é preciso guardar a cláusula 4 de um documento enquanto se lê a 12 de outro.'
          ]
        },
        {
          t: 'Três perguntas antes de escolher',
          p: [
            'O problema é difícil? Há pressa? Quantas vezes vai se repetir? O e-mail do voo, por exemplo, é simples, tem alguma pressa e acontece uma vez só.'
          ],
          w: (el, done) => {
            const v = { d: 50, p: 50, e: 50 },
              seen = new Set(),
              out = h('div.box', { 'aria-live': 'polite' }),
              b = bars([
                ['Leve', 0],
                ['Equilibrado', 0],
                ['Avançado', 0]
              ]);
            const up = () => {
              const l = 10 + v.p * 0.5 + v.e * 0.45 - v.d * 0.55,
                a = 6 + v.d * 0.95 - v.p * 0.18 - v.e * 0.22,
                m = 52 - Math.abs(v.d - 50) * 0.42 + (100 - Math.abs(v.p - 50)) * 0.08;
              const s = [l, m, a].map(x => clamp(x, 3, 100)),
                w = s.indexOf(Math.max(...s));
              b.set([
                ['Leve', s[0], '#3DF3D5'],
                ['Equilibrado', s[1], '#6DB3FF'],
                ['Avançado', s[2], '#FFC649']
              ]);
              out.innerHTML = [
                `<b>Comece pelo leve.</b> Ele dá conta de triagem, resumo curto, copiar dados de recibos e tudo o que se repete muito.`,
                `<b>Comece pelo equilibrado.</b> Ele dá conta de escrever, estudar, analisar uma planilha e da maior parte do seu dia.`,
                `<b>Vá de avançado.</b> É o caso de cruzar documentos, planejar com muitas restrições ou decidir algo difícil de desfazer.`
              ][w];
              seen.add(w);
              falta(done, 3 - seen.size, 'perfil', 'perfis');
              if (seen.size === 3) done();
            };
            el.append(
              range('Dificuldade do problema', {
                value: 50,
                fmt: x => (x < 34 ? 'simples' : x < 67 ? 'média' : 'alta'),
                on: x => {
                  v.d = x;
                  up();
                }
              }),
              range('Pressa', {
                value: 50,
                fmt: x => (x < 34 ? 'sem pressa' : x < 67 ? 'normal' : 'é para agora'),
                on: x => {
                  v.p = x;
                  up();
                }
              }),
              range('Quantas vezes vai se repetir', {
                value: 50,
                fmt: x => (x < 34 ? 'uma vez só' : x < 67 ? 'algumas vezes' : 'milhares de vezes'),
                on: x => {
                  v.e = x;
                  up();
                }
              }),
              h('span.lab', 'Quanto cada perfil combina com o seu caso (ilustrativo)'),
              b,
              out
            );
            up();
          },
          faz: 'Ajuste os três controles para um caso seu. Depois exagere, até cada um dos três perfis ter sido o recomendado.',
          veja: 'A recomendação muda embaixo, junto com as barras. Descubra qual das três perguntas mais pesa para chamar o avançado.',
          ok: [
            'Dá para usar dois no mesmo serviço. O leve fica na porta: lê todas as mensagens, resolve as fáceis e passa adiante só as complicadas. Em 2023, pesquisadores de Stanford testaram esse revezamento e, num dos conjuntos de perguntas, igualaram o melhor modelo da época gastando até 98% menos.',
            'Você pode fazer o mesmo à mão. Peça ao leve para resumir dez relatórios e leve ao avançado só os dois que pareceram estranhos. O custo de um erro pesa mais na escolha do que a fama do modelo: um cardápio com um adjetivo ruim se conserta, um contrato assinado não.'
          ]
        }
      ],
      fica: 'O aplicativo é o carro, o modelo é o motor, e quase toda marca vende três tamanhos. O maior ganha quando o problema tem muitas partes e empata quando a tarefa é simples. Comece pelo do meio, desça para repetir muito, suba quando errar sair caro.',
      agora: 'Abra o menu do seu assistente e veja que modelo está respondendo. Depois anote duas tarefas suas, a que mais se repete e a que mais custaria errar, e decida o degrau de cada uma. Se a conta gratuita não alcançar a segunda, você já sabe o que vai pedir a mais de conferência.'
    },

    {
      id: 'm1-esforco',
      t: 'Quando mandar a IA pensar mais',
      tema: 'O que é esforço? (reasoning effort)',
      ic: 'esforco',
      s: 'O que é o esforço de raciocínio e quando ele só faz você esperar',
      abre: [
        'Um caderno e uma caneta custam, juntos, R$ 11. O caderno custa R$ 10 a mais que a caneta. Quanto custa a caneta?',
        'Se R$ 1 lhe veio à cabeça, a companhia é boa. O psicólogo Shane Frederick publicou em 2005 um teste com um problema igual a esse. Daniel Kahneman, Nobel de Economia, conta que mais da metade dos estudantes de Harvard, Princeton e MIT errou. A caneta custa R$ 0,50. Se ela custasse R$ 1, o caderno custaria R$ 11, e os dois juntos, R$ 12.',
        'Quem acerta costuma ter tido a mesma ideia errada, e parou para conferir. A IA também pode soltar o que vem primeiro ou rascunhar antes de falar, e em vários aplicativos é você quem decide. A mensagem do voo já está na mão do modelo. Falta dizer quanto ele deve pensar.'
      ],
      cards: [
        {
          t: 'O que ela rascunha antes de responder',
          p: [
            '{{Modelos de raciocínio|modelo de raciocínio}} escrevem um rascunho antes da resposta, que o aplicativo mostra resumido ou esconde. O {{esforço}} regula o tamanho dele. O problema para testar: uma jaqueta de R$ 120 está com 25% de desconto, há um cupom de R$ 15 aplicado depois, e uma taxa de 8% no final.'
          ],
          w: (el, done) => {
            const LV = [
                ['Baixo', 0.8, 120],
                ['Médio', 3, 700],
                ['Alto', 7, 1900],
                ['Muito alto', 15, 4200],
                ['Máximo', 34, 9800]
              ],
              ST = [
                '120 com 25% de desconto: 120 × 0,75 = 90',
                'Tirar o cupom: 90 − 15 = 75',
                'Aplicar a taxa de 8%: 75 × 1,08 = 81',
                'Conferir a ordem: o cupom vem depois do desconto e antes da taxa',
                'Testar outra ordem: (120 − 15) × 0,75 × 1,08 = 85,05, que não segue o enunciado',
                'Refazer por outro caminho: 81 ÷ 1,08 + 15 = 90, e 90 ÷ 0,75 = 120. Fecha',
                'Procurar ambiguidades no enunciado: nenhuma relevante'
              ],
              SH = [2, 3, 4, 6, 7];
            const seen = new Set();
            const tr = h('div.term'),
              an = h('div.paper'),
              st = h('div.stats');
            let id = 0;
            const draw = i => {
              const me = ++id;
              const [, s, t] = LV[i];
              st.innerHTML = [
                ['Espera', `~${nf(s, s < 1 ? 1 : 0)} s`],
                ['Rascunho', `~${nf(t)}`],
                ['Resultado', i ? 'correto' : 'errado']
              ]
                .map(
                  ([a, b], k) =>
                    `<div class="box"><b style="color:${k === 2 ? (i ? 'var(--teal-l)' : 'var(--rose)') : 'inherit'}">${b}</b><br><span>${a}${k === 1 ? ' (tokens)' : ''}</span></div>`
                )
                .join('');
              tr.innerHTML = '<span class="d">rascunho interno</span>\n';
              an.style.opacity = 0.25;
              const l = ST.slice(0, SH[i]);
              l.forEach((x, j) =>
                setTimeout(
                  () => {
                    if (me !== id) return;
                    tr.insertAdjacentHTML('beforeend', `<span class="${j > 2 ? 'y' : 'g'}">${j > 2 ? '↻' : '•'}</span> ${x}\n`);
                    if (j === l.length - 1) {
                      an.style.opacity = 1;
                    }
                  },
                  calm() ? 0 : 120 + j * 170
                )
              );
              an.innerHTML = i
                ? '<b>Resposta: R$ 81,00</b>' + (i > 2 ? '<br>A mesma do esforço médio, depois de muito mais espera.' : '')
                : '<b>Resposta: R$ 75,00</b><br>Parou antes da taxa de 8%.';
              seen.add(i);
              falta(done, seen.size < 4 ? 4 - seen.size : seen.has(0) ? '' : 'Falta passar pelo Baixo', 'nível', 'níveis');
              if (seen.has(0) && seen.size >= 4) done();
            };
            el.append(
              range('Esforço de raciocínio', { min: 0, max: 4, value: 1, fmt: i => LV[i][0], on: draw }),
              st,
              tr,
              an,
              h('p.note', 'Tempos e tokens ilustrativos.')
            );
            draw(1);
          },
          faz: 'Comece no Baixo e suba até o Máximo, um nível por vez.',
          veja: 'A espera, o tamanho do rascunho e o resultado. Descubra em que nível a resposta fica certa e a partir de qual você só espera mais.',
          ok: [
            'No baixo ela parou antes da taxa. No médio acertou, e dali em diante só conferiu o que já estava certo. O melhor esforço é o menor que ainda acerta.',
            'O rascunho ajuda por um motivo que você já conhece. O modelo escreve um token por vez e só enxerga o que está na pasta. Sem rascunho, o preço final sairia de um chute só, logo no começo da resposta. Com rascunho, o 90 e o 75 ficam escritos, e cada conta se apoia na anterior, como quem resolve no papel em vez de responder de cabeça.'
          ],
          deep: [
            'De onde veio esse botão',
            '<p>Veio de uma frase. Em 2022, pesquisadores acrescentaram “vamos pensar passo a passo” a problemas de matemática, e o acerto de um mesmo modelo num dos testes saltou de 17,7% para 78,7%. As empresas passaram então a treinar modelos que fazem isso sem ninguém pedir, e a oferecer um controle para dosar.</p><p>Nos aplicativos o controle se chama “Pensar”, “Raciocínio” ou “Pensamento estendido”. Para quem programa, ele aparece em degraus, do baixo ao máximo, com o nome de effort ou reasoning effort. A documentação da Anthropic avisa que o degrau orienta o modelo sem garantir quanto ele vai escrever.</p><p>O rascunho gasta tokens e entra na cota do seu plano, mesmo quando você não o vê. É mais um motivo para não deixar tudo no máximo.</p>'
          ]
        },
        {
          t: 'Quanto esforço esta tarefa pede',
          p: [
            'Duas perguntas resolvem quase todos os casos. Quantos passos dependem um do outro? Quanto custa errar? Traduzir “bom dia” tem um passo e nenhum risco. Num cronograma em que a tarefa 7 espera a 3 e a 5, um erro no começo derruba o resto.'
          ],
          w: 'sort',
          d: {
            zones: [
              { id: 'b', t: 'Esforço baixo', s: 'Resposta direta, um passo' },
              { id: 'm', t: 'Esforço médio', s: 'Alguns critérios para equilibrar' },
              { id: 'a', t: 'Esforço alto', s: 'Muitos passos ou erro caro' }
            ],
            items: [
              {
                t: 'Traduzir “bom dia” para italiano',
                z: 'b',
                why: 'Um passo, sem ambiguidade. Pensar mais só atrasa.',
                no: 'Não há o que rascunhar: a tradução é uma palavra só, e ela vem de primeira.'
              },
              {
                t: 'Montar cronograma com 12 dependências',
                z: 'a',
                why: 'Mexer numa data empurra as outras. No rascunho os conflitos aparecem antes de chegar a você.',
                no: 'Parece só preencher datas, mas cada uma depende de outras. Com pressa, a terceira contradiz a primeira.'
              },
              {
                t: 'Deixar o e-mail do voo mais cordial',
                z: 'm',
                why: 'Dá para errar no tom ou perder uma informação, mas uma decisão não trava a outra.',
                no: 'É mais que copiar e menos que um quebra-cabeça. Há tom e conteúdo para equilibrar, e pouca coisa depende de outra.'
              },
              {
                t: 'Achar o erro em uma demonstração matemática',
                z: 'a',
                why: 'Cada linha se apoia na anterior, e uma falha invalida o que vem depois.',
                no: 'Lida depressa, toda demonstração parece certa. Para achar a falha é preciso refazer linha por linha.'
              },
              {
                t: 'Extrair a data de um recibo',
                z: 'b',
                why: 'A data está escrita ali. É localizar e copiar.',
                no: 'Documento dá a impressão de coisa séria, mas aqui é localizar e copiar. Se a foto estiver tremida, tire outra: pensar mais não a deixa nítida.'
              },
              {
                t: 'Comparar dois planos de celular',
                z: 'm',
                why: 'São poucas variáveis, com alguma conta e algum gosto pessoal.',
                no: 'Há preço, franquia e fidelidade para pôr na balança. É mais que um passo e bem menos que um contrato.'
              }
            ]
          },
          faz: 'Leve cada uma das seis tarefas ao esforço que ela pede: baixo, médio ou alto.',
          veja: 'A explicação de cada encaixe diz o que o rascunho resolveria ali, ou por que ele não faz falta.',
          ok: [
            'Erra-se nos dois sentidos. Há quem deixe o raciocínio ligado para tudo e espere meio minuto por uma tradução. E há quem faça uma pergunta de cinco partes no modo rápido e receba, em segundos, um texto fluente que esqueceu duas delas.',
            'Pensar demais também atrapalha. Em 2025, um estudo com pesquisadores da Anthropic deu a modelos de raciocínio perguntas como esta: você tem uma maçã e uma laranja, e alguém calcula em 61% a chance de ter acertado a variedade das duas; quantas frutas você tem? São duas. Com mais tempo, alguns modelos erravam mais, porque tentavam encaixar os 61% na conta.'
          ]
        },
        {
          t: 'Diga o que torna a resposta boa',
          p: [
            'O botão de pensar mais muda de lugar em cada aplicativo e pode nem aparecer na conta gratuita. Com botão ou sem ele, o modelo precisa saber o que verificar enquanto rascunha, e quem define isso é você, no pedido.'
          ],
          w: 'wipe',
          d: {
            la: 'Pedido seco',
            lb: 'Pedido com critério',
            a: '<p><b>“Qual proposta é melhor, A ou B?”</b></p><p style="margin-top:10px">Resposta típica: “A proposta A parece mais vantajosa, por ter o menor preço.”</p><p style="margin-top:10px;color:#8A0F47">Prazo, multa e garantia ficaram de fora.</p>',
            b: '<p><b>“Compare A e B em preço total, prazo e risco de atraso. Diga o que falta saber e só então recomende.”</b></p><p style="margin-top:10px">Resposta típica: “A custa menos, mas não prevê multa se a obra atrasar. Falta saber quem compra o material. Se você tem data para se mudar, fico com B.”</p>',
            foot: 'Com modelos de raciocínio, descreva o objetivo e os critérios. Não é preciso ditar cada passo do pensamento.'
          },
          faz: 'Arraste a cortina até um lado e depois até o outro, para ler os dois pedidos inteiros.',
          veja: 'Os dois falam das mesmas propostas para uma reforma. Ache, no segundo, a parte que diz à IA o que verificar.',
          ok: [
            'O primeiro pedido deixou o modelo escolher o critério, e ele ficou com o que mais aparece em comparações, o preço. O segundo deu três medidas e uma ordem: comparar, apontar o que falta, recomendar. A recomendação saiu depois das contas.',
            '“Pense bastante” aumenta o rascunho sem dizer o que pôr nele. Critério diz. Para achar o seu, imagine a resposta que deixaria você irritado e escreva o contrário no pedido. Se o medo é um orçamento que esquece o frete, peça o preço com o frete.'
          ],
          deep: [
            'Onde fica o botão na conta gratuita',
            '<p>No ChatGPT, dá para pedir mais raciocínio numa mensagem por vez, junto da caixa de texto ou no menu “+”. No Gemini, os níveis valem para todos desde outubro de 2026. No Claude, a página de ajuda não diz se a conta gratuita tem o ajuste.</p>'
          ]
        }
      ],
      fica: 'A mensagem do voo fez o caminho inteiro. Foi cortada em tokens, entrou na pasta com o resto da conversa, passou para um modelo e, se você deixou, virou rascunho antes de sair como resposta. O esforço é o tamanho desse rascunho. Compensa quando um passo depende do outro, e só atrasa quando a resposta é imediata.',
      agora: 'Pegue uma decisão sua com pelo menos três condições, como dois aluguéis ou duas escolas. Escreva as condições no pedido, ligue o raciocínio se o aplicativo deixar e peça a comparação antes da recomendação. Se a resposta esquecer uma das três, cobre.'
    }
  ],

  quiz: [
    {
      t: 'O regulamento que a IA esqueceu',
      p: [
        'Você colou o regulamento da companhia, com oitenta páginas, no começo de uma conversa. Trinta mensagens depois, o aplicativo avisa que resumiu o começo da conversa para abrir espaço. Você pergunta de novo o prazo de reembolso, e a resposta não bate com a primeira. O que você faz?'
      ],
      w: 'mcq',
      d: {
        o: [
          [
            'Troco pelo modelo mais avançado e repito a pergunta.',
            false,
            'O avançado lê a mesma pasta. Se o regulamento saiu dela, ele também não o enxerga.'
          ],
          [
            'Ligo o raciocínio, para ela pensar mais.',
            false,
            'Rascunhar ajuda a ligar informações que estão na pasta. Uma página que saiu não volta por causa disso.'
          ],
          [
            'Colo de novo a parte sobre reembolso e pergunto logo abaixo.',
            true,
            'O trecho volta para a pasta e fica encostado na pergunta. São duas lições de contexto num gesto só, e dá para conferir com o papel.'
          ],
          [
            'Pergunto cinco vezes e fico com a resposta que mais se repetir.',
            false,
            'O sorteio explica pequenas diferenças de redação. Sem o documento à vista, cinco respostas são cinco palpites parecidos.'
          ]
        ]
      }
    },
    {
      t: 'Verdadeiro ou falso',
      p: ['Decida antes de olhar a explicação.'],
      w: 'vf',
      d: {
        items: [
          {
            t: 'A IA citou a lei, o artigo e o ano sem hesitar. Então ela consultou essa lei em algum lugar.',
            v: false,
            why: 'Citar com segurança é escrever o que costuma vir depois de “conforme a lei”. Consulta só acontece quando há um documento na pasta ou uma ferramenta de busca ligada, e aí você pode pedir a fonte e abri-la.',
            vis: '<div class="box"><div class="bar"><span>Fluência</span><i style="--v:96"></i><b>96%</b></div><div class="bar" style="margin-top:8px"><span>Verdade</span><i style="--v:50;--c:var(--yellow)"></i><b>?</b></div><p class="note" style="margin-top:8px">Uma não informa nada sobre a outra.</p></div>'
          },
          {
            t: 'Para separar mil comentários em elogio e reclamação, o modelo leve serve tão bem quanto o mais caro.',
            v: true,
            why: 'A tarefa tem um passo só, repetido mil vezes. Não sobra nada para o modelo maior fazer melhor, e ele demora mais.',
            vis: '<div class="box"><div class="bar"><span>Leve</span><i style="--v:18;--c:#3DF3D5"></i><b>1 s</b></div><div class="bar" style="margin-top:8px"><span>Avançado</span><i style="--v:100;--c:#FFC649"></i><b>6 s</b></div><p class="note" style="margin-top:8px">Mesma nota ao classificar comentários, com tempos ilustrativos.</p></div>'
          }
        ]
      }
    }
  ]
});
