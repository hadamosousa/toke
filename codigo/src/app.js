/* Aplicativo: rotas, trilha, lição, avaliação, recursos, fontes e perfil */
const TABS = [
  ['trilha', 'Trilha', 'map'],
  ['recursos', 'Recursos', 'kit'],
  ['fontes', 'Fontes', 'book'],
  ['perfil', 'Perfil', 'user']
];
/* telas sem botão próprio na barra: qual botão fica aceso */
const FORA = { iniciativas: 'perfil', cursos: 'fontes' };
const LESSONS = COURSE.flatMap(m => m.lessons.map(l => Object.assign(l, { m })));
const STEPS = COURSE.flatMap(m => [
  ...m.lessons.map(l => ({ id: l.id, t: l.t, m, l })),
  { id: m.id + '-quiz', t: 'Avaliação da unidade', m, q: true }
]);
const isDone = s => (s.q ? !!DB.quiz[s.m.id] : !!DB.done[s.id]);
const nextStep = () => STEPS.find(s => !isDone(s));
/* o que o botão Continuar oferece: quem abriu uma unidade com energias segue nela até o fim */
const seguinte = () => {
  const a = STEPS.find(s => s.id === DB.ult);
  const x = a && STEPS.find(s => s.m === a.m && !isDone(s)),
    v = x && STEPS[STEPS.indexOf(x) - 1];
  return x && (ECO.pagou(a.m) || (v && isDone(v))) ? x : nextStep();
};
/* missão deixada pela metade: a última aberta que ainda não foi concluída, com a posição em que parou */
const parada = () => {
  const s = STEPS.find(s => s.id === DB.ult && !isDone(s)),
    p = s && DB.meio[s.id];
  if (!p || p.k == null) return null;
  const N = s.q ? s.m.quiz.length : s.l.cards.length;
  return { s, onde: p.k < 0 ? '' : p.k >= N ? 'no resumo final' : `${s.q ? 'na pergunta' : 'no cartão'} ${p.k + 1} de ${N}` };
};
const modPct = m => {
  const l = STEPS.filter(s => s.m === m);
  return l.filter(isDone).length / l.length;
};
const LV = [
  [0, 'Faísca'],
  [150, 'Centelha'],
  [450, 'Lanterna'],
  [950, 'Farol'],
  [1600, 'Constelação']
];
const lvl = () => {
  let i = 0;
  LV.forEach((l, k) => {
    if (DB.xp >= l[0]) i = k;
  });
  const a = LV[i],
    b = LV[i + 1];
  return { i, t: a[1], next: b, pct: b ? ((DB.xp - a[0]) / (b[0] - a[0])) * 100 : 100 };
};
const BADGES = [
  ['Primeira luz', 'Conclua a primeira lição', 'livro', () => Object.keys(DB.done).length > 0],
  ...COURSE.map((m, i) => [
    ['Raio X da IA', 'Fala fluente', 'Direção de cena', 'Olhos abertos', 'Agente na mão', 'Próximo passo'][i],
    'Complete a unidade ' + (i + 1),
    m.ic,
    () => modPct(m) === 1
  ]),
  ['Três dias seguidos', 'Pratique em três dias em sequência', 'calendario', () => streak() >= 3 || DB.best >= 3],
  ['Caixa cheia', 'Copie três recursos', 'caixa', () => DB.copied.length >= 3],
  ['Sem tropeço', 'Feche uma avaliação sem errar', 'pico', () => Object.values(DB.quiz).some(q => q.best === 0)],
  ['Ideia no mural', 'Pregue a sua ideia', 'pincel', () => !!DB.idea],
  ['Volta completa', 'Conclua as 29 lições e as 6 avaliações', 'estrela', () => !nextStep()]
];
const got = () => BADGES.filter(b => b[3]()).map(b => b[0]);
const app = $('#app');
let nav,
  main,
  overlay = null,
  scrolls = {};

const route = () => {
  try {
    return decodeURIComponent(location.hash.slice(1)) || 'trilha';
  } catch (_) {
    return 'trilha';
  }
};
/* A tela muda no próprio toque; o endereço acompanha. `from` é o elemento tocado, de onde a lição nasce.
   Uma lição ocupa um só passo do histórico: fechar volta para a trilha, e passar à próxima troca o passo atual. */
let showing = '',
  above = false;
const go = (r, from) => {
  if (route() === r) return render(r, from);
  const step = STEPS.some(s => s.id === r),
    was = !!overlay;
  if (was && r === 'trilha' && above) {
    history.back();
    setTimeout(() => showing === r && route() !== r && location.replace('#' + r), 200);
  } else if (was) location.replace('#' + r);
  else {
    location.hash = r;
    above = step && (showing === 'trilha' || showing === '');
  }
  render(r, from);
};
function shell() {
  nav = h(
    'nav.tabs',
    { 'aria-label': 'Seções' },
    h('div.brand', { html: toke('feliz') }),
    TABS.map(([id, t, i]) =>
      h(
        'button',
        {
          'data-t': id,
          onclick: () => (showing === id ? main.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }) : go(id))
        },
        h('span', { html: I[i] }),
        t
      )
    )
  );
  nav.firstChild.append('Toke: aprenda IA do zero');
  main = h('main', { tabindex: '-1' });
  main.addEventListener('scroll', () => TR && TR.rola(), { passive: true });
  app.replaceChildren(nav, main);
}
let cur = '',
  drawn = '';
/* O que a trilha mostra: se nada disso mudou, ela não precisa ser refeita ao fechar uma lição */
const stamp = () => JSON.stringify([DB.ult, (DB.meio[DB.ult] || {}).k, DB.done, DB.quiz, DB.xp, DB.name, DB.av, DB.look, DB.baus, DB.compras, DB.days, today()]);
/* a pílula da aba acesa desliza de uma para outra; no computador as abas ficam em coluna e cada uma se pinta */
const pilula = h('i.pilula', { 'aria-hidden': 'true' });
const marcaAba = () => {
  const a = $('[aria-current]', nav);
  if (!a || !a.offsetWidth) return;
  pilula.isConnected || nav.append(pilula);
  Object.assign(pilula.style, { width: a.offsetWidth + 'px', height: a.offsetHeight + 'px', transform: `translate(${a.offsetLeft}px,${a.offsetTop}px)` });
};
addEventListener('resize', marcaAba);
function render(r = route(), from) {
  const step = STEPS.find(s => s.id === r),
    tab = step ? cur || 'trilha' : TABS.some(t => t[0] === r) || Object.hasOwn(FORA, r) ? r : 'trilha',
    old = overlay,
    redo = tab !== cur || (!old && !step) || (!step && drawn !== stamp());
  showing = r;
  if (!step) above = false;
  LAYERS.slice().forEach(l => l.shut());
  if (redo) {
    const mudou = cur && cur !== tab;
    if (cur) scrolls[cur] = main.scrollTop;
    cur = tab;
    drawn = stamp();
    $$('[data-t]', nav).forEach(b =>
      b.dataset.t === (FORA[tab] || tab) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')
    );
    TR = null;
    fechaNo && fechaNo(true);
    MUNDO.mostra(tab === 'trilha');
    app.dataset.tela = tab;
    ({ trilha: vTrail, recursos: vRes, fontes: vSrc, perfil: vMe, iniciativas: vIniciativas, cursos: vCursos })[tab]();
    main.scrollTop = scrolls[tab] || 0;
    if (TR) {
      TR.mede();
      main.scrollTop = scrolls[tab] || 0;
    }
    marcaAba();
    /* na trilha não: qualquer transparência nela repinta o caminho inteiro */
    if (mudou && tab !== 'trilha' && !calm() && main.firstElementChild)
      main.firstElementChild.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
  main.inert = nav.inert = !!step;
  app.classList.toggle('coberta', !!step);
  step || VIVO.acorda();
  overlay = null;
  if (step) {
    overlay = step.q ? openQuiz(step.m) : openLesson(step.l);
    overlay._id = step.id;
    DB.ult = step.id;
    historia('abriu', step.id);
    guarda(true);
    /* monta a primeira página antes de animar, para ela se medir em tamanho real */
    overlay.ui.start();
    old ? follow(old, overlay) : grow(overlay, from);
  } else if (old) shrink(old);
  document.title = step ? step.t + ' | Toke: aprenda IA do zero' : 'Toke: aprenda IA do zero';
}
addEventListener('hashchange', () => route() !== showing && render());
/* de volta ao aplicativo: outro dia, ou outra aba andou */
document.addEventListener('visibilitychange', () => document.hidden || !DB.name || overlay || LAYERS.length || $('.onb') || drawn === stamp() || render());

/* ---------- Passagem entre a trilha e a lição ---------- */
const inView = e => {
  if (!e || !e.isConnected) return false;
  const r = e.getBoundingClientRect(),
    m = main.getBoundingClientRect();
  return r.width > 0 && r.bottom > m.top + 8 && r.top < m.bottom - 8;
};
const nodeOf = id => $(`.node[data-id="${id}"]`, main);
/* A tela é a própria peça tocada, crescendo: mesma cor, mesmo canto, mesmo lugar em p = 0; tela cheia em p = 1 */
function frames(o, src) {
  const veil = o._veil;
  if (!src) {
    veil && veil.remove();
    o._veil = null;
    return [[o, p => ({ transform: `translateY(${(1 - p) * 34}px)`, opacity: clamp(p * 1.5, 0, 1), clipPath: 'none' })]];
  }
  const W = innerWidth,
    H = innerHeight,
    r = src.getBoundingClientRect(),
    cs = getComputedStyle(src),
    rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.height / 2),
    s0 = r.width / W,
    v = veil || h('div.veu', { 'aria-hidden': 'true' }),
    svg = src.matches('.k') && src.querySelector('svg');
  v.style.background = `${cs.backgroundImage === 'none' ? '' : cs.backgroundImage + ' '}${cs.backgroundColor}`;
  v.style.color = cs.color;
  v.replaceChildren();
  if (svg) {
    const c = svg.cloneNode(true),
      q = svg.getBoundingClientRect();
    Object.assign(c.style, { position: 'absolute', width: q.width / s0 + 'px', height: q.height / s0 + 'px' });
    c.style.left = (q.left - r.left) / s0 + 'px';
    c.style.top = (q.top - r.top) / s0 + 'px';
    v.append(c);
  }
  o.append(v);
  o._veil = v;
  return [
    [
      o,
      p => {
        const s = lerp(s0, 1, p),
          cut = Math.max(0, H - lerp(r.height, H, p) / s);
        return {
          transform: `translate(${lerp(r.left, 0, p)}px,${lerp(r.top, 0, p)}px) scale(${s})`,
          clipPath: `inset(0px 0px ${cut}px 0px round ${(rad * (1 - p)) / s}px)`,
          opacity: 1
        };
      }
    ],
    [v, p => ({ opacity: clamp(1 - (p - 0.06) / 0.5, 0, 1) })]
  ];
}
function grow(o, from) {
  const n = nodeOf(o._id),
    src = [from, n && $('.k', n)].find(inView);
  o._from = src;
  o.style.transformOrigin = '0 0';
  const parts = frames(o, src);
  o._g = glide({ from: 0, to: 1, at: 1, resp: 0.4, eps: 0.003, soft: o, parts: () => parts, done: () => rest(o) });
}
/* em repouso não sobra transformação nem recorte */
const rest = o => {
  o._veil && o._veil.remove();
  o._veil = null;
  Object.assign(o.style, { transform: '', clipPath: '', opacity: '' });
};
/* Volta para de onde saiu; se a trilha mudou ou rolou, para o nó da lição, trazido para a tela por baixo */
function shrink(o) {
  const n = cur === 'trilha' && nodeOf(o._id),
    g = o._g,
    v = g.v,
    x = g.x;
  o.inert = true;
  o.style.pointerEvents = 'none';
  let src = inView(o._from) ? o._from : null;
  if (!src && n) {
    if (!inView($('.k', n)) || !inView(n)) {
      const a = n.getBoundingClientRect(),
        m = main.getBoundingClientRect();
      main.scrollTop += a.top + a.height / 2 - m.top - m.height / 2;
    }
    src = $('.k', n);
  }
  const done = () => {
    o.remove();
    const f = FRESH.has(o._id) && n && n.isConnected;
    FRESH.delete(o._id);
    f && n.classList.add('novo');
  };
  if ((src || null) === (o._from || null) && x < 1) {
    /* ainda abrindo: a mesma mola dá meia-volta */
    g.to(0, null, { resp: 0.24, eps: 0.015, done });
  } else {
    g.stop();
    o.style.transformOrigin = '0 0';
    const parts = frames(o, src);
    o._g = glide({ from: x, v, to: 0, at: 1, resp: 0.24, eps: 0.015, soft: o, parts: () => parts, done });
  }
  const b = o._from && o._from.isConnected ? o._from.closest('button') : n;
  b && b.focus({ preventScroll: true });
}
/* Da conclusão para a próxima lição: a nova chega pela direita e empurra a que terminou */
function follow(a, b) {
  const wide = innerWidth >= 760;
  a.inert = true;
  a._g.stop();
  rest(a);
  const parts = [
    [b, p => ({ transform: `translateX(${(1 - p) * (wide ? 9 : 100)}%)`, opacity: wide ? clamp(p * 1.4, 0, 1) : 1 })],
    [a, p => ({ transform: `translateX(${-p * (wide ? 4 : 28)}%)`, opacity: wide ? 1 : 1 - p * 0.5 })]
  ];
  b._g = glide({
    from: 0,
    to: 1,
    at: 1,
    resp: 0.38,
    eps: 0.003,
    soft: b,
    parts: () => parts,
    done: () => {
      a.remove();
      rest(b);
    }
  });
}
/* Lições concluídas agora: o selo entra quando a tela pousa no nó */
const FRESH = new Set();

/* Teclado: Esc fecha, setas andam entre os cartões. Sem animação, porque quem usa teclas não olha a passagem. */
addEventListener('keydown', e => {
  const ui = overlay && overlay.ui;
  if (!ui || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || LAYERS.length || $('.onb')) return;
  const field = e.target.closest && e.target.closest('input,textarea,select,[role=slider],[contenteditable]');
  if (e.key === 'Escape') {
    if (field && field.matches('textarea,[type=text]')) return field.blur();
    go('trilha');
  } else if (!field && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    if (ui.turn(e.key === 'ArrowRight' ? 1 : -1)) e.preventDefault();
  }
});

/* ---------- Lição ---------- */
/* Um toque duplo é um pedido só: o segundo, no mesmo lugar, não atravessa a tela que acabou de chegar */
let turned = -1e9;
/* Vale também entre telas: o segundo toque, no mesmo lugar, não aciona o botão que apareceu sob o dedo */
let batida = null;
addEventListener(
  'click',
  e => {
    if (!e.isTrusted || !e.detail || !e.target.closest) return;
    const el = e.target.closest('button,a,summary,[role=button]'),
      b = batida;
    if (b && el !== b.el && e.timeStamp - b.t < 350 && Math.hypot(e.clientX - b.x, e.clientY - b.y) < 24) {
      e.preventDefault();
      return e.stopImmediatePropagation();
    }
    batida = el && { el, t: e.timeStamp, x: e.clientX, y: e.clientY };
  },
  true
);
/* Páginas lado a lado, em uma posição só. Botão, seta do teclado e dedo mudam o mesmo número, então um assume do outro no meio.
   make(k, corpo) monta a página k e devolve { enter } (rodapé, progresso e foco), ou null se ela não existe. */
function player(total, { label, make, first = 0 }) {
  const segs = h(
      'div.segs',
      { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-label': 'Progresso da lição' },
      [...Array(total)].map(() => h('i'))
    ),
    view = h('div.pgs'),
    hint = h('span.hint', { 'aria-live': 'polite' }),
    btn = h('button.btn.main'),
    back = h('button.ico', { 'aria-label': 'Cartão anterior', html: I.back }),
    P = new Map();
  const o = h(
    'div.lesson',
    { role: 'dialog', 'aria-modal': 'true', 'aria-label': label },
    h('header', h('button.ico', { 'aria-label': 'Sair da lição', onclick: () => go('trilha'), html: I.x }), segs),
    view,
    h('footer', h('div', back, hint, btn))
  );
  document.body.append(o);
  let act = null,
    kind = '',
    g = null,
    full = true,
    wd = 1,
    p0 = 0;
  btn.addEventListener('pointerdown', e => (kind = e.pointerType));
  btn.onclick = e => {
    if (e.timeStamp - turned < 320 && (kind === 'touch' || e.detail > 1)) return;
    const k = ui.at,
      a = overlay;
    act && act(e);
    if (k !== ui.at || a !== overlay) turned = e.timeStamp;
  };
  back.onclick = () => ui.show(ui.at - 1);
  /* no celular a página inteira desliza; em tela larga, um deslocamento curto com esmaecimento */
  const look = k => x =>
    full
      ? { transform: `translateX(${(k - x) * 100}%)`, opacity: 1 }
      : { transform: `translateX(${(k - x) * 56}px)`, opacity: clamp(1 - Math.abs(k - x) * 1.7, 0, 1) };
  const settle = () => {
    P.forEach((p, k) => {
      if (k !== ui.at) {
        p.el.remove();
        P.delete(k);
      } else Object.assign(p.el.style, { transform: '', opacity: '' });
    });
    g = null;
  };
  const add = (k, m = make) => {
    if (P.has(k)) return P.get(k);
    /* a nova entra antes no documento e fora do alcance até ser a atual */
    const el = h('div.lbody', { inert: true });
    view.prepend(el);
    const page = m(k, el);
    if (!page) {
      el.remove();
      return null;
    }
    page.el = el;
    P.set(k, page);
    return page;
  };
  const run = v => {
    const parts = () => [...P].map(([k, p]) => [p.el, look(k)]);
    if (g) {
      g.to(ui.at, v, { at: ui.at, parts, soft: P.get(ui.at).el });
      return;
    }
    g = glide({
      from: ui.pos,
      to: ui.at,
      at: ui.at,
      v: v || 0,
      resp: 0.36,
      eps: 0.003,
      parts,
      soft: P.get(ui.at).el,
      done: settle
    });
  };
  const ui = {
    o,
    hint,
    btn,
    back,
    at: first,
    pos: first,
    lock: false,
    /* rodapé: rótulo, tom e ação do botão principal */
    main(t, c, f) {
      btn.textContent = t;
      btn.className = 'btn main ' + c;
      act = f;
    },
    prog(i, half) {
      [...segs.children].forEach((s, k) => (s.className = k < i ? 'f' : k === i && half ? 'h' : ''));
      segs.setAttribute('aria-valuenow', Math.min(i, total));
    },
    show(k, { v, quick, page } = {}) {
      const p = add(k, page ? (_, el) => page(el) : undefined);
      if (!p) return false;
      const from = ui.at,
        fresh = P.size === 1;
      if (g) ui.pos = g.x;
      else {
        ui.pos = from;
        full = innerWidth < 760;
      }
      ui.at = k;
      P.forEach((q, j) => (q.el.inert = j !== k));
      p.enter();
      if (fresh || quick) {
        g && g.stop();
        settle();
        ui.pos = k;
      } else run(v);
      return true;
    },
    start: () => ui.show(first),
    turn: d => !ui.lock && ui.at + d >= ui.min && ui.at + d <= ui.max && ui.show(ui.at + d, { quick: true }),
    min: 0,
    max: 0
  };
  /* O dedo leva a página; os brinquedos ficam com os próprios gestos, e a borda da tela, com o voltar do aparelho */
  pan(view, {
    axis: 'x',
    slop: 8,
    start(e) {
      if (ui.lock || e.pointerType === 'mouse' || e.clientX < 22) return false;
      if (!g && (e.target.closest('.stage,input,textarea') || !getSelection().isCollapsed)) return false;
      if (g) g.stop();
      else full = true;
      wd = view.clientWidth;
      p0 = g ? g.x : ui.at;
    },
    rest: () => g && run(),
    move(dx) {
      let x = p0 - dx / wd;
      const k = ui.at + Math.sign(x - ui.at),
        ok = k >= ui.min && k <= ui.max && (k === ui.at || add(k));
      x = ok ? clamp(x, ui.at - 1, ui.at + 1) : ui.at + Math.sign(x - ui.at) * rubber(Math.abs(x - ui.at), 1, 0.35);
      if (!g) {
        ui.pos = ui.at;
        run(0);
      }
      g.set(x);
    },
    end(dx, dy, vx, vy, e) {
      const v = -vx / wd,
        k = e.type === 'pointerup' ? clamp(Math.round(g.x - project(vx, 0.992) / wd), ui.at - 1, ui.at + 1) : ui.at;
      if (k === ui.at || k < ui.min || k > ui.max || !ui.show(k, { v })) run(v);
    }
  });
  /* a peça usada pode sumir ou deixar de aceitar foco: o teclado continua no palco, não no começo da página */
  let tinha = null;
  ['click', 'keydown'].forEach(t => {
    view.addEventListener(t, () => (tinha = document.activeElement), true);
    view.addEventListener(t, () => {
      const a = document.activeElement,
        st = tinha && tinha !== document.body && a === document.body && P.get(ui.at) && $('.stage', P.get(ui.at).el);
      if (!st) return;
      st.tabIndex = -1;
      st.focus({ preventScroll: true });
    });
  });
  o.ui = ui;
  return ui;
}
const insight = c =>
  h(
    'div.after',
    h('div', { html: toke('uau') }),
    h(
      'div',
      c.ok.map(x => h('p', { html: rich(x) })),
      c.deep && h('details.deep', h('summary', h('span', { html: I.down }), c.deep[0]), h('div', { html: rich(c.deep[1]) }))
    )
  );

/* Espera a pessoa largar o brinquedo e deixa a explicação espiar no pé da tela, uma vez.
   Um novo toque antes disso adia; se ela mesma rolar, ou se faltar muito, quem leva até lá é o botão. */
function peek(el, a, still) {
  if (calm()) return;
  let tm = 0;
  const off = () => {
      clearTimeout(tm);
      EV.forEach(([t, f]) => el.removeEventListener(t, f, true));
    },
    go = () => {
      if (DOWN) return wait();
      off();
      if (!a.isConnected || !still()) return;
      const more = a.getBoundingClientRect().top + 110 - el.getBoundingClientRect().bottom;
      if (more > 0 && more < 190) el.scrollBy({ top: more, behavior: 'smooth' });
    },
    wait = () => {
      clearTimeout(tm);
      tm = setTimeout(go, 550);
    };
  const EV = [
    ['pointerdown', wait],
    ['input', wait],
    ['keydown', wait],
    ['wheel', off],
    ['scroll', off]
  ];
  EV.forEach(([t, f]) => el.addEventListener(t, f, { capture: true, passive: true }));
  wait();
}
function openLesson(l, start) {
  /* Páginas de leitura antes dos cartões: capa do módulo (só na primeira lição) e abertura da lição */
  const pre = [l === l.m.lessons[0] && l.m.abre && ['m', l.m], l.abre && ['l', l]].filter(Boolean),
    K = pre.length,
    N = l.cards.length,
    seen = DB.cards[l.id] || (DB.cards[l.id] = []),
    pos = (DB.meio[l.id] || {}).k,
    /* a página em que a pessoa estava ao sair, se ainda existir */
    salvo = Number.isInteger(pos) && pos >= -K && pos <= N ? pos : null;
  const ui = player(K + N + 1, {
    label: l.t,
    first: start ?? (salvo ?? (DB.done[l.id] || !seen.length ? -K : Math.min(Math.max(...seen) + 1, N))),
    make: (k, el) => (k < -K || k > N ? null : k < 0 ? abertura(pre[k + K], k, el) : k === N ? recap(el) : cartao(k, el))
  });
  ui.min = -K;
  ui.max = N;
  ui.o.style.setProperty('--ac', l.m.cor);
  const enter = (k, h2) => {
    ui.back.style.visibility = k > -K ? 'visible' : 'hidden';
    ui.prog(K + k, true);
    ui.hint.textContent = '';
    h2.focus({ preventScroll: true });
    if (k > -K || DB.meio[l.id]) meio(l.id).k = k;
    guarda(true);
  };
  const cartao = (k, el) => {
    const c = l.cards[k],
      st = h('div.stage'),
      h2 = h('h2', { tabindex: '-1' }, c.t),
      slot = h('div.after-slot', { style: { gridArea: 'a' }, 'aria-live': 'polite' }),
      card = h(
        'article.card',
        h(
          'div.txt',
          h2,
          c.p.map(x => h('p', { html: rich(x) })),
          vez(c.faz, c.veja)
        ),
        st,
        slot
      );
    let fin = false,
      below = false,
      resta = '';
    const here = () => ui.at === k && el.isConnected;
    const foot = () => {
      if (!here()) return;
      const a = slot.firstChild;
      ui.hint.textContent = fin ? '' : resta;
      if (fin && below)
        ui.main('Ver a ideia', 'go', () => {
          const alto = a.offsetHeight > el.clientHeight - 40;
          a.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: alto ? 'start' : 'end' });
        });
      else ui.main(fin ? 'Continuar' : 'Pular por agora', fin ? 'go' : 'ghost', () => ui.show(k + 1));
    };
    /* o brinquedo pode terminar depois que a pessoa saiu daqui: aí não vale mais */
    const reveal = quiet => {
      if (fin || !card.isConnected) return;
      fin = true;
      const a = insight(c);
      slot.append(a);
      const b = el.getBoundingClientRect();
      below = a.getBoundingClientRect().top > b.bottom - 60;
      new IntersectionObserver(
        ([e]) => {
          const v = !e.isIntersecting && !!e.rootBounds && e.boundingClientRect.top > e.rootBounds.bottom - 1;
          if (v === below) return;
          below = v;
          foot();
        },
        { root: el, rootMargin: '0px 0px -60px 0px' }
      ).observe(a);
      if (!quiet && !seen.includes(k)) {
        seen.push(k);
        gain(10);
      }
      if (!here()) return;
      ui.prog(K + k + 1);
      if (!quiet) {
        S.idea();
        glide({
          from: 1,
          to: 0,
          soft: a,
          parts: () => [[a, t => ({ transform: t ? `translateY(${t * 18}px)` : '', opacity: 1 - t })]]
        });
        below && peek(el, a, here);
      }
      foot();
    };
    el.append(card);
    let montando = true;
    const feito = lembra(st, l.id, k, c.t + (typeof c.w === 'string' ? c.w + firma(c.d) : c.w), fim => {
      const ok = () => (montando ? fim() : reveal());
      ok.falta = t => {
        if (t === resta) return;
        resta = t;
        if (!montando && !fin && here()) ui.hint.textContent = t;
      };
      if (typeof c.w === 'string') W[c.w](st, c.d, ok);
      else c.w(st, ok);
    });
    montando = false;
    if (seen.includes(k)) reveal(true);
    else if (feito) reveal();
    return {
      enter() {
        enter(k, h2);
        if (fin) ui.prog(K + k + 1);
        foot();
      }
    };
  };
  const abertura = ([kind, o], k, el) => {
    const h2 = h('h2', { tabindex: '-1' }, o.t),
      mod = kind === 'm';
    el.append(
      h(
        'article.card.ler' + (mod ? '.capa' : ''),
        cena(o.id) || h('div.cena', { 'aria-hidden': 'true', html: toke(mod ? 'feliz' : 'pensa') }),
        h(
          'div.txt',
          mod && h('p.cap', `Unidade ${COURSE.indexOf(o) + 1}`),
          h2,
          o.abre.map(x => h('p', { html: rich(x) }))
        )
      )
    );
    return {
      enter() {
        enter(k, h2);
        ui.main(mod ? 'Abrir a unidade' : 'Começar', 'go', () => ui.show(k + 1));
      }
    };
  };
  const recap = el => {
    const h2 = h('h2', { tabindex: '-1' }, 'O que fica com você');
    el.append(
      h(
        'article.card.recapc',
        h(
          'div.txt',
          h2,
          l.fica
            ? h('p.fica', { html: rich(l.fica) })
            : h(
                'ul.recap',
                l.recap.map(r => h('li', h('span', { html: I.check }), h('span', r)))
              )
        ),
        h(
          'div.stage',
          h('h3', 'Para fazer hoje'),
          h('p', { html: rich(l.agora) }),
          h(
            'button.btn.sm',
            { style: { justifySelf: 'start' }, onclick: () => go('recursos') },
            h('span', { html: I.kit }),
            'Ver recursos prontos'
          )
        ),
        h(
          'div.stack',
          { style: { gridArea: 'a' } },
          h('h3', { style: { fontSize: '1.05rem' } }, 'De onde veio esta lição'),
          srcList(l.id)
        )
      )
    );
    const conclude = () => {
      const b0 = got(),
        fresh = !DB.done[l.id];
      if (fresh) {
        DB.done[l.id] = today();
        gain(30);
      }
      /* missão encerrada: a próxima visita começa limpa */
      delete DB.meio[l.id];
      historia('concluiu', l.id);
      ui.prog(K + N + 1);
      finish(ui, {
        b0,
        fresh,
        step: STEPS.find(s => s.id === l.id),
        h: 'Lição concluída',
        p: fresh ? `“${l.t}” entrou na sua bagagem.` : `Você reviu “${l.t}”.`,
        pts: fresh ? 30 + seen.length * 10 : 0
      });
    };
    return {
      enter() {
        enter(N, h2);
        ui.main('Concluir lição', 'go', conclude);
      }
    };
  };
  return ui.o;
}
/* Entrada única do mascote: um pulo com peso, e fica parado */
const hop = (e, d = 30) =>
  spring({ from: -d, to: 0, damp: 0.52, resp: 0.42, on: y => (e.style.transform = y ? `translateY(${y}px)` : '') });
/* Três tamanhos de comemoração: lição discreta, módulo maior, curso inteiro memorável */
function finish(ui, { b0, fresh, step, h: t, p, pts }) {
  /* rever também é praticar */
  const hj = today();
  DB.days.includes(hj) || DB.days.push(hj);
  DB.best = Math.max(DB.best || 0, streak());
  save();
  const nb = BADGES.filter(b => b[3]() && !b0.includes(b[0])),
    ix = STEPS.indexOf(step) + 1,
    /* quem acabou de concluir vai para a próxima que falta; ao fechar uma unidade aberta com energias, volta ao caminho */
    nx = fresh ? (!(step.q && ECO.pagou(step.m)) && STEPS.slice(ix).find(s => !isDone(s))) || nextStep() : STEPS[ix],
    all = !nextStep(),
    m = step.m,
    st = STEPS.filter(s => s.m === m),
    k = st.filter(isDone).length,
    size = all && fresh ? 3 : fresh && (step.q || k === st.length) ? 2 : 1;
  if (fresh) FRESH.add(step.id);
  const bau = ECO.BAUS.find(b => b.depois === step.id && ECO.estado(b) === 'pronto');
  const h2 = h('h2', { tabindex: '-1' }, size === 3 ? 'Você completou o curso' : t),
    n = h('span.conta', { role: 'text' }),
    act = [];
  let top;
  if (size === 3) {
    /* as seis partes acendem uma a uma, e a linha que as liga se desenha junto */
    const at = [
        [9, 66],
        [25, 26],
        [43, 56],
        [60, 20],
        [76, 58],
        [92, 24]
      ],
      line = frag(
        `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${at.map(a => a.join(' ')).join('L')}" vector-effect="non-scaling-stroke"/></svg>`
      ),
      stars = COURSE.map((c, i) =>
        h('span.astro', { style: { left: at[i][0] + '%', top: at[i][1] + '%', '--ac': c.cor }, html: window_L(c.ic) })
      );
    top = h('div.ceu', { 'aria-hidden': 'true' }, line, stars);
    act.push(() => {
      const N = stars.length,
        lit = new Set(),
        path = $('path', line),
        len = path.getTotalLength() * 9;
      path.style.strokeDasharray = len;
      spring({
        from: 0,
        to: 1,
        damp: 1,
        resp: 1.5,
        eps: 0.002,
        on: x => {
          path.style.strokeDashoffset = len * (1 - x);
          stars.forEach((e, i) => {
            if (lit.has(i) || x < (i / (N - 1)) * 0.96) return;
            lit.add(i);
            e.classList.add('on');
            if (calm()) return;
            spring({ from: 0.6, to: 1, damp: 0.5, resp: 0.34, eps: 0.004, on: s => (e.style.scale = s) });
            if (i < N - 1) S.play([[[523, 587, 659, 784, 880][i], 0, 0.22]], 'triangle', 0.045);
            else {
              S.win();
              confetti({ from: top, n: 150, host: top });
            }
          });
        }
      });
      calm() && S.win();
    });
  } else if (size === 2) {
    /* o anel do módulo se fecha; confete, som e ícone saem no quadro em que ele fecha */
    const full = k === st.length,
      ic = h('span.nucleo', { html: window_L(m.ic) });
    top = h(
      'div.fecho',
      { style: { '--ac': m.cor }, role: 'img', 'aria-label': `Unidade ${COURSE.indexOf(m) + 1}: ${k} de ${st.length} etapas` },
      frag(
        '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" pathLength="1" transform="rotate(-90 60 60)"/></svg>'
      ),
      ic
    );
    act.push(() => {
      const c = $('.v', top),
        z = k / st.length;
      let hit = false;
      spring({
        from: (k - 1) / st.length,
        to: z,
        resp: 0.8,
        eps: 0.003,
        on: x => {
          c.style.strokeDashoffset = 1 - x;
          if (hit || x < z - 0.012) return;
          hit = true;
          S.win();
          if (calm()) return;
          spring({ from: 0.8, to: 1, damp: 0.45, resp: 0.36, eps: 0.004, on: s => (ic.style.scale = s) });
          full && confetti({ from: top, n: 80, host: top });
        }
      });
    });
  } else {
    const e = tokeVivo(h('div', { html: toke('festa') }), 'festa');
    top = e;
    act.push(() => {
      fresh ? S.done() : S.ok();
      hop(e, 22);
    });
  }
  /* onde esta etapa cai no módulo */
  const trail =
    size < 3 &&
    h(
      'div.etapas',
      { style: { '--ac': m.cor } },
      h(
        'div',
        { 'aria-hidden': 'true' },
        st.map(s => h('i' + (isDone(s) ? (s === step && fresh ? '.agora' : '.f') : '')))
      ),
      h('span.note', `Unidade ${COURSE.indexOf(m) + 1}: ${k} de ${st.length} etapas`)
    );
  const page = el => {
    el.append(
      h(
        'div.fin.t' + size,
        top,
        h2,
        h('p', size === 3 ? `${DB.name}, você fez as 29 lições e as 6 avaliações. Seu cartão de conclusão está pronto.` : p),
        h(
          'div.row',
          { style: { justifyContent: 'center' } },
          pts ? h('span.pill.pts', h('span', { html: I.bolt }), h('span', n, ' energias')) : null,
          h('span.pill.fire', h('span', { html: I.flame }), `${streak()} ${streak() === 1 ? 'dia seguido' : 'dias seguidos'}`)
        ),
        bau &&
          h(
            'button.ganhou',
            {
              style: { '--bc': bau.cor },
              onclick: e => {
                const b = e.currentTarget;
                abreBau(bau, () => {
                  b.disabled = true;
                  $('span', b).lastChild.textContent = 'Aberto. Para trocar o visual, vá ao Perfil.';
                });
              }
            },
            h('img', { src: RETRATOS.bau[bau.tipo][0], alt: '' }),
            h('span', h('b', bau.n), 'Apareceu no caminho. Toque para abrir.')
          ),
        trail,
        nb.map(b =>
          h(
            'div.badge.on',
            { style: { width: 'min(100%,340px)', gridTemplateColumns: '48px 1fr', textAlign: 'left', alignItems: 'center' } },
            h('span', { html: L[b[2]], style: { gridRow: '1/3' } }),
            h('b', 'Conquista: ' + b[0]),
            h('span', 'Guardada no seu Perfil')
          )
        ),
        h('button.btn.sm.ghost', { onclick: () => go('trilha') }, 'Voltar à trilha'),
        SOCIAL.card()
      )
    );
    return {
      enter() {
        ui.lock = true;
        ui.back.style.visibility = 'hidden';
        ui.hint.textContent = '';
        ui.main(all && fresh ? 'Ver meu cartão de conclusão' : nx ? (nx.q ? 'Fazer a avaliação' : 'Próxima lição') : 'Voltar à trilha', 'go', () =>
          go(all && fresh ? 'perfil' : nx ? nx.id : 'trilha')
        );
        h2.focus({ preventScroll: true });
        pts && countUp(n, pts);
        act.forEach(f => f());
      }
    };
  };
  ui.show(ui.at + 1, { page });
}

/* ---------- Avaliação ---------- */
/* O chamado de cada formato, para as perguntas que não trazem o seu */
const VEZ = {
  mcq: [
    'Toque na resposta que você daria. Uma delas é a melhor; se não acertar de primeira, tente outra.',
    'Cada toque traz o porquê daquela escolha, inclusive das que não servem.'
  ],
  vf: ['Leia cada afirmação e responda Verdadeiro ou Falso, até a última.', 'A explicação aparece logo depois de cada resposta, com um desenho do que acontece.'],
  hunt: ['Toque em cada trecho que você considera um defeito, até encontrar todos.', 'A cada toque, a explicação diz o que aquele trecho provocaria.'],
  sort: [
    'Arraste cada peça para o destino que combina com ela, até não sobrar nenhuma. Também dá para tocar na peça e depois no destino.',
    'Quando uma peça não encaixa, a explicação dá uma pista. Pode errar à vontade.'
  ],
  gaps: ['Leve uma palavra a cada lacuna, arrastando ou tocando nas duas. Sobram duas palavras no final.', 'A cada encaixe aparece o motivo daquela palavra.'],
  pairs: ['Ligue cada item da esquerda ao seu par da direita, até formar todos. Arraste a linha ou toque nos dois.', 'A cada par certo aparece a razão da ligação.'],
  order: ['Arraste as peças, ou use as setas, até a ordem fazer sentido. Depois toque em Conferir ordem.', 'As peças rosadas ainda estão fora do lugar. Mexa só nelas e confira de novo.']
};
function openQuiz(m) {
  const Q = m.quiz,
    QID = m.id + '-quiz',
    guardado = DB.meio[QID] || {};
  let miss = guardado.miss || 0;
  const ui = player(Q.length, {
    label: 'Avaliação: ' + m.t,
    first: clamp(guardado.k || 0, 0, Q.length - 1),
    make: (i, el) => (Q[i] ? pergunta(i, el) : null)
  });
  ui.lock = true;
  const pergunta = (i, el) => {
    const q = Q[i],
      st = h('div.stage'),
      h2 = h('h2', { tabindex: '-1' }, q.t);
    let fin = false;
    el.append(
      h(
        'article.card',
        h(
          'div.txt',
          h2,
          q.p.map(x => h('p', { html: x })),
          vez(q.faz || VEZ[q.w][0], q.veja || VEZ[q.w][1])
        ),
        st
      )
    );
    const foot = () => {
      if (ui.at !== i) return;
      ui.back.style.visibility = 'hidden';
      ui.prog(i + fin, !fin);
      ui.hint.textContent = fin ? 'Respondida. Leia o porquê antes de seguir.' : Q.length > 1 ? `Pergunta ${i + 1} de ${Q.length}` : 'Uma pergunta';
      if (fin)
        ui.main(i < Q.length - 1 ? 'Próxima pergunta' : 'Concluir a unidade', 'go', () =>
          i < Q.length - 1 ? ui.show(i + 1) : end()
        );
      else ui.main('Responder depois', 'ghost', () => go('trilha'));
    };
    const onMiss = () => {
      if (QUIETO) return;
      meio(QID).miss = ++miss;
      guarda(true);
    };
    let montando = true;
    fin = lembra(st, QID, i, q.t + q.w + firma(q.d), fim =>
      W[q.w](
        st,
        Object.assign({}, q.d, { miss: onMiss, tries: 0 }),
        () => {
          if (montando) return fim();
          if (fin || !el.isConnected) return;
          fin = true;
          foot();
        },
        onMiss
      )
    );
    montando = false;
    return {
      enter() {
        foot();
        h2.focus({ preventScroll: true });
        if (i || DB.meio[QID]) meio(QID).k = i;
        guarda(true);
      }
    };
  };
  const end = () => {
    const b0 = got(),
      old = DB.quiz[m.id],
      fresh = !old;
    DB.quiz[m.id] = { best: old ? Math.min(old.best, miss) : miss, on: old ? old.on : today() };
    const pts = fresh ? Math.max(20, Q.length * 25 - miss * 5) : 0;
    if (fresh) gain(pts);
    delete DB.meio[QID];
    historia('avaliou', QID);
    save();
    finish(ui, {
      b0,
      fresh,
      step: STEPS.find(s => s.id === m.id + '-quiz'),
      h: 'Unidade concluída',
      p: miss
        ? `Você resolveu tudo, com ${miss} ${miss === 1 ? 'tropeço' : 'tropeços'} no caminho. Errar e entender conta como estudo.`
        : 'Você acertou tudo de primeira.',
      pts
    });
  };
  return ui.o;
}

/* ---------- Recursos ---------- */
const F = { q: '', k: new Set(), n: new Set(), open: false };
const nrm = s =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const RC = { prompt: '#6DB3FF', skill: '#01CFB5', plugin: '#FFC649' };
function vRes() {
  const inp = h('input', {
      type: 'search',
      placeholder: innerWidth < 380 ? 'Buscar' : 'Buscar recurso',
      'aria-label': 'Buscar recurso',
      autocomplete: 'off',
      enterkeyhint: 'search'
    }),
    u = h('u'),
    fbtn = h('button.btn.sm.f', { 'aria-expanded': 'false', 'aria-controls': 'fp' }, h('span', { html: I.filter }), 'Filtros', u),
    fp = h('div.fp', { id: 'fp' }),
    act = h('div.act'),
    grid = h('div.grid'),
    cnt = h('p.sr', { 'aria-live': 'polite' });
  inp.value = F.q;
  const list = () =>
    RES.filter(
      r =>
        (!F.k.size || F.k.has(r.k)) &&
        (!F.n.size || r.n.some(x => F.n.has(x))) &&
        nrm(F.q)
          .split(/\s+/)
          .every(w => nrm([r.t, r.d, RT[r.k], ...r.n.map(x => RN[x])].join(' ')).includes(w))
    );
  const chip = (set, k, t) => {
    const b = h('button.chip', { 'aria-pressed': String(set.has(k)) }, t);
    b.onclick = () => {
      set.has(k) ? set.delete(k) : set.add(k);
      b.setAttribute('aria-pressed', set.has(k));
      S.tick();
      up();
    };
    return b;
  };
  const fill = () =>
    fp.replaceChildren(
      h(
        'div',
        h(
          'div.stack',
          h('span.lab', 'Tipo'),
          h(
            'div.chips',
            Object.entries(RT).map(([k, t]) => chip(F.k, k, t))
          )
        ),
        h(
          'div.stack',
          h('span.lab', 'Necessidade'),
          h(
            'div.chips',
            Object.entries(RN).map(([k, t]) => chip(F.n, k, t))
          )
        )
      )
    );
  /* O painel já nasce no tamanho final; o que se move é o recorte dele e a grade logo abaixo, por transformação.
     A mesma mola vai e volta, de onde estiver. */
  let sp = null,
    box = null,
    C = 0,
    D = 0;
  const lay = v => {
    fp.style.height = v ? 'auto' : '';
    act.hidden = v || !(F.k.size + F.n.size);
  };
  const toggle = v => {
    F.open = v;
    fbtn.setAttribute('aria-expanded', v);
    fp.inert = !v;
    if (sp) return sp.to(+v);
    box = fp.parentElement;
    lay(false);
    const a = [box.offsetHeight, grid.getBoundingClientRect().top];
    lay(true);
    C = box.offsetHeight - a[0];
    D = grid.getBoundingClientRect().top - a[1];
    sp = spring({
      from: +!v,
      to: +v,
      resp: 0.32,
      eps: 0.003,
      on: t => {
        box.style.clipPath = t === 1 ? '' : `inset(0 0 ${(1 - t) * C}px 0 round 20px)`;
        fp.firstChild.style.opacity = clamp(t * 1.6 - 0.3, 0, 1);
        grid.style.translate = t === 1 ? '' : `0 ${(t - 1) * D}px`;
      },
      done: () => {
        sp = null;
        lay(F.open);
        box.style.clipPath = grid.style.translate = '';
      }
    });
  };
  fbtn.onclick = () => toggle(!F.open);
  const clear = () => {
    F.k.clear();
    F.n.clear();
    F.q = '';
    inp.value = '';
    fill();
    up();
  };
  const made = {};
  let was = '';
  const up = () => {
    const n = F.k.size + F.n.size,
      l = list();
    u.textContent = n;
    u.hidden = !n;
    if (!sp) act.hidden = F.open || !n;
    act.replaceChildren(
      ...[...F.k]
        .map(k => [F.k, k, RT[k]])
        .concat([...F.n].map(k => [F.n, k, RN[k]]))
        .map(([s, k, t]) =>
          h(
            'button.chip',
            {
              'aria-label': 'Remover filtro ' + t,
              onclick: () => {
                s.delete(k);
                fill();
                S.tick();
                up();
              }
            },
            t,
            h('span', { html: I.x })
          )
        )
    );
    const now = l.map(r => r.id).join() || '-';
    if (now === was) return;
    was = now;
    cnt.textContent = `${l.length} recursos`;
    grid.replaceChildren(
      ...(l.length
        ? l.map(r => made[r.id] || (made[r.id] = resCard(r)))
        : [
            h(
              'div.empty',
              { style: { gridColumn: '1/-1' } },
              h('div', { html: toke('pensa') }),
              h('p', 'Nada com essa combinação. Tente outra palavra ou limpe os filtros.'),
              h('button.btn.sm', { onclick: clear }, 'Limpar busca e filtros')
            )
          ])
    );
  };
  inp.oninput = () => {
    F.q = inp.value;
    up();
  };
  fill();
  fp.inert = !F.open;
  main.replaceChildren(
    h(
      'div.wrap.w',
      h(
        'div.vh',
        h('h1', 'Central de Recursos'),
        h('p', 'Escolha, copie e cole na sua IA. Cada recurso faz as perguntas certas e conduz você até o resultado.')
      ),
      h('div.find', h('div.bar1', h('label', h('span', { html: I.search }), inp), fbtn), fp, act),
      cnt,
      grid
    )
  );
  if (F.open) fp.style.height = 'auto';
  up();
}
const resCard = r =>
  h(
    'article.res',
    h('div.hd', h('span', { html: L[r.ic], style: { background: RC[r.k] } }), h('h3', r.t)),
    h('p', r.d),
    h(
      'div.tags',
      h('span', RT[r.k].slice(0, -1)),
      r.n.map(x => h('span', RN[x]))
    ),
    h('button.btn.sm', { 'aria-label': 'Copiar ' + r.t, onclick: () => useRes(r) }, h('span', { html: I.copy }), 'Copiar')
  );
async function useRes(r) {
  const ok = await copyText(r.c),
    b0 = got();
  S.ok();
  if (ok && !DB.copied.includes(r.id)) {
    DB.copied.push(r.id);
    gain(5);
  }
  sheet(
    (box, close) => {
      const step = (i, t, s, x) => h('li', h('i', { html: I[i] }), h('div', h('b', t), h('small', s), x));
      const links = h(
        'div.go2',
        { style: { marginTop: '8px' } },
        [
          ['Claude', 'https://claude.ai/new'],
          ['ChatGPT', 'https://chatgpt.com/'],
          ['Gemini', 'https://gemini.google.com/app']
        ].map(([t, u]) => h('a.btn.sm', { href: u, target: '_blank', rel: 'noopener' }, t))
      );
      box.append(
        h('h2', { style: { paddingRight: '44px' } }, ok ? 'Pronto!' : 'Quase lá'),
        h(
          'p',
          ok
            ? 'Agora é só colar na sua IA e enviar — todo o resto acontece sozinho.'
            : 'Seu navegador bloqueou a cópia automática. O texto está selecionado abaixo: copie e cole na sua IA.'
        )
      );
      if (!ok) {
        const a = h('textarea', { readonly: true, rows: 5, 'aria-label': 'Conteúdo do recurso', style: { marginTop: '12px' } });
        a.value = r.c;
        box.append(a);
        setTimeout(() => {
          a.focus();
          a.select();
        }, 400);
      }
      box.append(
        h(
          'ol.guide',
          { style: { margin: '10px 0 14px' } },
          step(
            'chat',
            'Abra uma conversa nova',
            r.k === 'prompt'
              ? 'Funciona em qualquer assistente.'
              : r.k === 'skill'
                ? 'Melhor no Claude. Em outra IA, funciona como instrução da conversa.'
                : 'Melhor no Claude Code. No aplicativo, ele guia você tela por tela.',
            links
          ),
          step('paste', 'Cole no campo de mensagem', 'No celular, toque e segure. No computador, use Ctrl+V ou ⌘V.'),
          step(
            'send',
            'Envie e responda',
            r.k === 'prompt'
              ? 'A IA começa com uma pergunta e segue dali.'
              : r.k === 'skill'
                ? 'Ela instala a skill ou já começa a segui-la.'
                : 'Ela pede confirmação antes de instalar qualquer coisa.'
          )
        ),
        h('button.btn.go', { style: { width: '100%' }, onclick: () => close() }, 'Entendi')
      );
    },
    {
      label: 'Como usar: ' + r.t,
      fim: () => {
        const c = got().find(x => !b0.includes(x));
        c && toast('Conquista: ' + c);
      }
    }
  );
}

/* ---------- Fontes ---------- */
const srcList = id =>
  h(
    'div.stack',
    { style: { gap: '8px' } },
    SRC[id].map(([a, t, u, d]) =>
      h('a.src', { href: u, target: '_blank', rel: 'noopener' }, h('b', t), h('em', a), h('small', d), h('span', { html: I.out }))
    )
  );
/* a aba Fontes tem duas partes: os materiais do curso e os cursos gratuitos */
const partes = qual =>
  h(
    'div.seg.partes',
    { role: 'group', 'aria-label': 'O que ver em Fontes' },
    [
      ['cursos', 'Cursos gratuitos'],
      ['fontes', 'Materiais do curso']
    ].map(([r, t]) => h('button.chip', { 'aria-pressed': String(r === qual), onclick: () => r !== qual && go(r) }, t))
  );
function vCursos() {
  main.replaceChildren(
    h(
      'div.wrap.w',
      h('div.vh', h('h1', 'Fontes'), h('p', `${CURSOS.length} cursos gratuitos sobre IA, com certificado ou selo digital também gratuito. O botão abre a página oficial.`)),
      partes('cursos'),
      painelCursos()
    )
  );
}
function vSrc() {
  main.replaceChildren(
    h(
      'div.wrap',
      h(
        'div.vh',
        h('h1', 'Fontes'),
        h(
          'p',
          'Este curso reúne, traduz e explica 61 materiais de Anthropic, OpenAI, Google, MIT, Stanford, Adobe, Runway, Perplexity, NEJM AI, DeepLearning.AI e outras referências. Os links abrem o original, quase sempre em inglês.'
        )
      ),
      partes('fontes'),
      COURSE.map((m, i) =>
        h(
          'details.group',
          { open: i === 0 },
          h('summary', `${i + 1}. ${m.t}`, h('span', m.lessons.reduce((n, l) => n + SRC[l.id].length, 0) + ' fontes')),
          h(
            'div.in',
            m.lessons.map(l => [h('h3', l.t), srcList(l.id)])
          )
        )
      ),
      h(
        'p.fact',
        { style: { marginTop: '16px' } },
        'Curso independente, sem vínculo com as instituições citadas. Produtos, preços e regras foram conferidos em dezembro de 2026 e podem mudar. Os números das simulações são ilustrativos quando não há fonte indicada.'
      )
    )
  );
}

/* ---------- Perfil ---------- */
function editMe() {
  sheet(
    (box, close) => {
      const est = estudio(DB.av, DB.look, gravaVisual);
      const i = h('input', { type: 'text', maxlength: 24, autocomplete: 'nickname', enterkeyhint: 'done', 'aria-label': 'Seu nome' });
      i.value = DB.name;
      const f = h('p.note', { 'aria-live': 'polite' });
      const ok = () => {
        const v = i.value.replace(/[\u200B\u2060\uFEFF]/g, '').trim();
        if (!v) {
          f.textContent = 'Escreva um nome para continuar.';
          i.focus();
          return;
        }
        DB.name = v;
        DB.perf = carimbo(DB.perf);
        veste(est.valor());
        save();
        close();
        toast('Perfil atualizado');
      };
      i.onkeydown = e => {
        if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) ok();
      };
      box.append(
        h('h2', 'Editar perfil'),
        h('div.edita', est.palco, h('div.stack', { style: { gap: '6px' } }, h('label.stack', { style: { gap: '6px' } }, h('span.lab', 'Nome'), i), f)),
        est.painel,
        h('div.salva', h('button.btn.go', { onclick: ok }, 'Salvar'))
      );
    },
    { label: 'Editar perfil', fim: () => LAYERS.length || overlay || render() }
  );
}
function vMe() {
  const L0 = lvl(),
    nl = Object.keys(DB.done).length,
    nb = got();
  const all = !nextStep();
  main.replaceChildren(
    h(
      'div.wrap',
      h(
        'div.hero',
        euVivo(h('div.av', { html: avatarEu() })),
        h(
          'div',
          h('h1', DB.name),
          h('div.lvl', h('i', { style: { width: L0.pct + '%' } })),
          h(
            'p.note',
            L0.next ? `Nível ${L0.t}. Faltam ${nf(L0.next[0] - DB.xp)} energias para ${L0.next[1]}. Gastar não baixa o nível.` : 'Nível Constelação, o mais alto.'
          )
        )
      ),
      h(
        'div.row.acoes',
        h('button.btn.sm', { onclick: editMe }, h('span', { html: I.pen }), 'Editar nome e avatar'),
        h('button.btn.sm', { onclick: loja }, h('span', { html: I.bolt }), 'Loja de acessórios'),
        botaoInstalar()
      ),
      h('p.note.inv', `Acessórios: ${ACS.L.filter(a => ECO.tem(a.id)).length} de ${ACS.L.length}. ${ECO.BAUS.filter(b => DB.baus[b.id]).length} de ${ECO.BAUS.length} baús abertos.`),
      h(
        'div.stats',
        { style: { marginTop: '20px' } },
        [
          [nl + ' de 29', 'lições'],
          [nf(ECO.saldo()), 'energias'],
          [streak(), streak() === 1 ? 'dia seguido' : 'dias seguidos']
        ].map(([a, b]) => h('div.box', h('b', String(a)), h('br'), h('span', b)))
      ),
      all &&
        h(
          'div.diplo',
          { style: { marginTop: '20px' } },
          h('div.av', { html: avatarEu() }),
          h('h2', 'Toke: aprenda IA do zero'),
          h('p', {
            html: `<b>${esc(DB.name)}</b> completou as 29 lições e as 6 avaliações deste curso, com ${nf(DB.xp)} energias.`
          }),
          h(
            'p',
            { style: { color: '#3F5B8C' } },
            'Concluído em ' +
              new Date([...Object.values(DB.done), ...Object.values(DB.quiz).map(q => q.on)].sort().pop() + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) +
              '. Registro pessoal, sem valor de certificado. Guarde com uma captura de tela.'
          )
        ),
      h('h2.sec', 'Unidades'),
      COURSE.map((m, i) => {
        const p = modPct(m);
        return h(
          'div.mrow',
          h('b', `${i + 1}. ${m.t}`),
          h('span', Math.round(p * 100) + '%'),
          h('div.lvl', h('i', { style: { width: p * 100 + '%', background: m.cor } }))
        );
      }),
      DB.idea && [h('h2.sec', 'Sua ideia no mural'), h('div.paper', DB.idea)],
      h('h2.sec', `Conquistas: ${nb.length} de ${BADGES.length}`),
      h(
        'div.badges',
        BADGES.map(b =>
          h(
            'div.badge' + (b[3]() ? '.on' : ''),
            h('span', { html: L[b[2]] }),
            h('b', b[0]),
            h('span', b[1], b[3]() && h('span.sr', ' (conquistada)'))
          )
        )
      ),
      secInstalar(),
      h('h2.sec', 'Preferências'),
      h(
        'div.stack',
        sw('Sons e vibração', 'Um toque curto ao acertar, errar e concluir', DB.sound, v => {
          DB.sound = v;
          DB.perf = carimbo(DB.perf);
          save();
          S.ok();
        }),
        h(
          'div.row',
          h('button.btn.sm', { onclick: e => onboard(true, e.currentTarget) }, h('span', { html: I.play }), 'Rever o tutorial'),
          h('button.btn.sm', { onclick: backup }, h('span', { html: I.copy }), 'Levar para outro aparelho')
        )
      ),
      secSocial(sw),
      h('p.note', { style: { margin: '18px 0 6px' } }, 'Seu nome, avatar e progresso ficam só neste navegador. Nada é enviado.'),
      h('button.btn.sm.ghost', { style: { paddingLeft: 0 }, onclick: reset }, 'Apagar meu progresso'),
      h('p.note.autor', 'Criado por ', h('a', { href: 'https://www.instagram.com/_hadamo/', target: '_blank', rel: 'noopener' }, '@_hadamo'), ', no Instagram.')
    )
  );
}
const enc = () => btoa(unescape(encodeURIComponent(JSON.stringify(DB)))),
  dec = s => {
    /* um código de verdade tem poucos milhares de letras; gigante, ele enche o armazenamento */
    if (s.length > 3e5) throw 0;
    const o = JSON.parse(decodeURIComponent(escape(atob(s.replace(/\s/g, '')))));
    if (!o || typeof o.name !== 'string' || !o.done || typeof o.done !== 'object' || !Array.isArray(o.days) || !Array.isArray(o.copied))
      throw 0;
    return o;
  };
function backup() {
  sheet(
    (box, close) => {
      const a = h('textarea', {
          rows: 3,
          placeholder: 'Cole aqui o código do outro aparelho',
          'aria-label': 'Código do outro aparelho'
        }),
        f = h('p.note', { 'aria-live': 'polite' });
      box.append(
        h('h2', 'Levar para outro aparelho'),
        h(
          'div.stack',
          { style: { gap: '14px', marginTop: '10px' } },
          h('p', 'Copie o código aqui e cole nesta mesma tela, no outro aparelho. O progresso dos dois se soma, e o nome e o visual daqui continuam.'),
          h(
            'button.btn',
            {
              onclick: async () => {
                const c = enc(),
                  ok = await copyText(c);
                if (ok) f.textContent = 'Código copiado.';
                else {
                  a.value = c;
                  a.select();
                  f.textContent = 'Copie o código do campo abaixo.';
                }
              }
            },
            h('span', { html: I.copy }),
            'Copiar meu código'
          ),
          h('div.sep'),
          a,
          f,
          h(
            'button.btn.go',
            {
              onclick: () => {
                try {
                  const d = inteiro(dec(a.value)),
                    soma = peso(DB) > 0;
                  if (soma) {
                    const { name, av, look, sound, perf } = DB;
                    junta(d);
                    Object.assign(DB, { name, av, look, sound, perf });
                  }
                  else DB = Object.assign(d, { vida: DB.vida });
                  DB.av = clamp(+DB.av || 0, 0, AV.length - 1);
                  ECO.ajeita();
                  save();
                  close();
                  render();
                  toast(soma ? 'Progresso somado ao deste aparelho' : 'Progresso restaurado');
                } catch (_) {
                  f.textContent = 'Esse código não está completo. Copie de novo no outro aparelho.';
                }
              }
            },
            'Restaurar neste aparelho'
          )
        )
      );
    },
    { label: 'Levar para outro aparelho' }
  );
}
function reset() {
  sheet(
    (box, close) =>
      box.append(
        h('h2', 'Apagar meu progresso?'),
        h('p', 'Nome, energias, acessórios, lições e conquistas somem deste aparelho. Não dá para desfazer.'),
        h(
          'div.row',
          { style: { marginTop: '18px' } },
          h('button.btn', { onclick: () => close() }, 'Manter'),
          h(
            'button.btn',
            {
              style: { background: '#FFD5E3', boxShadow: '0 4px 0 #D07A9C' },
              onclick: () => {
                DB = Object.assign(structuredClone(BLANK), { vida: carimbo(DB.vida) });
                try {
                  localStorage.removeItem(RETRATO_KEY);
                } catch (_) {}
                save();
                scrolls = {};
                close();
                onboard();
              }
            },
            'Apagar tudo'
          )
        )
      ),
    { label: 'Apagar progresso' }
  );
}

/* ---------- Boas-vindas ---------- */
function onboard(again, from) {
  $$('.onb').forEach(x => x.remove());
  let i = 0,
    av = DB.av || 0,
    g = null,
    free = null;
  const N = again ? 5 : 6;
  const o = h('div.onb', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Boas-vindas', tabindex: '-1' }),
    view = h('div.view'),
    dots = h(
      'div.dots',
      { 'aria-hidden': 'true' },
      [...Array(N)].map(() => h('i'))
    );
  const names = [
    'Anthropic',
    'OpenAI',
    innerWidth < 380 ? 'DeepMind' : 'Google DeepMind',
    'MIT',
    'Stanford HAI',
    'Adobe',
    'Runway',
    'Perplexity',
    'NEJM AI',
    'DeepLearning.AI'
  ];
  const insts = h('div.insts', { 'aria-hidden': 'true' }, h('div', { html: toke('uau') }));
  insts.firstChild.style.cssText = 'position:absolute;left:50%;top:50%;translate:-50% -50%;width:104px';
  insts.firstChild.firstChild.style.position = 'static';
  insts.firstChild.firstChild.style.translate = 'none';
  /* As fontes se reúnem em volta do Toke conforme a página chega: quem as move é o dedo, não um relógio */
  const tags = names.map((n, k) => {
    const e = h('span', n),
      s = (k * 0.2 + 0.05) % 2,
      t = s < 1 ? s : 2 - s;
    e._t = t;
    e._u = (s < 1 ? 1 : -1) * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));
    insts.append(e);
    return e;
  });
  const ring = () => {
    const w = insts.clientWidth,
      H = insts.clientHeight;
    tags.forEach(e => {
      e.style.left = w / 2 + e._u * Math.min(w / 2 - 60, 215) + 'px';
      e.style.top = 20 + e._t * (H - 40) + 'px';
    });
  };
  /* 200 posições no trilho; a luz segue o dedo, e um toque longe leva a hora até lá sem saltar */
  const ceu = horas(100),
    luz = spring({ from: 100, to: 100, resp: 0.5, eps: 0.2, on: ceu.hora }),
    demo = h(
      'div.prev',
      ceu,
      range('Puxe e veja o cartão responder', {
        min: 0,
        max: 200,
        value: 100,
        fmt: v => ['Dia', 'Tarde', 'Entardecer', 'Anoitecer', 'Noite'][Math.round(v / 50)],
        on: v => {
          if (Math.abs(v - luz.x) > 14) return luz.to(v);
          luz.set(v);
          ceu.hora(v);
        }
      })
    );
  const pop = h('div.pop', { style: { visibility: 'hidden' } }, 'Pronto! Agora é só colar na sua IA e enviar.');
  const rs = h(
    'div.prev',
    h(
      'article.res',
      h('div.hd', h('span', { html: L.lupa, style: { background: RC.prompt } }), h('h3', 'Tutor que encontra suas lacunas')),
      h('p', 'Descobre o que você ainda não entendeu e ensina só o que falta.'),
      h('div.tags', h('span', 'Prompt'), h('span', 'Estudo')),
      h(
        'button.btn.sm',
        {
          onclick: () => {
            S.ok();
            if (!pop.style.visibility) return;
            pop.style.visibility = '';
            /* sai do botão que a chamou */
            pop.style.transformOrigin = '50% -20px';
            glide({
              from: 1,
              to: 0,
              soft: pop,
              resp: 0.34,
              parts: () => [
                [pop, t => ({ transform: `translateY(${-22 * t}px) scale(${1 - 0.1 * t})`, opacity: clamp(1 - t, 0, 1) })]
              ]
            });
          }
        },
        h('span', { html: I.copy }),
        'Copiar'
      )
    ),
    pop
  );
  const nm = h('input', {
      type: 'text',
      maxlength: 24,
      autocomplete: 'nickname',
      autocapitalize: 'words',
      spellcheck: 'false',
      enterkeyhint: 'done',
      placeholder: 'Seu nome',
      'aria-label': 'Seu nome',
      style: { textAlign: 'center', fontSize: '1.12rem' }
    }),
    est = again ? null : estudio(av, DB.look),
    big = est && est.palco,
    err = h('p.note', { 'aria-live': 'polite', style: { color: 'var(--yellow)', minHeight: '1.4em' } });
  nm.value = DB.name || '';
  const hero = tokeVivo(h('div', { html: toke('feliz'), style: { width: 'min(62vw,270px)' } }));
  const page = (art, t, p) => h('section', h('div.art', art), h('div.copy', h('h1', t), h('p', { html: p })));
  const pages = [
    page(
      hero,
      'A IA, vista por dentro',
      'Eu sou o Toke, um pedacinho de texto que virou guia. Em 29 lições curtas, você vai entender como a IA funciona e usar melhor o que ela faz.'
    ),
    page(
      insts,
      'As melhores aulas, em um só lugar',
      'Reunimos, traduzimos e explicamos as principais fontes validadas de ensino de IA: Anthropic, OpenAI, Google e DeepMind, MIT, Stanford HAI, Adobe, Runway, Perplexity, NEJM AI e DeepLearning.AI.'
    ),
    page(
      demo,
      'Aqui você aprende mexendo',
      'Os cartões são interativos: arraste, ligue, compare, monte. <b>Tudo o que é claro responde ao toque.</b> Quando você explora, a explicação aparece.'
    ),
    page(
      rs,
      'E leva ferramentas prontas',
      'Na Central de Recursos há pedidos prontos para estudar, trabalhar e organizar a semana. Toque em Copiar, cole na sua IA e siga as perguntas. Pode testar aqui.'
    ),
    page(rodaOngs(), SOCIAL.titulo, SOCIAL.texto.join('<span class="vao"></span>'))
  ];
  if (!again)
    pages.push(
      h(
        'section',
        big,
        h(
          'div.copy',
          h('h1', { style: { fontSize: 'clamp(1.6rem,6.5vw,2.4rem)' } }, 'Qual é o seu nome?'),
          h('p', 'Sem senha e sem cadastro. Fica salvo só neste aparelho.')
        ),
        h('div.stack', { style: { width: 'min(100%,440px)' } }, nm, err),
        est.painel
      )
    );
  view.append(...pages);
  const arts = pages.map(p => $('.art', p));
  /* Tudo sai da posição x: a página anda um para um, a ilustração um pouco mais, e as fontes se juntam */
  const parts = () => {
    const l = pages.map((p, k) => [p, x => ({ transform: `translateX(${(k - x) * 100}%)` })]);
    arts.forEach((a, k) => a && k !== 1 && l.push([a, x => ({ transform: `translateX(${(k - x) * 56}px)` })]));
    tags.forEach(e =>
      l.push([
        e,
        x => {
          const d = Math.min(1, Math.abs(1 - x));
          return {
            transform: `translate(${e._u * d * 90}px,${(2 * e._t - 1) * d * 130}px) scale(${1 - d * 0.2})`,
            opacity: 1 - d * 0.7
          };
        }
      ])
    );
    return l;
  };
  const near = (a, b) =>
    pages.forEach((p, k) => {
      p.style.visibility = k > Math.min(a, b) - 1 && k < Math.max(a, b) + 1 ? '' : 'hidden';
      p.inert = k !== i;
    });
  const skip = h('button.btn.sm.ghost', { onclick: () => (again ? close() : to(N - 1)) }),
    back = h('button.btn.ghost', { onclick: () => to(i - 1) }, 'Voltar'),
    next = h('button.btn.go', { onclick: () => (i < N - 1 ? to(i + 1) : end()) });
  const to = (k, v) => {
    i = clamp(k, 0, N - 1);
    dots.childNodes.forEach((d, j) => (d.className = j === i ? 'on' : ''));
    skip.textContent = again ? 'Fechar' : 'Pular';
    skip.style.visibility = !again && i === N - 1 ? 'hidden' : 'visible';
    back.hidden = !i;
    next.textContent = i === N - 1 ? (again ? 'Voltar ao perfil' : 'Entrar no curso') : i === 0 ? 'Quero conhecer' : i === 4 ? 'Entendi, vamos aprender' : 'Continuar';
    near(g.x, i);
    g.to(i, v, { at: i });
  };
  /* com o teclado do celular aberto, a tela ocupa só o que sobra: o campo e o botão de entrar continuam à vista */
  const vv = window.visualViewport,
    cabe = () => {
      const some = innerHeight - vv.height,
        on = vv.scale < 1.05 && some > 80;
      Object.assign(o.style, on ? { height: vv.height + 'px', bottom: 'auto', top: vv.offsetTop + 'px' } : { height: '', bottom: '', top: '' });
      if (on && document.activeElement === nm) nm.scrollIntoView({ block: 'center' });
    };
  const gone = () => {
      o.inert = true;
      o.style.pointerEvents = 'none';
      app.inert = false;
      removeEventListener('resize', ring);
      vv && ['resize', 'scroll'].forEach(t => vv.removeEventListener(t, cabe));
      removeEventListener('keydown', key);
      free && free();
      free = null;
    },
    close = () => {
      if (!free) return;
      gone();
      from && from.isConnected && from.focus({ preventScroll: true });
      glide({
        from: 0,
        to: 1,
        resp: 0.28,
        /* daqui em diante já está transparente */
        eps: 0.22,
        soft: o,
        parts: () => [[o, t => ({ transform: `translateY(${t * 40}px)`, opacity: clamp(1 - t * 1.3, 0, 1) })]],
        done: () => o.remove()
      });
    };
  const key = e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape' && again) close();
    if (e.target.closest('input,.estu') || !/^Arrow(Left|Right)$/.test(e.key)) return;
    to(i + (e.key === 'ArrowRight' ? 1 : -1));
  };
  const end = () => {
    if (again) return close();
    const v = nm.value.replace(/[\u200B\u2060\uFEFF]/g, '').trim();
    if (!v) {
      err.textContent = 'Escreva um nome ou apelido para entrar.';
      nm.focus();
      nope(nm);
      S.no();
      return;
    }
    DB.name = v;
    DB.perf = carimbo(DB.perf);
    veste(est.valor());
    DB.seen = true;
    save();
    S.done();
    const a = big.getBoundingClientRect();
    gone();
    scrolls = {};
    if (route() === 'trilha') render();
    else go('trilha');
    /* o avatar escolhido viaja até o lugar dele na trilha enquanto as boas-vindas se apagam */
    const t = $('.top .me .av', main),
      b = t && t.getBoundingClientRect();
    if (b && b.width && !calm()) {
      const fly = h('div.voo', { html: avatarEu(), 'aria-hidden': 'true' }),
        k = b.width / a.width;
      Object.assign(fly.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
      document.body.append(fly);
      big.style.visibility = t.style.visibility = 'hidden';
      glide({
        from: 0,
        to: 1,
        resp: 0.5,
        eps: 0.003,
        parts: () => [
          [fly, p => ({ transform: `translate(${(b.left - a.left) * p}px,${(b.top - a.top) * p}px) scale(${lerp(1, k, p)})` })],
          [o, p => ({ opacity: clamp(1 - p * 1.7, 0, 1) })]
        ],
        done: () => {
          t.style.visibility = '';
          fly.remove();
          o.remove();
        }
      });
    } else fade(o, 1, 0).onfinish = () => o.remove();
  };
  /* chaves de propósito: um manipulador que devolve false cancela a tecla, e nada se escreve no campo */
  nm.onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) end();
  };
  nm.oninput = () => (err.textContent = '');
  let p0 = 0,
    wd = 1;
  pan(view, {
    axis: 'x',
    start(e) {
      if (e.target.closest('input,.rng,.palco,.abas')) return false;
      wd = view.clientWidth;
      p0 = g.x;
      g.stop();
    },
    move(dx) {
      let x = p0 - dx / wd;
      if (x < 0) x = -rubber(-x, 1, 0.4);
      if (x > N - 1) x = N - 1 + rubber(x - N + 1, 1, 0.4);
      near(x, x);
      g.set(x);
    },
    end(dx, dy, vx, vy, e) {
      to(e.type === 'pointerup' ? clamp(Math.round(g.x - project(vx, 0.992) / wd), i - 1, i + 1) : i, -vx / wd);
    },
    rest: () => to(i)
  });
  o.append(h('header', h('div.logo', { html: toke('feliz') }), skip), view, h('footer', dots, h('div.row', back, next)));
  $('.logo', o).append('Toke: aprenda IA do zero');
  app.inert = true;
  document.body.append(o);
  if (again) free = layer(close);
  addEventListener('resize', ring);
  vv && ['resize', 'scroll'].forEach(t => vv.addEventListener(t, cabe));
  addEventListener('keydown', key);
  ring();
  g = glide({ from: 0, to: 0, resp: 0.4, parts, done: () => near(i, i) });
  to(0);
  o.focus({ preventScroll: true });
  /* ao rever, a tela chega pelo mesmo caminho por onde vai sair; na primeira vez, só o Toke se apresenta */
  if (again)
    glide({
      from: 1,
      to: 0,
      resp: 0.36,
      soft: o,
      parts: () => [[o, t => ({ transform: t ? `translateY(${t * 40}px)` : '', opacity: clamp(1 - t, 0, 1) })]]
    });
  else calm() || hop(hero, 90);
}

/* ---------- Início ---------- */
shell();
if (!DB.name) {
  DB.seen = false;
  render();
  onboard();
} else render();
document.documentElement.classList.add('ready');
iniciaPlataforma();
/* o 3D se prepara com a página parada; senão a primeira figura viva travaria a tela em que aparece */
calm() ||
  setTimeout(() => (window.requestIdleCallback || setTimeout)(() => {
    if (!G3.pronto()) return;
    const c = h('canvas', { width: 96, height: 96 }),
      f = BONECO.solto('feliz');
    BONECO.pinta(c.getContext('2d'), 96, f, f.t0, { fundo: false });
  }), 900);
