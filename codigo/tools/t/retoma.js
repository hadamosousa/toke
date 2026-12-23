/* Sair no meio e voltar: mexe em cada cartão e em cada avaliação, sai, recarrega a página e compara o palco antes e depois. */
const { abre, vai, ate, servidor } = require('./base');

/* O palco sem o que é passageiro: posição de animação, foco, classes de arraste e medidas */
const foto = () => {
  const st = document.querySelector('.lesson .lbody:not([inert]) .stage');
  if (!st) return null;
  const c = st.cloneNode(true);
  c.querySelectorAll('*').forEach(e => {
    for (const a of ['style', 'id', 'width', 'height', 'fill', 'clip-path', 'filter', 'href']) {
      if (a === 'style' && e.style) {
        const v = e.getAttribute('style') || '';
        const p = (v.match(/--(v|p|x):\s*[^;]+/g) || []).join(';');
        e.removeAttribute('style');
        if (p) e.setAttribute('data-s', p);
      } else e.removeAttribute(a);
    }
    if (typeof e.className === 'string') e.className = e.className.split(' ').filter(x => !/^(dragging|up|over|can|novo)$/.test(x)).sort().join(' ');
    if (!e.getAttribute('class')) e.removeAttribute('class');
  });
  /* o cronômetro volta pausado, de propósito */
  c.querySelectorAll('.btn').forEach(e => /^(Pausar|Começar|Continuar)$/.test(e.textContent) && e.replaceChildren('cronômetro'));
  const val = [...st.querySelectorAll('input,textarea')].map(i => i.value).join('|');
  return c.innerHTML.replace(/(url\(#|uid)[^)"]*/g, '') + ' §' + val;
};
/* Mexe como uma pessoa sem plano: toques, réguas e texto, sempre na mesma ordem para o mesmo cartão */
const mexe = async ([semente, vezes, espera]) => {
  let a = semente;
  const r = n => ((a = (a * 1103515245 + 12345) & 0x7fffffff) >> 8) % n;
  const st = document.querySelector('.lesson .lbody:not([inert]) .stage');
  const dorme = window.__dorme;
  const clica = e => e && e.isConnected && e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  let feitas = 0;
  for (let n = 0; n < vezes; n++) {
    const z = [...st.querySelectorAll('.zone,.gap')],
      ch = [...st.querySelectorAll('.chip.dragable:not(.fixed)')];
    if (z.length && ch.length) {
      const c = ch[r(ch.length)];
      clica(c);
      clica(z.find(x => (x.dataset.z || x.dataset.a) === (c.dataset.z || c.dataset.a) && r(4)) || z[r(z.length)]);
      feitas++;
    } else {
      const l = [...st.querySelectorAll('button,input,textarea,summary,[role=button],g[tabindex]')].filter(
        e => !e.disabled && !e.closest('[hidden]') && !e.matches('.glo') && !/^Copiar/.test(e.textContent.trim())
      );
      if (!l.length) break;
      const e = l[r(l.length)];
      if (e.type === 'range') {
        for (let k = 0; k < 3; k++) {
          const p = +e.step || 1,
            m = Math.round((e.max - e.min) / p);
          e.value = +e.min + r(m + 1) * p;
          e.dispatchEvent(new Event('input', { bubbles: true }));
          await dorme(2);
        }
      } else if (e.matches('textarea,input')) {
        e.value += ' palavra ' + r(99);
        e.dispatchEvent(new Event('input', { bubbles: true }));
      } else clica(e);
      feitas++;
    }
    await dorme(6 + r(20));
  }
  await dorme(espera || 260);
  return feitas;
};
const abreEm = (p, id, k, q) =>
  p.evaluate(
    ([id, k, q]) => {
      DB.cards[id] = [];
      delete DB.done[id];
      delete DB.quiz[id.replace('-quiz', '')];
      DB.meio[id] = { k, c: {} };
      save();
    },
    [id, k, q]
  );

async function cartoes(b, f, o = {}) {
  /* recarregar pede um endereço http: em file://, o preparo do teste lê o armazenamento cedo demais e o sobrescreve */
  const s = o.recarrega ? await servidor() : null;
  const p = await abre(b, { ...(s ? { url: s.url } : {}), w: o.w || 390, h: 844, calmo: o.calmo !== false, turbo: o.turbo || 8, semente: null });
  const L = await p.evaluate(() =>
    COURSE.flatMap(m => [
      ...m.lessons.flatMap(l => l.cards.map((c, k) => [l.id, k, typeof c.w === 'string' ? c.w : 'sob medida'])),
      ...m.quiz.map((q, k) => [m.id + '-quiz', k, q.w])
    ])
  );
  const parte = L.filter((x, i) => i % (o.de || 1) === (o.parte || 0) && (!o.so || o.so === x[0] + '#' + x[1]));
  for (const [id, k, w] of parte) {
    const nome = `${id}#${k} (${w})`;
    await p.evaluate(() => (location.hash = 'trilha'));
    await ate(p, () => !document.querySelector('.lesson'));
    await abreEm(p, id, k);
    await vai(p, id);
    await p.evaluate(mexe, [k * 77 + id.length * 13 + (o.semente || 5), o.vezes || 5, o.calmo === false ? 900 : 0]);
    const antes = await p.evaluate(foto);
    const pts = await p.evaluate(() => DB.xp);
    if (o.recarrega) await p.reload();
    else {
      await p.evaluate(() => (location.hash = 'trilha'));
      await ate(p, () => !document.querySelector('.lesson'));
      await vai(p, id);
    }
    await ate(p, () => document.querySelector('.lesson .lbody:not([inert]) .stage'));
    await p.evaluate(() => window.__dorme(60));
    const depois = await p.evaluate(foto);
    let i = 0;
    if (antes && depois) while (i < antes.length && antes[i] === depois[i]) i++;
    f.certo(`${nome}: volta igual`, antes != null && antes === depois, antes && depois ? `…${antes.slice(Math.max(0, i - 40), i + 60)} ≠ …${depois.slice(Math.max(0, i - 10), i + 60)}` : 'sem palco');
    f.certo(`${nome}: pontos não se repetem`, (await p.evaluate(() => DB.xp)) - pts <= 10, '');
  }
  f.pagina(p);
  await p.fecha();
  s && s.fecha();
}
/* O que não é cartão: posição, avaliação com os erros, cartão "Continuar" da trilha, histórico, conclusão e duas abas */
async function missao(b, f) {
  const s = await servidor(),
    p = await abre(b, { url: s.url, turbo: 4 });
  const h2 = () => p.locator('.lesson .lbody:not([inert]) h2').first().textContent();
  const sai = async () => {
    await p.locator('.lesson header .ico').click();
    await ate(p, () => !document.querySelector('.lesson'));
  };
  const passa = async t => {
    await p.locator('.lesson .main').click();
    await ate(p, t => document.querySelectorAll('.lesson .lbody').length === 1 && document.querySelector('.lesson .lbody h2').textContent !== t, t);
  };
  await vai(p, 'm2-usar');
  for (let i = 0; i < 4; i++) await passa(await h2());
  const onde = await h2();
  await sai();
  const cont = await p.locator('.cont').textContent();
  f.certo('trilha diz onde parou', /Você parou no cartão \d de \d/.test(cont), cont);
  await p.locator('.cont').click();
  await ate(p, () => document.querySelector('.lesson h2'));
  f.certo('“Continuar” volta à mesma página', (await h2()) === onde, [onde, await h2()]);
  await p.reload();
  await ate(p, () => document.querySelector('.lesson h2'));
  f.certo('recarregar volta à mesma página', (await h2()) === onde, [onde, await h2()]);
  await sai();
  /* avaliação: erra uma, sai, volta e o erro continua contado */
  const q = await p.evaluate(() => {
    const m = COURSE.find(m => m.quiz[0].w === 'mcq');
    return { id: m.id + '-quiz', errada: m.quiz[0].d.o.findIndex(o => !o[1]) };
  });
  await vai(p, q.id);
  await p.locator('.lesson .qopt').nth(q.errada).click();
  await sai();
  await vai(p, q.id);
  f.certo('resposta errada continua marcada', await p.locator('.lesson .qopt').nth(q.errada).evaluate(e => e.classList.contains('n')));
  f.certo('erro contado uma vez só', (await p.evaluate(id => DB.meio[id].miss, q.id)) === 1, await p.evaluate(id => DB.meio[id], q.id));
  await sai();
  /* concluir limpa o rascunho da missão e fica no histórico */
  await p.evaluate(() => {
    const l = LESSONS.find(l => l.id === 'm2-usar');
    DB.cards[l.id] = [...l.cards.keys()];
    DB.meio[l.id].k = l.cards.length;
    save();
  });
  await vai(p, 'm2-usar');
  await p.locator('.lesson .main').click();
  await ate(p, () => document.querySelector('.lesson .fin'));
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem('toke:v1')));
  f.certo('lição concluída foi salva', !!d.done['m2-usar']);
  f.certo('rascunho da lição concluída foi limpo', !d.meio['m2-usar'], d.meio['m2-usar']);
  f.certo('histórico tem abertura e conclusão', d.hist.some(x => x[1] === 'abriu' && x[2] === 'm2-usar') && d.hist.some(x => x[1] === 'concluiu' && x[2] === 'm2-usar'), d.hist);
  f.pagina(p);
  await p.fecha();
  /* progresso guardado quando o curso tinha o nome antigo */
  const v = await abre(b, {
    url: s.url,
    db: null,
    antes: c => c.addInitScript(() => localStorage.length || localStorage.setItem('por-dentro-da-ia:v1', JSON.stringify({ name: 'Lia', av: 2, seen: true, done: { 'm1-oque': '2026-12-20' }, cards: {}, quiz: {}, xp: 70, days: [], copied: [] })))
  });
  f.certo('progresso do nome antigo aparece', (await v.textContent('.me b')) === 'Lia' && (await v.evaluate(() => DB.xp)) === 70);
  f.certo('chave antiga foi substituída', (await v.evaluate(() => Object.keys(localStorage).join())) .includes('toke:v1') && !(await v.evaluate(() => Object.keys(localStorage).join())).includes('por-dentro'));
  f.pagina(v);
  await v.fecha();
  s.fecha();
}
/* Campo do nome: focar, escrever, apagar e confirmar, por toque e por mouse, chegando de três jeitos */
const nome = (ap, o) => async (b, f) => {
    for (const via of ['pular', 'continuar', 'deslizar']) {
      const p = await abre(b, { ...o, db: null, calmo: false });
      const q = p.locator('.onb input[type=text]'),
        d = `${ap}, ${via}`;
      if (via === 'pular') await p.locator('.onb header .btn').click();
      for (let i = 0; i < 5 && via !== 'pular'; i++) {
        if (via === 'continuar') await p.locator('.onb footer .btn.go').click();
        else if (o.toque) await p.dedo.arrasta(o.w * 0.85, 80, -o.w * 0.6, 0);
        else {
          await p.mouse.move(o.w * 0.8, 80);
          await p.mouse.down();
          await p.mouse.move(o.w * 0.3, 80, { steps: 8 });
          await p.mouse.up();
        }
        await p.dorme(650);
      }
      await ate(p, () => !document.querySelector('.onb input[type=text]').closest('[inert]'));
      await p.dorme(500);
      await q.scrollIntoViewIfNeeded();
      o.toque ? await q.tap() : await q.click();
      f.certo(d + ': aceita foco', await q.evaluate(e => document.activeElement === e));
      await p.keyboard.type('José Ana', { delay: 8 });
      f.certo(d + ': escreve', (await q.inputValue()) === 'José Ana', await q.inputValue());
      for (let i = 0; i < 4; i++) await p.keyboard.press('Backspace');
      f.certo(d + ': apaga', (await q.inputValue()) === 'José', await q.inputValue());
      f.certo(d + ': texto selecionável (Safari)', (await q.evaluate(e => getComputedStyle(e).webkitUserSelect)) === 'text');
      if (via === 'pular') await p.keyboard.press('Enter');
      else await p.locator('.onb footer .btn.go').click();
      await ate(p, () => document.querySelector('.me b'));
      f.certo(d + ': confirma', (await p.evaluate(k => JSON.parse(localStorage.getItem(k)).name, 'toke:v1')) === 'José');
      /* o mesmo campo no perfil */
      if (via === 'pular') {
        await p.evaluate(() => (location.hash = 'perfil'));
        await p.getByText('Editar nome e avatar').click();
        const e = p.locator('.sheet input[type=text]');
        await e.click();
        await p.keyboard.press('End');
        await p.keyboard.type(' Lia');
        await p.keyboard.press('Enter');
        await p.dorme(400);
        f.certo(d + ': edita no perfil', (await p.evaluate(() => DB.name)) === 'José Lia', await p.evaluate(() => DB.name));
      }
      f.pagina(p);
      await p.fecha();
    }
};
/* Ilustração das boas-vindas: o polegar nunca encosta no título e a cena não salta */
async function regua(b, f) {
  for (const [w, h] of [[320, 568], [360, 560], [360, 740], [375, 553], [390, 664], [412, 915], [430, 932], [667, 375], [844, 390], [768, 1024]]) {
    const p = await abre(b, { w, h, toque: true, db: null });
    for (let i = 0; i < 2; i++) await p.locator('.onb footer .btn.go').click();
    await p.dorme(200);
    const r = await p.evaluate(() => {
      const s = document.querySelectorAll('.onb .view>section')[2],
        t = s.querySelector('h1').getBoundingClientRect(),
        c = s.querySelector('.scene'),
        i = s.querySelector('input'),
        alt = new Set();
      let salto = 0,
        a;
      for (let v = 0; v <= 200; v++) {
        i.value = v;
        i.dispatchEvent(new Event('input'));
        c.hora(v);
        const n = [...c.querySelectorAll('*')].flatMap(e => ['stop-color', 'fill', 'opacity', 'transform'].map(k => e.getAttribute(k) || '')).join(' ').match(/-?\d+(\.\d+)?/g).map(Number);
        if (a) salto = Math.max(salto, ...n.map((x, j) => Math.abs(x - a[j])));
        a = n;
        alt.add(Math.round(i.getBoundingClientRect().top));
      }
      const g = i.getBoundingClientRect(),
        lado = t.left > g.right;
      return { folga: lado ? 99 : Math.round(t.top - (g.top + g.height / 2 + 21)), salto, alturas: alt.size };
    });
    f.certo(`${w}×${h}: folga entre o polegar e o título`, r.folga >= 16, r);
    f.certo(`${w}×${h}: a cena muda sem salto`, r.salto <= 4, r);
    f.certo(`${w}×${h}: o trilho não sai do lugar`, r.alturas === 1, r);
    await p.fecha();
  }
}
const lista = [
  ['campo do nome, celular', nome('celular', { w: 390, h: 664, toque: true })],
  ['campo do nome, celular baixo', nome('celular baixo', { w: 360, h: 560, toque: true })],
  ['campo do nome, notebook', nome('notebook', { w: 1366, h: 640 })],
  ['régua das boas-vindas', regua],
  ['retomar a missão', missao],
  ...[0, 1, 2, 3].map(i => [`retomar cada cartão, parte ${i + 1}`, (b, f) => cartoes(b, f, { parte: i, de: 4, vezes: 7, semente: 91 })]),
  ...[0, 1].map(i => [`recarregar no meio do cartão, parte ${i + 1}`, (b, f) => cartoes(b, f, { parte: i, de: 6, vezes: 6, semente: 303, recarrega: true })])
];
module.exports = Object.assign(lista, { cartoes, foto, mexe });
if (require.main === module)
  (async () => {
    const { chromium, Ficha } = require('./base');
    const A = Object.fromEntries(process.argv.slice(2).map(x => x.split('=')));
    const b = await chromium.launch(),
      n = +(A.n || 4);
    const F = await Promise.all(
      [...Array(n).keys()].map(async parte => {
        const f = new Ficha('retoma ' + parte);
        await cartoes(b, f, { parte, de: n, calmo: A.calmo !== '0', recarrega: A.recarrega === '1', so: A.so, vezes: +(A.vezes || 5), semente: +(A.semente || 5), turbo: +(A.turbo || 8) }).catch(e => f.falhas.push('parou: ' + e.message.split('\n')[0]));
        return f;
      })
    );
    F.forEach(f => f.falhas.forEach(x => console.log('- ' + x)));
    console.log(F.reduce((s, f) => s + f.ok, 0) + ' certas, ' + F.reduce((s, f) => s + f.falhas.length, 0) + ' falhas');
    await b.close();
  })();
