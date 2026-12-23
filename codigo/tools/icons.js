/* node tools/icons.js        desenha os ícones a partir do Toke em 3D
   node tools/icons.js telas  fotografa dist/toke.html para a caixa de instalação */
const { chromium } = require('playwright'),
  fs = require('fs'),
  p = __dirname + '/../src/';
async function icones() {
  const { I } = new Function(
    'matchMedia',
    'addEventListener',
    'document',
    ['core', 'art']
      .map(x => fs.readFileSync(p + x + '.js', 'utf8'))
      .join('\n')
      .replace('let DB=load();', 'let DB={};') + ';return {I}'
  )(
    () => ({ matches: false, addEventListener() {} }),
    () => {},
    { addEventListener() {} }
  );
  /* o Toke em 3D: 192 px dentro do favicon.svg, que acompanha a página, e 1024 px para os PNG */
  const R = await require('./retratos.js').abre(),
    leve = await R.faz({ humor: 'feliz', w: 192, q: 0.82 }),
    fino = await R.faz({ humor: 'feliz', w: 1024, tipo: 'image/png' }),
    vb = [0, 0, 100, 108],
    /* centro do desenho visível: da antena aos pés, de mão a mão */
    MEIO = [51.2, 60.1];
  await R.fim();
  /* Gradiente da assinatura. canto 0 = quadrado cheio, para o sistema recortar */
  const fundo = (canto, dentro) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs><radialGradient id="g" cx=".8" cy=".1" r="1.1"><stop stop-color="#0F56B3"/><stop offset=".55" stop-color="#022964"/><stop offset="1" stop-color="#001640"/></radialGradient></defs><rect width="512" height="512" rx="${canto}" fill="url(#g)"/>${dentro}</svg>`;
  const make = (canto, k, img = fino) => {
    const s = (512 * k) / Math.max(vb[2], vb[3]);
    return fundo(
      canto,
      `<g transform="translate(${(256 - MEIO[0] * s).toFixed(2)} ${(256 - MEIO[1] * s).toFixed(2)}) scale(${s.toFixed(4)})"><image href="${img}" width="100" height="108"/></g>`
    );
  };
  const atalho = i =>
    fundo(
      150,
      `<g transform="translate(112 112) scale(12)" color="#3DF3D5">${I[i].replace('<svg ', '<svg width="24" height="24" ')}</g>`
    );
  fs.mkdirSync(p + 'icons', { recursive: true });
  fs.writeFileSync(p + 'icons/favicon.svg', make(116, 1, leve));
  const b = await chromium.launch(),
    g = await b.newPage();
  /* O iPhone pinta de preto o que for transparente: 180 e maskable saem opacos.
     Maskable: tudo que importa cabe no círculo central de 80% */
  for (const [n, s, x, vazado] of [
    ['apple-touch-icon', 180, make(0, 0.97), false],
    ['icon-192x192', 192, make(116, 1), true],
    ['icon-512x512', 512, make(116, 1), true],
    ['icon-maskable-512x512', 512, make(0, 0.86), false],
    ['atalho-continuar', 96, atalho('play'), true],
    ['atalho-recursos', 96, atalho('kit'), true],
    ['atalho-perfil', 96, atalho('user'), true]
  ]) {
    await g.setViewportSize({ width: s, height: s });
    await g.setContent(
      `<style>*{margin:0;animation:none!important}body>svg{display:block;width:${s}px;height:${s}px}</style>` + x
    );
    await g.screenshot({ path: p + 'icons/' + n + '.png', omitBackground: vazado });
  }
  /* favicon.ico com três tamanhos em PNG */
  const L = [];
  for (const s of [16, 32, 48]) {
    await g.setViewportSize({ width: s, height: s });
    await g.setContent(`<style>*{margin:0}body>svg{display:block;width:${s}px;height:${s}px}</style>` + make(116, 1.08));
    L.push([s, await g.screenshot({ omitBackground: true })]);
  }
  const cab = Buffer.alloc(6 + 16 * L.length);
  cab.writeUInt16LE(1, 2);
  cab.writeUInt16LE(L.length, 4);
  let pos = cab.length;
  L.forEach(([s, d], i) => {
    const o = 6 + 16 * i;
    cab[o] = cab[o + 1] = s;
    cab.writeUInt16LE(1, o + 4);
    cab.writeUInt16LE(32, o + 6);
    cab.writeUInt32LE(d.length, o + 8);
    cab.writeUInt32LE(pos, o + 12);
    pos += d.length;
  });
  fs.writeFileSync(p + 'icons/favicon.ico', Buffer.concat([cab, ...L.map(x => x[1])]));
  await b.close();
}
async function telas() {
  fs.mkdirSync(p + 'telas', { recursive: true });
  const b = await chromium.launch();
  const tira = async (nome, largo, hash, antes) => {
    const c = await b.newContext({
      viewport: largo ? { width: 1280, height: 800 } : { width: 390, height: 844 },
      deviceScaleFactor: largo ? 1 : 2,
      reducedMotion: 'reduce',
      isMobile: !largo
    });
    await c.addInitScript(() => {
      const d = new Date().toLocaleDateString('sv');
      localStorage.setItem(
        'toke:v1',
        JSON.stringify({
          name: 'Lia',
          av: 3,
          seen: true,
          sound: false,
          xp: 240,
          days: [d],
          done: { 'm1-oque': d, 'm1-surgiu': d }
        })
      );
    });
    const g = await c.newPage();
    await g.goto('file://' + fs.realpathSync(__dirname + '/../dist/toke.html') + '#' + hash);
    await g.waitForTimeout(500);
    if (antes) await g.evaluate(antes);
    await g.waitForTimeout(400);
    await g.screenshot({ path: p + 'telas/' + nome + '.jpg', type: 'jpeg', quality: 76 });
    await c.close();
  };
  /* Pula a leitura e para no primeiro cartão de mexer */
  const cartao = () => {
    for (let i = 0; i < 4 && document.querySelector('.lesson .card.ler'); i++) document.querySelector('.lesson .main').click();
  };
  await tira('estreita-1', false, 'trilha');
  await tira('estreita-2', false, 'm1-oque', cartao);
  await tira('estreita-3', false, 'recursos');
  await tira('larga-1', true, 'trilha');
  await tira('larga-2', true, 'm1-oque', cartao);
  await b.close();
}
(process.argv[2] === 'telas' ? telas : icones)().catch(e => {
  console.error(e);
  process.exit(1);
});
