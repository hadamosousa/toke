/* Gestos reais, persistência, recursos e uso sem internet */
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path');
const R = __dirname + '/../dist/toke-pwa';
const MT = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
};
const srv = http.createServer((q, r) => {
  let f = path.join(R, q.url.split(/[?#]/)[0]);
  if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => {
    r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'text/plain' });
    r.end(d);
  });
});
const ok = (n, v, x = '') => console.log(v ? 'ok   ' : 'FALHA', n, v ? '' : x);
(async () => {
  await new Promise(r => srv.listen(0, r));
  const U = 'http://localhost:' + srv.address().port + '/',
    b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] }),
    p = await c.newPage();
  p.on('pageerror', e => ok('sem erro de página', false, e.message));
  p.on('requestfailed', r => console.log('rede', r.url()));
  await p.goto(U);
  const drag = async (x, y, dx, dy, n = 12, hold = 0) => {
    await p.mouse.move(x, y);
    await p.mouse.down();
    for (let i = 1; i <= n; i++) await p.mouse.move(x + (dx * i) / n, y + (dy * i) / n);
    if (hold) await p.waitForTimeout(hold);
    await p.mouse.up();
    await p.waitForTimeout(650);
  };
  const dot = () => p.evaluate(() => [...document.querySelectorAll('.dots i')].findIndex(x => x.className === 'on'));
  await p.waitForTimeout(500);
  await drag(300, 600, -220, 0);
  ok('tutorial avança com deslize', (await dot()) === 1);
  await drag(100, 600, 220, 0);
  ok('tutorial volta com deslize', (await dot()) === 0);
  await p.click('.onb header .btn');
  await p.waitForTimeout(600);
  await p.click('.onb footer .btn.go');
  ok('exige nome', /Escreva/.test(await p.textContent('.onb')));
  await p.fill('.onb input[type=text]', '<b>Zé</b>');
  await p.click('.avs button:nth-child(4)');
  await p.click('.onb footer .btn.go');
  await p.waitForTimeout(500);
  ok('nome escapado', (await p.textContent('.me b')) === '<b>Zé</b>');
  await p.reload();
  await p.waitForTimeout(400);
  ok('não repete tutorial', (await p.locator('.onb').count()) === 0);
  const G = async (id, k) => {
    await p.evaluate(
      ([i, k]) => {
        DB.cards[i] = [...Array(k).keys()];
        delete DB.meio[i];
        save();
        location.hash = 'trilha';
      },
      [id, k]
    );
    await p.waitForTimeout(80);
    await p.evaluate(i => (location.hash = i), id);
    await p.waitForTimeout(500);
    for (let g = 0; g < 2 && (await p.locator('.card.ler').count()); g++) {
      await p.click('.lesson .main');
      await p.waitForTimeout(600);
    }
  };
  await G('m1-oque', 2);
  let a = p.locator('.pool .chip, .stage>.chips .chip').first();
  const z = await a.getAttribute('data-z');
  await p.evaluate(() => {
    const b = document.querySelector('.lbody');
    b.scrollTop += document.querySelector('.stage>.chips').getBoundingClientRect().top - b.getBoundingClientRect().top - 20;
  });
  await p.waitForTimeout(150);
  let A = await a.boundingBox(),
    Z = await p.locator(`.zone[data-z="${z}"]`).boundingBox();
  await drag(A.x + 20, A.y + 15, Z.x + 60 - A.x - 20, Z.y + 40 - A.y - 15);
  ok('arrastar peça até o destino', (await p.locator(`.zone[data-z="${z}"] .chip`).count()) === 1);
  await G('m5-code', 1);
  const ord = () => p.evaluate(() => [...document.querySelectorAll('.ord li')].map(x => x.dataset.i).join());
  const o0 = await ord();
  A = await p.locator('.ord li').first().boundingBox();
  await drag(A.x + 80, A.y + 20, 0, 150);
  const o1 = await ord();
  ok('reordenar arrastando', o0 !== o1 && o1.split(',').indexOf(o0[0]) >= 1, o0 + ' ' + o1);
  ok(
    'peça assenta sem deslocamento',
    await p.evaluate(() => [...document.querySelectorAll('.ord li')].every(x => !x.style.transform))
  );
  await G('m4-privado', 0);
  A = await p.locator('.deck .c').last().boundingBox();
  await drag(A.x + 150, A.y + 120, -160, 5);
  ok('carta deslizada', /2 de 7/.test(await p.textContent('.stage')));
  await drag(A.x + 150, A.y + 120, 30, 2, 6, 200);
  ok('soltar no meio volta', /2 de 7/.test(await p.textContent('.stage')));
  await G('m1-esforco', 2);
  const X = () => p.evaluate(() => document.querySelector('.wipe').style.getPropertyValue('--x'));
  A = await p.locator('.wipe .h').boundingBox();
  await drag(A.x + 22, A.y + 50, -150, 0, 8, 120);
  ok('cortina arrasta', parseFloat(await X()) < 40, await X());
  await p.goBack();
  await p.waitForFunction(() => !document.querySelector('.lesson'), null, { timeout: 3000 }).catch(() => {});
  ok('voltar do navegador fecha a lição', (await p.locator('.lesson').count()) === 0);
  await p.evaluate(() => go('m1-oque'));
  await p.waitForTimeout(300);
  await p.reload();
  await p.waitForTimeout(400);
  ok('recarregar retoma a lição', (await p.locator('.lesson').count()) === 1);
  await p.click('.lesson header .ico');
  await p.waitForTimeout(200);
  await p.click('[data-t=recursos]');
  await p.waitForTimeout(150);
  const n = () => p.locator('.res').count();
  ok('todos os recursos aparecem', (await n()) === (await p.evaluate(() => RES.length)));
  await p.fill('.find input', 'video');
  ok('busca sem acento', (await n()) === 2, await n());
  await p.fill('.find input', '');
  await p.click('.find .f');
  await p.waitForTimeout(500);
  await p.locator('.fp .chip', { hasText: 'Plugins' }).click();
  await p.locator('.fp .chip', { hasText: 'Revisão' }).click();
  ok('contador de filtros', (await p.textContent('.find u')) === '2');
  ok('filtro combina', (await n()) === 2, await n());
  await p.click('.find .f');
  await p.waitForTimeout(500);
  ok('chips ativos fechados', (await p.locator('.act .chip').count()) === 2);
  await p.locator('.act .chip').first().click();
  await p.locator('.act .chip').first().click();
  ok('remove com 1 clique', (await n()) === (await p.evaluate(() => RES.length)));
  await p.locator('.res .btn').first().click();
  await p.waitForTimeout(500);
  const cl = await p.evaluate(() => navigator.clipboard.readText());
  ok('copiou tudo', cl === (await p.evaluate(() => RES[0].c)) && cl.length > 800);
  ok('popup abre', /só colar na sua IA e enviar — todo o resto acontece sozinho/.test(await p.textContent('.sheet')));
  A = await p.locator('.sheet .grab').boundingBox();
  await drag(A.x + 190, A.y + 10, 0, 420);
  ok('popup fecha arrastando', (await p.locator('.sheet').count()) === 0);
  await p.click('[data-t=perfil]');
  await p.locator('.btn', { hasText: 'Editar' }).click();
  await p.waitForTimeout(400);
  await p.fill('.sheet input', 'Lia');
  await p.click('.sheet .avs button:nth-child(10)');
  await p.locator('.sheet .btn.go').click();
  await p.waitForTimeout(500);
  ok('edita perfil', (await p.textContent('.hero h1')) === 'Lia');
  const code = await p.evaluate(() => {
    DB.xp = 777;
    save();
    return enc();
  });
  await p.locator('.btn', { hasText: 'Apagar meu' }).click();
  await p.waitForTimeout(400);
  await p.locator('.sheet .btn', { hasText: 'Apagar tudo' }).click();
  await p.waitForTimeout(700);
  ok('apagar volta às boas-vindas', (await p.locator('.onb').count()) === 1 && (await p.evaluate(() => DB.xp === 0)));
  await p.click('.onb header .btn');
  await p.waitForTimeout(600);
  await p.fill('.onb input[type=text]', 'X');
  await p.click('.onb footer .btn.go');
  await p.waitForTimeout(500);
  await p.click('[data-t=perfil]');
  await p.locator('.btn', { hasText: 'Levar para' }).click();
  await p.waitForTimeout(400);
  await p.fill('.sheet textarea', 'lixo');
  await p.locator('.sheet .btn.go').click();
  ok('código inválido avisa', /não está completo/.test(await p.textContent('.sheet')));
  await p.fill('.sheet textarea', code);
  await p.locator('.sheet .btn.go').click();
  await p.waitForTimeout(500);
  ok('restaura progresso', await p.evaluate(() => DB.xp === 777 && DB.name === 'Lia'));
  await p.locator('.btn', { hasText: 'Rever o tutorial' }).click();
  await p.waitForTimeout(500);
  ok('rever tutorial tem 5 telas', (await p.locator('.dots i').count()) === 5);
  await p.click('.onb header .btn');
  await p.waitForTimeout(200);
  ok('fecha tutorial', (await p.locator('.onb').count()) === 0);
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForTimeout(700);
  srv.closeAllConnections();
  srv.close();
  await c.setOffline(true);
  const p2 = await c.newPage();
  await p2.goto(U).catch(e => ok('abre offline', false, e.message));
  await p2.waitForTimeout(500);
  ok('abre sem internet com progresso', /Lia/.test(await p2.textContent('body main')));
  const cdp = await c.newCDPSession(p);
  const er = await cdp.send('Page.getInstallabilityErrors');
  ok('instalável no Chrome', !er.installabilityErrors.length, JSON.stringify(er));
  await b.close();
})().catch(e => {
  console.log('PAROU', e.message);
  process.exit(1);
});
