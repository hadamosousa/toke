/* O cenário da trilha: seis biomas atrás do caminho, em três profundidades.
   Cada bioma é uma folha de tela cheia com céu, silhuetas ao longe (andam 0,2 do que a página anda) e peças do meio (0,5).
   O primeiro plano é a própria trilha. Só transform e opacity mudam ao rolar, e só ficam desenhadas as folhas à vista. */
const BIOMA = [
  {
    n: 'Porto do Despertar',
    h: 'Anoitece no cais. O farol acende, o primeiro barco sai, e a pergunta que você digitou começa a viajar.',
    ceu: 'linear-gradient(#0b1546 0%,#2b2a75 34%,#6b3f86 56%,#c4687a 70%,#e79a72 77%)',
    tom: '#1a2a6c'
  },
  {
    n: 'Jardim dos Padrões',
    h: 'Aqui, forma parecida cresce junto. Com bons exemplos no pedido, a resposta também toma forma.',
    ceu: 'linear-gradient(#04283a 0%,#07505a 45%,#0e7a70 78%,#2ba487 100%)',
    tom: '#07505a'
  },
  {
    n: 'Observatório da Criatividade',
    h: 'Imagem, vídeo e som nascem do ruído, como estrelas que se juntam em desenho quando você sabe para onde apontar.',
    ceu: 'linear-gradient(#070a30 0%,#1f1a5c 42%,#48308f 76%,#7a4fb0 100%)',
    tom: '#33267a'
  },
  {
    n: 'Vale da Neblina',
    h: 'A neblina deixa tudo com a mesma cara, o certo e o inventado. Leve uma lanterna: conferir é o caminho.',
    ceu: 'linear-gradient(#0d1838 0%,#263a66 40%,#4a6390 74%,#7b93b8 100%)',
    tom: '#2a3f6d'
  },
  {
    n: 'Cidade dos Agentes',
    h: 'Janelas acesas a noite toda: aqui a conversa vira trabalho feito, e cada chave que você entrega abre uma porta.',
    ceu: 'linear-gradient(#050b2b 0%,#101f5e 45%,#27409c 78%,#4f63c4 100%)',
    tom: '#15286f'
  },
  {
    n: 'Horizonte Aberto',
    h: 'O dia nasce atrás das montanhas. O mapa acaba aqui, e o que você vai fazer com ele começa.',
    ceu: 'linear-gradient(#122a6b 0%,#3a5cab 38%,#9a7bb5 60%,#ee9d83 76%,#ffd08a 90%)',
    tom: '#2b4a97'
  }
];
const MUNDO = (() => {
  const fr = (i, k = 0.618034) => (i * k + 0.13) % 1,
    N = n => [...Array(n).keys()],
    f1 = v => +v.toFixed(1);
  /* silhuetas em 1200 × 900; o celular enxerga a faixa do meio (460 a 740) */
  const tela = (id, d, x) => `<svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${d}</defs>${x}</svg>`;
  const grad = (id, a, b, a1 = 1, b1 = 1) => `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}" stop-opacity="${a1}"/><stop offset="1" stop-color="${b}" stop-opacity="${b1}"/></linearGradient>`;
  const halo = (id, c, o = 0.6) => `<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const estrelas = (n, y1, o = 0.8) => N(n).map(i => `<circle cx="${f1(fr(i, 0.7549) * 1200)}" cy="${f1(fr(i, 0.5698) * y1)}" r="${f1(0.7 + 1.7 * fr(i, 0.317) ** 3)}" fill="#fff" opacity="${f1(o * (0.35 + 0.65 * fr(i, 0.71)))}"/>`).join('');
  const morro = (y, a, f, fase, c) => {
    let d = `M0 900V${y}`;
    for (let x = 0; x <= 1200; x += 40) d += `L${x} ${f1(y - a * (0.5 + 0.5 * Math.sin((x / 1200) * f + fase)) - a * 0.25 * Math.sin((x / 1200) * f * 2.3 + fase * 2))}`;
    return `<path d="${d}V900Z" fill="${c}"/>`;
  };
  const serra = (y, a, n, c, k = 0.618) => {
    let d = `M0 900V${y}`;
    for (let i = 0; i <= n; i++) d += `L${f1((i / n) * 1200)} ${f1(y - (i % 2 ? a * (0.55 + 0.45 * fr(i, k)) : a * 0.12 * fr(i, k)))}`;
    return `<path d="${d}V900Z" fill="${c}"/>`;
  };
  const LONGE = [
    /* porto */
    () =>
      tela(0, grad('m0a', '#3b3f8f', '#0a1c50') + halo('m0b', '#ffd9a0', 0.85) + grad('m0c', '#ffd9a0', '#ffd9a0', 0.55, 0), estrelas(46, 330, 0.7) +
        '<circle cx="560" cy="606" r="190" fill="url(#m0b)"/><circle cx="560" cy="600" r="44" fill="#ffe9bf"/>' +
        '<path d="M0 604q90-46 190-34t170 34zM820 604q70-70 180-62t200 40v22z" fill="#53407f"/>' +
        '<rect y="602" width="1200" height="300" fill="url(#m0a)"/>' +
        N(15).map(i => `<rect x="${f1(560 - (18 + 60 * fr(i)) + (i % 3) * 9)}" y="${612 + i * 15}" width="${f1(36 + 90 * fr(i, 0.37))}" height="3.4" rx="1.7" fill="#ffd9a0" opacity="${f1(0.62 - i * 0.035)}"/>`).join('') +
        /* promontório e farol */
        '<path d="M650 640q40-34 96-36 80-4 140 36z" fill="#22265f"/><path d="M731 604l6-118h22l6 118z" fill="#eef2ff"/><path d="M734 556h28l1.500 24h-31zM737 502h22l1.200 22h-24.400z" fill="#e0566f"/><rect x="733" y="470" width="30" height="17" rx="3" fill="#ffe08a"/><path d="M729 471l19-17 19 17z" fill="#22265f"/><rect x="727" y="485" width="42" height="5" rx="2" fill="#22265f"/>' +
        /* cais com postes de sinal */
        '<g fill="#141c52"><rect y="742" width="470" height="15" rx="4"/>' + N(8).map(i => `<rect x="${20 + i * 60}" y="752" width="9" height="150"/>`).join('') + '</g>' +
        N(4).map(i => `<rect x="${62 + i * 118}" y="676" width="5" height="68" fill="#141c52"/><circle cx="${64.5 + i * 118}" cy="672" r="8" fill="#3df3d5"/><circle cx="${64.5 + i * 118}" cy="672" r="22" fill="#3df3d5" opacity=".18"/>`).join('') +
        '<g fill="#141c52"><path d="M900 800h170l-22 38H920z"/><rect x="940" y="762" width="70" height="38" rx="4"/><rect x="972" y="712" width="5" height="54"/></g><g fill="#ffd98a"><rect x="950" y="773" width="13" height="11" rx="2"/><rect x="970" y="773" width="13" height="11" rx="2"/><rect x="990" y="773" width="13" height="11" rx="2"/></g>'),
    /* jardim */
    () => {
      const arv = (x, y, s, t, c, e) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-40" width="8" height="42" rx="3" fill="${e}"/>${t === 0 ? `<circle cy="-66" r="36" fill="${c}"/><path d="M0-102a36 36 0 010 72z" fill="${e}" opacity=".28"/>` : t === 1 ? `<path d="M0-118l38 82h-76z" fill="${c}"/><path d="M0-118l38 82H0z" fill="${e}" opacity=".28"/>` : `<rect x="-31" y="-100" width="62" height="62" rx="9" fill="${c}"/><path d="M0-100h22q9 0 9 9v44q0 9-9 9H0z" fill="${e}" opacity=".28"/>`}</g>`;
      const g = (x0, y, s, t, n, c, e) => N(n).map(i => arv(f1(x0 + i * 62 * s + 10 * fr(i)), f1(y + 9 * Math.sin(i * 2)), f1(s * (0.86 + 0.28 * fr(i, 0.41))), t, c, e)).join('');
      return tela(1, halo('m1a', '#b9f5ea', 0.5), '<circle cx="700" cy="330" r="300" fill="url(#m1a)"/><circle cx="700" cy="330" r="54" fill="#d9fff6" opacity=".85"/>' + estrelas(24, 260, 0.5) + morro(610, 90, 7, 0.4, '#0d6a68') + g(60, 575, 0.7, 0, 5, '#2aa896', '#0a4f55') + g(450, 560, 0.7, 1, 6, '#38bda0', '#0a4f55') + g(860, 575, 0.7, 2, 6, '#2aa896', '#0a4f55') + morro(720, 80, 6, 2.2, '#0a5359') + g(0, 700, 1.1, 1, 4, '#1c8a80', '#063c46') + g(400, 712, 1.1, 2, 3, '#25a08d', '#063c46') + g(660, 706, 1.1, 0, 4, '#1c8a80', '#063c46') + g(1000, 700, 1.1, 1, 3, '#25a08d', '#063c46') + morro(830, 60, 8, 1, '#063b45'));
    },
    /* observatório */
    () =>
      tela(2, halo('m2a', '#d05fd0', 0.42) + halo('m2b', '#4aa5ff', 0.4) + halo('m2c', '#fff3c4', 0.7), '<ellipse cx="470" cy="300" rx="330" ry="190" fill="url(#m2a)"/><ellipse cx="800" cy="440" rx="380" ry="210" fill="url(#m2b)"/>' + estrelas(150, 720, 0.95) +
        '<g fill="none" stroke="#b9b0ff" stroke-width="1.6" opacity=".4"><ellipse cx="620" cy="330" rx="150" ry="52" transform="rotate(-16 620 330)"/><ellipse cx="620" cy="330" rx="230" ry="84" transform="rotate(-16 620 330)"/><ellipse cx="620" cy="330" rx="330" ry="124" transform="rotate(-16 620 330)"/></g><circle cx="620" cy="330" r="80" fill="url(#m2c)"/><circle cx="620" cy="330" r="22" fill="#ffe9a8"/><circle cx="764" cy="289" r="9" fill="#ff9dbd"/><circle cx="404" cy="372" r="13" fill="#6db3ff"/><circle cx="905" cy="190" r="8" fill="#3df3d5"/>' +
        morro(760, 100, 5, 1.5, '#251c63') +
        '<g transform="translate(600 690)"><path d="M-74 40v-34a74 74 0 01148 0v34z" fill="#5b4bb5"/><path d="M0-68a74 74 0 0174 74v34H0z" fill="#3b2f8c"/><path d="M-13-67h26l14 72h-54z" fill="#120d3d"/><path d="M-6-60l52-66 14 11-50 68z" fill="#cfc6ff"/><rect x="-88" y="36" width="176" height="70" rx="6" fill="#33287c"/><g fill="#ffd98a"><rect x="-58" y="54" width="17" height="22" rx="8"/><rect x="-9" y="54" width="17" height="22" rx="8"/><rect x="40" y="54" width="17" height="22" rx="8"/></g></g>' + morro(850, 70, 7, 0.2, '#15103f')),
    /* neblina */
    () => {
      const pin = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-150l24 46H14l26 46H22l30 52H6v14h-12V-6h-46l30-52H-40l26-46h-10z" fill="${c}"/>`;
      const nev = (y, o, k) => N(5).map(i => `<ellipse cx="${f1(i * 300 + 90 * fr(i + k))}" cy="${f1(y + 16 * fr(i, 0.4))}" rx="270" ry="40" fill="#cfdcf2" opacity="${o}"/>`).join('');
      return tela(3, halo('m3a', '#eaf1ff', 0.55), '<circle cx="540" cy="250" r="210" fill="url(#m3a)"/><circle cx="540" cy="250" r="46" fill="#eef4ff" opacity=".85"/>' + serra(560, 210, 14, '#3f5784') + nev(560, 0.13, 1) + serra(680, 190, 11, '#30476f', 0.41) + N(17).map(i => pin(f1(i * 74 + 20 * fr(i)), 700, f1(0.55 + 0.3 * fr(i, 0.37)), '#253a60')).join('') + nev(690, 0.17, 2) + N(12).map(i => pin(f1(i * 108 + 34 * fr(i)), 850, f1(0.95 + 0.4 * fr(i, 0.37)), '#172848')).join('') + nev(830, 0.15, 3) + morro(880, 40, 6, 1, '#101d38'));
    },
    /* cidade */
    () => {
      const pr = (y, h, w, c, l, k) =>
        N(Math.ceil(1200 / w)).map(i => {
          const H = h * (0.45 + 0.55 * fr(i, k)),
            x = i * w,
            W = w - 5,
            J = [];
          for (let a = 0; a < Math.floor(W / 15); a++) for (let b = 0; b < Math.floor(H / 22); b++) if ((i * 7 + a * 5 + b * 3 + ((a * b) % 4)) % 5 < 2) J.push(`<rect x="${f1(x + 8 + a * 15)}" y="${f1(y - H + 12 + b * 22)}" width="7" height="10" rx="1.500"/>`);
          return `<rect x="${x}" y="${f1(y - H)}" width="${W}" height="${f1(H + 900 - y)}" rx="4" fill="${c}"/>${i % 3 ? '' : `<rect x="${f1(x + W / 2 - 1.5)}" y="${f1(y - H - 34)}" width="3" height="36" fill="${c}"/><circle cx="${f1(x + W / 2)}" cy="${f1(y - H - 36)}" r="4" fill="#ff7a9a"/>`}<g fill="${l}">${J.join('')}</g>`;
        }).join('');
      return tela(4, halo('m4a', '#8fa2ff', 0.45), estrelas(60, 380, 0.7) + '<ellipse cx="600" cy="690" rx="620" ry="230" fill="url(#m4a)"/>' + pr(720, 330, 66, '#223a92', 'rgba(255,226,150,.42)', 0.618) + pr(830, 300, 88, '#0f1f5e', 'rgba(255,217,130,.9)', 0.43) + '<g fill="none" stroke="#3df3d5" stroke-width="2.200" opacity=".6"><path d="M0 560q150-90 300-30t300-40 300 30 300-50"/><path d="M0 480q200 60 400-10t420 30 380-40" opacity=".55"/></g>' + [[300, 530], [600, 490], [900, 520], [400, 470], [820, 500]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#b9fff2"/>`).join('') + '<rect y="862" width="1200" height="40" fill="#081341"/>');
    },
    /* horizonte */
    () =>
      tela(5, halo('m5a', '#fff0c0', 0.95) + grad('m5b', '#6f63a8', '#4a4f94') + grad('m5c', '#46549a', '#223774'), estrelas(34, 240, 0.6) +
        '<circle cx="600" cy="600" r="330" fill="url(#m5a)"/><circle cx="600" cy="600" r="72" fill="#fff4d2"/>' + serra(640, 190, 12, 'url(#m5b)') +
        /* montanhas de dados: barras que viram serra */
        N(30).map(i => `<rect x="${i * 40 + 3}" y="${f1(760 - 60 - 150 * Math.abs(Math.sin(i * 0.42 + 0.5)))}" width="34" height="300" rx="7" fill="url(#m5c)"/>`).join('') +
        '<path d="M607 556v-60" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M609 497l36 11-36 13z" fill="#01cfb5"/>' + morro(840, 70, 5, 0.6, '#1a2c66') + morro(890, 40, 8, 2, '#101f50'))
  ];
  /* peças do meio: [desenho, largura, fração do trecho em que passa, lado -1 ou 1, quanto entra na tela] */
  const sv = (w, h, x) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${x}</svg>`;
  const bloco = (t, c, e) => sv(120, 62, `<rect y="7" width="120" height="55" rx="15" fill="${e}"/><rect width="120" height="54" rx="15" fill="${c}"/><text x="60" y="36" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="24" fill="#0a1f4d">${t}</text>`);
  const nuvem = (c, o = 0.5) => sv(200, 90, `<path d="M36 84a30 30 0 010-60 44 44 0 0180-6 36 36 0 0148 30 19 19 0 010 36z" fill="${c}" opacity="${o}"/>`);
  const astro = p => sv(200, 200, `<path d="M${p.map(a => a.join(' ')).join('L')}" fill="none" stroke="#cfc6ff" stroke-width="2.500" opacity=".6"/>` + p.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${5 + (i % 3) * 2}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${14 + (i % 3) * 4}" fill="#b9b0ff" opacity=".22"/>`).join(''));
  const lamp = c => sv(60, 190, `<rect x="27" y="50" width="6" height="140" rx="3" fill="#0d1a3e"/><path d="M14 22h32l5 34H9z" fill="${c}"/><path d="M10 22l20-18 20 18z" fill="#0d1a3e"/><rect x="7" y="54" width="46" height="7" rx="3" fill="#0d1a3e"/>`);
  const forma = (t, c, e) => sv(100, 100, t === 0 ? `<circle cx="50" cy="50" r="42" fill="${c}"/><path d="M50 8a42 42 0 010 84z" fill="${e}" opacity=".35"/>` : t === 1 ? `<path d="M50 8l44 80H6z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/><path d="M50 8l44 80H50z" fill="${e}" opacity=".35"/>` : `<rect x="12" y="12" width="76" height="76" rx="14" fill="${c}"/><path d="M50 12h24q14 0 14 14v48q0 14-14 14H50z" fill="${e}" opacity=".35"/>`);
  const MEIO = [
    () => [
      [nuvem('#cbb6e8', 0.45), 170, 0.02, 1, 0.7],
      [sv(150, 150, '<path d="M72 8v98" stroke="#0f1a4d" stroke-width="5"/><path d="M66 14v84H14z" fill="#fff"/><path d="M79 26v72h44z" fill="#ffd9a0"/><path d="M8 108h134l-22 32H32z" fill="#0f1a4d"/><path d="M8 108h134l-6 9H14z" fill="#e0566f"/>'), 120, 0.2, -1, 0.72, 'boia'],
      [sv(80, 120, '<path d="M22 96L34 34h12l12 62z" fill="#e0566f"/><path d="M27 72h26l3 14H24z" fill="#fff"/><circle cx="40" cy="24" r="10" fill="#3df3d5"/><circle cx="40" cy="24" r="22" fill="#3df3d5" opacity=".22"/><ellipse cx="40" cy="100" rx="36" ry="10" fill="#0f1a4d"/>'), 72, 0.4, 1, 0.9, 'boia'],
      [nuvem('#f0b9b4', 0.35), 190, 0.56, -1, 0.6],
      [lamp('#ffe08a'), 46, 0.74, 1, 0.9],
      [sv(80, 120, '<path d="M22 96L34 34h12l12 62z" fill="#1862bc"/><path d="M27 72h26l3 14H24z" fill="#fff"/><circle cx="40" cy="24" r="10" fill="#ffc649"/><circle cx="40" cy="24" r="22" fill="#ffc649" opacity=".22"/><ellipse cx="40" cy="100" rx="36" ry="10" fill="#0f1a4d"/>'), 64, 0.9, -1, 0.9, 'boia']
    ],
    () => [0, 1, 2, 0, 1, 2, 1, 0].map((t, i) => [forma(t, ['#3df3d5', '#b9f5ea', '#6db3ff'][t], '#063c46'), [74, 58, 66, 50][i % 4], 0.03 + i * 0.13, i % 2 ? 1 : -1, 0.62 + 0.3 * fr(i), 'gira']),
    () => [
      [astro([[20, 60], [70, 24], [120, 70], [176, 44], [150, 130]]), 170, 0.06, 1, 0.8],
      [sv(150, 110, '<circle cx="75" cy="55" r="34" fill="#ff9dbd"/><path d="M75 21a34 34 0 010 68z" fill="#b34d8c" opacity=".5"/><ellipse cx="75" cy="55" rx="68" ry="17" fill="none" stroke="#ffe08a" stroke-width="6" transform="rotate(-14 75 55)"/><path d="M42 47a34 34 0 0166 0z" fill="#ff9dbd"/>'), 120, 0.26, -1, 0.75, 'boia'],
      [astro([[30, 30], [60, 90], [120, 100], [160, 50], [120, 100], [130, 170]]), 150, 0.48, 1, 0.8],
      [sv(110, 90, '<rect y="26" width="110" height="64" rx="10" fill="#cfc6ff"/><path d="M4 20l100-18 4 18L8 38z" fill="#5b4bb5"/><path d="M26 16l12 16M54 11l12 16M82 6l12 16" stroke="#fff" stroke-width="8"/><path d="M46 46l24 13-24 13z" fill="#33287c"/>'), 84, 0.68, -1, 0.85, 'boia'],
      [astro([[40, 150], [80, 100], [60, 50], [120, 30], [170, 80]]), 160, 0.88, 1, 0.75]
    ],
    () => [
      [lamp('#ffd98a'), 50, 0.05, 1, 0.95],
      [nuvem('#e6eefc', 0.42), 260, 0.22, -1, 0.62, 'passa'],
      [lamp('#ffd98a'), 50, 0.42, -1, 0.95],
      [nuvem('#e6eefc', 0.36), 300, 0.58, 1, 0.6, 'passa'],
      [lamp('#ffd98a'), 50, 0.78, 1, 0.95],
      [nuvem('#e6eefc', 0.4), 240, 0.95, -1, 0.65, 'passa']
    ],
    () => [
      [bloco('plano', '#b9f5ea', '#0b8978'), 104, 0.04, -1, 0.75, 'boia'],
      [bloco('abre', '#cfe0f8', '#407ec9'), 92, 0.22, 1, 0.8, 'boia'],
      [bloco('confere', '#ffe7ae', '#d9971a'), 112, 0.4, -1, 0.7, 'boia'],
      [sv(120, 70, '<rect x="36" y="22" width="48" height="26" rx="12" fill="#dfe9fb"/><circle cx="60" cy="48" r="9" fill="#0a1f4d"/><circle cx="60" cy="48" r="4" fill="#3df3d5"/><path d="M36 30L16 18M84 30l20-12" stroke="#dfe9fb" stroke-width="6" stroke-linecap="round"/><ellipse cx="16" cy="15" rx="16" ry="4" fill="#6db3ff"/><ellipse cx="104" cy="15" rx="16" ry="4" fill="#6db3ff"/>'), 100, 0.58, 1, 0.85, 'boia'],
      [bloco('faz', '#ffd5e3', '#d07a9c'), 84, 0.76, -1, 0.85, 'boia'],
      [bloco('pronto', '#b9f5ea', '#0b8978'), 108, 0.94, 1, 0.75, 'boia']
    ],
    () => [
      [nuvem('#ffe3d2', 0.45), 200, 0.03, -1, 0.65],
      [sv(110, 160, '<path d="M55 4c34 0 50 24 50 48 0 28-28 50-38 62H43C33 102 5 80 5 52 5 28 21 4 55 4z" fill="#ff8a7a"/><path d="M55 4c14 0 20 24 20 48 0 28-9 50-13 62H48C44 102 35 80 35 52 35 28 41 4 55 4z" fill="#fff"/><path d="M43 116l4 18M67 116l-4 18" stroke="#22386f" stroke-width="3"/><rect x="42" y="133" width="26" height="20" rx="5" fill="#22386f"/>'), 92, 0.2, 1, 0.9, 'boia'],
      [nuvem('#fff0e4', 0.45), 230, 0.42, 1, 0.6],
      [sv(110, 160, '<path d="M55 4c34 0 50 24 50 48 0 28-28 50-38 62H43C33 102 5 80 5 52 5 28 21 4 55 4z" fill="#01cfb5"/><path d="M55 4c14 0 20 24 20 48 0 28-9 50-13 62H48C44 102 35 80 35 52 35 28 41 4 55 4z" fill="#b9f5ea"/><path d="M43 116l4 18M67 116l-4 18" stroke="#22386f" stroke-width="3"/><rect x="42" y="133" width="26" height="20" rx="5" fill="#22386f"/>'), 70, 0.6, -1, 0.9, 'boia'],
      [nuvem('#ffe3d2', 0.4), 180, 0.8, -1, 0.7]
    ]
  ];
  /* luzes que piscam, cada uma um elemento pequeno: [x %, y %, tamanho, cor] */
  const LUZ = [
    [[14, 74, 9, '#3df3d5'], [30, 83, 7, '#ffd98a'], [68, 79, 8, '#ffd98a'], [86, 87, 9, '#3df3d5'], [22, 14, 4, '#fff'], [78, 24, 5, '#fff']],
    [[18, 40, 7, '#d9fff6'], [82, 34, 6, '#d9fff6'], [36, 62, 6, '#ffe7ae'], [70, 70, 7, '#ffe7ae'], [54, 22, 5, '#fff']],
    [[12, 16, 6, '#fff'], [84, 12, 7, '#ffe9a8'], [30, 44, 5, '#fff'], [72, 52, 6, '#ffb9e8'], [50, 8, 5, '#fff'], [90, 68, 5, '#9fd0ff']],
    [[24, 58, 8, '#ffd98a'], [76, 66, 9, '#ffd98a'], [46, 78, 7, '#ffd98a']],
    [[16, 52, 6, '#ffd98a'], [84, 46, 6, '#3df3d5'], [34, 70, 7, '#ffd98a'], [66, 62, 7, '#3df3d5'], [50, 38, 5, '#ff9dbd']],
    [[20, 12, 5, '#fff'], [80, 16, 5, '#fff'], [50, 30, 6, '#fff4d2']]
  ];
  let raiz = null,
    F = [],
    marcos = [],
    vh = 0,
    rolavel = 0,
    parou = 0,
    rolando = 0;
  /* Com ScrollTimeline, o navegador move o cenário no mesmo quadro da rolagem, sem esperar o JavaScript */
  const nativo = () => !!window.ScrollTimeline && !calm();
  const T = () => vh * 0.62;
  const cria = () => {
    raiz = h('div.mundo', { 'aria-hidden': 'true' });
    app.prepend(raiz);
    F = BIOMA.map((b, i) => {
      const e = h('div.bio', { style: { background: b.ceu, visibility: 'hidden', opacity: i ? 0 : 1 } });
      raiz.append(e);
      return { e, i, feito: false };
    });
    raiz.append(h('div.veuzinho'));
  };
  /* troca céu e desenho vetorial por uma imagem só, pronta e opaca. O navegador não pinta o que fica atrás dela,
     e mover uma imagem é barato. Ela sobra em cima e embaixo o bastante para o passeio de 24% da tela */
  const fixa = async f => {
    const s = f.longe && $('svg', f.longe),
      w = f.longe && f.longe.offsetWidth,
      a = f.longe && f.longe.offsetHeight;
    if (!f.feito || !w || !a || f.w === w + 'x' + Math.round(a / 160)) return;
    f.w = w + 'x' + Math.round(a / 160);
    try {
      const k = Math.min(devicePixelRatio || 1, w < 980 ? 2 : 1.25),
        t = raiz.offsetHeight,
        topo = t * 0.26,
        im = new Image();
      im.src = 'data:image/svg+xml,' + encodeURIComponent(LONGE[f.i]().replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${a * k}" `));
      await im.decode();
      const c = h('canvas', { width: Math.round(w * k), height: Math.round((t * 1.26 + topo) * k), style: { top: -topo + t * 0.04 + 'px', height: t * 1.26 + topo + 'px' } }),
        x = c.getContext('2d', { alpha: false }),
        g = x.createLinearGradient(0, topo * k, 0, (topo + t) * k);
      BIOMA[f.i].ceu.replace(/(#\w+) (\d+)%/g, (_, cor, q) => g.addColorStop(q / 100, cor));
      x.fillStyle = g;
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(im, 0, Math.round((topo - t * 0.04) * k), c.width, Math.round(a * k));
      const v = s || $('canvas', f.longe);
      v && v.replaceWith(c);
      f.e.style.background = 'none';
    } catch (_) {
      /* fica o desenho vetorial, que funciona igual */
    }
  };
  /* adianta uma folha por vez, só com a rolagem parada */
  let fila = 0;
  const adianta = () => {
    clearTimeout(fila);
    fila = setTimeout(async () => {
      if (!raiz || raiz.hidden || document.hidden) return;
      if (performance.now() - parou < 250) return adianta();
      const y = main.scrollTop,
        l = F.filter(f => marcos[f.i] && f.pronta !== raiz.offsetWidth + 'x' + vh).sort((a, b) => Math.abs((marcos[a.i].ini + marcos[a.i].fim) / 2 - y) - Math.abs((marcos[b.i].ini + marcos[b.i].fim) / 2 - y));
      if (!l.length) return;
      l[0].pronta = raiz.offsetWidth + 'x' + vh;
      faz(l[0]);
      await fixa(l[0]);
      adianta();
    }, 120);
  };
  const passo = (f, y) => (marcos[f.i].ini + marcos[f.i].fim) / 2 - y;
  const opaca = (i, y) => (i ? liso((y - (marcos[i].ini - T() / 2)) / T()) : 1);
  const pLonge = (f, y) => `translate3d(0,${clamp(passo(f, y) * 0.2, -vh * 0.24, vh * 0.24).toFixed(1)}px,0)`;
  const pMeio = (f, y) => `translate3d(0,${(passo(f, y) * 0.5).toFixed(1)}px,0)`;
  /* os mesmos valores do modo manual, entregues ao navegador como pontos ao longo da rolagem */
  const liga = f => {
    (f.anims || []).forEach(a => a.cancel());
    f.anims = [];
    if (!nativo() || !marcos[f.i] || rolavel < 1) return esmaece(f);
    const tl = new ScrollTimeline({ source: main, axis: 'block' }),
      vai = (e, ys, val) => {
        const l = [0, ...ys.filter(y => y > 0 && y < rolavel), rolavel];
        f.anims.push(e.animate(l.map(y => ({ offset: y / rolavel, ...val(y) })), { timeline: tl, fill: 'both', easing: 'linear' }));
      },
      c = passo(f, 0);
    f.troca && esmaece(f);
    if (!f.feito) return;
    vai(f.longe, [c - vh * 1.2, c + vh * 1.2], y => ({ transform: pLonge(f, y) }));
    vai(f.meio, [], y => ({ transform: pMeio(f, y) }));
  };
  /* A troca de cenário. Transparência custa uma passada a mais por quadro, então a animação só existe perto dela.
     Uma animação recém-criada leva um quadro para valer: por isso o estilo da folha já traz o valor certo (ver anda),
     e só a transparência entra e sai durante a rolagem. O deslocamento nunca é refeito com a página andando */
  const esmaece = f => {
    f.fade && f.fade.cancel();
    f.fade = null;
    if (!f.i || !f.troca || !nativo() || !marcos[f.i] || rolavel < 1) return;
    const a = marcos[f.i].ini - T() / 2,
      l = [0, ...[...Array(9).keys()].map(k => a + (T() * k) / 8).filter(y => y > 0 && y < rolavel), rolavel];
    f.fade = f.e.animate(l.map(y => ({ offset: y / rolavel, opacity: opaca(f.i, y) })), { timeline: new ScrollTimeline({ source: main, axis: 'block' }), fill: 'both', easing: 'linear' });
  };
  /* desenha a folha na primeira vez que ela vai aparecer */
  const faz = f => {
    if (f.feito) return;
    f.feito = true;
    f.longe = h('div.longe', { html: LONGE[f.i]() }, LUZ[f.i].map(([x, y, s, c], k) => h('i.lz', { style: { left: x + '%', top: y + '%', width: s + 'px', height: s + 'px', '--c': c, animationDelay: -k * 0.9 + 's' } })), f.i === 0 && h('i.feixe'));
    f.meio = h('div.meio', (f.pecas = MEIO[f.i]().map(([html, w, q, lado, d, cl], k) => Object.assign(h('div.pm' + (cl ? '.' + cl : ''), { html, style: { width: w + 'px', animationDelay: -k * 1.3 + 's' } }), { _q: q, _l: lado, _d: d, _w: w }))));
    f.e.append(f.longe, f.meio);
    poe(f);
    liga(f);
  };
  const poe = f => {
    const m = marcos[f.i];
    if (!f.feito || !m) return;
    const L = m.fim - m.ini;
    f.pecas.forEach(p => {
      p.style.top = Math.round(vh * 0.42 + (p._q - 0.5) * L * 0.5) + 'px';
      p.style[p._l < 0 ? 'left' : 'right'] = Math.round(p._w * (p._d - 1)) + 'px';
    });
  };
  const liso = x => {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  };
  return {
    /* tops: onde cada unidade começa, em px da página rolável; fim: altura total */
    mede(tops, fim, alto) {
      raiz || cria();
      vh = alto;
      const larg = fim;
      marcos = tops.map((t, i) => ({ ini: i ? t - vh * 0.5 : 0, fim: (i < tops.length - 1 ? tops[i + 1] : larg) - vh * 0.5 }));
      rolavel = larg - vh;
      F.forEach(f => {
        poe(f);
        liga(f);
      });
      adianta();
    },
    anda(y) {
      if (!marcos.length) return;
      const quieto = calm(),
        nat = nativo(),
        /* no modo nativo a folha liga um pouco antes: a rolagem pode estar à frente do JavaScript */
        folga = nat ? vh * 0.4 : 0;
      parou = performance.now();
      if (!rolando && !quieto) raiz.classList.add('rolando');
      clearTimeout(rolando);
      rolando = setTimeout(() => {
        rolando = 0;
        raiz.classList.remove('rolando');
      }, 180);
      F.forEach((f, i) => {
        /* valores de base, certos desde antes de a folha aparecer */
        f.e.style.opacity = opaca(i, y).toFixed(3);
        const v = opaca(i, y + folga) > 0.002 && !(i < F.length - 1 && opaca(i + 1, y - folga) > 0.998);
        if (v !== f.v) {
          f.v = v;
          f.e.style.visibility = v ? '' : 'hidden';
          f.e.classList.toggle('viva', v);
        }
        if (!v) return;
        faz(f);
        f.longe.style.transform = quieto ? '' : pLonge(f, y);
        f.meio.style.transform = quieto ? '' : pMeio(f, y);
        const a = marcos[i].ini - T() / 2,
          troca = nat && !!i && y > a - vh && y < a + T() + vh * 0.5;
        if (troca !== !!f.troca) {
          f.troca = troca;
          esmaece(f);
        }
      });
    },
    mostra(v) {
      if (!v && !raiz) return;
      raiz || cria();
      raiz.hidden = !v;
      v && adianta();
    },
    estado: () => {
      const t = e => {
        const m = e && getComputedStyle(e).transform;
        return m && m !== 'none' ? `translate3d(0,${new DOMMatrix(m).f.toFixed(1)}px,0)` : '';
      };
      return F.map(f => ({ v: !!f.v, o: +getComputedStyle(f.e).opacity, longe: t(f.longe), meio: t(f.meio), imagem: !!(f.longe && $('canvas', f.longe)) }));
    }
  };
})();
