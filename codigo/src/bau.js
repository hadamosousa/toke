/* Baú em 3D. BAU.figura(tipo) devolve uma figura no formato que BONECO.pinta e VIVO entendem.
   f.abre: 0 fechado, 1 aberto. f.treme: 0 a 1. f.luz: brilho que escapa pela fresta, 0 a 1. */
const BAU = (() => {
  const { no, mat, bloco, tubo, volta, esfera } = G3,
    { uma, esf } = BON;
  const COR = {
    faisca: { n: 'Baú Faísca', corpo: '#2F7BE0', faixa: '#FFC649', luz: '#FFE08A', amb: '#5f97e6' },
    neural: { n: 'Baú Neural', corpo: '#8C5BF0', faixa: '#3DF3D5', luz: '#8CFFEC', amb: '#8f7cf0' },
    quantico: { n: 'Baú Quântico', corpo: '#33459F', faixa: '#FFB02E', luz: '#FF9DF0', amb: '#7a6ad8' }
  };
  const L = 1.02,
    P = 0.66,
    Y = -0.18;
  const cria = tipo => {
    const c = COR[tipo] || COR.faisca,
      met = mat(c.faixa, { r: 0.24, m: 0.55, v: 0.8, s: 0.2, e: 0.12 }),
      cor = mat(c.corpo, { r: 0.34, v: 0.7, s: 0.4 }),
      luz = mat(c.luz, { e: 1.2, r: 0.5, v: 0, semsom: 1 }),
      cunha = mat('#070D2C', { r: 0.9, v: 0, s: 0 });
    /* base */
    const base = no(
      {},
      no({ g: uma('bauCaixa', () => bloco([L, 0.52, P], 7)), m: cor, t: [0, Y - 0.5, 0] }),
      [-0.66, 0.66].map(x => no({ g: uma('bauTira', () => bloco([0.1, 0.55, P + 0.035], 7)), m: met, t: [x, Y - 0.5, 0] })),
      no({ g: uma('bauPe', () => bloco([L + 0.05, 0.09, P + 0.05], 7)), m: met, t: [0, Y - 0.98, 0] }),
      no({ g: uma('bauFundo', () => bloco([L - 0.1, 0.03, P - 0.1], 7)), m: cunha, t: [0, Y + 0.045, 0] })
    );
    const dentro = mat(c.faixa, { e: 0.75, r: 0.6, v: 0, semsom: 1 });
    const brilho = no({ g: uma('bauLuz', () => bloco([L - 0.2, 0.05, P - 0.2], 5)), m: dentro, t: [0, Y + 0.05, 0] });
    /* tampa: gira na dobradiça de trás */
    const curvaT = r => Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI; return [0, Math.sin(a) * r, -Math.cos(a) * r]; });
    const tampa = no(
      { t: [0, Y + 0.02, -P] },
      no({ g: uma('bauTampa', () => bloco([L, 0.56, P], 3)), m: cor, t: [0, 0.02, P], s: [1, 0.86, 1] }),
      [-0.66, 0.66].map(x => no({ g: uma('bauArco', () => bloco([0.1, 0.6, P + 0.04], 3)), m: met, t: [x, 0.02, P], s: [1, 0.86, 1] }))
    );
    const joia = no(
      { t: [0, 0.0, P * 2 + 0.03] },
      no({ g: uma('bauFecho', () => bloco([0.2, 0.22, 0.07], 4)), m: met }),
      esf(luz, [0, 0.01, 0.07], [0.1, 0.1, 0.05])
    );
    tampa.f.push(joia);
    /* enfeite de cada raridade */
    const extra = [];
    if (tipo === 'neural') {
      const pt = [[-0.36, -0.3], [-0.14, -0.62], [0.16, -0.42], [0.38, -0.7]];
      pt.forEach(([x, y]) => extra.push(esf(luz, [x, Y + y, P + 0.0], [0.05, 0.05, 0.03])));
      extra.push(no({ g: uma('bauRede', () => tubo(pt.map(([x, y]) => [x, Y + y, P + 0.005]), 0.016, { suave: false, seg: 8 })), m: luz }));
    }
    const aneis =
      tipo === 'quantico'
        ? [0, 1].map(i => no({ g: uma('bauAnel', () => volta(1, 1, 0.02, { n: 72, seg: 8 })), m: mat(i ? '#FF9DF0' : '#7DE8FF', { e: 1.2, r: 0.5, v: 0, semsom: 1 }), solto: 1 }))
        : [];
    const sombra = no({ g: uma('chao', () => G3.pano((u, v) => [u, 0, v * 2 - 1], 2, 2, 0)), m: mat('#000000', { luz: 2, a: 0.6, dois: 1 }), t: [0, Y - 1.08, 0], s: [1.6, 1, 1.05], solto: 1, chao: 1 });
    const corpo = no({}, base, brilho, tampa, extra),
      raiz = no({}, no({ r: [0.1, -0.42, 0] }, corpo, aneis), sombra);
    const fig = {
      raiz,
      t0: 0,
      amb: c.amb,
      lado: 0,
      meio: -0.28,
      raio: 1.5,
      dist: 1.62 / Math.tan(G3.FOV / 2) + 0.6,
      abre: 0,
      treme: 0,
      luz: 0,
      fundo() {},
      anima(t) {
        const q = fig.treme,
          a = fig.abre;
        tampa.r = [-1.75 * a - 0.09 * q * Math.max(0, Math.sin(t * 38)), 0, 0];
        corpo.r = [0, 0.06 * q * Math.sin(t * 47), 0.075 * q * Math.sin(t * 41)];
        corpo.t = [0, 0.1 * q * Math.abs(Math.sin(t * 21)), 0];
        const v = Math.max(fig.luz, a);
        brilho.ve = v > 0.02;
        brilho.br = 0.7 + v * 0.5;
        joia.f[1].br = 0.75 + 0.35 * Math.sin(t * 2.6) + v;
        aneis.forEach((n, i) => {
          n.s = 1.3 + 0.1 * a;
          n.t = [0, Y - 0.35, 0];
          n.r = [0.42 * (i ? -1 : 1) + 0.12 * Math.sin(t * 0.8 + i), 0, (i ? -1 : 1) * 0.34];
          n.br = 0.8 + 0.3 * Math.sin(t * 3 + i * 2) + v * 0.6;
        });
      }
    };
    return fig;
  };
  return { COR, figura: cria };
})();
