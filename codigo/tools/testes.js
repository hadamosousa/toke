/* Suíte do curso. Imprime só falhas e um resumo.
   tools/testes.sh                 monta dist/ e roda tudo (cerca de um minuto)
   tools/testes.sh --so v1,dados   roda só as tarefas cujo nome contém um dos trechos
   tools/testes.sh --lista         mostra os nomes das tarefas
   Opções: --sem-build, --avisos (mostra os avisos), --tempo (mostra a duração de cada tarefa), --raiz <pasta> (testa outra cópia) */
const arg = process.argv.slice(2),
  tem = x => arg.includes(x),
  val = x => (tem(x) ? arg[arg.indexOf(x) + 1] : '');
if (val('--raiz')) process.env.PDIA_RAIZ = val('--raiz');
const { execFileSync } = require('child_process'),
  B = require('./t/base'),
  { percorre } = require('./walk');
const NAV = Math.max(1, Math.min(3, +process.env.NAVEGADORES || 3)),
  LIMITE = 45000;

/* [nome, função(navegador, ficha)] */
const T = [];
const junta = l => l.forEach(x => T.push(x));
for (const [n, o] of [
  ['celular 360', { w: 360, h: 640, toque: true, semente: 7 }],
  ['computador 1280', { w: 1280, h: 800, semente: 11 }]
])
  for (const mod of [1, 2, 3, 4, 5, 6]) T.push([`percurso ${n}, módulo ${mod}`, (b, f) => percorre(b, f, { ...o, mod })]);
for (const m of ['versao1', 'pessoa', 'acesso', 'retoma', 'estudio', 'jornada', 'aplicativo', 'social', 'claude', 'cursos', 'estado'])
  if (require('fs').existsSync(`${__dirname}/t/${m}.js`)) junta(require('./t/' + m));

/* tarefa cortada pelo prazo deixa promessas penduradas; elas não podem derrubar a suíte */
process.on('unhandledRejection', () => {});
(async () => {
  const t0 = Date.now(),
    so = val('--so').toLowerCase().split(',').filter(Boolean),
    quer = n => !so.length || so.some(x => n.toLowerCase().includes(x));
  if (tem('--lista')) return console.log(['dados do curso', ...T.map(t => t[0])].join('\n'));
  if (!tem('--sem-build'))
    try {
      execFileSync('python3', [B.RAIZ + '/tools/build.py'], { stdio: 'pipe' });
    } catch (e) {
      console.log('FALHA  montagem: python3 tools/build.py\n' + String(e.stderr || e).trim().split('\n').slice(-4).join('\n'));
      return process.exit(1);
    }
  const F = [];
  if (quer('dados do curso')) {
    const f = new B.Ficha('dados do curso');
    require('./t/dados').confere(f, B.RAIZ);
    f.ms = Date.now() - t0;
    F.push(f);
  }
  const fila = T.filter(t => quer(t[0]));
  await Promise.all(
    [...Array(Math.min(NAV, fila.length))].map(async () => {
      let b = await B.chromium.launch();
      for (let t; (t = fila.shift()); ) {
        const f = new B.Ficha(t[0]),
          ini = Date.now();
        let rel;
        const r = await Promise.race([
          t[1](b, f).then(
            () => '',
            e => e.message.split('\n').slice(0, 3).join(' ')
          ),
          new Promise(ok => (rel = setTimeout(ok, LIMITE, `passou de ${LIMITE / 1000} s`)))
        ]);
        clearTimeout(rel);
        if (r) f.certo('a tarefa parou no meio', false, r);
        f.ms = Date.now() - ini;
        F.push(f);
        /* sobrou página aberta: navegador novo, para uma tarefa não contaminar a outra */
        if (r || b.contexts().length) {
          await b.close().catch(() => {});
          b = await B.chromium.launch();
        }
      }
      await b.close();
    })
  );
  const mal = F.filter(f => f.falhas.length),
    soma = k => F.reduce((s, f) => s + (typeof f[k] === 'number' ? f[k] : f[k].length), 0);
  for (const f of mal) {
    console.log(`\nFALHA  ${f.nome}`);
    const l = [...new Set(f.falhas)];
    l.slice(0, 25).forEach(x => console.log('  - ' + x.slice(0, 260)));
    if (l.length > 25) console.log(`  … e mais ${l.length - 25}`);
  }
  if (tem('--avisos')) F.filter(f => f.avisos.length).forEach(f => console.log(`\nAVISO  ${f.nome}\n` + f.avisos.map(x => '  - ' + x.slice(0, 220)).join('\n')));
  if (tem('--tempo')) F.sort((a, b) => b.ms - a.ms).forEach(f => console.log(`${(f.ms / 1000).toFixed(1).padStart(5)} s  ${f.nome}`));
  const av = soma('avisos');
  console.log(
    `\n${soma('ok')} verificações certas, ${soma('falhas')} falhas em ${mal.length} de ${F.length} tarefas, ${((Date.now() - t0) / 1000).toFixed(0)} s` +
      (av && !tem('--avisos') ? ` (${av} avisos: use --avisos)` : '')
  );
  process.exit(mal.length ? 1 : 0);
})();
