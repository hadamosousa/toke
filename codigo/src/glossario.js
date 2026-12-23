/* Glossário tocável. No texto das lições: {{texto que aparece|chave}} ou {{chave}}.
   Cada módulo acrescenta os seus termos no topo do próprio arquivo: gloss({ chave: ['Nome', 'definição curta', 'id-da-lição'] }) */
const GLOS = {};
const gloss = o => Object.assign(GLOS, o);
const rich = s =>
  String(s).replace(/\{\{([^|}]+)(?:\|([^}]+))?\}\}/g, (_, t, k) => {
    const key = (k || t).toLowerCase();
    return GLOS[key] ? `<button type="button" class="glo" data-g="${esc(key)}">${t}</button>` : t;
  });
function openGloss(key) {
  const g = GLOS[key];
  if (!g) return;
  const l = g[2] && LESSONS.find(x => x.id === g[2]);
  sheet(
    (box, close) => {
      box.append(h('h2', { style: { paddingRight: '44px' } }, g[0]), h('p', { html: g[1], style: { marginTop: '8px' } }));
      if (l && route() !== l.id)
        box.append(h('p.note', { style: { marginTop: '14px' } }, `A lição “${l.t}” trata disso com calma.`));
      box.append(h('button.btn.go', { style: { width: '100%', marginTop: '18px' }, onclick: () => close() }, 'Voltar à leitura'));
    },
    { label: g[0] }
  );
}
document.addEventListener('click', e => {
  const b = e.target.closest('.glo');
  if (b) {
    e.preventDefault();
    e.stopPropagation();
    openGloss(b.dataset.g);
  }
});
