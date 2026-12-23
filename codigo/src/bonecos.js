/* Os 12 personagens em 3D. Todos seguem a mesma base:
   - corpo: nó da massa central, que respira e gira. Os acessórios são filhos dele (o chapéu, do nó "topo") e por isso acompanham tudo.
   - anc: pontos de encaixe calculados da forma do corpo. massa.R(y) dá os raios na altura y; massa.Z(x, y), a frente do corpo.
     olhos {x, y, r, z}, orelha {y, z}, pescoco {y, R}, topo {massa, aro}, faixa 'nuca' quando a haste do fone não passa por cima.
   Altura útil de -1,45 a 1,35. Chão em -1,42. */
const BON = (() => {
  const { no, mat, torno, esfera, bloco, tubo, volta, pano, massa, F } = G3,
    { une, bola, elip, haste, placa } = F,
    MIL = {},
    /* cada forma é calculada uma vez e reaproveitada */
    uma = (k, f) => MIL[k] || (MIL[k] = f()),
    ESF = () => uma('esf', () => esfera(36)),
    esf = (m, t, s, o = {}) => no({ g: ESF(), m, t, s, ...o }),
    sen = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    TAU = PI * 2,
    lim = (v, a, b) => Math.max(a, Math.min(b, v)),
    mistura = (a, b, t) => a + (b - a) * t,
    suave = (a, b, v) => {
      const q = lim((v - a) / (b - a), 0, 1);
      return q * q * (3 - 2 * q);
    };
  const NAVY = '#0A1F4D';

  /* ---------- Formas de referência para os encaixes ---------- */
  const mElip = (c, r, n = 2) => ({
    c,
    r,
    n,
    topo: c[1] + r[1],
    base: c[1] - r[1],
    X: (z, y) => r[0] * Math.max(0, 1 - Math.abs((z - c[2]) / r[2]) ** n - Math.abs((y - c[1]) / r[1]) ** n) ** (1 / n),
    R: y => {
      const k = Math.max(0, 1 - Math.abs((y - c[1]) / r[1]) ** n) ** (1 / n);
      return [r[0] * k, r[2] * k];
    },
    Z: (x, y) => c[2] + r[2] * Math.max(0, 1 - Math.abs((x - c[0]) / r[0]) ** n - Math.abs((y - c[1]) / r[1]) ** n) ** (1 / n)
  });
  const mTorno = (perfil, suaviza = 40) => {
    const q = G3.curva(perfil, suaviza),
      R1 = y => {
        for (let i = 1; i < q.length; i++) if (y <= q[i][1]) return mistura(q[i - 1][0], q[i][0], lim((y - q[i - 1][1]) / (q[i][1] - q[i - 1][1] || 1), 0, 1));
        return 0;
      };
    return { n: 2, base: q[0][1], X: (z, y) => Math.sqrt(Math.max(0, R1(y) ** 2 - z * z)), c: [0, 0, 0], r: [Math.max(...q.map(p => p[0])), 1, Math.max(...q.map(p => p[0]))], topo: q[q.length - 1][1], R: y => [R1(y), R1(y)], Z: (x, y) => Math.sqrt(Math.max(0, R1(y) ** 2 - x * x)) };
  };
  /* giro que deita uma peça na superfície */
  const deita = (m, x, y) => {
    const e = 0.02;
    return [Math.atan((m.Z(x, y + e) - m.Z(x, y - e)) / (2 * e)), -Math.atan((m.Z(x + e, y) - m.Z(x - e, y)) / (2 * e)), 0];
  };

  /* chapa de contorno superelíptico, curvada por z(x, y) */
  const disco2 = (W, H, n, z, y0 = 0) => {
    const pt = v => Math.sign(v) * Math.abs(v) ** (2 / n);
    return pano((u, v) => { const a = -u * PI, r = Math.max(0.001, Math.min(1, v)), x = pt(cos(a)) * W * r, y = pt(sen(a)) * H * r; return [x, y0 + y, z(x, y)]; }, 72, 12, 0.02);
  };

  /* ---------- Rosto ---------- */
  const mBranco = mat('#FFFFFF', { r: 0.18, v: 1, s: 0.3 }),
    mPup = mat(NAVY, { r: 0.12, v: 1, s: 0 }),
    mBrilho = mat('#FFFFFF', { e: 0.9, r: 0.5, v: 0, semsom: 1 }),
    mBoca = mat('#4A0D2E', { r: 0.35, v: 0.6 }),
    mLingua = mat('#FF6F8E', { r: 0.3, v: 0.7, s: 0.8 });
  const sorriso = (m, y, w, k = 0.09, r = 0.03, mt = mPup, x0 = 0, dz = 0.004) =>
    no({ g: tubo(Array.from({ length: 13 }, (_, i) => { const x = (i / 6 - 1) * w, h = y - k * (1 - (x / w) ** 2); return [x + x0, h, m.Z(x + x0, h) + dz]; }), r, { n: 26, seg: 10 }), m: mt });
  /* olhos: "globo" (branco com pupila) ou "conta" (escuros e brilhantes) */
  const olhos = (m, { x, y, r, tipo = 'conta', cor, dz = 0, gira = 1 }) => {
    const ps = [],
      l = [-1, 1].map(L => {
        const g = deita(m, x * L, y),
          z = m.Z(x * L, y) + dz,
          giro = [g[0] * 0.8 * gira, g[1] * 0.8 * gira, 0];
        if (tipo === 'conta')
          return no({ t: [x * L, y, z], r: giro, s: r, base: 1 }, esf(cor ? mat(cor, { r: 0.12, v: 1, s: 0, e: 0.25 }) : mPup, [0, 0, 0], [0.86, 1, 0.5]), esf(mBrilho, [-0.24, 0.38, 0.4], 0.24), esf(mBrilho, [0.28, -0.34, 0.42], 0.12));
        const fenda = tipo === 'gato',
          pup = no({ t: [0, 0, 0.86] }, esf(mPup, [0, 0, 0], fenda ? [0.24, 0.66, 0.3] : [0.56, 0.6, 0.3]), esf(mBrilho, [-0.2, 0.24, 0.27], 0.16), !fenda && esf(mBrilho, [0.18, -0.2, 0.27], 0.08));
        ps.push(pup);
        return no({ t: [x * L, y, z - r * 0.22], r: giro, s: [r, r * 1.06, r * 0.62], base: r * 1.06 }, esf(cor ? mat(cor, { r: 0.18, v: 1, s: 0.4, e: 0.08 }) : mBranco, [0, 0, 0], 1), pup);
      });
    return { l, ps };
  };
  const bochecha = (m, x, y, r, c) => [-1, 1].map(L => { const g = deita(m, x * L, y); return esf(mat(c, { r: 0.6, v: 0.2, s: 0.9 }), [x * L, y, m.Z(x * L, y) - r * 0.12], [r, r * 0.78, r * 0.22], { r: g }); });
  const sombra = (r = 1.05) => no({ g: uma('chao', () => pano((u, v) => [u, 0, v * 2 - 1], 2, 2, 0)), m: mat('#000000', { luz: 2, a: 0.6, dois: 1 }), t: [0, -1.44, 0], s: [r * 1.25, 1, r * 0.95], solto: 1, chao: 1 });
  const membro = (pts, r, m) => no({ g: tubo(pts, r, { n: 18, seg: 16 }), m });
  const pisca = (t, f = 0) => {
    const c = 3.7,
      p = (t + f) % c,
      q = (t + f) % (c * 3) > c * 2 ? 0.34 : 9;
    const um = d => (d < 0 || d > 0.17 ? 1 : Math.abs(d / 0.085 - 1));
    return lim(Math.min(um(p - 1.6), um(p - 1.6 - q)), 0.06, 1);
  };

  /* o corpo sentado do gato e da raposa */
  const SENTADO = (() => {
    const m = mTorno([[0.62, -1.4], [0.8, -1.2], [0.72, -0.86], [0.5, -0.5], [0.3, -0.36]]);
    return { ...m, R: y => [m.R(y)[0], m.R(y)[0] * 0.82], Z: (x, y) => 0.82 * m.Z(x, y) - 0.04, dz: -0.04 };
  })();
  const DEF = [];
  const novo = (n, fundo, amb, t0, monta) => DEF.push({ n, fundo, amb, t0, monta });

  /* ---------- 0. Toke ---------- */
  novo('Toke', ['#2F7FE0', '#0A3A86'], '#3f7fd8', 0.5, ({ chapeu, humor = 'feliz' }) => {
    const m = mElip([0, 0, 0], [0.98, 0.9, 0.78], 3.5),
      teal = mat('#06D3BA', { d: '#02A392', p: 6, z: [-0.95, 0.55, 0, 0], r: 0.34, v: 0.75, s: 0.7 }),
      esc = mat('#0A9583', { r: 0.4, v: 0.55, s: 0.5 }),
      feliz = humor === 'feliz' || humor === 'aceno',
      o = olhos(m, { x: 0.33, y: 0.17, r: 0.29, tipo: 'globo', gira: 0.6 }),
      arco = [-1, 1].map(L => no({ g: tubo(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * PI, x = L * 0.33 - cos(a) * 0.17, y = 0.1 + sen(a) * 0.17; return [x, y, m.Z(x, y) + 0.012]; }), 0.048, { n: 22, seg: 12 }), m: mPup })),
      sob = [-1, 1].map(L => no({ t: [L * 0.34, humor === 'uau' ? 0.6 : 0.555, m.Z(0.34, 0.56) - 0.015], r: [-0.25, L * 0.12, L * (humor === 'pensa' ? -0.1 : -0.12)] }, no({ g: tubo([[-0.13, -0.02, 0], [0, 0.03, 0], [0.13, -0.02, 0]], 0.034, { n: 12, seg: 10 }), m: esc }))),
      D = uma('bocaD', () => { const p = []; for (let i = 0; i <= 16; i++) { const a = PI + (i / 16) * PI; p.push([cos(a) * 0.21, sen(a) * 0.23]); } return massa(placa(p, 0.05, 0.035), [-0.26, -0.28, -0.08], [0.26, 0.05, 0.08], 40); }),
      zb = m.Z(0, -0.25),
      boca = {
        feliz: sorriso(m, -0.2, 0.17, 0.1, 0.036),
        festa: no({ t: [0, -0.16, zb - 0.022] }, no({ g: D, m: mBoca }), esf(mLingua, [0, -0.17, 0.03], [0.11, 0.055, 0.03])),
        uau: no({ t: [0, -0.28, zb - 0.01] }, esf(mBoca, [0, 0, 0], [0.1, 0.13, 0.05])),
        pensa: sorriso(m, -0.26, 0.1, 0.03, 0.034, mPup, 0.07),
        serio: sorriso(m, -0.26, 0.13, 0.004, 0.034)
      },
      braco = L => {
        const n = no({ t: [L * 0.9, -0.16, 0.06] }, membro([[0, 0, 0], [L * 0.22, -0.08, 0.03], [L * 0.35, -0.31, 0.09]], 0.092, esc), no({ t: [L * 0.365, -0.38, 0.11] }, esf(teal, [0, 0, 0], [0.155, 0.165, 0.15]), esf(teal, [L * -0.09, 0.07, 0.08], [0.06, 0.08, 0.06], { r: [0, 0, L * 0.6] })));
        return n;
      },
      be = braco(-1),
      bd = braco(1),
      perna = L => no({ t: [L * 0.38, -0.86, 0] }, membro([[0, 0.05, 0], [0, -0.34, 0]], 0.125, esc), esf(esc, [L * 0.015, -0.46, 0.07], [0.2, 0.125, 0.26])),
      pes = [-1, 1].map(perna),
      ant = no({ t: [0, 0.86, 0], ve: !chapeu }, no({ g: torno([[0, -0.02], [0.13, -0.02], [0.13, 0.03], [0.075, 0.07], [0, 0.07]], { seg: 24 }), m: esc }), membro([[0, 0, 0], [0, 0.26, 0]], 0.04, esc), esf(mat('#FFC43D', { r: 0.2, v: 1, s: 0.7, e: 0.06 }), [0, 0.37, 0], 0.135)),
      corpo = no({}, no({ g: uma('tokeC', () => bloco([0.98, 0.9, 0.78], 3.5, 60)), m: teal }), o.l, arco, sob, Object.values(boca), bochecha(m, 0.66, -0.17, 0.125, '#FFC94F'), be, bd, ant);
    const fecha = humor === 'festa';
    o.l.forEach(e => (e.ve = !fecha));
    arco.forEach(e => (e.ve = fecha));
    sob.forEach(e => (e.ve = humor === 'uau' || humor === 'pensa'));
    for (const k in boca) boca[k].ve = k === (feliz ? 'feliz' : humor);
    return {
      raiz: no({}, sombra(1.05), pes, corpo),
      corpo,
      topo: corpo,
      anc: { massa: m, olhos: { x: 0.33, y: 0.17, r: 0.31, z: m.Z(0.33, 0.17) + 0.1 }, orelha: { y: 0.14, z: 0 }, pescoco: { y: -0.56 }, roupa: { y0: -0.38, y1: -0.86 } },
      anima(t, k) {
        const p = pisca(t);
        o.l.forEach(e => (e.s = [0.29, e.base * p, 0.18]));
        const ox = humor === 'pensa' ? 0.24 : 0.1 * sen(t * 0.7) * suave(0.2, 0.9, Math.abs(sen(t * 0.35))),
          oy = humor === 'pensa' ? 0.3 : 0.02;
        o.ps.forEach(q => (q.t = [ox, oy, 0.86 - (ox * ox + oy * oy) * 0.45]));
        const b = sen(t * 2.4);
        corpo.s = [1 + b * 0.012, 1 - b * 0.016, 1 + b * 0.012];
        corpo.t = [0, 0.02 - b * 0.014, 0];
        corpo.r = [humor === 'pensa' ? 0.03 : 0, 0.13 * sen(t * 0.8), (humor === 'pensa' ? -0.09 : 0) + 0.035 * sen(t * 1.2)];
        ant.r = [0.06 * sen(t * 2.4 + 0.8), 0, 0.16 * sen(t * 2.4 - 0.9) * k];
        const aceno = suave(0.15, 0.4, sen(t * 0.62 + 0.9)) * (humor === 'aceno' || humor === 'feliz' ? 1 : 0);
        be.r = [0, 0, 0.08 * sen(t * 2.4)];
        bd.r = [0, 0, -0.08 * sen(t * 2.4)];
        if (humor === 'festa') {
          be.r[2] = -1.75 + 0.22 * sen(t * 7);
          bd.r[2] = 1.75 - 0.22 * sen(t * 7 + 0.6);
          corpo.t[1] += 0.05 * Math.abs(sen(t * 3.5));
        } else if (humor === 'uau') {
          be.r[2] = -1.15 + 0.06 * sen(t * 3);
          bd.r[2] = 1.15 - 0.06 * sen(t * 3);
        } else if (humor === 'pensa') {
          bd.r = [0, 0, 1.95 + 0.07 * sen(t * 5) * suave(0, 0.5, sen(t * 0.9))];
        } else bd.r[2] = mistura(bd.r[2], 1.68 + 0.27 * sen(t * 8.5), aceno);
      }
    };
  });

  /* ---------- 1. Gota ---------- */
  novo('Gota', ['#0F4FA8', '#031C4B'], '#2f6fd0', 1.62, ({ chapeu }) => {
    const pf = chapeu ? [[0, -0.98], [0.44, -0.9], [0.8, -0.6], [0.93, -0.14], [0.84, 0.3], [0.58, 0.64], [0.3, 0.8], [0, 0.85]] : [[0, -0.98], [0.44, -0.9], [0.8, -0.6], [0.93, -0.14], [0.81, 0.32], [0.52, 0.7], [0.25, 1], [0.09, 1.24], [0, 1.31]],
      m = mTorno(pf),
      agua = mat('#7CC4FF', { d: '#1E6FD6', p: 5, z: [-0.9, 0.8, 0, 0], r: 0.08, v: 1, s: 1 }),
      o = olhos(m, { x: 0.31, y: -0.02, r: 0.125 }),
      gs = [0, 1, 2].map(() => no({ g: uma('gotinha', () => torno([[0, -1], [0.6, -0.8], [0.9, -0.2], [0.5, 0.6], [0.1, 1.4], [0, 1.5]], { seg: 20, suave: 18 })), m: agua, solto: 1 })),
      ondas = [0, 1].map(() => no({ g: uma('onda', () => volta(1, 1, 0.028, { n: 56, seg: 8 })), m: mat('#8FD0FF', { r: 0.2, v: 1, a: 0.55, semsom: 1 }), t: [0, -1.4, 0], solto: 1 })),
      maos = [-1, 1].map(L => no({ t: [L * 0.88, -0.3, 0.08] }, esf(agua, [L * 0.07, -0.05, 0], [0.19, 0.15, 0.15], { r: [0, 0, L * -0.5] }))),
      corpo = no({}, no({ g: uma('gota' + !!chapeu, () => torno(pf, { seg: 56, suave: 44 })), m: agua }), o.l, sorriso(m, -0.24, 0.12, 0.075, 0.028), bochecha(m, 0.55, -0.22, 0.1, '#BDE6FF'), esf(mBrilho, [-0.42, 0.34, 0.5], [0.05, 0.13, 0.03], { r: [-0.35, -0.6, -0.45] }), maos);
    return {
      raiz: no({}, sombra(0.9), corpo, gs, ondas),
      corpo,
      topo: corpo,
      anc: { massa: m, olhos: { x: 0.31, y: -0.02, r: 0.2, z: m.Z(0.31, -0.02) + 0.05 }, orelha: { y: 0, z: 0 }, pescoco: { y: -0.56 } },
      anima(t, k) {
        const p = pisca(t, 1);
        o.l.forEach(e => (e.s = [0.125, 0.125 * p, 0.125]));
        /* gelatina: estica quando sobe, achata quando pousa */
        const c = (t % 2.6) / 2.6,
          ar = c < 0.42 ? sen((c / 0.42) * PI) : 0,
          bate = c >= 0.42 ? Math.exp(-(c - 0.42) * 9) * cos((c - 0.42) * 46) : 0,
          y = 1 + (0.09 * ar - 0.13 * bate) * k + 0.012 * sen(t * 2.2);
        corpo.s = [1 / Math.sqrt(y), y, 1 / Math.sqrt(y)];
        corpo.t = [0, -0.4 + 0.3 * ar * k - (1 - y) * 0.98, 0];
        corpo.r = [0, 0.16 * sen(t * 0.9), 0.04 * sen(t * 1.7)];
        maos.forEach((e, i) => (e.r = [0, 0, (i ? 1 : -1) * (0.15 + 0.9 * ar * k)]));
        gs.forEach((g, i) => {
          const q = lim((c - 0.42) / 0.36, 0, 1),
            a = 0.7 + i * 2.1;
          g.ve = q > 0 && q < 1;
          g.t = [cos(a) * (0.75 + q * 0.6), -1.25 + sen(q * PI) * (0.5 + i * 0.12), sen(a) * (0.5 + q * 0.4)];
          g.s = 0.1 * (1 - q * 0.5);
        });
        ondas.forEach((w, i) => {
          const q = lim((c - 0.42 - i * 0.12) / 0.45, 0, 1);
          w.ve = q > 0 && q < 1;
          w.s = [0.5 + q * 0.85, 1, (0.5 + q * 0.85) * 0.8];
          w.al = 1 - q;
        });
      }
    };
  });

  /* ---------- 2. Nuvem ---------- */
  novo('Nuvem', ['#7DB8F5', '#2C6BC4'], '#7fb2ee', 1.2, () => {
    const sdf = (x, y, z) => {
        let d = elip(x, y, z, [0, -0.12, 0.02], [0.86, 0.6, 0.66]);
        for (const [a, b, c, r] of [[-0.82, -0.2, 0, 0.4], [0.84, -0.18, 0, 0.38], [-0.5, 0.3, -0.06, 0.46], [0.52, 0.28, -0.08, 0.44], [0, 0.46, -0.02, 0.5], [-0.42, -0.42, 0.1, 0.34], [0.4, -0.43, 0.1, 0.35], [0, -0.45, 0.06, 0.36]]) d = une(d, bola(x, y, z, [a, b, c], r), 0.13);
        return d;
      },
      g = uma('nuvem', () => massa(sdf, [-1.32, -0.9, -0.78], [1.32, 1.06, 0.8], 64)),
      /* de fora para dentro, até encostar na nuvem */
      contorno = (a, y) => {
        let r = 1.5;
        for (let i = 0; i < 14; i++) r -= sdf(sen(a) * r, y, cos(a) * r) * 0.9;
        return Math.max(0.05, r);
      },
      m = mElip([0, 0.02, 0], [1.06, 0.93, 0.72], 2.2),
      fofo = mat('#FFFFFF', { d: '#BCD5F7', p: 6, z: [-0.85, 0.1, 0, 0], r: 0.75, v: 0, s: 1, f: 0.55 }),
      f = { ...m, Z: (x, y) => 0.02 + 0.66 * Math.sqrt(Math.max(0, 1 - (x / 0.86) ** 2 - ((y + 0.12) / 0.6) ** 2)) },
      o = olhos(f, { x: 0.29, y: -0.02, r: 0.12, dz: 0.015 }),
      pingos = [0, 1, 2, 3].map(() => no({ g: uma('gotinha', () => torno([[0, -1], [0.6, -0.8], [0.9, -0.2], [0.5, 0.6], [0.1, 1.4], [0, 1.5]], { seg: 20, suave: 18 })), m: mat('#4FA8FF', { r: 0.1, v: 1, s: 1 }), solto: 1 })),
      corpo = no({}, no({ g, m: fofo }), o.l, sorriso(f, -0.2, 0.11, 0.065, 0.027, mPup, 0, 0.012), bochecha(f, 0.5, -0.2, 0.1, '#FFB3C7'));
    return {
      raiz: no({}, sombra(0.8), pingos, corpo),
      corpo,
      topo: corpo,
      anc: { massa: m, olhos: { x: 0.29, y: -0.02, r: 0.19, z: f.Z(0.29, -0.02) + 0.06 }, orelha: { y: -0.02, z: 0, x: 1.13 }, pescoco: { y: -0.6, R: [0.72, 0.5] }, topo: { massa: mElip([0, 0.3, -0.02], [0.78, 0.66, 0.6]) }, costas: { z: -0.6 }, roupa: { contorno, massa: { n: 2, R: y => [contorno(PI / 2, y), contorno(0, y)], Z: (x, y) => { const r = contorno(0, y); return contorno(Math.atan2(x, r), y) * cos(Math.atan2(x, r)); } }, y0: -0.4, y1: -0.8 } },
      anima(t) {
        const p = pisca(t, 2);
        o.l.forEach(e => (e.s = [0.12, 0.12 * p, 0.12]));
        const b = sen(t * 1.5);
        corpo.t = [0.05 * sen(t * 0.7), 0.12 + 0.07 * b, 0];
        corpo.s = [1 + 0.022 * sen(t * 1.5 + 1), 1 - 0.022 * sen(t * 1.5 + 1), 1 + 0.02 * b];
        corpo.r = [0, 0.14 * sen(t * 0.6), 0.04 * sen(t * 0.9)];
        pingos.forEach((g, i) => {
          const q = (t * 0.75 + i * 0.27) % 1;
          g.t = [[-0.55, 0.18, 0.6, -0.16][i], -0.62 - q * q * 0.78, [0.1, 0.22, 0, -0.1][i]];
          g.s = 0.085 * suave(0, 0.14, q) * (1 - suave(0.88, 1, q));
        });
      }
    };
  });

  /* ---------- 3. Planeta ---------- */
  novo('Planeta', ['#1C3F97', '#020C2E'], '#3558b8', 0.6, () => {
    const m = mElip([0, 0, 0], [0.9, 0.9, 0.9]),
      o = olhos(m, { x: 0.3, y: 0.16, r: 0.125 }),
      anel = no({ r: [0.3, 0, -0.2] }, no({ g: uma('anel', () => torno([[1.13, 0], [1.16, -0.028], [1.42, -0.018], [1.45, 0], [1.42, 0.018], [1.16, 0.028], [1.13, 0]], { seg: 96 })), m: mat('#3DF3D5', { d: '#0FA7C9', p: 8, z: [0, 6, 0.42, 0], r: 0.25, v: 1, s: 0.4 }) })),
      lua = no({}, esf(mat('#E6ECFA', { d: '#A9B8DA', p: 2, r: 0.7, v: 0, s: 0.2 }), [0, 0, 0], 0.15)),
      globo = no({ g: ESF(), m: mat('#FFC43D', { d: '#EE8A1D', p: 2, r: 0.42, v: 0.5, s: 0.7 }), s: 0.9 }),
      corpo = no({}, globo, o.l, sorriso(m, 0.0, 0.12, 0.075, 0.028), bochecha(m, 0.55, -0.02, 0.1, '#FF8E5A'));
    const orb = no({ r: [0.3, 0, -0.2] }, lua);
    return {
      raiz: no({}, corpo, anel, orb),
      corpo,
      topo: corpo,
      anc: { massa: m, olhos: { x: 0.3, y: 0.16, r: 0.2, z: m.Z(0.3, 0.16) + 0.05 }, orelha: { y: 0.24, z: 0.02 }, pescoco: { y: -0.27 }, roupa: { y0: -0.16, y1: -0.84 } },
      anima(t) {
        const p = pisca(t, 0.6);
        o.l.forEach(e => (e.s = [0.125, 0.125 * p, 0.125]));
        corpo.t = anel.t = orb.t = [0, 0.06 * sen(t * 1.3), 0];
        corpo.r = [0, 0.24 * sen(t * 0.6), -0.05 + 0.04 * sen(t * 0.9)];
        anel.r = [0.3 + 0.05 * sen(t * 0.9), 0, -0.2 + 0.05 * sen(t * 0.7)];
        orb.r = [...anel.r];
        const a = t * 0.95 + 0.6;
        lua.t = [sen(a) * 1.3, 0.12, cos(a) * 1.3];
        lua.r = [0, -a, 0];
      }
    };
  });

  /* ---------- 4. Cacto ---------- */
  novo('Cacto', ['#FFD873', '#F09A2E'], '#ffcf7a', 0.9, ({ chapeu }) => {
    const pf = [[0.56, -0.95], [0.66, -0.55], [0.71, -0.1], [0.69, 0.35], [0.54, 0.72], [0.28, 0.93], [0, 0.99]],
      m = mTorno(pf),
      verde = mat('#1FB57F', { d: '#0B7A5C', p: 10, z: [13, 6, 1, 0], r: 0.5, v: 0.35, s: 0.6 }),
      vbraco = mat('#1FB57F', { d: '#0B7A5C', p: 10, z: [8, 5, 0.8, 0], r: 0.5, v: 0.35, s: 0.6 }),
      vaso = mat('#C8246E', { r: 0.36, v: 0.6, s: 0.4 }),
      o = olhos(m, { x: 0.26, y: 0.2, r: 0.12, dz: 0.012 }),
      be = no({ t: [-0.6, -0.14, 0] }, no({ g: uma('cBe', () => tubo([[0, 0, 0], [-0.3, -0.02, 0], [-0.42, 0.12, 0], [-0.43, 0.4, 0]], 0.155, { n: 22, seg: 24 })), m: vbraco })),
      bd = no({ t: [0.6, -0.02, 0] }, no({ g: uma('cBd', () => tubo([[0, 0, 0], [0.28, -0.02, 0], [0.39, 0.12, 0], [0.4, 0.34, 0]], 0.14, { n: 22, seg: 24 })), m: vbraco })),
      petala = mat('#FF7FB0', { d: '#E53C85', p: 6, z: [-0.6, 0.6, 0, 0], r: 0.45, v: 0.3, s: 1 }),
      flor = (n, R) => no({}, Array.from({ length: n }, (_, i) => no({ r: [0, (i / n) * TAU, 0] }, esf(petala, [0, 0.02, R * 0.72], [R * 0.36, R * 0.16, R * 0.56], { r: [-0.55, 0, 0] }))), esf(mat('#FFD34F', { r: 0.6, v: 0.2, s: 0.7 }), [0, R * 0.12, 0], [R * 0.36, R * 0.26, R * 0.36])),
      f1 = no({ t: [0, 0.97, 0.04], r: [0.3, 0, 0], ve: !chapeu }, flor(7, 0.34)),
      f2 = no({ t: [0.4, 0.5, 0.0], r: [0.35, 0, -0.2] }, flor(6, 0.17)),
      corpo = no({ t: [0, -0.7, 0] }, no({ t: [0, 0.7, 0] }));
    bd.f.push(f2);
    const dentro = corpo.f[0];
    dentro.f.push(no({ g: uma('cC', () => torno(pf, { seg: 104, suave: 34 })), m: verde }), ...o.l, sorriso(m, 0.0, 0.1, 0.065, 0.027, mPup, 0, 0.014), ...bochecha(m, 0.46, -0.0, 0.085, '#FF9DBD'), be, bd, f1);
    const pote = no({}, no({ g: uma('pote', () => torno([[0, -1.42], [0.5, -1.42], [0.54, -1.38], [0.68, -0.86], [0.69, -0.82]], { seg: 48 })), m: vaso }), no({ g: uma('poteB', () => torno([[0.62, -0.86], [0.78, -0.86], [0.8, -0.83], [0.8, -0.68], [0.77, -0.65], [0.66, -0.65], [0.62, -0.7]], { seg: 48 })), m: vaso }), no({ g: uma('terra', () => torno([[0.68, -0.74], [0.4, -0.71], [0, -0.7]], { seg: 32 })), m: mat('#6B3B22', { r: 0.95, v: 0 }) }));
    return {
      raiz: no({}, sombra(0.9), pote, corpo),
      corpo: dentro,
      topo: dentro,
      anc: { massa: m, olhos: { x: 0.26, y: 0.2, r: 0.185, z: m.Z(0.26, 0.2) + 0.05 }, orelha: { y: 0.3, z: 0 }, pescoco: { y: -0.36 }, roupa: { y0: -0.24, y1: -0.7 } },
      anima(t, k) {
        const p = pisca(t, 1.4);
        o.l.forEach(e => (e.s = [0.12, 0.12 * p, 0.12]));
        /* dança: o corpo balança a partir do vaso e os braços vão ao contrário */
        const b = sen(t * 2.6);
        corpo.r = [0, 0.12 * sen(t * 1.3), 0.075 * b * k];
        corpo.s = [1 + 0.012 * sen(t * 5.2), 1 - 0.016 * sen(t * 5.2), 1 + 0.012 * sen(t * 5.2)];
        be.r = [0, 0, -0.1 + 0.26 * sen(t * 2.6 - 0.8) * k];
        bd.r = [0, 0, 0.1 + 0.26 * sen(t * 2.6 - 0.8) * k];
        const f = 0.94 + 0.07 * sen(t * 1.9);
        f1.s = [f, 1, f];
        f1.r = [0.3, t * 0.25, -0.1 * b];
      }
    };
  });

  /* ---------- Cauda que balança: cresce para -y e é girada para o lugar ---------- */
  const cauda = (r, L, m, n = 30) => no({ g: tubo(Array.from({ length: n + 1 }, (_, i) => [0, -(i / n) * L, 0]), r, { n: n, seg: 20, suave: false }), m, o: [1, 0.2, 2.2, 0, 0.5] });

  /* ---------- 5. Gato ---------- */
  novo('Gato', ['#16B8A2', '#056358'], '#2fc0ae', 0.8, () => {
    const g = uma('gato', () =>
        massa(
          (x, y, z) => {
            const a = Math.abs(x);
            let d = elip(x, y, z, [0, -0.02, 0], [0.94, 0.8, 0.74]);
            d = une(d, elip(a, y, z, [0.52, -0.22, 0.12], [0.42, 0.36, 0.48]), 0.2);
            /* orelha achatada, com um vão raso na frente */
            const e = Math.max(haste(a, y, z * 1.5, [0.52, 0.42, -0.06], [0.7, 1.02, -0.09], 0.29, 0.05), -bola(a, y, z, [0.64, 0.74, 0.34], 0.27));
            return une(d, e, 0.12);
          },
          [-1.08, -0.94, -0.86],
          [1.08, 1.2, 0.86],
          68
        )
      ),
      m = mElip([0, -0.03, 0], [0.97, 0.82, 0.76], 2.2),
      pelo = mat('#2F57B4', { d: '#1B357C', p: 6, z: [-0.8, 0.5, 0, 0], r: 0.55, v: 0.25, s: 0.5, f: 0.5 }),
      claro = mat('#DCE8FF', { r: 0.6, v: 0.1, s: 0.8, f: 0.3 }),
      rosa = mat('#FF8FB2', { r: 0.4, v: 0.5, s: 1 }),
      o = olhos(m, { x: 0.36, y: 0.1, r: 0.19, tipo: 'gato', cor: '#FFC93F', dz: 0.03 }),
      zf = m.Z(0, -0.2),
      foc = no({}, [-1, 1].map(L => esf(claro, [L * 0.12, -0.25, zf + 0.0], [0.16, 0.125, 0.12])), esf(rosa, [0, -0.14, zf + 0.1], [0.075, 0.05, 0.05]), [-1, 1].map(L => [0.03, -0.05].map((q, i) => no({ g: tubo([[L * 0.26, -0.24 + q * 0.6, zf + 0.05], [L * 0.55, -0.2 + q * 1.8, zf + 0.13], [L * 0.88, -0.2 + q * 3.2, zf + 0.02]], u => 0.012 * (1 - u * 0.6), { n: 12, seg: 6 }), m: claro })))),
      orelhas = [-1, 1].map(L => esf(rosa, [L * 0.63, 0.73, 0.06], [0.1, 0.2, 0.03], { r: [-0.18, L * 0.2, L * -0.3] })),
      rabo = cauda(u => 0.13 - 0.03 * u, 1.45, pelo),
      patas = [-1, 1].map(L => no({ t: [L * 0.36, -0.78, 0.4] }, esf(pelo, [0, 0, 0], [0.23, 0.2, 0.27]), esf(claro, [0, -0.02, 0.12], [0.17, 0.13, 0.18]))),
      corpo = no({}, no({ g, m: pelo }), o.l, foc, orelhas);
    rabo.t = [0.6, -1.16, -0.36];
    return {
      raiz: no({}, no({ g: uma('assento', () => torno([[0, -1.42], [0.62, -1.4], [0.8, -1.2], [0.72, -0.86], [0.5, -0.5], [0, -0.3]], { seg: 48, suave: 30 })), m: pelo, s: [1, 1, 0.82], t: [0, 0, -0.04] }), esf(claro, [0, -0.9, 0.42], [0.3, 0.3, 0.16], { r: [-0.35, 0, 0] }), sombra(1.05), rabo, no({ t: [0, -0.46, 0.14] }, patas), corpo),
      corpo,
      topo: corpo,
      anc: { escuro: 1, massa: m, olhos: { x: 0.36, y: 0.1, r: 0.23, z: m.Z(0.36, 0.1) + 0.09 }, orelha: { y: 0, z: 0.05 }, pescoco: { y: -0.62 }, topo: { aro: 0.86 }, faixaZ: 0.2, roupa: { massa: SENTADO, y0: -0.62, y1: -1.3 }, costas: { z: -0.7 } },
      anima(t, k) {
        const p = pisca(t, 2.6);
        o.l.forEach(e => (e.s = [0.19, e.base * p, 0.118]));
        const ox = 0.16 * sen(t * 0.8);
        o.ps.forEach(q => (q.t = [ox, 0, 0.86]));
        const b = sen(t * 1.8);
        corpo.t = [0, 0.1 + 0.018 * b, 0.04];
        corpo.s = [1 + 0.01 * b, 1 - 0.012 * b, 1 + 0.01 * b];
        corpo.r = [0.02 * sen(t * 0.9), 0.2 * sen(t * 0.8), 0.06 * sen(t * 0.55)];
        rabo.r = [-0.45, 0, 2.62 + 0.11 * sen(t * 1.6)];
        rabo.o = [1, 0.17 * (0.4 + 0.6 * k), 2.3, t * 2.4, 0.4];
        patas[1].t = [0.36, -0.78 + 0.1 * Math.max(0, sen(t * 0.9)) ** 6, 0.4];
      }
    };
  });

  /* ---------- 6. Polvo ---------- */
  novo('Polvo', ['#57AEF7', '#0B4DA6'], '#4d9cf0', 0.4, () => {
    const m = mElip([0, 0.22, 0], [0.88, 0.86, 0.8], 2.1),
      pele = mat('#E0347F', { d: '#A9145C', p: 6, z: [-0.5, 0.8, 0, 0], r: 0.26, v: 0.9, s: 0.9 }),
      o = olhos(m, { x: 0.31, y: 0.12, r: 0.145 }),
      T = Array.from({ length: 8 }, (_, i) => {
        const a = ((i + 0.5) / 8) * TAU;
        return no({ a, t: [sen(a) * 0.5, -0.34, cos(a) * 0.44], r: [0, a, 0] }, no({ r: [-0.5, 0, 0], g: uma('tent', () => tubo(Array.from({ length: 25 }, (_, k) => { const u = k / 24; return [0, -u * 1.02, u * u * 0.28]; }), u => 0.2 * (1 - u) ** 0.8 + 0.055, { n: 30, seg: 20, suave: false })), m: mat('#D92C78', { d: '#FFB3D0', p: 12, z: [0.75, 7, 3.2, 0], r: 0.28, v: 0.85, s: 0.9 }), o: [1, 0.2, 4, 0, 1] }));
      }),
      pintas = [[-0.5, 0.62, 0.1], [-0.62, 0.42, 0.07], [0.52, 0.66, 0.08], [0.32, 0.84, 0.06]].map(([x, y, r]) => esf(mat('#FF86B5', { r: 0.3, v: 0.8, s: 1 }), [x, y, m.Z(x, y) - r * 0.12], [r, r, r * 0.25], { r: deita(m, x, y) })),
      bolhas = [0, 1, 2, 3].map(() => esf(mat('#CDEBFF', { r: 0.05, v: 1, a: 0.16, semsom: 1 }), [0, 0, 0], 0.1, { solto: 1 })),
      corpo = no({}, no({ g: uma('polvoC', () => bloco([0.88, 0.86, 0.8], 2.1, 48)), m: pele, t: [0, 0.22, 0] }), o.l, sorriso(m, -0.07, 0.11, 0.07, 0.028), bochecha(m, 0.56, -0.06, 0.1, '#FF9CC2'), pintas, T);
    return {
      raiz: no({}, sombra(0.85), corpo, bolhas),
      corpo,
      topo: corpo,
      anc: { massa: m, olhos: { x: 0.31, y: 0.12, r: 0.21, z: m.Z(0.31, 0.12) + 0.06 }, orelha: { y: 0.14, z: 0 }, pescoco: { y: -0.36 }, roupa: { y0: -0.17, y1: -0.52 } },
      anima(t, k) {
        const p = pisca(t, 3);
        o.l.forEach(e => (e.s = [0.145, 0.145 * p, 0.145]));
        /* nado: os tentáculos fecham, o corpo sobe, e a onda desce até as pontas */
        const f = t * 2.5,
          imp = sen(f);
        corpo.t = [0.03 * sen(t * 0.8), 0.1 + 0.1 * sen(f - 1.1) * k, 0];
        corpo.s = [1 - 0.028 * sen(f - 0.5), 1 + 0.036 * sen(f - 0.5), 1 - 0.028 * sen(f - 0.5)];
        corpo.r = [0.03 * sen(f), 0.18 * sen(t * 0.7), 0.05 * sen(t * 1.1)];
        T.forEach((n, i) => {
          const g = n.f[0];
          g.r = [-0.62 - 0.27 * imp * k + 0.06 * sen(f * 0.5 + i), 0, 0.1 * sen(f * 0.5 + i * 1.7)];
          g.o = [1, 0.26, 4.6, f * 1.25 + i * 0.75, 0.9];
        });
        bolhas.forEach((b, i) => {
          const q = (t * 0.28 + i * 0.25) % 1;
          b.t = [[-1.05, 1.1, -0.85, 0.95][i] + 0.07 * sen(t * 2.4 + i * 2), -1.1 + q * 2.2, [0.3, -0.1, -0.4, 0.4][i]];
          b.s = [0.09, 0.07, 0.055, 0.08][i] * suave(0, 0.12, q) * (1 - suave(0.92, 1, q));
        });
      }
    };
  });

  /* ---------- 7. Robô ---------- */
  novo('Robô', ['#33549E', '#0A1A44'], '#4468b8', 1.3, ({ chapeu, fone }) => {
    const m = mElip([0, 0.24, 0], [0.94, 0.72, 0.7], 4.4),
      lata = mat('#D5E3F8', { d: '#9DB7E3', p: 6, z: [-0.7, 0.5, 0, 0], r: 0.26, v: 0.9, s: 0.1, m: 0.12 }),
      azul = mat('#3C7BD6', { r: 0.3, v: 0.8, m: 0.1, s: 0.2 }),
      aco = mat('#A9BEE2', { r: 0.28, m: 0.75, v: 0.3, s: 0 }),
      led = mat('#3DF3D5', { e: 1.1, r: 0.5, v: 0, s: 0, semsom: 1 }),
      zt = 0.732,
      tela = no({ t: [0, 0.23, 0] }, no({ g: uma('rAro', () => tubo(Array.from({ length: 81 }, (_, i) => { const a = (i / 80) * TAU, c = cos(a), q = sen(a), k = (Math.abs(c) ** 4.4 + Math.abs(q) ** 4.4) ** (-1 / 4.4); return [c * k * 0.72, q * k * 0.47, 0.665]; }), 0.062, { suave: false, anel: true, seg: 14 })), m: azul }), no({ g: uma('rTela', () => disco2(0.71, 0.46, 4.4, (x, y) => 0.728 - 0.05 * ((x / 0.71) ** 4 + (y / 0.46) ** 4) * 0.6)), m: mat('#061334', { r: 0.1, v: 1, s: 0 }) })),
      ol = [-1, 1].map(L => no({ t: [L * 0.27, 0.3, zt + 0.032] }, esf(led, [0, 0, 0], [0.095, 0.135, 0.022]))),
      sor = no({ g: tubo([[-0.13, 0.05, zt + 0.032], [-0.07, 0.005, zt + 0.036], [0, -0.012, zt + 0.037], [0.07, 0.005, zt + 0.036], [0.13, 0.05, zt + 0.032]], 0.022, { n: 18, seg: 8 }), m: led }),
      orel = [-1, 1].map(L => no({ t: [L * 0.94, 0.22, 0], r: [0, 0, L * -PI / 2], ve: !fone }, no({ g: uma('rOre', () => torno([[0, -0.03], [0.22, -0.03], [0.22, 0.06], [0.18, 0.1], [0.1, 0.1], [0.09, 0.15], [0, 0.16]], { seg: 32 })), m: azul }))),
      bola_ = esf(mat('#FFC43D', { r: 0.2, v: 1, e: 0.4, s: 0.6 }), [0, 0.35, 0], 0.115),
      ant = no({ t: [0, 0.93, 0], ve: !chapeu }, membro([[0, 0, 0], [0, 0.26, 0]], 0.035, aco), no({ g: uma('rBase', () => torno([[0, 0], [0.13, 0], [0.12, 0.05], [0, 0.06]], { seg: 24 })), m: azul }), bola_),
      cabeca = no({}, no({ g: uma('rCab', () => bloco([0.94, 0.72, 0.7], 4.4, 60)), m: lata, t: [0, 0.24, 0] }), tela, ol, sor, orel, ant),
      braco = L => no({ t: [L * 0.52, -0.72, 0.02] }, esf(aco, [0, 0, 0], 0.13), membro([[0, 0, 0], [L * 0.2, -0.08, 0.02], [L * 0.27, -0.24, 0.08]], 0.068, aco), no({ t: [L * 0.28, -0.32, 0.1] }, esf(azul, [0, 0, 0], 0.13))),
      be = braco(-1),
      bd = braco(1),
      jato = no({ g: uma('rJato', () => torno([[0, -0.42], [0.09, -0.3], [0.2, 0], [0, 0.02]], { seg: 28, suave: 14 })), m: mat('#8FFFF0', { d: '#1289FF', luz: 1, e: 1.2, a: 0.95, z: [-0.42, 0, 1.3, 0] }), t: [0, -1.1, 0], o: [3, 0.25, 9, 0, 0] }),
      tronco = no({}, no({ g: uma('rTro', () => bloco([0.5, 0.33, 0.42], 3.6, 40)), m: lata, t: [0, -0.82, 0] }), no({ g: uma('rPesc', () => torno([[0.24, -0.62], [0.24, -0.4]], { seg: 24 })), m: aco }), esf(led, [0, -0.8, 0.41], [0.075, 0.075, 0.03]), no({ g: uma('rCone', () => torno([[0.1, -1.18], [0.2, -1.16], [0.3, -1.08], [0, -1.04]], { seg: 28 })), m: azul }), be, bd, jato);
    return {
      raiz: no({}, sombra(0.75), no({ f: [tronco, cabeca] })),
      corpo: cabeca,
      topo: cabeca,
      tronco,
      anc: { massa: m, olhos: { x: 0.29, y: 0.29, r: 0.235, z: zt + 0.07 }, orelha: { y: 0.22, z: 0 }, escuro: 1, pescoco: { y: -0.54, R: [0.5, 0.42], no: 'tronco' }, costas: { y: -0.75, z: -0.42, w: 0.5, no: 'tronco' }, roupa: { massa: mElip([0, -0.82, 0], [0.5, 0.33, 0.42], 3.6), y0: -0.6, y1: -1.08, no: 'tronco' } },
      anima(t, k) {
        const p = pisca(t, 0.9);
        ol.forEach(e => (e.s = [1, p, 1]));
        const y = 0.06 * sen(t * 1.9);
        /* a cabeça para em posições, como um motor de passo */
        const passo = v => { const n = Math.floor(v), f = v - n, A = [0, 0.3, -0.12, -0.32, 0.1, 0.22]; return mistura(A[n % 6], A[(n + 1) % 6], suave(0.62, 0.9, f)); },
          g = passo(t * 0.55) * k;
        cabeca.t = [0, y + 0.012 * sen(t * 3.8), 0];
        cabeca.r = [0, g, 0.05 * sen(t * 0.9)];
        const d = lim(g * 0.12, -0.05, 0.05);
        ol.forEach((e, i) => (e.t = [(i ? 0.27 : -0.27) + d, 0.3, zt + 0.032]));
        tronco.t = [0, y, 0];
        tronco.r = [0, g * 0.25, 0.03 * sen(t * 1.9 + 1)];
        be.r = [0.12 * sen(t * 1.9), 0, -0.15 + 0.1 * sen(t * 1.9 + 1)];
        bd.r = [-0.12 * sen(t * 1.9), 0, 0.15 - 0.1 * sen(t * 1.9 + 1)];
        ant.r = [0, 0, 0.1 * sen(t * 3.8)];
        bola_.br = 0.6 + 1.6 * Math.max(0, sen(t * 3.4)) ** 4;
        jato.o = [3, 0.25, 9, t * 9, 0];
        jato.s = [1, 0.9 + 0.2 * sen(t * 17), 1];
      }
    };
  });

  /* ---------- 8. Cogumelo ---------- */
  novo('Cogumelo', ['#C9F5EA', '#5FC4B0'], '#a5e8da', 0.5, () => {
    const pf = [[0, -1.42], [0.5, -1.41], [0.68, -1.28], [0.7, -1.0], [0.6, -0.55], [0.53, -0.1], [0.52, 0.2]],
      m = mTorno(pf),
      creme = mat('#FFEFD0', { d: '#EBC98F', p: 6, z: [-1.4, -0.5, 0, 0], r: 0.55, v: 0.25, s: 0.9 }),
      cap = no({ g: uma('chapel', () => torno([[0.42, 0.04], [0.98, -0.1], [1.13, -0.05], [1.14, 0.07], [1.03, 0.4], [0.76, 0.72], [0.4, 0.91], [0, 0.97]], { seg: 72, suave: 44 })), m: mat('#0BCDB4', { d: '#FFFFFF', p: 3, r: 0.3, v: 0.85, s: 0.7 }) }),
      baixo = no({ g: uma('lamela', () => torno([[1.02, -0.095], [0.7, -0.03], [0.4, 0.02]], { seg: 72 })), m: mat('#FFE3B8', { p: 7, z: [30, 0, 0, 0], d: '#E8BE85', r: 0.7, v: 0, s: 0.8, dois: 1 }) }),
      topo = no({ t: [0, 0.05, 0] }, cap, baixo),
      o = olhos(m, { x: 0.23, y: -0.46, r: 0.115 }),
      esporos = Array.from({ length: 7 }, () => esf(mat('#FFF6C9', { e: 0.9, r: 0.6, v: 0, semsom: 1 }), [0, 0, 0], 0.03, { solto: 1 })),
      maos = [-1, 1].map(L => no({ t: [L * 0.6, -0.8, 0.08] }, esf(creme, [L * 0.08, -0.03, 0], [0.18, 0.115, 0.12]))),
      corpo = no({}, no({ g: uma('talo', () => torno(pf, { seg: 48, suave: 34 })), m: creme }), o.l, sorriso(m, -0.63, 0.09, 0.06, 0.025), bochecha(m, 0.41, -0.62, 0.085, '#FFAA9C'), maos, topo);
    return {
      raiz: no({}, sombra(0.95), corpo, esporos),
      corpo,
      topo,
      anc: { massa: m, olhos: { x: 0.23, y: -0.46, r: 0.175, z: m.Z(0.23, -0.46) + 0.05 }, orelha: { y: -0.44, z: 0 }, pescoco: { y: -0.94 }, roupa: { y0: -0.84, y1: -1.36 }, topo: { massa: mElip([0, 0.0, 0], [1.1, 0.97, 1.1]), aro: 0.7 }, faixa: 'nuca', costas: { y: -0.75 } },
      anima(t, k) {
        const p = pisca(t, 1.9);
        o.l.forEach(e => (e.s = [0.115, 0.115 * p, 0.115]));
        const b = sen(t * 2.2),
          c = sen(t * 2.2 - 0.7);
        corpo.s = [1 + 0.018 * b, 1 - 0.022 * b, 1 + 0.018 * b];
        corpo.t = [0, -0.031 * b, 0];
        corpo.r = [0, 0.15 * sen(t * 0.7), 0.03 * sen(t * 1.1)];
        topo.t = [0, 0.05 + 0.03 * c * k, 0];
        topo.s = [1 + 0.025 * c, 1 - 0.035 * c, 1 + 0.025 * c];
        topo.r = [0.03 * sen(t * 1.1 + 1), 0, 0.045 * sen(t * 1.1 - 0.6) * k];
        maos.forEach((e, i) => (e.r = [0, 0, (i ? 1 : -1) * (0.35 + 0.3 * c)]));
        esporos.forEach((e, i) => {
          const q = (t * 0.16 + i / 7) % 1,
            a = i * 2.4 + t * 0.3;
          e.t = [cos(a) * (1.05 + 0.18 * q), -0.2 + q * 1.5, sen(a) * 0.8];
          e.s = 0.034 * sen(q * PI);
        });
      }
    };
  });

  /* ---------- 9. Raposa ---------- */
  novo('Raposa', ['#2C5AB5', '#04143F'], '#3c66bd', 0.8, () => {
    const g = uma('raposa', () =>
        massa(
          (x, y, z) => {
            const a = Math.abs(x);
            let d = elip(x, y, z, [0, 0, 0], [0.9, 0.78, 0.72]);
            d = une(d, haste(a, y, z, [0.5, -0.16, 0.1], [0.98, -0.3, 0.0], 0.36, 0.09), 0.2);
            d = une(d, haste(x, y, z, [0, -0.2, 0.5], [0, -0.26, 0.98], 0.27, 0.12), 0.18);
            const e = Math.max(haste(a, y, z * 1.55, [0.5, 0.42, -0.05], [0.7, 1.16, -0.1], 0.3, 0.04), -bola(a, y, z, [0.62, 0.8, 0.36], 0.29));
            return une(d, e, 0.1);
          },
          [-1.14, -0.92, -0.82],
          [1.14, 1.3, 1.16],
          74
        )
      ),
      m = mElip([0, 0, 0], [0.93, 0.8, 0.75], 2.1),
      pelo = mat('#FF7A26', { d: '#FFF7EC', p: 4, z: [0.94, 0, 0, 0], r: 0.55, v: 0.25, s: 0.7, f: 0.5 }),
      lar = mat('#FF7A26', { r: 0.55, v: 0.25, s: 0.7, f: 0.5 }),
      branco = mat('#FFF7EC', { r: 0.6, v: 0.1, s: 0.8, f: 0.4 }),
      meia = mat('#3A2230', { r: 0.5, v: 0.3, f: 0.2 }),
      o = olhos(m, { x: 0.37, y: 0.1, r: 0.125, dz: 0.02 }),
      nariz = esf(mPup, [0, -0.17, 1.075], [0.1, 0.075, 0.07]),
      bocaR = no({ g: tubo([[-0.14, -0.36, 0.86], [-0.07, -0.41, 0.97], [0, -0.36, 1.05], [0.07, -0.41, 0.97], [0.14, -0.36, 0.86]], 0.02, { n: 20, seg: 8 }), m: mPup }),
      orelhas = [-1, 1].map(L => esf(mat('#FFD9BD', { r: 0.6, v: 0.1, s: 1, f: 0.3 }), [L * 0.605, 0.75, 0.05], [0.1, 0.22, 0.03], { r: [-0.16, L * 0.2, L * -0.27] })),
      rabo = cauda(u => 0.1 + 0.27 * sen(Math.min(1, u * 1.02) * PI) ** 0.75 * (0.55 + 0.6 * u), 1.4, mat('#FFF7EC', { d: '#FF7A26', p: 1, z: [0.5, 0.0, 0.0, 0], r: 0.6, v: 0.15, s: 0.8, f: 0.6 })),
      patas = [-1, 1].map(L => no({ t: [L * 0.36, -1.24, 0.54] }, esf(meia, [0, 0, 0], [0.21, 0.19, 0.26]))),
      corpo = no({}, no({ g, m: pelo }), o.l, nariz, bocaR, orelhas);
    /* a ponta branca do rabo: abaixo de 65% do comprimento */
    rabo.m = mat('#FF7A26', { d: '#FFF7EC', p: 6, z: [-1.0, -0.96, 0, 0], r: 0.6, v: 0.15, s: 0.8, f: 0.6 });
    rabo.t = [0.5, -1.06, -0.34];
    return {
      raiz: no({}, no({ g: uma('assento', () => torno([[0, -1.42], [0.62, -1.4], [0.8, -1.2], [0.72, -0.86], [0.5, -0.5], [0, -0.3]], { seg: 48, suave: 30 })), m: lar, s: [1, 1, 0.82], t: [0, 0, -0.04] }), esf(branco, [0, -0.9, 0.42], [0.33, 0.34, 0.17], { r: [-0.35, 0, 0] }), sombra(1.05), rabo, patas, corpo),
      corpo,
      topo: corpo,
      anc: { massa: m, olhos: { x: 0.37, y: 0.1, r: 0.2, z: m.Z(0.37, 0.1) + 0.06 }, orelha: { y: 0.04, z: 0.02 }, pescoco: { y: -0.62 }, topo: { aro: 0.84 }, faixaZ: 0.2, roupa: { massa: SENTADO, y0: -0.62, y1: -1.3 }, costas: { z: -0.7 } },
      anima(t, k) {
        const p = pisca(t, 2.2);
        o.l.forEach(e => (e.s = [0.125, 0.125 * p, 0.125]));
        const b = sen(t * 2);
        corpo.t = [0, 0.09 + 0.016 * b, 0.04];
        corpo.s = [1 + 0.01 * b, 1 - 0.012 * b, 1 + 0.01 * b];
        corpo.r = [0.03 * sen(t * 1.1), 0.18 * sen(t * 0.75), 0.075 * sen(t * 0.6)];
        rabo.r = [-0.42, 0, 2.42 + 0.2 * sen(t * 2.6) * k];
        rabo.o = [1, 0.12, 1.8, t * 2.6 - 0.6, 0.3];
      }
    };
  });

  /* ---------- 10. Farol ---------- */
  novo('Farol', ['#3E8BE4', '#0B2F73'], '#4b8be0', 0.35, () => {
    const pf = [[0.86, -1.3], [0.8, -1.0], [0.72, -0.4], [0.655, 0.1], [0.63, 0.36]],
      m = mTorno(pf),
      cal = mat('#FFFFFF', { d: '#D5E4FA', p: 6, z: [-1.3, -0.3, 0, 0], r: 0.4, v: 0.5, s: 0.5 }),
      mag = mat('#D02672', { r: 0.34, v: 0.7, s: 0.4 }),
      nav = mat('#17388A', { r: 0.32, v: 0.8, s: 0.2 }),
      faixa = (a, b) => no({ g: torno([[m.R(a)[0] - 0.02, a], [m.R(a)[0] + 0.022, a + 0.015], [m.R(b)[0] + 0.022, b - 0.015], [m.R(b)[0] - 0.02, b]], { seg: 56 }), m: mag }),
      o = olhos(m, { x: 0.27, y: -0.14, r: 0.12 }),
      luz = no({ g: uma('fLuz', () => torno([[0, 0.44], [0.36, 0.44], [0.36, 0.76], [0, 0.76]], { seg: 32 })), m: mat('#FFDC6B', { e: 1.3, r: 0.4, v: 0.4, s: 0, semsom: 1 }) }),
      grades = Array.from({ length: 8 }, (_, i) => no({ g: uma('fBar', () => tubo([[0, 0.42, 0.4], [0, 0.78, 0.4]], 0.026, { n: 2, seg: 8, suave: false })), m: nav, r: [0, (i / 8) * TAU + 0.39, 0] })),
      feixe = no({ t: [0, 0.6, 0] }, [0, 1].map(i => no({ r: [0, 0, i ? PI / 2 : -PI / 2], g: uma('feixe', () => torno([[0.1, 0.3], [0.2, 0.8], [0.42, 1.95]], { seg: 32 })), m: mat('#FFE79A', { d: '#FFD25A', p: 1, luz: 1, e: 0.95, a: 0.6, z: [0.2, 1.95, 1.1, 0], op: 0.1, dois: 1 }), z: 0.5 }))),
      teto = no({}, no({ g: uma('fTeto', () => torno([[0, 0.74], [0.56, 0.74], [0.6, 0.78], [0.56, 0.86], [0.36, 1.06], [0.16, 1.17], [0, 1.2]], { seg: 48 })), m: mag }), esf(nav, [0, 1.24, 0], 0.075, { fino: 1 })),
      topo = no({}, no({ g: uma('fVar', () => torno([[0.55, 0.32], [0.78, 0.36], [0.8, 0.39], [0.78, 0.44], [0, 0.44]], { seg: 48 })), m: nav }), luz, grades, feixe, teto),
      pedra = mat('#6E86B8', { d: '#3B4F82', p: 6, z: [-1.4, -1.0, 0, 0], r: 0.85, v: 0.1, s: 0.2 }),
      rochas = no({ g: uma('rochas', () => massa((x, y, z) => { let d = 9; for (const [a, b, c, r] of [[-0.75, -1.32, 0.35, 0.3], [0.8, -1.32, 0.3, 0.32], [0.1, -1.38, 0.72, 0.26], [-0.3, -1.4, 0.68, 0.22], [0.5, -1.4, 0.62, 0.2], [0.85, -1.3, -0.3, 0.32], [-0.85, -1.3, -0.3, 0.34], [0, -1.35, -0.8, 0.3]]) d = une(d, Math.max(bola(x, y * 1.1 + 0.13, z, [a, b, c], r), Math.abs(x - a) + Math.abs(y - b) * 0.8 - r * 1.15), 0.06); return Math.max(d, -1.46 - y); }, [-1.3, -1.5, -1.2], [1.3, -0.9, 1.1], 60)), m: pedra }),
      espuma = [0, 1].map(() => no({ g: uma('espuma', () => volta(1, 0.86, 0.045, { n: 72, seg: 8, y: a => 0.02 * sen(a * 7) })), m: mat('#E8F6FF', { r: 0.6, v: 0.2, s: 0.8, a: 0.85, semsom: 1 }), t: [0, -1.42, 0], solto: 1 })),
      corpo = no({}, no({ g: uma('torre', () => torno(pf, { seg: 56, suave: 24 })), m: cal }), faixa(-1.02, -0.76), faixa(0.12, 0.3), o.l, sorriso(m, -0.32, 0.1, 0.065, 0.026), bochecha(m, 0.47, -0.32, 0.09, '#FF9DBD'), topo);
    return {
      raiz: no({}, sombra(1.15), espuma, rochas, corpo),
      corpo,
      topo,
      anc: { massa: m, olhos: { x: 0.27, y: -0.14, r: 0.185, z: m.Z(0.27, -0.14) + 0.05 }, orelha: { y: -0.12, z: 0 }, pescoco: { y: -0.62 }, topo: { massa: mElip([0, 0.76, 0], [0.62, 0.45, 0.62]), aro: 1.06 }, faixa: 'nuca', costas: { y: -0.5 }, roupa: { y0: -0.5, y1: -1.2 } },
      esconde: teto.f[1],
      anima(t, k) {
        const p = pisca(t, 0.3);
        o.l.forEach(e => (e.s = [0.12, 0.12 * p, 0.12]));
        corpo.r = [0, 0.1 * sen(t * 0.7), 0.014 * sen(t * 1.4)];
        const b = sen(t * 1.9);
        corpo.s = [1 + 0.006 * b, 1 - 0.008 * b, 1 + 0.006 * b];
        corpo.t = [0, -0.01 * b, 0];
        /* o facho dá a volta; quando aponta para a câmera, a lanterna acende mais forte */
        const a = t * 1.15 + 0.35;
        feixe.r = [0, a, 0.02];
        feixe.f.forEach((f, i) => { const d = sen(a) * (i ? 1 : -1); f.z = d > 0 ? 2 : -2; f.br = 0.75 + 0.4 * Math.abs(d); });
        luz.br = 0.75 + 0.6 * Math.abs(sen(a)) ** 6 * k;
        espuma.forEach((e, i) => {
          const q = (t * 0.32 + i * 0.5) % 1;
          e.s = [1.02 + q * 0.3, 1, 1.02 + q * 0.3];
          e.al = sen(q * PI) * 0.9;
        });
      }
    };
  });

  /* ---------- 11. Foguete ---------- */
  novo('Foguete', ['#19CDB6', '#066E78'], '#2fc9ba', 1.22, () => {
    const pf = [[0.4, -0.86], [0.62, -0.74], [0.76, -0.36], [0.8, 0.05], [0.72, 0.45], [0.52, 0.82], [0.26, 1.06], [0, 1.15]],
      m = mTorno(pf),
      casca = mat('#FFFFFF', { d: '#D7E3F7', p: 6, z: [-0.8, 0.1, 0, 0], r: 0.28, v: 0.9, s: 0.3 }),
      mag = mat('#D8246F', { r: 0.28, v: 0.9, s: 0.4 }),
      nav = mat('#17388A', { r: 0.25, v: 0.9, m: 0.2, s: 0 }),
      zj = m.Z(0, 0.1),
      f = { ...m, Z: (x, y) => zj - 0.05 + 0.13 * Math.sqrt(Math.max(0, 1 - (x / 0.47) ** 2 - ((y - 0.1) / 0.47) ** 2)) },
      bico = no({ g: uma('bico', () => { const q = G3.curva(pf, 60).filter(p => p[1] > 0.66).map(([r, y]) => [r + 0.012 * Math.min(1, r * 8), y + 0.008]); return torno([[q[0][0] - 0.03, q[0][1] - 0.005], ...q], { seg: 56 }); }), m: mag }),
      janela = no({}, no({ g: uma('aroJ', () => volta(0.49, 0.49, 0.065, { n: 56, seg: 14 })), m: nav, r: [PI / 2, 0, 0], t: [0, 0.1, zj - 0.03] }), esf(mat('#0A1C4E', { r: 0.1, v: 1, s: 0 }), [0, 0.1, zj - 0.05], [0.47, 0.47, 0.13])),
      ment = mat('#4DF5DA', { e: 0.75, r: 0.4, v: 0.5, s: 0, semsom: 1 }),
      o = [-1, 1].map(L => no({ t: [L * 0.19, 0.15, f.Z(0.19, 0.15) + 0.005], s: 0.095 }, esf(ment, [0, 0, 0], [0.86, 1, 0.3]), esf(mBrilho, [-0.2, 0.32, 0.28], 0.22))),
      G = uma('aleta', () => massa(placa([[0, 0.42], [0.18, 0.3], [0.42, -0.12], [0.44, -0.46], [0.36, -0.5], [0.2, -0.3], [0, -0.24]], 0.07, 0.05), [-0.06, -0.58, -0.12], [0.52, 0.5, 0.12], 48)),
      aletas = [0.12, PI - 0.12, PI / 2].map(a => no({ r: [0, a, 0] }, no({ g: G, m: mag, t: [0.62, -0.5, 0] }))),
      fogo = [['#FFB02E', '#FF3D2E', 0.4, 1, 0.9], ['#FFE27A', '#FF9A2E', 0.27, 0.74, 1.1], ['#FFFFFF', '#FFF0A8', 0.15, 0.46, 1.3]].map(([a, b, r, l, e], i) => no({ g: uma('fogo', () => torno([[0, -1], [0.22, -0.8], [0.62, -0.42], [0.86, -0.14], [0.66, 0], [0, 0.02]], { seg: 32, suave: 26 })), m: mat(a, { d: b, luz: 1, e, a: 1, z: [-1, -0.1, 1.15 - i * 0.2, 0], op: 0.75 }), t: [0, -0.98, 0], b: [r, l], o: [3, 0.16, 8, 0, 0], z: 0.1 * i })),
      fumaca = Array.from({ length: 6 }, () => esf(mat('#EAF4FF', { r: 0.9, v: 0, s: 1, f: 0.4, a: 0.9, semsom: 1 }), [0, 0, 0], 0.1, { solto: 1 })),
      corpo = no({}, no({ g: uma('casca', () => torno([[0, -0.88], ...G3.curva(pf, 44)], { seg: 60 })), m: casca }), bico, janela, o, sorriso(f, 0.0, 0.085, 0.055, 0.022, ment, 0, 0.012), aletas, no({ g: uma('tubeira', () => torno([[0.3, -1.0], [0.36, -1.0], [0.4, -0.96], [0.32, -0.84], [0, -0.82]], { seg: 32 })), m: nav }), fogo);
    /* reserva no quadro o lugar da chama */
    corpo.f.push(no({ g: { ...uma('esf', () => esfera(36)), b: [-0.3, -1.62, -0.3, 0.3, -1, 0.3], i: new Uint16Array(0) }, m: casca }));
    return {
      raiz: no({}, fumaca, corpo),
      corpo,
      topo: corpo,
      anc: { massa: m, olhos: { x: 0.19, y: 0.15, r: 0.165, z: f.Z(0.19, 0.15) + 0.07 }, orelha: { y: 0.12, z: 0 }, escuro: 1, pescoco: { y: -0.5 }, costas: { y: -0.1 } },
      anima(t, k) {
        const p = pisca(t, 1.1);
        o.forEach(e => (e.s = [0.095, 0.095 * p, 0.095]));
        /* rajada: carrega, dispara, estabiliza */
        const c = (t % 3.4) / 3.4,
          jato = suave(0.18, 0.26, c) * (1 - suave(0.42, 0.75, c)) * k,
          puxa = suave(0.05, 0.18, c) * (1 - suave(0.18, 0.24, c)) * k,
          tr = 0.012 * (0.3 + jato) * sen(t * 61);
        corpo.t = [tr, 0.14 + 0.03 * sen(t * 1.8) + 0.17 * jato - 0.08 * puxa, 0];
        corpo.s = [1 - 0.03 * jato + 0.04 * puxa, 1 + 0.045 * jato - 0.05 * puxa, 1 - 0.03 * jato + 0.04 * puxa];
        corpo.r = [0, 0.18 * sen(t * 0.8), -0.1 + 0.05 * sen(t * 1.1) + 0.02 * sen(t * 43) * jato];
        fogo.forEach((e, i) => {
          const L = e.b[1] * (0.5 + 0.14 * sen(t * 23 + i) + 0.6 * jato - 0.2 * puxa);
          e.s = [e.b[0] * (0.95 + 0.25 * jato), L, e.b[0] * (0.95 + 0.25 * jato)];
          e.o = [3, 0.16, 8, t * 8 + i, 0];
        });
        fumaca.forEach((e, i) => {
          const q = (t * 0.9 + i / 6) % 1;
          e.t = [(i % 2 ? 1 : -1) * (0.1 + q * (0.25 + 0.07 * i)), -1.36 - q * 0.22, 0.12 * sen(i * 2)];
          e.s = (0.06 + 0.15 * q) * (0.55 + 0.45 * jato);
          e.al = (1 - q) * suave(0, 0.2, q) * 0.8;
        });
      }
    };
  });

  return { DEF, uma, esf, mElip, mTorno, deita, disco2, suave, mistura, lim, sorriso, membro, mBrilho, mBoca, NAVY };
})();
