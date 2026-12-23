/* A trilha: caminho em S por seis biomas, com lições, avaliações e baús.
   MUNDO desenha o fundo; aqui ficam o caminho de luz, os pontos e o cartão de cada missão. */
let TR = null,
  /* até onde o caminho já estava aceso na última visita, para a luz crescer a partir dali */
  ACESO = null;
const window_L = k => L[k] || L.estrela;
const ring = (p, c) =>
  `<svg class="ring" viewBox="0 0 54 54" role="img" aria-label="${Math.round(p * 100)}% concluído"><circle cx="27" cy="27" r="22" fill="none" stroke="rgba(191,211,242,.2)" stroke-width="7"/><circle cx="27" cy="27" r="22" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${p * 138.2} 200" transform="rotate(-90 27 27)"${p ? '' : ' opacity="0"'}/><text x="27" y="31" text-anchor="middle">${Math.round(p * 100)}%</text></svg>`;
/* aberta na trilha: feita, a primeira, a que vem depois de uma feita, ou uma que a pessoa já começou */
const livre = s => {
  const i = STEPS.indexOf(s);
  return isDone(s) || !i || isDone(STEPS[i - 1]) || !!DB.meio[s.id] || !!(DB.cards[s.id] || []).length;
};
/* o que a missão ainda pode render */
const vale = s => (isDone(s) ? 0 : s.q ? s.m.quiz.length * 25 : 30 + s.l.cards.filter((_, k) => !(DB.cards[s.id] || []).includes(k)).length * 10);
const un = s => COURSE.indexOf(s.m) + 1;
const energia = (n, dep = '') => h('span.en', h('span', { html: I.bolt }), nf(n), dep);

function vTrail() {
  const meia = parada(),
    n = meia ? meia.s : nextStep(),
    prox = nextStep(),
    L0 = lvl(),
    first = !Object.keys(DB.done).length,
    pontos = [];
  const uniT = h('b'),
    uniN = h('span'),
    uniA = h('span.an'),
    uni = h('div.uni', { 'aria-hidden': 'true' }, h('div', uniN, uniT), uniA),
    trilho = h('div.trilho'),
    linha = frag('<svg class="linha" aria-hidden="true"><path class="borda"/><path class="leito"/><path class="tracos"/><path class="aura"/><path class="luz"/></svg>'),
    pulso = h('i.pulso', { 'aria-hidden': 'true' }),
    ir = h('button.ir', { 'aria-label': 'Ir para a missão atual', hidden: true, onclick: () => irAtual() }, h('span', { html: I.down }));
  trilho.append(linha, pulso);
  const wrap = h(
    'div.wrap',
    h(
      'div.top',
      h(
        'button.me',
        { onclick: () => go('perfil'), 'aria-label': 'Abrir perfil de ' + DB.name },
        h('span.av', { html: avatarEu() }),
        h('span', h('b', DB.name), h('span', 'Nível ' + L0.t))
      ),
      h('span.pill.fire', { title: 'Dias seguidos' }, h('span', { html: I.flame }), String(streak()), h('span.sr', 'dias seguidos')),
      h('button.pill.pts', { title: 'Energias: abrir a loja', onclick: loja }, h('span', { html: I.bolt }), nf(ECO.saldo()), h('span.sr', 'energias, abrir a loja'))
    ),
    h(
      'button.cont',
      { onclick: e => go(n ? n.id : 'perfil', e.currentTarget) },
      h(
        'div',
        h('h1', n ? (first && !meia ? 'Comece por aqui, ' + DB.name : n.t) : 'Você chegou ao fim da trilha'),
        h(
          'p',
          meia && meia.onde
            ? `Você parou ${meia.onde}. Está tudo como você deixou.`
            : n
              ? first
                ? '“' + n.t + '” leva uns cinco minutos, e você já mexe em um modelo no primeiro cartão.'
                : n.q
                  ? (n.m.quiz.length > 1 ? 'Duas perguntas' : 'Uma pergunta') + ' para fechar a unidade ' + un(n) + '.'
                  : n.l.s
              : 'Revise o que quiser. Seu cartão de conclusão está no perfil.'
        ),
        h('span.btn.go', n ? (first && !meia ? 'Começar' : 'Continuar') : 'Ver meu cartão')
      ),
      h('div', { html: toke(n ? 'feliz' : 'festa', 'bob') })
    ),
    uni,
    trilho,
    peSocial()
  );
  /* ---------- Unidades ---------- */
  let g = 0;
  const secs = COURSE.map((m, mi) => {
    const path = h('div.path'),
      X = () => 50 + Math.sin(g++ * 0.92 + 0.35) * 23;
    STEPS.filter(s => s.m === m).forEach(s => {
      const x = X(),
        ok = isDone(s),
        now = s === n,
        aberta = livre(s) || now,
        k = h('span.k', now && h('i'), h('span', { html: s.q ? window_L('bandeira') : window_L(s.l.ic) }));
      const e = h(
        'button.node' + (ok ? '.ok' : aberta ? '' : '.preso') + (now ? '.now' : '') + (s.q ? '.chk' : ''),
        { style: { left: x + '%' }, onclick: () => (aberta ? cartaoNo(s, e, trilho) : presa(s, e)), 'data-id': s.id, 'aria-haspopup': aberta ? 'dialog' : null },
        now && h('span.bub', first && !meia ? 'Começar' : 'Continuar'),
        k,
        now && h('span.eu-no', { html: avatarEu() }),
        h('span.n', s.t, ok && h('span.sr', ' (concluída)'), !aberta && h('span.sr', ' (bloqueada)'))
      );
      path.append(e);
      pontos.push({ e, k, x, s });
      ECO.BAUS.filter(b => b.depois === s.id).forEach(b => {
        const xb = X(),
          est = ECO.estado(b),
          c = h(
            'button.bau.' + est + '.' + b.tipo,
            { style: { left: xb + '%', '--bc': b.cor }, 'data-bau': b.id, onclick: () => tocaBau(b, c) },
            h('span.cx', est === 'pronto' && h('i.raio'), h('img', { src: RETRATOS.bau[b.tipo][est === 'aberto' ? 1 : 0], alt: '', width: 240, height: 240, draggable: 'false' })),
            h('span.n', b.n, h('small', est === 'aberto' ? 'Aberto' : est === 'pronto' ? 'Toque para abrir' : 'Bloqueado'))
          );
        const lin = String(path.childElementCount - $$('.poste', path).length + 1);
        path.append(c, h('span.poste.marco', { 'aria-hidden': 'true', style: { gridRow: lin, [xb > 50 ? 'right' : 'left']: '3%' } }, h('i')));
        pontos.push({ e: c, k: $('.cx', c), x: xb, b });
      });
    });
    const s = h(
      'section.mod',
      { style: { '--ac': m.cor, '--tom': BIOMA[mi].tom }, 'aria-label': `Unidade ${mi + 1}: ${m.t}` },
      h(
        'header.marco',
        cena(m.id),
        h('p.lugar', `Unidade ${mi + 1}`, h('b', BIOMA[mi].n)),
        h('h2', m.t),
        frag(ring(modPct(m), m.cor)),
        h('p', m.s),
        h('p.conto', BIOMA[mi].h)
      ),
      path
    );
    trilho.append(s);
    return s;
  });
  /* ---------- Medidas ---------- */
  let larg = 0,
    alto = 0,
    Q = [],
    total = 0,
    prog = 0,
    tops = [],
    base = 0,
    unAtual = -1;
  const rola0 = () => main.scrollTop;
  /* curva única por todos os pontos; guarda uma tabela [x, y, comprimento] para achar qualquer lugar dela depressa */
  const mede = () => {
    if (!trilho.isConnected) return;
    const t = trilho.getBoundingClientRect(),
      m = main.getBoundingClientRect();
    if (!t.width) return;
    larg = t.width;
    alto = main.clientHeight;
    base = t.top - m.top + rola0();
    pontos.forEach(p => {
      const r = p.k.getBoundingClientRect(),
        q = p.e.getBoundingClientRect();
      /* o centro pelo desenho em repouso, sem contar o botão afundado ou flutuando */
      p.cx = r.left + r.width / 2 - t.left;
      p.y = q.top - t.top + p.k.offsetTop + p.k.offsetHeight / 2;
    });
    const A = [{ cx: larg / 2, y: -8 }, ...pontos];
    let d = `M${A[0].cx.toFixed(1)} ${A[0].y}`;
    Q = [[A[0].cx, A[0].y, 0]];
    total = 0;
    A.forEach((b, i) => {
      if (!i) return;
      const a = A[i - 1],
        dy = (b.y - a.y) * 0.5;
      d += `C${a.cx.toFixed(1)} ${(a.y + dy).toFixed(1)} ${b.cx.toFixed(1)} ${(b.y - dy).toFixed(1)} ${b.cx.toFixed(1)} ${b.y.toFixed(1)}`;
      for (let k = 1; k <= 20; k++) {
        const u = k / 20,
          v = 1 - u,
          x = v ** 3 * a.cx + 3 * v * v * u * a.cx + 3 * v * u * u * b.cx + u ** 3 * b.cx,
          y = v ** 3 * a.y + 3 * v * v * u * (a.y + dy) + 3 * v * u * u * (b.y - dy) + u ** 3 * b.y,
          c = Q[Q.length - 1];
        total += Math.hypot(x - c[0], y - c[1]);
        Q.push([x, y, total]);
      }
      b.len = total;
    });
    const H = trilho.offsetHeight;
    linha.setAttribute('viewBox', `0 0 ${larg} ${H}`);
    linha.style.height = H + 'px';
    $$('path', linha).forEach(p => p.setAttribute('d', d));
    const alvo = prox && pontos.find(p => p.s === prox);
    prog = alvo ? alvo.len : total;
    $$('.luz,.aura', linha).forEach(p => {
      p.setAttribute('pathLength', total.toFixed(1));
      p.style.strokeDasharray = total.toFixed(1);
    });
    tops = secs.map(s => s.getBoundingClientRect().top - m.top + rola0());
    MUNDO.mede(tops, main.scrollHeight, alto);
    acende(ACESO || 0, true);
    rola();
  };
  const naAltura = y => {
    let a = 0,
      b = Q.length - 1;
    while (a < b) {
      const c = (a + b) >> 1;
      Q[c][1] < y ? (a = c + 1) : (b = c);
    }
    return Q[a] || [0, 0, 0];
  };
  /* a luz avança com a rolagem até o progresso real, e não apaga na volta */
  let aceso = 0;
  const acende = (v, ja) => {
    aceso = Math.min(v, prog);
    ACESO = aceso;
    linha.classList.toggle('ja', !!ja);
    const o = (total - aceso).toFixed(1);
    $$('.luz,.aura', linha).forEach(p => (p.style.strokeDashoffset = o));
    ja && linha.getBoundingClientRect();
  };
  const rola = () => {
    if (!Q.length || !trilho.isConnected) return;
    const y = rola0();
    MUNDO.anda(y);
    const alvo = Math.min(prog, naAltura(y - base + alto * 0.82)[2]);
    if (alvo > aceso + 0.5) acende(alvo);
    uni.classList.toggle('fixa', uni.getBoundingClientRect().top - trilho.getBoundingClientRect().top > -uni.offsetHeight - 10);
    let u = 0;
    tops.forEach((t, i) => t <= y + 96 && (u = i));
    if (u !== unAtual) {
      const antes = unAtual;
      unAtual = u;
      const m = COURSE[u];
      uni.style.setProperty('--ac', m.cor);
      uni.style.setProperty('--tom', BIOMA[u].tom);
      uni.dataset.u = u + 1;
      uniN.textContent = `Unidade ${u + 1} · ${BIOMA[u].n}`;
      uniT.textContent = m.t;
      uniA.innerHTML = ring(modPct(m), m.cor);
      antes >= 0 && [uniN, uniT].forEach(e => fade(e, 0, 1, 260));
    }
    const at = n && pontos.find(q => q.s === n);
    if (at) {
      const d = at.y - (y - base),
        fora = d < 60 || d > alto - 90;
      /* no topo da página o botão grande já leva à missão */
      ir.hidden = !fora || y < base - 100;
      ir.classList.toggle('cima', d < 60);
    }
  };
  const irAtual = () => {
    const at = n && pontos.find(q => q.s === n);
    if (!at) return;
    main.scrollTo({ top: base + at.y - alto * 0.5, behavior: calm() ? 'auto' : 'smooth' });
    at.e.focus({ preventScroll: true });
  };
  /* pulso de energia: corre pelo trecho aceso que está à vista, de tempos em tempos */
  const corre = () => {
    if (!trilho.isConnected) return clearInterval(rel);
    if (calm() || document.hidden || overlay || cur !== 'trilha') return;
    const y = rola0() - base,
      l = Q.filter(q => q[1] > y - 30 && q[1] < y + alto + 30 && q[2] <= aceso);
    if (l.length < 8) return;
    const comp = l[l.length - 1][2] - l[0][2];
    pulso.animate(
      l.map((q, i) => ({ transform: `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`, opacity: i < 2 || i > l.length - 3 ? 0 : 1, offset: (q[2] - l[0][2]) / comp })),
      { duration: clamp(comp * 2.1, 700, 2600), easing: 'linear' }
    );
  };
  const rel = setInterval(corre, 3400);

  /* ---------- Coluna lateral ---------- */
  const wk = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
    d0 = new Date(),
    days = [...Array(7)].map((_, i) => {
      const d = new Date(d0);
      d.setDate(d.getDate() - 6 + i);
      return h('span', h('i' + (DB.days.includes(today(d)) ? '.on' : '')), wk[d.getDay()]);
    });
  main.replaceChildren(
    h(
      'div.wide',
      wrap,
      h(
        'aside.side',
        { 'aria-label': 'Seu ritmo' },
        h('div.box', h('h3', streak() ? `${streak()} ${streak() === 1 ? 'dia' : 'dias'} de prática` : 'Pratique hoje'), h('div.week', days)),
        h(
          'div.box',
          h('h3', `Nível ${L0.t}`),
          h('div.lvl', h('i', { style: { width: L0.pct + '%' } })),
          h('p.note', L0.next ? `${nf(DB.xp)} energias ganhas. Faltam ${nf(L0.next[0] - DB.xp)} para ${L0.next[1]}.` : `${nf(DB.xp)} energias ganhas. Nível máximo.`)
        ),
        h(
          'div.box',
          h('h3', energia(ECO.saldo(), ' para gastar')),
          h('p.note', { style: { marginBottom: '12px' } }, 'Troque energias por acessórios. Gastar não baixa o seu nível.'),
          h('button.btn.sm', { onclick: loja }, 'Abrir a loja')
        ),
        h(
          'div.box',
          h('h3', 'Precisa de algo pronto?'),
          h('p.note', { style: { marginBottom: '12px' } }, `${RES.length} prompts, skills e plugins esperam por você.`),
          h('button.btn.sm', { onclick: () => go('recursos') }, 'Abrir recursos')
        )
      )
    ),
    ir
  );
  /* marcos que reagem ao entrar na tela */
  const M = $$('.marco', trilho);
  if (window.IntersectionObserver && !calm()) {
    const o = new IntersectionObserver(l => l.forEach(e => e.isIntersecting && (e.target.classList.add('viu'), o.unobserve(e.target))), { root: main, rootMargin: '0px 0px -12% 0px' });
    M.forEach(e => o.observe(e));
  } else M.forEach(e => e.classList.add('viu'));
  let quadro = 0;
  if (window.ResizeObserver) {
    let w0 = '';
    const ro = new ResizeObserver(() => {
      if (!trilho.isConnected) return ro.disconnect();
      const w = trilho.offsetWidth + 'x' + trilho.offsetHeight + 'x' + main.clientHeight;
      if (w === w0) return;
      w0 = w;
      mede();
    });
    ro.observe(trilho);
    ro.observe(main);
  }
  TR = {
    mede,
    rola() {
      fechaNo && !fechaNo.novo && Math.abs(rola0() - fechaNo.y) > 160 && fechaNo();
      quadro =
        quadro ||
        requestAnimationFrame(() => {
          quadro = 0;
          rola();
        });
    },
    estado: () => ({ total, prog, aceso, unidade: unAtual + 1, pontos: pontos.length })
  };
}

/* ---------- Missão bloqueada ---------- */
function presa(s, e) {
  nope(e);
  S.no();
  const a = STEPS[STEPS.indexOf(s) - 1],
    /* a primeira que falta, e não só a vizinha */
    f = STEPS.find(x => !isDone(x)) || a;
  toast(f === a ? `Bloqueada. Antes, faça “${a.t}”${a.q ? ' da unidade ' + un(a) : ''}.` : `Bloqueada. O caminho continua em “${f.t}”, na unidade ${un(f)}.`);
}
function tocaBau(b, e) {
  const est = ECO.estado(b);
  if (est === 'pronto') return abreBau(b);
  if (est === 'aberto') return toast(`${b.n} já aberto. Você ganhou ${b.itens.map(nomeDe).join(' e ')}.`);
  nope(e);
  const s = STEPS.find(s => s.id === b.depois);
  toast(`Este baú abre quando você concluir “${s.t}”${s.q ? ' da unidade ' + b.u : ''}.`);
}

/* ---------- Cartão compacto da missão, preso ao ponto tocado ---------- */
let fechaNo = null;
function cartaoNo(s, no, trilho) {
  if (fechaNo) {
    const era = fechaNo.no;
    fechaNo();
    if (era === no) return;
  }
  S.tick();
  const ok = isDone(s),
    v = vale(s),
    meio = DB.meio[s.id],
    bau = ECO.BAUS.find(b => b.depois === s.id && ECO.estado(b) === 'fechado'),
    k = $('.k', no),
    ini = h('button.btn.go', { onclick: () => { fecha(true); go(s.id, k); } }, ok ? (s.q ? 'Refazer' : 'Rever') : meio ? 'Continuar' : 'Começar'),
    t = h('b', s.q ? 'Avaliação da unidade ' + un(s) : s.t),
    c = h(
      'div.cno',
      { role: 'dialog', 'aria-label': s.t, style: { '--ac': s.m.cor } },
      h('i.seta'),
      t,
      h('p', s.q ? `${s.m.quiz.length === 1 ? 'Uma pergunta' : 'Duas perguntas'} sobre o que você acabou de ver.` : s.l.s),
      h(
        'div.row',
        ok ? h('span.pill.feito', h('span', { html: I.check }), 'Concluída') : h('span.pill.pts', h('span', { html: I.bolt }), h('span', `até ${v} energias`)),
        bau && h('span.pill', `+ ${bau.n}`)
      ),
      ini
    );
  trilho.append(c);
  const T = trilho.getBoundingClientRect(),
    r = k.getBoundingClientRect(),
    w = c.offsetWidth,
    cx = r.left + r.width / 2 - T.left,
    x = clamp(cx - w / 2, 0, T.width - w);
  c.style.left = x + 'px';
  c.style.top = r.bottom - T.top + 20 + 'px';
  c.style.setProperty('--sx', clamp(cx - x, 26, w - 26) + 'px');
  c.style.transformOrigin = `${cx - x}px -10px`;
  no.setAttribute('aria-expanded', 'true');
  const tira = () => c.remove();
  spring({ from: 0, to: 1, resp: 0.3, damp: 0.78, eps: 0.004, on: q => ((c.style.scale = 0.8 + 0.2 * q), (c.style.opacity = clamp(q * 1.6, 0, 1))) });
  const fora = e => !c.contains(e.target) && !no.contains(e.target) && fecha();
  const tecla = e => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    fecha();
    no.focus({ preventScroll: true });
  };
  const fecha = ja => {
    if (fechaNo !== fecha) return;
    fechaNo = null;
    no.setAttribute('aria-expanded', 'false');
    removeEventListener('pointerdown', fora, true);
    removeEventListener('keydown', tecla, true);
    if (ja || calm()) return tira();
    c.style.pointerEvents = 'none';
    fade(c, 1, 0, 120).onfinish = tira;
  };
  fecha.no = no;
  fechaNo = fecha;
  addEventListener('pointerdown', fora, true);
  addEventListener('keydown', tecla, true);
  /* cabe inteiro na tela, acima da barra de abas */
  const m = main.getBoundingClientRect(),
    sobra = r.bottom + 20 + c.offsetHeight - (innerWidth < 980 ? $('nav.tabs').getBoundingClientRect().top - 14 : m.bottom - 20);
  fecha.y = main.scrollTop + Math.max(0, sobra);
  if (sobra > 0) {
    fecha.novo = true;
    main.scrollBy({ top: sobra, behavior: calm() ? 'auto' : 'smooth' });
    setTimeout(() => (fecha.novo = false), 600);
  }
  ini.focus({ preventScroll: true });
}
