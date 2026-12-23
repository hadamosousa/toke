/* Confere os dados do curso sem abrir navegador. A referência do que não pode mudar está em v1.json,
   extraída da versão 1 publicada (commit 48138f2): ids, ordem, quantidade de cartões, recursos e links. */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const V1 = require('./v1.json');

function carrega(RAIZ) {
  const S = RAIZ + '/src/',
    ler = f => fs.readFileSync(S + f + '.js', 'utf8');
  const nada = () => ({});
  const ctx = { document: { addEventListener() {} }, addEventListener() {}, matchMedia: () => ({ matches: true }), console, structuredClone };
  vm.createContext(ctx);
  /* os brinquedos só são guardados como função; nada é desenhado aqui */
  vm.runInContext('const h=()=>({}),frag=()=>({}),esc=String,nf=String,calm=()=>true,W={},DB={},LESSONS=[];', ctx);
  vm.runInContext(['art', 'glossario', 'cenas', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'sources', 'resources'].map(ler).join('\n') + '\nObject.assign(this,{COURSE,GLOS,CENA,SRC,RES,RT,RN});', ctx, {
    filename: 'curso.js'
  });
  return ctx;
}

/* Devolve o primeiro problema de etiquetas de um trecho de HTML, ou '' */
function etiquetas(s) {
  const VAZIAS = new Set('area base br col embed hr img input link meta source track wbr'.split(' ')),
    pilha = [];
  for (const m of String(s).matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*?)(\/?)>|<(?=[a-zA-Z/])/g)) {
    if (!m[2]) return 'etiqueta sem ">"';
    const t = m[2].toLowerCase();
    if (m[4] || VAZIAS.has(t)) continue;
    if (!m[1]) pilha.push(t);
    else if (pilha.pop() !== t) return `</${t}> sem abertura correspondente`;
  }
  return pilha.length ? `<${pilha.join('>, <')}> sem fechamento` : '';
}
const FESTAS =
  /(?<![\p{L}-])(natal(?! \((rn|rio))|natalin[oa]s?|papai noel|r[ée]veillon|ano[- ]novo|p[áa]scoa|carnaval|festas? junina|são joão|halloween|black friday|panetone|amigo[- ](secreto|oculto)|dia (das|dos|da|do|de) (mães|mãe|pais|namorados|crianças|professor|mulher|finados|trabalhador)|dia do trabalho|dia internacional d[aoe])(?![\p{L}])/iu;
const EMOJI = /(?![©®™])\p{Extended_Pictographic}/u;
const TRAVESSAO = /[—–―]/;
/* Frase ditada pelo dono do curso, com travessão e tudo */
const DITADA = 'enviar — todo o resto acontece sozinho';

const textos = (o, rota, saida, visto = new Set()) => {
  if (typeof o === 'string') saida.push([rota, o]);
  else if (Array.isArray(o)) o.forEach((x, i) => textos(x, `${rota}[${i + 1}]`, saida, visto));
  else if (o && typeof o === 'object' && !visto.has(o)) {
    visto.add(o);
    for (const k in o) if (k !== 'm') textos(o[k], rota ? rota + '.' + k : k, saida, visto);
  }
  return saida;
};
const permutacao = (l, n) => Array.isArray(l) && l.length === n && [...l].sort((a, b) => a - b).every((x, i) => x === i);

/* Um formato pronto (W.*) precisa ter solução. Devolve a lista de problemas. */
function formato(w, d) {
  const e = [];
  if (typeof w === 'function') return e;
  if (!d) return ['sem dados (d)'];
  const F = {
    sort() {
      const z = d.zones.map(z => z.id);
      if (new Set(z).size !== z.length) e.push('destinos com id repetido');
      d.items.forEach(i => {
        if (!z.includes(i.z)) e.push(`“${i.t}” aponta para destino inexistente (${i.z})`);
        if (!i.why) e.push(`“${i.t}” sem explicação`);
      });
      z.forEach(x => d.items.some(i => i.z === x) || e.push(`destino “${x}” não recebe nenhuma peça`));
    },
    order() {
      if (d.mix && !permutacao(d.mix, d.items.length)) e.push('mix não é uma permutação dos itens');
      if (d.mix && d.mix.every((x, i) => x === i)) e.push('já começa na ordem certa');
      if (!d.why) e.push('sem explicação (why)');
    },
    deck() {
      d.items.forEach((i, k) => ['L', 'R'].includes(i.s) || e.push(`carta ${k + 1} sem lado certo`));
      d.items.forEach((i, k) => i.why || e.push(`carta ${k + 1} sem explicação`));
    },
    flip() {
      if (d.need > d.items.length) e.push('pede mais cartas do que existem');
    },
    wipe() {
      if (!d.a || !d.b) e.push('falta um dos lados');
    },
    stops() {
      if (d.need > d.stops.length) e.push('pede mais paradas do que existem');
    },
    time() {
      if (d.items.length < 2) e.push('linha do tempo com menos de duas paradas');
    },
    mix() {
      const n = d.axes.reduce((a, x) => a * x.o.length, 1);
      if ((d.need || 3) > n) e.push('pede mais combinações do que existem');
    },
    switches() {
      if (d.need > d.items.length) e.push('pede mais interruptores do que existem');
    },
    hunt() {
      const m = [...d.text.matchAll(/\{([^|}]+)\|([^|}]+)\|([^|}]+)(?:\|([^}]+))?\}/g)];
      if (!m.some(x => x[2] === 'x')) e.push('nenhum trecho a encontrar');
      if (/[{}]/.test(d.text.replace(/\{([^|}]+)\|([^|}]+)\|([^|}]+)(?:\|([^}]+))?\}/g, ''))) e.push('trecho com chaves mal formadas');
    },
    talk() {
      const n = d.nodes;
      if (!n[d.first]) e.push('primeiro passo inexistente');
      Object.entries(n).forEach(([k, v]) => {
        (v.o || []).forEach(([, para]) => n[para] || e.push(`“${k}” leva a “${para}”, que não existe`));
        if (!v.end && !(v.o || []).length) e.push(`“${k}” não tem saída`);
      });
      if (!Object.values(n).some(v => v.end)) e.push('conversa sem fim');
    },
    gaps() {
      const l = [...d.text.matchAll(/\[([^\]]+)\]/g)].map(x => x[1]);
      if (!l.length) e.push('sem lacunas');
      if (new Set(l).size !== l.length) e.push('a mesma palavra serve a duas lacunas');
      l.forEach(x => {
        if (!d.words.includes(x)) e.push(`lacuna “${x}” sem a palavra na lista`);
        if (!d.why || !d.why[x]) e.push(`lacuna “${x}” sem explicação`);
      });
    },
    vf() {
      d.items.forEach((i, k) => {
        if (typeof i.v !== 'boolean') e.push(`afirmação ${k + 1} sem resposta`);
        if (!i.why) e.push(`afirmação ${k + 1} sem explicação`);
      });
    },
    pairs() {
      if (!permutacao(d.mix, d.items.length)) e.push('mix não é uma permutação dos pares');
      if (new Set(d.items.map(i => i[1])).size !== d.items.length) e.push('dois pares com a mesma resposta');
      d.items.forEach(i => i[2] || e.push(`par “${i[0]}” sem explicação`));
    },
    mcq() {
      const n = d.o.filter(o => o[1]).length;
      if (n !== 1) e.push(`${n} opções certas (precisa de exatamente 1)`);
      d.o.forEach(o => o[2] || e.push(`opção “${o[0].slice(0, 30)}” sem explicação`));
    }
  };
  if (!F[w]) return [`formato desconhecido: ${w}`];
  try {
    F[w]();
  } catch (x) {
    e.push('dados incompletos: ' + x.message);
  }
  return e;
}

/* Preenche a ficha; devolve o contexto carregado para quem quiser reaproveitar */
function confere(f, RAIZ) {
  let C;
  try {
    C = carrega(RAIZ);
    f.ok++;
  } catch (e) {
    const onde = /curso\.js:(\d+)/.exec(e.stack || '');
    f.certo('os arquivos de src/ carregam', false, e.message + (onde ? ` (linha ${onde[1]} da soma dos arquivos)` : ''));
    return null;
  }
  const { COURSE, GLOS, CENA, SRC, RES, RT, RN } = C;
  const L = COURSE.flatMap(m => m.lessons);
  /* Identidade: o progresso salvo depende disto */
  f.certo('6 módulos com os ids da versão 1', COURSE.map(m => m.id).join() === V1.modulos.map(m => m.id).join(), COURSE.map(m => m.id).join());
  const ids = L.map(l => l.id),
    velhos = V1.licoes.map(l => l[0]);
  f.certo('29 lições', L.length === 29, L.length);
  f.certo('ids únicos', new Set([...ids, ...COURSE.map(m => m.id)]).size === ids.length + COURSE.length);
  const sumiu = velhos.filter(x => !ids.includes(x)),
    novo = ids.filter(x => !velhos.includes(x));
  f.certo('ids das lições iguais aos da versão 1', !sumiu.length && !novo.length, `sumiram ${sumiu.join(', ') || 'nenhum'}; novos ${novo.join(', ') || 'nenhum'}`);
  if (!sumiu.length && !novo.length) f.certo('ordem das lições igual à da versão 1', ids.join() === velhos.join());
  const rv = RES.map(r => r.id);
  const saiu = V1.recursos.filter(x => !rv.includes(x));
  f.certo('nenhum recurso da versão 1 sumiu', !saiu.length, saiu.join(', '));
  f.certo('ids de recursos únicos', new Set(rv).size === rv.length);

  /* Lições */
  const falta = {};
  const anota = (m, campo, id) => ((falta[m] = falta[m] || {}), (falta[m][campo] = falta[m][campo] || []).push(id));
  for (const m of COURSE) {
    for (const k of ['t', 's', 'cor', 'ic']) f.certo(`${m.id}: campo ${k}`, typeof m[k] === 'string' && m[k].trim());
    if (!Array.isArray(m.abre) || !m.abre.length) anota(m.id, 'abre do módulo', m.id);
    for (const l of m.lessons) {
      for (const k of ['t', 's', 'ic', 'agora']) if (typeof l[k] !== 'string' || !l[k].trim()) anota(m.id, k, l.id);
      if (!Array.isArray(l.abre) || !l.abre.length) anota(m.id, 'abre', l.id);
      if (typeof l.fica !== 'string' || !l.fica.trim()) anota(m.id, 'fica', l.id);
      else if (l.recap) f.aviso(`${l.id}: tem "fica" e ainda guarda "recap"`);
      const v = V1.licoes.find(x => x[0] === l.id);
      const n = (l.cards || []).length;
      f.certo(`${l.id}: 3 ou 4 cartões`, n >= 3 && n <= 4, n);
      if (v) f.certo(`${l.id}: mesma quantidade de cartões da versão 1`, n === v[1], `${n}, eram ${v[1]}`);
      if (v && v[2] !== l.t && !l.tema) f.aviso(`${l.id}: título mudou e falta o campo "tema" com o assunto original (“${v[2]}”)`);
      (l.cards || []).forEach((c, i) => {
        const id = `${l.id}#${i + 1}`;
        if (!c.t) anota(m.id, 'título do cartão', id);
        else if (c.t.length > 46) f.aviso(`${id}: título com ${c.t.length} letras (até 46)`);
        if (!Array.isArray(c.p) || !c.p.length) anota(m.id, 'p', id);
        if (!Array.isArray(c.ok) || !c.ok.length || !c.ok.every(x => typeof x === 'string' && x.trim())) anota(m.id, 'ok', id);
        for (const k of ['faz', 'veja']) if (!c[k]) anota(m.id, k, id);
        if (c.hint) anota(m.id, 'hint antigo (trocar por faz e veja)', id);
        if (c.deep) f.certo(`${id}: deep é [título, html]`, Array.isArray(c.deep) && c.deep.length === 2 && c.deep.every(x => typeof x === 'string'));
        const e = formato(c.w, c.d);
        f.certo(`${id}: brinquedo tem solução`, !e.length, e.join('; '));
      });
    }
    const q = m.quiz || [];
    f.certo(`${m.id}: 1 ou 2 perguntas na avaliação`, q.length >= 1 && q.length <= 2, q.length);
    q.forEach((x, i) => {
      const e = formato(x.w, x.d);
      if (!x.t) e.unshift('sem título');
      f.certo(`${m.id} pergunta ${i + 1}: resposta certa alcançável`, !e.length, e.join('; '));
    });
  }
  for (const m in falta)
    for (const k in falta[m]) f.certo(`${m}: falta ${k} em ${falta[m][k].length}`, false, falta[m][k].join(', '));

  /* Fontes */
  const todas = Object.values(SRC).flat();
  f.certo('61 fontes', todas.length === 61, todas.length);
  f.certo('duas fontes por lição', ids.every(i => (SRC[i] || []).length === 2), ids.filter(i => (SRC[i] || []).length !== 2).join(', '));
  todas.forEach(([a, t, u, d]) => {
    let ok = false;
    try {
      const x = new URL(u);
      ok = x.protocol === 'https:' && /\.[a-z]{2,}$/.test(x.hostname) && !/\s/.test(u);
    } catch (_) {}
    f.certo(`fonte “${t}”: link https válido`, ok, u);
    f.certo(`fonte “${t}”: instituição e descrição`, a && t && d);
  });
  Object.entries(V1.fontes).forEach(([k, v]) => {
    const n = (SRC[k] || []).map(x => x[2]);
    v.filter(u => !n.includes(u)).forEach(u => f.aviso(`fontes de ${k}: saiu ${u}`));
  });

  /* Recursos */
  RES.forEach(r => {
    f.certo(`recurso ${r.id}: completo`, r.t && r.d && r.c && RT[r.k] && r.n.length && r.n.every(x => RN[x]));
    f.certo(`recurso ${r.id}: sem marcador perdido`, !/undefined|\[object|\$\{/.test(r.c));
  });

  /* Glossário: verbete completo, chave em minúsculas (rich() procura assim) e lição existente */
  Object.entries(GLOS).forEach(([k, g]) => {
    f.certo(`verbete “${k}”: chave em minúsculas`, k === k.toLowerCase());
    f.certo(`verbete “${k}”: [nome, definição, lição]`, Array.isArray(g) && g[0] && g[1] && (!g[2] || ids.includes(g[2])), g && g[2]);
  });
  const usados = new Set();
  const fonte = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'].map(x => [x, fs.readFileSync(`${RAIZ}/src/${x}.js`, 'utf8')]);
  fonte.forEach(([arq, s]) =>
    s.split('\n').forEach((ln, i) => {
      for (const g of ln.matchAll(/\{\{([^|{}]+)(?:\|([^{}]+))?\}\}/g)) {
        const k = (g[2] || g[1]).toLowerCase();
        usados.add(k);
        f.certo(`src/${arq}.js:${i + 1}: termo do glossário existe`, GLOS[k], k);
      }
    })
  );
  const orfaos = Object.keys(GLOS).filter(k => !usados.has(k));
  if (orfaos.length) f.aviso(`verbetes sem uso: ${orfaos.join(', ')}`);

  /* Cenas de abertura */
  Object.entries(CENA).forEach(([k, fn]) => {
    f.certo(`cena “${k}”: id existe`, ids.includes(k) || COURSE.some(m => m.id === k));
    try {
      const s = fn();
      f.certo(`cena “${k}”: SVG bem formado`, /^\s*<svg/.test(s) && !etiquetas(s), etiquetas(s));
    } catch (e) {
      f.aviso(`cena “${k}” só pôde ser conferida no navegador (${e.message})`);
    }
  });

  /* Texto: datas comemorativas, travessão, emoji e etiquetas, com o endereço do dado */
  const T = [...textos(COURSE.map(m => ({ ...m })), 'curso', []), ...textos(GLOS, 'glossário', []), ...textos(SRC, 'fontes', []), ...textos(RES, 'recursos', [])];
  T.forEach(([rota, s]) => {
    const r = rota.replace(/^curso\[(\d)\]\.lessons\[(\d)\]/, (_, a, b) => COURSE[a - 1].lessons[b - 1].id).replace(/^curso\[(\d)\]/, 'm$1');
    /* só campos lidos como HTML; rótulos de peças são texto puro e o resto é conferido na tela */
    if (!/\.(p|ok|deep|fica|agora|abre|why|vis|top|a|b|h|end|foot|start)(\[\d+\])?$|^glossário/.test(r)) return;
    const x = etiquetas(s);
    if (x) f.certo(`${r}: etiqueta HTML`, false, x);
  });
  f.ok += T.length;
  ['app', 'art', 'cenas', 'core', 'glossario', 'widgets', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'sources', 'resources'].forEach(a => {
    const s = fs.readFileSync(`${RAIZ}/src/${a}.js`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, x => x.replace(/[^\n]/g, ' '));
    s.split('\n').forEach((ln, i) => {
      const em = `src/${a}.js:${i + 1}`;
      const perto = re => {
        const m = re.exec(ln);
        return '…' + ln.slice(Math.max(0, m.index - 30), m.index + 30).trim() + '…';
      };
      if (TRAVESSAO.test(ln)) ln.includes(DITADA) ? f.aviso(`${em}: travessão na frase ditada pelo dono do curso`) : f.certo(`${em}: travessão`, false, perto(TRAVESSAO));
      if (FESTAS.test(ln)) f.certo(`${em}: data comemorativa`, false, perto(FESTAS));
      if (EMOJI.test(ln)) f.aviso(`${em}: emoji ${EMOJI.exec(ln)[0]}`);
    });
  });
  return C;
}
module.exports = { confere, etiquetas, carrega };
