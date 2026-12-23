/* Procura vícios de escrita no texto do curso. node tools/estilo.js [m1 m2 ...]  Não julga qualidade: aponta onde reler. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const S = path.resolve(__dirname, '../src') + '/';
const only = process.argv.slice(2);
const ctx = { document: { addEventListener() {} }, console };
vm.createContext(ctx);
vm.runInContext(['core.js'].map(f => '').join('') + 'const h=()=>({}),esc=String,frag=()=>({}),W={},I={},L={},DB={};' + fs.readFileSync(S + 'glossario.js', 'utf8') +
  [1, 2, 3, 4, 5, 6].map(i => fs.readFileSync(S + `m${i}.js`, 'utf8')).join('\n') + '\nthis.COURSE=COURSE;this.GLOS=GLOS;', ctx);
const strip = s => String(s).replace(/\{\{([^|}]+)(\|[^}]+)?\}\}/g, '$1').replace(/<\/p>/g, '\n').replace(/<[^>]+>/g, '');
const words = s => (strip(s).match(/[\wÀ-ÿ]+/g) || []).length;
const R = [
  [/—|–/g, 'travessão'],
  [/\bn[ãa]o (é|são|era|foi|se trata de|basta)\b[^.!?]{1,70}[,.:;] (é|são|e sim|mas|era)\b/gi, 'contraste ensaiado "não é X, é Y"'],
  [/\bn[ãa]o (só|apenas|somente)\b/gi, '"não só/apenas"'],
  [/\bem vez de\b/gi, '"em vez de" (acúmulo)', 3],
  [/\b(crucial|fundamental|essencial|robust[oa]s?|poderos[oa]s?|incr[ií]ve(l|is)|m[áa]gica|jornada|mergulh|desbrav|potencializ|revolucion|ecossistema|sinergia|hol[ií]stic|transformador|impactante|na pr[áa]tica|no fundo|vale (a pena )?(ressaltar|lembrar|destacar)|[ée] importante (destacar|ressaltar|lembrar))/gi, 'palavra de enchimento'],
  [/\b(Regra de bolso|Guarde a receita|Repare|Note que|Lembre-se|Pense assim|O segredo|A sacada|O truque|O pulo do gato|Em resumo|Resumindo|Ou seja)\b/g, 'muleta didática'],
  [/\b(Além disso|Ademais|Dessa forma|Portanto|Sendo assim|Por conseguinte)\b/g, 'transição mecânica'],
  [/\b(reforçando|garantindo|refletindo|contribuindo|possibilitando|evidenciando|permitindo que)\b/gi, 'gerúndio de arremate'],
  [/\b(o mesmo|a mesma) (se|encontra|deve|pode)\b/gi, '"o mesmo" pronominal'],
  [/\b(possui|possuem|configura-se|constitui|dispõe de)\b/gi, 'fuga do verbo simples'],
  [/\b(especialistas|estudos) (dizem|afirmam|apontam|mostram)\b/gi, 'atribuição vaga'],
  [/!(?!\w)/g, 'exclamação', 2]
];
let tot = 0;
const out = (id, l) => l.length && (tot += l.length, console.log(`\n${id}`), l.forEach(x => console.log('  - ' + x)));
for (const m of ctx.COURSE) {
  if (only.length && !only.includes(m.id)) continue;
  if (!m.abre) out(m.id, ['falta abre (capa do módulo)']);
  const starts = {};
  for (const l of m.lessons) {
    const E = [], blocks = [];
    const add = (n, s, min, max) => { if (s == null) return; const a = [].concat(s), w = a.reduce((t, x) => t + words(x), 0); blocks.push(a.join('\n')); if (w < min || w > max) E.push(`${n}: ${w} palavras (faixa ${min} a ${max})`) };
    if (!l.abre) E.push('falta abre'); else add('abre', l.abre, 60, 170);
    if (!l.fica) E.push('falta fica (e remover recap)'); else add('fica', l.fica, 25, 80);
    if (l.recap) E.push('ainda tem recap');
    add('agora', l.agora, 18, 80);
    l.cards.forEach((c, i) => { add(`cartão ${i + 1} p`, c.p, 18, 130); if (!c.faz || !c.veja) E.push(`cartão ${i + 1}: falta faz ou veja`); add(`cartão ${i + 1} faz`, c.faz, 6, 32); add(`cartão ${i + 1} veja`, c.veja, 8, 36); add(`cartão ${i + 1} ok`, c.ok, 40, 170); if (c.deep) add(`cartão ${i + 1} deep`, c.deep[1], 60, 280); if (c.t.length > 46) E.push(`cartão ${i + 1}: título com ${c.t.length} letras`);
      [].concat(c.p, c.ok, c.deep ? c.deep[1] : []).forEach(x => { const nb = (String(x).match(/<b>/g) || []).length; if (nb > 2) E.push(`cartão ${i + 1}: ${nb} negritos num parágrafo`) }) });
    const T = blocks.join('\n'), t = strip(T);
    for (const [re, n, lim = 1] of R) { const f = t.match(re) || []; if (f.length >= lim) E.push(`${n}: ${[...new Set(f)].slice(0, 4).map(x => '“' + x.slice(0, 70) + '”').join(', ')}`) }
    for (const g of T.matchAll(/\{\{([^|}]+)(?:\|([^}]+))?\}\}/g)) if (!ctx.GLOS[(g[2] || g[1]).toLowerCase()]) E.push('glossário sem verbete: ' + (g[2] || g[1]));
    const fr = t.split(/(?<=[.!?])\s+/).filter(x => x.trim()), len = fr.map(words), med = len.reduce((a, b) => a + b, 0) / len.length, dp = Math.sqrt(len.reduce((a, b) => a + (b - med) ** 2, 0) / len.length);
    if (dp < 5.5) E.push(`ritmo uniforme: frases de ${med.toFixed(0)} palavras em média, variação ${dp.toFixed(1)}`);
    const col = (t.match(/:/g) || []).length; if (col > fr.length * 0.22) E.push(`dois-pontos demais: ${col} em ${fr.length} frases`);
    blocks.forEach(b => { const s = strip(b).trim().split(/\s+/).slice(0, 2).join(' ').toLowerCase(); (starts[s] = starts[s] || []).push(l.id) });
    out(`${l.id}  (${words(T)} palavras)`, E);
  }
  const rep = Object.entries(starts).filter(([, v]) => v.length > 2).map(([k, v]) => `${v.length} blocos começam com “${k}…”`);
  out(m.id + ' aberturas repetidas', rep);
}
console.log(`\n${tot} pontos para reler`);
process.exitCode = 0;
