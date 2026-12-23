/* Base comum dos testes: navegador, páginas preparadas, gestos de toque e espera por condição.
   PDIA_RAIZ aponta para outra cópia do projeto (com src/ e dist/). */
const fs = require('fs'),
  path = require('path'),
  http = require('http'),
  { execSync } = require('child_process');
let pw;
try {
  pw = require('playwright');
} catch (_) {
  pw = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
}
const { etiquetas } = require('./dados');
const RAIZ = path.resolve(process.env.PDIA_RAIZ || path.join(__dirname, '../..'));
const ARQ = 'file://' + RAIZ + '/dist/toke.html';
const KEY = 'toke:v1';
const BASE = { name: 'Teste', av: 3, seen: true, sound: false };

/* Roda antes do curso: progresso inicial, sorteio semeado e relógio acelerado.
   turbo N divide temporizadores por N e adianta performance.now e os quadros na mesma proporção. */
const preparo = ({ db, turbo, semente, chave }) => {
  const st = window.setTimeout.bind(window),
    si = window.setInterval.bind(window),
    raf = window.requestAnimationFrame.bind(window),
    now = performance.now.bind(performance);
  window.__dorme = ms => new Promise(r => st(r, ms));
  try {
    if (db && !localStorage.getItem(chave)) localStorage.setItem(chave, typeof db === 'string' ? db : JSON.stringify(db));
  } catch (_) {}
  if (semente != null) {
    let a = semente >>> 0;
    Math.random = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  if (turbo > 1) {
    window.setTimeout = (f, t = 0, ...a) => st(f, t / turbo, ...a);
    window.setInterval = (f, t = 0, ...a) => si(f, Math.max(1, t / turbo), ...a);
    performance.now = () => now() * turbo;
    /* a hora dos toques acompanha, senão dois toques com pausa parecem um toque duplo */
    const ts = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp').get;
    Object.defineProperty(Event.prototype, 'timeStamp', { configurable: true, get() { return ts.call(this) * turbo; } });
    window.requestAnimationFrame = f => raf(t => f(t * turbo));
  }
};

/* Confere cada HTML que o curso escreve na tela; os problemas ficam em window.__html */
const vigiaHTML = etiquetas => {
  const vistos = new Set();
  window.__html = [];
  const olha = v => {
    v = String(v);
    if (vistos.size > 6000 || vistos.has(v)) return;
    vistos.add(v);
    const x = etiquetas(v);
    if (x) window.__html.push(x + ' em “' + v.replace(/\s+/g, ' ').slice(0, 90) + '…”');
  };
  for (const [P, k] of [[Element.prototype, 'innerHTML'], [ShadowRoot.prototype, 'innerHTML']]) {
    const d = Object.getOwnPropertyDescriptor(P, k);
    if (d) Object.defineProperty(P, k, { ...d, set(v) { olha(v); d.set.call(this, v); } });
  }
  const i = Element.prototype.insertAdjacentHTML;
  Element.prototype.insertAdjacentHTML = function (p, v) { olha(v); return i.call(this, p, v); };
};

/* o: { w, h, toque, calmo, turbo, semente, db (null = primeira visita), url, extra (opções de contexto), antes(contexto) } */
async function abre(b, o = {}) {
  const { w = 390, h = 844, toque = false, calmo = true, turbo = 1, semente = 7, db = BASE, hash = '', url = ARQ, extra = {}, antes } = o;
  const c = await b.newContext({
    viewport: { width: w, height: h },
    reducedMotion: calmo ? 'reduce' : 'no-preference',
    hasTouch: toque,
    isMobile: toque,
    deviceScaleFactor: 1,
    ...extra
  });
  c.setDefaultTimeout(6000);
  await c.addInitScript(preparo, { db, turbo, semente, chave: KEY });
  await c.addInitScript(`(${vigiaHTML})(${etiquetas})`);
  if (antes) await antes(c);
  const p = await c.newPage();
  p.erros = [];
  p.on('pageerror', e => p.erros.push(e.message + ' ' + ((e.stack || '').split('\n')[1] || '').trim()));
  p.on('console', m => m.type() === 'error' && p.erros.push('console: ' + m.text()));
  p.on('request', r => /^(file|data|blob|about):|^http:\/\/localhost/.test(r.url()) || p.erros.push('rede: ' + r.url()));
  p.fecha = () => c.close();
  p.dorme = ms => p.waitForTimeout(ms);
  await p.goto(url + (hash ? '#' + hash : ''));
  if (toque) p.dedo = await dedo(c, p);
  return p;
}

/* Toque de verdade, pelo protocolo do Chromium: arrasta, desliza e toca duas vezes */
async function dedo(c, p) {
  const s = await c.newCDPSession(p);
  const ev = (type, x, y) => s.send('Input.dispatchTouchEvent', { type, touchPoints: x == null ? [] : [{ x, y }] });
  return {
    async arrasta(x, y, dx, dy, { n = 12, segura = 0, solta = true } = {}) {
      await ev('touchStart', x, y);
      for (let i = 1; i <= n; i++) {
        await ev('touchMove', x + (dx * i) / n, y + (dy * i) / n);
        await p.waitForTimeout(12);
      }
      if (segura) await p.waitForTimeout(segura);
      if (solta) await ev('touchEnd');
    },
    solta: () => ev('touchEnd'),
    async toca(x, y, vezes = 1, intervalo = 90) {
      for (let i = 0; i < vezes; i++) {
        if (i) await p.waitForTimeout(intervalo);
        await ev('touchStart', x, y);
        await ev('touchEnd');
      }
    }
  };
}
const centro = async l => {
  const r = await l.boundingBox();
  if (!r) throw Error('sem caixa na tela');
  return [r.x + r.width / 2, r.y + r.height / 2];
};
/* Espera uma condição na página em vez de um tempo fixo. Devolve true ou false, sem estourar. */
const ate = (p, f, arg, ms = 3000) =>
  p.waitForFunction(f, arg, { timeout: ms, polling: 25 }).then(
    () => true,
    () => false
  );
/* Vai para um endereço do curso e espera a tela nova existir de fato (não a anterior) */
const vai = async (p, id) => {
  await p.evaluate(i => {
    const o = document.querySelector('.lesson');
    if (o) o.dataset.velha = 1;
    location.hash = i;
  }, id);
  return ate(
    p,
    i => {
      const o = document.querySelector('.lesson');
      return decodeURIComponent(location.hash.slice(1)) === i && document.querySelectorAll('.lesson').length < 2 && (STEPS.some(s => s.id === i) ? o && !o.dataset.velha && o.querySelector('h2') : !o);
    },
    id
  );
};
/* Abre a lição já no cartão k (0 = primeiro), marcando os anteriores como vistos */
const cartao = async (p, id, k) => {
  await p.evaluate(
    ([i, k]) => {
      DB.cards[i] = [...Array(k).keys()];
      delete DB.meio[i];
      delete DB.done[i];
      save();
      location.hash = 'trilha';
    },
    [id, k]
  );
  await ate(p, () => !document.querySelector('.lesson'));
  await vai(p, id);
  if (k === 0) for (let g = 0; g < 3 && (await p.locator('.lesson .lbody:not([inert]) .card.ler').count()); g++) await p.locator('.lesson .main').click();
  await ate(p, () => document.querySelector('.lesson .lbody:not([inert]) .stage'));
};
/* Servidor local da versão instalável */
function servidor(dir = RAIZ + '/dist/toke-pwa') {
  const MT = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
  const s = http.createServer((q, r) => {
    let f = path.join(dir, decodeURIComponent(q.url.split(/[?#]/)[0]));
    if (f.endsWith('/')) f += 'index.html';
    fs.readFile(f, (e, d) => {
      r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'text/plain' });
      r.end(d);
    });
  });
  return new Promise(ok =>
    s.listen(0, () =>
      ok({
        url: `http://localhost:${s.address().port}/`,
        fecha: () => (s.closeAllConnections(), s.close())
      })
    )
  );
}
/* Coletor: cada tarefa recebe um e devolve as falhas. Nada é impresso quando passa. */
class Ficha {
  constructor(nome) {
    this.nome = nome;
    this.ok = 0;
    this.falhas = [];
    this.avisos = [];
  }
  /* certo(descrição, valor, detalhe): registra uma verificação */
  certo(d, v, x = '') {
    if (v) this.ok++;
    else this.falhas.push(d + (x !== '' && x != null ? ': ' + (typeof x === 'string' ? x : JSON.stringify(x)) : ''));
    return !!v;
  }
  aviso(d) {
    this.avisos.push(d);
  }
  pagina(p) {
    this.certo('página sem erro', !p.erros.length, [...new Set(p.erros)].slice(0, 4).join(' | '));
  }
}
module.exports = { chromium: pw.chromium, RAIZ, ARQ, KEY, BASE, abre, dedo, centro, ate, vai, cartao, servidor, Ficha };
