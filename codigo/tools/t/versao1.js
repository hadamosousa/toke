/* Quem já usava a versão 1 abre a nova: nada se perde e nada trava.
   Os registros vêm de v1.json, gravados pela própria versão 1 (commit 48138f2) em três momentos. */
const B = require('./base'),
  { avanca } = require('./resolve'),
  V1 = require('./v1.json');
const lido = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), B.KEY);
/* tudo o que estava salvo continua lá, igual ou com acréscimos */
const perdas = (a, n) => {
  const r = [];
  for (const k of ['name', 'av', 'idea', 'sound']) if (a[k] !== n[k]) r.push(`${k}: ${a[k]} virou ${n[k]}`);
  if (n.xp < a.xp) r.push(`pontos: ${a.xp} viraram ${n.xp}`);
  for (const k of ['done', 'quiz']) for (const i in a[k]) if (JSON.stringify(a[k][i]) !== JSON.stringify(n[k][i])) r.push(`${k}.${i} mudou`);
  for (const i in a.cards) a.cards[i].forEach(c => (n.cards[i] || []).includes(c) || r.push(`cartão ${i}#${c + 1} sumiu`));
  a.copied.forEach(c => n.copied.includes(c) || r.push(`recurso copiado ${c} sumiu`));
  a.days.forEach(c => n.days.includes(c) || r.push(`dia ${c} sumiu`));
  return r;
};
const titulo = p => p.locator('.lesson .lbody:not([inert]) h2').first().textContent();

async function meio(b, f) {
  const a = JSON.parse(V1.salvos.meio),
    p = await B.abre(b, { db: V1.salvos.meio, turbo: 4 });
  f.certo('não repete as boas-vindas', !(await p.locator('.onb').count()));
  f.certo('nome na trilha', (await p.textContent('.me b')) === a.name);
  f.certo('pontos na trilha', /^80/.test((await p.textContent('.pill.pts')).trim()), await p.textContent('.pill.pts'));
  f.certo('lição feita continua marcada', await p.locator('.node.ok[data-id="m1-oque"]').count());
  /* lição pela metade retoma no cartão 3, sem voltar às páginas de abertura */
  await p.locator('.cont').click();
  await B.ate(p, () => document.querySelector('.lesson .lbody:not([inert]) h2'));
  const t3 = await p.evaluate(() => LESSONS.find(l => l.id === 'm1-surgiu').cards[2].t);
  f.certo('retoma no cartão 3 da lição pela metade', (await titulo(p)) === t3, await titulo(p));
  /* as páginas novas são alcançáveis voltando, e dá para voltar ao cartão */
  const n = await p.evaluate(() => 2 + !!LESSONS.find(l => l.id === 'm1-surgiu').abre);
  for (let i = 0; i < n; i++) await p.locator('.lesson footer .ico').click();
  f.certo('volta até o começo da lição', (await p.locator('.lesson footer .ico').evaluate(e => e.style.visibility)) === 'hidden');
  for (let i = 0; i < n; i++) await p.evaluate(`(${avanca})()`);
  f.certo('avança de novo até o cartão 3', (await titulo(p)) === t3, await titulo(p));
  await p.reload();
  await B.ate(p, () => document.querySelector('.lesson .lbody:not([inert]) h2'));
  f.certo('recarregar mantém o cartão 3', (await titulo(p)) === t3, await titulo(p));
  /* lição concluída reabre do começo e não paga de novo */
  await B.vai(p, 'm1-oque');
  for (let i = 0; i < 9 && !(await p.locator('.fin').count()); i++) await p.evaluate(`(${avanca})()`);
  f.certo('lição refeita chega ao fim', await p.locator('.fin').count());
  const d = await lido(p);
  f.certo('refazer não soma pontos', d.xp === a.xp, `${a.xp} para ${d.xp}`);
  f.certo('nada se perdeu', !perdas(a, d).length, perdas(a, d).join('; '));
  f.pagina(p);
  await p.fecha();

  const q = await B.abre(b, { db: V1.salvos.falta_concluir, turbo: 4, hash: 'm1-surgiu' });
  await B.ate(q, () => document.querySelector('.lesson .lbody:not([inert]) h2'));
  f.certo('com os três cartões feitos, abre no fechamento', (await q.textContent('.lesson .main')) === 'Concluir lição', await titulo(q));
  await q.locator('.lesson .main').click();
  f.certo('e conclui', (await lido(q)).done['m1-surgiu']);
  f.pagina(q);
  await q.fecha();
}

async function completo(b, f) {
  const a = JSON.parse(V1.salvos.completo),
    p = await B.abre(b, { db: V1.salvos.completo, turbo: 10 });
  f.certo('trilha terminada', /fim da trilha/.test(await p.textContent('.cont')));
  f.certo('35 etapas marcadas', (await p.locator('.node.ok').count()) === 35, await p.locator('.node.ok').count());
  await B.vai(p, 'perfil');
  f.certo('cartão de conclusão no perfil', await p.locator('.diplo').count());
  f.certo('29 de 29', /29 de 29/.test(await p.textContent('.stats')));
  /* cada etapa abre, com e sem as páginas novas */
  for (const s of await p.evaluate(() => STEPS.map(s => s.id))) f.certo(`${s} abre com progresso completo`, await B.vai(p, s));
  await B.vai(p, 'trilha');
  f.certo('nada se perdeu', !perdas(a, await lido(p)).length, perdas(a, await lido(p)).join('; '));
  /* lição parada em cada cartão possível */
  const ruins = await p.evaluate(async () => {
    const r = [],
      dorme = window.__dorme;
    for (const l of LESSONS)
      for (let k = 1; k <= l.cards.length; k++) {
        delete DB.done[l.id];
        DB.cards[l.id] = [...Array(k).keys()];
        delete DB.meio[l.id];
        location.hash = 'trilha';
        for (let i = 0; i < 200 && document.querySelector('.lesson'); i++) await dorme(5);
        location.hash = l.id;
        for (let i = 0; i < 200 && !document.querySelector('.lesson h2'); i++) await dorme(5);
        const h = document.querySelector('.lesson .lbody:not([inert]) h2'),
          quer = k < l.cards.length ? l.cards[k].t : 'Concluir lição',
          tem = k < l.cards.length ? h && h.textContent : (document.querySelector('.lesson .main') || {}).textContent;
        if (tem !== quer) r.push(`${l.id} com ${k} feitos abriu “${tem}”`);
      }
    return r;
  });
  f.certo('retoma no cartão certo em todas as lições', !ruins.length, ruins.slice(0, 4).join('; '));
  f.pagina(p);
  await p.fecha();
  /* código de transferência gerado na versão 1 entra na nova */
  const q = await B.abre(b, { hash: 'perfil', turbo: 4 });
  await q.locator('.btn', { hasText: 'Levar para' }).click();
  await q.locator('.sheet textarea').fill(Buffer.from(V1.salvos.completo).toString('base64'));
  await q.locator('.sheet .btn.go').click();
  await B.ate(q, () => DB.name === 'Dona Lúcia');
  f.certo('código da versão 1 restaura tudo', !perdas(a, await lido(q)).length, perdas(a, await lido(q)).join('; '));
  f.pagina(q);
  await q.fecha();
}
module.exports = [
  ['progresso da versão 1 pela metade', meio],
  ['progresso da versão 1 completo', completo]
];
