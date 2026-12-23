/* Personagens 3D, acessórios, retrato e desempenho: o que roda, o que descansa, o que fica guardado. */
const B = require('./base');
const eu = p => p.evaluate(k => JSON.parse(localStorage.getItem(k) || '{}'), B.KEY);
const estado = p => p.evaluate(() => VIVO.estado());

/* cada personagem com cada peça, em vários instantes: sem número inválido e sem corte na borda */
const encaixe = (de, ate) => async (b, f) => {
  const p = await B.abre(b, { calmo: true });
  const r = await p.evaluate(
    ([de, ate]) => {
      const S = 80,
        c = document.createElement('canvas'),
        mau = [];
      let n = 0;
      c.width = c.height = S;
      const x = c.getContext('2d', { willReadFrequently: true });
      if (!G3.pronto()) return { sem: true };
      for (let av = de; av < ate; av++)
        for (const a of [{ id: '', lugar: 'cab' }, ...ACS.L.filter(a => a.lugar !== 'fun')]) {
          const g = BONECO.cria(av, { [a.lugar]: a.id });
          if (G3.cantos(g.raiz).some(v => v.some(q => !isFinite(q)))) mau.push(AV[av] + ' ' + a.id + ' inválido');
          for (const [t, giro] of [[0.4, 0], [1.5, 0], [5.3, 0.6]]) {
            BONECO.pinta(x, S, g, t, { fundo: false, giro, som: 0 });
            n++;
            const d = x.getImageData(0, 0, S, S).data;
            let borda = 0,
              cheio = 0;
            for (let i = 0; i < S; i++)
              /* o facho do Farol sai pelos lados de propósito */
              for (const [X, Y] of av === 10 ? [[i, 0], [i, S - 1]] : [[i, 0], [i, S - 1], [0, i], [S - 1, i]]) if (d[(Y * S + X) * 4 + 3] > 120) borda++;
            for (let i = 3; i < d.length; i += 4) if (d[i] > 120) cheio++;
            if (borda > 1) mau.push(`${AV[av]} ${a.id} encosta na borda em ${t}s`);
            if (cheio < S * S * 0.09) mau.push(`${AV[av]} ${a.id} some em ${t}s`);
          }
        }
      return { n, mau };
    },
    [de, ate]
  );
  if (r.sem) return f.aviso('sem WebGL neste navegador');
  f.certo('peças encaixadas e inteiras', !r.mau.length, r.mau.slice(0, 6).join('; '));
  f.certo('quadros conferidos', r.n > 100, r.n);
};

/* o Toke solto das telas, nos cinco humores, durante um ciclo inteiro de animação */
async function tokeInteiro(b, f) {
  const p = await B.abre(b, { calmo: true });
  const r = await p.evaluate(() => {
    if (!G3.pronto()) return null;
    const c = document.createElement('canvas'),
      W = (c.width = 100),
      H = (c.height = 108),
      x = c.getContext('2d', { willReadFrequently: true }),
      mau = {};
    for (const m of ['feliz', 'uau', 'pensa', 'festa', 'serio'])
      for (let t = 0; t < 9; t += 0.15) {
        BONECO.pinta(x, W, BONECO.solto(m), t, { hh: H, fundo: false, som: 0 });
        const d = x.getImageData(0, 0, W, H).data,
          a = (X, Y) => d[(Y * W + X) * 4 + 3] > 40;
        for (let i = 0; i < W; i++) if (a(i, 0) || a(i, H - 1)) mau[m + ' altura'] = +t.toFixed(2);
        for (let i = 0; i < H; i++) if (a(0, i) || a(W - 1, i)) mau[m + ' largura'] = +t.toFixed(2);
      }
    return mau;
  });
  if (!r) return f.aviso('sem WebGL neste navegador');
  f.certo('Toke inteiro nos cinco humores', !Object.keys(r).length, r);
}

async function escolha(b, f) {
  /* por http: em file:// o Chromium recarrega às vezes antes de gravar o localStorage */
  const s = await B.servidor(),
    p = await B.abre(b, { calmo: false, toque: true, url: s.url, extra: { serviceWorkers: 'block' }, db: { ...B.BASE, inv: ['cab-touca', 'fun-espaco'] } });
  await p.evaluate(() => (location.hash = '#perfil'));
  await p.dorme(500);
  f.certo('perfil em destaque está vivo', await p.evaluate(() => !!document.querySelector('.hero .av.anda canvas')));
  await p.locator('.btn', { hasText: 'Editar' }).click();
  await p.dorme(900);
  f.certo('nove abas', (await p.locator('.sheet .abas [role=tab]').count()) === 9);
  f.certo('doze personagens com nome', (await p.locator('.sheet .avs [role=radio][aria-label]').count()) === 12);
  f.certo('prévia animada', (await estado(p)).rodando);
  const escolhe = async (aba, nome) => {
    await p.locator('.sheet .abas button', { hasText: aba }).click();
    await p.dorme(350);
    await p.locator(`.sheet .avs button[aria-label="${nome}"]`).click();
  };
  await p.locator('.sheet .avs button:nth-child(7)').click();
  await escolhe('Chapéus', 'Touca de lã');
  await escolhe('Óculos', 'Óculos redondos');
  await escolhe('Fundos', 'Espaço');
  const nome = await p.getAttribute('.sheet .palco', 'aria-label');
  f.certo('a prévia diz o que está vestido', /Polvo com touca de lã, óculos redondos, espaço/i.test(nome), nome);
  await p.dorme(500);
  f.certo('miniaturas desenhadas', (await p.locator('.sheet .avs canvas.ok').count()) >= 10);
  await p.locator('.sheet .btn', { hasText: 'Salvar' }).click();
  await p.dorme(700);
  const d = await eu(p);
  f.certo('visual guardado', d.av === 6 && d.look.cab === 'cab-touca' && d.look.olh === 'olh-redondo' && d.look.fun === 'fun-espaco', d.look);
  await p.evaluate(() => (location.hash = '#trilha'));
  await p.dorme(700);
  f.certo('na trilha, retrato parado', await p.evaluate(() => !!document.querySelector('.top .me .av img.eu') && !document.querySelector('.top canvas')));
  f.certo('na trilha só o Toke se mexe', (await estado(p)).n <= 1, await estado(p));
  const src = await p.getAttribute('.top .me .av img', 'src');
  await p.reload();
  await p.dorme(700);
  const volta = await p.getAttribute('.top .me .av img', 'src');
  f.certo('o retrato volta igual ao reabrir', volta === src && src.length > 3000, [src.length, volta.length, await p.evaluate(() => [(localStorage.getItem('toke:retrato') || '').length, RETRATO && RETRATO.k, chaveEu()])]);
  f.certo('reabrir na trilha liga no máximo o Toke', await p.evaluate(() => VIVO.estado().n <= 1 && !document.querySelector('.top canvas')));
  await p.fecha();
  await s.fecha();
}

async function teclado(b, f) {
  const p = await B.abre(b, { calmo: true });
  await p.evaluate(() => (location.hash = '#perfil'));
  await p.dorme(400);
  await p.locator('.btn', { hasText: 'Editar' }).click();
  await p.dorme(500);
  await p.focus('.sheet .abas [aria-selected=true]');
  await p.keyboard.press('ArrowRight');
  await p.dorme(300);
  f.certo('seta troca de aba', (await p.getAttribute('.sheet .avs', 'aria-label')) === 'Chapéus');
  await p.keyboard.press('Tab');
  await p.keyboard.press('ArrowRight');
  await p.dorme(200);
  f.certo('seta escolhe a peça', /boné/.test(await p.getAttribute('.sheet .palco', 'aria-label')));
  f.certo('movimento reduzido fica parado', !(await estado(p)).rodando, await estado(p));
  f.certo('e mesmo assim mostra a peça', await p.evaluate(() => !!document.querySelector('.sheet .palco.anda canvas')));
}

async function semGL(b, f) {
  const p = await B.abre(b, { calmo: true, db: { ...B.BASE, av: 5, look: { cab: 'cab-coroa', olh: 'nao-existe' } } });
  await p.addInitScript(() => {
    const o = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...a) {
      return /webgl/.test(t) ? null : o.call(this, t, ...a);
    };
    localStorage.removeItem('toke:retrato');
  });
  await p.reload();
  await p.dorme(500);
  f.certo('sem WebGL há retrato', await p.evaluate(() => document.querySelector('.top .me .av img').naturalWidth > 100));
  await p.evaluate(() => (location.hash = '#perfil'));
  await p.dorme(300);
  await p.locator('.btn', { hasText: 'Editar' }).click();
  await p.dorme(400);
  f.certo('sem WebGL dá para trocar de personagem', (await p.locator('.sheet .avs [role=radio] img').count()) === 12 && !(await p.locator('.sheet .abas').count()));
  await p.locator('.sheet .avs button:nth-child(2)').click();
  await p.locator('.sheet .btn.go').click();
  await p.dorme(300);
  f.certo('e salvar', (await eu(p)).av === 1);
}

module.exports = [
  ['estúdio: encaixes 1', encaixe(0, 3)],
  ['estúdio: encaixes 2', encaixe(3, 6)],
  ['estúdio: encaixes 3', encaixe(6, 9)],
  ['estúdio: encaixes 4', encaixe(9, 12)],
  ['estúdio: Toke inteiro', tokeInteiro],
  ['estúdio: escolha e retrato', escolha],
  ['estúdio: teclado e movimento reduzido', teclado],
  ['estúdio: sem WebGL', semGL]
];
