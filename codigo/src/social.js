/* Anúncio social: apresenta ONGs reais (src/ongs.js) sem interromper o estudo.
   Aparece no fim de uma lição ou avaliação e no pé da trilha. No máximo um card por sessão.
   Tudo fica em KEY + ':social', só neste aparelho: { on, v: vistas, n: dispensadas, seq, ult, cat }. */
const SOCIAL = (() => {
  const DIA = 864e5,
    CHAVE = KEY + ':social',
    /* a mesma ONG só volta depois de 7 dias; com "Agora não", depois de 30 */
    VOLTA = 7,
    RECUSA = 30,
    /* dias de espera entre cards depois de 0, 1, 2, 3 ou mais recusas seguidas */
    FOLGA = [0, 0, 3, 7];
  let E = { on: true, v: {}, n: {}, seq: 0, ult: 0, cat: '' },
    usou = false;
  try {
    E = Object.assign(E, JSON.parse(localStorage.getItem(CHAVE) || '{}'));
    usou = !!sessionStorage.getItem(CHAVE);
  } catch (_) {}
  const grava = () => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(E));
    } catch (_) {}
  };
  const escolhe = (agora = Date.now()) => {
    if (!E.on || usou || agora - E.ult < FOLGA[Math.min(E.seq, 3)] * DIA) return null;
    const pode = ONGS.filter(o => agora - (E.v[o.id] || 0) >= VOLTA * DIA && agora - (E.n[o.id] || 0) >= RECUSA * DIA),
      outra = pode.filter(o => o.categoria !== E.cat),
      l = outra.length ? outra : pode,
      velha = Math.min(...l.map(o => E.v[o.id] || 0)),
      f = l.filter(o => (E.v[o.id] || 0) === velha);
    return f[Math.floor(Math.random() * f.length)] || null;
  };
  /* só conta como mostrado quando a pessoa de fato o vê */
  const conta = (el, o) => {
    if (usou || !el.isConnected) return;
    usou = true;
    E.v[o.id] = E.ult = Date.now();
    E.cat = o.categoria;
    grava();
    try {
      sessionStorage.setItem(CHAVE, '1');
    } catch (_) {}
    $$('.ong.vez').forEach(x => x !== el && x.remove());
  };
  const card = () => {
    const o = escolhe();
    if (!o) return null;
    const el = h(
      'aside.ong.vez',
      { 'aria-label': 'Anúncio social: ' + o.nome },
      h('button.selo', { onclick: sobreSocial, 'aria-label': 'Anúncio social. O que é isto?' }, 'Anúncio social'),
      cabeca(o, 'b'),
      h('p', o.descricao),
      h(
        'div.row',
        linkOng(o, () => {
          E.seq = 0;
          grava();
        }),
        h(
          'button.btn.sm.ghost',
          {
            onclick: () => {
              E.n[o.id] = Date.now();
              E.seq++;
              grava();
              const r = h('p.note.ong-fim', { role: 'status', tabindex: '-1' }, 'Certo. Esta ONG fica pelo menos 30 dias sem aparecer.');
              el.replaceWith(r);
              r.focus({ preventScroll: true });
            }
          },
          'Agora não'
        )
      )
    );
    if (window.IntersectionObserver) {
      const io = new IntersectionObserver(
        l => {
          if (!l.some(e => e.isIntersecting)) return;
          io.disconnect();
          conta(el, o);
        },
        { threshold: 0.5 }
      );
      io.observe(el);
    } else setTimeout(() => conta(el, o), 0);
    return el;
  };
  return {
    card,
    escolhe,
    get on() {
      return E.on;
    },
    set on(v) {
      E.on = v;
      grava();
    },
    titulo: 'Este app é 100% gratuito. Para sempre.',
    texto: [
      'Sem assinatura e sem anúncios de produtos. Em vez disso, você vai conhecer algumas ONGs da causa animal e de quem ajuda pessoas em situação de vulnerabilidade social.',
      'São só cards de apresentação, em momentos que não atrapalham seu aprendizado. Se quiser, toque e veja o Instagram delas. Se não quiser, siga estudando.'
    ]
  };
})();
const CORACAO =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21C5 15.500 2 12 2 8a5.200 5.200 0 0110-2 5.200 5.200 0 0110 2c0 4-3 7.500-10 13z"/></svg>';
const iniciais = n =>
  n
    .split(/[\s–]+/)
    .filter(x => /^[A-ZÀ-Ú]/.test(x))
    .slice(0, 2)
    .map(x => x[0])
    .join('');
const fotoOng = o =>
  FOTO_ONG[o.foto] ? h('img.foto', { src: FOTO_ONG[o.foto], alt: 'Foto de perfil: ' + o.nome, width: 60, height: 60 }) : h('span.foto', { 'aria-hidden': 'true' }, iniciais(o.nome));
const cabeca = (o, tag, extra) =>
  h('div.quem', fotoOng(o), h('div', h(tag, o.nome), extra, h('span.causa.' + o.categoria, h('span', { html: CORACAO }), 'Causa ' + o.categoria)));
/* noreferrer: o Instagram não fica sabendo de onde a pessoa veio */
const linkOng = (o, aoAbrir) =>
  h(
    'a.btn.sm',
    { href: o.link, target: '_blank', rel: 'noopener noreferrer', onclick: aoAbrir || null, 'aria-label': `Conhecer no Instagram: ${o.nome}` },
    'Conhecer no Instagram',
    h('span', { html: I.out })
  );
/* ilustração das boas-vindas */
const rodaOngs = () =>
  h(
    'div.roda-ongs',
    { 'aria-hidden': 'true' },
    ['amigocao', 'apae', 'balaio', 'jugotinhas', 'proanima'].map(k => {
      const f = fotoOng(ONGS.find(o => o.id === k) || ONGS[0]);
      if (f.alt) f.alt = '';
      return f;
    })
  );
function sobreSocial() {
  sheet(
    (box, close) =>
      box.append(
        h('h2', SOCIAL.titulo),
        h('div.stack', { style: { gap: '12px', margin: '10px 0 18px' } }, SOCIAL.texto.map(t => h('p', t)), h('p.note', 'No máximo um card por sessão. Dá para desligar em Perfil, em "Mostrar anúncios sociais". Suas escolhas ficam só neste aparelho.')),
        h('button.btn.go', { onclick: () => close() }, 'Entendi')
      ),
    { label: 'Sobre os anúncios sociais' }
  );
}
/* pé da trilha: depois do último ponto, nunca por cima */
const peSocial = () =>
  SOCIAL.on
    ? h(
        'section.pe-social',
        h('h2', 'Conheça quem faz o bem'),
        SOCIAL.card(),
        h('button.btn.sm.ghost', { onclick: () => go('iniciativas') }, 'Ver todas as iniciativas')
      )
    : null;
const secSocial = sw => [
  h('h2.sec', 'Anúncios sociais'),
  h(
    'div.stack',
    sw('Mostrar anúncios sociais', 'Um card de ONG no fim de uma lição ou da trilha', SOCIAL.on, v => {
      SOCIAL.on = v;
      S.ok();
    }),
    h(
      'div.row',
      h('button.btn.sm', { onclick: () => go('iniciativas') }, 'Iniciativas que apoiamos'),
      h('button.btn.sm', { onclick: sobreSocial }, 'Sobre os anúncios sociais')
    )
  )
];
function vIniciativas() {
  main.replaceChildren(
    h(
      'div.wrap.inic',
      h('button.btn.sm.ghost', { style: { paddingLeft: 0 }, onclick: () => go('perfil') }, h('span', { html: I.back }), 'Perfil'),
      h('div.vh', h('h1', 'Iniciativas que apoiamos'), h('p', `${ONGS.length} ONGs de Formosa e do Centro-Oeste, todas com CNPJ. O botão abre o Instagram de cada uma.`)),
      [
        ['animal', 'Causa animal'],
        ['humana', 'Causa humana']
      ].map(([c, t]) => [
        h('h2.sec', t),
        h(
          'div.ongs',
          ONGS.filter(o => o.categoria === c).map(o =>
            h('article.ong', cabeca(o, 'h3', h('span.cidade', o.cidade)), h('p', o.descricao), h('small', 'CNPJ ' + o.cnpj), linkOng(o))
          )
        )
      ]),
      h('p.fact', { style: { marginTop: '20px' } }, 'Dados conferidos em 23 de dezembro de 2026. O CNPJ comprova que a entidade existe, mas não audita as contas dela.')
    )
  );
}
