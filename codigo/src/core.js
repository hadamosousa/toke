/* Núcleo: utilitários, molas, arraste, som, armazenamento */
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp = (a, b, t) => a + (b - a) * t;
const nf = (n, d = 0) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
/* h('div.classe',{props},...filhos) */
function h(tag, props, ...kids) {
  const [t, ...cls] = tag.split('.');
  const e = document.createElement(t || 'div');
  if (cls.length) e.className = cls.join(' ');
  if (props && (typeof props !== 'object' || props.nodeType || Array.isArray(props))) {
    kids.unshift(props);
    props = null;
  }
  for (const k in props || {}) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') {
      for (const s in v) s.startsWith('--') ? e.style.setProperty(s, v[s]) : (e.style[s] = v[s]);
    } else if (k in e && typeof v !== 'string' && k !== 'list') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
const frag = html => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const RM = matchMedia('(prefers-reduced-motion:reduce)'),
  calm = () => QUIETO || RM.matches;
/* ligado enquanto a memória refaz um cartão: sem som, sem aviso, sem animação */
let QUIETO = false;

/* Mola em forma fechada: [posição, velocidade] em qualquer instante t */
function curve(x0, v0, to, z, w) {
  const d = x0 - to;
  if (z >= 1) {
    const b = v0 + w * d;
    return t => {
      const e = Math.exp(-w * t);
      return [to + (d + b * t) * e, (b - w * (d + b * t)) * e];
    };
  }
  const k = w * Math.sqrt(1 - z * z),
    a = z * w,
    b = (v0 + a * d) / k;
  return t => {
    const e = Math.exp(-a * t),
      c = Math.cos(k * t),
      s = Math.sin(k * t);
    return [to + e * (d * c + b * s), e * ((b * k - a * d) * c - (d * k + a * b) * s)];
  };
}
/* Mola por razão de amortecimento e resposta. Interrompível: h.to(novoAlvo) parte do que está na tela e conserva a velocidade. */
function spring(o) {
  let x = o.from ?? 0,
    v = o.v ?? 0,
    to = o.to ?? 0,
    f,
    t = 0,
    last = 0,
    raf = 0;
  const w = (2 * Math.PI) / (o.resp ?? 0.38),
    eps = o.eps ?? 0.3;
  const halt = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const tick = now => {
    t += last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    [x, v] = f(t);
    raf = 0;
    if (Math.abs(x - to) < eps && Math.abs(v) < eps * 20) {
      x = to;
      v = 0;
      o.on(x);
      o.done && o.done();
      return;
    }
    raf = requestAnimationFrame(tick);
    o.on(x);
  };
  const aim = () => {
    halt();
    if (calm()) {
      x = to;
      v = 0;
      o.on(x);
      o.done && setTimeout(o.done, 0);
      return;
    }
    f = curve(x, v, to, o.damp ?? 1, w);
    t = last = 0;
    raf = requestAnimationFrame(tick);
  };
  aim();
  if (raf) o.on(x);
  return {
    get x() {
      return x;
    },
    get v() {
      return v;
    },
    to(nt, nv) {
      to = nt;
      if (nv != null) v = nv;
      aim();
    },
    stop: halt,
    set(nx) {
      halt();
      x = nx;
      v = 0;
    }
  };
}
const fade = (e, a = 0, b = 1, ms = 160) => e.animate([{ opacity: a }, { opacity: b }], { duration: ms, easing: 'ease-out' });
/* A mesma mola desenhada fora da linha principal, para trocas de tela que acontecem enquanto a página seguinte é montada.
   parts: () => [[elemento, x => ({ transform, opacity })]]. Em movimento reduzido, vai direto ao fim e só esmaece `soft`
   (`at` é o valor em que ele está à mostra). */
function glide(o) {
  let x = o.from ?? 0,
    v = o.v ?? 0,
    to = o.to ?? 0,
    f = null,
    T = 0,
    turn = 0,
    an = [];
  const eps = o.eps ?? 0.002;
  const put = y => o.parts().forEach(([e, k]) => Object.assign(e.style, k(y)));
  const kill = l =>
    l.forEach(a => {
      a.onfinish = null;
      a.cancel();
    });
  const now = () => {
    if (f) [x, v] = f(Math.min(T, (an[0].currentTime || 0) / 1000));
  };
  const end = () => {
    x = to;
    v = 0;
    f = null;
    put(x);
    kill(an);
    an = [];
    o.done && o.done();
  };
  const aim = () => {
    const old = an;
    const k = ++turn;
    if (calm()) {
      const shown = to === (o.at ?? 0),
        e = o.soft;
      f = null;
      an = [];
      kill(old);
      x = to;
      v = 0;
      if (shown || !e) put(x);
      if (e) fade(e, +!shown, +shown);
      setTimeout(
        () => {
          if (k !== turn) return;
          put(x);
          o.done && o.done();
        },
        /* quem chega já cobre quem sai: só a despedida espera o esmaecimento */
        e && !shown ? 150 : 0
      );
      return;
    }
    const g = curve(x, v, to, o.damp ?? 1, (2 * Math.PI) / (o.resp ?? 0.36)),
      ys = [x];
    for (T = 1 / 60; T < 1.6; T += 1 / 60) {
      const [a, b] = g(T);
      if (Math.abs(a - to) < eps && Math.abs(b) < eps * 20) break;
      ys.push(a);
    }
    ys.push(to);
    an = o.parts().map(([e, k]) => e.animate(ys.map(k), { duration: T * 1000, fill: 'both' }));
    f = g;
    kill(old);
    if (an[0]) an[0].onfinish = end;
  };
  aim();
  return {
    get x() {
      now();
      return x;
    },
    get v() {
      now();
      return v;
    },
    to(nt, nv, p) {
      now();
      to = nt;
      if (nv != null) v = nv;
      Object.assign(o, p);
      aim();
    },
    /* congela no ponto em que está, para o dedo assumir */
    stop() {
      turn++;
      now();
      f = null;
      put(x);
      kill(an);
      an = [];
    },
    set(nx) {
      turn++;
      f = null;
      x = nx;
      v = 0;
      put(x);
      kill(an);
      an = [];
    }
  };
}
const project = (v, d = 0.998) => ((v / 1000) * d) / (1 - d);
const rubber = (over, dim, c = 0.55) => (over * dim * c) / (dim + c * Math.abs(over));

/* Posição de um elemento na tela: uma mola por eixo. Ocupa a propriedade `translate`; `transform` e `scale` ficam livres. */
function place(e) {
  if (e._pl) return e._pl;
  let x = 0,
    y = 0,
    sx = null,
    sy = null;
  const put = () => (e.style.translate = x || y ? `${x}px ${y}px` : '');
  const halt = () => {
    sx && sx.stop();
    sy && sy.stop();
    sx = sy = null;
  };
  return (e._pl = {
    get x() {
      return x;
    },
    get y() {
      return y;
    },
    set(nx, ny) {
      halt();
      x = nx;
      y = ny;
      put();
    },
    to(nx, ny, { vx = sx ? sx.v : 0, vy = sy ? sy.v : 0, damp = 1, resp = 0.32, done } = {}) {
      halt();
      let n = 2;
      const end = () => !--n && done && done();
      sx = spring({ from: x, to: nx, v: vx, damp, resp, done: end, on: q => ((x = q), put()) });
      sy = spring({ from: y, to: ny, v: vy, damp, resp, done: end, on: q => ((y = q), put()) });
    },
    get vel() {
      return [sx ? sx.v : 0, sy ? sy.v : 0];
    }
  });
}
const mid = r => [r.left + r.width / 2, r.top + r.height / 2];
/* Leva `e` do ponto a (centro, na tela) até o lugar dele agora */
function slip(e, a, o) {
  const p = place(e),
    b = mid(e.getBoundingClientRect()),
    [vx, vy] = p.vel,
    x = a[0] - b[0] + p.x,
    y = a[1] - b[1] + p.y;
  if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5 && !p.x && !p.y) return;
  p.set(x, y);
  p.to(0, 0, { vx, vy, ...o });
}
/* Muda a página e faz o que trocou de lugar deslizar a partir de onde estava */
function flow(els, fn, o) {
  if (calm()) return fn();
  const a = els.map(e => {
    const r = e.getBoundingClientRect();
    return [r.left, r.top];
  });
  const res = fn();
  els.forEach((e, i) => {
    if (!e.isConnected) return;
    const r = e.getBoundingClientRect();
    slip(e, [a[i][0] + r.width / 2, a[i][1] + r.height / 2], o);
  });
  return res;
}
/* Recusa curta: a peça balança uma vez */
const nope = e =>
  calm() ||
  e.animate(
    [0, -7, 6, -4, 2, 0].map(x => ({ translate: x + 'px 0' })),
    { duration: 340, easing: 'ease-out' }
  );

/* Quantos dedos estão na tela, para nada se mexer debaixo deles */
let DOWN = 0;
addEventListener('pointerdown', () => DOWN++, true);
['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => (DOWN = Math.max(0, DOWN - 1)), true));

/* Gesto genérico, com a velocidade dos últimos 100 ms.
   start → false recusa. rest: o dedo saiu sem arrastar, ou o gesto era de outro eixo (retome o que start congelou).
   hold(e): tempo de espera, em ms, para pegar a peça sem tirar a rolagem da página. */
function pan(el, { start, move, end, tap, rest, hold, slop = 6, axis }) {
  let live = false,
    on = false;
  if (hold) el.addEventListener('touchmove', e => on && e.cancelable && e.preventDefault(), { passive: false });
  el.addEventListener('pointerdown', e => {
    if (live || e.button || (start && start(e) === false)) return;
    live = true;
    on = false;
    let x0 = e.clientX,
      y0 = e.clientY,
      dx = 0,
      dy = 0,
      hist = [[e.timeStamp, x0, y0]];
    const wait = hold ? hold(e) : 0;
    const take = ev => {
      on = true;
      try {
        el.setPointerCapture(e.pointerId);
      } catch (_) {}
      move && move(dx, dy, ev);
    };
    const tm = wait ? setTimeout(() => take(e), wait) : 0;
    const mv = ev => {
      if (ev.pointerId !== e.pointerId) return;
      dx = ev.clientX - x0;
      dy = ev.clientY - y0;
      hist.push([ev.timeStamp, ev.clientX, ev.clientY]);
      while (hist.length > 2 && ev.timeStamp - hist[0][0] > 100) hist.shift();
      if (on) return move && move(dx, dy, ev);
      const d = Math.hypot(dx, dy);
      if (d < slop) return;
      if (wait || (axis === 'x' && Math.abs(dy) > Math.abs(dx))) {
        off();
        rest && rest(ev);
        return;
      }
      /* parte de onde está, sem saltar a folga */
      x0 += (dx * slop) / d;
      y0 += (dy * slop) / d;
      dx = ev.clientX - x0;
      dy = ev.clientY - y0;
      take(ev);
    };
    const off = () => {
      live = false;
      clearTimeout(tm);
      removeEventListener('pointermove', mv);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
    };
    const up = ev => {
      if (ev.pointerId !== e.pointerId) return;
      off();
      if (!on) {
        ev.type === 'pointerup' && tap && tap(ev);
        rest && rest(ev);
        return;
      }
      on = false;
      el._dragged = ev.timeStamp;
      const a = hist[0],
        b = hist[hist.length - 1],
        dt = Math.max(8, b[0] - a[0]) / 1000,
        still = ev.type === 'pointercancel' || ev.timeStamp - b[0] > 70;
      end && end(dx, dy, still ? 0 : (b[1] - a[1]) / dt, still ? 0 : (b[2] - a[2]) / dt, ev);
    };
    addEventListener('pointermove', mv);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  });
}
/* Rola a página enquanto a peça estiver na borda; off é quanto rolou desde o começo */
function edge(el, again) {
  const sc = el.closest('.lbody'),
    r = sc && sc.getBoundingClientRect(),
    s0 = sc ? sc.scrollTop : 0;
  let y = 0,
    y0 = null,
    raf = 0,
    off = 0;
  const run = () => {
    raf = 0;
    const k = y > r.bottom - 56 ? (y - r.bottom + 56) / 56 : y < r.top + 56 ? (y - r.top - 56) / 56 : 0;
    if (!k || (y - y0) * k < 0 || Math.abs(y - y0) < 16) return;
    sc.scrollTop += clamp(k, -1, 1) * 9;
    const n = sc.scrollTop - s0;
    if (n === off) return;
    off = n;
    again();
    raf = requestAnimationFrame(run);
  };
  return {
    get off() {
      return off;
    },
    at(ny) {
      y = ny;
      y0 ??= ny;
      if (sc && !raf) raf = requestAnimationFrame(run);
    },
    stop() {
      cancelAnimationFrame(raf);
    }
  };
}

/* Arrastar peças para zonas, com alternativa por toque e teclado.
   drop(peça, zona) muda a página e devolve se coube; quem viaja até o lugar é a peça (ou o que entrou na zona no lugar dela). */
function dnd(root, { chips, zones, drop }) {
  let sel = null;
  const cz = () => (typeof zones === 'function' ? zones() : zones);
  const pick = c => {
    sel = c;
    $$('.sel', root).forEach(x => x.classList.remove('sel'));
    cz().forEach(z => z.classList.toggle('can', !!c));
    if (c) c.classList.add('sel');
  };
  const land = (c, z, v) => {
    const a = mid(c.getBoundingClientRect()),
      near = [...c.parentElement.children].filter(x => x !== c && !x.contains(z)),
      blocks = cz().filter(q => q.classList.contains('zone')),
      rest = [...root.children].filter(x => !x.contains(c) && !blocks.some(q => x.contains(q)) && !x.contains(z));
    const ok = flow([...near, ...blocks, ...rest], () => drop(c, z));
    if (!ok) return false;
    const e = c.isConnected ? c : z.firstElementChild;
    c.classList.remove('up');
    if (e && !calm()) {
      e.classList.add('dragging');
      slip(e, a, { ...v, resp: 0.34, done: () => e.classList.remove('dragging') });
    } else c.classList.remove('dragging');
    return true;
  };
  const bind = c => {
    c.classList.add('dragable');
    c._volta = j => land(c, cz()[j]);
    const p = place(c);
    let bx, by, over, ed, rc, last;
    const hit = (x, y) => {
      let best = null,
        near = 14;
      for (const [z, r] of rc) {
        const t = r.top - ed.off,
          d = Math.max(r.left - x, x - r.right, t - y, y - (t + r.height));
        if (d < near) {
          near = d;
          best = z;
        }
      }
      return best;
    };
    const draw = () => {
      const [dx, dy, x, y] = last;
      p.set(bx + dx, by + dy + ed.off);
      const z = hit(x, y);
      if (z !== over) {
        over && over.classList.remove('over');
        over = z;
        z && z.classList.add('over');
      }
    };
    pan(c, {
      start() {
        if (c.disabled || c.classList.contains('fixed')) return false;
        p.set(p.x, p.y);
        [bx, by] = [p.x, p.y];
        over = ed = null;
      },
      rest() {
        if (p.x || p.y) p.to(0, 0, { done: () => c.classList.remove('dragging') });
      },
      move(dx, dy, ev) {
        if (!ed) {
          ed = edge(c, draw);
          rc = cz().map(z => [z, z.getBoundingClientRect()]);
          c.classList.add('dragging', 'up');
        }
        last = [dx, dy, ev.clientX, ev.clientY];
        ed.at(ev.clientY);
        draw();
      },
      end(dx, dy, vx, vy, ev) {
        ed.stop();
        const z = ev.type === 'pointerup' && over;
        over && over.classList.remove('over');
        const v = { vx, vy, damp: 0.82 };
        z && anota(c, cz().indexOf(z));
        if (!z || !land(c, z, v)) {
          c.classList.remove('up');
          p.to(0, 0, { ...v, resp: 0.34, done: () => c.classList.remove('dragging') });
        }
        pick(null);
      }
    });
    c.addEventListener('click', ev => {
      if (c.classList.contains('fixed') || c.disabled || (c._dragged && ev.timeStamp - c._dragged < 60)) return;
      ev.stopPropagation();
      pick(sel === c ? null : c);
    });
  };
  chips.forEach(bind);
  cz().forEach(z => {
    z.tabIndex = 0;
    z.setAttribute('role', 'button');
    const go = () => {
      if (!sel) return;
      const c = sel;
      pick(null);
      if (!land(c, z)) nope(c);
    };
    z.addEventListener('click', go);
    z.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === z) {
        e.preventDefault();
        go();
      }
    });
  });
  return { bind };
}

/* Som curto sintetizado e vibração: só ao acertar, errar, encaixar e concluir. Toques comuns são silenciosos. */
const S = {
  ctx: null,
  t: -1e9,
  on: () => DB.sound !== false,
  /* deixa o áudio pronto no primeiro toque, para o som sair no quadro do acerto */
  wake() {
    if (!this.on()) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    } catch (_) {}
  },
  play(notes, type = 'triangle', vol = 0.06) {
    if (QUIETO || !this.on()) return;
    this.t = performance.now();
    this.wake();
    try {
      const c = this.ctx;
      notes.forEach(([f, t, d]) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(0, c.currentTime + t);
        g.gain.linearRampToValueAtTime(vol, c.currentTime + t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t + d);
        o.connect(g).connect(c.destination);
        o.start(c.currentTime + t);
        o.stop(c.currentTime + t + d + 0.02);
      });
    } catch (_) {}
  },
  buzz(p) {
    try {
      !QUIETO && this.on() && navigator.vibrate && navigator.vibrate(p);
    } catch (_) {}
  },
  tick() {},
  snap() {
    this.buzz(8);
  },
  /* a explicação apareceu: calado se o acerto acabou de soar */
  idea() {
    if (performance.now() - this.t < 120) return;
    this.play([
      [659, 0, 0.1],
      [880, 0.08, 0.18]
    ]);
  },
  /* fim de lição: três notas curtas */
  done() {
    this.play([
      [587, 0, 0.12],
      [784, 0.08, 0.14],
      [988, 0.16, 0.26]
    ]);
    this.buzz(14);
  },
  ok() {
    this.play([
      [587, 0, 0.12],
      [880, 0.08, 0.2]
    ]);
    this.buzz(12);
  },
  no() {
    this.play([[196, 0, 0.16]], 'sine', 0.07);
    this.buzz([18, 40, 18]);
  },
  win() {
    this.play([
      [523, 0, 0.14],
      [659, 0.09, 0.14],
      [784, 0.18, 0.16],
      [1047, 0.28, 0.36]
    ]);
    this.buzz([14, 50, 24]);
  }
};

['pointerup', 'keydown'].forEach(t => addEventListener(t, () => S.ctx || S.wake(), true));
document.addEventListener('visibilitychange', () => {
  if (!S.ctx) return;
  document.hidden ? S.ctx.suspend().catch(() => {}) : S.wake();
});

/* Perfil e progresso: um único registro no aparelho */
const KEY = 'toke:v1';
const BLANK = {
  name: '',
  av: 0,
  look: {},
  inv: [],
  baus: {},
  compras: {},
  eco: 0,
  seen: false,
  done: {},
  cards: {},
  quiz: {},
  xp: 0,
  days: [],
  sound: true,
  copied: [],
  idea: '',
  ideaEm: 0,
  meio: {},
  hist: [],
  ult: '',
  vida: 0, /* muda ao apagar tudo: a outra aba não devolve o que foi apagado */
  perf: 0 /* quando nome, visual e som mudaram: vale o mais recente */
};
/* carimbo que só anda para a frente, mesmo que o relógio do aparelho volte */
const carimbo = antes => Math.max(Date.now(), (+antes || 0) + 1);
let MEM = null;
/* completa o que faltar ou vier nulo com o registro em branco */
const inteiro = o => {
  const b = structuredClone(BLANK);
  if (!o || typeof o !== 'object' || Array.isArray(o)) return b;
  for (const k in o) {
    const v = o[k];
    if (k in b && (v == null || typeof v !== typeof b[k] || Array.isArray(v) !== Array.isArray(b[k]))) continue;
    b[k] = v;
  }
  for (const g of ['quiz', 'cards', 'meio']) for (const i in b[g]) if (!b[g][i] || typeof b[g][i] !== 'object') delete b[g][i];
  for (const i in b.cards) b.cards[i] = Array.isArray(b.cards[i]) ? b.cards[i].filter(Number.isInteger) : [];
  for (const i in b.quiz) if (!(b.quiz[i].best >= 0)) b.quiz[i].best = 0;
  for (const i in b.compras) if (!(b.compras[i] > 0)) delete b.compras[i];
  for (const g of ['days', 'copied', 'inv']) b[g] = b[g].filter(x => typeof x === 'string');
  b.hist = b.hist.filter(Array.isArray);
  b.xp = clamp(Math.round(b.xp) || 0, 0, 1e5);
  b.name = b.name.trim().slice(0, 24);
  return b;
};
/* O curso já teve outro nome: o progresso guardado com ele passa para o atual, uma vez */
try {
  const velha = 'por-dentro-da-ia:v1';
  Object.keys(localStorage)
    .filter(k => k.startsWith(velha))
    .forEach(k => {
      const n = KEY + k.slice(velha.length);
      if (localStorage.getItem(n) == null) localStorage.setItem(n, localStorage.getItem(k));
      localStorage.removeItem(k);
    });
} catch (_) {}
const load = () => {
  let r = null;
  try {
    r = localStorage.getItem(KEY);
    return inteiro(r ? JSON.parse(r) : {});
  } catch (_) {
    /* registro ilegível: guarda uma cópia antes que o novo o substitua */
    try {
      r && localStorage.setItem(KEY + ':quebrado', r);
    } catch (_) {}
    return MEM || structuredClone(BLANK);
  }
};
let DB = load();
const save = () => {
  MEM = DB;
  try {
    localStorage.setItem(KEY, JSON.stringify(DB));
  } catch (_) {
    if (!save.told) toast('Este navegador não está guardando o progresso. Ele some ao fechar a página.');
    save.told = true;
  }
};
const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function gain(n) {
  DB.xp += n;
  const t = today();
  if (!DB.days.includes(t)) DB.days.push(t);
  save();
}
function streak() {
  let n = 0;
  const d = new Date();
  if (!DB.days.includes(today(d))) d.setDate(d.getDate() - 1);
  while (DB.days.includes(today(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

async function copyText(t) {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch (_) {}
  const foco = document.activeElement;
  const a = h('textarea', { style: { position: 'fixed', top: '0', left: '0', opacity: '0' }, readonly: true });
  a.value = t;
  document.body.append(a);
  a.select();
  a.setSelectionRange(0, t.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (_) {}
  a.remove();
  foco && foco.isConnected && foco.focus({ preventScroll: true });
  return ok;
}
/* Um aviso por vez: o seguinte troca o texto, e ele sai por onde entrou */
let TOAST = null;
function toast(m) {
  /* alguém tirou o aviso da tela: este nasce novo */
  if (TOAST && !TOAST.e.isConnected) {
    clearTimeout(TOAST.t);
    TOAST = null;
  }
  if (!TOAST) {
    const e = h('div.toast', { role: 'status' });
    document.body.append(e);
    const me = (TOAST = { e });
    me.g = glide({
      from: 1,
      to: 0,
      resp: 0.32,
      eps: 0.01,
      soft: e,
      parts: () => [[e, t => ({ transform: `translateY(${t * 26}px)`, opacity: clamp(1 - t, 0, 1) })]],
      done: () => {
        if (!me.out) return;
        e.remove();
        if (TOAST === me) TOAST = null;
      }
    });
  }
  const me = TOAST;
  me.e.textContent = m;
  me.out = false;
  me.g.x && me.g.to(0);
  clearTimeout(me.t);
  me.t = setTimeout(
    () => {
      me.out = true;
      me.g.to(1);
    },
    Math.max(2600, m.length * 70)
  );
}

/* Camadas abertas por cima da página (folhas, tutorial): o voltar do aparelho fecha só a de cima */
const LAYERS = [];
let layerId = 0;
function layer(shut) {
  const l = { id: Date.now() + '-' + ++layerId, shut };
  LAYERS.push(l);
  try {
    history.pushState({ layer: l.id }, '');
  } catch (_) {}
  return () => {
    const k = LAYERS.indexOf(l);
    if (k < 0) return;
    LAYERS.splice(k, 1);
    /* depois da tarefa atual: se alguém navegou ao fechar, a entrada extra já ficou para trás */
    setTimeout(() => history.state && history.state.layer === l.id && history.back(), 0);
  };
}
addEventListener('popstate', () => {
  const l = LAYERS[LAYERS.length - 1];
  if (l && (!history.state || history.state.layer !== l.id)) l.shut();
});

/* Folha modal: puxe para baixo pela alça ou pelo conteúdo no topo; pode ser pega de volta enquanto fecha */
function sheet(build, { label = 'Janela', fim } = {}) {
  const prev = document.activeElement,
    same = prev && prev.textContent,
    scr = h('div.scrim'),
    box = h('div.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': label, tabindex: '-1' }),
    grab = h('div.grab');
  let desk = innerWidth >= 980,
    H = 600,
    open = true,
    free = null,
    g;
  const parts = () => [
    [scr, t => ({ opacity: clamp(1 - t, 0, 1) })],
    [
      box,
      desk
        ? t => ({ transform: `translate(-50%,-50%) scale(${1 - 0.08 * t})`, opacity: clamp(1 - t, 0, 1) })
        : t => ({ transform: `translateY(${t * H}px)`, opacity: 1 })
    ]
  ];
  const live = on => {
    open = on;
    scr.style.pointerEvents = on ? '' : 'none';
    if (on) {
      addEventListener('keydown', key, true);
      free = layer(close);
    } else {
      removeEventListener('keydown', key, true);
      free();
      /* o foco volta já, e não depois da animação */
      setTimeout(() => {
        const b = prev && prev.isConnected ? prev : same && $$('main button').find(x => x.textContent === same);
        open || LAYERS.length || (b && b.focus({ preventScroll: true }));
      }, 0);
    }
  };
  const close = v => {
    if (!open) return;
    live(false);
    g.to(1, typeof v === 'number' ? v / H : null, { resp: 0.3, damp: 1, eps: 0.004 });
  };
  const key = e => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    }
    if (e.key === 'Tab') {
      const f = $$('button,a[href],input,textarea,summary,[tabindex="0"]', box).filter(x => x.offsetParent);
      if (!f.length) return;
      const a = f[0],
        b = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === box)) {
        b.focus();
        e.preventDefault();
      } else if (!e.shiftKey && document.activeElement === b) {
        a.focus();
        e.preventDefault();
      }
    }
  };
  box.append(grab, h('button.ico.x', { 'aria-label': 'Fechar', onclick: () => close(), html: I.x }));
  build(box, close);
  document.body.append(scr, box);
  H = box.offsetHeight + 40;
  if (desk && prev && prev !== document.body) {
    /* no computador, a janela cresce a partir do botão que a abriu */
    const r = prev.getBoundingClientRect(),
      [x, y] = mid(r),
      w = box.offsetWidth,
      ht = box.offsetHeight;
    if (r.width) box.style.transformOrigin = `${x - (innerWidth - w) / 2}px ${y - (innerHeight - ht) / 2}px`;
  }
  /* o segundo toque de um toque duplo cai no fundo: não é pedido para fechar */
  const born = performance.now();
  scr.onclick = () => performance.now() - born > 350 && close();
  live(true);
  const size = () => {
    if (!box.isConnected) return removeEventListener('resize', size);
    desk = innerWidth >= 980;
    H = box.offsetHeight + 40;
    g.set(open ? 0 : 1);
  };
  addEventListener('resize', size);
  g = glide({
    from: 1,
    to: 0,
    resp: 0.36,
    parts,
    soft: box,
    done: () => {
      if (open) return;
      removeEventListener('resize', size);
      scr.remove();
      box.remove();
      fim && fim();
    }
  });
  box.focus({ preventScroll: true });
  let base = 0;
  const hold = () => {
      base = g.x;
      g.stop();
    },
    drag = dy => {
      const t = base + dy / H;
      g.set(t < 0 ? -rubber(-t * H, H, 0.35) / H : t);
    },
    drop = vy => {
      if (g.x + project(vy, 0.99) / H > 0.4) open ? close(vy) : g.to(1, vy / H);
      else {
        if (!open) live(true);
        g.to(0, vy / H, { damp: vy ? 0.86 : 1, resp: 0.34, eps: 0.002 });
      }
    };
  pan(grab, {
    slop: 2,
    start: hold,
    move: (dx, dy) => drag(dy),
    end: (dx, dy, vx, vy) => drop(vy),
    rest: () => (open ? g.to(0) : g.to(1))
  });
  /* com o conteúdo no topo, puxar para baixo leva a folha; no resto, rola */
  let t0 = null,
    own = false,
    hist = [];
  box.addEventListener(
    'touchstart',
    e => {
      const p = e.touches[0];
      own = false;
      t0 = !desk && e.touches.length === 1 && !e.target.closest('.grab,textarea,input') ? [p.clientX, p.clientY] : null;
      hist = [];
    },
    { passive: true }
  );
  box.addEventListener(
    'touchmove',
    e => {
      if (!t0) return;
      const p = e.touches[0],
        dx = p.clientX - t0[0],
        dy = p.clientY - t0[1];
      if (!own) {
        if (!dx && !dy) return;
        if (!(dy > 0 && dy > Math.abs(dx) && box.scrollTop <= 0) || !e.cancelable) {
          t0 = null;
          return;
        }
        own = true;
        t0[1] = p.clientY;
        hold();
      }
      e.preventDefault();
      hist.push([e.timeStamp, p.clientY]);
      while (hist.length > 2 && e.timeStamp - hist[0][0] > 100) hist.shift();
      drag(p.clientY - t0[1]);
    },
    { passive: false }
  );
  ['touchend', 'touchcancel'].forEach(t =>
    box.addEventListener(t, e => {
      if (!own) return;
      own = false;
      const a = hist[0],
        b = hist[hist.length - 1];
      drop(t === 'touchcancel' || e.timeStamp - b[0] > 70 ? 0 : ((b[1] - a[1]) / Math.max(8, b[0] - a[0])) * 1000);
    })
  );
  return close;
}

/* Confete: sai de um ponto, no quadro do acontecimento, e some junto com a tela que o chamou */
function confetti({ from, n = 70, host } = {}) {
  if (calm()) return;
  const c = h('canvas', { 'aria-hidden': 'true' });
  c.id = 'fx';
  document.body.append(c);
  const W = (c.width = innerWidth),
    Hh = (c.height = innerHeight),
    g = c.getContext('2d'),
    cs = ['#01CFB5', '#3DF3D5', '#fff', '#FFC649', '#6DB3FF'],
    [X, Y] = from ? mid(from.getBoundingClientRect()) : [W / 2, Hh * 0.42];
  const p = Array.from({ length: n }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.5,
      v = 260 + Math.random() * 620;
    return {
      x: X + Math.cos(a) * 24,
      y: Y + Math.sin(a) * 24,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v * 1.15,
      r: Math.random() * 6,
      s: 7 + Math.random() * 8,
      c: cs[(Math.random() * 5) | 0]
    };
  });
  let t0 = 0,
    l = 0;
  const f = t => {
    if (!t0) t0 = l = t;
    const dt = Math.min(0.04, (t - l) / 1000),
      end = clamp((2100 - (t - t0)) / 500, 0, 1);
    l = t;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, Hh);
    g.globalAlpha = end;
    let vivos = 0;
    for (const q of p) {
      q.vy += 1300 * dt;
      q.vx *= 1 - 0.9 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.r += dt * 5;
      if (q.y > Hh + 20) continue;
      vivos++;
      const k = Math.cos(q.r),
        z = Math.sin(q.r);
      g.setTransform(k, z, -z, k, q.x, q.y);
      g.fillStyle = q.c;
      g.fillRect(-q.s / 2, -q.s / 2.6, q.s, q.s / 1.3);
    }
    if (end && vivos && (!host || host.isConnected)) requestAnimationFrame(f);
    else c.remove();
  };
  requestAnimationFrame(f);
}
/* Número que sobe até o valor, uma vez */
function countUp(e, n, suf = '') {
  const w = nf(n) + suf;
  e.setAttribute('aria-label', w);
  e.style.minWidth = w.length + 'ch';
  spring({ from: 0, to: n, resp: 0.7, eps: 0.5, on: v => (e.textContent = nf(Math.round(v)) + suf) });
}

/* Controles prontos */
function range(label, { min = 0, max = 100, step = 1, value = 50, fmt = v => v, on }) {
  const o = h('output'),
    i = h('input', { type: 'range', min, max, step, 'aria-label': label });
  i.value = value;
  /* a bola desenhada segue o dedo sem degraus; o valor continua sendo o do campo, com as paradas dele */
  const cheio = h('i.cheio'),
    bola = h('i.bola'),
    faixa = h('span.faixa', h('i.trilha-r', cheio), bola, i),
    alvo = () => (+i.value - min) / (max - min);
  let q = (value - min) / (max - min),
    mola = null,
    solto = true,
    tocou = false;
  const poe = x => {
      q = x;
      faixa.style.setProperty('--q', x);
    },
    vai = x => {
      if (QUIETO || calm() || !faixa.isConnected) {
        mola && mola.stop();
        mola = null;
        return poe(x);
      }
      if (mola) mola.to(x);
      else mola = spring({ from: q, to: x, resp: 0.22, damp: 0.86, eps: 0.0015, on: poe, done: () => (mola = null) });
    };
  const segue = e => {
    const r = i.getBoundingClientRect();
    const x = clamp((e.clientX - r.left - 17) / (r.width - 34), 0, 1);
    if (mola && Math.abs(x - q) > 0.08) return vai(x);
    mola && mola.stop();
    mola = null;
    poe(x);
  };
  i.addEventListener('pointerdown', e => {
    if (e.button) return;
    solto = false;
    const r = i.getBoundingClientRect();
    /* pegou na bola: ela já sai junto. No trilho, espera o campo aceitar o toque */
    tocou = Math.abs(e.clientX - r.left - 17 - q * (r.width - 34)) < 24;
  });
  i.addEventListener('pointermove', e => solto || !tocou || segue(e));
  ['pointerup', 'pointercancel', 'change'].forEach(t => i.addEventListener(t, () => ((solto = true), (tocou = false), vai(alvo()))));
  const up = u => {
    const v = +i.value;
    if (solto || !u) vai(alvo());
    else {
      tocou || vai(alvo());
      tocou = true;
    }
    o.textContent = fmt(v);
    i.setAttribute('aria-valuetext', fmt(v));
    on && on(v, u);
  };
  /* enquanto a faixa anda, o leitor de tela ouve só o valor dela; o resultado é lido quando ela para */
  let quieto = 0;
  i.addEventListener('input', () => {
    const st = i.closest('.stage');
    if (st && !QUIETO) {
      $$('[aria-live=polite]', st).forEach(x => ((x._cala = true), x.setAttribute('aria-live', 'off')));
      clearTimeout(quieto);
      quieto = setTimeout(
        () =>
          $$('[aria-live=off]', st).forEach(x => {
            if (!x._cala) return;
            x._cala = false;
            x.setAttribute('aria-live', 'polite');
            x.contains(i) || x.contains(document.activeElement) || x.replaceChildren(...x.childNodes);
          }),
        450
      );
    }
    up(true);
  });
  const e = h('div.rng', h('div', h('span.lab', label), o), faixa);
  e.input = i;
  e.refresh = () => up(false);
  Object.defineProperty(e, 'value', {
    get: () => +i.value,
    set: v => {
      i.value = v;
      up(false);
    }
  });
  poe(q);
  /* reserva a largura do maior valor: o cabeçalho não muda de altura no meio do arraste */
  let maior = '';
  for (let k = 0, n = Math.min(120, Math.round((max - min) / step) || 1); k <= n; k++) {
    const x = String(fmt(+min + Math.round(((max - min) * k) / n / step) * step));
    if (x.length > maior.length) maior = x;
  }
  o.dataset.maior = maior;
  o.textContent = fmt(value);
  return e;
}
function sw(label, sub, on, cb) {
  const b = h(
    'button.sw',
    { role: 'switch', 'aria-checked': String(!!on) },
    h('i'),
    h('span', h('b', label), sub && h('small', sub))
  );
  b.onclick = () => {
    const v = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', v);
    S.tick();
    cb(v, b);
  };
  return b;
}
function seg(opts, cur, cb, label) {
  const e = h('div.seg', { role: 'group', 'aria-label': label || 'Opções' });
  opts.forEach((t, i) => {
    const b = h('button.chip', { 'aria-pressed': String(i === cur) }, t);
    b.onclick = () => {
      $$('.chip', e).forEach((x, j) => x.setAttribute('aria-pressed', j === i));
      S.tick();
      cb(i, true);
    };
    e.append(b);
  });
  return e;
}
function bars(list) {
  const e = h('div.bars');
  const mk = l => {
    e.replaceChildren(
      ...l.map(([t, v, c, s]) =>
        h('div.bar', h('span', t), h('i', { style: { '--v': v, ...(c ? { '--c': c } : {}) } }), h('b', s ?? Math.round(v) + '%'))
      )
    );
  };
  mk(list);
  e.set = l => {
    const k = $$('.bar', e);
    if (k.length !== l.length) return mk(l);
    l.forEach(([t, v, c, s], i) => {
      k[i].children[0].textContent = t;
      k[i].children[1].style.setProperty('--v', v);
      if (c) k[i].children[1].style.setProperty('--c', c);
      k[i].children[2].textContent = s ?? Math.round(v) + '%';
    });
  };
  return e;
}
/* O chamado de cada cartão: o que fazer (e até onde) e o que observar */
const vez = (faz, veja) =>
  h(
    'div.vez',
    h('p.faz', h('span', { html: I.mao }), h('span', { html: rich(faz) })),
    veja && h('p.veja', h('span', { html: I.olho }), h('span', { html: rich(veja) }))
  );
/* O rodapé conta o que falta: falta(done, 2, 'carta') → “Faltam 2 cartas”. Também aceita a frase pronta.
   Fora das lições (avaliação) não há rodapé para isso, e a chamada não faz nada. */
const falta = (done, n, um, muitos) =>
  done.falta && done.falta(typeof n === 'string' ? n : n < 1 ? '' : n === 1 ? 'Falta 1 ' + um : `Faltam ${n} ${muitos || um + 's'}`);
const fb = (t = '') => {
  const e = h('div.fb', { 'aria-live': 'polite', html: t });
  let ja;
  e.say = (m, k) => {
    /* a mesma frase de novo, a cada passo de uma faixa, faria o leitor de tela repetir tudo */
    if (ja === m + k) return;
    ja = m + k;
    e.className = 'fb' + (k ? ' ' + k : '');
    e.innerHTML = m;
  };
  return e;
};
/* Canvas nítido que se redesenha ao mudar de tamanho. Vários pedidos no mesmo quadro viram dois desenhos, no máximo. */
function cv(ratio, draw) {
  const c = h('canvas');
  let W = 0,
    D = 0,
    busy = 0;
  const paint = () => {
    if (!W) return;
    const g = c.getContext('2d');
    g.setTransform(D, 0, 0, D, 0, 0);
    g.clearRect(0, 0, W, W * ratio);
    draw(g, W, W * ratio);
  };
  const size = () => {
    const w = c.clientWidth,
      d = Math.min(2, devicePixelRatio || 1);
    if (!w || (w === W && d === D)) return;
    W = w;
    D = d;
    c.style.height = w * ratio + 'px';
    c.width = w * d;
    c.height = w * ratio * d;
    paint();
  };
  c.redraw = () => {
    if (busy) {
      busy = 2;
      return;
    }
    busy = 1;
    paint();
    requestAnimationFrame(() => {
      const again = busy > 1;
      busy = 0;
      again && paint();
    });
  };
  const ro = new ResizeObserver(size);
  ro.observe(c);
  return c;
}
