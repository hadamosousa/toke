/* Cursos gratuitos na aba Fontes, unidade aberta com energias, autoria no perfil e rolagem sem repintura */
const B = require('./base');
const T = [];
const t = (n, f) => T.push(['cursos: ' + n, (b, fi) => f(b, (v, d, x) => fi.certo(d, v, x))]);

t('lista, filtros e links oficiais', async (b, ok) => {
  for (const [w, h] of [[320, 640], [390, 844], [1280, 800]]) {
    const p = await B.abre(b, { w, h, toque: w < 900, calmo: true, db: { ...B.BASE } });
    await p.evaluate(() => go('fontes'));
    await p.dorme(150);
    await p.locator('.partes .chip', { hasText: 'Cursos gratuitos' }).click();
    await p.dorme(200);
    const r = await p.evaluate(() => {
      const c = $$('.curso'), a = c.map(e => $('a.btn', e));
      return { n: c.length, tot: CURSOS.length, hash: location.hash, aba: $('nav [aria-current]').dataset.t,
        ruins: a.filter(x => !/^https:\/\//.test(x.href) || x.target !== '_blank' || !/noopener/.test(x.rel) || x.offsetHeight < 44).length,
        rep: a.length - new Set(a.map(x => x.href)).size, sobra: main.scrollWidth - main.clientWidth,
        corta: c.filter(e => e.scrollWidth > e.clientWidth + 1).length };
    });
    ok(r.n === r.tot && r.n > 60, w + ': todos os cursos na tela', r.n);
    ok(r.hash === '#cursos' && r.aba === 'fontes', w + ': endereço próprio, com Fontes aceso', JSON.stringify(r));
    ok(!r.ruins && !r.rep, w + ': botões https, em outra aba, sem repetição e com 44 px', JSON.stringify(r));
    ok(r.sobra <= 0 && !r.corta, w + ': nada cortado', JSON.stringify(r));
    await p.locator('.filtro .chip', { hasText: 'Em português' }).click();
    await p.locator('.filtro .chip', { hasText: 'Até 2 horas' }).click();
    const f = await p.evaluate(() => ({ n: $$('.curso').length, certo: CURSOS.filter(c => c.lingua === 'pt' && c.horas && c.horas <= 2).length, foco: document.activeElement.textContent }));
    ok(f.n === f.certo && f.n > 5 && f.foco === 'Até 2 horas', w + ': filtros somam e o foco fica', JSON.stringify(f));
    await p.locator('.filtro .chip', { hasText: 'Em inglês' }).click();
    await p.locator('.filtro .chip', { hasText: 'Serviço público' }).click();
    await p.locator('.empty .btn').click();
    ok((await p.locator('.curso').count()) === r.tot, w + ': limpar filtros traz tudo de volta');
    await p.fecha();
  }
});
t('a lição leva à lista', async (b, ok) => {
  const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: true, db: { ...B.BASE } });
  await p.evaluate(() => (location.hash = 'cursos'));
  await p.dorme(300);
  ok(await p.evaluate(() => $$('.curso').length === CURSOS.length && !overlay), 'o endereço #cursos abre a lista');
  ok(await p.evaluate(() => JSON.stringify(COURSE.flatMap(m => m.lessons).find(l => l.id === 'm6-cursos').cards).includes('#cursos')), 'o link está na lição');
  await p.fecha();
});
t('unidade futura: preço, saldo e ordem', async (b, ok) => {
  const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: true, db: { ...B.BASE, xp: 100 } });
  ok((await p.locator('.abre').count()) === 5, 'cinco unidades futuras com o botão');
  await p.locator('.mod').nth(3).locator('.abre').click();
  await p.dorme(200);
  const s = await p.evaluate(() => $('.sheet').innerText.replace(/\s+/g, ' '));
  ok(/Faltam 50/.test(s) && (await p.evaluate(() => !ECO.abreUnidade(COURSE[3]))), 'sem saldo, diz quanto falta e não abre', s);
  await p.keyboard.press('Escape');
  await p.evaluate(() => { DB.xp = 400; save(); go('perfil'); go('trilha'); });
  await p.dorme(200);
  const nivel = await p.evaluate(() => lvl().i);
  await p.evaluate(() => $('.node[data-id="' + COURSE[3].lessons[1].id + '"]').click());
  await p.dorme(250);
  await p.locator('.sheet .btn.go').click();
  await p.dorme(500);
  const r = await p.evaluate(() => {
    const L = COURSE[3].lessons.map(l => $('.node[data-id="' + l.id + '"]').classList.contains('preso'));
    return { saldo: ECO.saldo(), nivel: lvl().i, L, abre: $$('.abre').length, foco: document.activeElement.dataset.id === COURSE[3].lessons[0].id, inv: DB.inv.length };
  });
  ok(r.saldo === 250 && r.nivel === nivel && !r.inv, 'cobra 150, sem baixar o nível nem mexer nas peças', JSON.stringify(r));
  ok(!r.L[0] && r.L.slice(1).every(x => x) && r.abre === 4, 'abre a primeira lição; o resto segue em ordem', JSON.stringify(r));
  ok(r.foco, 'o foco vai para a lição que abriu');
  ok(await p.evaluate(() => !ECO.abreUnidade(COURSE[3]) && ECO.saldo() === 250), 'não cobra duas vezes');
  const c = await p.evaluate(() => {
    const [a, b2] = COURSE[3].lessons;
    DB.done[a.id] = today(); DB.ult = a.id; save(); go('perfil'); go('trilha');
    return { now: $('.node.now').dataset.id, quer: b2.id, luz: TR.estado().prog < TR.estado().total * 0.05 };
  });
  ok(c.now === c.quer && c.luz, 'Continuar segue na unidade aberta; a luz fica no progresso do caminho', JSON.stringify(c));
  const j = await p.evaluate(() => dec(enc()).compras['mod-' + COURSE[3].id]);
  ok(j === 150, 'vai junto no código para outro aparelho', j);
  await p.evaluate(() => loja());
  await p.dorme(300);
  ok((await p.locator('.sheet .item').count()) > 20, 'a loja continua inteira');
  await p.fecha();
});
t('autoria no perfil', async (b, ok) => {
  const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: true, db: { ...B.BASE } });
  await p.evaluate(() => go('perfil'));
  const r = await p.evaluate(() => { const a = $$('.autor a'); return { n: a.length, h: a[0].href, alvo: a[0].target, fim: a[0].closest('p') === a[0].closest('.wrap').lastElementChild }; });
  ok(r.n === 1 && r.h === 'https://www.instagram.com/_hadamo/' && r.alvo === '_blank' && r.fim, 'uma linha no fim do perfil', JSON.stringify(r));
  await p.fecha();
});
/* No Safari, qualquer mudança dentro do caminho repinta uma camada de uns 11 mil px e segura a rolagem */
t('rolar não muda nada dentro do caminho', async (b, ok) => {
  for (const [w, h] of [[390, 844], [1280, 800]]) {
    const p = await B.abre(b, { w, h, toque: w < 900, calmo: false, db: { ...B.BASE, xp: 3000 } });
    const r = await p.evaluate(async () => {
      STEPS.slice(0, 20).forEach(s => (s.q ? (DB.quiz[s.m.id] = { best: 0, on: today() }) : (DB.done[s.id] = today())));
      save(); go('perfil'); go('trilha');
      const q = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const nome = e => e.className.baseVal ?? e.className;
      await new Promise(r => setTimeout(r, 900));
      const M = [], tri = $('.trilho'), uni = $('.uni');
      const o = new MutationObserver(l => l.forEach(x => M.push(x.type + ' ' + nome(x.target) + ' ' + x.attributeName)));
      o.observe(tri, { subtree: true, childList: true, attributes: true });
      const o2 = new MutationObserver(l => l.forEach(x => M.push('cabeçalho ' + x.type)));
      o2.observe(uni, { subtree: true, childList: true, characterData: true });
      const vazio = [], anima = new Set();
      for (let y = 0; y < main.scrollHeight - main.clientHeight; y += 90) {
        main.scrollTop = y;
        await q();
        const v = $$('.face').filter(f => getComputedStyle(f).visibility === 'visible');
        if (v.length !== 1 || +getComputedStyle(v[0]).opacity < 1 || !$('b', v[0]).textContent) vazio.push(y);
        document.getAnimations().forEach(a => a instanceof CSSTransition && tri.contains(a.effect.target) && anima.add(nome(a.effect.target)));
      }
      return { M: [...new Set(M)].slice(0, 6), vazio, anima: [...anima] };
    });
    ok(!r.M.length, w + ': nenhuma peça do caminho muda', r.M.join(' | '));
    ok(!r.anima.length, w + ': nenhuma transição roda no caminho', r.anima.join());
    ok(!r.vazio.length, w + ': o cabeçalho nunca fica vazio', r.vazio.join());
    await p.fecha();
  }
});
module.exports = T;
