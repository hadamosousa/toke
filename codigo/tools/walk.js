/* Percorre as lições, resolve cada cartão e aponta o que quebrou na tela.
   node tools/walk.js <largura> <altura> [módulos] [pasta de imagens]     ex.: node tools/walk.js 390 844 1,2 /tmp/telas
   Variáveis: SEMENTE (sorteio, 7), TURBO (aceleração do relógio, 10), TOQUE=1 (celular), FONTE=2 (letra do sistema em 200%). */
const B = require('./t/base'),
  resolve = require('./t/resolve');

/* Problemas visíveis na tela atual: estouro lateral, texto cortado, marcação ou valor cru */
const olha = () => {
  const b = document.querySelector('.lbody'),
    c = document.querySelector('.card,.fin'),
    r = [];
  if (!b || !c) return ['tela sem cartão'];
  if (b.scrollWidth > b.clientWidth + 1) r.push(`rolagem lateral de ${b.scrollWidth - b.clientWidth} px`);
  const nome = e => `${e.tagName.toLowerCase()}${e.className && e.className.trim ? '.' + e.className.trim().replace(/\s+/g, '.') : ''}`;
  c.querySelectorAll('*').forEach(e => {
    if (e.closest('svg')) return;
    const q = e.getBoundingClientRect();
    if (q.width && (q.right > innerWidth + 1 || q.left < -1) && !e.closest('.deck,.wipe,.path')) r.push(`fora da tela: ${nome(e)} “${e.textContent.trim().slice(0, 30)}”`);
    if (/^(H\d|P|B|SPAN|BUTTON|LI)$/.test(e.tagName) && e.clientWidth && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && !e.closest('.sr'))
      r.push(
        e.textContent.trim()
          ? `texto cortado: ${nome(e.parentElement)} > ${nome(e)} “${e.textContent.trim().slice(0, 40)}”`
          : `ícone espremido: ${nome(e.parentElement)} > ${nome(e)} (${e.clientWidth} de ${e.scrollWidth} px)`
      );
  });
  const cru = /\{\{|\}\}|\bundefined\b|\bNaN\b|\[object |\bInfinity\b/.exec(c.textContent);
  if (cru) r.push(`texto cru na tela: “${c.textContent.slice(Math.max(0, cru.index - 25), cru.index + 25)}”`);
  const m = document.querySelector('.lesson .main').getBoundingClientRect();
  if (m.bottom > innerHeight + 1 || m.right > innerWidth + 1) r.push('botão principal fora da tela');
  return [...new Set(r)].slice(0, 4);
};

/* f: ficha que recebe as falhas. Devolve os pontos ganhos. */
async function percorre(b, f, { w = 390, h = 844, mod, toque = false, turbo = 10, semente = 7, shots, fonte = 1 }) {
  const p = await B.abre(b, {
    w,
    h,
    toque,
    turbo,
    semente,
    antes: fonte > 1 ? c => c.addInitScript(k => document.addEventListener('DOMContentLoaded', () => (document.documentElement.style.fontSize = 16 * k + 'px')), fonte) : null
  });
  let onde = '';
  const foto = n => shots && p.screenshot({ path: `${shots}/${n}.png` });
  const ve = async () => (await p.evaluate(olha)).forEach(x => f.certo(onde, false, x));
  const roda = (fn, a) => p.evaluate(`(${fn})(${JSON.stringify(a) || ''})`);
  try {
    const passos = await p.evaluate(m => STEPS.filter(s => s.m.id === m).map(s => [s.id, s.q ? s.m.quiz.length : s.l.cards.length, !!s.q]), 'm' + mod);
    for (const [id, n, q] of passos) {
      onde = id;
      f.certo(`${id}: abre`, await B.vai(p, id));
      for (let g = 0; g < 3 && (await p.locator('.lesson .lbody:not([inert]) .card.ler').count()); g++) {
        onde = `${id} abertura ${g + 1}`;
        await foto(`${id}-0${g}`);
        await ve();
        await p.locator('.lesson .main').click();
      }
      for (let k = 0; k < n; k++) {
        onde = `${id}#${k + 1}`;
        await foto(`${id}-${k + 1}a`);
        await ve();
        const pe = () => p.evaluate(() => [document.querySelector('.lesson footer .hint').textContent.trim(), document.querySelectorAll('.lesson .lbody:not([inert]) .vez p').length]),
          [resta, vez] = await pe();
        f.certo(`${onde}: diz o que fazer e o que observar`, vez === 2, vez);
        if (!q) f.certo(`${onde}: rodapé diz quanto falta ao abrir`, /^Falta/.test(resta), resta || 'vazio');
        const r = await roda(resolve, { id, k, q });
        f.certo(`${onde}: cartão conclui`, !r, `o solucionador não terminou o formato ${r}`);
        await ve();
        await foto(`${id}-${k + 1}b`);
        if (!q && !r) f.certo(`${onde}: rodapé esvazia no fim`, !(await pe())[0], (await pe())[0]);
        const a = await roda(resolve.avanca);
        if (!f.certo(`${onde}: botão “Ver a ideia” sai do lugar`, !a)) await p.evaluate(() => document.querySelector('.lesson .main').onclick());
      }
      if (!q) {
        onde = `${id} fechamento`;
        await ve();
        await foto(`${id}-r`);
        await p.locator('.lesson .main').click();
      }
      onde = `${id} conclusão`;
      await ve();
      f.certo(`${id}: fica registrada`, await p.evaluate(i => isDone(STEPS.find(s => s.id === i)), id));
    }
  } catch (e) {
    f.certo(`${onde}: percurso completo`, false, e.message.split('\n')[0]);
  }
  (await p.evaluate(() => window.__html).catch(() => [])).forEach(x => f.certo(`m${mod}: HTML bem formado`, false, x));
  f.pagina(p);
  const xp = await p.evaluate(() => DB.xp).catch(() => 0);
  await p.fecha();
  return xp;
}
module.exports = { percorre, olha };

if (require.main === module)
  (async () => {
    const [, , w = 390, h = 844, mods = '1,2,3,4,5,6', shots] = process.argv,
      E = process.env;
    const b = await B.chromium.launch();
    let mal = 0;
    await Promise.all(
      mods.split(',').map(async mod => {
        const f = new B.Ficha('m' + mod);
        const xp = await percorre(b, f, { w: +w, h: +h, mod, shots, toque: !!E.TOQUE, turbo: +E.TURBO || 10, semente: +E.SEMENTE || 7, fonte: +E.FONTE || 1 });
        mal += f.falhas.length;
        f.falhas.forEach(x => console.log('FALHA', x));
        console.log(`módulo ${mod}: ${f.falhas.length ? f.falhas.length + ' falhas' : 'ok'}, ${xp} pontos`);
      })
    );
    await b.close();
    process.exitCode = mal ? 1 : 0;
  })();
