/* Etapa 4: biomas, caminho, travas, baús, loja e inventário. Roda por http quando recarrega. */
const B = require('./base');
const cards = ids => Object.fromEntries(ids.map(i => [i, [0, 1, 2]]));
const T = [];
const t = (n, f) => T.push(['jornada: ' + n, (b, fi) => f(b, (v, d, x) => fi.certo(d, v, x))]);

t('trilha: seis biomas, parallax e cabeçalho da unidade', async (b, ok) => {
  for (const [w, h] of [[390, 844], [1280, 800]]) {
    const p = await B.abre(b, { w, h, toque: w < 900, calmo: false, db: { ...B.BASE } });
    const r = await p.evaluate(async () => {
      const m = document.querySelector('main'),
        q = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))),
        O = [];
      const H = m.scrollHeight - m.clientHeight;
      let difMax = 0;
      let ant = null;
      for (let y = 0; y <= H; y += 120) {
        m.scrollTop = y;
        await q();
        const e = MUNDO.estado(),
          vis = e.map((x, i) => (x.v ? i : -1)).filter(i => i >= 0);
        const s = [...document.querySelectorAll('.mod')].map(s => s.getBoundingClientRect().top),
          topo = m.getBoundingClientRect().top;
        let u = 1;
        s.forEach((t, i) => t - topo <= 96 && (u = i + 1));
        O.push({ y, vis, u, d: +document.querySelector('.uni').dataset.u, ops: e.map(x => x.o), l: e[vis[0]].longe, me: e[vis[0]].meio });
        if (ant) e.forEach((x, i) => (difMax = Math.max(difMax, x.v && ant[i].v ? Math.abs(x.o - ant[i].o) : 0)));
        ant = e;
      }
      const uni = document.querySelector('.uni').getBoundingClientRect();
      return { O, difMax, sobra: m.scrollWidth - m.clientWidth, uni: [uni.top, uni.height] };
    });
    const vistos = new Set(r.O.flatMap(o => o.vis));
    ok(vistos.size === 6, w + ': os seis biomas aparecem', [...vistos].join());
    ok(r.O.every(o => o.vis.length <= 2), w + ': no máximo duas folhas desenhadas');
    ok(r.O.every(o => o.u === o.d), w + ': o cabeçalho acompanha a seção', JSON.stringify(r.O.filter(o => o.u !== o.d).map(o => [o.y, o.u, o.d])));
    ok(r.difMax < 0.6, w + ': a troca de bioma é gradual', r.difMax);
    ok(r.sobra <= 0, w + ': sem rolagem lateral');
    ok(r.uni[0] >= -1 && r.uni[0] < 30, w + ': cabeçalho fixo no alto', r.uni.join());
    const n = s => +(/,\s*(-?[\d.]+)px/.exec(s) || [0, 0])[1],
      a = r.O[2], c = r.O[6];
    const dl = Math.abs(n(c.l) - n(a.l)) / (c.y - a.y), dm = Math.abs(n(c.me) - n(a.me)) / (c.y - a.y);
    ok(Math.abs(dm - 0.5) < 0.02 && dl <= 0.21, w + ': camadas andam 0,2 e 0,5', dl + ' ' + dm);
    await p.fecha();
  }
});
t('trilha: o caminho liga os pontos e mostra o progresso real', async (b, ok) => {
  for (const n of [0, 5, 35]) {
    const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: true, db: { ...B.BASE } });
    await p.evaluate(n => {
      STEPS.slice(0, n).forEach(s => (s.q ? (DB.quiz[s.m.id] = { best: 0, on: '2026-12-20' }) : (DB.done[s.id] = '2026-12-20')));
      save(); go('perfil'); go('trilha');
      const m = document.querySelector('main'); m.scrollTop = m.scrollHeight;
    }, n);
    await p.dorme(600);
    const r = await p.evaluate(() => {
      const luz = document.querySelector('.linha .luz'), T = document.querySelector('.trilho').getBoundingClientRect(), L = luz.getTotalLength(), P = [];
      for (let i = 0; i <= 900; i++) { const q = luz.getPointAtLength((L * i) / 900); P.push([q.x, q.y]); }
      const longe = [...document.querySelectorAll('.node .k,.bau .cx')].map(k => { const r = k.getBoundingClientRect(), x = r.x + r.width / 2 - T.x, y = r.y + r.height / 2 - T.y; return Math.min(...P.map(q => Math.hypot(q[0] - x, q[1] - y))); });
      const at = document.querySelector('.node.now'), e = TR.estado();
      const lados = [...document.querySelectorAll('.node,.bau')].map(e => parseFloat(e.style.left) - 50);
      return { max: Math.max(...longe), n: longe.length, e, L, at: at && at.dataset.id, vira: lados.filter((x, i) => i && x * lados[i - 1] < 0).length, off: +luz.style.strokeDashoffset };
    });
    ok(r.n === 50 && r.max < 14, n + ': passa por todos os pontos', r.n + ' ' + r.max);
    ok(r.vira >= 10, 'curva em S', r.vira);
    ok(n === 35 ? r.e.prog === r.e.total : n ? r.e.prog > 0 && r.e.prog < r.e.total * 0.2 : r.e.prog < r.e.total * 0.05, n + ': a luz para na missão atual', JSON.stringify(r.e));
    ok(Math.abs(r.off - (r.e.total - r.e.prog)) < 1, n + ': traço aceso até o progresso', r.off);
    await p.fecha();
  }
});
t('trilha: estados, travas e cartão da missão', async (b, ok) => {
  const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: true, db: { ...B.BASE, done: { 'm1-oque': '2026-12-20' }, cards: cards(['m1-oque']) } });
  const c = await p.evaluate(() => ({ ok: $$('.node.ok').length, now: $$('.node.now').length, preso: $$('.node.preso').length, eu: !!$('.node.now .eu-no'), bub: $('.node.now .bub').textContent }));
  ok(c.ok === 1 && c.now === 1 && c.preso === 33 && c.eu, 'um feito, um atual, o resto travado', JSON.stringify(c));
  ok(await p.locator('.ir').isHidden(), 'no topo, sem botão de atalho');
  await p.evaluate(() => ($('main').scrollTop = 5000));
  await p.locator('.ir').click();
  await p.dorme(250);
  ok(await p.evaluate(() => { const r = $('.node.now').getBoundingClientRect(); return r.top > 60 && r.bottom < innerHeight - 90; }), 'o atalho leva à missão atual');
  await p.locator('.node.preso').first().click();
  await p.dorme(120);
  ok(/Antes, faça “Um século/.test(await p.locator('.toast').innerText()), 'a trava diz qual missão falta');
  ok(!(await p.locator('.cno').count()), 'travada não abre cartão');
  await p.locator('.bau.fechado').first().click();
  await p.dorme(120);
  ok(/abre quando você concluir “Um século/.test(await p.locator('.toast').last().innerText()), 'o baú diz o que falta');
  for (const alvo of ['.node.now', '.node.ok']) {
    await p.locator(alvo).click();
    await p.dorme(250);
    const q = await p.evaluate(() => { const r = $('.cno').getBoundingClientRect(), n = $('nav').getBoundingClientRect(); return { dentro: r.left >= 0 && r.right <= innerWidth && r.bottom <= n.top, t: $('.cno').innerText, foco: document.activeElement.closest('.cno') !== null }; });
    ok(q.dentro && q.foco, alvo + ': cartão inteiro na tela e com foco', JSON.stringify(q));
    ok(alvo === '.node.now' ? /até 60 energias/.test(q.t) && /Baú Faísca/.test(q.t) : /Concluída/.test(q.t), alvo + ': recompensa', q.t);
    await p.keyboard.press('Escape');
    await p.dorme(200);
    ok(!(await p.locator('.cno').count()) && (await p.evaluate(s => document.activeElement === $(s), alvo)), alvo + ': Esc fecha e devolve o foco');
  }
  await p.locator('.node.now').click();
  await p.locator('.cno .btn').click();
  await p.dorme(500);
  ok(await p.evaluate(() => overlay && location.hash.includes('m1-surgiu')), 'o botão abre a missão', await p.evaluate(() => location.hash));
  await p.fecha();
});
t('trilha: nada acompanha a rolagem', async (b, ok) => {
  const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: false, db: { ...B.BASE } });
  await p.evaluate(() => ($('main').scrollTop = 3000));
  await p.dorme(900);
  const r = await p.evaluate(() => ({ g: $$('.guia,.fala').length, c: $$('.trilho canvas').length, n: VIVO.estado().n }));
  ok(!r.g && !r.c, 'sem Toke flutuando na trilha', JSON.stringify(r));
  await p.fecha();
});
t('baú: abre, revela, equipa e persiste', async (b, ok) => {
  const sv = await B.servidor();
  for (const calmo of [true, false]) {
    const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo, url: sv.url, db: { ...B.BASE, xp: 100, done: { 'm1-oque': '2026-12-20', 'm1-surgiu': '2026-12-20' }, cards: cards(['m1-oque', 'm1-surgiu']) } });
    await p.locator('.bau.pronto').first().click();
    await p.dorme(700);
    await p.locator('.cofre').click();
    await p.locator('.ganho').waitFor({ timeout: 9000 });
    ok(await p.evaluate(() => DB.inv.length === 1 && !!DB.baus.u1a && ECO.saldo() === 120), 'peça e bônus gravados', await p.evaluate(() => JSON.stringify([DB.inv, DB.baus, ECO.saldo()])));
    const tx = await p.locator('.ganho').innerText();
    ok(/Comum/.test(tx) && /Equipar agora/.test(tx) && /Guardar no inventário/.test(tx), 'nome, raridade e os dois botões', tx);
    await p.locator('.ganho .btn.go').click();
    await p.dorme(700);
    await p.reload();
    await p.locator('.bau.aberto').first().waitFor({ timeout: 9000 });
    ok(await p.evaluate(() => DB.look.fun === ECO.BAUS[0].itens[0] && ECO.estado(ECO.BAUS[0]) === 'aberto' && ECO.saldo() === 120), 'aberto e equipado depois de recarregar');
    ok(!(await p.evaluate(() => ECO.abre(ECO.BAUS[0]))) && (await p.evaluate(() => ECO.saldo())) === 120, 'não abre duas vezes');
    await p.fecha();
  }
  await sv.fecha();
});
t('baú quântico: duas peças em sequência', async (b, ok) => {
  const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: true, db: { ...B.BASE } });
  await p.evaluate(() => { STEPS.slice(0, 16).forEach(s => (s.q ? (DB.quiz[s.m.id] = { best: 0, on: '2026-12-20' }) : (DB.done[s.id] = '2026-12-20'))); save(); render(); abreBau(ECO.BAUS.find(b => b.id === 'u2c')); });
  await p.dorme(500);
  await p.locator('.cofre').click();
  await p.locator('.ganho').waitFor();
  ok(/1 de 2/.test(await p.locator('.ganho').innerText()), 'primeira de duas');
  await p.getByText('Guardar no inventário').click();
  await p.dorme(300);
  ok(/2 de 2/.test(await p.locator('.ganho').innerText()), 'segunda de duas');
  await p.getByText('Guardar no inventário').click();
  await p.dorme(700);
  ok(await p.evaluate(() => DB.inv.length === 2 && !LAYERS.length && !DB.look.efe), 'guardadas sem equipar');
  await p.fecha();
});
t('loja: compra, saldo e persistência', async (b, ok) => {
  const sv = await B.servidor();
  const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: true, url: sv.url, db: { ...B.BASE, xp: 100 } });
  await p.locator('.pill.pts').first().click();
  await p.dorme(600);
  const c0 = p.locator('.item[data-id=cab-coroa] .btn');
  ok((await c0.isDisabled()) && /Faltam\s*80/.test(await c0.innerText()), 'sem saldo: diz quanto falta', await c0.innerText());
  await p.locator('.item[data-id=cab-touca] .btn').click();
  await p.dorme(300);
  ok((await p.evaluate(() => ECO.saldo())) === 60 && /^\s*60/.test(await p.locator('.bolsa').innerText()), 'saldo cai para 60');
  await p.locator('.item[data-id=cab-touca] .btn').click();
  await p.keyboard.press('Escape');
  await p.dorme(600);
  ok(/^\s*60/.test(await p.locator('.top .pts').innerText()), 'a trilha mostra o novo saldo');
  await p.reload();
  await p.dorme(900);
  ok(await p.evaluate(() => ECO.saldo() === 60 && ECO.tem('cab-touca') && DB.look.cab === 'cab-touca' && DB.xp === 100), 'comprado e equipado depois de recarregar, sem perder nível');
  ok(await p.evaluate(() => !ECO.compra('cab-touca') && ECO.saldo() === 60 && !ECO.compra('cab-coroa')), 'não compra repetido nem sem saldo');
  await p.fecha();
  await sv.fecha();
});
t('baú surpresa: cobra o preço dito e nunca repete', async (b, ok) => {
  const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: true, db: { ...B.BASE, xp: 9000 } });
  const r = await p.evaluate(() => { const V = []; let certo = true; while (ECO.faltam().length) { const s = ECO.saldo(), q = ECO.precoSurpresa(), id = ECO.surpresa(); if (!id || s - ECO.saldo() !== q) { certo = false; break; } V.push(id); } return { n: V.length, u: new Set(V).size, certo, fim: ECO.surpresa(), s: ECO.saldo() }; });
  ok(r.n === 32 && r.u === 32 && r.certo && !r.fim && r.s > 0, 'as 32 peças, uma vez cada', JSON.stringify(r));
  await p.evaluate(() => { DB.compras = {}; DB.inv = []; save(); loja(); });
  await p.dorme(500);
  await p.locator('.surpresa .btn').click();
  await p.dorme(500);
  await p.locator('.cofre').click();
  await p.locator('.ganho').waitFor();
  ok((await p.evaluate(() => Object.keys(DB.compras).length)) === 1, 'uma compra pela tela');
  await p.fecha();
});
t('inventário: maioria bloqueada, com origem ou preço', async (b, ok) => {
  const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: true, db: { ...B.BASE, xp: 90 } });
  const g = await p.evaluate(() => ({ tem: ACS.L.filter(a => ECO.tem(a.id)).length, n: ACS.L.length, sem: ACS.L.filter(a => { const o = ECO.origem(a.id); return !ECO.tem(a.id) && !(o && (o.bau || o.preco > 0)); }).map(a => a.id) }));
  ok(g.tem === 8 && g.n === 59 && !g.sem.length, '8 de 59 liberadas, todas as outras com origem', JSON.stringify(g));
  await p.evaluate(() => go('perfil'));
  await p.getByText('Editar nome e avatar').click();
  await p.dorme(500);
  for (let i = 1; i < 9; i++) {
    await p.locator('.abas button').nth(i).click();
    await p.dorme(120);
    const r = await p.evaluate(() => $$('.avs .preso').filter(e => !(e.querySelector('.cad svg') && e.querySelector('small').textContent.trim() && /Ganhe no Baú .* \(Unidade \d\)|Custa \d+ energias/.test(e.getAttribute('aria-label')))).length + ',' + $$('.avs .preso').length);
    ok(/^0,[1-9]/.test(r), 'aba ' + i + ': cadeado e origem em cada peça', r);
  }
  await p.locator('.abas button').nth(1).click();
  await p.locator('.avs button[aria-label^="Coroa"]').click();
  ok((await p.locator('.oferta .btn').isDisabled()) && /Faltam 90/.test(await p.locator('.oferta').innerText()), 'saldo curto: diz quanto falta');
  ok(await p.evaluate(() => !DB.look || !DB.look.cab), 'provar não equipa');
  await p.locator('.avs button[aria-label^="Chapéu de palha"]').click();
  await p.locator('.oferta .btn').click();
  await p.dorme(200);
  ok(await p.evaluate(() => DB.look.cab === 'cab-palha' && ECO.saldo() === 50), 'comprar pelo inventário equipa na hora', await p.evaluate(() => JSON.stringify([DB.look, ECO.saldo()])));
  await p.keyboard.press('Escape');
  await p.dorme(500);
  ok(await p.evaluate(() => DB.look.cab === 'cab-palha'), 'fica gravado mesmo sem Salvar');
  await p.fecha();
});
t('quem já usava peças da etapa anterior continua com elas', async (b, ok) => {
  const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: true, db: { ...B.BASE, eco: undefined, look: { cab: 'cab-coroa', olh: '', ouv: '', pes: '', rou: '', cos: '', fun: '', efe: '' } } });
  ok(await p.evaluate(() => ECO.tem('cab-coroa') && DB.look.cab === 'cab-coroa'), 'coroa mantida');
  await p.fecha();
});
t('conclusão: o baú aparece no fim da lição', async (b, ok) => {
  const p = await B.abre(b, { w: 360, h: 640, toque: true, calmo: true, db: { ...B.BASE, done: { 'm1-oque': '2026-12-20' }, cards: cards(['m1-oque']) } });
  await B.vai(p, 'm1-surgiu');
  for (let i = 0; i < 40 && !(await p.locator('.fin').count()); i++) {
    const s = p.locator('.lesson .skip'),
      m = p.locator('.lesson .main');
    if ((await s.count()) && (await s.first().isVisible())) await s.first().click();
    else if ((await m.count()) && (await m.first().isEnabled())) await m.first().click();
    await p.dorme(150);
  }
  ok(/Baú Faísca/.test(await p.locator('.fin .ganhou').innerText()), 'botão do baú na conclusão');
  await p.locator('.fin .ganhou').click();
  await p.dorme(500);
  await p.locator('.cofre').click();
  await p.getByText('Equipar agora').click();
  await p.dorme(700);
  ok((await p.locator('.fin .ganhou').isDisabled()) && (await p.evaluate(() => !!DB.baus.u1a && !!overlay)), 'aberto sem sair da conclusão');
  await p.fecha();
});
t('movimento reduzido: sem parallax nem laços', async (b, ok) => {
  const p = await B.abre(b, { w: 390, h: 844, toque: true, calmo: true, db: { ...B.BASE } });
  await p.evaluate(() => ($('main').scrollTop = 1500));
  await p.dorme(400);
  const r = await p.evaluate(() => ({ e: MUNDO.estado().filter(x => x.v).map(x => x.longe + x.meio), a: document.getAnimations().filter(a => a.playState === 'running' && a.effect.getComputedTiming().iterations === Infinity).length, m: $$('.marco:not(.viu)').length }));
  ok(r.e.every(x => !/[1-9]/.test(x.replace(/translate3d/g, ''))) && !r.a && !r.m, 'camadas paradas e placas já visíveis', JSON.stringify(r));
  await p.fecha();
});
module.exports = T;
