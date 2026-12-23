/* Memória da missão: guarda onde a pessoa está e o que já fez em cada cartão, para retomar do mesmo ponto.
   DB.meio[missão] = { k: página atual, miss: erros na avaliação, c: { cartão: { v, s, a } } }
     v: assinatura do conteúdo (se o cartão mudou numa versão nova, começa limpo)
     s: semente dos sorteios
     a: ações, na ordem: [tipo, alvo, espera em centésimos, valor, assinatura do rótulo]
        c = toque, i = valor de campo ou régua, x = gesto próprio do brinquedo (el._volta sabe refazê-lo)
   Ao voltar, o cartão nasce novo e as ações são refeitas de uma vez, sem som, sem animação e com o relógio adiantado. */
const ALVO = 'button,summary,input,textarea,select,[role=button],[role=switch],[role=checkbox],[role=radio],[role=slider],[tabindex]';
const LIMITE = 400;
/* em: último movimento, para a aba mais recente valer quando há duas */
const meio = id => {
  const m = DB.meio[id] || (DB.meio[id] = { k: null, c: {} });
  m.em = carimbo(m.em);
  return m;
};
const selo = s => {
  let n = 5381;
  for (let i = 0; i < s.length; i++) n = ((n << 5) + n + s.charCodeAt(i)) | 0;
  return (n >>> 0).toString(36);
};
/* o conteúdo do cartão, sem a contagem de tentativas que o de ordenar anota nele */
const firma = d => JSON.stringify(d, (k, x) => (k === 'tries' ? undefined : x));

/* Gravação: já para toques; valores contínuos esperam um instante, e nada se perde se a página for embora */
let adia = 0;
const guarda = ja => {
  clearTimeout(adia);
  adia = 0;
  if (ja) save();
  else adia = setTimeout(guarda, 200, true);
};
const garante = () => adia && guarda(true);
addEventListener('pagehide', garante);
document.addEventListener('visibilitychange', () => document.hidden && garante());

/* Histórico de estudo: o que foi aberto, concluído e avaliado, e quando */
const historia = (oque, id) => {
  const u = DB.hist[DB.hist.length - 1];
  if (oque === 'abriu' && u && u[1] === oque && u[2] === id) u[0] = Date.now();
  else DB.hist.push([Date.now(), oque, id]);
  if (DB.hist.length > 300) DB.hist.splice(0, DB.hist.length - 300);
};

/* Sorteio que se repete igual ao refazer o cartão */
let CARTA = null;
const sorte = () => (CARTA ? CARTA() : Math.random());
const semeia = a => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/* Os brinquedos com gesto próprio contam aqui o resultado. solo: vale só o último seguido */
const anota = (el, v, solo) => {
  const st = el.closest('.stage');
  st && st._nota && st._nota('x', el, v, solo);
};

/* Monta o brinquedo no palco e o leva até onde a pessoa parou. Devolve true se, ao refazer, ele se completou */
function lembra(st, id, k, conteudo, monta) {
  const v = selo(conteudo),
    velho = ((DB.meio[id] || { c: {} }).c || {})[k];
  let r = velho && velho.v === v && Array.isArray(velho.a) ? velho : { v, s: (Math.random() * 2 ** 31) | 0, a: [] },
    rnd = semeia(r.s),
    antes = 0,
    pronto = false;
  const lista = t => (t === 'x' ? $$('*', st).filter(e => e._volta) : $$(ALVO, st)),
    rotulo = e => selo((e.getAttribute('aria-label') || e.textContent).trim().slice(0, 40)).slice(-3);
  st._nota = (tipo, el, val, solo) => {
    if (QUIETO || r.a.length >= LIMITE) return;
    const i = lista(tipo).indexOf(el);
    if (i < 0) return;
    const agora = performance.now(),
      dt = antes ? Math.min(2000, Math.round((agora - antes) / 10)) : 0,
      n = r.a.length,
      u = r.a[n - 1],
      p = r.a[n - 2],
      mesmo = u && u[0] === tipo && u[1] === i;
    antes = agora;
    /* régua fina: do trajeto numa mesma direção basta o fim; as de poucas paradas guardam cada uma */
    const segue =
      tipo === 'i' &&
      mesmo &&
      (el.type !== 'range' ||
        ((el.max - el.min) / (+el.step || 1) > 12 && p && p[0] === 'i' && p[1] === i && (u[3] - p[3]) * (val - u[3]) > 0));
    if (mesmo && (solo || segue)) {
      u[2] += dt;
      u[3] = val;
    } else r.a.push(tipo === 'c' ? [tipo, i, dt, 0, rotulo(el)] : [tipo, i, dt, val]);
    meio(id).c[k] = r;
    guarda(tipo !== 'i' && !solo);
  };
  /* na captura, antes de o brinquedo mudar a tela: a posição do alvo ainda é a que será encontrada ao refazer */
  const ouve = (t, f) => st.addEventListener(t, e => QUIETO || ((CARTA = rnd), f(e)), true);
  ouve('click', e => {
    const b = e.target.closest(ALVO);
    if (!b || b === st || !st.contains(b) || b.disabled || b.matches('.glo,input,textarea,select') || b._fora) return;
    /* copiar não se refaz, e o clique que sobra de um arraste não é toque */
    if (/^Copiar/.test(b.textContent.trim())) return;
    for (let x = e.target; x && x !== st; x = x.parentElement) if (x._dragged && e.timeStamp - x._dragged < 60) return;
    st._nota('c', b);
  });
  ouve('keydown', e => {
    const b = e.target.closest(ALVO);
    if ((e.key === 'Enter' || e.key === ' ') && b && b !== st && !b.matches('button,summary,input,textarea,select')) st._nota('c', b);
  });
  ouve('input', e => {
    const b = e.target;
    if (b.matches('input,textarea,select')) st._nota('i', b, b.type === 'range' ? +b.value : b.value.slice(0, 4000));
  });
  ouve('pointerdown', () => {});

  CARTA = rnd;
  if (!r.a.length) {
    monta(() => (pronto = true));
    return pronto;
  }
  const passo = ([tipo, i, , val, rot]) => {
    const e = lista(tipo)[i];
    if (!e || (tipo === 'c' && rotulo(e) !== rot)) return false;
    if (tipo === 'c') e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    else if (tipo === 'x') e._volta(val);
    else {
      e.value = val;
      e.dispatchEvent(new Event('input', { bubbles: true }));
    }
    return true;
  };
  try {
    adianta(anda => {
      monta(() => (pronto = true));
      const n = r.a.findIndex(a => {
        anda(a[2] * 10);
        return !passo(a);
      });
      /* o que não se reconhece mais fica para trás; daqui a pessoa segue */
      if (n >= 0) r.a.length = n;
      anda(20000);
    });
  } catch (_) {
    pronto = false;
    r = { v, s: r.s, a: [] };
    CARTA = rnd = semeia(r.s);
    delete meio(id).c[k];
    st.replaceChildren();
    st.className = 'stage';
    monta(() => (pronto = true));
  }
  return pronto;
}

/* Roda f com o tempo na mão: temporizadores e quadros só andam quando `anda(ms)` manda */
function adianta(f) {
  const N = ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame'],
    real = N.map(n => window[n]),
    relogio = performance.now,
    base = performance.now(),
    fila = new Map();
  let t = 0,
    id = 0;
  const poe = (g, ms, cada) => {
      fila.set(--id, { em: t + Math.max(0, +ms || 0), g, cada });
      return id;
    },
    tira = i => {
      if (!fila.delete(i) && i > 0) real[2].call(window, i);
    };
  const anda = ms => {
    const fim = t + ms;
    for (let n = 0; n < 5000; n++) {
      let k = 0,
        m = null;
      fila.forEach((x, i) => {
        if (x.em <= fim && (!m || x.em < m.em)) (m = x), (k = i);
      });
      if (!m) break;
      t = Math.max(t, m.em);
      if (m.cada) m.em = t + m.cada;
      else fila.delete(k);
      m.g(base + t);
    }
    t = fim;
  };
  QUIETO = true;
  window.setTimeout = (g, ms, ...a) => poe(() => g(...a), ms);
  window.setInterval = (g, ms, ...a) => poe(() => g(...a), ms, Math.max(4, +ms || 0));
  window.clearTimeout = window.clearInterval = tira;
  window.requestAnimationFrame = g => poe(g, 16);
  window.cancelAnimationFrame = i => fila.delete(i) || (i > 0 && real[5].call(window, i));
  performance.now = () => base + t;
  try {
    f(anda);
  } finally {
    N.forEach((n, i) => (window[n] = real[i]));
    performance.now = relogio;
    QUIETO = false;
  }
}
