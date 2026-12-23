/* O curso como uma pessoa usa: toque duplo, voltar no meio, tela girada, letra grande, memória cheia, resposta errada. */
const B = require('./base'),
  resolve = require('./resolve'),
  { olha } = require('../walk');
const REAL = { calmo: false },
  CEL = { calmo: false, toque: true };
const roda = (p, fn, a) => p.evaluate(`(${fn})(${JSON.stringify(a) || ''})`);
const h2 = p => p.evaluate(() => (document.querySelector('.lesson .lbody:not([inert]) h2') || {}).textContent || '');
const salvo = p => p.evaluate(k => JSON.parse(localStorage.getItem(k) || '{}'), B.KEY);
const acha = (p, w) => p.evaluate(w => LESSONS.flatMap(l => l.cards.map((c, k) => [l.id, k, c.w])).filter(x => x[2] === w), w);
/* leva o cartão atual até concluído e com o botão em "Continuar" */
const resolvido = async (p, id, k) => {
  await roda(p, resolve, { id, k });
  await p.evaluate(async () => {
    const b = document.querySelector('.lesson .main');
    for (let i = 0; i < 40 && b.textContent !== 'Continuar'; i++) {
      if (b.textContent === 'Ver a ideia') document.querySelector('.after').scrollIntoView({ block: 'end' });
      await new Promise(r => setTimeout(r, 50));
    }
  });
};

async function toqueDuplo(b, f) {
  const p = await B.abre(b, { ...CEL, extra: { permissions: ['clipboard-read', 'clipboard-write'] } });
  const duplo = async (sel, espera = 700) => {
    const [x, y] = await B.centro(p.locator(sel).first());
    await p.dedo.toca(x, y, 2, 120);
    await p.dorme(espera);
  };
  const T = await p.evaluate(() => LESSONS.find(l => l.id === 'm1-surgiu').cards.map(c => c.t));
  await B.vai(p, 'm1-oque');
  await p.dorme(400);
  const ab = await h2(p);
  await duplo('.lesson .main');
  const esperado = await p.evaluate(() => {
    const l = LESSONS.find(l => l.id === 'm1-oque');
    return l.m.abre ? l.t : l.cards[0].t;
  });
  f.certo('toque duplo na abertura avança uma tela só', (await h2(p)) === esperado, `de “${ab}” foi para “${await h2(p)}”`);
  await B.cartao(p, 'm1-surgiu', 1);
  await resolvido(p, 'm1-surgiu', 1);
  await duplo('.lesson .main');
  f.certo('toque duplo em “Continuar” não pula o cartão seguinte', (await h2(p)) === T[2], await h2(p));
  await B.cartao(p, 'm1-surgiu', 3);
  await p.dorme(400);
  await duplo('.lesson .main');
  f.certo('toque duplo em “Concluir lição” para na tela de conclusão', await p.locator('.fin').count(), await p.evaluate(() => location.hash));
  await B.vai(p, 'recursos');
  await p.dorme(300);
  await duplo('.res .btn', 900);
  f.certo('toque duplo em “Copiar” deixa a folha aberta', (await p.locator('.sheet').count()) === 1, (await p.locator('.sheet').count()) + ' folhas');
  await p.keyboard.press('Escape');
  await p.dorme(500);
  f.certo('uma folha por vez', !(await p.locator('.sheet').count()));
  /* avaliação verdadeiro ou falso: o segundo toque não pode engolir a explicação */
  const vf = await p.evaluate(() => COURSE.flatMap(m => m.quiz.map((q, i) => [m.id, i, q.w])).find(x => x[2] === 'vf'));
  if (vf) {
    await B.vai(p, vf[0] + '-quiz');
    for (let i = 0; i < vf[1]; i++) {
      await roda(p, resolve, { id: vf[0] + '-quiz', k: i, q: true });
      await p.dorme(450);
      await p.locator('.lesson .main').tap();
    }
    await p.dorme(500);
    await p.locator('.stage .two .btn').first().scrollIntoViewIfNeeded();
    await duplo('.stage .two .btn');
    f.certo('toque duplo em “Verdadeiro” mostra a explicação', await p.locator('.stage .fb.y, .stage .fb.n').count());
  }
  const dk = (await acha(p, 'deck'))[0];
  if (dk) {
    await B.cartao(p, dk[0], dk[1]);
    await p.dorme(400);
    await p.locator('.stage .row .btn').first().scrollIntoViewIfNeeded();
    await duplo('.stage .row .btn', 500);
    f.certo('toque duplo no baralho responde uma carta só', /(^|\D)2 de \d/.test(await p.textContent('.stage .row')), await p.textContent('.stage .row'));
  }
  f.pagina(p);
  await p.fecha();
}

async function sairNoMeio(b, f) {
  /* relógio 8 vezes mais rápido: 600 ms aqui valem quase 5 s do curso */
  const p = await B.abre(b, { ...REAL, w: 1000, h: 800, turbo: 8 });
  /* todo brinquedo que conclui com atraso: aciona, pula na hora e vê se o cartão seguinte foi creditado sozinho */
  const alvos = await p.evaluate(() =>
    LESSONS.flatMap(l => l.cards.map((c, k) => [l.id, k, typeof c.w === 'function' && /setTimeout|setInterval|requestAnimationFrame/.test(c.w.toString()), k < l.cards.length - 1])).filter(x => x[2])
  );
  for (const [id, k] of alvos) {
    await B.cartao(p, id, k);
    const r = await p.evaluate(
      async ({ id, k }) => {
        const dorme = window.__dorme,
          real = document.querySelector('.stage');
        const mexe = () => real.querySelectorAll('.btn').forEach(x => /Zerar|Recome|Original/.test(x.textContent) || x.disabled || x.click());
        mexe();
        for (const s of real.querySelectorAll('.seg')) [...s.children].slice(0, 2).forEach(x => x.click());
        const pronto = () => real.isConnected && real.parentElement.querySelector('.after');
        /* deixa a um passo do fim quando dá para fazer isso rápido */
        for (let i = 0; i < 4 && !pronto(); i++) {
          await dorme(15);
          if (i === 2) mexe();
        }
        if (pronto()) return 'concluiu cedo';
        const antes = JSON.stringify(DB.cards[id].filter(x => x !== k));
        document.querySelector('.lesson .main').click();
        const rotulo = document.querySelector('.lesson .main').textContent;
        await dorme(600);
        const agora = JSON.stringify(DB.cards[id].filter(x => x !== k));
        return agora !== antes ? `de ${antes} para ${agora}, botão “${rotulo}” virou “${document.querySelector('.lesson .main').textContent}”` : '';
      },
      { id, k }
    );
    if (r !== 'concluiu cedo') f.certo(`${id}#${k + 1}: pular no meio da animação não credita o cartão seguinte`, !r, r);
  }
  f.pagina(p);
  await p.fecha();
}

/* O caso que prova o defeito anterior sem depender de acaso: um brinquedo de teste que conclui 300 ms depois */
async function conclusaoAtrasada(b, f) {
  const p = await B.abre(b, REAL);
  const r = await p.evaluate(async () => {
    const l = LESSONS.find(l => l.cards.length > 2 && l.id !== 'm1-oque'),
      w = l.cards[0].w,
      dorme = window.__dorme;
    l.cards[0].w = (el, done) => setTimeout(done, 300);
    DB.cards[l.id] = [];
    delete DB.meio[l.id];
    location.hash = l.id;
    await dorme(100);
    while (document.querySelector('.lesson .lbody:not([inert]) .card.ler')) document.querySelector('.lesson .main').click();
    document.querySelector('.lesson .main').click();
    const antes = JSON.stringify(DB.cards[l.id].filter(x => x));
    await dorme(700);
    l.cards[0].w = w;
    return [antes, JSON.stringify(DB.cards[l.id].filter(x => x)), document.querySelector('.lesson .main').textContent];
  });
  f.certo('conclusão que chega depois do “Pular” não vale para o cartão seguinte', r[0] === r[1] && r[2] === 'Pular por agora', `antes ${r[0]}, depois ${r[1]}, botão “${r[2]}”`);
  await p.fecha();
}

async function voltar(b, f) {
  const p = await B.abre(b, REAL);
  await p.locator('[data-t=recursos]').click();
  await p.locator('.res .btn').first().click();
  await p.waitForSelector('.sheet');
  await p.goBack();
  f.certo('voltar com a folha aberta fecha a folha', await B.ate(p, () => !document.querySelector('.sheet'), null, 1200));
  await p.evaluate(() => document.querySelectorAll('.sheet,.scrim').forEach(x => x.remove()));
  await B.vai(p, 'recursos');
  await B.vai(p, 'perfil');
  await p.locator('.btn', { hasText: 'Rever o tutorial' }).click();
  await p.dorme(300);
  await p.goBack();
  f.certo('voltar com o tutorial aberto fecha o tutorial', await B.ate(p, () => !document.querySelector('.onb') && !app.inert, null, 1200));
  await p.evaluate(() => {
    document.querySelectorAll('.onb').forEach(x => x.remove());
    app.inert = false;
  });
  await B.vai(p, 'trilha');
  await B.vai(p, 'm1-surgiu');
  await p.goBack();
  f.certo('voltar sai da lição', await B.ate(p, () => !document.querySelector('.lesson')));
  await p.goForward();
  f.certo('avançar reabre a lição', await B.ate(p, () => document.querySelector('.lesson .lbody:not([inert]) h2')));
  await p.locator('.lesson header .ico').click();
  await B.ate(p, () => !document.querySelector('.lesson'));
  await p.goBack().catch(() => {});
  await p.dorme(200);
  f.certo('depois do X, voltar não reabre a lição fechada', !(await p.locator('.lesson').count()), await p.evaluate(() => location.hash));
  f.pagina(p);
  await p.fecha();
  for (const x of ['%', '%E0%A4%A', 'nao-existe', 'm9-x', '<img src=x>', 'trilha?x=1']) {
    const q = await B.abre(b, { hash: x });
    f.certo(`endereço #${x} abre alguma tela`, (await q.evaluate(() => (document.querySelector('main') || {}).childElementCount)) > 0, q.erros[0]);
    await q.fecha();
  }
}

async function recarregar(b, f) {
  /* por http: em file:// o Chromium recarrega às vezes antes de gravar o localStorage */
  const s = await B.servidor();
  const p = await B.abre(b, { turbo: 4, url: s.url, extra: { serviceWorkers: 'block' } });
  const rec = async (onde, fn) => {
    await p.reload();
    f.certo(`recarregar ${onde}`, await B.ate(p, fn));
  };
  const L = 'm1-oque';
  await B.vai(p, L);
  await rec('na capa do módulo', () => document.querySelector('.lesson .ler'));
  await p.locator('.lesson .main').click();
  await rec('na abertura da lição', () => document.querySelector('.lesson .lbody:not([inert]) h2'));
  await B.cartao(p, L, 1);
  const t = await h2(p);
  await p.reload();
  await B.ate(p, () => document.querySelector('.lesson .lbody:not([inert]) h2'));
  f.certo('recarregar no cartão 2 volta ao cartão 2', (await h2(p)) === t, await h2(p));
  await B.cartao(p, L, 3);
  await rec('no fechamento', () => document.querySelector('.lesson .main').textContent === 'Concluir lição');
  await p.locator('.lesson .main').click();
  const x = (await salvo(p)).xp;
  await rec('na tela de conclusão', () => document.querySelector('.lesson .lbody:not([inert]) h2'));
  f.certo('recarregar não paga duas vezes', (await salvo(p)).xp === x);
  await B.vai(p, 'm1-quiz');
  await roda(p, resolve, { id: 'm1-quiz', k: 0, q: true });
  await rec('no meio da avaliação', () => document.querySelector('.lesson .lbody:not([inert]) .stage'));
  for (const a of ['recursos', 'fontes', 'perfil']) {
    await B.vai(p, a);
    await rec(`em ${a}`, () => document.querySelector('main').childElementCount);
  }
  f.pagina(p);
  await p.fecha();
  s.fecha();
}

async function errar(b, f) {
  const p = await B.abre(b, { turbo: 6 });
  for (const [id, n] of await p.evaluate(() => COURSE.map(m => [m.id, m.quiz.length]))) {
    await B.vai(p, id + '-quiz');
    let erros = 0;
    for (let k = 0; k < n; k++) {
      const r = await p.evaluate(
        async ({ id, k }) => {
          const q = COURSE.find(m => m.id === id).quiz[k],
            d = q.d,
            S = document.querySelector('.stage'),
            $$ = s => [...S.querySelectorAll(s)],
            dorme = window.__dorme;
          let n = 0;
          const F = {
            async mcq() {
              for (let i = 0; i < d.o.length; i++)
                if (!d.o[i][1]) {
                  $$('.qopt')[i].click();
                  $$('.qopt')[i].click();
                  n++;
                }
            },
            async sort() {
              const c = $$('.chip')[0];
              c.click();
              $$('.zone').find(z => z.dataset.z !== c.dataset.z).click();
              n++;
            },
            async order() {
              $$('.row .btn').pop().click();
              n++;
            },
            async gaps() {
              const z = $$('.gap')[0];
              $$('.chip').find(c => c.dataset.a !== z.dataset.a).click();
              z.click();
              n++;
            },
            async hunt() {
              const l = [...d.text.matchAll(/\{[^|}]+\|([^|}]+)\|/g)].map(x => x[1]),
                i = l.indexOf('k');
              if (i >= 0) {
                $$('.hunt [role=button]')[i].click();
                n++;
              }
            },
            async pairs() {
              const a = $$('.pairs .chip')[0];
              a.click();
              $$('.pairs .chip').find((y, i) => i % 2 && y.dataset.i !== a.dataset.i).click();
              n++;
            },
            async vf() {}
          };
          await F[q.w]();
          await dorme(20);
          const t = S.textContent;
          return { n, w: q.w, fb: q.w === 'vf' || !!S.querySelector('.fb.n') || (q.w === 'hunt' && !!S.querySelector('.good')), preso: document.querySelector('.lesson .main').classList.contains('go'), t: t.slice(-80) };
        },
        { id, k }
      );
      erros += r.n;
      f.certo(`${id} pergunta ${k + 1}: erro recebe explicação`, r.fb, r.t);
      f.certo(`${id} pergunta ${k + 1}: errar não conclui`, !r.preso);
      f.certo(`${id} pergunta ${k + 1}: dá para acertar depois de errar`, !(await roda(p, resolve, { id: id + '-quiz', k, q: true })), r.w);
      await p.locator('.lesson .main').click();
    }
    const fim = await B.ate(p, () => document.querySelector('.fin'));
    const best = await p.evaluate(i => (DB.quiz[i] || {}).best, id);
    f.certo(`${id}: conta os ${erros} erros cometidos`, fim && best === erros, `registrou ${best}`);
    if (erros) f.certo(`${id}: conta o que aconteceu na conclusão`, new RegExp(`\\b${erros}\\b`).test(await p.textContent('.fin p')), await p.textContent('.fin p'));
  }
  f.pagina(p);
  await p.fecha();
}

async function pontos(b, f) {
  const p = await B.abre(b);
  await B.cartao(p, 'm1-surgiu', 0);
  for (let i = 0; i < 6 && !(await p.locator('.fin').count()); i++) await p.locator('.lesson .main').click();
  const diz = parseInt(await p.textContent('.fin .pill.pts').catch(() => '0')),
    deu = (await salvo(p)).xp;
  f.certo('pontos anunciados iguais aos ganhos quando se pula tudo', diz === deu, `anuncia ${diz}, soma ${deu}`);
  const barra = await p.evaluate(() => {
    const s = document.querySelector('.lesson [role=progressbar]');
    return s ? [+s.getAttribute('aria-valuenow'), +s.getAttribute('aria-valuemax')] : [0, 0];
  });
  await B.vai(p, 'm1-oque');
  for (let i = 0; i < 9 && !(await p.locator('.fin').count()); i++) await p.locator('.lesson .main').click();
  const b2 = await p.evaluate(() => {
    const s = document.querySelector('.lesson [role=progressbar]');
    return s ? [+s.getAttribute('aria-valuenow'), +s.getAttribute('aria-valuemax')] : [0, 0];
  });
  f.certo('barra de progresso não passa do máximo', barra[0] <= barra[1] && b2[0] <= b2[1], [barra, b2]);
  /* chamada da avaliação diz o número certo de perguntas */
  for (const [id, n] of await p.evaluate(() => COURSE.map(m => [m.id, m.quiz.length]))) {
    await p.evaluate(id => {
      LESSONS.forEach(l => (DB.done[l.id] = '2026-01-01'));
      COURSE.forEach(m => (m.id === id ? delete DB.quiz[m.id] : (DB.quiz[m.id] = { best: 0 })));
      go('trilha');
    }, id);
    await p.dorme(40);
    const t = await p.textContent('.cont p');
    f.certo(`${id}: trilha anuncia ${n} pergunta(s)`, n === 1 ? !/Duas perguntas/i.test(t) : !/Uma pergunta/i.test(t), t);
  }
  f.pagina(p);
  await p.fecha();
}

async function girar(b, f) {
  /* um cartão de cada formato, em pé, deitado e de volta */
  const p = await B.abre(b, { toque: true });
  const l = await p.evaluate(() => {
    const vistos = new Set(),
      r = [];
    for (const l of LESSONS)
      l.cards.forEach((c, k) => {
        const n = typeof c.w === 'string' ? c.w : /cv\(|canvas/.test(c.w.toString()) ? 'canvas' : /scene\(/.test(c.w.toString()) ? 'cena' : 'livre';
        if (!vistos.has(n)) vistos.add(n), r.push([l.id, k, n]);
      });
    return r;
  });
  for (const [id, k, n] of l) {
    await p.setViewportSize({ width: 390, height: 844 });
    await B.cartao(p, id, k);
    for (const [w, h] of [[844, 390], [390, 844]]) {
      await p.setViewportSize({ width: w, height: h });
      await p.dorme(60);
      (await p.evaluate(olha)).forEach(x => f.certo(`${id}#${k + 1} (${n}) girado para ${w}x${h}`, false, x));
      f.ok++;
    }
  }
  f.pagina(p);
  await p.fecha();
  for (const [w, h] of [[768, 1024], [1024, 768]]) {
    const q = await B.abre(b, { w, h, toque: true, calmo: false, hash: 'recursos' });
    await q.locator('.res .btn').first().tap();
    await q.dorme(600);
    await q.setViewportSize({ width: h, height: w });
    await q.dorme(600);
    const r = await q.evaluate(() => {
      const r = document.querySelector('.sheet').getBoundingClientRect();
      return [r.left, r.top, r.right, r.bottom, innerWidth, innerHeight].map(Math.round);
    });
    f.certo(`folha aberta e tablet girado de ${w} para ${h}: continua na tela`, r[0] >= -1 && r[1] >= -1 && r[2] <= r[4] + 1 && r[3] <= r[5] + 1, r);
    await q.fecha();
  }
  const t = await B.abre(b, { db: null, toque: true, calmo: false });
  await t.locator('.onb footer .btn.go').tap();
  await t.dorme(500);
  await t.setViewportSize({ width: 844, height: 390 });
  await t.dorme(300);
  const o = await t.evaluate(() => {
    const s = [...document.querySelectorAll('.view > section')].filter(x => getComputedStyle(x).visibility === 'visible').map(x => Math.round(x.getBoundingClientRect().left)),
      g = document.querySelector('.onb footer .btn.go').getBoundingClientRect();
    return { s, botao: g.bottom <= innerHeight };
  });
  f.certo('boas-vindas girada mostra uma tela inteira e o botão', o.s.length === 1 && o.s[0] === 0 && o.botao, o);
  f.pagina(t);
  await t.fecha();
}

async function letraGrande(b, f) {
  const k2 = c => c.addInitScript(() => document.addEventListener('DOMContentLoaded', () => (document.documentElement.style.fontSize = '32px')));
  const p = await B.abre(b, { toque: true, antes: k2, db: { ...B.BASE, done: { 'm1-oque': '2026-01-01' } } });
  const mede = async (onde, sel) => {
    const r = await p.evaluate(sel => {
      const m = document.querySelector('main'),
        o = [];
      if (m.scrollWidth > m.clientWidth + 1) o.push(`rolagem lateral de ${m.scrollWidth - m.clientWidth} px`);
      const cx = [...document.querySelectorAll(sel)].filter(e => !e.closest('details:not([open])') || e.closest('summary')).map(e => [e, e.getBoundingClientRect()]).filter(x => x[1].width);
      for (let i = 0; i < cx.length; i++)
        for (let j = i + 1; j < cx.length; j++) {
          const [a, A] = cx[i],
            [c, C] = cx[j];
          if (a.contains(c) || c.contains(a)) continue;
          const x = Math.min(A.right, C.right) - Math.max(A.left, C.left),
            y = Math.min(A.bottom, C.bottom) - Math.max(A.top, C.top);
          if (x > 6 && y > 6) o.push(`“${a.textContent.trim().slice(0, 24)}” sobre “${c.textContent.trim().slice(0, 24)}” (${Math.round(y)} px)`);
        }
      return o;
    }, sel);
    f.certo(`letra em 200%: ${onde}`, !r.length, r.slice(0, 3).join('; ') + (r.length > 3 ? ` e mais ${r.length - 3}` : ''));
  };
  await mede('trilha sem sobreposição', '.node .k, .node .n, .mod > header');
  await mede('barra de abas', 'nav.tabs button');
  for (const a of ['recursos', 'fontes', 'perfil']) {
    await B.vai(p, a);
    await mede(a, 'main h1, main h2, main h3, main .btn');
  }
  const dk = await acha(p, 'deck');
  for (const [id, k] of dk) {
    await B.cartao(p, id, k);
    const r = await p.evaluate(() => {
      const c = [...document.querySelectorAll('.deck .c')].pop(),
        t = c.lastElementChild.getBoundingClientRect(),
        q = c.getBoundingClientRect();
      return [Math.round(q.top - t.top), Math.round(t.bottom - q.bottom)];
    });
    f.certo(`letra em 200%: carta do baralho em ${id}#${k + 1} cabe`, r[0] <= 0 && r[1] <= 0, `passa ${Math.max(...r)} px`);
  }
  f.pagina(p);
  await p.fecha();
  const q = await B.abre(b, { toque: true, db: null, antes: k2 });
  for (let i = 0; i < 6; i++) {
    await B.ate(q, () => [...document.querySelectorAll('.view > section')].some(x => getComputedStyle(x).visibility === 'visible'));
    const r = await q.evaluate(() => {
      const s = [...document.querySelectorAll('.view > section')].find(x => getComputedStyle(x).visibility === 'visible'),
        o = [...document.querySelectorAll('.onb footer .btn')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect());
      s.scrollTop = 1e5;
      const u = s.lastElementChild.getBoundingClientRect(),
        v = document.querySelector('.view').getBoundingClientRect();
      s.scrollTop = 0;
      const topo = s.firstElementChild.getBoundingClientRect().top - v.top;
      return { fim: Math.round(u.bottom - v.bottom), topo: Math.round(topo), botoes: o.every(x => x.right <= innerWidth + 1 && x.left >= -1 && x.bottom <= innerHeight + 1), altura: Math.round(v.height) };
    });
    f.certo(`letra em 200%: boas-vindas ${i + 1} é alcançável por inteiro`, r.fim <= 1 && r.topo >= -1 && r.botoes && r.altura > 200, r);
    if (i < 5) await q.locator('.onb footer .btn.go').click();
  }
  await q.fecha();
}

async function armazenamento(b, f) {
  /* bloqueado por completo (janela privada antiga, quadro sem permissão) */
  const p = await B.abre(b, {
    db: null,
    antes: c =>
      c.addInitScript(() =>
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw new DOMException('bloqueado', 'SecurityError');
          }
        })
      )
  });
  await p.locator('.onb header .btn').click();
  await p.fill('.onb input[type=text]', 'Ana');
  await p.locator('.onb footer .btn.go').click();
  await B.vai(p, 'm1-surgiu');
  f.certo('armazenamento bloqueado: o curso funciona', await p.locator('.lesson .lbody:not([inert]) h2').count());
  await B.vai(p, 'perfil');
  const avisa = /n[ãa]o (est[áa]|ser[áa]|vai|consegu|foi|d[áa]|fica)[^.]{0,60}(salv|guard)/i;
  f.certo('armazenamento bloqueado: a pessoa é avisada', avisa.test(await p.textContent('body')), 'nenhum aviso na tela');
  f.pagina(p);
  await p.fecha();
  /* cheio: lê, mas não grava */
  const q = await B.abre(b, {
    antes: c =>
      c.addInitScript(() => {
        const s = Storage.prototype.setItem;
        let n = 0;
        Storage.prototype.setItem = function (k, v) {
          if (n++ < 1) return s.call(this, k, v);
          throw new DOMException('cheio', 'QuotaExceededError');
        };
      })
  });
  await B.cartao(q, 'm1-surgiu', 3);
  await q.locator('.lesson .main').click();
  f.certo('armazenamento cheio: a lição conclui na tela', await q.locator('.fin').count());
  f.certo('armazenamento cheio: a pessoa é avisada', avisa.test(await q.textContent('body')), 'progresso some ao recarregar, sem nenhum aviso');
  f.pagina(q);
  await q.fecha();
  /* registro estragado */
  for (const [n, db] of [
    ['texto cortado', '{"name":"A'],
    ['nulo', 'null'],
    ['número', '5'],
    ['sem listas', '{"name":"Ana"}'],
    ['dias nulos', '{"name":"Ana","days":null}'],
    ['feitas nulas', '{"name":"Ana","done":null,"quiz":null,"cards":null,"copied":null}'],
    ['avatar inexistente', '{"name":"Ana","av":99}']
  ]) {
    const r = await B.abre(b, { db });
    f.certo(`registro estragado (${n}): abre`, !r.erros.length && (await r.evaluate(() => (document.querySelector('main') || {}).childElementCount)) > 0, r.erros[0]);
    await r.fecha();
  }
  /* duas abas (ou aba e aplicativo instalado) abertas ao mesmo tempo */
  const s = await B.servidor(),
    a = await B.abre(b, { url: s.url, extra: { serviceWorkers: 'block' } }),
    c = await a.context().newPage();
  await c.goto(s.url);
  const dorme = ms => new Promise(r => setTimeout(r, ms));
  await a.evaluate(() => {
    DB.done['m1-oque'] = today();
    gain(60);
  });
  await dorme(150);
  await c.evaluate(() => {
    DB.done['m1-surgiu'] = today();
    gain(60);
  });
  const d = await salvo(a);
  f.certo('duas abas abertas: uma não apaga o progresso da outra', d.done['m1-oque'] && d.done['m1-surgiu'] && d.xp === 120, `ficou só ${Object.keys(d.done).join(', ')} com ${d.xp} pontos`);
  await a.fecha();
  s.fecha();
}

async function nomes(b, f) {
  for (const nome of ['WWWWWWWWWWWWWWWWWWWWWWWW', '<img src=x onerror=a()>', 'Maria Aparecida Conceição'.slice(0, 24)])
    for (const [w, h] of [[360, 740], [1280, 800]]) {
      const p = await B.abre(b, { w, h, db: { ...B.BASE, name: nome, xp: 123456 } });
      await p.evaluate(() => {
        STEPS.forEach(s => (s.q ? (DB.quiz[s.m.id] = { best: 0 }) : (DB.done[s.id] = '2026-01-01')));
        save();
      });
      for (const t of ['trilha', 'perfil']) {
        await p.evaluate(t => go(t), t);
        await p.dorme(60);
        const r = await p.evaluate(() => {
          const m = document.querySelector('main'),
            o = [...m.querySelectorAll('.top *, .cont *, .hero *, .diplo *')].filter(e => !e.closest('svg') && e.getBoundingClientRect().right > innerWidth + 1);
          return { lado: m.scrollWidth - m.clientWidth, fora: o.map(e => e.className || e.tagName).slice(0, 3), img: m.querySelectorAll('img:not([src^="data:image/"])').length };
        });
        f.certo(`nome “${nome.slice(0, 12)}…” em ${t}, ${w} px`, r.lado <= 0 && !r.fora.length && !r.img, r);
      }
      f.pagina(p);
      await p.fecha();
    }
}

async function copiaBloqueada(b, f) {
  const p = await B.abre(b, {
    hash: 'recursos',
    antes: c =>
      c.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('não')) } });
        document.execCommand = () => false;
      })
  });
  await p.locator('.res .btn').first().click();
  await p.waitForSelector('.sheet textarea');
  f.certo('cópia bloqueada: texto inteiro selecionado para copiar à mão', await B.ate(p, () => {
    const a = document.querySelector('.sheet textarea');
    return document.activeElement === a && a.value === RES[0].c && a.selectionEnd - a.selectionStart === a.value.length;
  }));
  f.certo('cópia bloqueada: não conta como copiado', !(await salvo(p)).copied?.length);
  await p.keyboard.press('Escape');
  await B.ate(p, () => !document.querySelector('.sheet'));
  await B.vai(p, 'perfil');
  await p.locator('.btn', { hasText: 'Levar para' }).click();
  await p.locator('.sheet .btn', { hasText: 'Copiar' }).click();
  f.certo('cópia bloqueada: código aparece no campo', await B.ate(p, () => document.querySelector('.sheet textarea').value === enc()));
  f.pagina(p);
  await p.fecha();
}

async function dedoNaTela(b, f) {
  const p = await B.abre(b, { ...CEL, w: 360, h: 640 });
  const rola = () => p.evaluate(() => Math.round(document.querySelector('.lbody').scrollTop));
  /* listas de ordenar e pares ocupam a largura toda: dá para rolar a página com o dedo sobre elas? */
  for (const [w, sel] of [['order', '.ord'], ['pairs', '.pairs']]) {
    const l = (await acha(p, w))[0];
    if (l) await B.cartao(p, l[0], l[1]);
    else {
      const q = await p.evaluate(w => COURSE.flatMap(m => m.quiz.map((q, i) => [m.id, i, q.w])).find(x => x[2] === w), w);
      if (!q || q[1]) continue;
      await B.vai(p, q[0] + '-quiz');
    }
    await p.dorme(450);
    const r = await p.evaluate(sel => {
      const e = document.querySelector(sel),
        c = document.querySelector('.lbody');
      e.scrollIntoView({ block: 'start' });
      return { alto: e.offsetHeight, janela: c.clientHeight, resta: c.scrollHeight - c.clientHeight - c.scrollTop };
    }, sel);
    if (r.resta < 40) continue;
    const a = await rola();
    /* no meio da linha, longe da alça da esquerda */
    await p.dedo.arrasta(190, 400, 0, -220, { n: 14 });
    await p.dorme(500);
    f.certo(`rolar a página com o dedo sobre ${w === 'order' ? 'a lista de ordenar' : 'os pares'}`, (await rola()) > a + 40, `rolagem ficou em ${await rola()} px; a lista tem ${r.alto} px e a área visível ${r.janela}`);
  }
  /* arrastar peça para um destino abaixo da dobra: segurar na borda precisa rolar */
  const st = (await acha(p, 'sort'))[0];
  await B.cartao(p, st[0], st[1]);
  await p.dorme(450);
  await p.evaluate(() => document.querySelector('.stage > .chips').scrollIntoView({ block: 'start' }));
  const [x, y] = await B.centro(p.locator('.stage > .chips .chip').first()),
    base = await p.evaluate(() => document.querySelector('.lbody').getBoundingClientRect().bottom),
    a = await rola();
  await p.dedo.arrasta(x, y, 0, base - 20 - y, { n: 10, solta: false });
  const b0 = await rola();
  await p.dorme(900);
  const c0 = await rola();
  f.certo('peça segurada na borda de baixo continua rolando a página', c0 > b0 + 60, `rolou ${b0 - a} px durante o movimento e ${c0 - b0} px parada`);
  const desvio = await p.evaluate(
    ([x, y]) => {
      const c = document.querySelector('.chip.dragging');
      if (!c) return null;
      const r = c.getBoundingClientRect();
      return Math.round(Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y));
    },
    [x, base - 20]
  );
  f.certo('peça arrastada fica sob o dedo enquanto a página rola', desvio != null && desvio < 40, desvio == null ? 'sem peça em arraste' : `${desvio} px de distância`);
  await p.dedo.solta();
  f.pagina(p);
  await p.fecha();
  /* cortina: pegar no meio do embalo */
  const wp = await B.abre(b, REAL),
    w = (await acha(wp, 'wipe'))[0];
  if (w) {
    await B.cartao(wp, w[0], w[1]);
    await wp.dorme(450);
    await wp.locator('.wipe').scrollIntoViewIfNeeded();
    await wp.locator('.stage .btn').first().scrollIntoViewIfNeeded();
    const q = await wp.locator('.wipe').boundingBox(),
      X = () => wp.evaluate(() => parseFloat(document.querySelector('.wipe').style.getPropertyValue('--x') || 55));
    await wp.locator('.stage .btn').first().click();
    await wp.dorme(50);
    await wp.mouse.move(q.x + q.width * 0.5, q.y + 60);
    await wp.mouse.down();
    const v = [];
    for (let i = 1; i <= 18; i++) {
      await wp.mouse.move(q.x + q.width * 0.5 - i * 2, q.y + 60);
      await wp.dorme(16);
      v.push(Math.round(await X()));
    }
    await wp.mouse.up();
    const pulo = Math.max(...v.slice(1).map((n, i) => Math.abs(n - v[i])));
    f.certo('cortina agarrada no meio do movimento obedece à mão', pulo < 12 && v[17] <= v[1], v.join(' '));
  }
  await wp.fecha();
}

module.exports = [
  ['toque duplo', toqueDuplo],
  ['pular no meio da animação', sairNoMeio],
  ['conclusão atrasada', conclusaoAtrasada],
  ['voltar e avançar', voltar],
  ['recarregar', recarregar],
  ['avaliações errando', errar],
  ['pontos e progresso', pontos],
  ['girar a tela', girar],
  ['letra em 200%', letraGrande],
  ['armazenamento', armazenamento],
  ['nomes difíceis', nomes],
  ['cópia bloqueada', copiaBloqueada],
  ['dedo na tela', dedoNaTela]
];
