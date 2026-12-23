/* Widgets reutilizáveis. Assinatura: W.nome(palco, dados, concluir) */
const W = {};

/* Separar peças em zonas */
W.sort = (el, d, done) => {
  const f = fb(d.start || 'Aqui aparece o porquê de cada peça.');
  let left = d.items.length;
  const pool = h('div.chips'),
    zs = h('div.zones');
  const zones = d.zones.map(z =>
    h('div.zone', { 'data-z': z.id, 'aria-label': 'Destino: ' + z.t }, h('h4', z.t), z.s && h('small', z.s), h('div.chips'))
  );
  zs.append(...zones);
  const chips = d.items.map((it, i) => {
    const c = h('button.chip', it.t);
    c._it = it;
    c.dataset.z = it.z;
    return c;
  });
  pool.append(...chips);
  dnd(el, {
    chips,
    zones,
    drop(c, z) {
      const it = c._it;
      if (it.z === z.dataset.z) {
        z.lastChild.append(c);
        c.classList.add('fixed');
        c.disabled = false;
        f.say(it.why, 'y');
        S.ok();
        falta(done, --left, 'peça');
        if (!left) {
          pool.remove();
          done();
        }
        return true;
      }
      f.say(it.no || d.no || 'Ainda não. Releia as descrições dos destinos e tente outro.', 'n');
      S.no();
      d.miss && d.miss();
      return false;
    }
  });
  el.append(pool, zs, f);
  falta(done, left, 'peça');
};

/* Reordenar lista. A alça arrasta na hora; o corpo da peça, no toque, só depois de segurar, para a página continuar rolando. */
W.order = (el, d, done) => {
  const N = d.items.length,
    ol = h('ol.ord'),
    f = fb(d.start || 'Quando achar que está certo, toque em Conferir ordem.');
  const list = () => [...ol.children];
  let over = false,
    held = null;
  const clr = () => list().forEach(x => x.classList.remove('y', 'n'));
  /* troca a ordem movendo os vizinhos: a peça não sai do documento e não perde o foco nem o dedo */
  const seat = (li, to) => {
    const l = list(),
      n = l.indexOf(li);
    if (to > n) for (let k = n + 1; k <= to; k++) li.before(l[k]);
    else for (let k = n - 1; k >= to; k--) li.after(l[k]);
  };
  const mk = (it, i) => {
    const li = h(
      'li.dragable',
      { 'data-i': i },
      h('span.grip', { html: I.grip, style: { width: '22px' } }),
      h('span', { html: it }),
      h(
        'span.mv',
        h('button', { 'aria-label': 'Mover para cima', html: I.up }),
        h('button', { 'aria-label': 'Mover para baixo', html: I.down })
      )
    );
    $$('.mv button', li).forEach((b, k) => {
      b.onclick = () => {
        const l = list(),
          to = l.indexOf(li) + (k ? 1 : -1);
        if (to < 0 || to >= N) return;
        clr();
        flow(l, () => seat(li, to), { resp: 0.28 });
      };
    });
    const p = place(li);
    let l, n, to, top, ht, by, ed, dy0;
    const draw = () => {
      let y = by + dy0 + ed.off;
      const a = top[0] - top[n],
        b = top[N - 1] + ht[N - 1] - top[n] - ht[n];
      if (y < a) y = a - rubber(a - y, 120);
      if (y > b) y = b + rubber(y - b, 120);
      p.set(0, y);
      const c = top[n] + ht[n] / 2 + y,
        t = l.filter((x, j) => j !== n && c > top[j] + ht[j] / 2).length;
      if (t === to) return;
      to = t;
      const w = ht[n] + (N > 1 ? top[1] - top[0] - ht[0] : 0);
      l.forEach((x, j) => {
        if (j === n) return;
        place(x).to(0, j > n && j <= t ? -w : j < n && j >= t ? w : 0, { resp: 0.28 });
      });
    };
    const drop = () => li.classList.remove('dragging');
    pan(li, {
      hold: e => (e.pointerType === 'mouse' || e.target.closest('.grip') ? 0 : 240),
      start(e) {
        if (over || held || e.target.closest('.mv')) return false;
        ed = null;
        /* pega de volta uma peça que ainda está assentando */
        by = p.y;
        p.set(0, by);
      },
      rest() {
        if (p.y) p.to(0, 0, { done: drop });
      },
      move(dx, dy, ev) {
        if (!ed) {
          held = li;
          l = list();
          n = to = l.indexOf(li);
          top = l.map(x => x.offsetTop);
          ht = l.map(x => x.offsetHeight);
          ed = edge(li, draw);
          li.classList.add('dragging');
          ev.pointerType === 'mouse' || S.snap();
          clr();
        }
        dy0 = dy;
        ed.at(ev.clientY);
        draw();
      },
      end(dx, dy, vx, vy, ev) {
        ed.stop();
        held = null;
        if (ev.type !== 'pointerup') to = n;
        if (to !== n) {
          anota(ol, [n, to]);
          S.snap();
        }
        const a = l.map(x => x.getBoundingClientRect());
        if (to !== n) seat(li, to);
        l.forEach((x, j) => x === li || slip(x, mid(a[j]), { resp: 0.28 }));
        const [, y] = mid(a[n]),
          [, z] = mid(li.getBoundingClientRect());
        p.set(0, y - z + p.y);
        p.to(0, 0, { vy, damp: vy ? 0.84 : 1, done: drop });
      }
    });
    return li;
  };
  ol._volta = ([n, to]) => {
    clr();
    seat(list()[n], to);
  };
  (d.mix || [...Array(N).keys()].reverse()).forEach(i => ol.append(mk(d.items[i], i)));
  const b = h('button.btn.sm', 'Conferir ordem');
  b.onclick = () => {
    const l = list();
    let ok = 0;
    l.forEach((x, i) => {
      const y = +x.dataset.i === i;
      x.classList.toggle('y', y);
      x.classList.toggle('n', !y);
      ok += y;
    });
    if (ok === N) {
      over = true;
      l.forEach(x => x.classList.remove('dragable'));
      f.say(d.why, 'y');
      S.ok();
      b.remove();
      $$('.mv', ol).forEach(x => x.remove());
      done(true);
    } else {
      d.tries = (d.tries || 0) + 1;
      falta(done, `${ok} de ${N} no lugar`);
      f.say(`${ok} de ${N} no lugar. ${d.tip || 'As peças rosadas ainda precisam mudar de posição.'}`, 'n');
      S.no();
      d.miss && d.miss();
    }
  };
  el.append(ol, f, h('div.row', b));
  falta(done, 'Falta conferir a ordem');
};

/* Baralho para deslizar. As cartas de baixo sobem junto com o dedo; responder de novo não espera a anterior sair. */
W.deck = (el, d, done) => {
  const dk = h('div.deck'),
    f = fb(d.start || 'Decida a primeira carta. O porquê aparece aqui.'),
    N = d.items.length,
    n = h('span.note'),
    live = [];
  let i = 0,
    hit = 0;
  /* cada carta tem um lugar na pilha (q) e um desvio lateral (dx) */
  const draw = c => {
    const q = c._out ? c._q : Math.max(0, c._k - front.x),
      x = c._dx || 0;
    c.style.transform = `translate(${x}px,${q * 10}px) rotate(${(x / 22) * c._s}deg) scale(${1 - q * 0.045})`;
    if (!c._out) c.style.opacity = clamp(3 - q, 0, 1);
    if (c._k === N) return;
    c.children[0].style.opacity = clamp(-x / 90, 0, 1);
    c.children[1].style.opacity = clamp(x / 90, 0, 1);
  };
  const front = spring({ from: 0, to: 0, eps: 0.004, resp: 0.34, on: () => live.forEach(draw) });
  const lean = (c, x) => {
    c._dx = x;
    draw(c);
  };
  const mk = k => {
    const c =
      k < N
        ? h('div.c', h('span.st.L', d.L), h('span.st.R', d.R), h('div', { html: d.items[k].t }))
        : h('div.c', { style: { cursor: 'default' } }, h('div'));
    c._k = k;
    c._s = 1;
    dk.prepend(c);
    live.push(c);
    if (k === N) return;
    let b = 0;
    pan(c, {
      axis: 'x',
      start(e) {
        if (c._out || k !== i) return false;
        b = c._x ? c._x.x : 0;
        c._x && c._x.stop();
        /* a carta gira em volta do ponto em que foi pega */
        if (!b) {
          const r = dk.getBoundingClientRect();
          c._s = e.clientY > r.top + r.height * 0.6 ? -1 : 1;
        }
      },
      rest() {
        if (b) back(c, b, 0);
      },
      move(dx) {
        c._dx = b + dx;
        front.set(k + Math.min(0.5, Math.abs(c._dx) / 320));
        live.forEach(draw);
      },
      end(dx, dy, vx, vy, ev) {
        const x = b + dx,
          p = x + project(vx, 0.992);
        if (ev.type === 'pointerup' && Math.abs(p) > 120) {
          anota(dk, p < 0 ? 'L' : 'R');
          go(p < 0 ? 'L' : 'R', vx, x);
        }
        else back(c, x, vx);
      }
    });
  };
  const back = (c, x, v) => {
    front.to(i);
    c._x = spring({ from: x, to: 0, v, damp: 0.8, resp: 0.32, on: q => lean(c, q) });
  };
  const count = () => {
    n.textContent = `${Math.min(i + 1, N)} de ${N}`;
    falta(done, N - i, 'carta');
  };
  const go = (s, v, from) => {
    if (i >= N) return;
    const c = live.find(x => x._k === i),
      it = d.items[i],
      ok = it.s === s,
      dir = s === 'L' ? -1 : 1,
      far = dir * (innerWidth * 0.8 + 200);
    from ??= c._x ? c._x.x : 0;
    c._x && c._x.stop();
    c._q = Math.max(0, c._k - front.x);
    c._out = true;
    c.style.pointerEvents = 'none';
    f.say((ok ? '' : '<span>Olhe de novo: </span>') + it.why, ok ? 'y' : 'n');
    ok ? (S.ok(), hit++) : S.no();
    i++;
    if (i + 2 <= N) mk(i + 2);
    if (i === N) live.find(x => x._k === N).lastChild.innerHTML = d.end || `Você leu bem ${hit} de ${N} situações.`;
    front.to(i);
    const gone = () => {
      c.remove();
      live.includes(c) && live.splice(live.indexOf(c), 1);
    };
    c._x = spring({
      from,
      to: far,
      v: v ?? dir * 700,
      resp: 0.45,
      eps: 1,
      done: gone,
      on: x => {
        lean(c, x);
        c.style.opacity = clamp(1.5 - Math.abs(x) / 420, 0, 1);
        if (Math.abs(x) > 640) {
          c._x && c._x.stop();
          gone();
        }
      }
    });
    if (i < N) count();
    else {
      flow([f], () => row.remove());
      done();
    }
  };
  /* um toque duplo responde uma carta só */
  const toca = s => e => {
    const l = $$('.btn', row);
    if (l[0]._fora) return;
    go(s);
    if (!e.isTrusted) return;
    /* _fora: a memória da missão também não anota este toque */
    l.forEach(x => (x._fora = true));
    setTimeout(() => l.forEach(x => (x._fora = false)), 320);
  };
  const row = h(
    'div.row',
    { style: { justifyContent: 'space-between', flexWrap: 'nowrap' } },
    h('button.btn.sm', { onclick: toca('L') }, d.L),
    n,
    h('button.btn.sm', { onclick: toca('R') }, d.R)
  );
  dk._volta = s => go(s);
  for (let k = 0; k <= Math.min(2, N); k++) mk(k);
  live.forEach(draw);
  count();
  el.append(dk, row, f);
};

/* Cartas que se abrem: a carta desenrola e as de baixo cedem espaço juntas */
W.flip = (el, d, done) => {
  const seen = new Set();
  const g = h('div.flips'),
    conta = () => falta(done, (d.need || d.items.length) - seen.size, 'carta');
  d.items.forEach((it, i) => {
    const b = h(
      'button.fl',
      { 'aria-expanded': 'false' },
      h('header', it.i && h('span', { html: L[it.i], style: { width: '32px', flex: 'none' } }), h('span', it.t)),
      h('span.m', it.m || 'Toque para abrir'),
      h('div.b', { html: it.b })
    );
    let sp = null;
    b.onclick = () => {
      const a = b.offsetHeight - (sp ? sp.x : 0);
      const on = flow([...g.children], () => b.classList.toggle('on'), { resp: 0.3 });
      b.setAttribute('aria-expanded', on);
      const v = sp ? sp.v : 0,
        cut = b.offsetHeight - a;
      sp && sp.stop();
      sp = null;
      if (cut > 0 && !calm())
        sp = spring({
          from: cut,
          to: 0,
          v,
          resp: 0.3,
          on: y => (b.style.clipPath = y > 0.3 ? `inset(-4px -4px ${y - 6}px -4px round 18px)` : ''),
          done: () => (sp = null)
        });
      else b.style.clipPath = '';
      seen.add(i);
      conta();
      if (seen.size >= (d.need || d.items.length)) done();
    };
    g.append(b);
  });
  el.classList.add('free');
  el.append(g);
  conta();
};

/* Cortina antes × depois: dedo, setas e botões movem a mesma mola */
W.wipe = (el, d, done) => {
  const A = h('div.A', h('span', d.la || 'Antes'), h('div', { html: d.a })),
    B = h('div.B', h('span', d.lb || 'Depois'), h('div', { html: d.b })),
    hd = h(
      'button.h',
      {
        role: 'slider',
        'aria-label': 'Arraste para comparar. Use as setas do teclado.',
        'aria-valuemin': '0',
        'aria-valuemax': '100'
      },
      h('i', { html: I.lr })
    ),
    w = h('div.wipe', A, B, hd);
  let x = 55,
    lo = 55,
    hi = 55,
    wd = 0,
    b0 = 0,
    sp = null;
  const set = v => {
    x = clamp(v, 0, 100);
    w.style.setProperty('--x', x + '%');
    B.style.clipPath = `inset(0 0 0 ${x}%)`;
    hd.style.transform = `translateX(${(x / 100) * wd}px)`;
    lo = Math.min(lo, x);
    hi = Math.max(hi, x);
    falta(done, lo < 18 && hi > 82 ? '' : `Falta ver ${lo < 18 || hi > 82 ? 'o outro lado' : 'os dois lados'} por inteiro`);
    if (lo < 18 && hi > 82) done();
  };
  const say = () => hd.setAttribute('aria-valuenow', Math.round(x));
  const conta = t => anota(w, [t, Math.min(lo, t), Math.max(hi, t)].map(Math.round), true);
  w._volta = ([v, a, b]) => {
    [lo, hi] = [a, b];
    sp && sp.set(v);
    set(v);
    say();
  };
  const to = (t, v) => {
    if (sp) sp.to(t, v);
    else sp = spring({ from: x, to: t, v, on: set, done: say });
  };
  new ResizeObserver(() => {
    wd = w.clientWidth;
    set(x);
  }).observe(w);
  pan(w, {
    axis: 'x',
    slop: 3,
    start() {
      sp && sp.stop();
      b0 = x;
    },
    move(dx) {
      set(b0 + (dx / wd) * 100);
    },
    end(dx, dy, vx) {
      sp && sp.set(x);
      const t = clamp(x + (project(vx, 0.985) / wd) * 100, 3, 97);
      conta(t);
      to(t, (vx / wd) * 100);
    }
  });
  hd.onkeydown = e => {
    const k = { ArrowLeft: -12, ArrowRight: 12 }[e.key];
    if (!k) return;
    e.preventDefault();
    e.stopPropagation();
    sp && sp.stop();
    set(x + k);
    sp && sp.set(x);
    conta(x);
    say();
  };
  const see = (t, l) => h('button.btn.sm', { onclick: () => to(t) }, 'Ver ' + l.toLowerCase());
  el.append(
    w,
    h('div.row', { style: { justifyContent: 'space-between' } }, see(97, d.la || 'antes'), see(3, d.lb || 'depois')),
    d.foot && h('p.note', { html: d.foot })
  );
  say();
  falta(done, 'Falta ver os dois lados por inteiro');
};

/* Régua com paradas */
W.stops = (el, d, done) => {
  const v = h('div', { 'aria-live': 'polite' }),
    seen = new Set([d.at || 0]),
    conta = () => falta(done, (d.need || d.stops.length) - seen.size, 'posição', 'posições');
  const show = i => {
    v.innerHTML = d.stops[i].h;
    seen.add(i);
    conta();
    if (seen.size >= (d.need || d.stops.length)) done();
  };
  const r = range(d.label, { min: 0, max: d.stops.length - 1, value: d.at || 0, fmt: i => d.stops[i].t, on: i => show(i) });
  el.append(r, v);
  v.innerHTML = d.stops[d.at || 0].h;
  conta();
};

/* Linha do tempo: as paradas ficam lado a lado, na mesma altura, e o dedo anda entre elas */
W.time = (el, d, done) => {
  const N = d.items.length,
    seen = new Set([0]);
  let i = 0,
    b0 = 0,
    wd = 1;
  const pages = d.items.map(it =>
      h(
        'div.stack',
        h('div.big', { style: { color: 'var(--teal-l)' } }, it.y),
        h('h3', { style: { fontSize: '1.15rem' } }, it.t),
        h('p', { html: it.d })
      )
    ),
    dots = h(
      'div.row',
      { style: { gap: '5px', flexWrap: 'nowrap' } },
      d.items.map(() => h('i.pt'))
    ),
    box = h('div.tempo', { 'aria-live': 'polite' }, pages);
  const look = k => x => ({ transform: `translateX(${(k - x) * 108}%)`, opacity: clamp(1.25 - Math.abs(k - x) * 1.25, 0, 1) });
  const near = (a, b) =>
    pages.forEach((p, k) => {
      const v = k > Math.min(a, b) - 1 && k < Math.max(a, b) + 1;
      p.style.visibility = v ? '' : 'hidden';
      if (!v) p.style.transform = '';
    });
  const g = glide({
    from: 0,
    to: 0,
    parts: () => pages.map((p, k) => [p, look(k)]).filter(([p]) => p.style.visibility !== 'hidden'),
    soft: box,
    done: () => near(i, i)
  });
  const show = (k, v) => {
    i = clamp(k, 0, N - 1);
    seen.add(i);
    [...dots.children].forEach((x, j) => (x.className = 'pt' + (j === i ? ' on' : seen.has(j) || j < i ? ' f' : '')));
    a.disabled = !i;
    b.disabled = i === N - 1;
    near(g.x, i);
    g.to(i, v, { at: i });
    falta(done, N - Math.max(...seen) - 1, 'parada');
    if (i === N - 1) done();
  };
  const a = h('button.btn.sm', { onclick: () => show(i - 1) }, h('span', { html: I.back, style: { width: '20px' } }), 'Voltar'),
    b = h('button.btn.sm', { onclick: () => show(i + 1) }, 'Avançar no tempo');
  pan(box, {
    axis: 'x',
    start() {
      wd = box.clientWidth;
      b0 = g.x;
      g.stop();
    },
    move(dx) {
      let x = b0 - dx / wd;
      if (x < 0) x = -rubber(-x, 1);
      if (x > N - 1) x = N - 1 + rubber(x - N + 1, 1);
      near(x, x);
      g.set(x);
    },
    end(dx, dy, vx) {
      const k = clamp(Math.round(g.x - project(vx, 0.992) / wd), Math.max(0, i - 1), Math.min(N - 1, i + 1));
      k !== i && anota(box, k);
      show(k, -vx / wd);
    },
    rest: () => show(i)
  });
  box._volta = k => show(k);
  el.append(dots, box, h('div.row', { style: { justifyContent: 'space-between' } }, a, b));
  show(0);
};

/* Combinador: eixos de opções → resultado */
W.mix = (el, d, done) => {
  const st = d.axes.map(() => 0),
    seen = new Set(),
    out = h('div', { 'aria-live': 'polite' }),
    conta = () => falta(done, (d.need || 3) - seen.size, d.conta || 'combinação', d.contas || 'combinações');
  const draw = u => {
    out.innerHTML = d.out(...st);
    if (u) {
      fade(out, 0.4);
      seen.add(st.join());
      conta();
      if (seen.size >= (d.need || 3)) done();
    }
  };
  d.axes.forEach((a, k) =>
    el.append(
      h(
        'div.stack',
        { style: { gap: '7px' } },
        h('span.lab', a.t),
        seg(
          a.o,
          0,
          i => {
            st[k] = i;
            draw(true);
          },
          a.t
        )
      )
    )
  );
  el.append(out);
  draw(false);
  conta();
};

/* Alternar camadas (interruptores → resultado) */
W.switches = (el, d, done) => {
  const on = d.items.map(x => !!x.on),
    out = h('div', { 'aria-live': 'polite' }),
    seen = new Set(),
    conta = () => falta(done, (d.need || d.items.length) - seen.size, 'chave');
  const draw = () => {
    out.innerHTML = d.out(...on);
    if (d.bars) {
      b.set(d.bars(...on));
    }
  };
  let b;
  if (d.bars) b = bars(d.bars(...on));
  const list = h(
    'div.stack',
    { style: { gap: '8px' } },
    d.items.map((x, i) =>
      sw(x.t, x.s, x.on, v => {
        on[i] = v;
        seen.add(i);
        draw();
        conta();
        if (seen.size >= (d.need || d.items.length)) done();
      })
    )
  );
  d.resFirst ? el.append(out, ...(b ? [b] : []), list) : el.append(list, ...(b ? [b] : []), out);
  draw();
  conta();
};

/* Caça a trechos no texto: partes marcadas com {texto|tipo|explicação} */
W.hunt = (el, d, done, score) => {
  let left = 0;
  const p = h('div.paper.hunt'),
    f = fb(d.start || 'A explicação de cada trecho aparece aqui.');
  const cnt = h('span.note');
  d.text.split(/(\{[^}]+\})/).forEach(s => {
    const m = s.match(/^\{([^|]+)\|([^|]+)\|([^|}]+)(?:\|([^}]+))?\}$/);
    if (!m) {
      p.append(frag('<span></span>'));
      p.lastChild.innerHTML = s;
      return;
    }
    const [, t, k, why, fix] = m,
      b = h('span', { role: 'button', tabindex: '0' }, t);
    if (k === 'x') left++;
    const go = () => {
      if (b._d) return;
      b._d = true;
      b.removeAttribute('tabindex');
      if (k === 'x') {
        b.classList.add('bad');
        if (fix) {
          b.innerHTML = `<s>${esc(t)}</s> <span class="hl">${esc(fix)}</span>`;
        }
        f.say(why, 'y');
        S.ok();
        left--;
        cnt.textContent = left ? `${left === 1 ? 'Falta 1' : 'Faltam ' + left}` : 'Tudo encontrado';
        falta(done, left, 'trecho');
        if (!left) done();
      } else {
        b.classList.add('good');
        f.say(why, score ? 'n' : '');
        score ? (S.no(), score()) : S.tick();
      }
    };
    b.onclick = go;
    b.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go();
      }
    };
    p.append(b);
  });
  cnt.textContent = `${left} para encontrar`;
  falta(done, left, 'trecho');
  el.append(p, cnt, f);
};

/* Conversa ramificada */
W.talk = (el, d, done) => {
  const log = h('div.bubs', { 'aria-live': 'polite' }),
    opt = h('div.stack', { style: { gap: '8px' } });
  const go = k => {
    const n = d.nodes[k];
    if (n.ai) log.append(h('div', { html: n.ai }));
    opt.replaceChildren();
    if (n.end) {
      done();
      if (d.again !== false)
        opt.append(
          h(
            'button.btn.sm.ghost',
            {
              onclick: () => {
                log.replaceChildren();
                go(d.first);
              }
            },
            'Refazer com outras escolhas'
          )
        );
    }
    (n.o || []).forEach(([t, to]) =>
      opt.append(
        h(
          'button.chip',
          {
            /* a escolha vira a mensagem: a peça sai do botão e assenta na conversa */
            onclick: e => {
              const a = mid(e.currentTarget.getBoundingClientRect()),
                u = h('div.u', t.replace(/^“|”$/g, ''));
              log.append(u);
              go(to);
              calm() || slip(u, a, { resp: 0.34 });
              log.lastChild !== u && fade(log.lastChild, 0, 1, 220);
              log.lastChild.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
            }
          },
          t
        )
      )
    );
  };
  el.append(log, opt);
  go(d.first);
};

/* ----- Formatos de avaliação (só nos fechamentos de módulo) ----- */
W.gaps = (el, d, done, miss) => {
  let left = 0;
  const p = h('div.paper', { style: { lineHeight: '2.1' } }),
    f = fb('O motivo de cada palavra aparece aqui.');
  const zones = [];
  d.text.split(/(\[[^\]]+\])/).forEach(s => {
    const m = s.match(/^\[(.+)\]$/);
    if (m) {
      const z = h('span.gap', { 'data-a': m[1], 'aria-label': 'Lacuna' }, '…');
      zones.push(z);
      left++;
      p.append(z);
    } else p.append(s);
  });
  const chips = d.words.map(w => h('button.chip', { 'data-a': w }, w));
  dnd(el, {
    chips,
    zones,
    drop(c, z) {
      if (z.classList.contains('full')) return false;
      if (z.dataset.a === c.dataset.a) {
        z.replaceChildren(h('span', c.dataset.a));
        z.classList.add('full');
        c.remove();
        S.ok();
        f.say(d.why[z.dataset.a], 'y');
        if (!--left) done();
        return true;
      }
      miss();
      S.no();
      f.say('Essa palavra não fecha a frase. Leia o trecho inteiro de novo.', 'n');
      return false;
    }
  });
  el.append(p, h('div.chips', chips), f);
};
W.vf = (el, d, done, miss) => {
  let k = 0;
  const q = h('div.paper', { style: { fontSize: '1.12rem', fontWeight: 600 } }),
    v = h('div'),
    f = h('div');
  const next = () => {
    const it = d.items[k];
    q.innerHTML = it.t;
    v.replaceChildren();
    f.replaceChildren(
      h(
        'div.two',
        { style: { gridTemplateColumns: '1fr 1fr' } },
        ['Verdadeiro', 'Falso'].map((t, i) =>
          h(
            'button.btn',
            {
              onclick: e => {
                const ok = (i === 0) === it.v;
                if (!ok) miss();
                ok ? S.ok() : S.no();
                f.replaceChildren(
                  h('div.fb.' + (ok ? 'y' : 'n'), { html: `<span><b>${ok ? 'Isso.' : 'Não desta vez.'}</b> ${it.why}</span>` })
                );
                v.innerHTML = it.vis;
                k++;
                if (k < d.items.length)
                  f.append(
                    h('div', { style: { marginTop: '12px' } }, h('button.btn.sm', { onclick: next }, 'Próxima afirmação'))
                  );
                else done();
              }
            },
            t
          )
        )
      )
    );
  };
  el.append(q, v, f);
  next();
};
W.pairs = (el, d, done, miss) => {
  const g = h('div.pairs'),
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  g.append(svg);
  const f = fb('A razão de cada par aparece aqui.');
  let left = d.items.length,
    sel = null;
  const R = d.mix.map(i => [i, d.items[i][1]]),
    A = [],
    B = [];
  d.items.forEach(([a], i) => {
    const x = h('button.chip', { 'data-i': i }, a),
      y = h('button.chip', { 'data-i': R[i][0] }, R[i][1]);
    A.push(x);
    B.push(y);
    g.append(x, y);
  });
  const pt = (e, s) => {
    const r = e.getBoundingClientRect(),
      o = g.getBoundingClientRect();
    return [(s > 0 ? r.right : r.left) - o.left, r.top + r.height / 2 - o.top];
  };
  const ln = (a, b, c) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', c);
    p.setAttribute('stroke-width', '5');
    p.setAttribute('stroke-linecap', 'round');
    p.set = (a, b) => p.setAttribute('d', `M${a}C${a[0] + 24} ${a[1]} ${b[0] - 24} ${b[1]} ${b}`);
    p.set(a, b);
    svg.append(p);
    return p;
  };
  const links = [];
  /* a linha leva a ponta de onde está até o destino: encaixa no par ou recolhe para a origem */
  const pull = (l, a, from, to, v, done) => {
    const q = [...from];
    [0, 1].forEach(k =>
      spring({
        from: from[k],
        to: to[k],
        v: v[k],
        resp: 0.26,
        eps: 0.6,
        on: x => {
          q[k] = x;
          l.set(a, q);
        },
        done: k ? done : null
      })
    );
  };
  const tryit = (a, b, l, from, v = [0, 0]) => {
    if (a.classList.contains('on') || b.classList.contains('on')) return false;
    if (a.dataset.i === b.dataset.i) {
      a.classList.add('on');
      b.classList.add('on');
      const p0 = pt(a, 1),
        p1 = pt(b, -1);
      l = l || ln(p0, p0, '#01CFB5');
      l.setAttribute('stroke', '#01CFB5');
      links.push([l, a, b]);
      pull(l, p0, from || p0, p1, v);
      S.ok();
      f.say(d.items[a.dataset.i][2], 'y');
      if (!--left) done();
      return true;
    }
    miss();
    S.no();
    nope(b);
    f.say('Esses dois não combinam. Pense no que cada recurso entrega no final.', 'n');
    return false;
  };
  let gw = 0;
  new ResizeObserver(() => {
    const w = g.clientWidth + g.clientHeight / 1e5;
    if (gw && w !== gw) links.forEach(([p, a, b]) => p.set(pt(a, 1), pt(b, -1)));
    gw = w;
  }).observe(g);
  const pick = x => {
    sel && sel.classList.remove('sel');
    sel = x;
    x && x.classList.add('sel');
  };
  A.forEach(a => {
    a._volta = j => tryit(a, B[j]);
    let l, p0, q, o, rc, over;
    pan(a, {
      start: () => !a.classList.contains('on'),
      move(dx, dy, e) {
        if (!l) {
          o = g.getBoundingClientRect();
          p0 = pt(a, 1);
          rc = B.filter(b => !b.classList.contains('on')).map(b => [b, b.getBoundingClientRect()]);
          l = ln(p0, p0, '#FFC649');
          over = null;
          pick(a);
        }
        q = [e.clientX - o.left, e.clientY - o.top];
        l.set(p0, q);
        const z = rc.find(
          ([, r]) => e.clientX > r.left - 12 && e.clientX < r.right && e.clientY > r.top - 5 && e.clientY < r.bottom + 5
        );
        if ((z && z[0]) !== over) {
          over && over.classList.remove('mira');
          over = z && z[0];
          over && over.classList.add('mira');
        }
      },
      end(dx, dy, vx, vy, e) {
        const m = l,
          v = [vx, vy];
        l = null;
        over && over.classList.remove('mira');
        pick(null);
        e.type === 'pointerup' && over && anota(a, B.indexOf(over));
        if (!(e.type === 'pointerup' && over && tryit(a, over, m, q, v))) pull(m, p0, q, p0, v, () => m.remove());
      }
    });
    a.onclick = e => {
      if (a._dragged && e.timeStamp - a._dragged < 60) return;
      if (!a.classList.contains('on')) pick(sel === a ? null : a);
    };
  });
  B.forEach(
    b =>
      (b.onclick = () => {
        if (sel) {
          const a = sel;
          pick(null);
          tryit(a, b);
        }
      })
  );
  el.append(g, f);
};
W.mcq = (el, d, done, miss) => {
  const f = fb(d.start || 'A explicação da sua escolha aparece aqui.'),
    /* a explicação nasce abaixo das opções: traz para a tela */
    mostra = () => QUIETO || requestAnimationFrame(() => f.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }));
  if (d.top) el.append(h('div', { html: d.top }));
  const l = h('div.stack');
  d.o.forEach(([t, ok, why]) => {
    const b = h('button.chip.qopt', { html: t });
    b.onclick = () => {
      if (b._d) return;
      if (ok) {
        $$('button', l).forEach(x => (x._d = true));
        b.classList.add('y');
        S.ok();
        f.say(why, 'y');
        mostra();
        done();
      } else {
        b._d = true;
        b.classList.add('n');
        S.no();
        miss();
        f.say(why, 'n');
        mostra();
      }
    };
    l.append(b);
  });
  el.append(l, f);
};
