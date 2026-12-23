/* Acessibilidade: só teclado, nomes, foco visível, janelas, anúncios e movimento reduzido.
   Com AXE=<caminho de axe.min.js> também passa o axe-core nas telas principais (tarefa “axe”). */
const B = require('./base'),
  resolve = require('./resolve');
const fs = require('fs');

const semNome = () => {
  const vis = e => e.offsetParent !== null || e.closest('svg') || getComputedStyle(e).position === 'fixed';
  return [...document.querySelectorAll('button,a[href],input,textarea,select,summary,[role=button],[role=switch],[role=slider],[role=radio],[role=checkbox],[tabindex="0"]')]
    .filter(e => vis(e) && !e.closest('[inert],[aria-hidden=true]'))
    .filter(e => {
      const r = e.getAttribute('aria-labelledby');
      return !(
        (e.getAttribute('aria-label') || '').trim() ||
        (r && document.getElementById(r)) ||
        (e.labels && e.labels.length) ||
        (/^(INPUT|TEXTAREA)$/.test(e.tagName) ? e.placeholder : e.textContent.trim())
      );
    })
    .map(e => e.outerHTML.replace(/\s+/g, ' ').slice(0, 90));
};

/* Todo cartão e toda pergunta, sem mouse */
const teclado = mods => async (b, f) => {
  const p = await B.abre(b, { w: 1000, h: 800, turbo: 10 });
  const l = await p.evaluate(ms => STEPS.filter(s => ms.includes(s.m.id)).flatMap(s => (s.q ? s.m.quiz : s.l.cards).map((c, k) => [s.id, k, !!s.q])), mods);
  for (const [id, k, q] of l) {
    if (q) {
      await B.vai(p, id);
      for (let i = 0; i < k; i++) {
        await p.evaluate(`(${resolve})(${JSON.stringify({ id, k: i, q })})`);
        await p.evaluate(() => document.querySelector('.lesson .main').click());
      }
    } else await B.cartao(p, id, k);
    await p.evaluate(() => (window.__tecla = []));
    const r = await p.evaluate(`(${resolve})(${JSON.stringify({ id, k, q, tecla: true, prazo: 4000 })})`);
    f.certo(`${id}#${k + 1}: dá para concluir só com o teclado`, !r, r);
    const t = await p.evaluate(() => [...new Set(window.__tecla)]);
    const fora = t.filter(x => !x.startsWith('foco perdido')),
      foco = t.filter(x => x.startsWith('foco perdido'));
    f.certo(`${id}#${k + 1}: tudo o que se toca aceita teclado`, !fora.length, fora.slice(0, 2).join('; '));
    f.certo(`${id}#${k + 1}: o foco não se perde`, !foco.length, `${foco.length} vezes; ${foco[0]}`);
    const n = await p.evaluate(semNome);
    f.certo(`${id}#${k + 1}: controles com nome`, !n.length, n.slice(0, 2).join('; '));
  }
  f.pagina(p);
  await p.fecha();
};

async function janelas(b, f) {
  const p = await B.abre(b, { w: 1000, h: 800, calmo: false });
  const onde = () => p.evaluate(() => [document.activeElement.tagName, !!document.activeElement.closest('.lesson'), !!document.activeElement.closest('.sheet'), !!document.activeElement.closest('.onb')]);
  for (const t of ['trilha', 'recursos', 'fontes', 'perfil']) {
    await B.vai(p, t);
    const n = await p.evaluate(semNome);
    f.certo(`${t}: controles com nome`, !n.length, n.slice(0, 3).join('; '));
  }
  await B.vai(p, 'trilha');
  await p.locator('.node').first().focus();
  await p.keyboard.press('Enter');
  f.certo('o cartão da missão recebe o foco', await p.evaluate(() => !!document.activeElement.closest('.cno')));
  await p.keyboard.press('Enter');
  await B.ate(p, () => document.querySelector('.lesson .lbody:not([inert]) h2'));
  await p.dorme(600);
  f.certo('abrir a lição leva o foco para ela', (await onde())[1], await onde());
  for (let i = 0; i < 25; i++) await p.keyboard.press('Tab');
  const a = await onde();
  f.certo('Tab não escapa para a trilha atrás da lição', a[1] || a[0] === 'BODY', a);
  await p.locator('.lesson header .ico').focus();
  await p.keyboard.press('Enter');
  await B.ate(p, () => !document.querySelector('.lesson'));
  f.certo('sair da lição devolve o foco à trilha', await p.evaluate(() => !!document.activeElement.closest('.node')), await onde());
  await B.vai(p, 'm1-oque');
  await p.dorme(500);
  await p.keyboard.press('Escape');
  f.certo('Esc fecha a lição', await B.ate(p, () => !document.querySelector('.lesson'), null, 1200));
  await B.vai(p, 'recursos');
  await p.locator('.res .btn').first().focus();
  await p.keyboard.press('Enter');
  await p.waitForSelector('.sheet');
  await p.dorme(500);
  f.certo('folha recebe o foco', (await onde())[2], await onde());
  const d = await p.evaluate(() => {
    const s = document.querySelector('.sheet');
    return [s.getAttribute('role'), s.getAttribute('aria-modal'), s.getAttribute('aria-label') || s.getAttribute('aria-labelledby')];
  });
  f.certo('folha é anunciada como janela com nome', /dialog/.test(d[0]) && d[2], d);
  await p.keyboard.press('Escape');
  await B.ate(p, () => !document.querySelector('.sheet'));
  f.certo('fechar a folha devolve o foco ao botão', await p.evaluate(() => !!document.activeElement.closest('.res')), await onde());
  await B.vai(p, 'perfil');
  await p.locator('.btn', { hasText: 'Rever o tutorial' }).focus();
  await p.keyboard.press('Enter');
  await p.dorme(500);
  f.certo('tutorial recebe o foco', (await onde())[3], await onde());
  await p.keyboard.press('Escape');
  f.certo('Esc fecha o tutorial', await B.ate(p, () => !document.querySelector('.onb'), null, 1200));
  f.pagina(p);
  await p.fecha();
}

/* Tab de verdade em cada tela: o elemento focado muda de aparência? */
async function focoVisivel(b, f) {
  const p = await B.abre(b, { w: 1000, h: 800 });
  const telas = await p.evaluate(() => {
    const vistos = new Set(),
      r = ['trilha', 'recursos', 'perfil'];
    LESSONS.forEach(l =>
      l.cards.forEach((c, k) => {
        const n = typeof c.w === 'string' ? c.w : /<g|role: ?'button'|role="button"/.test(c.w.toString()) ? 'svg' : 'livre';
        if (!vistos.has(n)) vistos.add(n), r.push([l.id, k, n]);
      })
    );
    return r;
  });
  const vistos = new Set();
  for (const t of telas) {
    if (Array.isArray(t)) await B.cartao(p, t[0], t[1]);
    else await B.vai(p, t);
    await p.evaluate(() => document.activeElement.blur());
    for (let i = 0; i < 22; i++) {
      await p.keyboard.press('Tab');
      const r = await p.evaluate(() => {
        const e = document.activeElement;
        if (!e || e === document.body) return null;
        const est = x => {
          const c = getComputedStyle(x);
          return [c.outlineStyle, c.outlineWidth, c.outlineColor, c.boxShadow, c.borderColor, c.backgroundColor, c.stroke, c.strokeWidth, c.textDecorationLine].join('|');
        };
        const cadeia = [e, ...e.querySelectorAll('*')].slice(0, 12).concat(e.parentElement, e.nextElementSibling || []);
        const c = getComputedStyle(e),
          antes = cadeia.map(est).join();
        const contorno = c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 1.5;
        e.blur();
        const depois = cadeia.map(est).join();
        e.focus();
        return [contorno || antes !== depois, `${e.tagName.toLowerCase()}.${String(e.className.baseVal ?? e.className).trim().split(/\s+/)[0]}`];
      });
      if (!r || vistos.has(r[1])) continue;
      vistos.add(r[1]);
      f.certo(`foco visível em ${r[1]} (${Array.isArray(t) ? t[0] + '#' + (t[1] + 1) : t})`, r[0]);
    }
  }
  f.certo('tipos de controle conferidos', vistos.size > 8, vistos.size);
  await p.fecha();
}

/* Quem pede menos movimento não vê animação em laço nem deslocamento */
async function calma(b, f) {
  const p = await B.abre(b);
  for (const t of ['trilha', 'recursos', 'perfil', ...(await p.evaluate(() => LESSONS.map(l => l.id)))]) {
    await B.vai(p, t);
    await p.dorme(30);
    const r = await p.evaluate(() =>
      document
        .getAnimations()
        .filter(a => a.playState === 'running' && a.effect.getComputedTiming().duration > 50 && a.effect.getKeyframes().some(k => k.transform || k.translate || k.rotate || k.scale))
        .map(a => (a.animationName || 'transição') + ' em ' + (a.effect.target.className.baseVal ?? a.effect.target.className ?? ''))
    );
    f.certo(`${t}: parado com movimento reduzido`, !r.length, r.slice(0, 3).join('; '));
  }
  await p.fecha();
}

/* aria-live: mexer numa faixa não pode despejar dezenas de anúncios nem repetir a tela inteira */
async function anuncios(b, f) {
  const p = await B.abre(b);
  const l = await p.evaluate(() => LESSONS.flatMap(l => l.cards.map((c, k) => [l.id, k])));
  for (const [id, k] of l) {
    await B.cartao(p, id, k);
    const r = await p.evaluate(async () => {
      const S = document.querySelector('.lesson'),
        R = [...S.querySelectorAll('.stage input[type=range]')].slice(0, 2),
        V = [...S.querySelectorAll('[aria-live],[role=status],[role=alert]')].filter(e => e.getAttribute('aria-live') !== 'off');
      const aninha = V.filter(e => V.some(x => x !== e && x.contains(e))).length,
        longo = Math.max(0, ...V.map(e => e.innerText.length));
      let n = 0;
      const o = V.map(e => {
        const m = new MutationObserver(() => e.getAttribute('aria-live') !== 'off' && n++);
        m.observe(e, { childList: true, characterData: true, subtree: true });
        return m;
      });
      for (const x of R)
        for (let i = 0; i < 20; i++) {
          x.value = +x.min + ((x.max - x.min) * i) / 19;
          x.dispatchEvent(new Event('input', { bubbles: true }));
          await new Promise(r => setTimeout(r, 4));
        }
      o.forEach(m => m.disconnect());
      return { n, faixas: R.length, aninha, longo };
    });
    f.certo(`${id}#${k + 1}: arrastar a faixa não despeja anúncios`, !r.faixas || r.n / r.faixas <= 10, `${r.n} anúncios em ${r.faixas * 20} passos`);
    f.certo(`${id}#${k + 1}: regiões de anúncio sem aninhamento`, !r.aninha, r.aninha);
    f.certo(`${id}#${k + 1}: anúncio curto`, r.longo < 500, `${r.longo} letras numa região viva`);
  }
  await p.fecha();
}

async function axe(b, f) {
  const src = fs.readFileSync(process.env.AXE, 'utf8');
  const p = await B.abre(b, { w: 390, h: 844 });
  await p.evaluate(src);
  const vistos = {};
  const passa = async onde => {
    const v = await p.evaluate(async () => {
      const r = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
      return r.violations.flatMap(v => v.nodes.map(n => [v.id, n.target.join(' '), n.any.concat(n.all, n.none).map(x => x.message)[0] || v.help]));
    });
    for (const [i, alvo, msg] of v) {
      const c = i + ' ' + alvo.replace(/:nth-child\(\d+\)|\d+/g, '');
      (vistos[c] = vistos[c] || [onde, alvo, msg, 0])[3]++;
    }
  };
  for (const t of ['trilha', 'recursos', 'fontes', 'perfil']) {
    await B.vai(p, t);
    await passa(t);
  }
  for (const [id, n] of await p.evaluate(() => LESSONS.map(l => [l.id, l.cards.length]))) {
    await B.vai(p, id);
    await passa(id + ' abertura');
    for (let k = 0; k < n; k++) {
      await B.cartao(p, id, k);
      await passa(`${id}#${k + 1}`);
      await p.evaluate(`(${resolve})(${JSON.stringify({ id, k })})`);
      await passa(`${id}#${k + 1} resolvido`);
    }
  }
  for (const m of await p.evaluate(() => COURSE.map(m => m.id))) {
    await B.vai(p, m + '-quiz');
    await passa(m + '-quiz');
  }
  for (const [c, [onde, alvo, msg, n]] of Object.entries(vistos)) f.certo(`${c.split(' ')[0]} em ${alvo} (${onde}, ${n} vezes)`, false, msg);
  f.ok++;
  await p.fecha();
}

module.exports = [
  ['só teclado, módulos 1 e 2', teclado(['m1', 'm2'])],
  ['só teclado, módulos 3 a 6', teclado(['m3', 'm4', 'm5', 'm6'])],
  ['janelas e foco', janelas],
  ['foco visível', focoVisivel],
  ['movimento reduzido', calma],
  ['anúncios do leitor de tela', anuncios]
];
if (process.env.AXE) module.exports.push(['axe', axe]);
