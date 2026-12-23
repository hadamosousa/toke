/* Anúncio social: onde aparece, com que frequência, como dispensar e como desligar */
const B = require('./base');
const DIA = 864e5,
  CH = B.KEY + ':social';
const estado = p => p.evaluate(k => JSON.parse(localStorage.getItem(k) || '{}'), CH);
/* conclui a lição pela própria tela de conclusão */
const conclui = async (p, id) => {
  const n = await p.evaluate(i => LESSONS.find(l => l.id === i).cards.length, id);
  await B.cartao(p, id, n);
  await p.locator('.lesson .main').click();
  await B.ate(p, () => document.querySelector('.fin'));
  await p.dorme(250);
};
/* sessão nova: outra aba do mesmo aparelho, com o relógio adiantado */
const sessao = async (b, o = {}, dias = 0, social) => {
  const p = await B.abre(b, {
    ...o,
    antes: async c => {
      await c.addInitScript(
        ([d, k, s]) => {
          const n = Date.now.bind(Date);
          Date.now = () => n() + d;
          if (s && !localStorage.getItem(k)) localStorage.setItem(k, s);
        },
        [dias * DIA, CH, social ? JSON.stringify(social) : '']
      );
    }
  });
  return p;
};

async function conclusao(b, f) {
  for (const [w, h] of [[320, 568], [390, 844], [1280, 800]]) {
    const d = w + ' px';
    const p = await sessao(b, { w, h, toque: w < 900 });
    f.certo(d + ': nada na abertura', !(await p.locator('.ong').first().isVisible().catch(() => false)) || (await p.evaluate(() => document.querySelector('.ong').getBoundingClientRect().top > innerHeight)));
    await B.cartao(p, 'm1-surgiu', 1);
    f.certo(d + ': nada dentro da lição', !(await p.locator('.lesson .ong').count()));
    await conclui(p, 'm1-surgiu');
    f.certo(d + ': um card na conclusão', (await p.locator('.fin .ong').count()) === 1);
    await p.locator('.fin .ong').scrollIntoViewIfNeeded();
    f.certo(d + ': só conta depois de visto', await B.ate(p, k => Object.keys(JSON.parse(localStorage.getItem(k) || '{}').v || {}).length === 1, CH));
    const r = await p.evaluate(() => {
      const o = document.querySelector('.fin .ong'),
        a = o.querySelector('a'),
        fin = document.querySelector('.fin');
      return {
        fora: document.documentElement.scrollWidth - innerWidth,
        passa: [...o.querySelectorAll('*')].filter(x => x.getBoundingClientRect().right > o.getBoundingClientRect().right + 1).length,
        alvos: [...o.querySelectorAll('a,button')].map(x => Math.round(x.getBoundingClientRect().height)),
        link: a.href, alvo: a.target, rel: a.rel,
        alt: o.querySelector('img').alt, foto: o.querySelector('img').naturalWidth,
        ultimo: fin.lastElementChild === o,
        cnpj: /CNPJ/.test(o.textContent),
        livre: !document.querySelector('.lesson .main').disabled
      };
    });
    f.certo(d + ': card cabe', r.fora <= 0 && !r.passa, r);
    f.certo(d + ': alvos de 44 px', r.alvos.every(x => x >= 44), r.alvos);
    f.certo(d + ': link do Instagram em outra aba', /^https:\/\/www\.instagram\.com\/[\w.]+\/$/.test(r.link) && r.alvo === '_blank' && /noreferrer/.test(r.rel), r.link);
    f.certo(d + ': foto com texto alternativo', r.alt && r.foto === 150);
    f.certo(d + ': depois do resumo, sem CNPJ, com o botão de seguir livre', r.ultimo && !r.cnpj && r.livre);
    await p.locator('.lesson .main').click();
    f.certo(d + ': ignorar e seguir funciona', await B.ate(p, () => !document.querySelector('.fin')));
    await conclui(p, 'm1-funciona');
    f.certo(d + ': segunda conclusão da sessão sem card', !(await p.locator('.fin .ong').count()));
    await B.vai(p, 'trilha');
    f.certo(d + ': trilha da mesma sessão sem card, com a seção', !(await p.locator('.pe-social .ong').count()) && (await p.locator('.pe-social').count()) === 1);
    await p.reload();
    f.certo(d + ': recarregar não abre outra sessão', !(await p.locator('.ong').count()));
    f.pagina(p);
    await p.fecha();
  }
}
async function trilha(b, f) {
  const p = await sessao(b);
  const r = await p.evaluate(() => {
    const s = document.querySelector('.pe-social').getBoundingClientRect(),
      t = document.querySelector('.trilho').getBoundingClientRect();
    return s.top - t.bottom;
  });
  f.certo('seção fica abaixo da trilha', r >= 0, r);
  await p.dorme(300);
  f.certo('card do pé não conta antes de ser visto', !Object.keys((await estado(p)).v || {}).length);
  await p.locator('.pe-social .ong').scrollIntoViewIfNeeded();
  await B.ate(p, k => localStorage.getItem(k), CH);
  await conclui(p, 'm1-surgiu');
  f.certo('visto na trilha, não repete na conclusão', !(await p.locator('.fin .ong').count()));
  f.pagina(p);
  await p.fecha();
  /* o contrário: visto na conclusão, some da trilha */
  const q = await sessao(b);
  await conclui(q, 'm1-surgiu');
  await q.locator('.fin .ong').scrollIntoViewIfNeeded();
  f.certo('um só card em toda a página', await B.ate(q, () => document.querySelectorAll('.ong').length === 1));
  await q.fecha();
}
async function frequencia(b, f) {
  /* 60 sessões de 12 em 12 horas, pela regra real */
  const p = await sessao(b);
  const r = await p.evaluate(() => {
    const k = KEY + ':social', DIA = 864e5, t0 = Date.now(), ids = [];
    return { livres: ONGS.map(() => SOCIAL.escolhe(t0)).every(Boolean), causas: new Set(Array.from({ length: 60 }, () => SOCIAL.escolhe(t0).categoria)).size };
  });
  f.certo('sem histórico, sorteia entre as duas causas', r.livres && r.causas === 2, r);
  await p.fecha();
  const agora = Date.now(),
    todas = await (async () => { const q = await sessao(b); const l = await q.evaluate(() => ONGS.map(o => [o.id, o.categoria])); await q.fecha(); return l; })();
  const pede = async (s, dias = 0) => {
    const q = await sessao(b, {}, dias, { on: true, v: {}, n: {}, seq: 0, ult: 0, cat: '', ...s });
    const x = await q.evaluate(() => Array.from({ length: 40 }, () => SOCIAL.escolhe()).map(o => o && o.id));
    await q.fecha();
    return [...new Set(x)];
  };
  const so = (menos, t) => Object.fromEntries(todas.filter(x => x[0] !== menos).map(x => [x[0], t]));
  f.certo('ONG vista há pouco não repete', !(await pede({ v: { apae: agora }, cat: 'animal' })).includes('apae'));
  f.certo('alterna a causa', (await pede({ v: { apae: agora }, cat: 'humana' })).every(i => todas.find(x => x[0] === i)[1] === 'animal'));
  f.certo('todas vistas há 6 dias: nenhum card', (await pede({ v: so('', agora) }, 6)).every(x => x == null));
  f.certo('depois de 7 dias volta', (await pede({ v: so('', agora) }, 7.01)).every(Boolean));
  const rec = { v: so('apae', agora + 40 * DIA), n: { apae: agora } };
  f.certo('“Agora não”: 29 dias fora', (await pede(rec, 29)).every(x => x == null));
  f.certo('“Agora não”: volta depois de 30', (await pede(rec, 30.01)).join() === 'apae');
  for (const [seq, antes, depois] of [[2, 2.9, 3.01], [3, 6.9, 7.01], [9, 6.9, 7.01]]) {
    f.certo(seq + ' recusas seguidas: espera', (await pede({ seq, ult: agora }, antes)).every(x => x == null));
    f.certo(seq + ' recusas seguidas: volta', (await pede({ seq, ult: agora }, depois)).every(Boolean));
  }
}
async function escolhas(b, f) {
  const p = await sessao(b);
  await conclui(p, 'm1-surgiu');
  await p.locator('.fin .selo').click();
  f.certo('o selo abre a explicação', /100% gratuito/.test(await p.textContent('.sheet')));
  await p.keyboard.press('Escape');
  await B.ate(p, () => !document.querySelector('.sheet'));
  f.certo('fechar a explicação volta à conclusão', await p.locator('.fin .ong').count());
  await p.locator('.fin .ong .ghost').click();
  const s = await estado(p);
  f.certo('“Agora não” grava e tira o card', Object.keys(s.n).length === 1 && s.seq === 1 && !(await p.locator('.fin .ong').count()));
  f.certo('o foco não se perde', await p.evaluate(() => document.activeElement.classList.contains('ong-fim')));
  await B.vai(p, 'perfil');
  const sw = p.locator('[role=switch]', { hasText: 'Mostrar anúncios sociais' });
  f.certo('ligado por padrão', (await sw.getAttribute('aria-checked')) === 'true');
  await sw.click();
  f.certo('desliga', (await estado(p)).on === false);
  await p.fecha();
  const q = await sessao(b, {}, 0, { on: false });
  f.certo('desligado: nada na trilha', !(await q.locator('.pe-social,.ong').count()));
  await conclui(q, 'm1-surgiu');
  f.certo('desligado: nada na conclusão', !(await q.locator('.ong').count()));
  await B.vai(q, 'perfil');
  await q.locator('button', { hasText: 'Sobre os anúncios sociais' }).click();
  f.certo('perfil reabre a explicação', await q.locator('.sheet').count());
  await q.keyboard.press('Escape');
  await q.locator('button', { hasText: 'Iniciativas que apoiamos' }).click();
  f.certo('desligado: a página continua', (await q.locator('.ongs .ong').count()) === 14);
  f.pagina(q);
  await q.fecha();
}
async function pagina(b, f) {
  for (const [w, h] of [[320, 568], [390, 844], [1280, 800]]) {
    const p = await sessao(b, { w, h, hash: 'iniciativas' });
    const r = await p.evaluate(() => ({
      n: [...document.querySelectorAll('.ongs')].map(x => x.children.length),
      cnpj: [...document.querySelectorAll('.ong small')].every(x => /CNPJ \d\d\.\d{3}\.\d{3}\/\d{4}-\d\d$/.test(x.textContent)),
      fotos: [...document.querySelectorAll('.ong img')].filter(x => x.naturalWidth).length,
      largo: document.documentElement.scrollWidth <= innerWidth && document.querySelector('main').scrollWidth <= document.querySelector('main').clientWidth,
      aba: document.querySelector('[aria-current]').dataset.t,
      unicos: new Set(ONGS.map(o => o.id)).size,
      certos: ONGS.every(o => o.link === `https://www.instagram.com/${o.instagram.slice(1)}/`),
      reserva: fotoOng({ foto: '', nome: 'Lar São Vicente' }).textContent
    }));
    f.certo(w + ' px: 7 e 7, com CNPJ e foto', r.n.join() === '7,7' && r.cnpj && r.fotos === 14 && r.unicos === 14 && r.certos, r);
    f.certo(w + ' px: cabe na largura, Perfil aceso', r.largo && r.aba === 'perfil', r);
    f.certo(w + ' px: sem foto, mostra iniciais', r.reserva === 'LS', r.reserva);
    f.pagina(p);
    await p.fecha();
  }
}
async function tutorial(b, f) {
  for (const [w, h] of [[320, 568], [390, 844], [1280, 800]]) {
    const p = await sessao(b, { w, h, db: null });
    for (let i = 0; i < 4; i++) await p.locator('.onb footer .btn.go').click();
    const t = await p.locator('.onb .view > section:not([inert])').textContent();
    f.certo(w + ' px: tela da explicação', /100% gratuito\. Para sempre\./.test(t) && /ONGs/.test(t), t);
    f.certo(w + ' px: botão', (await p.textContent('.onb footer .btn.go')) === 'Entendi, vamos aprender');
    await p.locator('.onb footer .btn.go').click();
    await p.fill('.onb input[type=text]', 'Ana');
    await p.locator('.onb footer .btn.go').click();
    f.certo(w + ' px: entra no curso', await B.ate(p, () => !document.querySelector('.onb')));
    f.pagina(p);
    await p.fecha();
  }
}
module.exports = [
  ['anúncio social: conclusão', conclusao],
  ['anúncio social: trilha', trilha],
  ['anúncio social: frequência', frequencia],
  ['anúncio social: escolhas', escolhas],
  ['anúncio social: página', pagina],
  ['anúncio social: tutorial', tutorial]
];
