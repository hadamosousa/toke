/* Acessórios. Cada peça recebe "e", os encaixes já resolvidos do personagem, e é construída nas medidas dele.
   Uma peça por lugar. Onde duas disputam o mesmo espaço, há regra: com chapéu, a haste do fone passa por trás;
   antena, flor e pontas que ficariam dentro do chapéu somem. */
const ACS = (() => {
  const { no, mat, torno, esfera, bloco, tubo, volta, pano, massa, F } = G3,
    { uma, esf, membro, lim, mistura, disco2 } = BON,
    { placa } = F,
    PI = Math.PI,
    TAU = PI * 2,
    sen = Math.sin,
    cos = Math.cos,
    pt = (v, n) => Math.sign(v) * Math.abs(v) ** (2 / n);
  const LUGAR = [
    ['cab', 'Chapéus', 'topo'],
    ['olh', 'Óculos', 'lente'],
    ['ouv', 'Fones', 'fone'],
    ['pes', 'Pescoço', 'laco'],
    ['rou', 'Roupas', 'roupa'],
    ['cos', 'Costas', 'capa'],
    ['fun', 'Fundos', 'fundo'],
    ['efe', 'Efeitos', 'efeito']
  ];
  const plast = (c, o) => mat(c, { r: 0.28, v: 0.85, s: 0.4, ...o }),
    lustro = (c, o) => mat(c, { r: 0.22, v: 0.6, m: 0.85, s: 0, ...o }),
    pano_ = (c, o) => mat(c, { r: 0.8, v: 0, s: 0.5, f: 0.35, ...o }),
    OURO = lustro('#FFC93F', { m: 0.45, v: 0.9, r: 0.24, s: 0.3, e: 0.06 }),
    MARINHO = '#17388A',
    TEAL = '#0BCDB4',
    MAG = '#D8246F',
    AMAR = '#FFC43D',
    CORAL = '#FF6B57';
  const estrela = (R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * TAU + PI / 2, q = i % 2 ? r : R; return [cos(a) * q, sen(a) * q]; }),
    coracao = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * TAU; return [sen(a) ** 3, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16 + 0.1]; }).reverse(),
    chapa = (k, pts, e, r, n = 46) => uma('pl' + k, () => { const X = Math.max(...pts.map(p => Math.abs(p[0]))) + 0.08, a = pts.map(p => p[1]); return massa(placa(pts, e, r), [-X, Math.min(...a) - 0.08, -e - 0.06], [X, Math.max(...a) + 0.08, e + 0.06], n); });
  const ESTRELA = () => chapa('est', estrela(1, 0.52), 0.26, 0.16),
    CORACAO = () => chapa('cor', coracao, 0.34, 0.26);

  /* ---------- Encaixes ---------- */
  const encaixes = p => {
    const a = p.anc,
      m = a.massa,
      T = (a.topo && a.topo.massa) || m,
      kT = (a.topo && a.topo.aro) || 1,
      diag = T.n > 2.3 ? 2 ** (0.5 - 1 / T.n) : 1;
    /* altura em que a cabeça tem o raio pedido, procurando de cima para baixo */
    const aro = q => {
      const R = Math.min(q * kT, 1.08) * T.r[0];
      let lo = T.c[1] + (T.r[1] === 1 ? 0.1 : 0),
        hi = T.topo;
      for (let i = 0; i < 26; i++) {
        const y = (lo + hi) / 2;
        T.R(y)[0] * diag > R * 0.985 ? (lo = y) : (hi = y);
      }
      const y = (lo + hi) / 2,
        rz = (R * T.R(T.c[1])[1]) / T.R(T.c[1])[0];
      return { y, r: R, rz: mistura(rz, R, 0.25), h: T.topo - y, t: [T.c[0], y, T.c[2]] };
    };
    const y = a.pescoco.y,
      N = a.pescoco.R || m.R(y),
      mp = a.pescoco.R ? 2 : m.n;
    const ye = a.orelha.y,
      ze = a.orelha.z || 0,
      c = { y: -0.15, ...a.costas },
      r = { massa: m, y0: y + 0.12, y1: (m.base ?? -0.9) + 0.06, ...a.roupa };
    return {
      p,
      m,
      T,
      aro,
      olho: a.olhos,
      nuca: a.faixa === 'nuca' || p.comChapeu || p.nome === 'Gota',
      orelha: { x: a.orelha.x || m.X(ze, ye), y: ye, z: ze },
      faixaZ: a.faixaZ || 0,
      pesc: { y, a: N[0], b: N[1], n: mp, k: lim(N[0], 0.5, 0.95), no: p[a.pescoco.no || 'corpo'] },
      cost: { y: c.y, w: c.w || m.R(c.y)[0], z: c.z ?? -m.R(c.y)[1], no: p[c.no || 'corpo'] },
      roupa: { ...r, no: r.massa !== m && !r.no && !a.pescoco.R ? p.raiz : p[r.no || 'corpo'] }
    };
  };
  const L = [];
  const novo = (lugar, id, n, monta) => L.push({ lugar, id: lugar + '-' + id, n, monta });

  /* ---------- Chapéus: aro de raio 1 em y = 0; h é quanto a cabeça ainda sobe dentro dele ---------- */
  const chapeu = (id, n, aro, monta, o = {}) =>
    novo('cab', id, n, e => {
      const q = e.aro(aro),
        s = (q.r + q.rz) / 2,
        c = monta(q.h / s, e);
      const g = no({ t: [q.t[0], q.t[1] + (o.dy || 0) * s, q.t[2] + (o.dz || 0) * s], r: o.r || [-0.05, 0, 0], s: [q.r * 1.03, s, q.rz * 1.03] }, c.f || c);
      return { pecas: [[g, 'topo']], anima: c.anima };
    });
  const cupula = (h, r = 1, extra = 0.1) => torno([[r, 0], [r * 1.0, (h + extra) * 0.3], [r * 0.9, (h + extra) * 0.64], [r * 0.6, (h + extra) * 0.9], [r * 0.25, h + extra], [0, h + extra + 0.01]], { seg: 56, suave: 30 });
  const bone = (h, c1, c2) => {
    const H = Math.max(0.66, h + 0.16);
    return [
      no({ g: cupula(H - 0.1), m: pano_(c1, { r: 0.6, v: 0.15 }) }),
      no({ g: volta(1, 1, 0.03, { n: 56 }), m: pano_(c1, { r: 0.6 }), t: [0, 0.02, 0] }),
      no({ g: pano((u, v) => { const a = u * 1.05, R = 0.96 + v * 0.74 * cos(lim(u, -1, 1) * 1.35) ** 0.6; return [sen(a) * R * (1 - 0.06 * v), 0.09 - 0.2 * v - 0.3 * u * u * (0.35 + v), cos(a) * R]; }, 28, 14, 0.035), m: pano_(c2, { r: 0.45, v: 0.35 }) }),
      esf(pano_(c2), [0, H, 0], [0.09, 0.05, 0.09]),
      ...[0, 1, 2].map(i => no({ r: [0, (i / 3) * PI, 0], g: tubo(Array.from({ length: 15 }, (_, k) => { const a = (k / 14) * PI; return [cos(a) * 1.005, 0.02 + sen(a) ** 0.92 * (H - 0.005), 0]; }), 0.012, { n: 28, seg: 6 }), m: pano_(c2) }))
    ];
  };
  chapeu('bone', 'Boné', 0.86, h => [...bone(h, '#F2415A', '#FFFFFF'), no({ t: [0, 0.36, 0.975], r: [-0.24, 0, 0], s: 0.2 }, no({ g: ESTRELA(), m: pano_('#FFFFFF', { r: 0.4, v: 0.4 }), s: [1, 1, 0.5] }))]);
  chapeu('touca', 'Touca de lã', 0.9, h => {
    const H = Math.max(0.62, h + 0.16);
    return [
      no({ g: torno([[1, 0.02], [1.02, H * 0.3], [0.9, H * 0.66], [0.58, H * 0.92], [0.2, H], [0, H + 0.01]], { seg: 96, suave: 36 }), m: pano_('#4A6CF7', { p: 7, z: [22, 9, 0, 0], f: 0.6 }) }),
      no({ g: torno([[0.99, -0.12], [1.09, -0.12], [1.13, -0.04], [1.13, 0.16], [1.08, 0.23], [0.98, 0.22]], { seg: 96, suave: 18 }), m: pano_(AMAR, { p: 7, z: [30, 0, 0, 0], f: 0.6 }) }),
      no({ g: uma('pompom2', () => massa((x, y, z) => { const r = Math.hypot(x, y, z) || 1; return r - 0.88 - 0.05 * (sen(x * 9 + 1) + sen(y * 9) + sen(z * 9 + 2)); }, [-1.12, -1.12, -1.12], [1.12, 1.12, 1.12], 46)), m: pano_(AMAR, { f: 1 }), t: [0, H + 0.14, 0], s: 0.24 })
    ];
  });
  chapeu('capelo', 'Capelo de formatura', 0.76, h => {
    const H = Math.max(0.34, h + 0.05),
      preto = pano_('#1B2D63', { r: 0.55, v: 0.2, f: 0.25 }),
      pend = no({ t: [0.98, H + 0.05, 0.3] }, no({ g: tubo([[0, 0, 0], [0, -0.42, 0]], 0.022, { n: 6, seg: 8 }), m: OURO }), no({ g: torno([[0.075, -0.68], [0.06, -0.5], [0.03, -0.42], [0, -0.4]], { seg: 20 }), m: pano_(AMAR, { p: 7, z: [9, 0, 0, 0] }) }), esf(OURO, [0, -0.43, 0], 0.045));
    return {
      f: [
        no({ g: torno([[0.98, -0.06], [1.02, -0.05], [1.02, H], [0.9, H + 0.02]], { seg: 56 }), m: preto }),
        no({ g: bloco([1.36, 0.055, 1.36], 9, 40), m: preto, t: [0, H + 0.05, 0], r: [0, 0.32, 0] }),
        esf(OURO, [0, H + 0.12, 0], [0.09, 0.05, 0.09]),
        no({ g: tubo([[0, H + 0.13, 0], [0.5, H + 0.13, 0.18], [0.96, H + 0.12, 0.3], [0.98, H + 0.04, 0.3]], 0.022, { n: 18, seg: 8 }), m: OURO }),
        pend
      ],
      anima: t => (pend.r = [0.12 * sen(t * 2.6), 0, 0.2 * sen(t * 2.1)])
    };
  });
  const aba = (R, y = 0, s = 0) => torno([[0.96, y - 0.02], [R, y - 0.035 + s], [R + 0.045, y + 0.01 + s], [R, y + 0.05 + s], [0.96, y + 0.05]], { seg: 64, suave: 26 });
  chapeu('cartola', 'Cartola', 0.6, h => {
    const H = Math.max(1.05, h + 0.3),
      p = plast('#22346E', { r: 0.42, v: 0.5, f: 0.3 });
    return [no({ g: torno([[0.97, 0], [0.95, H * 0.5], [1.04, H - 0.05], [1.02, H], [0.9, H + 0.01], [0, H - 0.01]], { seg: 56 }), m: p }), no({ g: aba(1.5, 0, 0.05), m: p }), no({ g: torno([[0.985, 0.05], [0.975, 0.3]], { seg: 56 }), m: mat(MAG, { r: 0.35, v: 0.6 }), s: [1.012, 1, 1.012] })];
  }, { r: [-0.06, 0, -0.1] });
  chapeu('palha', 'Chapéu de palha', 0.74, h => {
    const H = Math.max(0.55, h + 0.14),
      p = pano_('#FFDC8A', { d: '#E9A63C', p: 7, z: [40, 16, 0, 0], r: 0.75, f: 0.3 });
    return [no({ g: cupula(H - 0.1, 1.0), m: p }), no({ g: torno([[0.97, 0.03], [1.3, -0.02], [1.72, 0.02], [1.76, 0.05], [1.72, 0.07], [1.3, 0.04], [0.97, 0.09]], { seg: 90, suave: 26 }), m: p }), no({ g: torno([[1.01, 0.06], [1.0, 0.24]], { seg: 56 }), m: mat(CORAL, { r: 0.5, v: 0.3 }), s: [1.02, 1, 1.02] }), no({ t: [0.72, 0.18, 0.76], s: 0.2, r: [1.2, 0.7, 0] }, flor('#FFFFFF', AMAR))];
  }, { r: [-0.14, 0, 0] });
  const flor = (c, k, n = 6) => [Array.from({ length: n }, (_, i) => esf(pano_(c, { s: 1 }), [cos((i / n) * TAU) * 0.62, 0, sen((i / n) * TAU) * 0.62], [0.46, 0.2, 0.46])), esf(pano_(k), [0, 0.12, 0], [0.38, 0.26, 0.38])];
  chapeu('coroa', 'Coroa', 0.56, h => {
    const N = 6,
      g = uma('coroa', () => {
        const R = (x, y, z) => { const r = Math.hypot(x, z), a = Math.atan2(x, z), t = 0.42 + 0.36 * Math.abs(cos((a * N) / 2)) ** 1.6; return Math.max(Math.abs(r - 1 - y * 0.14) - 0.055, y - t, -y) * 0.75 - 0.012; };
        return massa(R, [-1.3, -0.1, -1.3], [1.3, 0.95, 1.3], 84);
      });
    return [no({ g, m: OURO }), no({ g: volta(1.0, 1.0, 0.075, { n: 64 }), m: OURO, t: [0, 0.03, 0] }), Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU; return [esf(OURO, [sen(a) * 1.12, 0.83, cos(a) * 1.12], 0.085), esf(mat(i % 2 ? TEAL : MAG, { r: 0.08, v: 1, s: 1 }), [sen(a) * 1.08, 0.26, cos(a) * 1.08], [0.1, 0.12, 0.1])]; })];
  }, { r: [-0.06, 0, -0.08] });
  chapeu('mago', 'Chapéu de mago', 0.76, h => {
    const est = [[0.5, 0.42, 0.13], [-0.45, 0.66, 0.1], [0.12, 0.92, 0.11], [-0.1, 0.34, 0.09]],
      c = pano_('#5B3FD0', { d: '#3A2399', p: 6, z: [-0.1, 1.2, 0, 0], f: 0.5 }),
      E = q => [0.07 * Math.max(0, q - 0.6) ** 1.5 * 6, q, 0];
    const cone = tubo(Array.from({ length: 24 }, (_, i) => E((i / 23) * 1.75)), u => 1.0 * (1 - u) ** 0.86 + 0.05, { n: 30, seg: 48 });
    return [no({ g: cone, m: c, t: [0, 0.02, 0] }), no({ g: aba(1.62, 0, -0.04), m: c }), no({ g: torno([[1.0, 0.05], [0.93, 0.24]], { seg: 56 }), m: OURO, s: [1.035, 1, 1.035] }), est.map(([x, y, s]) => { const R = (1 - (y + 0.02) / 1.75) ** 0.86 + 0.06; return no({ t: [x * R * 1.2, y, Math.sqrt(Math.max(0, R * R - (x * R * 1.2) ** 2)) + 0.01], r: [-0.5, x * 1.1, 0.3], s }, no({ g: ESTRELA(), m: mat('#FFE27A', { e: 0.35, r: 0.4 }), s: [1, 1, 0.5] })); })];
  }, { r: [-0.1, 0, 0] });
  chapeu('festa', 'Chapéu de festa', 0.42, h => [
    no({ g: torno([[1, -0.08], [0.98, -0.02], [0.05, 1.95], [0, 1.97]], { seg: 48 }), m: mat(TEAL, { d: '#FFFFFF', p: 8, z: [6, 2.2, 0.5, 0], r: 0.45, v: 0.4 }) }),
    no({ g: uma('pompom', () => esfera(24)), m: pano_(AMAR, { f: 1 }), t: [0, 2.02, 0], s: 0.27 }),
    Array.from({ length: 12 }, (_, i) => esf(pano_(MAG, { f: 0.8 }), [sen((i / 12) * TAU) * 1.02, -0.04, cos((i / 12) * TAU) * 1.02], 0.19))
  ], { r: [-0.08, 0, -0.2] });
  chapeu('helice', 'Boné com hélice', 0.84, h => {
    const H = Math.max(0.62, h + 0.14),
      G = ['#FF5C5C', AMAR, TEAL, '#4C8DF6', '#FF5C5C', AMAR, TEAL, '#4C8DF6'],
      hel = no({ t: [0, H + 0.24, 0] }, [0, 1].map(i => no({ r: [0, i * PI, 0] }, esf(plast(i ? '#4C8DF6' : '#FF5C5C'), [0.42, 0, 0], [0.42, 0.03, 0.13], { r: [0.45, 0, 0] }))), esf(plast(AMAR), [0, 0.01, 0], 0.1));
    return {
      f: [
        G.map((c, i) => no({ r: [0, (i / 8) * TAU, 0], g: gomo(H), m: pano_(c, { r: 0.5, v: 0.3 }) })),
        no({ g: volta(1, 1, 0.05, { n: 56 }), m: pano_(MARINHO), t: [0, 0.02, 0] }),
        no({ g: pano((u, v) => { const a = u * 0.95, R = 0.96 + v * 0.6 * cos(lim(u, -1, 1) * 1.35) ** 0.6; return [sen(a) * R, 0.07 - 0.16 * v - 0.26 * u * u * (0.35 + v), cos(a) * R]; }, 26, 12, 0.035), m: pano_(MARINHO, { v: 0.2 }) }),
        membro([[0, H - 0.05, 0], [0, H + 0.24, 0]], 0.035, lustro('#C9D6EE')),
        hel
      ],
      anima: t => (hel.r = [0, t * 9, 0.03 * sen(t * 7)])
    };
  });
  const gomo = H => { const g = cupula(H - 0.1), C = []; const seg = 56, l = g.p.length / 3 / (seg + 1); for (let r = 0; r < l - 1; r++) for (let c = 0; c < seg / 8; c++) { const k = r * (seg + 1) + c; C.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1); } return { ...g, i: new Uint16Array(C) }; };
  novo('cab', 'laco', 'Laço', e => {
    const q = e.aro(0.5),
      g = no({ t: [q.t[0] + q.r * 0.98, q.y + 0.1, q.t[2] + 0.12], r: [0.1, 0.25, -0.42], s: 0.34 }, laco(MAG));
    return { pecas: [[g, 'topo']], anima: t => (g.r = [0.1, 0.25, -0.42 + 0.05 * sen(t * 2.4)]) };
  });
  const laco = c => {
    const m = mat(c, { r: 0.36, v: 0.55, s: 0.6 }),
      G = uma('laco', () => massa((x, y, z) => { const a = Math.abs(x), k = lim((a - 0.1) / 0.85, 0, 1), h = 0.2 + 0.42 * k ** 0.7; const d = Math.hypot(Math.max(0, Math.abs(y) - h + 0.12), Math.max(0, a - 0.98), Math.max(0, Math.abs(z) - 0.1 - 0.1 * k)) - 0.13; const vinco = 0.05 * Math.exp(-((y - 0.05) ** 2) * 60) * (1 - k); return (d + vinco) * 0.85; }, [-1.3, -0.8, -0.45], [1.3, 0.8, 0.45], 56));
    return [no({ g: G, m }), no({ g: uma('lacoN', () => bloco([0.2, 0.25, 0.24], 3, 24)), m, t: [0, 0, 0.04] })];
  };

  /* ---------- Óculos ---------- */
  const CONT = {
    redondo: Array.from({ length: 48 }, (_, i) => [cos((i / 48) * TAU), sen((i / 48) * TAU)]),
    quadrado: Array.from({ length: 48 }, (_, i) => [pt(cos((i / 48) * TAU), 4.2) * 1.06, pt(sen((i / 48) * TAU), 4.2) * 0.84]),
    gota: Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * TAU, y = sen(a); return [pt(cos(a), 2.8) * (1.08 + 0.1 * y), pt(y, 2.7) * 0.86 - 0.04]; }),
    coracao: coracao.map(([x, y]) => [x * 1.08, y * 1.05 - 0.04]),
    estrela: estrela(1.24, 0.72)
  };
  const oculos = (id, n, forma, mA, mLente, o = {}) =>
    novo('olh', id, n, e => {
      const q = e.olho,
        mAro = (e.p.anc.escuro && o.claro) || mA,
        r = Math.min(q.r * (o.k || 1.12), q.x - 0.012),
        f = o.fio || 0.032,
        G = [-1, 1].map(L => {
          const C = CONT[forma].map(([x, y]) => [x * L * (L < 0 ? 1 : 1), y, 0]),
            P = [...C, C[0]];
          return no({ t: [q.x * L, q.y, q.z + 0.015], r: [-0.04, L * (o.abre ?? 0.14), 0], s: r },
            no({ g: uma('aro' + forma + L + f + r.toFixed(3), () => tubo(P, f / r, { suave: false, anel: true, seg: 10 })), m: mAro }),
            no({ g: forma === 'redondo' ? uma('lred', () => esfera(28)) : chapa('l' + forma, CONT[forma], 0.05, 0.04, 40), m: mLente, s: forma === 'redondo' ? [0.98, 0.98, 0.08] : [0.98, 0.98, 1], z: 1 }));
        }),
        xb = q.x - r * (forma === 'estrela' ? 0.8 : 0.97),
        ponte = no({ g: tubo([[-xb, q.y + r * 0.2, q.z + 0.02], [0, q.y + r * 0.36, q.z + 0.05], [xb, q.y + r * 0.2, q.z + 0.02]], f, { n: 14, seg: 10 }), m: mAro });
      return { pecas: [[no({}, G, ponte, hastes(e, r * (forma === 'redondo' ? 1 : 1.05), f, mAro)), 'corpo']] };
    });
  /* as hastes seguem o contorno do corpo até a orelha */
  const hastes = (e, r, f, m) => {
    const q = e.olho,
      Y = q.y + r * 0.25,
      x0 = q.x + r,
      z1 = Math.min(e.orelha.z, 0) - 0.04;
    return [-1, 1].map(L => {
      const P = [[L * (x0 - 0.02), Y, q.z - 0.02]];
      for (let i = 0; i <= 9; i++) {
        const z = mistura(q.z - 0.08, z1, i / 9),
          x = Math.max(e.m.X(z, Y) + f + 0.012, x0 + 0.015 * i);
        P.push([L * Math.min(x, (e.orelha.x > e.m.r[0] ? e.orelha.x : 9)), Y, z]);
      }
      P.push([L * (Math.abs(P[P.length - 1][0]) - 0.01), Y - 0.12, z1 - 0.08]);
      return no({ g: tubo(P, f * 0.9, { n: 34, seg: 8 }), m });
    });
  };
  const vidro = (c, a, o) => mat(c, { r: 0.05, v: 1, s: 0.2, a, semsom: 1, ...o });
  oculos('redondo', 'Óculos redondos', 'redondo', lustro('#E9B23A', { d: '#C98A1C' }), vidro('#DFF1FF', 0.12), { fio: 0.026 });
  oculos('quadrado', 'Óculos quadrados', 'quadrado', plast('#1A2F6B'), vidro('#DFF1FF', 0.12), { fio: 0.044, claro: plast('#F4F7FF') });
  oculos('escuros', 'Óculos escuros', 'gota', plast('#141D3C'), mat('#2E4AA0', { d: '#080E28', p: 6, z: [0.6, -0.9, 0, 0], r: 0.07, v: 1, s: 0 }), { k: 1.2, fio: 0.036, claro: OURO });
  oculos('coracao', 'Óculos de coração', 'coracao', plast('#FF4F87'), mat('#FF3D7A', { r: 0.06, v: 1, s: 0.8, a: 0.72, semsom: 1 }), { k: 1.24, fio: 0.036 });
  oculos('estrela', 'Óculos de estrela', 'estrela', plast(AMAR), mat('#FFB01F', { r: 0.06, v: 1, s: 0.8, a: 0.6, semsom: 1 }), { k: 1.12, fio: 0.034 });
  novo('olh', 'mergulho', 'Máscara de mergulho', e => {
    const q = e.olho,
      W = q.x + q.r * 1.12,
      H = q.r * 1.22,
      arco = (k, dz) => Array.from({ length: 57 }, (_, i) => { const a = (i / 56) * TAU, x = pt(cos(a), 3.4) * W * k, y = pt(sen(a), 3.4) * H * k; return [x, q.y + y - (Math.abs(x) < q.x * 0.42 && y < 0 ? 0 : 0), q.z + dz - (x / W) ** 2 * (q.z - e.m.Z(Math.min(W, e.m.r[0] * 0.93), q.y)) * 0.55]; }),
      z = x => q.z + 0.03 - (x / W) ** 2 * (q.z - e.m.Z(Math.min(W, e.m.r[0] * 0.93), q.y)) * 0.55,
      tub = no({ g: tubo([[-W * 0.4, q.y - H * 1.62, q.z + 0.02], [-W * 1.05, q.y - H * 1.5, q.z - 0.02], [-(e.orelha.x + 0.16), q.y - H * 0.3, 0.16], [-(e.orelha.x + 0.16), q.y + 0.72, 0.1]], 0.062, { n: 34, seg: 14 }), m: plast(AMAR) });
    return { pecas: [[no({}, no({ g: tubo(arco(1, 0.0), 0.062, { suave: false, anel: true, seg: 12 }), m: plast(TEAL) }), no({ g: disco2(W * 0.98, H * 0.98, 3.4, z, q.y), m: vidro('#A9E6FF', 0.16, { dois: 0 }), z: 1 }), tub, no({ t: [-(e.orelha.x + 0.16), q.y + 0.74, 0.1], g: torno([[0.075, -0.1], [0.085, 0], [0.075, 0.08], [0.04, 0.08]], { seg: 20 }), m: plast(CORAL) }), hastes(e, q.r * 1.12, 0.05, mat('#13306F', { r: 0.6 }))), 'corpo']] };
  });
  novo('olh', 'visor', 'Visor luminoso', e => {
    const q = e.olho,
      W = q.x + q.r * 1.1,
      H = q.r * 1.02,
      zz = x => q.z + 0.06 - (x / W) ** 4 * Math.max(0.02, q.z - e.m.Z(Math.min(W, e.m.r[0] * 0.93), q.y)) * 0.8,
      luz = no({ g: tubo(Array.from({ length: 15 }, (_, i) => { const x = (i / 7 - 1) * W * 0.86; return [x, q.y, zz(x) + 0.03]; }), 0.026, { n: 28, seg: 8 }), m: mat('#4DF5DA', { e: 1.5, r: 0.5, v: 0, semsom: 1 }) }),
      ponto = esf(mat('#FFFFFF', { e: 1.6, semsom: 1 }), [0, 0, 0], [0.09, 0.034, 0.03]);
    return { pecas: [[no({}, no({ g: disco2(W, H, 4, zz, q.y), m: mat('#2A4699', { d: '#0A1540', p: 6, z: [q.y - H, q.y + H, 0, 0], r: 0.08, v: 1, s: 0 }) }), no({ g: tubo(Array.from({ length: 57 }, (_, i) => { const a = (i / 56) * TAU, x = pt(cos(a), 4) * W; return [x, q.y + pt(sen(a), 4) * H, zz(x)]; }), 0.034, { suave: false, anel: true, seg: 10 }), m: plast('#E9F0FF') }), luz, ponto, hastes(e, q.r * 1.1, 0.045, plast('#C9D6EE'))), 'corpo']], anima: t => { const x = sen(t * 1.9) * W * 0.78; ponto.t = [x, q.y, zz(x) + 0.045]; } };
  });
  novo('olh', 'monoculo', 'Monóculo', e => {
    const q = e.olho,
      r = Math.min(q.r * 1.15, q.x - 0.012),
      fio = no({ t: [q.x + r * 0.7, q.y - r * 0.72, q.z] }, no({ g: tubo(Array.from({ length: 12 }, (_, i) => [0.03 * i * 0.7, -0.05 * i + 0.0022 * i * i, -0.012 * i]), 0.014, { n: 24, seg: 6 }), m: OURO }));
    return { pecas: [[no({}, no({ t: [q.x, q.y, q.z + 0.02], r: [-0.04, 0.14, 0], s: r }, no({ g: volta(1, 1, 0.034 / r, { n: 48, seg: 10 }), m: OURO, r: [PI / 2, 0, 0] }), esf(vidro('#DFF1FF', 0.16), [0, 0, 0], [0.98, 0.98, 0.08], { z: 1 })), fio), 'corpo']], anima: t => (fio.r = [0, 0, 0.09 * sen(t * 2.2)]) };
  });

  /* ---------- Fones ---------- */
  const fone = (id, n, monta) =>
    novo('ouv', id, n, e => {
      const o = e.orelha,
        c = monta(e, o),
        W = o.x + c.esp,
        R = lim(e.olho.r * 1.15, 0.2, 0.3) * (c.k || 1),
        conchas = [-1, 1].map(L => no({ t: [L * (c.frente ? e.m.X(o.z + c.frente, o.y) || o.x : o.x), o.y, o.z + (c.frente || (e.nuca ? 0 : e.faixaZ * 0.6))], r: [0, 0, L * -PI / 2], s: [R, 1, R] }, c.concha(L)));
      let haste = null,
        extra = null;
      if (c.faixa) {
        const nn = Math.max(2, e.m.n),
          a = W + 0.0;
        let pts;
        if (e.nuca) {
          const d = Math.max(e.m.R(o.y)[1], e.m.R(o.y - 0.1)[1]) + 0.12;
          pts = Array.from({ length: 41 }, (_, i) => { const q = (i / 40) * PI; return [-pt(cos(q), nn) * a, o.y - 0.1 * sen(q), o.z - pt(sen(q), nn) * d]; });
        } else {
          const b = e.m.topo - o.y + 0.075 + c.fio * 0.5;
          pts = Array.from({ length: 41 }, (_, i) => { const q = (i / 40) * PI; return [-pt(cos(q), nn) * a, o.y + pt(sen(q), nn) * b, o.z + e.faixaZ * 0.9]; });
          extra = c.topo && c.topo(b + o.y, e.faixaZ);
        }
        haste = no({ g: tubo(pts, c.fio, { n: 64, seg: 14 }), m: c.mf });
      }
      return { pecas: [[no({}, conchas, haste, extra, c.solto && c.solto(R)), 'corpo']], anima: c.anima };
    });
  const conchaG = () => uma('concha', () => torno([[0, 0], [0.92, 0], [1.02, 0.05], [1.02, 0.1], [0.94, 0.12], [0.94, 0.17], [0.86, 0.23], [0.5, 0.25], [0, 0.25]], { seg: 40 })),
    almof = () => uma('almof', () => volta(0.86, 0.86, 0.1, { n: 40, seg: 12 }));
  const concha = (c, k, m2) => () => [no({ g: conchaG(), m: plast(c) }), no({ g: almof(), m: pano_('#1B2D63', { r: 0.7 }), t: [0, 0.03, 0], s: [1, 0.8, 1] }), no({ g: uma('disco', () => torno([[0, 0], [0.5, 0], [0.46, 0.035], [0, 0.04]], { seg: 32 })), m: m2 || plast(k), t: [0, 0.25, 0] })];
  fone('concha', 'Fone de concha', () => ({ esp: 0.12, fio: 0.05, faixa: 1, mf: plast('#FFFFFF'), concha: concha('#FFFFFF', TEAL) }));
  fone('gamer', 'Fone com microfone', (e, o) => {
    const led = mat('#4DF5DA', { e: 1.2, r: 0.5, v: 0, semsom: 1 });
    const aneis = [];
    return {
      esp: 0.12, fio: 0.062, faixa: 1, mf: plast('#22346E'),
      concha: L => { const a = no({ g: uma('ledA', () => volta(0.68, 0.68, 0.045, { n: 40, seg: 8 })), m: led, t: [0, 0.25, 0] }); aneis.push(a); return [concha('#22346E', '#22346E')(), a]; },
      solto: () => { const x = -(o.x + 0.12), zb = e.m.Z(0, e.olho.y - e.olho.r * 2.2); return [no({ g: tubo([[x, o.y - 0.12, o.z + 0.08], [x + 0.0, o.y - 0.34, 0.34], [x * 0.72, e.olho.y - e.olho.r * 2.5, zb * 0.93], [x * 0.48, e.olho.y - e.olho.r * 2.55, zb + 0.09]], 0.024, { n: 30, seg: 8 }), m: plast('#22346E') }), esf(pano_('#0F1A3E', { f: 0.6 }), [x * 0.46, e.olho.y - e.olho.r * 2.55, zb + 0.09], [0.085, 0.06, 0.06])]; },
      anima: t => aneis.forEach(a => (a.br = 0.75 + 0.45 * sen(t * 3)))
    };
  });
  fone('gatinho', 'Fone de gatinho', (e, o) => {
    const c = '#FF7FB0',
      G = () => uma('orG', () => massa(placa([[-0.16, 0], [0.16, 0], [0.02, 0.27], [-0.02, 0.27]], 0.055, 0.045), [-0.24, -0.08, -0.12], [0.24, 0.36, 0.12], 34));
    return { esp: 0.12, fio: 0.05, faixa: 1, mf: plast(c), concha: concha(c, '#FFFFFF'), topo: (y, z) => [-1, 1].map(L => { const x = 0.42 * e.m.r[0], nn = Math.max(2, e.m.n), b = y - o.y, yy = o.y + b * (1 - (x / (o.x + 0.12)) ** nn) ** (1 / nn); return no({ t: [L * x, yy, z * 0.9], r: [0, 0, L * -0.3], s: 1.15 }, no({ g: G(), m: plast(c) }), no({ g: G(), m: pano_('#FFFFFF'), s: [0.6, 0.6, 1.08], t: [0, 0.035, 0] })); }) };
  });
  fone('felpudo', 'Protetor felpudo', () => ({ esp: 0.12, fio: 0.036, k: 1.05, faixa: 1, mf: lustro('#C9D6EE'), concha: () => no({ g: uma('felpa', () => massa((x, y, z) => Math.hypot(x, y, z) - 0.92 - 0.07 * sen(x * 13) * sen(y * 13 + 1) * sen(z * 13 + 2), [-1.05, -1.05, -1.05], [1.05, 1.05, 1.05], 44)), m: pano_('#8E7BFF', { f: 1 }), t: [0, 0.12, 0], s: [1.1, 0.2, 1.1] }) }));
  fone('sem-fio', 'Fones sem fio', () => ({ esp: 0.06, fio: 0, k: 0.6, frente: 0.16, concha: L => [esf(plast('#FFFFFF'), [0, 0.04, 0], [0.9, 0.09, 0.9]), no({ g: uma('hasteF', () => tubo([[0, 0.07, 0], [0.9, 0.1, 0.1], [2.1, 0.1, 0.16]], 0.055, { n: 14, seg: 12 })), m: plast('#FFFFFF'), s: [L, 1, 1], r: [0, 0, 0] }), esf(mat('#4DF5DA', { e: 1, semsom: 1 }), [0, 0.13, 0], [0.16, 0.02, 0.16])] }));

  /* ---------- Pescoço ---------- */
  const anelP = (q, d, r, o = {}) => { const N = 64; return tubo(Array.from({ length: N + 1 }, (_, i) => { const a = (i / N) * TAU; return [pt(sen(a), q.n) * (q.a + d), q.y + (o.y ? o.y(a) : 0), pt(cos(a), q.n) * (q.b + d)]; }), r, { suave: false, anel: true, seg: o.seg || 14 }); };
  const pesc = (id, n, monta) => novo('pes', id, n, e => { const c = monta(e.pesc, e); return { pecas: [[no({}, c.f || c), e.pesc.no]], anima: c.anima }; });
  pesc('cachecol', 'Cachecol', q => {
    const m = pano_(MAG, { d: AMAR, p: 7, z: [9, 0, 0, 5], f: 0.7 }),
      l = pano_(MAG, { p: 7, z: [6, 22, 0, 0], f: 0.7 }),
      R = 0.135 * (0.6 + 0.4 * q.k),
      z = q.b + 0.09,
      ponta = (x, L, rz, w) => no({ t: [x, q.y - 0.02, z + 0.02], r: [0.06, 0, rz], o: [2, 0.12, 4, 0, 1] }, no({ g: pano((u, v) => [u * w * (1 + 0.12 * v), -v * L, 0.06 * sen(v * 3)], 12, 18, 0.045), m, o: [2, 0.12, 4, 0, 1] }), [-0.75, -0.25, 0.25, 0.75].map(k => no({ g: tubo([[k * w * 1.05, -L, 0.01], [k * w * 1.1, -L - 0.09, 0.01]], 0.022, { n: 4, seg: 6 }), m: pano_(AMAR), o: [2, 0.12, 4, 0, 1] }))),
      a = ponta(-q.a * 0.34, 0.52 * q.k, -0.12, 0.13 * q.k + 0.02),
      b = ponta(-q.a * 0.2, 0.4 * q.k, 0.22, 0.12 * q.k + 0.02);
    return { f: [no({ g: anelP(q, 0.045, R, { y: x => 0.02 * cos(x), seg: 18 }), m: pano_(MAG, { p: 7, z: [7, 26, 0, 0], f: 0.7 }) }), no({ g: anelP({ ...q, y: q.y + R * 0.9 }, 0.0, R * 0.82, { seg: 16 }), m: pano_(MAG, { p: 7, z: [7, 26, 0, 0], f: 0.7 }) }), b, a, esf(l, [-q.a * 0.28, q.y + 0.02, z + 0.03], [0.15 * q.k + 0.02, 0.14, 0.1])], anima: t => [a, b].forEach((n, i) => n.f.forEach(f => (f.o = [2, 0.16, 3.6, t * 2.4 + i, 1]))) };
  });
  pesc('borboleta', 'Gravata-borboleta', q => [no({ g: anelP(q, 0.012, 0.035), m: pano_('#1B2D63') }), no({ t: [0, q.y, q.b + 0.08], r: [0.1, 0, 0], s: 0.27 * q.k + 0.02 }, laco(CORAL))]);
  pesc('gravata', 'Gravata', q => {
    const m = mat('#2D6BEA', { d: AMAR, p: 8, z: [0, 5, 0.2, 0], r: 0.45, v: 0.35, s: 0.4 }),
      L = 0.62 * q.k + 0.06,
      w = 0.15 * q.k + 0.02,
      n = no({ t: [0, q.y - 0.05, q.b + 0.07] }, no({ g: pano((u, v) => { const k = v < 0.8 ? 0.42 + 0.58 * (v / 0.8) : 1 - (v - 0.8) / 0.2; return [u * w * Math.max(0.02, k), -v * L, 0.035 * (1 - u * u)]; }, 14, 24, 0.03), m, o: [2, 0.05, 3, 0, 0] }));
    return { f: [no({ g: anelP(q, 0.012, 0.045), m: pano_('#FFFFFF') }), no({ t: [0, q.y - 0.01, q.b + 0.075], g: bloco([w * 0.62, 0.085, 0.06], 3, 24), m: mat('#2D6BEA', { r: 0.45, v: 0.35 }) }), n], anima: t => (n.f[0].o = [2, 0.09, 3, t * 2, 0]) };
  });
  pesc('medalha', 'Medalha', q => {
    const n = no({ t: [0, q.y + 0.02, q.b + 0.06] }, [-1, 1].map(L => no({ g: pano((u, v) => [L * 0.17 * (1 - v) + u * 0.055, -v * 0.3, 0.02 * v], 6, 8, 0.015), m: mat(L < 0 ? MAG : '#2D6BEA', { r: 0.5, v: 0.3 }) })), no({ t: [0, -0.44, 0.03] }, no({ r: [PI / 2, 0, 0], g: uma('meda', () => torno([[0, -0.035], [0.17, -0.035], [0.19, 0], [0.17, 0.035], [0.14, 0.02], [0, 0.02]], { seg: 40 })), m: OURO }), no({ g: ESTRELA(), m: lustro('#FFE08A'), s: [0.095, 0.095, 0.09], t: [0, 0, 0.025] })));
    return { f: [no({ g: anelP(q, 0.012, 0.035), m: mat(MAG, { d: '#2D6BEA', p: 7, z: [2, 0, 0, 0], r: 0.5 }) }), n], anima: t => (n.r = [0, 0.25 * sen(t * 1.7), 0.1 * sen(t * 2.1)]) };
  });
  pesc('colar', 'Colar de flores', q => {
    const C = [CORAL, AMAR, '#FFFFFF', '#FF7FB0', '#8E7BFF'],
      N = 18;
    const P = Array.from({ length: 361 }, (_, i) => { const a = (i / 360) * TAU; return [pt(sen(a), q.n) * (q.a + 0.05), pt(cos(a), q.n) * (q.b + 0.05), 0]; });
    for (let i = 1; i < 361; i++) P[i][2] = P[i - 1][2] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    return Array.from({ length: N }, (_, i) => {
      const k = P.findIndex(p => p[2] >= (i / N) * P[360][2]),
        [x, z] = P[k],
        A = P[(k + 359) % 360],
        B = P[(k + 1) % 360];
      return no({ t: [x, q.y - (0.05 * z) / (q.b + 0.05), z], r: [0, Math.atan2(-(B[1] - A[1]), B[0] - A[0]), 0] }, no({ r: [PI / 2 - 0.15, 0, 0], s: 0.135 * (0.65 + 0.35 * q.k) }, flor(C[i % 5], i % 5 === 1 ? CORAL : AMAR, 5)));
    });
  });
  pesc('bandana', 'Bandana', q => {
    const m = mat(CORAL, { d: '#FFFFFF', p: 0, r: 0.7, v: 0.05, f: 0.3 }),
      w = 0.62 * q.a + 0.08,
      zf = x => pt(Math.sqrt(Math.max(0, 1 - (Math.abs(x) / (q.a + 0.06)) ** 2)), 2) * (q.b + 0.06) + 0.03,
      n = no({ g: pano((u, v) => { const x = u * w * (1 - v * 0.96), z0 = zf(x); return [x, q.y + 0.05 - v * 0.5 * q.k - 0.02, z0 + 0.05 * sen(v * 2.6)]; }, 22, 16, 0.02), m }),
      bol = [[-0.3, -0.06], [0, -0.05], [0.3, -0.06], [-0.15, -0.18], [0.15, -0.18], [0, -0.31]].map(([x, y]) => esf(pano_('#FFFFFF'), [x * q.k, q.y + y * q.k + 0.01, zf(x * q.k) + 0.05 * sen((0.05 - y) * 5) + 0.012], [0.036, 0.036, 0.016]));
    return [no({ g: anelP(q, 0.03, 0.06), m }), n, bol];
  });
  pesc('guizo', 'Coleira com guizo', q => {
    const g = no({ t: [0, q.y - 0.05, q.b + 0.06] }, esf(OURO, [0, -0.1, 0.03], 0.115), no({ g: uma('guiA', () => volta(0.116, 0.116, 0.014, { n: 32, seg: 8 })), m: OURO, t: [0, -0.1, 0.03] }), esf(mat('#3A2230'), [0, -0.165, 0.115], [0.03, 0.03, 0.02]), esf(OURO, [0, 0.0, 0.02], 0.035));
    return { f: [no({ g: anelP(q, 0.022, 0.052), m: plast('#E5283F', { r: 0.45 }) }), g], anima: t => (g.r = [0.1 * sen(t * 3.1), 0, 0.24 * sen(t * 2.6)]) };
  });

  /* ---------- Roupas: uma casca com a forma do corpo, um pouco maior ---------- */
  const casca = (r, y0, y1, d, N = 72, H = 22) => {
    const g = pano((u, v) => {
        const a = u * PI,
          y = mistura(y0, y1, v);
        if (r.contorno) {
          const c = r.contorno(a, y) + d;
          return [sen(a) * c, y, cos(a) * c];
        }
        const R = r.massa.R(y),
          n = r.massa.n || 2;
        return [pt(sen(a), n) * (R[0] + d), y, pt(cos(a), n) * (R[1] + d) + (r.massa.dz || 0)];
      }, N, H, 0.004);
    /* os dois lados da emenda precisam da mesma normal */
    return g;
  };
  const roupa = (id, n, monta) => novo('rou', id, n, e => ({ pecas: [[no({}, monta(e.roupa, e)), e.roupa.no]] }));
  const barra = (r, y, d, f, m) => { if (r.contorno) return no({ g: tubo(Array.from({ length: 73 }, (_, i) => { const a = (i / 72) * TAU, c = r.contorno(a, y) + d; return [sen(a) * c, y, cos(a) * c]; }), f, { suave: false, anel: true, seg: 10 }), m }); const R = r.massa.R(y); return no({ t: [0, 0, r.massa.dz || 0], g: anelP({ a: R[0], b: R[1], y, n: r.massa.n || 2 }, d, f, { seg: 10 }), m }); };
  const naFrente = (r, x, y, d) => r.massa.Z(x, y) + d;
  roupa('listrada', 'Camiseta listrada', r => [no({ g: casca(r, r.y0, r.y1, 0.026), m: pano_('#FFFFFF', { d: MARINHO, p: 1, z: [7.5, 0.1, 0.46, 0], r: 0.7, f: 0.2 }) }), barra(r, r.y0, 0.022, 0.028, pano_(MARINHO)), barra(r, r.y1, 0.022, 0.024, pano_(MARINHO))]);
  roupa('moletom', 'Moletom', r => {
    const m = pano_('#7B63E8', { f: 0.5 }),
      m2 = pano_('#5B45C4', { p: 7, z: [44, 0, 0, 0], f: 0.4 }),
      h = r.y0 - r.y1,
      yb = mistura(r.y0, r.y1, 0.62);
    return [no({ g: casca(r, r.y0, r.y1, 0.034), m }), barra(r, r.y0, 0.04, 0.06, m), barra(r, r.y1, 0.026, 0.045, m2), no({ g: pano((u, v) => { const w = 0.3 * r.massa.R(yb)[0] * (0.72 + 0.5 * v), x = u * w, y = yb + h * 0.2 - v * h * 0.42; return [x, y, naFrente(r, x, y, 0.06)]; }, 16, 10, 0.02), m: pano_('#6A52D6', { f: 0.4 }) }), [-1, 1].map(L => { const x = L * 0.13 * r.massa.R(r.y0)[0]; return [no({ g: tubo([[x, r.y0, naFrente(r, x, r.y0, 0.09)], [x * 1.2, r.y0 - h * 0.16, naFrente(r, x, r.y0 - h * 0.16, 0.085)], [x * 1.1, r.y0 - h * 0.32, naFrente(r, x, r.y0 - h * 0.32, 0.08)]], 0.016, { n: 10, seg: 6 }), m: pano_('#FFFFFF') }), esf(pano_('#FFFFFF'), [x * 1.1, r.y0 - h * 0.33, naFrente(r, x, r.y0 - h * 0.33, 0.08)], 0.026)]; })];
  });
  roupa('jardineira', 'Jardineira', r => {
    const m = pano_('#2F66C8', { r: 0.75, f: 0.25 }),
      c = pano_('#FFD27A'),
      h = r.y0 - r.y1,
      ym = r.y0 - h * 0.42,
      R = r.massa.R(ym)[0];
    return [no({ g: casca(r, ym, r.y1, 0.032), m }), barra(r, ym, 0.03, 0.026, c), no({ g: pano((u, v) => { const x = u * R * 0.42 * (0.9 + 0.1 * v), y = mistura(r.y0 + 0.01, ym - 0.02, v); return [x, y, naFrente(r, x, y, 0.045)]; }, 16, 10, 0.022), m }), [-1, 1].map(L => [esf(OURO, [L * R * 0.32, r.y0 - 0.045, naFrente(r, R * 0.32, r.y0 - 0.045, 0.075)], [0.042, 0.042, 0.022]), no({ g: tubo(Array.from({ length: 9 }, (_, i) => { const y = r.y0 - 0.03 + 0.0 * i, a = Math.asin(0.32) + (i / 8) * 1.45, Q = r.massa.R(y), n = r.massa.n || 2; return [L * pt(sen(a), n) * (Q[0] + 0.035), y + 0.03 * sen((i / 8) * 1.5), pt(cos(a), n) * (Q[1] + 0.035) + (r.massa.dz || 0)]; }), 0.03, { n: 20, seg: 8 }), m })]), no({ g: pano((u, v) => { const x = u * R * 0.2, y = mistura(r.y0, ym, 0.5) - v * h * 0.2; return [x, y, naFrente(r, x, y, 0.07)]; }, 10, 6, 0.015), m: pano_('#4A83E4') })];
  });
  roupa('jaleco', 'Jaleco', r => {
    const m = pano_('#FFFFFF', { d: '#DCE7F8', r: 0.65, f: 0.15 }),
      h = r.y0 - r.y1,
      azul = plast('#2D6BEA');
    return [no({ g: casca(r, r.y0, r.y1, 0.03), m }), no({ g: casca(r, r.y0 + 0.004, mistura(r.y0, r.y1, 0.45), 0.022), m }), barra(r, r.y1, 0.024, 0.02, m), no({ g: pano((u, v) => { const w = r.massa.R(r.y0)[0] * 0.24 * (1 - v * 0.98), x = u * w, y = r.y0 + 0.01 - v * h * 0.55; return [x, y, naFrente(r, x, y, 0.044)]; }, 12, 12, 0.008), m: pano_(TEAL) }), [-1, 1].map(L => no({ g: pano((u, v) => { const k = r.massa.R(r.y0)[0], x = L * k * mistura(0.24 + 0.1 * (u + 1) * (1 - v) * 0.9, 0.01, v), y = r.y0 + 0.015 - v * h * 0.58; return [x, y, naFrente(r, x, y, 0.058)]; }, 8, 12, 0.016), m: pano_('#EAF1FC', { dois: 1 }) })), [0.68, 0.9].map(k => esf(azul, [0, r.y0 - h * k, naFrente(r, 0, r.y0 - h * k, 0.045)], [0.032, 0.032, 0.018])), no({ t: [r.massa.R(r.y0 - h * 0.4)[0] * 0.5, r.y0 - h * 0.42, naFrente(r, r.massa.R(r.y0 - h * 0.4)[0] * 0.5, r.y0 - h * 0.42, 0.05)], r: [0, 0.45, 0], g: bloco([0.075, 0.045, 0.014], 4, 20), m: azul })];
  });

  /* ---------- Costas ---------- */
  const costas = (id, n, monta) => novo('cos', id, n, e => { const c = monta(e.cost, e); return { pecas: [[no({}, c.f || c), c.no || e.cost.no]], anima: c.anima }; });
  costas('capa', 'Capa de herói', (q, e) => {
    const p = e.pesc,
      robo = !!e.p.tronco,
      alto = robo ? 0.05 : 0.5,
      m = pano_('#F5304A', { d: '#C3153F', p: 6, z: [-0.8, 0, 0, 0], r: 0.6, v: 0.15, f: 0.4, e: 0.16 }),
      raio = y => (robo ? [p.a, p.b] : e.m.R(Math.max(y, (e.m.base ?? -0.9) + 0.12)).map((v, i) => Math.max(v, (i ? p.b : p.a) * 0.9))),
      n = no({ t: [0, p.y + 0.12, 0], g: pano((u, v) => {
        v = lim(v, 0, 1);
        const a = PI + u * mistura(1.62, 1.3, v),
          y = mistura(alto * (1 - Math.min(1, u * u)) ** 1.5, -(p.y + 1.42), v),
          R = raio(y + p.y + 0.12),
          dob = 1 + 0.05 * sen(u * 14) * v;
        return [pt(sen(a), p.n) * (R[0] + 0.07 + 0.42 * v ** 0.7) * dob, y, pt(cos(a), p.n) * (R[1] + 0.07 + 0.16 * v) * dob];
      }, 64, 28, 0.018), m, o: [2, 0.1, 3.2, 0, 1.2] });
    return { no: p.no, f: [n, no({ g: anelP({ ...p, y: p.y + 0.12 }, 0.035, 0.05), m: pano_('#C3153F') }), no({ t: [0, p.y + 0.11, p.b + 0.075], s: 0.1 }, no({ g: ESTRELA(), m: OURO }))], anima: t => (n.o = [2, 0.13, 3.2, t * 2.8, 1.3]) };
  });
  costas('mochila', 'Mochila', (q, e) => {
    const w = q.w,
      m = plast('#FFC43D', { r: 0.55, v: 0.3, f: 0.2 }),
      t = plast('#24439A', { r: 0.6, v: 0.2 }),
      tr = q.no === e.p.tronco,
      mm = tr ? e.roupa.massa : e.m;
    return [
      no({ t: [0, q.y + 0.02, q.z - 0.18], g: bloco([w * 1.12, 0.46 * (tr ? 0.8 : 1), 0.26], 3.4, 40), m }),
      no({ t: [0, q.y + (tr ? 0.3 : 0.4), q.z - 0.18], g: bloco([w * 1.05, 0.12, 0.27], 3, 30), m: t }),
      no({ t: [0, q.y + (tr ? 0.42 : 0.52), q.z - 0.18], r: [PI / 2, 0, 0], g: volta(0.13, 0.1, 0.03, { n: 28, seg: 8 }), m: t }),
      [-1, 1].map(L => [no({ t: [L * w * 1.13, q.y - 0.12, q.z - 0.14], g: bloco([0.12, 0.24, 0.2], 3, 24), m: t }), no({ g: tubo(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * PI, y = q.y + cos(a) * (tr ? 0.22 : 0.36), x = mm.R(q.y)[0] * 0.64, z = mm.Z(x, y); return [L * (x + 0.02), y, i === 0 || i === 12 ? q.z * 0.4 : z + 0.035]; }), 0.045, { n: 30, seg: 10 }), m: t })])
    ];
  });
  costas('asas', 'Asas', (q, e) => {
    const m = pano_('#FFFFFF', { d: '#BFE3FF', r: 0.6, f: 0.6, s: 0.9 }),
      A = [-1, 1].map(L => no({ t: [L * q.w * 0.62, q.y + 0.1, q.z * 0.9 - 0.04] }, [[0.98, 0.62, 0.2, 0], [0.86, 0.3, 0.175, 0.02], [0.68, 0.02, 0.15, 0.04], [0.48, -0.24, 0.12, 0.06]].map(([l, a, r, z]) => esf(m, [L * cos(a) * l * 0.62, sen(a) * l * 0.62, -z], [l * 0.62, r, 0.07], { r: [0, 0, L * a] })), esf(m, [L * 0.16, 0.06, 0.03], [0.26, 0.2, 0.09], { r: [0, 0, L * 0.4] })));
    return { f: A, anima: t => A.forEach((n, i) => (n.r = [0, (i ? 1 : -1) * (0.18 + 0.38 * sen(t * 3.2)), (i ? 1 : -1) * 0.12 * sen(t * 3.2 - 0.6)])) };
  });
  costas('jato', 'Mochila a jato', (q, e) => {
    const x = q.w * 1.06 + 0.04,
      fogos = [],
      T = [-1, 1].map(L => { const f = no({ t: [0, -0.52, 0], g: uma('fogoJ', () => torno([[0, -1], [0.3, -0.7], [0.85, -0.2], [0.7, 0], [0, 0.02]], { seg: 24, suave: 16 })), m: mat('#FFE27A', { d: '#FF5A1F', luz: 1, e: 1.1, a: 1, z: [-1, -0.05, 1, 0], op: 0.7 }), s: [0.13, 0.5, 0.13], o: [3, 0.18, 8, 0, 0] }); fogos.push(f); return no({ t: [L * x, q.y + 0.02, q.z * 0.62 - 0.1], r: [0, 0, L * 0.08] }, no({ g: uma('tanque', () => torno([[0, -0.42], [0.15, -0.4], [0.2, -0.3], [0.2, 0.22], [0.15, 0.36], [0, 0.42]], { seg: 36, suave: 28 })), m: plast('#F4F7FF') }), no({ g: uma('tanF', () => torno([[0.205, 0.02], [0.205, 0.12]], { seg: 36 })), m: plast(MAG), s: [1.02, 1, 1.02] }), no({ g: uma('tanB', () => torno([[0.14, -0.54], [0.17, -0.54], [0.12, -0.38], [0, -0.36]], { seg: 28 })), m: lustro('#9FB3D9') }), f); });
    return { f: [T, no({ t: [0, q.y, q.z - 0.06], g: bloco([x * 0.9, 0.1, 0.1], 3, 24), m: plast('#22346E') })], anima: t => fogos.forEach((f, i) => { f.o = [3, 0.18, 8, t * 9 + i, 0]; f.s = [0.13, 0.36 + 0.1 * sen(t * 19 + i * 2) + 0.12 * Math.max(0, sen(t * 1.8)), 0.13]; }) };
  });
  costas('baloes', 'Balões', (q, e) => {
    const alt = Math.min(1.3, e.T.topo + 0.12),
      B = [['#FF5C7A', 0.86, 0.12, 0.27], [AMAR, 1.24, -0.14, 0.24], ['#4C8DF6', 0.64, 0.42, 0.25]].map(([c, x, y, r]) => no({ t: [q.w * 0.3, q.y, q.z - 0.05], a: [x + q.w - 0.75, alt - q.y + y - 0.15, -0.25], rr: r, c }));
    B.forEach(n => {
      const [x, y, z] = n.a.map((v, i) => v - (i ? 0 : q.w * 0.3));
      n.f.push(no({ g: tubo([[0, 0, 0], [x * 0.55, y * 0.42, z * 0.6], [x, y - n.rr * 1.1, z]], 0.011, { n: 20, seg: 6 }), m: mat('#EAF1FF', { r: 0.6 }) }), no({ t: [x, y, z] }, no({ g: uma('balao', () => torno([[0, -1.16], [0.1, -1.1], [0.4, -0.86], [0.86, -0.2], [0.88, 0.32], [0.56, 0.8], [0, 0.98]], { seg: 36, suave: 28 })), m: mat(n.c, { r: 0.12, v: 1, s: 1 }), s: n.rr }), no({ g: uma('balaoN', () => torno([[0.12, -1.28], [0.02, -1.14], [0, -1.12]], { seg: 16 })), m: mat(n.c, { r: 0.3, v: 0.7 }), s: n.rr })));
    });
    return { f: B, anima: t => B.forEach((n, i) => (n.r = [0.04 * sen(t * 1.1 + i), 0, 0.055 * sen(t * 1.3 + i * 1.9)])) };
  });

  /* ---------- Efeitos: giram ou sobem em volta do personagem ---------- */
  const efeito = (id, n, N, peca, move) => novo('efe', id, n, () => { const P = Array.from({ length: N }, (_, i) => no({ solto: 1 }, peca(i))); return { pecas: [[no({}, P), 'raiz']], anima: t => P.forEach((p, i) => move(p, i, t, i / N)) }; });
  const orbita = (y0, R, v, s) => (p, i, t, k) => { const a = k * TAU + t * v; p.t = [sen(a) * R, y0 - 0.62 * cos(a) + 0.12 * sen(a * 2 + i * 1.3), cos(a) * R * 0.85]; p.r = [0.2, t * 1.4 + i, 0.15 * sen(t + i)]; p.s = s * (0.85 + 0.2 * sen(t * 2 + i * 2)); };
  const lado = i => (i % 2 ? 1 : -1) * (0.98 + 0.42 * ((i * 0.618) % 1)),
    prof = i => 0.55 * sen(i * 2.4);
  const sobe = (R, v, s) => (p, i, t, k) => { const q = (t * v + k) % 1; p.t = [lado(i) * (R / 1.3) + 0.08 * sen(t * 1.8 + i), -1.35 + q * 2.8, prof(i)]; p.r = [0, 0.6 * sen(t + i), 0.2 * sen(t * 1.4 + i)]; p.s = s * (0.7 + 0.5 * ((i * 0.37) % 1)) * Math.min(1, q * 8, (1 - q) * 8); };
  efeito('estrelas', 'Estrelas', 8, i => no({ g: ESTRELA(), m: mat(i % 3 ? '#FFD34F' : '#FFFFFF', { r: 0.25, v: 0.9, e: 0.25, s: 0.6, semsom: 1 }) }), orbita(0.1, 1.42, 0.45, 0.13));
  efeito('coracoes', 'Corações', 8, i => no({ g: CORACAO(), m: mat(i % 2 ? '#FF4F87' : '#FF8FB2', { r: 0.18, v: 1, s: 1, semsom: 1 }) }), sobe(1.28, 0.16, 0.15));
  efeito('bolhas', 'Bolhas de sabão', 10, i => esf(mat(['#D9F2FF', '#FFE3F4', '#E3FFF6'][i % 3], { r: 0.04, v: 1, a: 0.12, semsom: 1 }), [0, 0, 0], 1), sobe(1.3, 0.13, 0.15));
  efeito('faiscas', 'Faíscas', 16, i => esf(mat(i % 2 ? '#4DF5DA' : '#FFF3B8', { e: 1.4, r: 0.6, v: 0, semsom: 1 }), [0, 0, 0], 1), (p, i, t, k) => { const q = (t * 0.45 + k * 3.7) % 1, y = -0.9 + ((i * 0.43) % 1) * 2.2; p.t = [lado(i), y + q * 0.35, prof(i)]; p.s = 0.05 * sen(q * PI) ** 2; });
  efeito('folhas', 'Folhas ao vento', 9, i => no({ g: uma('folha', () => pano((u, v) => { const w = sen(Math.min(1, v * 1.04) * PI) ** 0.8 * 0.46; return [u * w, 1 - v * 2, 0.22 * Math.abs(u) * w * 2 - 0.12 * sen(v * PI)]; }, 12, 18, 0.03)), m: mat(['#49C97A', '#A6DB4F', '#FFB347'][i % 3], { r: 0.5, v: 0.3, s: 1, semsom: 1 }) }), (p, i, t, k) => { const q = (t * 0.15 + k) % 1, a = t * 1.5 + i * 1.7; p.t = [lado(i) + 0.16 * sen(a), 1.4 - q * 2.7, prof(i)]; p.r = [0.7 * sen(a), 0.7 * cos(a + i), 0.9 * sen(a + 0.8) + i]; p.s = 0.17 * Math.min(1, q * 8, (1 - q) * 8); });
  efeito('tokens', 'Tokens', 9, i => no({}, no({ g: uma('tok', () => bloco([1, 0.72, 0.5], 4, 28)), m: plast(['#0BCDB4', '#4C8DF6', AMAR, '#FF7FB0'][i % 4], { semsom: 1 }) }), [-0.4, 0, 0.4].slice(0, 1 + (i % 3)).map((x, k, l) => esf(plast('#FFFFFF', { semsom: 1 }), [x - (l.length === 1 ? -0.4 : l.length === 2 ? -0.2 : 0), 0, 0.5], [0.13, 0.13, 0.07]))), orbita(0.0, 1.45, 0.4, 0.13));
  novo('efe', 'anel', 'Anel de luz', () => { const A = [0, 1].map(i => no({ solto: 1, g: uma('anelL', () => volta(1, 1, 0.022, { n: 80, seg: 8 })), m: mat(i ? '#8E7BFF' : '#4DF5DA', { e: 1.3, r: 0.5, v: 0, semsom: 1 }) })); return { pecas: [[no({}, A), 'raiz']], anima: t => A.forEach((n, i) => { n.s = 1.5; n.t = [0, 0.05 + (i ? 0.5 : -0.5) * sen(t * 0.9), 0]; n.r = [0.34 + 0.12 * sen(t * 0.7 + i), 0, (i ? -1 : 1) * 0.2]; n.br = 0.8 + 0.3 * sen(t * 3 + i * 2); }) }; });
  novo('efe', 'confete', 'Confete', () => { const C = ['#FF5C7A', AMAR, TEAL, '#4C8DF6', '#FFFFFF', '#8E7BFF'], P = Array.from({ length: 26 }, (_, i) => no({ solto: 1, g: uma('conf', () => bloco([1, 0.6, 0.07], 6, 12)), m: mat(C[i % 6], { r: 0.4, v: 0.4, semsom: 1 }) })); return { pecas: [[no({}, P), 'raiz']], anima: t => P.forEach((p, i) => { const q = (t * (0.13 + 0.05 * ((i * 0.37) % 1)) + i * 0.137) % 1, L = i % 3 ? lado(i) : 0.7 * sen(i * 1.3); p.t = [L + 0.1 * sen(t * 2 + i), 1.5 - q * 2.95, i % 3 ? prof(i) : -0.85]; p.r = [t * 2.4 + i, t * 1.9 + i * 2, i]; p.s = 0.075 * Math.min(1, q * 10, (1 - q) * 10); }) }; });

  /* ---------- Fundos: desenhados em 2D, atrás do personagem. s é o lado ---------- */
  const deg = (x, s, a, b, cx = 0.5, cy = 0.36, r = 0.82) => { const g = x.createRadialGradient(s * cx, s * cy, 0, s * cx, s * cy, s * r); a = [].concat(a, b); a.forEach((c, i) => g.addColorStop(i / (a.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, s, s); },
    vert = (x, s, l) => { const g = x.createLinearGradient(0, 0, 0, s); l.forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fillRect(0, 0, s, s); },
    disco = (x, X, Y, r, c, a = 1) => { x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.globalAlpha = 1; },
    halo = (x, X, Y, r, c) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, c); g.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); },
    morro = (x, s, y, h, f, fase, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, s); for (let i = 0; i <= 40; i++) { const u = i / 40; x.lineTo(u * s, s * (y - h * (0.5 + 0.5 * sen(u * f + fase)))); } x.lineTo(s, s); x.fill(); };
  const fundo = (id, n, amb, f) => L.push({ lugar: 'fun', id: 'fun-' + id, n, amb, pinta: f });
  fundo('menta', 'Menta', '#a5e8da', (x, s) => deg(x, s, '#D6FBF1', '#4FC9B2'));
  fundo('coral', 'Coral', '#ff9a86', (x, s) => deg(x, s, '#FFC2A6', '#F0566B'));
  fundo('lilas', 'Lilás', '#a596f0', (x, s) => deg(x, s, '#C9BEFF', '#6A4FD8'));
  fundo('sol', 'Amarelo-sol', '#ffd77a', (x, s) => { deg(x, s, '#FFE79A', '#F7A62B'); x.save(); x.translate(s / 2, s * 0.46); x.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 12; i++) { x.rotate(TAU / 12); x.beginPath(); x.moveTo(0, 0); x.lineTo(-s * 0.1, -s); x.lineTo(s * 0.1, -s); x.fill(); } x.restore(); halo(x, s / 2, s * 0.46, s * 0.5, 'rgba(255,240,190,.75)'); });
  fundo('espaco', 'Espaço', '#4a4fb8', (x, s) => { deg(x, s, ['#3A2C8C', '#141650'], '#03051F', 0.7, 0.25, 1); halo(x, s * 0.22, s * 0.7, s * 0.42, 'rgba(214,60,160,.32)'); halo(x, s * 0.8, s * 0.3, s * 0.4, 'rgba(60,150,255,.35)'); for (let i = 0; i < 90; i++) disco(x, ((i * 0.754877) % 1) * s, ((i * 0.569840) % 1) * s, s * (0.0018 + 0.0045 * ((i * 0.317) % 1) ** 3), '#fff', 0.4 + 0.6 * ((i * 0.71) % 1)); disco(x, s * 0.83, s * 0.2, s * 0.075, '#F3C77A'); halo(x, s * 0.8, s * 0.17, s * 0.08, 'rgba(255,255,255,.4)'); });
  fundo('mar', 'Fundo do mar', '#3fa0dc', (x, s) => { vert(x, s, [[0, '#5FD0F2'], [0.45, '#1B83C9'], [1, '#07336F']]); x.save(); x.globalAlpha = 0.16; x.fillStyle = '#fff'; [[0.1, 0.12, 0.3], [0.34, 0.1, 0.24], [0.62, 0.13, 0.3], [0.86, 0.08, 0.2]].forEach(([a, w, k]) => { x.beginPath(); x.moveTo(s * a, 0); x.lineTo(s * (a + w), 0); x.lineTo(s * (a + w - k * 0.2), s * 0.9); x.lineTo(s * (a - k), s * 0.9); x.fill(); }); x.restore(); morro(x, s, 0.92, 0.07, 7, 1, '#0B4B86'); morro(x, s, 0.97, 0.06, 5, 3, '#E9C98A'); [[0.09, 0.4], [0.17, 0.27], [0.9, 0.46], [0.82, 0.3]].forEach(([a, h], k) => { x.strokeStyle = ['#0FA088', '#15C09F'][k % 2]; x.lineWidth = s * 0.028; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i <= 14; i++) x.lineTo(s * (a + 0.018 * sen(i * 0.8 + k)), s * (0.97 - (h * i) / 14)); x.stroke(); }); });
  fundo('entardecer', 'Entardecer', '#ff9e7a', (x, s) => { vert(x, s, [[0, '#3B2E8C'], [0.35, '#B4408C'], [0.62, '#FF8A5C'], [0.8, '#FFD27A']]); halo(x, s * 0.5, s * 0.66, s * 0.45, 'rgba(255,230,150,.7)'); disco(x, s * 0.5, s * 0.66, s * 0.17, '#FFF0B8'); morro(x, s, 0.82, 0.13, 6, 0.4, '#7A3480'); morro(x, s, 0.9, 0.11, 8, 2.2, '#4A2468'); morro(x, s, 0.98, 0.08, 5, 4, '#2A1650'); });
  fundo('floresta', 'Floresta', '#7fcf9a', (x, s) => { vert(x, s, [[0, '#D8F5C9'], [0.6, '#7BCB9A'], [1, '#2C7F63']]); halo(x, s * 0.7, s * 0.15, s * 0.5, 'rgba(255,250,200,.8)'); const P = (c, y, h, n, f) => { x.fillStyle = c; for (let i = 0; i < n; i++) { const X = s * ((i + f) / n), H = s * h * (0.8 + 0.4 * ((i * 0.63 + f) % 1)); for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(X, s * y - H * (0.45 + k * 0.28)); const w = H * (0.36 - k * 0.075), b = s * y - H * k * 0.25; x.lineTo(X + w, b); x.lineTo(X - w, b); x.fill(); } } }; P('#8FD3A4', 0.84, 0.42, 8, 0.2); P('#4FAE83', 0.93, 0.44, 6, 0.6); morro(x, s, 0.93, 0.05, 5, 1, '#3E9A72'); P('#1F7357', 1.02, 0.4, 5, 0.05); });
  fundo('cidade', 'Cidade à noite', '#5a66c8', (x, s) => { vert(x, s, [[0, '#0B1548'], [0.55, '#33308E'], [1, '#C0529A']]); disco(x, s * 0.78, s * 0.2, s * 0.08, '#FFF2C4'); halo(x, s * 0.78, s * 0.2, s * 0.24, 'rgba(255,242,196,.35)'); const P = (c, l, w, y) => { for (let i = 0; i < 12; i++) { const h = y + 0.26 * ((i * 0.618 + y) % 1), X = (i / 11) * s * 1.05 - s * 0.05; x.fillStyle = c; x.fillRect(X, s * (1 - h), s * w, s * h); x.fillStyle = l; for (let a = 0; a < 3; a++) for (let b = 0; b < 9; b++) if (((i * 7 + a * 5 + b * 3) % 5) < 2) x.fillRect(X + s * (0.014 + a * 0.025), s * (1 - h + 0.03 + b * 0.045), s * 0.014, s * 0.02); } }; P('#2A2A78', 'rgba(255,220,140,.45)', 0.09, 0.3); P('#14164C', 'rgba(255,214,120,.95)', 0.088, 0.14); });
  fundo('circuito', 'Circuito', '#2fae9e', (x, s) => { deg(x, s, '#0E6C74', '#041C3C'); x.strokeStyle = 'rgba(77,245,218,.42)'; x.lineWidth = s * 0.008; x.lineJoin = 'round'; for (let i = 0; i < 14; i++) { const L = i % 2 ? 1 : -1, y = s * (0.05 + (i / 14) * 0.95), k = s * (0.12 + 0.2 * ((i * 0.618) % 1)), X = L > 0 ? s : 0, d = s * 0.06 * (i % 3 ? 1 : -1); x.beginPath(); x.moveTo(X, y); x.lineTo(X - L * k * 0.5, y); x.lineTo(X - L * (k * 0.5 + Math.abs(d)), y + d); x.lineTo(X - L * (k + Math.abs(d)), y + d); x.stroke(); disco(x, X - L * (k + Math.abs(d)), y + d, s * 0.013, '#4DF5DA'); } });
  fundo('bolinhas', 'Bolinhas', '#ff8fb8', (x, s) => { deg(x, s, '#FFB6D0', '#EE4F8C'); for (let a = 0; a < 9; a++) for (let b = 0; b < 9; b++) disco(x, s * (a / 8 + (b % 2 ? 1 / 16 : 0)), s * (b / 8), s * 0.022, '#fff', 0.42); });
  fundo('caderno', 'Folha de caderno', '#c4d6f2', (x, s) => { x.fillStyle = '#FBFCFF'; x.fillRect(0, 0, s, s); x.strokeStyle = '#C3D7F5'; x.lineWidth = s * 0.006; for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(0, (s * i) / 12); x.lineTo(s, (s * i) / 12); x.moveTo((s * i) / 12, 0); x.lineTo((s * i) / 12, s); x.stroke(); } halo(x, s / 2, s * 0.5, s * 0.6, 'rgba(255,255,255,.7)'); x.fillStyle = '#FF7A8C'; x.fillRect(s * 0.115, 0, s * 0.008, s); });

  const POR = Object.fromEntries(L.map(a => [a.id, a]));
  return { L, LUGAR, POR, encaixes, deg };
})();
