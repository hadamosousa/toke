/* Etapa 5: manifesto, ícones, áreas seguras, convite de instalação e service worker */
const B = require('./base'),
  fs = require('fs');
const PWA = B.RAIZ + '/dist/toke-pwa/';
const T = [];
const t = (n, f) => T.push(['aplicativo: ' + n, (b, fi) => f(b, (v, d, x) => fi.certo(d, v, x))]);
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  AND = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
/* o Chromium de teste não emite o convite sozinho: o evento é o mesmo, disparado à mão */
const pede = (p, r = 'accepted') =>
  p.evaluate(r => {
    const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = () => (window.__pediu = (window.__pediu || 0) + 1);
    e.userChoice = Promise.resolve({ outcome: r });
    dispatchEvent(e);
    return e.defaultPrevented;
  }, r);
/* desliga o convite verdadeiro, se vier, e apressa a espera */
const antes = async c =>
  c.addInitScript(() => {
    addEventListener('beforeinstallprompt', e => e.isTrusted && e.stopImmediatePropagation(), true);
    const s = window.setInterval;
    window.setInterval = (f, ms, ...a) => s(f, ms === 2500 ? 120 : ms, ...a);
  });
const emApp = async c =>
  c.addInitScript(() => {
    const m = window.matchMedia.bind(window);
    window.matchMedia = q => (/display-mode:\s*standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : m(q));
  });
const site = (b, sv, ua, o = {}) => B.abre(b, { w: 390, h: 844, toque: true, calmo: true, url: sv.url, db: { ...B.BASE }, ...o, extra: { userAgent: ua, serviceWorkers: 'block', ...(o.extra || {}) }, antes: async c => (await antes(c), o.app && (await emApp(c))) });

t('manifesto, metas e ícones', async (b, ok) => {
  const M = JSON.parse(fs.readFileSync(PWA + 'manifest.webmanifest', 'utf8')),
    H = fs.readFileSync(PWA + 'index.html', 'utf8').split('<style')[0];
  ok(M.name === 'Toke: aprenda IA do zero' && M.short_name === 'Toke' && M.display === 'standalone' && !M.display_override && M.orientation === 'portrait' && M.start_url === './' && M.scope === './', 'manifesto');
  for (const x of ['name="theme-color" content="' + M.theme_color, 'name="apple-mobile-web-app-capable" content="yes"', 'name="mobile-web-app-capable" content="yes"', 'name="apple-mobile-web-app-title" content="Toke"', 'content="black-translucent"', 'viewport-fit=cover', 'rel="apple-touch-icon"', 'favicon.ico', 'rel="manifest"']) ok(H.includes(x), 'cabeçalho: ' + x);
  ok(M.theme_color === M.background_color, 'uma cor só');
  const p = await b.newPage();
  for (const [f, n, cheio] of [['icons/icon-192x192.png', 192], ['icons/icon-512x512.png', 512], ['icons/icon-maskable-512x512.png', 512, 1], ['apple-touch-icon.png', 180, 1]]) {
    const r = await p.evaluate(async u => {
      const i = new Image(); i.src = u; await i.decode();
      const c = document.createElement('canvas'), W = (c.width = c.height = i.naturalWidth), g = c.getContext('2d'); g.drawImage(i, 0, 0);
      const d = g.getImageData(0, 0, W, W).data; let vaza = 0, longe = 0;
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4; if (d[k + 3] < 255) vaza++; if (d[k + 1] > 130 && d[k + 3] > 200) longe = Math.max(longe, Math.hypot(x - W / 2, y - W / 2) / W); }
      return { W, vaza, longe };
    }, 'data:image/png;base64,' + fs.readFileSync(PWA + f).toString('base64'));
    ok(r.W === n && (!cheio || !r.vaza), f + ': tamanho e fundo', JSON.stringify(r));
    if (/maskable/.test(f)) ok(r.longe <= 0.4, 'Toke dentro da área segura de 80%', r.longe);
  }
  const ic = fs.readFileSync(PWA + 'favicon.ico');
  ok(ic.readUInt16LE(2) === 1 && ic.readUInt16LE(4) === 3, 'favicon.ico válido');
  await p.close();
});
t('topo sem faixa e áreas seguras', async (b, ok) => {
  const sv = await B.servidor();
  for (const [w, h, alto, baixo] of [[393, 852, 59, 34], [360, 740, 32, 24]]) {
    const p = await site(b, sv, IOS, { w, h, app: true });
    const c = await p.context().newCDPSession(p);
    await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: alto, bottom: baixo } });
    await p.dorme(200);
    const cor = async () => {
      const f = await p.screenshot({ clip: { x: 0, y: 0, width: w, height: 1 } });
      return p.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = 1; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, i.width, 1).data; let m = 0; for (let k = 0; k < d.length; k += 4) m = Math.max(m, Math.abs(d[k]), Math.abs(d[k + 1] - 32), Math.abs(d[k + 2] - 91)); return m; }, 'data:image/png;base64,' + f.toString('base64'));
    };
    const v = await p.evaluate(() => getComputedStyle($('main')).paddingTop);
    ok(parseFloat(v) >= alto, w + ': a área segura chega à página', v);
    for (const [nome, vai, sel] of [
      ['trilha', () => go('trilha'), '.top .me'],
      ['trilha no meio', () => ($('main').scrollTop = 4000), '.uni'],
      ['trilha no fim', () => ($('main').scrollTop = 99999), '.uni'],
      ['recursos', () => go('recursos'), 'main h1, main h2'],
      ['fontes', () => go('fontes'), 'main h1, main h2'],
      ['perfil', () => go('perfil'), '.hero'],
      ['lição', () => go('m1-oque'), '.lesson header .ico']
    ]) {
      await p.evaluate(vai);
      await p.dorme(500);
      const y = await p.evaluate(s => $(s).getBoundingClientRect().top, sel);
      ok(y >= alto - 1, `${w} ${nome}: conteúdo abaixo da barra de status`, y);
      const m = await cor();
      ok(m <= 6, `${w} ${nome}: alto da tela na cor do tema`, m);
    }
    ok(await p.evaluate(b => { const r = $('.lesson .main').getBoundingClientRect(); return r.bottom <= innerHeight - b; }, baixo), w + ': botão da lição acima da barra de gestos');
    await p.evaluate(() => history.back());
    await p.evaluate(() => go('trilha'));
    await p.dorme(500);
    ok(await p.evaluate(b => $('nav.tabs').getBoundingClientRect().bottom <= innerHeight - b && document.documentElement.scrollHeight <= innerHeight, baixo), w + ': abas acima da barra de gestos');
    ok(await p.evaluate(() => [document.documentElement, document.body].every(e => getComputedStyle(e).backgroundColor === 'rgb(0, 32, 91)')), 'fundo da página na cor do tema');
    await p.fecha();
  }
  sv.fecha();
});
t('convite no Android: instala, adia e some', async (b, ok) => {
  const sv = await B.servidor();
  let p = await site(b, sv, AND);
  await p.dorme(500);
  ok(!(await p.locator('.pl-conv').count()), 'sem o evento, sem convite');
  ok(await pede(p), 'o aviso padrão do navegador fica desligado');
  await p.locator('.pl-conv').waitFor();
  await p.dorme(500);
  ok(await p.evaluate(() => { const r = $('.pl-conv').getBoundingClientRect(), n = $('nav.tabs').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= n.top && !document.activeElement.closest('.pl-conv'); }), 'cabe acima das abas e não rouba o foco');
  await p.locator('.pl-conv .btn.go').click();
  await p.dorme(200);
  ok((await p.evaluate(() => window.__pediu)) === 1 && !(await p.locator('.pl-conv').count()), 'Instalar app chama o navegador e fecha o cartão');
  await p.evaluate(() => { go('perfil'); });
  ok(await p.locator('.pl-bot').isVisible(), 'antes de instalar, botão no perfil');
  await p.evaluate(() => dispatchEvent(new Event('appinstalled')));
  ok(!(await p.locator('.pl-bot').isVisible()), 'depois de instalado, o botão some');
  await p.reload();
  await p.dorme(700);
  ok(!(await p.locator('.pl-conv').count()), 'instalado: não volta');
  await p.fecha();

  p = await site(b, sv, AND);
  await pede(p);
  await p.locator('.pl-conv').waitFor();
  await p.locator('.pl-conv').getByText('Agora não').click();
  ok(!(await p.locator('.pl-conv').count()), 'Agora não fecha');
  await p.reload();
  await pede(p);
  await p.dorme(700);
  ok(!(await p.locator('.pl-conv').count()), 'Agora não vale depois de recarregar');
  await p.evaluate(() => go('perfil'));
  await p.locator('.pl-bot').click();
  await p.dorme(150);
  ok((await p.evaluate(() => window.__pediu)) === 1, 'o perfil ainda instala');
  await p.evaluate(() => { localStorage.setItem(KEY + ':convite', '1,' + (Date.now() - 31 * 864e5)); });
  await p.evaluate(() => go('trilha'));
  await p.reload();
  await pede(p);
  ok(await p.locator('.pl-conv').waitFor().then(() => true, () => false), 'volta uma vez, 30 dias depois');
  await p.keyboard.press('Escape');
  await p.evaluate(() => { const [n] = localStorage.getItem(KEY + ':convite').split(','); localStorage.setItem(KEY + ':convite', n + ',1'); });
  await p.reload();
  await pede(p);
  await p.dorme(700);
  ok(!(await p.locator('.pl-conv').count()), 'na segunda recusa, não volta mais');
  await p.fecha();
  sv.fecha();
});
t('convite no iPhone: guia do Safari', async (b, ok) => {
  const sv = await B.servidor();
  for (const [w, h] of [[390, 664], [320, 568]]) {
    const p = await site(b, sv, IOS, { w, h, db: { ...B.BASE, done: { 'm1-oque': '2026-12-20' } } });
    await p.locator('.pl-conv').waitFor();
    await p.dorme(300);
    const x = await p.locator('.pl-conv').innerText();
    ok(/Compartilhar/.test(x) && /Adicionar à Tela de Início/.test(x) && !/Instalar app/.test(x), 'mostra os passos, sem botão que não funciona', x);
    ok(await p.evaluate(() => { const r = $('.pl-conv').getBoundingClientRect(); return r.top >= 0 && r.left >= 0 && r.right <= innerWidth && $('.pl-conv').scrollWidth <= $('.pl-conv').clientWidth; }), w + ': cabe na tela');
    await p.locator('.pl-conv').getByText('Agora não').click();
    await p.evaluate(() => go('perfil'));
    await p.locator('.pl-bot').click();
    await p.dorme(500);
    ok(/Adicionar à Tela de Início/.test(await p.locator('.sheet').innerText()), 'o perfil reabre o guia');
    await p.fecha();
  }
  const g = await site(b, sv, IOS.replace(/Version.*$/, 'Mobile/15E148 Instagram 300.0'));
  await g.dorme(600);
  ok(!(await g.locator('.pl-conv').count()), 'dentro do Instagram não há convite');
  await g.fecha();
  sv.fecha();
});
t('dentro do aplicativo não há convite nem botão', async (b, ok) => {
  const sv = await B.servidor();
  for (const ua of [IOS, AND]) {
    const p = await site(b, sv, ua, { app: true });
    await pede(p);
    await p.dorme(600);
    ok(!(await p.locator('.pl-conv').count()), 'sem convite');
    await p.evaluate(() => go('perfil'));
    await p.dorme(200);
    const x = await p.locator('main').innerText();
    ok(!(await p.locator('.pl-bot').count()) && !/Instalar app|Instalar no aparelho/.test(x) && /instalado aqui/.test(x), 'perfil sem instalação');
    await p.fecha();
  }
  sv.fecha();
});
t('convite espera as boas-vindas e as lições', async (b, ok) => {
  const sv = await B.servidor();
  let p = await site(b, sv, IOS, { db: null });
  await p.dorme(600);
  ok((await p.locator('.onb').count()) && !(await p.locator('.pl-conv').count()), 'nada sobre as boas-vindas');
  await p.fecha();
  p = await site(b, sv, IOS, { hash: 'm1-oque' });
  await p.dorme(600);
  ok(!(await p.locator('.pl-conv').count()), 'nada sobre a lição');
  await p.fecha();
  sv.fecha();
});
t('service worker guarda tudo e abre sem rede', async (b, ok) => {
  const sv = await B.servidor(),
    p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: true, url: sv.url, db: { ...B.BASE, xp: 77 } });
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.dorme(300);
  const g = await p.evaluate(async () => { const k = await caches.keys(); return (await (await caches.open(k[0])).keys()).map(r => new URL(r.url).pathname); });
  ok(['/', '/manifest.webmanifest', '/favicon.ico', '/apple-touch-icon.png', '/icons/icon-192x192.png', '/icons/icon-512x512.png', '/icons/icon-maskable-512x512.png', '/icons/favicon.svg'].every(x => g.includes(x)), 'página e ícones no cache', g.join());
  await p.context().setOffline(true);
  await p.reload();
  ok(await p.evaluate(() => DB.xp === 77 && $$('.node').length === 35 && document.fonts.check('700 16px Montserrat')), 'sem rede: progresso, trilha e fonte');
  await p.fecha();
  sv.fecha();
});
module.exports = T;
