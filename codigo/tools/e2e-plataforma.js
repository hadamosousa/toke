/* Instalação, arquivos para baixar, código QR, cópia do progresso e troca de versão.
   node tools/e2e-plataforma.js [pasta de imagens]   (depois de python3 tools/build.py) */
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  { execFileSync } = require('child_process');
const D = path.resolve(__dirname, '../dist'),
  PWA = D + '/toke-pwa',
  UM = D + '/toke.html',
  FOTOS = process.argv[2],
  TMP = fs.mkdtempSync(os.tmpdir() + '/pdia-');
let falhas = 0;
const ok = (n, v, x = '') => {
  if (!v) falhas++;
  console.log(v ? 'ok   ' : 'FALHA', n, v ? '' : x);
};
const MT = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
};
/* Servidor em subcaminho, com pasta trocável e cache de 10 min como o do GitHub Pages */
const servidor = async pasta => {
  const o = { pasta, vivo: true };
  const s = http.createServer((q, r) => {
    const u = q.url.split(/[?#]/)[0];
    if (!o.vivo) return q.destroy();
    if (!u.startsWith('/curso/')) return r.writeHead(404).end();
    let f = path.join(o.pasta, u.slice(7) || 'index.html');
    fs.readFile(f, (e, d) => {
      r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'text/plain', 'cache-control': 'max-age=600' });
      r.end(d);
    });
  });
  await new Promise(r => s.listen(0, r));
  o.url = `http://localhost:${s.address().port}/curso/`;
  o.fecha = () => {
    s.closeAllConnections();
    s.close();
  };
  return o;
};
const UA = {
  iphone:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
  instagram:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 380.0',
  android: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
  safari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  windows:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0',
  firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:145.0) Gecko/20100101 Firefox/145.0'
};
/* Imitação das capacidades do artefato, com as assinaturas publicadas */
const claudeFalso = c => {
  const L = (window.__log = []);
  const loja = {
    get: () => JSON.parse(sessionStorage.getItem('__db') || 'null'),
    set: v => sessionStorage.setItem('__db', JSON.stringify(v))
  };
  if (c.remoto && !sessionStorage.getItem('__ja')) {
    loja.set(c.remoto);
    sessionStorage.setItem('__ja', '1');
  }
  const ouvintes = [];
  const foto = () => {
    const d = loja.get();
    return Object.freeze({
      id: 'progresso',
      exists: !!d,
      data: () => (d ? Object.freeze(d) : undefined),
      metadata: { fromCache: false, hasPendingWrites: false }
    });
  };
  const doc = {
    async get() {
      return foto();
    },
    async set(d) {
      L.push(['set', d.name, Object.keys(d.done).length]);
      loja.set(d);
      setTimeout(() => ouvintes.forEach(f => f(foto())), 20);
    },
    async delete() {
      L.push(['delete']);
      if (c.dbCai && !window.__volta) throw { code: 'unavailable' };
      loja.set(null);
      setTimeout(() => ouvintes.forEach(f => f(foto())), 20);
    },
    onSnapshot(f) {
      ouvintes.push(f);
      setTimeout(() => f(foto()), c.demora || 30);
      return () => {};
    }
  };
  const I = {
    state: async () => c.inst || 'unavailable',
    request: async () => (L.push(['request', navigator.userActivation.isActive]), c.resposta || 'installed'),
    open: async () => 'opened'
  };
  const NS = {
    desktop: c.app
      ? {
          install: I,
          app: { dock: { setIcon: async u => (L.push(['icone', u.length, u.slice(0, 22)]), { written: true }) } },
          os: { platform: async () => 'darwin' }
        }
      : c.inst
        ? { install: I }
        : null,
    downloads: c.baixar
      ? {
          async save({ filename, data }) {
            if (c.recusa) throw { code: c.recusa, message: '' };
            const b = new Uint8Array(await new Blob([data]).arrayBuffer());
            let s = '';
            for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
            window.__salvo = { filename, b64: btoa(s) };
            return { status: 'saved' };
          }
        }
      : null,
    user: c.db ? { id: async () => 'u_1' } : null,
    db: c.db
      ? {
          doc(p) {
            if (p.split('/').length % 2) throw new TypeError('caminho ímpar');
            L.push(['doc', p]);
            return doc;
          }
        }
      : null
  };
  window.claude = Object.freeze({ use: async n => NS[n] || null });
};
const REG = {
  name: 'Lia',
  av: 3,
  seen: true,
  sound: false,
  done: {},
  cards: {},
  quiz: {},
  xp: 0,
  days: [],
  copied: [],
  idea: '',
  missions: 0
};
(async () => {
  const b = await chromium.launch();
  const abre = async ({ url, ua, largo = true, claude, reg = REG, antes, offline }) => {
    const c = await b.newContext({
      viewport: largo ? { width: 1280, height: 860 } : { width: 390, height: 844 },
      deviceScaleFactor: largo ? 1 : 2,
      userAgent: ua,
      hasTouch: !largo,
      isMobile: !largo,
      reducedMotion: 'reduce',
      acceptDownloads: true
    });
    if (offline) await c.setOffline(true);
    if (reg)
      await c.addInitScript(
        r => localStorage.getItem('toke:v1') || localStorage.setItem('toke:v1', r),
        JSON.stringify(reg)
      );
    if (claude) await c.addInitScript(claudeFalso, claude);
    if (antes) await c.addInitScript(antes);
    const p = await c.newPage();
    p.erros = [];
    p.on('pageerror', e => p.erros.push(e.message));
    p.on('console', m => m.type() === 'error' && p.erros.push(m.text()));
    await p.goto(url);
    await p.waitForTimeout(350);
    return p;
  };
  const instalar = async (p, nome) => {
    await p.evaluate(() => go('perfil'));
    await p.waitForTimeout(150);
    if (nome && FOTOS) {
      await p.evaluate(() => document.querySelector('#instalar').scrollIntoView());
      await p.waitForTimeout(150);
      await p.screenshot({ path: `${FOTOS}/${nome}.png` });
    }
    return p.evaluate(() => document.querySelector('.pl').innerText);
  };
  const cab = p => p.textContent('.pl-main h3');
  const S = await servidor(PWA);
  const um = fs.readFileSync(UM, 'utf8'),
    pwa = fs.readFileSync(PWA + '/index.html', 'utf8'),
    F = 'file://' + UM;

  /* 1. Arquivo único */
  let p = await abre({ url: F, ua: UA.windows, offline: true });
  ok('arquivo abre do disco sem internet e sem erro', !p.erros.length, p.erros.join());
  ok('refaz o arquivo único byte a byte', (await p.evaluate(() => fonte('arquivo'))) === um);
  ok('refaz a página da PWA byte a byte', (await p.evaluate(() => fonte('pwa'))) === pwa);
  let t = await instalar(p, 'arquivo-windows');
  ok('arquivo no Windows: contexto e atalho', /Este arquivo é o curso/.test(await cab(p)) && /Área de trabalho/.test(t));
  await p.locator('.pl summary', { hasText: 'iPhone, iPad e Android' }).click();
  if (FOTOS) await p.screenshot({ path: FOTOS + '/arquivo-publicar.png' });
  let [dl] = await Promise.all([p.waitForEvent('download'), p.locator('.pl .btn', { hasText: 'Baixar o pacote' }).click()]);
  await dl.saveAs(TMP + '/p.zip');
  await p.context().close();

  /* 2. O pacote montado no navegador é uma PWA completa */
  execFileSync('python3', [
    '-I',
    '-c',
    'import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;z.extractall(sys.argv[2])',
    TMP + '/p.zip',
    TMP + '/p'
  ]);
  ok(
    'pacote traz a mesma página e o mesmo sw.js',
    ['index.html', 'sw.js', '_headers', '.nojekyll', 'LEIA-ME.txt'].every(
      f => fs.readFileSync(TMP + '/p/' + f, 'utf8') === fs.readFileSync(PWA + '/' + f, 'utf8')
    )
  );
  for (const [nome, pasta] of [
    ['pacote do navegador', TMP + '/p'],
    ['pasta PWA', PWA]
  ]) {
    const s = await servidor(pasta);
    p = await abre({ url: s.url, largo: false, ua: UA.android });
    await p.evaluate(() => navigator.serviceWorker.ready);
    const cdp = await p.context().newCDPSession(p),
      er = (await cdp.send('Page.getInstallabilityErrors')).installabilityErrors,
      mf = await cdp.send('Page.getAppManifest'),
      id = mf.manifest ? mf.manifest.id : '/por-dentro-da-ia';
    ok(nome + ': instalável', !er.length, JSON.stringify(er));
    ok(nome + ': manifesto sem aviso', !mf.errors.length && id.endsWith('/por-dentro-da-ia'), JSON.stringify([mf.errors, id]));
    const M = JSON.parse(mf.data),
      falta = [];
    for (const i of [...M.icons, ...(M.screenshots || []), ...M.shortcuts.flatMap(x => x.icons || [])]) {
      const f = pasta + '/' + i.src;
      if (!fs.existsSync(f)) falta.push(i.src);
      else if (/png$/.test(f)) {
        const d = fs.readFileSync(f);
        if (`${d.readUInt32BE(16)}x${d.readUInt32BE(20)}` !== i.sizes) falta.push(i.src + ' tamanho');
      }
    }
    ok(nome + ': ícones e imagens conferem', !falta.length, falta.join());
    s.fecha();
    await p.context().setOffline(true);
    const p2 = await p.context().newPage();
    await p2.goto(s.url).catch(e => ok('abre offline', false, e.message));
    ok(nome + ': abre sem internet', (await p2.locator('nav.tabs').count()) === 1);
    await p2.goto(s.url + 'index.html?x=1#recursos').catch(() => {});
    ok(nome + ': index.html sem internet', (await p2.locator('.res').count()) > 5);
    await p.context().close();
  }

  /* 3. A tela certa em cada aparelho */
  const semConvite = () => addEventListener('beforeinstallprompt', e => e.stopImmediatePropagation(), true);
  for (const [nome, o, titulo, texto] of [
    [
      'site-iphone',
      { url: S.url, ua: UA.iphone, largo: false, reg: { ...REG, done: { 'm1-oque': '2026-01-01' } } },
      'Instale neste aparelho',
      /Adicionar à Tela de Início[\s\S]*Copiar meu progresso/
    ],
    ['site-instagram', { url: S.url, ua: UA.instagram, largo: false }, 'Abra no Safari para instalar', /Copiar o endereço/],
    ['site-android', { url: S.url, ua: UA.android, largo: false }, 'Instale neste aparelho', /Adicionar à tela inicial/],
    ['site-mac-safari', { url: S.url, ua: UA.safari }, 'Instale neste computador', /Adicionar ao Dock/],
    ['site-mac-chrome', { url: S.url, ua: UA.mac }, 'Instale neste computador', /fim da barra de endereço/],
    ['site-windows', { url: S.url, ua: UA.windows }, 'Instale neste computador', /no Edge, em Aplicativos/],
    ['site-firefox', { url: S.url, ua: UA.firefox }, 'O Firefox não instala o curso', /Copiar o endereço/],
    [
      'claude-iphone',
      { url: F, ua: UA.iphone, largo: false, claude: { baixar: 1, db: 1 } },
      'Para usar no celular, o curso precisa de um site só dele',
      /Em um computador, abra este curso/
    ],
    [
      'claude-android',
      { url: F, ua: UA.android, largo: false, claude: {} },
      'No celular, use o endereço do curso',
      /Peça esse endereço/
    ],
    [
      'claude-navegador',
      { url: F, ua: UA.windows, claude: { baixar: 1 } },
      'Instale pelo Claude do computador',
      /Install as app/
    ],
    [
      'claude-mac',
      { url: F, ua: UA.mac, claude: { baixar: 1, inst: 'available' } },
      'Instale neste computador',
      /Instalar como aplicativo/
    ],
    [
      'claude-mac-tem',
      { url: F, ua: UA.mac, claude: { inst: 'installed' } },
      'O curso já está instalado neste computador',
      /Abrir o aplicativo/
    ],
    [
      'claude-app',
      { url: F, ua: UA.mac, claude: { baixar: 1, app: 1, inst: 'installed' } },
      'O curso está instalado neste computador',
      /precisa de internet/
    ]
  ]) {
    p = await abre({ ...o, antes: semConvite });
    t = await instalar(p, nome);
    const c = await cab(p);
    ok(nome, c === titulo && texto.test(t) && !p.erros.length, c + ' ' + p.erros.join() + t.slice(0, 300));
    const larg = await p.evaluate(() => document.querySelector('main').scrollWidth - document.querySelector('main').clientWidth);
    if (larg > 0) ok(nome + ' sem rolagem lateral', false, larg);
    if (nome === 'claude-android')
      ok('sem capacidade, sem botão de baixar', !(await p.locator('.pl .btn', { hasText: 'Baixar' }).count()));
    if (nome === 'claude-app')
      ok(
        'ícone do aplicativo do Claude',
        (await p.evaluate(() => __log.find(x => x[0] === 'icone')))?.[2] === 'data:image/png;base64,'
      );
    await p.context().close();
  }

  p = await abre({ url: F, ua: UA.android, largo: false, claude: { baixar: 1 } });
  t = await instalar(p, 'claude-android-dono');
  ok(
    'dono no celular: passos, sem botão de pacote',
    /netlify/.test(t) && !(await p.locator('.pl .btn', { hasText: 'pacote' }).count())
  );
  await p.context().close();

  /* 4. Convite do Chrome vira botão */
  p = await abre({ url: S.url, ua: UA.android, largo: false });
  await p.evaluate(() => {
    const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = () => (window.__pediu = 1);
    e.userChoice = Promise.resolve({ outcome: 'accepted' });
    dispatchEvent(e);
  });
  await instalar(p, 'site-android-botao');
  await p.locator('.pl .btn.go', { hasText: 'Instalar app' }).click();
  ok('botão Instalar app chama o navegador', await p.evaluate(() => window.__pediu === 1));
  await p.evaluate(() => dispatchEvent(new Event('appinstalled')));
  ok('depois de instalar, a tela muda', /já foi instalado/.test(await cab(p)));
  await p.context().close();

  /* 5. Dentro do Claude: instalar e baixar */
  const comEu = { ...REG, name: 'Lia </script>', xp: 120, done: { 'm1-oque': '2026-01-01' }, cards: { 'm1-surgiu': [0, 1] } };
  p = await abre({ url: F, ua: UA.mac, claude: { baixar: 1, inst: 'available' }, reg: comEu });
  await instalar(p);
  await p.locator('.pl .btn', { hasText: 'Instalar como aplicativo' }).click();
  await p.waitForTimeout(100);
  ok(
    'pedido de instalação sai do clique',
    (await p.evaluate(() => __log.find(x => x[0] === 'request')))?.[1] === true && /já está instalado/.test(await cab(p))
  );
  await p.locator('.pl summary', { hasText: 'Estudar sem internet' }).click();
  if (FOTOS) await p.screenshot({ path: FOTOS + '/claude-baixar.png' });
  for (const [rotulo, arq] of [
    ['Baixar cópia em branco', 'toke-em-branco.html'],
    ['Baixar o curso', 'toke.html']
  ]) {
    await p.evaluate(() => delete window.__salvo);
    await p.locator('.pl .btn', { hasText: rotulo }).click();
    await p.waitForFunction(() => window.__salvo);
    const s = await p.evaluate(() => __salvo);
    ok('nome do arquivo: ' + arq, s.filename === arq);
    fs.writeFileSync(TMP + '/' + arq, Buffer.from(s.b64, 'base64'));
  }
  ok('cópia em branco é idêntica ao arquivo do build', fs.readFileSync(TMP + '/toke-em-branco.html', 'utf8') === um);
  await p.context().close();
  p = await abre({ url: 'file://' + TMP + '/toke-em-branco.html', offline: true, reg: null });
  ok('cópia em branco abre nas boas-vindas', !p.erros.length && (await p.locator('.onb').count()) === 1, p.erros.join());
  await p.context().close();
  p = await abre({ url: 'file://' + TMP + '/toke.html', offline: true, reg: null });
  ok(
    'arquivo baixado abre sem internet com o progresso',
    !p.erros.length &&
      (await p.locator('.onb').count()) === 0 &&
      (await p.evaluate(() => DB.name === 'Lia </script>' && DB.xp === 120 && DB.cards['m1-surgiu'].length === 2)),
    p.erros.join()
  );
  await p.evaluate(() => go('m1-funciona'));
  await p.waitForTimeout(200);
  ok('lição abre no arquivo baixado', (await p.locator('.lesson').count()) === 1);
  await p.evaluate(() => {
    DB = structuredClone(BLANK);
    save();
    location.hash = '';
  });
  await p.reload();
  await p.waitForTimeout(400);
  ok('progresso apagado no arquivo não volta', (await p.locator('.onb').count()) === 1);
  await p.context().close();
  /* window.claude ausente já é o caso dos testes de disco e de site; aqui ele existe e não entrega nada */
  for (const [nome, antes] of [
    ['devolve null', () => (window.claude = { use: async () => null })],
    ['falha', () => (window.claude = { use: () => Promise.reject(new Error('x')) })],
    ['nunca responde', () => (window.claude = { use: () => new Promise(() => {}) })]
  ]) {
    p = await abre({ url: F, ua: UA.windows, antes });
    await instalar(p);
    ok(
      'claude.use ' + nome,
      !p.erros.length && /Claude do computador/.test(await cab(p)) && !(await p.locator('.pl .btn').count()),
      p.erros.join()
    );
    await p.context().close();
  }
  p = await abre({ url: F, ua: UA.mac, claude: { baixar: 1, recusa: 'declined' } });
  await instalar(p);
  await p.locator('.pl summary', { hasText: 'Estudar sem internet' }).click();
  await p.locator('.pl .btn', { hasText: 'Baixar o curso' }).click();
  await p.waitForTimeout(100);
  ok('recusa do download é dita', /Nada foi salvo/.test(await p.innerText('.pl')));
  await p.context().close();

  /* 7. Troca de versão */
  const v2 = TMP + '/v2',
    v3 = TMP + '/v3',
    V = pwa.match(/const VERSAO=["'](\w+)["']/)[1];
  for (const [d, x] of [
    [v2, '2222222222'],
    [v3, '3333333333']
  ]) {
    fs.cpSync(PWA, d, { recursive: true });
    for (const f of ['index.html', 'sw.js']) fs.writeFileSync(d + '/' + f, fs.readFileSync(d + '/' + f, 'utf8').replaceAll(V, x));
  }
  const vv = q => q.evaluate(() => VERSAO);
  p = await abre({ url: S.url, largo: false, ua: UA.android });
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload();
  S.pasta = v2;
  await p.reload();
  ok('abre pela cópia guardada, sem esperar a rede', (await vv(p)) === V);
  await p.waitForSelector('.pl-nova', { timeout: 8000 }).catch(() => {});
  if (FOTOS) await p.screenshot({ path: FOTOS + '/versao-nova.png' });
  ok('aviso de versão nova', (await p.locator('.pl-nova').count()) === 1);
  await p.evaluate(() => go('m1-oque'));
  await p.waitForTimeout(150);
  ok('aviso some durante a lição', !(await p.locator('.pl-nova').isVisible()));
  await p.click('.lesson header .ico');
  await Promise.all([p.waitForNavigation(), p.locator('.pl-nova .btn').click()]);
  await p.waitForTimeout(400);
  ok('Atualizar troca na hora', (await vv(p)) === '2222222222');
  ok('cache antigo limpo', (await p.evaluate(() => caches.keys())).join() === 'toke-2222222222');
  S.pasta = v3;
  await p.reload();
  await p.waitForSelector('.pl-nova', { timeout: 8000 }).catch(() => {});
  await p.click('.pl-nova .ico');
  await p.goto('about:blank');
  await p.goto(S.url);
  await p.waitForTimeout(900);
  ok('aviso ignorado: a versão nova entra na abertura seguinte', (await vv(p)) === '3333333333');
  ok('progresso atravessa as versões', (await p.evaluate(() => DB.name)) === 'Lia');
  /* Hospedagem no meio da publicação: sw.js novo com página velha não pode virar versão */
  const meio = TMP + '/meio';
  fs.cpSync(v3, meio, { recursive: true });
  fs.writeFileSync(meio + '/sw.js', fs.readFileSync(v3 + '/sw.js', 'utf8').replaceAll('3333333333', '4444444444'));
  S.pasta = meio;
  await p.reload();
  await p.waitForTimeout(900);
  ok('publicação pela metade não quebra', (await p.locator('.pl-nova').count()) === 0 && (await vv(p)) === '3333333333');
  await p.context().close();
  /* Quem usa a primeira versão publicada, cujo sw.js buscava a rede antes, também chega à atual */
  const v1 = TMP + '/v1';
  fs.cpSync(PWA, v1, { recursive: true });
  fs.writeFileSync(
    v1 + '/sw.js',
    "const C='toke-antiga';self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html'])).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>e.request.mode==='navigate'&&e.respondWith(fetch(e.request).catch(()=>caches.match('index.html'))))"
  );
  fs.writeFileSync(v1 + '/index.html', "<title>v1</title><script>navigator.serviceWorker.register('sw.js')</script>");
  S.pasta = v1;
  p = await abre({ url: S.url });
  await p.evaluate(() => navigator.serviceWorker.ready);
  S.pasta = PWA;
  await p.evaluate(() => fetch('./', { cache: 'reload' }));
  await p.goto('about:blank');
  await p.goto(S.url);
  await p.waitForTimeout(1200);
  await p.goto('about:blank');
  await p.goto(S.url);
  await p.waitForTimeout(900);
  ok(
    'sai do service worker antigo',
    (await p.evaluate(() => caches.keys())).join() === 'toke-' + V && (await vv(p)) === V
  );
  await p.context().close();
  S.fecha();
  await b.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo');
  process.exit(falhas ? 1 : 0);
})().catch(e => {
  console.log('PAROU', e.message);
  process.exit(1);
});
