/* Progresso: juntar aparelhos, apagar com duas abas, registro estragado, próxima lição */
const B = require('./base');
const T = [];
const t = (n, f) => T.push(['estado: ' + n, (b, fi) => f(b, (v, d, x) => fi.certo(d, v, x))]);
const CEL = { w: 390, h: 844, toque: true, calmo: true };
const cod = o => Buffer.from(JSON.stringify({ days: [], copied: [], ...o })).toString('base64');

t('código do outro aparelho soma', async (b, ok) => {
  const p = await B.abre(b, { ...CEL, db: { ...B.BASE, xp: 900, done: { 'm1-oque': '2026-12-01', 'm1-surgiu': '2026-12-02', 'm1-funciona': '2026-12-03' } } });
  await p.evaluate(() => go('perfil'));
  const cola = async c => {
    await p.getByRole('button', { name: 'Levar para outro aparelho' }).click();
    await p.locator('.sheet textarea').fill(c);
    await p.locator('.sheet .btn', { hasText: 'Restaurar' }).click();
    await p.dorme(300);
  };
  await cola(cod({ ...B.BASE, xp: 60, done: { 'm2-usar': '2026-12-04' } }));
  let r = await p.evaluate(() => [Object.keys(DB.done).length, DB.xp]);
  ok(r[0] === 4 && r[1] >= 900 && r[1] <= 960, 'as lições dos dois ficam, e as energias não diminuem', r.join());
  await cola(cod({ ...B.BASE, xp: 60, done: { 'm2-usar': '2026-12-04' } }));
  ok((await p.evaluate(() => DB.xp)) === r[1], 'colar de novo não rende energias');
  ok(await p.evaluate(() => { DB.xp = 200; DB.compras = { 'mod-m3': 150 }; junta({ ...structuredClone(BLANK), name: 'A', xp: 200, compras: { 'mod-m4': 150 } }); const s = ECO.saldo(); DB.xp += 100; return s === 0 && ECO.saldo() === 100 && ECO.pagou(COURSE[3]) && ECO.pagou(COURSE[2]); }), 'compras dos dois aparelhos não deixam dívida');
  await p.fecha();
});
t('duas abas', async (b, ok) => {
  /* pelo servidor: em file:// cada aba tem o seu armazenamento */
  const sv = await B.servidor();
  const p = await B.abre(b, { ...CEL, url: sv.url, extra: { serviceWorkers: 'block' }, db: { ...B.BASE, xp: 900, done: { 'm1-oque': '2026-12-01' } } });
  const q = await p.context().newPage();
  await q.goto(p.url());
  await q.waitForTimeout(700);
  await p.evaluate(() => { DB.name = 'Bruna'; DB.perf = Date.now(); save(); });
  await q.waitForTimeout(200);
  await q.evaluate(() => { DB.xp += 5; save(); });
  await p.dorme(200);
  ok((await p.evaluate(() => [DB.name, JSON.parse(localStorage.getItem(KEY)).name].join())) === 'Bruna,Bruna', 'o nome novo fica');
  await p.evaluate(() => { DB = Object.assign(structuredClone(BLANK), { vida: Date.now() }); save(); });
  await q.waitForTimeout(900);
  const g = await p.evaluate(() => JSON.parse(localStorage.getItem(KEY)));
  ok(!g.xp && !Object.keys(g.done).length && (await q.evaluate(() => DB.xp)) === 0, 'apagar vale para as duas abas', JSON.stringify(g).slice(0, 200));
  await p.fecha();
  sv.fecha();
});
t('registro estragado não trava', async (b, ok) => {
  for (const x of [{ days: {} }, { hist: {} }, { quiz: { m1: null } }, { cards: 3 }, { xp: 'muito' }]) {
    const p = await B.abre(b, { ...CEL, db: { ...B.BASE, ...x } });
    await p.evaluate(() => { go('perfil'); go('trilha'); go('m1-oque'); });
    await p.dorme(400);
    ok((await p.locator('.lesson h1, .lesson h2').count()) > 0 && !p.erros.length, 'abre uma lição com ' + JSON.stringify(x), p.erros.join());
    await p.fecha();
  }
});
module.exports = T;
t('relógio adiantado, código alheio e toque duplo', async (b, ok) => {
  const sv = await B.servidor();
  const futuro = Date.now() + 1e11;
  const p = await B.abre(b, { ...CEL, url: sv.url, extra: { serviceWorkers: 'block' }, db: { ...B.BASE, xp: 900, vida: futuro, perf: futuro, done: { 'm1-oque': '2026-12-01' } } });
  const q = await p.context().newPage();
  await q.goto(p.url());
  await q.waitForTimeout(600);
  await p.evaluate(() => go('perfil'));
  await p.getByRole('button', { name: 'Apagar meu progresso' }).click();
  await p.locator('.sheet .btn', { hasText: 'Apagar tudo' }).click();
  await p.dorme(900);
  ok(await p.evaluate(() => { const g = JSON.parse(localStorage.getItem(KEY)); return !g || (!g.xp && !g.name); }), 'apagar vale mesmo com relógio adiantado antes');
  await p.fecha();
  sv.fecha();
  const r = await B.abre(b, { ...CEL, calmo: false, db: { ...B.BASE, name: 'Ana', xp: 300, perf: 1000 } });
  const n = await r.evaluate(() => { const { name } = DB; const x = inteiro({ name: 'Zeca', xp: -500, days: [], copied: [], quiz: { m1: { best: 'x' } }, compras: { 'mod-m3': -9 } }); return [x.xp, x.quiz.m1.best, Object.keys(x.compras).length, name].join(); });
  ok(n === '0,0,0,Ana', 'código adulterado é limpo', n);
  await r.evaluate(() => loja());
  await r.dorme(700);
  const c = await r.locator('.sheet .x').boundingBox();
  await r.mouse.click(c.x + 20, c.y + 20);
  await r.dorme(110);
  await r.mouse.click(c.x + 20, c.y + 20);
  await r.dorme(500);
  ok(await r.evaluate(() => !overlay && !$('.sheet') && !$('.cno')), 'o segundo toque no X não aciona o que está atrás');
  await r.fecha();
});
module.exports = T;
