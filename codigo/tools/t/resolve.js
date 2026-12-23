/* Resolve qualquer cartão ou pergunta sozinho, dentro da página.
   Formatos conhecidos (W.*) têm receita própria; brinquedos sob medida passam pelo explorador genérico, que mexe em
   tudo o que é tocável até o cartão concluir. Sem depender do texto da lição, para sobreviver a reescritas. */
module.exports = async ({ id, k, q, prazo = 9000, tecla = false }) => {
  const dorme = window.__dorme || (t => new Promise(r => setTimeout(r, t)));
  const fim = Date.now() + prazo;
  const S = document.querySelector('.lesson .lbody:not([inert]) .stage');
  const m = COURSE.find(m => m.id === id.split('-')[0]),
    c = q ? m.quiz[k] : m.lessons.find(l => l.id === id).cards[k],
    t = typeof c.w === 'string' ? c.w : 'custom';
  const fin = () => (q ? document.querySelector('.lesson .main').classList.contains('go') : !!document.querySelector('.lesson .lbody:not([inert]) .after'));
  const toca = e => e && e.isConnected && e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  /* tecla: só age no que o Tab alcança; anota em __tecla o que não alcança e quando o foco se perde */
  const anota = (x, e) => (window.__tecla = window.__tecla || []).push(`${x}: ${e.tagName.toLowerCase()}.${String(e.className.baseVal ?? e.className).trim().replace(/\s+/g, '.')} “${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30)}”`);
  const clica = e => {
    if (!tecla || !e || !e.isConnected) return toca(e);
    if (e.tabIndex < 0) return anota('o Tab não alcança', e);
    e.focus();
    if (document.activeElement !== e) return anota('não aceita foco', e);
    if (/^(BUTTON|SUMMARY|A)$/.test(e.tagName)) toca(e);
    else {
      e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
      e.isConnected && e.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', bubbles: true }));
    }
    if (document.activeElement === document.body) anota('foco perdido depois de', e);
  };
  const $$ = s => [...S.querySelectorAll(s)];
  const visivel = e => !e.disabled && !e.closest('[hidden]') && getComputedStyle(e).display !== 'none';
  const poe = (r, v) => {
    r.value = v;
    r.dispatchEvent(new Event('input', { bubbles: true }));
    r.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const faixas = async () => {
    const R = () => $$('input[type=range]');
    for (let i = 0; i < R().length && !fin(); i++) {
      const r = R()[i],
        a = +r.min,
        z = +r.max,
        p = +r.step || 1,
        n = Math.round((z - a) / p),
        s = Math.max(1, Math.ceil(n / 30));
      for (let j = 0; j <= n; j += s) {
        poe(r, a + j * p);
        await dorme(1);
      }
      poe(r, z);
    }
    /* um no máximo e os outros no mínimo, depois tudo no mínimo e tudo no máximo */
    if (R().length > 1)
      for (let i = -2; i < R().length && !fin(); i++) {
        R().forEach((r, j) => poe(r, i === -2 ? r.min : i === -1 ? r.max : j === i ? r.max : r.min));
        await dorme(2);
      }
  };
  const pinta = async () => {
    if (tecla) return;
    for (const cv of $$('canvas')) {
      const r = cv.getBoundingClientRect();
      if (!r.width) continue;
      const ev = (tp, x, y, alvo = cv) =>
        alvo.dispatchEvent(
          new PointerEvent(tp, { bubbles: true, cancelable: true, pointerId: 77, isPrimary: true, clientX: r.left + x * r.width, clientY: r.top + y * r.height })
        );
      for (const [x, y] of [[0.5, 0.5], [0.2, 0.3], [0.8, 0.7], [0.3, 0.8]]) {
        ev('pointerdown', x, y);
        for (let i = 1; i <= 10; i++) ev('pointermove', x + i * 0.02, y + i * 0.01);
        ev('pointerup', x + 0.2, y + 0.1);
        ev('pointerdown', 1 - x, y);
        ev('pointerup', 1 - x, y);
        await dorme(2);
        if (fin()) return;
      }
    }
  };
  const VOLTA = /Zerar|Recome[cç]ar|Original|Refazer|Voltar|Limpar|Apagar|Desfazer/i;
  const alvo = e => (e.getAttribute('aria-label') || '') + ' ' + e.textContent;
  const tocaveis = () =>
    $$('button,[role=button],[role=switch],[role=checkbox],[role=radio],summary').filter(
      e => visivel(e) && !e.classList.contains('zone') && !e.classList.contains('gap') && !e.classList.contains('fixed') && !e.classList.contains('glo')
    );
  const solta = async x => {
    for (const z of $$('.zone.can,.gap.can')) {
      if (!x.isConnected || !x.classList.contains('sel')) {
        if (!x.isConnected || x.classList.contains('fixed')) break;
        clica(x);
      }
      clica(z);
      await dorme(2);
    }
  };

  const receita = {
    async sort() {
      for (let g = 0; g < 40 && !fin(); g++) {
        const x = $$('.chip:not(.fixed)')[0];
        if (!x) break;
        clica(x);
        clica(S.querySelector(`.zone[data-z="${x.dataset.z}"]`));
        await dorme(2);
      }
    },
    async gaps() {
      for (const z of $$('.gap')) {
        clica($$('.chip').find(x => x.dataset.a === z.dataset.a));
        clica(z);
        await dorme(2);
      }
    },
    async order() {
      const ol = S.querySelector('.ord');
      for (let g = 0; g < 200; g++) {
        const l = [...ol.children],
          i = l.findIndex((x, j) => j && +l[j - 1].dataset.i > +x.dataset.i);
        if (i < 0) break;
        clica(l[i].querySelector('.mv button'));
      }
      clica($$('.row .btn').pop());
    },
    async deck() {
      for (let i = 0; i < c.d.items.length; i++) {
        const n = S.querySelector('.deck').children.length;
        clica($$('.row .btn')[c.d.items[i].s === 'L' ? 0 : 1]);
        for (let g = 0; g < 200 && !fin() && [...S.querySelectorAll('.deck .c')].some(x => x._out); g++) await dorme(2);
      }
    },
    async hunt() {
      const l = [...c.d.text.matchAll(/\{[^|}]+\|([^|}]+)\|/g)].map(x => x[1]);
      $$('.hunt [role=button]').forEach((x, i) => l[i] !== 'k' && clica(x));
    },
    async pairs() {
      const l = $$('.pairs .chip');
      for (const x of l.filter((_, i) => i % 2 === 0)) {
        clica(x);
        clica(l.filter((_, i) => i % 2).find(y => y.dataset.i === x.dataset.i));
      }
    },
    async mcq() {
      clica($$('.qopt')[c.d.o.findIndex(o => o[1])]);
    },
    async vf() {
      for (const it of c.d.items) {
        clica($$('.two .btn')[it.v ? 0 : 1]);
        await dorme(4);
        clica($$('.btn').pop());
        await dorme(4);
      }
    },
    async flip() {
      for (const x of $$('.fl')) clica(x);
    },
    async wipe() {
      for (const x of $$('.btn')) {
        clica(x);
        await dorme(60);
      }
    },
    async time() {
      for (let g = 0; g < 40 && !fin(); g++) clica($$('.btn').pop());
    }
  };
  if (receita[t]) await receita[t]();
  /* explorador: mexe em tudo, espera o brinquedo sossegar e combina os grupos de opção com o resto */
  let mexeu = 0;
  const olho = new MutationObserver(() => (mexeu = Date.now()));
  olho.observe(S, { subtree: true, childList: true, attributes: true, characterData: true });
  const quieto = async (paz = 40, max = 2500) => {
    const t0 = Date.now();
    mexeu = t0;
    while (!fin() && Date.now() - mexeu < paz && Date.now() - t0 < max) await dorme(8);
  };
  const aperta = async (x, vezes) => {
    for (let i = 0; i < vezes && x.isConnected && visivel(x) && !fin(); i++) {
      clica(x);
      if (x.classList.contains('sel')) await solta(x);
      await (x.matches('.btn') ? quieto(i ? 60 : 30) : dorme(2));
    }
  };
  /* aperta uma vez tudo o que não é grupo de opção */
  const varre = async volta => {
    const vistos = new Set();
    for (let g = 0; g < 120 && !fin() && Date.now() < fim; g++) {
      const x = tocaveis().find(e => !vistos.has(e) && !e.closest('.seg') && (volta > 3 || !VOLTA.test(alvo(e))));
      if (!x) break;
      vistos.add(x);
      await aperta(x, x.matches('.btn') && volta ? 4 : 1);
    }
  };
  for (let volta = 0; !fin() && Date.now() < fim; volta++) {
    await faixas();
    for (const a of $$('textarea,input[type=text]')) poe(a, 'Quero um caderno de receitas ilustrado para a família');
    await varre(volta);
    const segs = $$('.seg');
    for (const s of segs)
      for (const o of [...s.children]) {
        if (fin()) break;
        clica(o);
        if (volta)
          for (const y of segs.filter(x => x !== s).flatMap(x => [...x.children])) {
            clica(y);
            await dorme(1);
          }
        await varre(volta);
        await varre(volta);
        await faixas();
      }
    if (!fin()) await pinta();
    await quieto(120, 1500);
  }
  olho.disconnect();
  for (let g = 0; g < 10 && !fin(); g++) await dorme(20);
  return fin() ? '' : t;
};
/* Avança do cartão resolvido para a próxima tela, sem corrida entre ler e clicar. Devolve 'preso' se "Ver a ideia" não sair do lugar. */
module.exports.avanca = async () => {
  const dorme = window.__dorme || (t => new Promise(r => setTimeout(r, t)));
  const b = document.querySelector('.lesson .main');
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  for (let g = 0; g < 3 && b.textContent === 'Ver a ideia'; g++) {
    b.click();
    for (let i = 0; i < 60 && b.textContent === 'Ver a ideia'; i++) await dorme(20);
  }
  const preso = b.textContent === 'Ver a ideia';
  if (!preso) b.click();
  return preso ? 'preso' : '';
};
