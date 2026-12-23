/* node tools/retratos.js   desenha em 3D as imagens paradas (src/retratos.js):
   o Toke em cinco humores, sem fundo, e os 12 personagens com o fundo de cada um.
   São o que aparece nas telas sem destaque e nos navegadores que não têm WebGL2. */
const fs = require('fs'),
  { chromium } = require(__dirname + '/t/base.js'),
  S = __dirname + '/../src/';
const abre = async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }),
    p = await b.newPage();
  p.on('pageerror', e => console.error(e.message));
  const js = ['tres', 'bonecos', 'acessorios', 'bau', 'estudio'].map(f => fs.readFileSync(S + f + '.js', 'utf8')).join('\n');
  await p.setContent(`<script>const h=()=>({});${js};Object.assign(window,{BONECO,BON,ACS,BAU,G3})</script>`);
  /* tipo, qualidade e tamanho; o desenho é feito três vezes maior e reduzido */
  const faz = (o) =>
    p.evaluate(({ humor, av, bau, abre = 0, w, tipo = 'image/webp', q = 0.86 }) => {
      const c = document.createElement('canvas'),
        f = bau ? BAU.figura(bau) : humor ? BONECO.solto(humor) : BONECO.figura(av, {}),
        hh = humor ? Math.round(w * 1.08) : w;
      if (bau) f.abre = abre;
      c.width = w;
      c.height = hh;
      BONECO.pinta(c.getContext('2d'), w, f, f.t0, { hh, fundo: !humor && !bau, ss: 3 });
      return c.toDataURL(tipo, q);
    }, o);
  return { faz, fim: () => b.close() };
};
module.exports = { abre };
if (require.main === module)
  (async () => {
    const { faz, fim } = await abre(),
      toke = {},
      av = [],
      bau = {};
    for (const humor of ['feliz', 'uau', 'pensa', 'festa', 'serio']) toke[humor] = await faz({ humor, w: 360 });
    for (let i = 0; i < 12; i++) av.push(await faz({ av: i, w: 224 }));
    for (const b of ['faisca', 'neural', 'quantico']) bau[b] = [await faz({ bau: b, w: 240 }), await faz({ bau: b, abre: 1, w: 240 })];
    await fim();
    const t = '/* Gerado por tools/retratos.js. Não edite à mão */\nconst RETRATOS = ' + JSON.stringify({ toke, av, bau }, null, 1) + ';\n';
    fs.writeFileSync(S + 'retratos.js', t);
    console.log('retratos.js', (t.length / 1024) | 0, 'KB');
  })().catch(e => {
    console.error(e);
    process.exit(1);
  });
