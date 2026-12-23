/* Extrai todo o texto do curso para leitura e revisão: node tools/texto.js [saida.md] */
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path');
const F = 'file://' + path.resolve(__dirname, '../dist/toke.html'),
  out = process.argv[2] || path.resolve(__dirname, '../dist/texto.md');
(async () => {
  const b = await chromium.launch(),
    p = await b.newPage();
  await p.goto(F);
  const md = await p.evaluate(() => {
    const T = x =>
      x == null
        ? ''
        : String(x)
            .replace(/<br\s*\/?>|<\/p>|<\/li>/g, '\n')
            .replace(/<b>(.*?)<\/b>/g, '**$1**')
            .replace(/<[^>]+>/g, '')
            .trim();
    const W = s => (s.match(/[\wÀ-ÿ]+/g) || []).length;
    const L = [];
    const strs = (o, a = [], k = '') => {
      if (typeof o === 'string') {
        if (!/^(z|id|ic|c|cor)$/.test(k) && o.length > 2) a.push(T(o));
      } else if (Array.isArray(o)) o.forEach(x => strs(x, a));
      else if (o && typeof o === 'object') for (const q in o) strs(o[q], a, q);
      return a;
    };
    for (const m of COURSE) {
      L.push(`\n# ${m.t}\n_${m.s}_`);
      if (m.abre) L.push(strs(m.abre).join('\n\n'));
      for (const l of m.lessons) {
        L.push(`\n## ${l.t}  \`${l.id}\`\n_${l.s}_`);
        if (l.abre) L.push('**[abertura]** ' + strs(l.abre).join('\n\n'));
        l.cards.forEach((c, i) => {
          L.push(`\n### ${i + 1}. ${c.t}`, ...(c.p || []).map(T));
          if (c.d) L.push('> dados: ' + strs(c.d).join(' | '));
          if (typeof c.w === 'function') {
            const s = [...c.w.toString().matchAll(/'((?:[^'\\]|\\.){14,})'|`((?:[^`\\]|\\.){14,})`/g)]
              .map(x => T(x[1] || x[2]))
              .filter(x => /[a-zà-ÿ]{3,} [a-zà-ÿ]{2,}/i.test(x) && !/viewBox|px |var\(|rgba/.test(x));
            if (s.length) L.push('> na tela: ' + s.join(' | '));
          }
          if (c.faz) L.push('**[faça]** ' + T(c.faz));
          if (c.veja) L.push('**[observe]** ' + T(c.veja));
          if (c.ok) L.push('**[depois]** ' + [].concat(c.ok).map(T).join('\n'));
          if (c.deep) L.push('**[aprofundar: ' + c.deep[0] + ']** ' + T(c.deep[1]));
        });
        if (l.recap) L.push('**[recap]** ' + [].concat(l.recap).map(T).join(' / '));
        if (l.fica) L.push('**[fica]** ' + T(l.fica));
        if (l.agora) L.push('**[agora]** ' + T(l.agora));
      }
      (m.quiz || []).forEach((q, i) =>
        L.push(
          `\n### Avaliação ${i + 1}: ${q.t}`,
          ...(q.p || []).map(T),
          '> ' + strs(q.d).join(' | '),
          ...[].concat(q.ok || []).map(T)
        )
      );
    }
    const s = L.join('\n');
    return s + '\n\n---\npalavras: ' + W(s);
  });
  fs.writeFileSync(out, md);
  console.log(out, md.split('\n').pop());
  await b.close();
})();
