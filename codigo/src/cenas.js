/* Ilustrações animadas das páginas de leitura: CENA['m1-oque'] = () => '<svg ...>'
   Quadro de 400 x 320, sempre na largura toda da moldura. No celular aparece só a faixa do meio (y 65 a 255);
   no computador, o quadro inteiro e mais até 80 unidades acima e abaixo, para a moldura acompanhar a altura do texto.
   Tudo o que conta a história fica na faixa; o resto é cenário, desenhado de -160 a 480.
   O desenho parado é o quadro final. As animações (classes cn-* no style.css) partem de outro lugar e chegam nele,
   então movimento reduzido mostra a cena pronta. */
const CENA = (() => {
  const C = {
    n: '#00205B',
    p: '#001640',
    m: '#022964',
    a: '#0E53AB',
    b: '#1862BC',
    k: '#407EC9',
    s: '#6DB3FF',
    o: '#BFD3F2',
    u: '#A9C1E8',
    f: '#E9F1FD',
    w: '#fff',
    t: '#01CFB5',
    l: '#3DF3D5',
    d: '#0B8978',
    e: '#076655',
    i: '#B9F5EA',
    y: '#FFC649',
    q: '#D9971A',
    j: '#FFE7AE',
    r: '#AC145A',
    z: '#FF9DBD',
    v: '#0A5F7C'
  };
  const c = x => C[x] || x;
  /* Peças básicas */
  /* Faixas de largura inteira que encostam na borda continuam para fora do quadro */
  const R = (x, y, w, h, r, f, a = '') => {
    const y2 = y + h >= 320 && w >= 400 ? 480 : y + h,
      y1 = y <= 0 && w >= 400 ? -160 : y;
    return `<rect x="${x}" y="${y1}" width="${w}" height="${y2 - y1}" rx="${r}" fill="${c(f)}" ${a}/>`;
  };
  const O = (x, y, r, f, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c(f)}" ${a}/>`;
  const E = (x, y, rx, ry, f, a = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c(f)}" ${a}/>`;
  const P = (d, f, a = '') => `<path d="${d}" fill="${c(f)}" ${a}/>`;
  const S = (d, f, w = 4, a = '') =>
    `<path d="${d}" fill="none" stroke="${c(f)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
  const G = (t, ...x) => `<g transform="${t}">${x.join('')}</g>`;
  /* Grupo que se move: classe, origem do giro, variáveis (--x --y --r --s --o --t --d), filhos */
  const M = (k, [x, y], v, ...z) => `<g class="${k}" style="transform-origin:${x}px ${y}px;${v}">${z.join('')}</g>`;
  /* Peça com espessura, como os botões do curso */
  const B = (x, y, w, h, r, f, e, z = 6) => R(x, y + z, w, h, r, e) + R(x, y, w, h, r, f);
  const som = (x, y, r) => E(x, y, r, Math.max(3, r * 0.1), 'p', 'opacity=".28"');
  const T = (t, x, y, z, f, a = '') =>
    `<text x="${x}" y="${y}" font-size="${z}" font-weight="800" font-family="Montserrat,sans-serif" text-anchor="middle" fill="${c(f)}" ${a}>${t}</text>`;
  const linhas = (x, y, ws, f, h = 6, g = 13) => ws.map((w, i) => R(x, y + i * g, w, h, h / 2, f)).join('');
  const tk = (m, x, y, w, a = '') =>
    `<g class="toke" transform="translate(${x} ${y}) scale(${w / 100})" ${a}><image href="${tokeSrc(m)}" width="100" height="108"/></g>`;
  const arcos = (x, y, r, f, a = 0.3) =>
    `<g fill="none" stroke="${c(f)}" stroke-opacity="${a}" stroke-width="2">${[0, 1, 2, 3].map(i => `<circle cx="${x}" cy="${y}" r="${r + i * 34}"/>`).join('')}</g>`;
  const X = (bg, ...x) =>
    `<svg viewBox="0 0 400 320">${R(0, 0, 400, 320, 0, bg)}${x.join('')}</svg>`;
  /* Luva apontando para baixo; ponta do dedo em 0,0 */
  const dedo = (cuff = 'y', manga = 'n') =>
    R(-15, -430, 48, 332, 8, manga) +
    R(-20, -106, 58, 18, 9, cuff) +
    R(-14, -92, 50, 48, 19, 'w') +
    R(-9, -62, 19, 62, 9.5, 'w') +
    P('M36-74v12a18 18 0 01-18 18h-8v-9h6a20 20 0 0020-21z', 'o') +
    S('M12-60v12M23-61v11', 'u', 2.5) +
    G('rotate(24 -14 -66)', R(-22, -78, 15, 32, 7.5, 'w'));
  /* Luva fechada segurando algo; centro em 0,0, braço para a direita */
  const mao = (cuff = 'y', manga = 'n') =>
    R(34, -17, 120, 38, 8, manga) +
    R(24, -21, 17, 46, 8, cuff) +
    R(-20, -23, 48, 48, 19, 'w') +
    P('M28 2v4a19 19 0 01-19 19H-1a19 19 0 01-18-12 40 40 0 0047-11z', 'o') +
    S('M-13-8H4M-13 2H4M-11 12H4', 'u', 2.5);
  const maca = (f = '#E23E6E', g = '#B02452') =>
    P('M20 10C25 4 38 5 38 20c0 12-9 19-13 19-2 0-3-1-5-1s-3 1-5 1C11 39 2 32 2 20 2 5 15 4 20 10z', f) +
    P('M38 20c0 12-9 19-13 19-2 0-3-1-5-1s-3 1-5 1c-3 0-8-4-11-10 12 6 27 3 33-16 1 2 1 4 1 7z', g) +
    S('M20 10c0-4 1-6 4-8', 'n', 3) +
    P('M23 7c2-6 8-8 13-6-1 6-7 9-13 6z', 'd') +
    S('M8 17c1-3 3-4 5-5', 'w', 3, 'opacity=".55"');
  const limao = () =>
    P('M2 23C4 11 17 4 28 8c4 1 7-1 10 1s1 6 2 10c1 12-10 19-21 18-4 0-7 3-11 1S3 31 2 23z', 'y') +
    P('M40 19c1 12-10 19-21 18-4 0-7 3-11 1-3-1-5-5-6-9 13 7 32 4 37-15z', 'q') +
    S('M10 18c2-3 5-5 8-5', 'w', 3, 'opacity=".6"');
  /* Farol pequeno, a imagem que o curso usa para falar de criação; base no meio em 0,0 */
  const farol = (faixa = 'r', luz = 'y') =>
    P('M-9-58H9l6 58h-30z', 'w') +
    P('M3-58h6l6 58H5z', 'o') +
    P('M-10.300-46h20.600l1.300 12h-23.200zM-12.700-22h25.400l1.300 12h-28z', faixa) +
    R(-13, -62, 26, 5, 2.5, 'n') +
    R(-8, -75, 16, 13, 2, luz) +
    P('M-11-75L0-86l11 11z', 'n');
  const balao = (x, y, w, h, f, lado = 'e') =>
    R(x, y, w, h, Math.min(20, h / 3), f) +
    (lado === 'e'
      ? P(`M${x + 20} ${y + h - 6}h26l-28 22z`, f)
      : P(`M${x + w - 20} ${y + h - 6}h-26l28 22z`, f));
  const Z = {};

  /* ---------- Módulos: campo de cor inteiro ---------- */
  Z.m1 = () =>
    X(
      't',
      arcos(226, 150, 74, 'w', 0.35),
      R(0, 226, 400, 94, 0, 'd'),
      /* teclado */
      [0, 1, 2, 3, 4].map(i => B(-34 + i * 92, 268, 82, 60, 14, 'e', '#054F42', 7) + B(-70 + i * 92, 346, 82, 60, 14, 'e', '#054F42', 7)).join(''),
      /* esteira */
      som(246, 232, 130),
      R(118, 196, 270, 28, 14, 'n'),
      R(124, 200, 258, 9, 4.5, 'b'),
      [138, 178, 218, 258, 298, 338, 368].map(x => O(x, 214, 5, 's')).join(''),
      /* pedaços que saem da máquina */
      M('cn', [0, 0], '--x:-66px;--t:1.500s;--d:1.300s;--e:cubic-bezier(.3,0,.2,1)', B(262, 172, 26, 22, 6, 'y', 'q', 4)),
      M('cn', [0, 0], '--x:-98px;--t:1.500s;--d:1.050s;--e:cubic-bezier(.3,0,.2,1)', B(294, 172, 34, 22, 6, 'w', 'o', 4)),
      /* máquina */
      B(166, 92, 92, 104, 20, 'n', 'p', 5),
      R(178, 106, 68, 38, 10, 'a'),
      M('cn-gira', [198, 125], '--t:6s', dente(198, 125, 13, 'l')),
      M('cn-gira', [225, 125], '--t:6s;--v:-360deg', dente(225, 125, 11, 'y')),
      linhas(180, 158, [44, 26], 'k', 7, 14),
      O(240, 175, 7, 'l'),
      R(158, 180, 14, 20, 5, 'p'),
      R(252, 180, 14, 20, 5, 'p'),
      /* resposta */
      M('cn', [310, 168], '--s:.3;--o:0;--t:.700s;--d:2.300s;--e:cubic-bezier(.3,1.500,.5,1)', balao(286, 76, 100, 74, 'w'), linhas(302, 94, [68, 54, 62], 'u', 7, 14)),
      /* a tecla Enter e o dedo */
      som(76, 238, 66),
      R(14, 146, 124, 92, 22, '#8FB0DF'),
      M(
        'cn-aperta',
        [0, 0],
        '',
        R(14, 134, 124, 92, 22, 'o'),
        R(24, 138, 104, 74, 16, 'w'),
        S('M98 160v14a8 8 0 01-8 8H54M67 168l-14 14 14 14', 'n', 9),
        G('translate(98 168) rotate(12)', dedo('y', 'a'))
      )
    );
  function dente(x, y, r, f) {
    return (
      [0, 45, 90, 135].map(a => R(x - 3, y - r - 3, 6, r * 2 + 6, 2, f, `transform="rotate(${a} ${x} ${y})"`)).join('') +
      O(x, y, r, f) +
      O(x, y, r * 0.4, 'a')
    );
  }

  Z.m2 = () => {
    /* painel de ferramentas: contorno pintado, peça pendurada */
    const furos = Array.from({ length: 100 }, (_, i) => O(20 + (i % 10) * 40, ((i / 10) | 0) * 40 - 140, 3, '#4C95E6')).join('');
    const lapis = f =>
      R(-10, -52, 20, 78, 3, f ? f : 'y') + (f ? P('M-10 26h20L0 50z', f) : R(3, -52, 7, 78, 2, 'q') + R(-10, -62, 20, 14, 5, 'z') + R(-10, -52, 20, 6, 0, 'o') + P('M-10 26h20L0 50z', 'j') + P('M-4 40h8L0 50z', 'n'));
    const pincel = f =>
      R(-6, -56, 12, 62, 6, f || 'r') + R(-10, 2, 20, 18, 3, f || 'o') + P('M-11 20h22c2 14-6 18-11 32-5-14-13-18-11-32z', f || 't');
    const cam = f =>
      R(-36, -22, 72, 50, 12, f || 'n') + R(-14, -32, 28, 16, 6, f || 'n') + (f ? '' : R(-36, -8, 72, 6, 0, 'a') + O(0, 4, 19, 'o') + O(0, 4, 13, 'a') + O(-4, 0, 4, 'w') + O(26, -14, 4, 'y'));
    const mic = f =>
      R(-15, -46, 30, 52, 15, f || 'd') + (f ? '' : S('M-7-30H7M-7-20H7M-7-10H7', 'i', 3)) + S('M-23-10a23 23 0 0046 0', f || 'n', 6) + R(-3, 12, 6, 22, 3, f || 'n') + R(-15, 32, 30, 7, 3.5, f || 'n');
    const lupa = f =>
      G('rotate(-35)', R(-6, 20, 12, 48, 6, f || 'n'), O(0, -2, 28, f || 'n'), f ? '' : O(0, -2, 20, 'f') + S('M-10-6a11 11 0 018-8', 'w', 4));
    const pino = (x, y) => R(x - 3, y - 8, 6, 14, 3, 'n');
    return X(
      's',
      furos,
      R(0, 262, 400, 58, 0, 'k'),
      R(0, 262, 400, 8, 0, 'a'),
      G('translate(52 160) rotate(6)', lapis('#3F86D8')),
      G('translate(46 154) rotate(4)', lapis()),
      pino(46, 96),
      G('translate(126 126)', cam('#3F86D8')),
      G('translate(121 120)', cam()),
      pino(121, 90),
      G('translate(124 206) rotate(90)', pincel('#3F86D8')),
      G('translate(121 200) rotate(90)', pincel()),
      pino(80, 196),
      pino(152, 196),
      G('translate(346 146)', mic('#3F86D8')),
      G('translate(341 140)', mic()),
      pino(341, 92),
      G('translate(228 146)', lupa('#3F86D8')),
      pino(228, 114),
      M(
        'cn',
        [262, 190],
        '--x:-39px;--y:-34px;--r:-14deg;--t:1.100s;--d:.700s;--e:cubic-bezier(.5,0,.15,1)',
        G('translate(262 176) rotate(6)', lupa()),
        G('translate(302 226) rotate(48)', mao('y', 'n'))
      )
    );
  };

  Z.m3 = () =>
    X(
      'y',
      O(204, 150, 118, 'j', 'opacity=".55"'),
      R(0, 238, 400, 82, 0, 'q'),
      R(0, 238, 400, 7, 0, '#B97C0C'),
      M('cn', [0, 0], '--o:0;--t:.300s;--d:1.500s', P('M68 92L200 78v150L72 122z', '#FFF6DC', 'opacity=".7"')),
      /* cenário pintado */
      R(148, 220, 6, 30, 3, 'n'),
      R(262, 220, 6, 30, 3, 'n'),
      B(138, 88, 140, 134, 10, 'n', 'p', 5),
      R(146, 96, 124, 118, 5, 'a'),
      `<clipPath id="cm3"><rect x="146" y="96" width="124" height="118" rx="5"/></clipPath><g clip-path="url(#cm3)">`,
      O(178, 124, 14, 'y'),
      P('M200 214c10-34 60-40 80-22v30h-80z', 'd'),
      P('M140 196q14-8 28 0t28 0 28 0 28 0 28 0v24H140z', 'k'),
      G('translate(238 192) scale(.92)', farol()),
      '</g>',
      /* refletor */
      S('M44 120v118M44 160l-22 80M44 160l22 80', 'n', 6),
      G('translate(44 104) rotate(-8)', R(-30, -22, 52, 44, 12, 'n'), R(14, -28, 14, 56, 5, 'p'), R(24, -24, 8, 48, 4, 'w')),
      /* cadeira de direção e Toke */
      som(334, 250, 48),
      S('M306 246l56-52M362 246l-56-52', 'n', 7),
      R(298, 186, 72, 11, 5, 'r'),
      tk('uau', 303, 106, 62),
      S('M302 190v-42M366 190v-42', 'n', 6),
      R(298, 146, 13, 10, 5, 'n'),
      R(357, 146, 13, 10, 5, 'n'),
      /* claquete */
      M(
        'cn',
        [0, 0],
        '--y:30px;--o:0;--t:.600s;--d:.200s',
        G(
          'translate(70 178) rotate(-7)',
          R(0, 18, 104, 66, 9, 'p'),
          R(0, 12, 104, 66, 9, 'm'),
          linhas(12, 40, [48, 34], 'k', 6, 14),
          R(72, 38, 20, 24, 5, 't'),
          R(0, 4, 104, 16, 5, 'w'),
          P('M12 4h16l-10 16H2zM44 4h16L50 20H34zM76 4h16L82 20H66z', 'n'),
          M('cn', [6, 6], '--r:-26deg;--t:.340s;--d:1.100s;--e:cubic-bezier(.6,0,1,.6)', G('rotate(-5 6 4)', R(0, -14, 104, 16, 5, 'w'), P('M2-14h16L28 2H12zM34-14h16L60 2H44zM66-14h16L92 2H76z', 'n')))
        )
      )
    );

  Z.m4 = () =>
    X(
      'z',
      R(0, 0, 400, 320, 0, '#F584AA', 'opacity=".5"'),
      Array.from({ length: 7 }, (_, i) => R(i * 64 - 12, -160, 30, 432, 0, 'z', 'opacity=".75"')).join(''),
      R(0, 272, 400, 48, 0, 'r'),
      R(0, 264, 400, 12, 0, '#8A0F47'),
      /* batente e escuro de dentro */
      R(56, 6, 200, 268, 10, 'w'),
      R(70, 20, 172, 254, 4, 'p'),
      P('M180 20h62v254h-62z', 'm'),
      `<clipPath id="cm4"><path d="M120 20h122v254H120z"/></clipPath><g clip-path="url(#cm4)">`,
      O(206, 152, 78, 'a', 'opacity=".55"'),
      tk('serio', 160, 96, 104),
      '</g>',
      /* folha da porta, entreaberta */
      M(
        'cn',
        [70, 150],
        '--sx:1.420;--t:.900s;--d:.600s',
        P('M70 20l104 12v230L70 274z', 'a'),
        P('M166 31l8 1v230l-8 1z', 'n'),
        P('M86 40l62 7v76l-62 3zM86 146l62-1v88l-62 9z', 'b'),
        O(154, 158, 8, 'y'),
        O(152, 156, 3, 'j')
      ),
      /* corrente */
      R(236, 118, 16, 26, 5, 'q'),
      M('cn', [0, 0], '--y:-6px;--t:.500s;--d:1.100s', S('M160 112q42 34 82 18', 'q', 8), S('M160 112q42 34 82 18', 'y', 8, 'stroke-dasharray="7 9"')),
      R(150, 102, 18, 18, 5, 'q'),
      /* a oferta que chega de fora */
      M(
        'cn',
        [300, 176],
        '--x:60px;--t:.900s;--d:.100s',
        G('translate(304 158) rotate(-8)', R(-34, -26, 68, 52, 7, 'j'), P('M-34-20L0 8l34-28v-2a5 5 0 00-5-4h-58a5 5 0 00-5 4z', 'y'), O(0, 6, 10, 'r'), S('M-4 6h8', 'z', 3)),
        G('translate(334 180) rotate(12)', mao('n', 'd'))
      )
    );

  Z.m5 = () => {
    const caixa = (x, y, w, h, f, e) => B(x, y, w, h, 8, f, e, 5) + R(x + w / 2 - 6, y, 12, 17, 2, e) + S(`M${x + 12} ${y + h - 12}l4 4 8-9`, e, 3.5);
    return X(
      'i',
      arcos(112, 140, 92, 'd', 0.22),
      R(0, 244, 400, 76, 0, 'd'),
      R(0, 244, 400, 7, 0, 'e'),
      /* conversa */
      som(96, 252, 74),
      R(22, 84, 150, 122, 32, 'n'),
      P('M44 192h44l-46 46z', 'n'),
      O(64, 144, 10, 'l'),
      O(97, 144, 10, 'l', 'opacity=".7"'),
      O(130, 144, 10, 'l', 'opacity=".4"'),
      /* trabalho feito */
      som(308, 252, 84),
      caixa(238, 196, 66, 46, 'y', 'q'),
      caixa(312, 196, 66, 46, 'w', 'u'),
      /* braço que sai da conversa */
      M(
        'cn-braco',
        [164, 130],
        '',
        S('M164 132C196 132 200 92 232 84', 'n', 22),
        S('M164 132C196 132 200 92 232 84', 'a', 12),
        O(172, 132, 17, 'p'),
        O(172, 132, 8, 'l'),
        M(
          'cn-braco2',
          [232, 84],
          '',
          S('M232 84l42 8', 'n', 20),
          O(232, 84, 15, 'p'),
          O(232, 84, 7, 'l'),
          R(262, 78, 26, 30, 8, 'p'),
          S('M252 132v-14q0-10 10-10h30q10 0 10 10v14', 'p', 9),
          caixa(248, 128, 58, 44, 't', 'd')
        )
      ),
      S('M326 178l12 12 22-26', 'd', 9)
    );
  };

  Z.m6 = () =>
    X(
      'l',
      M('cn', [0, 0], '--y:70px;--t:1.600s;--d:.200s', O(262, 116, 40, 'y'), `<circle cx="262" cy="116" r="54" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>`),
      P('M-10 210L70 118l44 46 52-72 74 92 40-38 130 96v80H-10z', 't'),
      P('M166 92l26 32-14 8-12-9-14 6-9-6zM70 118l18 19-11 6-9-6-14 0z', 'w'),
      P('M-10 226c60-34 120-30 190-14s150 14 230-14v130H-10z', 'd'),
      P('M-10 262c80-26 170-16 230-6s120 6 190-12v240H-10z', 'e'),
      /* caminho com bandeirinhas */
      P('M84 480C146 430 160 380 150 330c-10-50 96-44 86-76-7-22-70-14-62-38 5-14 34-14 44-22-4 10-24 14-24 24 2 16 72 8 82 40 12 40-46 42-26 72 24 38 40 80 62 154z', 'j'),
      [
        [232, 194, 0.55],
        [186, 220, 0.8],
        [262, 236, 1]
      ]
        .map(([x, y, s], i) =>
          G(`translate(${x} ${y}) scale(${s})`, R(-2, -34, 4, 36, 2, 'n'), M('cn', [0, -28], `--sx:.05;--t:.500s;--d:${1.5 - i * 0.3}s`, P('M2-34h24l-7 8 7 8H2z', 'r')))
        )
        .join(''),
      /* placa */
      som(338, 258, 40),
      R(332, 96, 13, 162, 4, 'n'),
      M('cn', [338, 118], '--r:7deg;--t:1.100s;--d:.300s;--e:cubic-bezier(.3,1.700,.5,1)', B(300, 104, 68, 26, 6, 'w', 'u', 4), P('M366 104l18 13-18 13z', 'w'), linhas(312, 114, [38], 'n', 6)),
      B(312, 142, 64, 24, 6, 'y', 'q', 4),
      P('M313 142l-17 12 17 12z', 'y'),
      linhas(324, 151, [36], 'n', 6),
      /* Toke de mochila */
      som(84, 264, 46),
      M('cn-pulo', [0, 0], '', R(26, 176, 40, 62, 14, 'r'), R(20, 200, 22, 32, 9, '#8A0F47'), tk('feliz', 36, 158, 96), S('M50 182q-4 26 2 48', 'r', 7))
    );

  /* ---------- Módulo 1 ---------- */
  Z['m1-oque'] = () => {
    const engradado = (x, rot) =>
      R(x, 184, 138, 68, 9, 'p') +
      rot +
      [0, 1, 2].map(i => B(x - 4, 194 + i * 21, 146, 16, 5, 's', 'k', 3)).join('') +
      R(x - 4, 190, 13, 66, 4, 'o') +
      R(x + 129, 190, 13, 66, 4, 'o');
    const et = (x, g) => G(`translate(${x} 200)`, R(0, 3, 44, 42, 9, 'u'), R(0, 0, 44, 42, 9, 'w'), G('translate(7 5) scale(.76)', g));
    const f = (x, y, r, g, z = 1) => G(`translate(${x} ${y}) rotate(${r} 20 20) scale(${z})`, g);
    return X(
      'a',
      O(200, 108, 128, 'b'),
      R(0, 250, 400, 70, 0, 'm'),
      som(110, 262, 84),
      som(290, 262, 84),
      /* calha e pá que separa */
      P('M160-160h80V62l-18 18h-44l-18-18z', 'n'),
      P('M168-160h64V58l-14 14h-36l-14-14z', 'k'),
      G('translate(180 14) scale(.95)', maca()),
      engradado(40, f(44, 154, -14, maca()) + f(84, 148, 10, maca()) + f(122, 157, 24, maca()) + f(66, 168, 0, maca()) + f(106, 170, -10, maca())),
      engradado(222, f(226, 158, -8, limao()) + f(306, 152, 18, limao()) + f(330, 166, -30, limao()) + f(246, 170, 0, limao())),
      M('cn-maca', [280, 164], '', f(262, 142, 18, maca('#8BE08A', '#4FB463'), 1.05)),
      `<clipPath id="coq"><rect x="214" y="196" width="160" height="60"/></clipPath><g clip-path="url(#coq)">`,
      [0, 1, 2].map(i => B(218, 194 + i * 21, 146, 16, 5, 's', 'k', 3)).join(''),
      '</g>',
      R(351, 190, 13, 66, 4, 'o'),
      R(218, 190, 13, 66, 4, 'o'),
      et(87, maca()),
      et(269, limao()),
      M('cn-pa', [200, 112], '', G('rotate(24 200 112)', R(150, 107, 100, 12, 6, 'y'), R(150, 113, 100, 6, 3, 'q'))),
      O(200, 113, 9, 'n'),
      O(200, 113, 4, 'l')
    );
  };

  Z['m1-surgiu'] = () => {
    const deg = (x, y, w, f) => R(x, y, w, 480 - y, 7, f) + R(x, y, w, 9, 4, 'k');
    const bob = (x, y, t) =>
      M('cn-gira', [x, y], `--t:${t}`, O(x, y, 17, 'o'), O(x, y, 5, 'n'), [0, 120, 240].map(a => O(x, y - 10, 4, 'n', `transform="rotate(${a} ${x} ${y})"`)).join(''));
    return X(
      'p',
      arcos(400, 0, 90, 's', 0.16),
      deg(14, 240, 92, 'm'),
      deg(106, 222, 92, 'n'),
      deg(198, 204, 92, '#063A86'),
      deg(290, 186, 100, 'a'),
      /* máquina de escrever */
      R(34, 176, 52, 26, 3, 'f'),
      linhas(41, 183, [30, 20], 'u', 4, 9),
      R(26, 196, 68, 12, 6, 'k'),
      P('M30 206h60l8 34H22z', 'v'),
      P('M22 234h76v6H22z', 'e'),
      [0, 1, 2, 3].map(i => O(39 + i * 14, 217, 4, 'f')).join(''),
      [0, 1, 2].map(i => O(46 + i * 14, 227, 4, 'f')).join(''),
      /* gabinete com rolos */
      B(116, 116, 72, 102, 9, 'f', 'u', 4),
      R(123, 123, 58, 54, 7, 'a'),
      bob(138, 150, '5s'),
      bob(167, 150, '5s'),
      [0, 1, 2, 3, 4, 5].map(i => R(125 + (i % 3) * 19, 184 + ((i / 3) | 0) * 13, 13, 7, 2, ['t', 'u', 'y', 'u', 't', 'u'][i])).join(''),
      /* computador de mesa */
      R(226, 186, 38, 18, 4, 'q'),
      B(206, 124, 76, 62, 10, 'j', 'q', 5),
      R(214, 132, 60, 42, 6, 'n'),
      S('M223 144l7 6-7 6M236 157h14', 'l', 4),
      /* telefone e a resposta */
      B(316, 94, 52, 90, 12, 'w', 'u', 4),
      R(322, 102, 40, 70, 6, 'a'),
      M('cn', [340, 118], '--s:.2;--o:0;--t:.700s;--d:.900s;--e:cubic-bezier(.3,1.500,.5,1)', balao(254, 68, 78, 42, 't', 'd'), linhas(266, 80, [54, 36], 'n', 6, 12)),
      linhas(328, 124, [28, 20, 25], 'k', 5, 11),
      R(334, 162, 16, 4, 2, 'o')
    );
  };

  Z['m1-funciona'] = () => {
    const bl = (x, w, t, f = 'w', e = 'u') => B(x, 188, w, 44, 10, f, e, 6) + T(t, x + w / 2, 216, 18, 'n');
    const op = (x, y, w, t, r, z) => G(`translate(${x} ${y}) rotate(${r}) scale(${z})`, B(0, 0, w, 40, 10, 's', 'k', 5), T(t, w / 2, 26, 17, 'n'));
    return X(
      'a',
      O(300, 120, 112, 'b'),
      R(0, 250, 400, 70, 0, 'm'),
      /* trilho e garra */
      R(-10, 56, 420, 12, 6, 'n'),
      R(-10, 56, 420, 5, 2.5, 'k'),
      R(278, 48, 56, 26, 8, 'y'),
      R(278, 66, 56, 8, 4, 'q'),
      /* frase no trilho */
      R(10, 240, 380, 12, 6, 'n'),
      bl(16, 32, 'O'),
      bl(54, 64, 'gato'),
      bl(124, 72, 'subiu'),
      bl(202, 42, 'no'),
      `<rect x="252" y="190" width="108" height="46" rx="11" fill="none" stroke="#BFD3F2" stroke-width="3" stroke-dasharray="7 7"/>`,
      /* candidatas que ficaram para trás */
      op(26, 112, 70, 'sofá', -7, 0.98),
      op(112, 126, 74, 'muro', 6, 0.84),
      op(188, 104, 72, 'avião', -4, 0.6),
      M(
        'cn-garra',
        [0, 0],
        '',
        R(302, -240, 8, 366, 3, 'o'),
        S('M306 128l-58 14v44M306 128l58 14v44', 'n', 8),
        O(306, 126, 14, 'n'),
        O(306, 126, 6, 'y'),
        B(254, 160, 104, 44, 10, 't', 'd', 6),
        T('telhado', 306, 188, 19, 'n')
      )
    );
  };

  Z['m1-tokens'] = () => {
    const p = (x, y, w, t, f, e, r) => G(`translate(${x} ${y}) rotate(${r} ${w / 2} 28)`, B(0, 0, w, 58, 9, f, e, 6), T(t, w / 2, 40, 33, 'n'));
    return X(
      'd',
      arcos(300, 20, 60, 'l', 0.28),
            R(0, 276, 400, 44, 0, 'e'),
      som(120, 246, 110),
      som(330, 252, 44),
      M('cn', [0, 0], '--x:26px;--t:.800s;--d:1.100s', p(8, 164, 88, 'para', 'i', '#72CDBB', -5)),
      M('cn', [0, 0], '--x:14px;--t:.800s;--d:1.100s', p(106, 172, 70, 'lele', 'o', 's', 3)),
      p(186, 162, 88, 'pípe', 'j', 'y', -2),
      M('cn', [0, 0], '--x:-22px;--y:-4px;--r:-5deg;--t:.800s;--d:1.100s', p(306, 176, 56, 'do', 'z', '#D86A93', 9)),
      /* tesoura no corte */
      G(
        'translate(289 158) rotate(14)',
        M('cn-corte', [0, 0], '--g:-15deg', G('rotate(-9)', P('M-7-10L0 70 9 0 6-16z', 'f'), P('M0 70L9 0 6-16 1-14z', 'u'), S('M3-10C8-40 24-44 30-62', 'y', 10), `<ellipse cx="38" cy="-82" rx="17" ry="23" fill="none" stroke="#FFC649" stroke-width="10" transform="rotate(24 38 -82)"/>`)),
        M('cn-corte', [0, 0], '--g:15deg', G('rotate(9)', P('M7-10L0 70-9 0-6-16z', 'w'), S('M-3-10C-8-40-24-44-30-62', 'y', 10), `<ellipse cx="-38" cy="-82" rx="17" ry="23" fill="none" stroke="#FFC649" stroke-width="10" transform="rotate(-24 -38 -82)"/>`)),
        O(0, -6, 6, 'q')
      )
    );
  };

  Z['m1-contexto'] = () => {
    const folha = (x, y, r, f = 'w') => G(`translate(${x} ${y}) rotate(${r})`, R(0, 0, 44, 54, 5, f), linhas(8, 10, [28, 22, 26, 14], 'u', 4, 10));
    return X(
      '#063A86',
      P('M168 22h64l88 180H80z', 'y', 'opacity=".17"'),
      P('M182 22h36l52 180H130z', 'y', 'opacity=".14"'),
      R(197, -160, 6, 170, 0, 'p'),
      P('M184 8h32l22 26h-76z', 'y'),
      P('M200 8h16l22 26h-26z', 'q'),
      R(0, 292, 400, 28, 0, 'm'),
      /* mesa */
      som(206, 298, 160),
      R(84, 214, 14, 82, 4, 'p'),
      R(300, 214, 14, 82, 4, 'p'),
      B(52, 202, 294, 14, 7, 's', 'k', 5),
      /* o que está em cima */
      [
        [62, 60, 'r', '#7E0C40'],
        [66, 54, 't', 'd'],
        [60, 62, 'y', 'q'],
        [68, 50, 'k', 'a']
      ]
        .map(([x, w, f, e], i) => R(x, 189 - i * 14, w, 13, 3, f) + R(x, 197 - i * 14, w, 5, 2, e) + R(x + w - 14, 189 - i * 14, 5, 13, 0, 'w', 'opacity=".5"'))
        .join(''),
      folha(134, 146, -9, 'f'),
      folha(150, 148, 4),
      B(204, 168, 32, 32, 6, 'w', 'u', 2),
      S('M236 176q12 0 12 9t-12 9', 'w', 6),
      S('M213 158q-5-7 0-13t0-12M226 158q-5-7 0-13t0-12', 'o', 3.5, 'opacity=".7"'),
      G('translate(256 150) rotate(-3)', R(0, 34, 62, 16, 3, 'j'), R(3, 18, 58, 16, 3, 'w'), R(0, 2, 62, 16, 3, 'j'), R(0, 40, 62, 3, 0, 'q'), R(3, 24, 58, 3, 0, 'u'), R(0, 8, 62, 3, 0, 'q')),
      /* chega um papel, cai outro */
      M('cn', [0, 0], '--x:-120px;--y:-30px;--r:-20deg;--t:1.100s;--d:.500s;--e:cubic-bezier(.3,0,.2,1)', folha(98, 92, 12, 'i')),
      M('cn-queda', [364, 236], '', folha(338, 212, 26)),
      G('translate(330 282)', P('M0 14l6-14 14-4 12 6 4 12z', 'o'), S('M8 4l8 6 8-8', 'u', 2.5)),
      G('translate(36 286)', P('M0 10l4-12 14-2 10 8-2 8z', 'o'))
    );
  };

  Z['m1-modelos'] = () => {
    const roda = (x, y, r) => O(x, y, r, 'p') + O(x, y, r * 0.45, 'o');
    const pacote = (x, y, w, h) => B(x, y, w, h, 5, 'y', 'q', 4) + R(x + w / 2 - 4, y, 8, h * 0.45, 1, 'q');
    return X(
      's',
      O(322, 74, 30, 'j'),
      P('M-10 232c40-60 90-60 130-20 34-52 100-50 130 0 40-34 90-30 160 20v20H-10z', 'k', 'opacity=".55"'),
      G('translate(66 88)', P('M0 22a13 13 0 010-26 20 20 0 0138-6 15 15 0 0114 32z', 'w')),
      G('translate(214 70) scale(.7)', P('M0 22a13 13 0 010-26 20 20 0 0138-6 15 15 0 0114 32z', 'w')),
      R(0, 240, 400, 80, 0, 'n'),
      R(0, 240, 400, 6, 0, 'o'),
      [0, 1, 2, 3, 4].map(i => R(10 + i * 90, 280, 48, 7, 3.5, 'k')).join(''),
      /* caminhão */
      M(
        'cn',
        [0, 0],
        '--x:-180px;--t:2.600s;--d:.200s;--e:cubic-bezier(.2,.6,.3,1)',
        som(92, 250, 82),
        B(12, 122, 108, 98, 9, 'w', 'u', 5),
        R(12, 160, 108, 18, 0, 'r'),
        O(66, 169, 21, 'w'),
        S('M56 169l7 7 13-15', 'r', 6),
        P('M124 158h26q8 0 12 8l12 24v32h-50z', 'a'),
        P('M132 166h16q5 0 8 6l8 18h-32z', 'i'),
        R(8, 218, 168, 12, 5, 'n'),
        O(170, 212, 5, 'y'),
        [36, 66, 148].map(x => roda(x, 232, 15)).join('')
      ),
      /* carro */
      M(
        'cn',
        [0, 0],
        '--x:-230px;--t:1.600s;--d:.200s;--e:cubic-bezier(.2,.6,.3,1)',
        som(246, 250, 52),
        pacote(222, 146, 34, 24),
        P('M212 206q4-30 22-30h22q12 0 20 14l8 16z', 'd'),
        P('M222 200q3-17 13-17h7v17zM248 183h8q7 0 12 8l5 9h-25z', 'i'),
        B(194, 200, 104, 26, 11, 't', 'd', 4),
        O(292, 210, 5, 'j'),
        roda(218, 233, 13),
        roda(274, 233, 13)
      ),
      /* patinete */
      M(
        'cn',
        [0, 0],
        '--x:-330px;--t:.900s;--d:.200s;--e:cubic-bezier(.2,.6,.3,1)',
        som(352, 250, 30),
        S('M328 230h34L354 166M343 166h20', 'r', 7),
        pacote(326, 206, 22, 17),
        roda(328, 236, 9),
        roda(370, 236, 9),
        S('M362 230l-8-64', 'r', 7)
      ),
      S('M306 196h12M300 210h14M308 224h8', 'w', 4, 'opacity=".8"')
    );
  };

  Z['m1-esforco'] = () => {
    const tic = Array.from({ length: 9 }, (_, i) => {
      const a = ((-210 + i * 30) * Math.PI) / 180,
        x = 122 + Math.cos(a) * 84,
        y = 164 + Math.sin(a) * 84,
        on = i < 7;
      return M(on ? 'cn' : '', [x, y], `--o:.25;--s:.6;--t:.250s;--d:${(0.5 + i * 0.13).toFixed(2)}s`, O(x.toFixed(1), y.toFixed(1), 6 + i * 0.7, on ? (i > 5 ? 'y' : 'l') : 'k', on ? '' : 'opacity=".5"'));
    }).join('');
    const rasc = (x, y, r, k) => M('cn', [x + 24, y + 30], `--y:20px;--o:0;--t:.500s;--d:${k}s`, G(`translate(${x} ${y}) rotate(${r})`, R(0, 3, 50, 60, 6, 'u'), R(0, 0, 50, 60, 6, 'w'), linhas(9, 12, [32, 24, 30, 18], 'o', 4, 11), S('M9 24h26', 'r', 3)));
    return X(
      '#063A86',
      R(0, 252, 400, 68, 0, 'm'),
      O(300, 150, 96, 'a'),
      /* botão */
      som(122, 262, 74),
      O(122, 170, 64, 'u'),
      O(122, 164, 64, 'w'),
      O(122, 164, 49, 'f'),
      M('cn', [122, 164], '--r:-170deg;--t:1.300s;--d:.400s;--e:cubic-bezier(.5,0,.2,1)', R(114, 106, 16, 46, 8, 'n', 'transform="rotate(60 122 164)"')),
      O(122, 164, 20, 'o'),
      tic,
      /* rascunhos e Toke */
      rasc(244, 74, -10, 0.8),
      rasc(298, 66, 4, 1.05),
      rasc(346, 84, 14, 1.3),
      som(306, 262, 52),
      tk('pensa', 252, 142, 110)
    );
  };

  /* ---------- Módulo 2 ---------- */
  Z['m2-usar'] = () => {
    /* peça de quebra-cabeça de 84: pino para a direita (dx) e para baixo (dy); 1 sai, -1 entra, 0 reto */
    const pc = (x, y, f, e, [t, r, b, l], g) => {
      const h = (s, d) => (s ? `l26 0c4 0 5-3 4-6a12 12 0 1124 0c-1 3 0 6 4 6l26 0` : 'l84 0');
      const lado = (s, a) => {
        if (!s) return [[84, 0]];
        return null;
      };
      const seg = (s, rot) => {
        /* borda de 84 na direção rot, com aba para fora (s=1) ou para dentro (s=-1) */
        const p = s
          ? [
              ['L', 28, 0],
              ['C', 33, 0, 32, -4 * s, 31, -7 * s],
              ['C', 27, -22 * s, 57, -22 * s, 53, -7 * s],
              ['C', 52, -4 * s, 51, 0, 56, 0],
              ['L', 84, 0]
            ]
          : [['L', 84, 0]];
        const [ox, oy, cs, sn] = rot;
        return p
          .map(([k, ...v]) => {
            let o = k;
            for (let i = 0; i < v.length; i += 2) o += `${(ox + v[i] * cs - v[i + 1] * sn).toFixed(1)} ${(oy + v[i] * sn + v[i + 1] * cs).toFixed(1)} `;
            return o;
          })
          .join('');
      };
      const d = `M0 0${seg(t, [0, 0, 1, 0])}${seg(r, [84, 0, 0, 1])}${seg(b, [84, 84, -1, 0])}${seg(l, [0, 84, 0, -1])}Z`;
      return G(`translate(${x} ${y})`, P(d, e, 'transform="translate(0 7)"'), P(d, f), g);
    };
    const chapeu = R(18, 50, 48, 9, 4.5, 'n') + P('M27 52l3-24q12-8 24 0l3 24z', 'n') + R(28, 43, 28, 7, 0, 't');
    const alvo = O(42, 44, 21, 'n') + O(42, 44, 14, 'w') + O(42, 44, 7, 'n') + S('M42 44l19-19M55 25h6v6', 'r', 4.5);
    const pin = P('M42 66C28 50 24 44 24 37a18 18 0 0136 0c0 7-4 13-18 29z', 'n') + O(42, 37, 7.5, 'w');
    const lista = R(24, 20, 36, 46, 5, 'n') + linhas(31, 29, [22, 22, 14], 'w', 4.5, 11);
    return X(
      'a',
      arcos(204, 156, 120, 's', 0.22),
      G(
        'rotate(-6 200 160)',
        pc(96, 74, 'y', 'q', [0, 1, -1, 0], chapeu),
        pc(180, 74, 'w', 'u', [0, 0, 1, -1], alvo),
        pc(96, 158, 's', 'k', [1, -1, 0, 0], pin),
        M('cn', [260, 200], '--x:64px;--y:34px;--r:26deg;--t:.900s;--d:.700s;--e:cubic-bezier(.5,0,.1,1)', pc(180, 158, 't', 'd', [-1, 0, 0, 1], lista))
      ),
      S('M318 96l14-14M330 118l20-4M302 82l4-19', 'l', 6),
      S('M60 226l-14 12M52 204l-20 2', 'l', 6)
    );
  };

  Z['m2-escrever'] = () =>
    X(
      'f',
      Array.from({ length: 16 }, (_, i) => R(0, i * 38 - 128, 399.9, 2, 0, 'o')).join(''),
      R(44, -160, 2.5, 640, 0, 'z'),
      /* o nó e a linha que sai dele */
      S(
        'M26 190c30-66 92-72 98-26s-58 56-62 14 46-78 82-50 18 86-22 88-66-44-28-74 92-14 88 34-54 62-78 30 10-66 48-62 52 34 40 58',
        'n',
        6
      ),
      S('M192 202c6-10 14-12 26-12', 'n', 6),
      `<path class="cn-risca" d="M218 190H330" pathLength="100" fill="none" stroke="#00205B" stroke-width="6" stroke-linecap="round" stroke-dasharray="100"/>`,
      M(
        'cn',
        [0, 0],
        '--x:-112px;--t:1.400s;--d:.600s;--e:cubic-bezier(.45,0,.25,1)',
        G(
          'translate(330 190) rotate(38)',
          P('M0 2l-11-28h22z', 'j'),
          P('M0 2l-4-11h8z', 'n'),
          R(-11, -118, 22, 92, 0, 'y'),
          R(3, -118, 8, 92, 0, 'q'),
          R(-11, -128, 22, 12, 0, 'u'),
          R(-11, -146, 22, 22, 8, 'z')
        )
      )
    );

  Z['m2-iteracao'] = () => {
    const vaso = 'M-22-86q-2 10-10 20c-16 18-22 28-18 44 4 14 14 22 24 22h52c10 0 20-8 24-22 4-16-2-26-18-44q-8-10-10-20z';
    return X(
      '#063A86',
      O(296, 140, 118, 'b'),
      R(0, 246, 400, 74, 0, 'm'),
      B(16, 226, 200, 14, 7, 'k', 'a', 6),
      R(44, 246, 12, 234, 0, 'p'),
      R(176, 246, 12, 234, 0, 'p'),
      /* primeira rodada: torto */
      G('translate(66 226)', P('M-20-54c4-8 26-10 32-2 5 7 2 13 8 21 9 12 6 35-12 35h-28c-18 0-20-20-11-30 8-9 7-16 11-24z', '#C98A5A'), P('M12-56c5 7 2 13 8 21 9 12 6 35-12 35h-12c14-8 16-20 10-32-5-10-2-16 6-24z', '#A66B40'), E(-4, -55, 16, 5, '#8A5530')),
      /* segunda: forma certa, sem acabamento */
      G('translate(156 226) scale(.8)', P(vaso, '#D99A68'), P('M22-86q2 10 10 20c16 18 22 28 18 44-4 14-14 22-24 22H6c22-10 30-26 22-48-6-14-12-24-10-38z', '#B87646'), E(0, -86, 22, 6, '#8A5530')),
      /* terceira: no torno */
      R(286, 236, 22, 244, 0, 'n'),
      E(297, 240, 76, 13, 'n'),
      E(297, 234, 76, 13, 's'),
      E(297, 232, 60, 9, 'o'),
      G(
        'translate(297 232) scale(1.36)',
        P(vaso, 'w'),
        `<clipPath id="cit"><path d="${vaso}"/></clipPath><g clip-path="url(#cit)">`,
        R(-60, -58, 120, 9, 0, 'y'),
        R(-60, -46, 120, 20, 0, 't'),
        M('cn-torno', [0, 0], '', S('M-126-30l9-12 9 12 9-12 9 12 9-12 9 12 9-12 9 12 9-12 9 12 9-12 9 12 9-12 9 12 9-12 9 12 9-12 9 12 9-12 9 12 9-12 9 12', 'n', 4)),
        R(-60, -18, 120, 8, 0, 'r'),
        P('M18-90q2 12 12 24c16 18 22 28 18 46-4 14-14 22-24 22H8c24-10 32-26 24-48-6-14-16-26-14-44z', 'n', 'opacity=".16"'),
        '</g>',
        E(0, -86, 22, 5, 'n')
      ),
      S('M352 92q18 10 20 32M366 118l6 7 6-9', 'l', 5),
      S('M242 92q-18 10-20 32M216 116l6 9 7-7', 'l', 5)
    );
  };

  Z['m2-ferramentas'] = () => {
    const fer = (x, r, dl, g) => M('cn', [x, 206], `--r:${r > 0 ? 100 - r : -100 - r}deg;--t:.900s;--d:${dl}s;--e:cubic-bezier(.3,1.300,.5,1)`, G(`translate(${x} 206) rotate(${r})`, g));
    return X(
      'b',
      O(200, 210, 170, 'k', 'opacity=".45"'),
      O(200, 210, 118, 's', 'opacity=".35"'),
      som(200, 268, 116),
      fer(138, -58, 0.3, R(-9, -112, 18, 112, 4, 'y') + R(2, -112, 7, 112, 3, 'q') + P('M-9-110h18L0-138z', 'j') + P('M-4-125h8L0-138z', 'n')),
      fer(148, -24, 0.45, R(-6, -92, 12, 92, 3, 'o') + R(-10, -100, 20, 20, 3, 'u') + P('M-11-98h22c3-18-7-22-10-38-6 16-15 20-12 38z', 'r')),
      fer(252, 24, 0.6, R(-7, -84, 14, 84, 4, 'o') + O(0, -108, 28, 'n') + O(0, -108, 19, 'f') + S('M-10-111a11 11 0 018-8', 'w', 4)),
      fer(262, 58, 0.75, R(-6, -86, 12, 86, 3, 'o') + R(-16, -140, 32, 58, 16, 'w') + S('M-7-126H7M-7-114H7M-7-102H7', 'k', 3.5) + R(-16, -92, 32, 10, 3, 'n')),
      B(100, 176, 200, 62, 31, 't', 'd', 9),
      R(112, 184, 176, 12, 6, 'l', 'opacity=".7"'),
      O(132, 208, 7, 'n'),
      O(268, 208, 7, 'n'),
      O(132, 208, 3, 'o'),
      O(268, 208, 3, 'o'),
      P('M200 186c2 14 8 20 22 22-14 2-20 8-22 22-2-14-8-20-22-22 14-2 20-8 22-22z', 'w')
    );
  };

  Z['m2-diferenca'] = () => {
    const gema = (x, y, r) => O(x, y, r, 'y') + S(`M${x - r * 0.5} ${y - r * 0.25}a${r * 0.6} ${r * 0.6} 0 01${r * 0.4}-${r * 0.35}`, 'w', 3.5, 'opacity=".75"');
    return X(
      'o',
      `<g fill="#6DB3FF" fill-opacity=".3">${Array.from({ length: 11 }, (_, i) => `<rect x="${i * 60 - 4}" y="-160" width="30" height="640"/><rect y="${i * 60 - 140}" width="400" height="30"/>`).join('')}</g>`,
      /* frigideira, ovo frito */
      M(
        'cn-chapa',
        [76, 150],
        '',
        E(80, 160, 62, 62, 'p', 'opacity=".2"'),
        G('rotate(38 76 150)', R(66, 200, 20, 130, 9, 'n'), R(71, 214, 10, 100, 5, 'a')),
        O(76, 150, 61, 'n'),
        O(76, 150, 51, 'm'),
        P('M44 138c2-20 22-16 32-22s28-2 34 12c4 10 12 14 8 28s-20 12-28 20-24 8-32-2c-8-8-16-16-14-36z', 'w'),
        gema(78, 146, 16)
      ),
      /* prato, omelete */
      E(208, 166, 58, 58, 'p', 'opacity=".16"'),
      O(204, 158, 58, 'w'),
      O(204, 158, 44, 'f'),
      P('M168 164c0-26 26-34 44-32s32 16 30 32c-20-8-52-10-74 0z', 'y'),
      P('M168 164c22-10 54-8 74 0-4 14-20 18-38 18s-34-4-36-18z', 'q'),
      [186, 206, 224].map((x, i) => O(x, 146 + (i % 2) * 7, 2.6, 'd')).join(''),
      P('M176 192q8-10 18 0-8 8-18 0zM214 196q10-8 18 2-10 6-18-2z', 'd'),
      /* tigela, cozido partido */
      E(334, 160, 57, 57, 'p', 'opacity=".2"'),
      O(330, 152, 57, 'd'),
      O(330, 152, 47, 't'),
      G('translate(312 142) rotate(-24)', E(0, 0, 18, 24, 'w'), gema(0, 4, 10)),
      G('translate(348 160) rotate(28)', E(0, 0, 18, 24, 'w'), gema(0, 4, 10)),
      /* o mesmo ovo, inteiro */
      E(140, 246, 17, 7, 'p', 'opacity=".2"'),
      G('translate(138 232) rotate(64)', P('M0-24C12-24 17-4 17 5A17 17 0 01-17 5C-17-4-12-24 0-24z', 'j'), S('M-8 2c0-8 3-13 6-15', 'w', 4, 'opacity=".9"')),
      E(274, 252, 17, 5, 'p', 'opacity=".2"'),
      G('translate(272 240) rotate(-24)', E(0, -5, 15, 5, 'q'), P('M-16-6l6 5 5-6 6 6 6-6 5 5 4-5c2 16-6 24-16 24S-18 10-16-6z', 'j'))
    );
  };

  Z['m2-sobressai'] = () => {
    const pedra = (x, y, s = 1) => G(`translate(${x} ${y}) scale(${s})`, E(0, 9, 39, 15, 'k'), E(0, 0, 39, 15, 'f'), E(-9, -4, 15, 4, 'w'));
    const agua = (x, y, w) => S(`M${x} ${y}q${w / 4}-7 ${w / 2} 0t${w / 2} 0`, 's', 3.5, 'opacity=".75"');
    return X(
      'b',
      R(0, 0, 400, 92, 0, 'a'),
      P('M-10 92V70c60-30 130-26 190-4s140 14 230-10v36z', 'n', 'opacity=".55"'),
      agua(120, 122, 60),
      agua(232, 262, 70),
      agua(60, 286, 80),
      agua(300, 292, 50),
      agua(214, 116, 44),
      /* margens */
      P('M-10 130c40 0 58 20 56 44s-20 40-18 70 14 50 6 240H-10z', 'd'),
      P('M-10 120c40 0 54 20 52 42s-20 40-18 70 14 60 6 250H-10z', 't'),
      P('M410 96c-36 2-52 18-52 38s22 34 18 58-12 50 6 74 18 40 14 220h14z', 'd'),
      P('M410 86c-36 2-48 18-46 38s20 34 16 58-12 50 6 74 14 40 10 224h14z', 't'),
      R(378, 74, 5, 56, 2.5, 'n'),
      P('M383 76l-34 11 34 11z', 'y'),
      pedra(88, 208),
      pedra(164, 184),
      pedra(320, 158, 0.94),
      /* a pedra igual que não aguenta */
      `<g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3">`,
      M('cn-onda', [246, 208], '', E(246, 208, 50, 19, 'none')),
      M('cn-onda', [246, 208], '--d:.5s', E(246, 208, 64, 25, 'none', 'opacity=".6"')),
      '</g>',
      `<clipPath id="cpd"><path d="M190 120h112v92q-28 9-56 4t-56 6z"/></clipPath><g clip-path="url(#cpd)">`,
      M('cn-afunda', [246, 204], '', G('rotate(17 246 204)', pedra(246, 203))),
      '</g>',
      S('M210 217q18-7 36-2t34-5', 'w', 4),
      /* Toke na pedra anterior, com o pé no ar */
      E(166, 183, 24, 6, 'u'),
      G('rotate(7 164 180)', tk('uau', 122, 92, 86)),
      S('M266 158l6-14M284 168l14-9M246 154v-15', 'w', 5)
    );
  };

  Z['m2-gratis'] = () =>
    X(
      'v',
      O(150, 170, 128, 'd', 'opacity=".55"'),
      R(0, 252, 400, 68, 0, 'n', 'opacity=".45"'),
      som(150, 260, 112),
      /* o que cabe no kit */
      G('translate(94 170) rotate(-14)', R(-9, -92, 18, 92, 3, 'y'), R(2, -92, 7, 92, 2, 'q'), R(-9, -104, 18, 16, 6, 'z'), R(-9, -94, 18, 6, 0, 'o')),
      G('translate(138 128) rotate(5)', R(-32, -32, 64, 60, 8, 'w'), R(-25, -25, 50, 38, 4, 's'), P('M-25 13l16-19 12 11 9-8 13 16z', 'd'), O(11, -14, 6, 'y')),
      G('translate(206 146) rotate(16)', R(-6, 8, 12, 60, 6, 'n'), O(0, -14, 27, 'n'), O(0, -14, 19, 'f'), S('M-10-18a11 11 0 018-8', 'w', 4)),
      /* caixa aberta */
      P('M52 170h196l-12 82a10 10 0 01-10 8H74a10 10 0 01-10-8z', 'q'),
      P('M52 170h196l-11 74a10 10 0 01-10 8H73a10 10 0 01-10-8z', 'y'),
      R(44, 160, 212, 20, 7, 'j'),
      R(44, 173, 212, 7, 3, 'q'),
      R(120, 200, 60, 16, 8, 'q'),
      R(120, 204, 60, 12, 6, 'n'),
      /* etiqueta */
      M(
        'cn-pendulo',
        [252, 170],
        '',
        S('M250 170q30-32 54-38', 'w', 4),
        G(
          'translate(294 122) rotate(12)',
          P('M4 34L34 4h64a12 12 0 0112 12v82a12 12 0 01-12 12H16A12 12 0 014 98z', 'n', 'opacity=".35" transform="translate(4 7)"'),
          P('M4 34L34 4h64a12 12 0 0112 12v82a12 12 0 01-12 12H16A12 12 0 014 98z', 'w'),
          O(29, 31, 7, 'v'),
          `<text x="58" y="93" font-size="76" font-weight="900" font-family="Montserrat,sans-serif" text-anchor="middle" fill="#00205B">0</text>`
        )
      ),
      S('M300 104l-8-15M330 92l1-17M360 100l11-14', 'y', 6)
    );

  /* ---------- Módulo 3 ---------- */
  Z['m3-imagens'] = () => {
    const cor = ['s', 'k', 'y', 'o', 'n', 'z', 't', 'a', 'r', 'f'];
    const q = [[], [], []];
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 14; i++) {
        const v = (i * 37 + j * 53 + i * j * 7) % 29;
        if (i > 9 || v < i * 2.7 - 1) {
          if ((v * 7) % 3) q[2].push([i, j, v]);
          continue;
        }
        q[v % 2].push([i, j, v]);
      }
    const g = l => l.map(([i, j, v]) => R(68 + i * 19, 74 + j * 19, 19.4, 19.4, 0, cor[(v * 3 + i + j) % 10])).join('');
    return X(
      '#063A86',
      O(200, 160, 190, 'a'),
      S('M200 20v40M110 258L58 420M290 258l52 162', 'q', 12),
      R(42, 48, 316, 224, 14, 'q'),
      R(42, 48, 316, 217, 14, 'y'),
      R(58, 64, 284, 190, 6, 'n'),
      `<clipPath id="cim"><rect x="68" y="74" width="266" height="171"/></clipPath><g clip-path="url(#cim)">`,
      R(68, 74, 266, 171, 0, '#28408F'),
      R(68, 122, 266, 60, 0, '#8A5A9E'),
      R(68, 156, 266, 40, 0, '#FF9E6B'),
      O(196, 176, 26, 'j'),
      R(68, 186, 266, 60, 0, '#23539B'),
      R(170, 194, 52, 5, 2.5, 'j', 'opacity=".8"'),
      R(178, 206, 36, 5, 2.5, 'j', 'opacity=".6"'),
      R(186, 218, 22, 5, 2.5, 'j', 'opacity=".4"'),
      P('M240 250c4-34 40-46 100-40v40z', '#12344F'),
      G('translate(290 212) scale(1.25)', farol()),
      P('M278 114L200 92v40z', 'j', 'opacity=".45"'),
      g(q[0]),
      M('cn', [0, 0], '--o:0;--t:.500s;--d:0s', g(q[1])),
      '</g>',
      `<g class="cn-chiado" clip-path="url(#cim)" opacity="0">${g(q[2])}</g>`
    );
  };

  Z['m3-editar'] = () =>
    X(
      'k',
      arcos(60, 300, 80, 'w', 0.2),
      G(
        'rotate(-4 180 160)',
        R(46, 54, 262, 208, 8, 'n', 'opacity=".28" transform="translate(6 9)"'),
        R(46, 54, 262, 208, 8, 'w'),
        `<clipPath id="ced"><rect x="58" y="66" width="238" height="164" rx="3"/></clipPath><g clip-path="url(#ced)">`,
        R(58, 66, 238, 164, 0, '#C9DAF3'),
        O(252, 98, 15, 'f'),
        P('M50 190l54-46 40 32 30-22 60 46v40H50z', '#9DB8E2'),
        R(58, 200, 238, 34, 0, '#7E9ECF'),
        /* casa */
        R(136, 146, 82, 62, 2, '#E3ECFA'),
        R(186, 146, 32, 62, 2, '#CFDDF3'),
        R(150, 172, 20, 36, 2, '#6E8FC4'),
        R(190, 164, 18, 16, 2, '#6E8FC4'),
        P('M124 150l53-44 53 44z', '#6E8FC4'),
        M('cn-tinta', [0, 0], '', P('M124 150l53-44 53 44z', 'y'), P('M177 106l53 44h-26l-34-38z', 'q')),
        /* árvore */
        R(256, 176, 7, 34, 2, '#6E8FC4'),
        O(259, 164, 19, '#8FACDB'),
        '</g>',
        `<path class="cn-formiga" d="M112 156l65-58 65 58z" fill="none" stroke="#00205B" stroke-width="4" stroke-linejoin="round" stroke-dasharray="9 8"/>`
      ),
      M(
        'cn',
        [0, 0],
        '--x:-74px;--y:12px;--t:1s;--d:.600s;--e:cubic-bezier(.5,0,.2,1)',
        G('translate(222 146) rotate(-52)', P('M-13 26h26C16 10 5 4 0-8-5 4-16 10-13 26z', 'y'), P('M4 26h9C16 10 5 4 0-8c0 12 6 18 4 34z', 'q'), R(-14, 24, 28, 24, 4, 'u'), R(-14, 24, 28, 7, 2, 'o'), P('M-11 48h22l-3 116a8 8 0 01-16 0z', 'r'), P('M3 48h8l-3 116a8 8 0 01-5 7z', '#7E0C40'))
      )
    );

  Z['m3-videos'] = () =>
    X(
      '#063A86',
      `<clipPath id="cvd"><rect x="196" y="40" width="180" height="206" rx="12"/></clipPath>`,
      R(0, 248, 400, 72, 0, 'm'),
      /* maquete em camadas */
      R(188, 32, 196, 222, 16, 'n'),
      '<g clip-path="url(#cvd)">',
      R(196, 40, 180, 206, 0, '#28408F'),
      R(196, 130, 180, 60, 0, '#FF9E6B'),
      M('cn-vai', [0, 0], '--x:-8px', O(322, 126, 22, 'j')),
      M('cn-vai', [0, 0], '--x:-20px', P('M170 184q24-34 56-20t60-4 60 4 70-14v60H170z', '#4A5FA8')),
      M('cn-vai', [0, 0], '--x:-42px', P('M214 226c10-36 90-44 120-4l10 40H200z', '#12344F'), G('translate(276 202) scale(1.3)', farol())),
      M('cn-vai', [0, 0], '--x:-74px', P('M160 218q16-10 32 0t32 0 32 0 32 0 32 0 32 0 32 0 32 0v40H160z', 'k'), P('M176 234q16-10 32 0t32 0 32 0 32 0 32 0 32 0 32 0v40H176z', 's')),
      '</g>',
      /* trilho */
      '<g transform="translate(0 -14)">',
      R(-10, 254, 236, 6, 3, 'o'),
      Array.from({ length: 9 }, (_, i) => R(-2 + i * 26, 259, 10, 10, 2, 'k')).join(''),
      R(-10, 268, 236, 6, 3, 'u'),
      /* carrinho e câmera */
      M(
        'cn-vai',
        [0, 0],
        '--x:-46px',
        R(38, 226, 116, 14, 6, 'y'),
        R(38, 234, 116, 6, 3, 'q'),
        [58, 134].map(x => O(x, 246, 11, 'p') + O(x, 246, 4.5, 'o')).join(''),
        S('M96 226V176M70 226l26-44M122 226l-26-44', 'o', 7),
        B(52, 124, 84, 54, 11, 't', 'd', 6),
        R(62, 138, 34, 9, 4.5, 'i'),
        O(120, 142, 5, 'r'),
        P('M136 140l26-13v44l-26-13z', 'p'),
        R(158, 122, 8, 54, 4, 'o'),
        M('cn-gira', [74, 102], '--t:7s', O(74, 102, 23, 'p'), O(74, 102, 17, 'o'), [0, 90, 180, 270].map(a => O(74, 92, 4.5, 'p', `transform="rotate(${a} 74 102)"`)).join('')),
        M('cn-gira', [117, 107], '--t:7s', O(117, 107, 18, 'p'), O(117, 107, 13, 'o'), [0, 120, 240].map(a => O(117, 100, 3.8, 'p', `transform="rotate(${a} 117 107)"`)).join(''))
      ),
      '</g>'
    );

  Z['m3-longos'] = () => {
    const q = (x, y, r, sky, sol, bx) =>
      G(
        `translate(${x} ${y}) rotate(${r} 50 62)`,
        R(0, 6, 104, 124, 9, 'p', 'opacity=".5"'),
        R(0, 0, 104, 124, 9, 'n'),
        Array.from({ length: 6 }, (_, i) => R(9 + i * 15.5, 6, 9, 8, 2.5, 'o') + R(9 + i * 15.5, 110, 9, 8, 2.5, 'o')).join(''),
        `<svg x="6" y="20" width="92" height="84" viewBox="0 0 92 84">`,
        R(0, 0, 92, 84, 0, sky),
        sol,
        P('M34 66c4-16 44-18 62-4v24H30z', 'd'),
        G('translate(66 58) scale(.62)', farol()),
        R(0, 66, 92, 20, 0, 'k'),
        G(`translate(${bx} 68)`, P('M-13 0h26l-5 8H-8z', 'w'), P('M-1-3v-20L-12-3z', 'y'), P('M2-3v-16l9 16z', 'w')),
        '</svg>'
      );
    const ponto = (x, d) => [0, 1, 2, 3].map(i => M('cn', [0, 0], `--o:0;--t:.150s;--d:${(d + i * 0.14).toFixed(2)}s`, S(`M${x - 9} ${111 + i * 26}l18 9`, 'y', 5))).join('');
    return X(
      'd',
      Array.from({ length: 14 }, (_, i) => S(`M${-130 + i * 44} 480L${96 + i * 44} -160`, 'e', 2, 'opacity=".55"')).join(''),
      q(18, 98, -2, 's', O(18, 18, 9, 'j'), 16),
      q(130, 96, 1, '#FF9E6B', O(30, 48, 12, 'j'), 24),
      M('cn', [0, 0], '--x:44px;--r:0deg;--t:1.100s;--d:1s', q(242, 98, -1, '#0B2A6B', P('M24 10a11 11 0 1011 14 9 9 0 01-11-14z', 'f'), 34)),
      ponto(126, 0.3),
      ponto(238, 1.5),
      /* agulha e linha */
      M(
        'cn',
        [0, 0],
        '--x:-110px;--y:40px;--o:0;--t:1.200s;--d:1.400s',
        S('M247 198c-4 30 14 46 44 44 14-1 22-6 32-12', 'y', 4),
        G('translate(320 232) rotate(64)', P('M0-78c5 14 6 50 5 78a5 5 0 01-10 0c-1-28 0-64 5-78z', 'w'), P('M0-78c5 14 6 50 5 78a5 5 0 01-5 5z', 'u'), R(-1.6, -14, 3.2, 14, 1.6, 'd'))
      )
    );
  };

  Z['m3-audio'] = () => {
    const pano = (x, w, r, ls, k) => M('cn-brisa', [x + w / 2, 92], `--d:${k}s`, G(`rotate(${r} ${x + w / 2} 92)`, R(x, 90, w, 104, 4, 'o', 'transform="translate(3 4)"'), R(x, 90, w, 104, 4, 'w'), linhas(x + 10, 110, ls, 'k', 6, 15), R(x + 9, 80, 9, 22, 3, 'y'), R(x + w - 18, 80, 9, 22, 3, 'y')));
    return X(
      's',
      P('M-10 262c60-46 150-46 220-10s140 20 200-20v98H-10z', 'k'),
      R(0, 268, 400, 52, 0, 'a'),
      G('translate(320 34) scale(.9)', P('M0 22a13 13 0 010-26 20 20 0 0138-6 15 15 0 0114 32z', 'w')),
      /* varal */
      R(384, 60, 9, 214, 4, 'n'),
      S('M150 84q120 18 240-6', 'n', 4),
      pano(178, 60, 1, [40, 32, 38, 26, 34], 0),
      pano(248, 60, -1, [36, 40, 28, 38, 20], 0.5),
      pano(318, 56, 1, [36, 30, 34, 24, 32], 0.9),
      /* lavadora */
      som(88, 274, 78),
      B(18, 88, 140, 176, 18, 'w', 'u', 8),
      R(18, 122, 140, 5, 0, 'o'),
      R(32, 99, 42, 13, 6.5, 'o'),
      O(114, 105, 9, 't'),
      O(138, 105, 9, 'y'),
      O(88, 194, 58, 'u'),
      O(88, 194, 48, 'n'),
      M('cn-tambor', [88, 194], '', [-30, -20, -10, 0, 10, 20, 30].map((x, i) => R(85 + x, 194 - [9, 22, 13, 32, 18, 26, 10][i], 6, [9, 22, 13, 32, 18, 26, 10][i] * 2, 3, i % 3 ? 'l' : 'y')).join('')),
      S('M58 172a38 38 0 0120-14', 'w', 5, 'opacity=".55"'),
      O(150, 146, 7, 'w', 'opacity=".9"'),
      O(166, 130, 5, 'w', 'opacity=".8"'),
      O(158, 112, 3.5, 'w', 'opacity=".8"')
    );
  };

  /* ---------- Módulo 4 ---------- */
  Z['m4-alucina'] = () =>
    X(
      'a',
      O(206, 150, 172, 'b'),
      '<g transform="translate(200 152) scale(1.17) translate(-190 -152)">',
      G(
        'rotate(-3 190 160)',
        R(70, 26, 222, 292, 10, 'p', 'opacity=".5" transform="translate(7 9)"'),
        R(70, 26, 222, 292, 10, 'f'),
        P('M262 26h20a10 10 0 0110 10v20z', 'u'),
        R(92, 50, 108, 14, 7, 'n'),
        linhas(92, 82, [122, 126, 176], 'u', 9, 21),
        /* a frase bonita que não tem nada por baixo */
        R(92, 145, 150, 9, 4.5, 'u'),
        M('cn', [0, 0], '--o:0;--t:.400s;--d:1.500s', R(88, 140, 160, 19, 4, 'f'), `<rect x="92" y="145" width="150" height="10" rx="5" fill="#FFD5E3" stroke="#AC145A" stroke-width="2.500" stroke-dasharray="6 5"/>`),
        linhas(92, 166, [168, 176, 120], 'u', 9, 21),
        linhas(92, 244, [172, 150, 164], 'u', 9, 21),
        P('M239 68l-5 24 16-8 16 8-5-24z', 'q'),
        O(250, 58, 18, 'y'),
        S('M242 58l6 6 10-12', 'n', 4)
      ),
      /* lupa */
      M(
        'cn',
        [0, 0],
        '--x:96px;--y:78px;--t:1.300s;--d:.400s;--e:cubic-bezier(.5,0,.15,1)',
        G('translate(188 152)', G('rotate(-48)', R(-10, 54, 20, 26, 4, 'o'), R(-12, 72, 24, 92, 12, 'r'), R(3, 72, 9, 92, 4, '#7E0C40')), O(0, 0, 60, 'o'), P('M0-60a60 60 0 010 120 60 60 0 0042-102A60 60 0 000-60z', 'u'), O(0, 0, 49, 'w')),
        `<clipPath id="cal"><circle cx="188" cy="152" r="49"/></clipPath><g clip-path="url(#cal)">`,
        R(130, 90, 120, 124, 0, 'f'),
        R(120, 112, 140, 13, 6.5, 'u'),
        M('cn', [0, 0], '--o:0;--t:.350s;--d:1.350s', `<rect x="152" y="143" width="150" height="18" rx="9" fill="#FFD5E3" stroke="#AC145A" stroke-width="3.500" stroke-dasharray="9 7"/>`),
        R(120, 180, 140, 13, 6.5, 'u'),
        '</g>',
        S('M154 136a37 37 0 0118-19', 'w', 6)
      ),
      '</g>'
    );

  Z['m4-privado'] = () =>
    X(
      'v',
      arcos(200, 0, 60, 'l', 0.2),
      S('M58-160L196 66 346-160', 'y', 10),
      S('M58-160L196 66 346-160', 'q', 3),
      G(
        'rotate(-4 200 160)',
        R(52, 66, 296, 190, 20, 'p', 'opacity=".4" transform="translate(5 9)"'),
        R(52, 66, 296, 190, 20, 'w'),
        P('M52 104V86a20 20 0 0120-20h256a20 20 0 0120 20v18z', 'a'),
        R(174, 76, 52, 12, 6, 'v'),
        R(72, 120, 88, 108, 12, 'o'),
        `<clipPath id="cpv"><rect x="72" y="120" width="88" height="108" rx="12"/></clipPath><g clip-path="url(#cpv)">`,
        E(116, 236, 46, 40, 'a'),
        R(105, 184, 22, 26, 8, '#C98A5A'),
        O(116, 164, 27, '#D99A68'),
        P('M88 166c-4-30 12-38 30-38s32 10 27 36c-8-6-10-14-12-18-10 8-28 10-38 8z', 'n'),
        '</g>',
        R(78, 156, 76, 18, 3, 'p'),
        /* campos: nome tarjado, resto útil visível */
        R(178, 124, 46, 7, 3.5, 'k'),
        R(178, 138, 138, 16, 4, 'u'),
        M('cn', [174, 146], '--sx:0;--t:.900s;--d:.700s;--e:linear', R(174, 134, 146, 24, 4, 'p')),
        R(178, 172, 34, 7, 3.5, 'k'),
        R(178, 186, 104, 12, 6, 't'),
        R(178, 208, 40, 7, 3.5, 'k'),
        R(178, 221, 128, 12, 6, 't')
      ),
      /* marcador, no mesmo ritmo da tarja */
      M(
        'cn',
        [0, 0],
        '--x:-146px;--y:10px;--t:.900s;--d:.700s;--e:linear',
        G('translate(318 138) rotate(32)', P('M-7 0h14l4-18h-22z', 'p'), R(-14, -44, 28, 28, 5, 'o'), R(-17, -134, 34, 94, 9, 'r'), R(5, -134, 12, 94, 6, '#7E0C40'), R(-17, -84, 34, 10, 0, 'z'))
      )
    );

  /* ---------- Módulo 5 ---------- */
  Z['m5-code'] = () => {
    const foto = (f, g) => R(-25, -20, 50, 40, 5, 'w') + R(-20, -15, 40, 26, 2, f) + g;
    const pasta = (x, y, f, e) => P(`M${x} ${y + 10}a7 7 0 017-7h22l8 9h36a7 7 0 017 7v36H${x}z`, e) + R(x, y + 20, 80, 44, 7, f);
    return X(
      '#063A86',
      O(206, 150, 142, 'a'),
      R(0, 250, 400, 70, 0, 'p'),
      som(196, 260, 132),
      /* notebook */
      R(98, 78, 196, 134, 14, 'n'),
      R(107, 87, 178, 116, 7, 'p'),
      S('M166 104l8 7-8 7', 'l', 5),
      linhas(182, 109, [40], 'y', 6),
      linhas(166, 130, [60, 44, 56, 34], 'k', 6, 14),
      P('M84 212h224l14 26a8 8 0 01-8 10H78a8 8 0 01-8-10z', 'o'),
      P('M72 238h248a8 8 0 01-6 10H78a8 8 0 01-6-10z', 'u'),
      R(168, 218, 56, 10, 5, 'u'),
      /* braço que organiza: sai da tela */
      pasta(300, 186, 'y', 'q'),
      M(
        'cn-guarda',
        [252, 150],
        '',
        G('translate(338 164) rotate(8)', foto('s', P('M-20 11l12-13 10 8 6-5 12 10z', 'd') + O(8, -7, 4, 'y'))),
        S('M236 160C262 96 312 92 330 138', 'd', 17),
        S('M236 160C262 96 312 92 330 138', 't', 10),
        G('translate(334 146) rotate(-68)', R(-14, -15, 34, 30, 13, 'w'), S('M-8-5H4M-8 5H4', 'u', 2.5))
      ),
      R(222, 156, 28, 12, 6, 'm'),
      /* o outro braço segura a próxima */
      pasta(14, 186, 't', 'd'),
      R(142, 156, 28, 12, 6, 'm'),
      S('M156 160C140 104 96 96 74 128', 'd', 17),
      S('M156 160C140 104 96 96 74 128', 't', 10),
      G('translate(58 156) rotate(-12)', foto('z', O(0, -2, 8, 'r') + R(-10, 6, 20, 5, 2, 'n'))),
      G('translate(66 134) rotate(250)', R(-14, -15, 34, 30, 13, 'w'), S('M-8-5H4M-8 5H4', 'u', 2.5))
    );
  };

  Z['m5-plugins'] = () => {
    const plug = (x, f, e, ic, cabo) =>
      S(cabo, e, 9) + S(cabo, f, 4, 'opacity=".6"') + R(x - 14, 148, 7, 22, 2, 'o') + R(x + 7, 148, 7, 22, 2, 'o') + B(x - 30, 88, 60, 56, 14, f, e, 7) + R(x - 10, 74, 20, 18, 6, e) + G(`translate(${x} 116)`, ic);
    const boca = (x, on) =>
      R(x - 38, 178, 76, 62, 18, 'o') +
      R(x - 38, 178, 76, 58, 18, 'w') +
      R(x - 15, 192, 9, 16, 4, 'n') +
      R(x + 6, 192, 9, 16, 4, 'n') +
      S(`M${x - 8} ${217}q8 7 16 0`, 'n', 4);
    return X(
      'a',
      arcos(200, 210, 90, 's', 0.22),
      R(0, 262, 400, 58, 0, 'n'),
      som(200, 268, 172),
      S('M372 226c26 0 30 34 60 34', 'p', 12),
      B(26, 168, 348, 84, 24, 't', 'd', 9),
      boca(86),
      boca(200),
      boca(314),
      [86, 200].map(x => O(x + 47, 184, 5, 'y')).join(''),
      G('translate(0 28)', plug(86, 'y', 'q', R(-15, -13, 30, 26, 5, 'n') + R(-15, -13, 30, 8, 3, 'r') + [-8, 0, 8].map(i => O(i, 3, 2.2, 'w') + O(i, 9, 2.2, 'w')).join(''), 'M86 84C86 40 40 60 30-40v-120')),
      G('translate(0 28)', plug(200, 'w', 'u', R(-16, -11, 32, 23, 4, 'n') + S('M-14-8L0 3 14-8', 'w', 3.5), 'M200 84C200 34 236 30 226-40v-120')),
      M('cn-encaixa', [0, 0], '', G('translate(0 28)', plug(314, 'z', '#D86A93', P('M-16-9a4 4 0 014-4h8l4 5h12a4 4 0 014 4v13a4 4 0 01-4 4h-24a4 4 0 01-4-4z', 'n'), 'M314 84C314 40 370 50 366-40v-120'))),
      M('cn', [361, 184], '--o:0;--s:.3;--t:.300s;--d:1.450s', O(361, 184, 5, 'y')),
      M('cn', [314, 160], '--o:0;--s:.6;--t:.400s;--d:1.450s', S('M358 156l14-9M362 172l16-2M270 156l-14-9', 'y', 5))
    );
  };

  Z['m5-skills'] = () =>
    X(
      'v',
      arcos(200, 110, 96, 'l', 0.22),
      R(0, 246, 400, 74, 0, 'n', 'opacity=".5"'),
      /* Toke cozinheiro atrás do livro */
      tk('feliz', 144, 84, 112),
      P('M164 100c-22-4-26-36 0-38 4-26 68-26 72 0 26 2 22 34 0 38v14h-72z', 'w'),
      P('M164 98h72v16h-72z', 'o'),
      S('M184 98V80M200 98V76M216 98V80', 'o', 4),
      /* livro aberto */
      som(200, 262, 156),
      P('M200 180C160 152 96 150 40 162v88c56-12 120-10 160 14 40-24 104-26 160-14v-88c-56-12-120-10-160 18z', 'r'),
      P('M200 174c-40-26-96-28-148-18v82c52-10 108-6 148 18z', 'w'),
      P('M200 174c40-26 96-28 148-18v82c-52-10-108-6-148 18z', 'f'),
      M(
        'cn',
        [200, 200],
        '--sx:0;--t:.420s;--d:.980s;--e:cubic-bezier(.2,.8,.4,1)',
        P('M200 174c-40-26-96-28-148-18v82c52-10 108-6 148 18z', 'w'),
        P('M200 174c-12-8-26-13-42-17v82c16 3 30 9 42 17z', 'o', 'opacity=".6"'),
        G('translate(98 194) skewY(3)', O(0, 0, 21, 'y'), P('M-17 12a21 21 0 0036-4c-10 6-24 8-36 4z', 'q'), S('M-9-3q4-8 9 0t9 0', 'n', 3.5)),
        G('skewY(9)', linhas(136, 156, [44, 38, 44, 30], 'k', 6, 14))
      ),
      G('translate(228 184) skewY(-9)', [0, 1, 2, 3].map(i => O(0, i * 14 + 6, 3.5, 't') + R(10, i * 14 + 3, [66, 52, 60, 40][i], 6, 3, 'k')).join('')),
      G('translate(320 194) skewY(-3)', P('M0-18l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z', 'y')),
      M('cn-folha', [200, 200], '', P('M200 174c40-26 96-28 148-18v82c-52-10-108-6-148 18z', 'w'), P('M200 174c12-8 26-13 42-17v82c-16 3-30 9-42 17z', 'o', 'opacity=".7"')),
      P('M326 156h16v44l-8-7-8 7z', 'y')
    );

  /* ---------- Módulo 6 ---------- */
  Z['m6-gemini'] = () => {
    const mes = Array.from({ length: 12 }, (_, i) => {
      const x = 74 + (i % 4) * 43,
        y = 116 + ((i / 4) | 0) * 43;
      return i < 11
        ? M('cn', [x + 17, y + 17], `--s:.2;--o:0;--t:.350s;--d:${(0.3 + i * 0.08).toFixed(2)}s`, R(x, y, 34, 34, 8, 't'), S(`M${x + 10} ${y + 18}l5 5 9-11`, 'n', 4))
        : `<rect x="${x + 2}" y="${y + 2}" width="30" height="30" rx="7" fill="#FFE7AE" stroke="#FFC649" stroke-width="4"/>` + T('$', x + 17, y + 25, 21, 'r');
    }).join('');
    return X(
      'b',
      O(300, 160, 124, 'k', 'opacity=".5"'),
      R(0, 272, 400, 48, 0, 'a'),
      G('translate(-32 0)', som(150, 278, 104),
      B(54, 62, 200, 200, 18, 'w', 'u', 8),
      P('M54 100V80a18 18 0 0118-18h164a18 18 0 0118 18v20z', 'r'),
      [92, 154, 216].map(x => R(x - 5, 46, 10, 30, 5, 'n')).join(''),
      mes),
      /* o aviso toca antes da cobrança */
      G('translate(56 34) scale(.86)', M(
        'cn-sino',
        [316, 72],
        '',
        S('M316 92V70', 'n', 7),
        O(316, 214, 15, 'q'),
        P('M316 88c-34 0-48 26-50 58-1 28-8 38-18 48h136c-10-10-17-20-18-48-2-32-16-58-50-58z', 'y'),
        P('M330 90c22 6 34 28 36 56 1 28 8 38 18 48h-44c8-30 6-74-10-104z', 'q'),
        R(242, 190, 148, 16, 8, 'q'),
        S('M288 138c2-12 6-20 14-25', 'w', 6, 'opacity=".7"')
      ), S('M254 108q-13 14-14 32M378 108q13 14 14 32', 'j', 6))
    );
  };

  Z['m6-cursos'] = () => {
    const livro = (x, y, w, f, e, h = 26) => B(x, y, w, h, 5, f, e, 0) + R(x, y + h - 9, w, 9, 3, e) + R(x + 14, y, 7, h, 0, 'w', 'opacity=".5"') + R(x + 26, y, 3, h, 0, 'w', 'opacity=".5"');
    return X(
      '#063A86',
      O(318, 92, 92, 'a'),
      R(0, 248, 400, 72, 0, 'm'),
      som(208, 258, 184),
      livro(22, 226, 354, 'k', 'a'),
      livro(104, 200, 268, 'y', 'q'),
      livro(188, 174, 188, 'z', '#D86A93'),
      livro(262, 148, 112, 't', 'd'),
      /* diploma no alto */
      R(292, 88, 68, 50, 5, 'w'),
      R(292, 132, 68, 6, 3, 'u'),
      linhas(303, 99, [46, 34], 'o', 5, 11),
      O(346, 126, 9, 'r'),
      P('M340 132l-3 16 9-5 9 5-3-16z', 'r'),
      S('M318 80l-4-14M342 78l6-14M294 90l-13-8', 'y', 5),
      /* Toke subindo */
      M(
        'cn-degrau',
        [0, 0],
        '',
        tk('feliz', 118, 118, 78),
        P('M156 104l-40 16 40 17 40-17z', 'n'),
        P('M136 129v11q20 12 40 0v-11l-20 9z', 'p'),
        S('M156 119l30 6v18', 'y', 3.5),
        O(186, 146, 4.5, 'y')
      ),
      S('M66 214q4-22 26-24M84 182l10 8-9 9', 's', 5)
    );
  };

  Z['m6-medicina'] = () =>
    X(
      'o',
      R(0, 0, 400, 320, 0, 'f', 'opacity=".5"'),
      R(-20, 236, 440, 100, 0, 'k'),
      R(-20, 236, 440, 10, 0, 's'),
      /* jornal na maca */
      G(
        'translate(196 158) rotate(-5)',
        R(-148, -92, 296, 196, 7, 'n', 'opacity=".25" transform="translate(5 9)"'),
        R(-148, -92, 296, 196, 7, 'w'),
        R(-132, -78, 264, 24, 4, 'n'),
        R(-132, -48, 190, 9, 4.5, 'n'),
        R(-132, -28, 118, 84, 5, 'm'),
        S('M-132 14h118M-132-7h118M-132 35h118M-103-28v84M-74-28v84M-45-28v84', 'a', 1.6),
        `<path class="cn-pulso" d="M-126 16h28l8-10 9 10h12l9-34 14 58 10-32 7 8h12" pathLength="100" fill="none" stroke="#3DF3D5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="100"/>`,
        linhas(4, -26, [124, 118, 124, 108, 122, 60], 'u', 6, 14),
        linhas(-132, 68, [118, 96], 'u', 6, 14),
        linhas(4, 68, [124, 90], 'u', 6, 14)
      ),
      /* estetoscópio */
      S('M262-160C270-60 300-30 322-10 400 60 396 168 330 190S236 196 250 164', 'n', 11),
      S('M262-160C270-60 300-30 322-10 400 60 396 168 330 190S236 196 250 164', 'v', 4),
      M('cn-ausculta', [250, 150], '', O(250, 154, 31, 'n', 'opacity=".3"'), O(250, 150, 30, 'u'), O(250, 150, 30, 'o'), O(250, 150, 21, 'r'), O(250, 150, 21, 'w', 'opacity=".12"'), S('M239 144a13 13 0 018-7', 'w', 4, 'opacity=".8"'))
    );

  Z['m6-desafio'] = () => {
    const cx = 200,
      cy = 190,
      ang = m => ((m * 30 - 90) * Math.PI) / 180,
      pt = (m, r) => `${(cx + Math.cos(ang(m)) * r).toFixed(1)} ${(cy + Math.sin(ang(m)) * r).toFixed(1)}`;
    return X(
      't',
      arcos(cx, cy, 156, 'w', 0.4),
      som(cx, 318, 110),
      /* botões do cronômetro */
      R(178, 26, 44, 26, 8, 'n'),
      R(170, 16, 60, 16, 8, 'y'),
      G('rotate(42 200 190)', R(188, 40, 24, 20, 6, 'n')),
      O(cx, cy + 6, 128, 'p'),
      O(cx, cy, 128, 'n'),
      O(cx, cy, 108, 'w'),
      /* cinco minutos */
      P(`M${cx} ${cy}L${pt(0, 100)}A100 100 0 01${pt(5, 100)}Z`, 'j'),
      [0, 1, 2, 3, 4].map(i => M('cn-fatia', [0, 0], `--d:${(0.4 + i * 0.28).toFixed(2)}s`, P(`M${cx} ${cy}L${pt(i, 100)}A100 100 0 01${pt(i + 1, 100)}Z`, i === 4 ? 'q' : 'y'))).join(''),
      Array.from({ length: 12 }, (_, i) => S(`M${pt(i, 97)}L${pt(i, i % 3 ? 89 : 83)}`, 'n', i % 3 ? 4 : 7)).join(''),
      T('5', 250, 190, 48, 'n'),
      M('cn', [cx, cy], '--r:-150deg;--t:1.800s;--d:.400s;--e:cubic-bezier(.4,0,.2,1)', G(`rotate(150 ${cx} ${cy})`, R(194, 104, 12, 100, 6, 'r'))),
      O(cx, cy, 15, 'n'),
      O(cx, cy, 6, 'y')
    );
  };

  Z['m6-mural'] = () => {
    const nota = (x, y, w, h, r, f, alf, g) => G(`translate(${x} ${y}) rotate(${r})`, R(-w / 2, 0, w, h, 5, 'p', 'opacity=".35" transform="translate(4 7)"'), R(-w / 2, 0, w, h, 5, f), g, O(1.5, 7, 7, 'p', 'opacity=".3"'), O(0, 5, 7, alf), O(-2, 3, 2.2, 'w', 'opacity=".8"'));
    return X(
      '#063A86',
      Array.from({ length: 110 }, (_, i) => O((i * 67) % 400, ((i * 173) % 640) - 160, 2 + (i % 3), i % 2 ? 'a' : 'm')).join(''),
      S('M76 78Q140 108 204 74T336 82', 'r', 3.5),
      S('M96 190Q150 176 204 74', 'r', 3.5),
      /* proteína dobrada */
      nota(76, 72, 104, 92, -5, 'w', 'y', S('M-34 66c2-26 16-34 22-18s-4 30 8 30 8-44 20-46 8 30 0 34 20 14 22-10', 'n', 11) + S('M-34 66c2-26 16-34 22-18s-4 30 8 30 8-44 20-46 8 30 0 34 20 14 22-10', 't', 6)),
      /* galáxia */
      nota(204, 68, 96, 86, 4, 'm', 'z', E(0, 46, 34, 13, 'a', 'transform="rotate(-24 0 46)"') + S('M-4 44c-10-10-26 2-24 14M4 48c10 10 26-2 24-14M-2 40c4-12 20-14 28-8M2 52c-4 12-20 14-28 8', 's', 4) + O(0, 46, 8, 'y') + [[-32, 22], [30, 30], [34, 70], [-34, 76], [-10, 78]].map(([a, b]) => O(a, b, 2.4, 'w')).join('')),
      /* canto da baleia */
      nota(336, 76, 100, 88, -3, 's', 'y', P('M-38 66c4-30 34-38 54-24 10 6 14 4 18-8 8 2 10 10 6 18-4 10-12 26-34 28-20 2-38-2-44-14z', 'n') + O(-20, 58, 3, 'w') + S('M-24 24q6-7 12 0M-18 32v-9', 'w', 4)),
      nota(96, 188, 92, 80, 4, 'j', 't', linhas(-32, 26, [64, 50, 58], 'q', 6, 14)),
      nota(320, 194, 96, 84, 5, 'z', 't', P('M-18 62V34l34-8v28', 'none', 'stroke="#00205B" stroke-width="6" stroke-linejoin="round"') + E(-26, 62, 9, 7, 'n') + E(8, 55, 9, 7, 'n')),
      /* a sua, chegando */
      M('cn-prega', [206, 178], '', nota(206, 172, 104, 96, -4, 'y', 'r', tk('festa', -30, 20, 60)))
    );
  };

  return Z;
})();
const cena = id => (CENA[id] ? h('div.cena', { 'aria-hidden': 'true', 'data-c': id, html: CENA[id]() }) : null);
