/* Dentro do Claude o convite ensina o caminho possível; e o cenário da trilha rola preso ao navegador */
const B = require('./base');
const T = [];
const t = (n, f) => T.push([n, (b, fi) => f(b, (v, d, x) => fi.certo(d, v, x))]);
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  AND = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36',
  WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
/* window.claude de mentira e a espera do convite apressada */
/* por http: em file://, o Chromium de teste às vezes perde o armazenamento ao recarregar */
let sv;
const abre = (b, ua, w, h, inst, app) =>
  B.abre(b, {
    url: sv.url,
    w,
    h,
    toque: w < 900,
    extra: { userAgent: ua, serviceWorkers: 'block' },
    antes: c =>
      c.addInitScript(
        ([inst, app]) => {
          const s = window.setInterval;
          window.setInterval = (f, ms, ...a) => s(f, ms === 2500 ? 120 : ms, ...a);
          const d = inst && { app: app ? {} : null, install: { state: async () => inst, request: async () => ((window.__pediu = 1), 'installed') } };
          window.claude = { use: async n => (n === 'desktop' ? d || null : null) };
        },
        [inst, app]
      )
  });

t('aplicativo: convite dentro do Claude', async (b, ok) => {
  sv = await B.servidor();
  for (const [ua, w, h, re] of [
    [IOS, 390, 664, /Adicionar à Tela de Início/],
    [IOS, 320, 568, /Adicionar à Tela de Início/],
    [AND, 360, 640, /Adicionar à tela inicial/],
    [WIN, 1280, 800, /Instalar como app/]
  ]) {
    const p = await abre(b, ua, w, h);
    ok(await p.locator('.pl-conv').waitFor().then(() => true, () => false), w + ': o convite abre');
    await p.dorme(300);
    const x = await p.locator('.pl-conv').innerText();
    /* com endereço próprio, o celular recebe o link do curso no lugar do guia de atalho */
    const link = await p.evaluate(() => (APARELHO.movel ? ENDERECO : ''));
    const bom = async cx => (link ? (await p.locator(cx + ' a.btn.go').getAttribute('href')) === link : re.test(await p.locator(cx).innerText()));
    ok((await bom('.pl-conv')) && (link || (await p.locator('.pl-conv .pl-guia li svg').count()) === 3), w + ': link do curso ou três passos com desenho', x);
    ok(
      await p.evaluate(() => {
        const c = $('.pl-conv'),
          r = c.getBoundingClientRect();
        return r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && c.scrollWidth <= c.clientWidth;
      }),
      w + ': cabe na tela'
    );
    await p.locator('.pl-conv').getByText('Já adicionei').click();
    ok(await B.ate(p, () => /^2,/.test(lida(ADIADO)) && !$('.pl-conv')), w + ': “Já adicionei” grava e fecha');
    await p.dorme(300);
    await p.reload();
    await p.dorme(900);
    ok(!(await p.locator('.pl-conv').count()), w + ': “Já adicionei” vale para sempre');
    await p.evaluate(() => go('perfil'));
    await p.locator('.pl-bot').click();
    await p.dorme(400);
    ok(await bom('.sheet'), w + ': o perfil reabre o guia');
    ok(!p.erros.length, w + ': sem erros', p.erros.join());
    await p.fecha();
  }
  let p = await abre(b, WIN, 1280, 800, 'available');
  await p.locator('.pl-conv .btn.go').click();
  await p.dorme(400);
  ok((await p.evaluate(() => window.__pediu)) === 1 && !(await p.locator('.pl-conv').count()), 'no Claude do computador, instala pelo botão');
  await p.fecha();
  for (const app of [0, 1]) {
    p = await abre(b, WIN, 1280, 800, 'installed', app);
    await p.dorme(900);
    ok(!(await p.locator('.pl-conv').count()), 'instalado: sem convite');
    await p.fecha();
  }
  sv.fecha();
});

t('trilha: cenário pronto e preso à rolagem, com e sem o recurso nativo', async (b, ok) => {
  const L = [];
  for (const nat of [true, false]) {
    const p = await B.abre(b, { w: 390, h: 844, calmo: false, db: { ...B.BASE }, antes: c => c.addInitScript(n => n || (window.ScrollTimeline = undefined), nat) });
    ok(await B.ate(p, () => MUNDO.estado().every(x => x.imagem), null, 9000), nat + ': as seis folhas viram imagem antes de aparecer');
    const r = await p.evaluate(async () => {
      const O = [],
        H = main.scrollHeight - main.clientHeight,
        q = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      let cobre = true;
      for (let k = 0; k <= 24; k++) {
        main.scrollTop = (H * k) / 24;
        await q();
        await q();
        O.push(
          MUNDO.estado()
            .filter(x => x.v && x.o > 0.03)
            .map(x => [x.o, ...[x.longe, x.meio].map(t => +(t.match(/,(-?[\d.]+)px/) || [0, 0])[1])])
        );
        $$('.bio.viva canvas').forEach(e => {
          const r = e.getBoundingClientRect();
          if (r.top > 0.5 || r.bottom < innerHeight - 0.5) cobre = false;
        });
      }
      return { O, cobre };
    });
    L.push(r.O);
    ok(r.cobre, nat + ': a imagem cobre a tela em toda a trilha');
    ok(r.O.every(l => l.length), nat + ': sempre há cenário');
    ok(!p.erros.length, nat + ': sem erros', p.erros.join());
    await p.fecha();
  }
  const fim = l => l[l.length - 1],
    dif = Math.max(...L[0].map((l, i) => Math.max(...[1, 2].map(k => Math.abs(fim(l)[k] - fim(L[1][i])[k])))));
  ok(dif < 12, 'os dois modos desenham no mesmo lugar', dif);
});
module.exports = T;
