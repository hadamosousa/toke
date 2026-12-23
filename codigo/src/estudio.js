/* Junta personagem, acessórios, fundo e câmera. BONECO.cria devolve uma figura pronta para pintar em qualquer instante. */
const BONECO = (() => {
  const limpa = look => Object.fromEntries(ACS.LUGAR.map(([k]) => [k, look && ACS.POR[look[k]] && ACS.POR[look[k]].lugar === k ? look[k] : '']));
  const cria = (av, look, humor = 'feliz') => {
    look = limpa(look);
    const d = BON.DEF[av] || BON.DEF[0],
      chapeu = !!look.cab && look.cab !== 'cab-laco',
      p = d.monta({ humor, chapeu, fone: !!look.ouv });
    p.comChapeu = chapeu;
    p.nome = d.n;
    if (chapeu && p.esconde) p.esconde.ve = false;
    const e = ACS.encaixes(p),
      extras = [];
    for (const [k] of ACS.LUGAR) {
      const a = ACS.POR[look[k]];
      if (!a || !a.monta) continue;
      const r = a.monta(e);
      for (const [n, onde] of r.pecas) (typeof onde === 'string' ? p[onde] : onde).f.push(n);
      if (r.anima) extras.push(r.anima);
    }
    const f = ACS.POR[look.fun];
    const fig = {
      raiz: p.raiz,
      d,
      t0: d.t0,
      amb: f ? f.amb : d.amb,
      anima(t, k = 1) {
        p.anima(t, k);
        for (const x of extras) x(t, k);
      },
      fundo: (x, s) => (f ? f.pinta(x, s) : ACS.deg(x, s, d.fundo[0], d.fundo[1]))
    };
    /* enquadramento: junta os cantos de vários instantes para nada sair do quadro durante a animação */
    let x0 = 0,
      x1 = 0,
      y0 = 9,
      y1 = -9;
    for (let i = 0; i < 9; i++) {
      fig.anima(d.t0 + i * 0.83);
      for (const [x, y, z] of G3.cantos(p.raiz)) {
        /* o que está mais perto da câmera aparece maior e, como ela olha de cima, mais baixo */
        const k = 1 + Math.max(0, z) * 0.05,
          b = y * k - z * 0.07;
        x0 = Math.min(x0, x * k);
        x1 = Math.max(x1, x * k);
        y0 = Math.min(y0, b);
        y1 = Math.max(y1, b);
      }
    }
    if (p.raiz.f.some(n => n.m && n.m.luz === 2)) y0 = Math.min(y0, -1.66);
    if (look.efe) {
      x0 = Math.min(x0, -1.5);
      x1 = Math.max(x1, 1.5);
    }
    /* cauda ou balões de um lado só: a câmera anda um pouco para lá, sem descentralizar demais */
    fig.lado = Math.max(-0.22, Math.min(0.22, (x0 + x1) / 2));
    fig.olhar = p.anc.olhos.y;
    const m = Math.max((y1 - y0) / 2, x1 - fig.lado, fig.lado - x0) * 1.06;
    fig.meio = (y0 + y1) / 2;
    fig.raio = m;
    fig.dist = m / Math.tan(G3.FOV / 2) + 0.75;
    return fig;
  };
  const GUARDA = new Map(),
    /* figura pronta, guardada para não remontar as mesmas formas */
    figura = (av, look, humor) => {
      const k = av + JSON.stringify(limpa(look)) + (humor || '');
      let f = GUARDA.get(k);
      if (f) GUARDA.delete(k);
      else f = cria(av, look, humor);
      GUARDA.set(k, f);
      if (GUARDA.size > 40) GUARDA.delete(GUARDA.keys().next().value);
      return f;
    };
  /* o Toke solto das telas: sem fundo, sem sombra no chão, sempre no mesmo enquadramento de 100 × 108 */
  const solto = humor => {
    const f = figura(0, {}, humor);
    f.raiz.f.forEach(n => n.m && n.m.luz === 2 && (n.ve = false));
    /* cabe o braço aberto; os pés ficam na mesma linha em todos os humores */
    f.meio = 0.17;
    f.lado = 0;
    f.dist = 1.7 / Math.tan(G3.FOV / 2) + 0.4;
    return f;
  };
  /* pinta no contexto x, no retângulo (0, 0, w, hh). ss é a superamostragem; perto > 1 aproxima da cabeça */
  const pinta = (x, w, fig, t, { hh = w, fundo = true, giro = 0, ss = 1, k = 1, y = 0, perto = 1, foco, som = 1 } = {}) => {
    fig.anima(t, k);
    fig.raiz.r = [0, giro, 0];
    fig.raiz.t = [0, y, 0];
    const W = Math.round(w * ss),
      H = Math.round(hh * ss),
      c = G3.pinta(fig.raiz, W, H, { alvo: [fig.lado, foco ?? fig.meio + (perto - 1) * fig.raio * 0.8, 0], dist: fig.dist / perto, amb: fig.amb, som });
    if (!c) return false;
    fundo ? fig.fundo(x, w) : x.clearRect(0, 0, w, hh);
    x.imageSmoothingQuality = 'high';
    x.drawImage(c, 0, 0, W, H, 0, 0, w, hh);
    return true;
  };
  return { cria, figura, solto, pinta, limpa };
})();

/* ---------- Retrato de quem estuda: uma imagem parada, usada em todas as telas ---------- */
const RETRATO_KEY = 'toke:retrato';
let RETRATO = null;
const chaveEu = () => DB.av + JSON.stringify(BONECO.limpa(DB.look)),
  temLook = l => Object.values(BONECO.limpa(l)).some(Boolean),
  srcEu = () => {
    const base = typeof RETRATOS === 'undefined' ? '' : RETRATOS.av[DB.av] || RETRATOS.av[0];
    if (!temLook(DB.look)) return base;
    const k = chaveEu();
    if (RETRATO && RETRATO.k === k) return RETRATO.u;
    try {
      const r = JSON.parse(localStorage.getItem(RETRATO_KEY));
      if (r && r.k === k && /^data:image\/(webp|png);base64,/.test(r.u)) return (RETRATO = r).u;
    } catch (_) {}
    /* desenha com a tela já montada e troca as imagens */
    clearTimeout(srcEu.t);
    srcEu.t = setTimeout(() => revela() && $$('img.eu').forEach(i => (i.src = RETRATO.u)), 60);
    return base;
  },
  revela = () => {
    const c = h('canvas');
    c.width = c.height = 288;
    try {
      const f = BONECO.figura(DB.av, DB.look);
      if (!BONECO.pinta(c.getContext('2d'), 288, f, f.t0, { ss: 2 })) return false;
      RETRATO = { k: chaveEu(), u: c.toDataURL('image/webp', 0.9) };
    } catch (e) {
      console.warn(e);
      return false;
    }
    try {
      localStorage.setItem(RETRATO_KEY, JSON.stringify(RETRATO));
    } catch (_) {}
    return true;
  },
  /* guarda a escolha e já deixa o retrato pronto, para nenhuma tela mostrar o personagem sem as peças */
  veste = v => {
    Object.assign(DB, v);
    if (temLook(DB.look) && G3.pronto()) revela();
  },
  /* <img> do perfil atual */
  avatarEu = () => `<img class="eu" src="${srcEu()}" alt="" width="288" height="288" draggable="false">`;

/* ---------- Figuras vivas: um relógio só, que descansa quando nada está à vista ---------- */
const VIVO = (() => {
  const L = new Set(),
    fila = [];
  let raf = 0,
    antes = 0,
    vez = 0,
    media = 16,
    peso = 0,
    quadro = 0;
  const olho = window.IntersectionObserver
    ? new IntersectionObserver(l => {
        l.forEach(e => e.target._vivo && (e.target._vivo.vis = e.isIntersecting));
        acorda();
      })
    : null;
  const acorda = () => {
    if (!raf && !document.hidden) raf = requestAnimationFrame(passo);
  };
  const desenha = (v, dt) => {
    const c = v.c,
      dpr = Math.min(2, devicePixelRatio || 1),
      w = Math.round(v.el.clientWidth * dpr * (peso > 3 && v.mestre ? 0.7 : 1)),
      hh = Math.round(w * v.prop);
    if (!w) return;
    if (c.width !== w || c.height !== hh) {
      c.width = w;
      c.height = hh;
    }
    v.t += dt;
    let y = 0;
    if (v.pulo != null) {
      v.pulo += dt;
      const q = v.pulo / 0.42;
      y = q < 1 ? 0.24 * Math.sin(q * Math.PI) : q < 1.6 ? 0.07 * Math.sin(((q - 1) / 0.6) * Math.PI) : 0;
      if (q > 1.6) v.pulo = null;
    }
    const ok = BONECO.pinta(c.getContext('2d'), w, v.fig, v.t, { hh, fundo: v.fundo, giro: v.giro, y, ss: v.mestre && peso < 2 && w < 420 ? 1.5 : 1, som: v.mestre || peso < 2 ? 1 : 0 });
    if (ok && !v.pronto) {
      v.pronto = true;
      v.el.classList.add('anda');
    }
  };
  const passo = now => {
    raf = 0;
    if (document.hidden) return;
    const bruto = now - antes,
      dt = Math.min(0.05, Math.max(0, bruto / 1000)),
      ini = performance.now();
    antes = now;
    quadro++;
    if (bruto < 400) media += (Math.max(bruto, 8) - media) * 0.08;
    /* aparelho lento: menos miniaturas por quadro, depois menos quadros */
    if (quadro % 24 === 0) {
      if (media > 26 && peso < 5) peso++;
      else if (media < 18 && peso > 0 && !G3.lento && quadro % 240 === 0) peso--;
    }
    const parado = calm();
    let vivos = 0;
    const mini = [];
    for (const v of L) {
      if (!v.el.isConnected) {
        if (v.viu) v.fim();
        continue;
      }
      v.viu = true;
      if (!v.vis) continue;
      if (parado) {
        if (v.sujo) desenha(v, 0);
        v.sujo = false;
        continue;
      }
      vivos++;
      v.acum = (v.acum || 0) + dt;
      if (!v.mestre) mini.push(v);
      else if (quadro % [1, 1, 1, 2, 2, 6][peso] === 0) {
        desenha(v, v.acum);
        v.acum = 0;
      }
    }
    const n = Math.min(mini.length, [4, 3, 2, 1, 0, 0][peso] || (mini.some(v => !v.pronto) ? 1 : 0));
    for (let i = 0; i < n; i++) {
      const v = mini[(vez + i) % mini.length];
      desenha(v, Math.min(0.2, v.acum));
      v.acum = 0;
    }
    vez += n;
    /* miniaturas paradas, uma ou mais por quadro enquanto couber */
    while (fila.length && performance.now() - ini < 9) {
      const f = fila.shift();
      f.c.isConnected && f.faz();
    }
    if (vivos || fila.length) acorda();
  };
  document.addEventListener('visibilitychange', () => {
    antes = performance.now();
    acorda();
  });
  /* põe uma tela viva por cima da imagem parada que já está em el */
  const poe = (el, o) => {
    if (!G3.pronto()) return null;
    if (G3.lento) peso = Math.max(peso, 5);
    const c = h('canvas', { 'aria-hidden': 'true' }),
      v = { el, c, vis: !olho, sujo: true, fundo: true, prop: 1, giro: 0, t: 0, mestre: true, ...o };
    v.t = v.fig.t0;
    v.muda = f => {
      v.t += f.t0 - v.fig.t0;
      v.fig = f;
      v.sujo = true;
      acorda();
    };
    v.pula = () => {
      if (calm()) return;
      v.pulo = 0;
      acorda();
    };
    v.fim = () => {
      L.delete(v);
      olho && olho.unobserve(el);
    };
    el.classList.add('vivo');
    el.append(c);
    el._vivo = v;
    L.add(v);
    olho && olho.observe(el);
    acorda();
    return v;
  };
  return {
    poe,
    enfileira(c, faz) {
      fila.push({ c, faz });
      acorda();
    },
    acorda,
    estado: () => ({ n: L.size, peso, media, rodando: !!raf })
  };
})();
/* o Toke em destaque: a imagem parada ganha vida quando o aparelho desenha em 3D */
/* a tela aparece primeiro, com a imagem parada; o 3D entra em seguida */
const depois = f =>
  setTimeout(() => {
    try {
      f();
    } catch (e) {
      console.warn(e);
    }
  }, 80);
const tokeVivo = (el, humor = 'feliz') => {
  calm() || depois(() => el.isConnected && VIVO.poe(el, { fig: BONECO.solto(humor), fundo: false, prop: 1.08 }));
  return el;
};
const euVivo = el => {
  depois(() => {
    const v = el.isConnected && VIVO.poe(el, { fig: BONECO.figura(DB.av, DB.look) });
    v && brinca(el, v);
  });
  return el;
};
/* arrastar gira; soltar deixa o embalo terminar e volta de frente; um toque faz pular */
const brinca = (el, v) => {
  let g0 = 0,
    mola = null;
  const poe = x => {
      v.giro = x;
      v.sujo = true;
      VIVO.acorda();
    },
    para = () => mola && mola.stop && mola.stop();
  pan(el, {
    axis: 'x',
    start() {
      para();
      g0 = v.giro;
    },
    move: dx => poe(g0 + dx * 0.014),
    end(dx, dy, vx) {
      const fim = v.giro + project(vx, 0.99) * 0.014;
      mola = spring({ from: v.giro, to: Math.round(fim / (Math.PI * 2)) * Math.PI * 2, v: vx * 0.014, resp: 0.7, damp: 0.85, eps: 0.004, on: poe });
    }
  });
  el.addEventListener('click', () => v.pula());
  v.gira = () => {
    para();
    const a = Math.round(v.giro / (Math.PI * 2)) * Math.PI * 2;
    calm() ? poe(v.giro > a - 0.1 ? a - Math.PI * 0.75 : a) : (mola = spring({ from: v.giro, to: a + Math.PI * 2, resp: 1.1, damp: 1, eps: 0.004, on: poe }));
  };
};

/* ---------- Estúdio: escolha do personagem e dos acessórios ----------
   Devolve { palco, painel, valor() }. O palco mostra a figura viva; o painel tem as abas e a grade. */
const estudio = (av, look, cb = () => {}) => {
  look = BONECO.limpa(look);
  /* peça bloqueada pode ser provada na prévia, mas não fica: valor() devolve só o que a pessoa tem */
  let prova = null;
  const vestido = () => (prova ? { ...look, [ACS.POR[prova].lugar]: prova } : look);
  const oferta = h('div.oferta', { role: 'status' });
  const tem3d = G3.pronto(),
    fig = () => BONECO.figura(av, vestido()),
    palco = h('div.palco', { role: 'img' }, h('img', { src: RETRATOS.av[av] || RETRATOS.av[0], alt: '', draggable: 'false' })),
    borda = h('div.bigav', palco),
    MINI = new Map();
  let v = null,
    avista = false;
  /* nas boas-vindas o estúdio nasce fora da tela: nenhuma figura é montada antes de ele aparecer */
  const surge = () => {
    avista = true;
    v = VIVO.poe(palco, { fig: fig() });
    v && brinca(palco, v);
    aba === 'av' && anima12();
  };
  const rotula = () => {
      const L = vestido(),
        l = ACS.LUGAR.map(([k]) => L[k] && ACS.POR[L[k]].n.toLowerCase()).filter(Boolean);
      palco.setAttribute('aria-label', 'Prévia do perfil: ' + AV[av] + (l.length ? ' com ' + l.join(', ') : ''));
    },
    mudou = salto => {
      rotula();
      if (v) {
        v.muda(fig());
        salto && v.pula();
      } else $('img', palco).src = RETRATOS.av[av];
      ofertaDe();
      cb(av, { ...look });
    };
  const grade = h('div.avs', { role: 'radiogroup', 'aria-label': 'Personagem' }),
    ABAS = [['av', 'Personagem'], ...(tem3d ? ACS.LUGAR : [])],
    abas = h('div.abas', { role: 'tablist', 'aria-label': 'O que mudar' }),
    painel = h('div.estu', tem3d && abas, tem3d && oferta, grade, !tem3d && h('p.note', 'Este navegador não desenha em 3D, por isso os acessórios ficam de fora aqui.'));
  let aba = 'av';
  const setas = (cx, sel, faz) =>
    cx.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d || e.altKey || e.ctrlKey || e.metaKey) return;
      const l = $$(sel, cx),
        i = l.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      e.stopPropagation();
      const b = l[(i + d + l.length) % l.length];
      b.focus();
      faz(b);
    });
  const marca = b => {
    $$('button', grade).forEach(x => {
      x.setAttribute('aria-checked', String(x === b));
      x.tabIndex = x === b ? 0 : -1;
    });
    const t = $(`[data-k="${aba}"]`, abas);
    t && t.classList.toggle('tem', aba !== 'av' && !!look[aba]);
  };
  const peca = (nome, on, dentro, faz) =>
    h('button', { type: 'button', role: 'radio', 'aria-checked': String(on), 'aria-label': nome, tabindex: on ? '0' : '-1', onclick: e => { marca(e.currentTarget); S.tick(); faz(); } }, h('span.q', dentro), h('span.n', { 'aria-hidden': 'true' }, nome));
  const miniatura = a => {
    const id = av + '|' + a.id;
    return MINI.get(id) || (MINI.set(id, mini(av, a.id)), MINI.get(id));
  };
  const ofertaDe = () => {
    oferta.hidden = aba === 'av';
    if (aba === 'av') return;
    const id = prova || look[aba],
      a = ACS.POR[id];
    if (!a) return oferta.replaceChildren(h('span', h('b', 'Nada escolhido'), h('small', 'Peças com cadeado podem ser provadas antes.')), energia(ECO.saldo()));
    if (!prova) return oferta.replaceChildren(h('span', h('b', a.n), h('small', 'No seu inventário')), seloRaro(id));
    const o = ECO.origem(id);
    if (o.bau) return oferta.replaceChildren(h('img', { src: RETRATOS.bau[o.bau.tipo][0], alt: '' }), h('span', h('b', a.n), h('small', `Ganhe no ${o.t}`)), seloRaro(id));
    const falta = o.preco - ECO.saldo();
    oferta.replaceChildren(
      h('span', h('b', a.n), h('small', falta > 0 ? `Você tem ${nf(ECO.saldo())}. Faltam ${nf(falta)} energias.` : `Você tem ${nf(ECO.saldo())} energias.`)),
      h(
        'button.btn.sm.go',
        {
          type: 'button',
          disabled: falta > 0,
          'aria-label': `Comprar ${a.n} por ${o.preco} energias`,
          onclick: () => {
            if (!ECO.compra(id)) return;
            S.win();
            look[aba] = id;
            prova = null;
            enche();
            mudou(true);
            const b = $('[aria-checked=true]', grade);
            b && b.focus({ preventScroll: true });
          }
        },
        'Comprar ',
        energia(o.preco)
      )
    );
  };
  /* os 12 ganham vida aos poucos, um a cada 40 ms */
  const anima12 = () =>
    calm() ||
    $$('.q', grade).forEach((q, i) =>
      setTimeout(() => q.isConnected && !q._vivo && VIVO.poe(q, { fig: BONECO.figura(i, {}), mestre: false }), 200 + i * 40)
    );
  const enche = () => {
    const L = ABAS.find(x => x[0] === aba);
    grade.setAttribute('aria-label', L[1]);
    grade.dataset.k = aba;
    ofertaDe();
    if (aba === 'av') {
      grade.replaceChildren(
        ...AV.map((n, i) => {
          const q = h('img', { src: RETRATOS.av[i], alt: '', draggable: 'false' }),
            b = peca(n, i === av, q, () => {
              av = i;
              mudou(true);
            });
          return b;
        })
      );
      avista && anima12();
      return;
    }
    const l = ACS.L.filter(a => a.lugar === aba).sort((a, b) => ECO.tem(b.id) - ECO.tem(a.id));
    grade.replaceChildren(
      peca('Nenhum', !look[aba], h('i.nada'), () => {
        prova = null;
        look[aba] = '';
        mudou();
      }),
      ...l.map(a => {
        const tem = ECO.tem(a.id),
          o = tem ? null : ECO.origem(a.id),
          b = peca(a.n, look[aba] === a.id, miniatura(a), () => {
            prova = tem ? null : a.id;
            if (tem) look[aba] = a.id;
            mudou(true);
          });
        if (tem) return b;
        b.classList.add('preso');
        b.setAttribute('aria-label', `${a.n}, bloqueado. ` + (o.bau ? 'Ganhe no ' + o.t : `Custa ${o.preco} energias`));
        $('.q', b).append(h('i.cad', { html: I.trava }));
        b.append(o.bau ? h('small', { 'aria-hidden': 'true' }, `${o.bau.n.slice(4)}, un. ${o.bau.u}`) : h('small', { 'aria-hidden': 'true' }, energia(o.preco)));
        return b;
      })
    );
  };
  const troca = b => {
    if (aba === b.dataset.k) return;
    aba = b.dataset.k;
    if (prova) {
      prova = null;
      mudou();
    }
    $$('button', abas).forEach(x => {
      x.setAttribute('aria-selected', String(x === b));
      x.tabIndex = x === b ? 0 : -1;
    });
    const c = abas;
    c.scrollTo({ left: b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' });
    enche();
    fade(grade, 0, 1);
  };
  ABAS.forEach(([k, n]) =>
    abas.append(
      h('button' + (look[k] ? '.tem' : ''), { type: 'button', role: 'tab', 'data-k': k, 'aria-selected': String(k === 'av'), tabindex: k === 'av' ? '0' : '-1', onclick: e => { S.tick(); troca(e.currentTarget); } }, n)
    )
  );
  setas(abas, 'button', troca);
  setas(grade, 'button', b => b.click());
  const sorteia = () => {
    const um = l => l[Math.floor(Math.random() * l.length)],
      chance = { cab: 0.8, olh: 0.6, ouv: 0.3, pes: 0.55, rou: 0.45, cos: 0.4, fun: 0.75, efe: 0.45 };
    av = Math.floor(Math.random() * AV.length);
    for (const [k] of ACS.LUGAR) look[k] = Math.random() < chance[k] ? (um(ACS.L.filter(a => a.lugar === k && ECO.tem(a.id))) || { id: '' }).id : '';
    prova = null;
    $$('button', abas).forEach(b => b.classList.toggle('tem', !!look[b.dataset.k]));
    S.tick();
    enche();
    mudou(true);
  };
  if (tem3d)
    borda.append(
      h('button.girar', { type: 'button', 'aria-label': 'Girar o personagem', onclick: () => v && v.gira(), html: I.giro }),
      h('button.sorte', { type: 'button', 'aria-label': 'Sortear um visual', onclick: sorteia, html: I.dado })
    );
  rotula();
  enche();
  if (tem3d && window.IntersectionObserver) {
    const o = new IntersectionObserver(l => {
      if (!l.some(e => e.isIntersecting)) return;
      o.disconnect();
      surge();
    });
    o.observe(palco);
  } else if (tem3d) setTimeout(surge, 0);
  return { palco: borda, painel, valor: () => ({ av, look: { ...look } }) };
};
