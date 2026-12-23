/* Desenhos originais: ícones, Toke (o personagem-token), avatares e a cena do farol */
const _u = p =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  x: _u('<path d="M6 6l12 12M18 6L6 18"/>'),
  back: _u('<path d="M15 5l-7 7 7 7"/>'),
  check: _u('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  down: _u('<path d="M6 9l6 6 6-6"/>'),
  up: _u('<path d="M6 15l6-6 6 6"/>'),
  copy: _u(
    '<rect x="9" y="9" width="11" height="11" rx="3"/><path d="M15 5.5A2.5 2.5 0 0012.500 4h-6A2.500 2.500 0 004 6.500v6A2.500 2.500 0 005.500 15"/>'
  ),
  search: _u('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>'),
  filter: _u(
    '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.300"/><circle cx="8.500" cy="17" r="2.300"/>'
  ),
  map: _u(
    '<circle cx="6" cy="18.500" r="2.500"/><circle cx="18" cy="5.500" r="2.500"/><path d="M8.500 18.500H15a3.500 3.500 0 000-7H9a3 3 0 010-6h6"/>'
  ),
  kit: _u(
    '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M9 8V6.500A2.500 2.500 0 0111.500 4h1A2.500 2.500 0 0115 6.500V8M4 13.500h16M12 12v3"/>'
  ),
  book: _u(
    '<path d="M12 6.500C10 5 7.500 4.500 4 4.700v13.600c3.500-.2 6 .3 8 1.700 2-1.400 4.500-1.900 8-1.700V4.700C16.500 4.500 14 5 12 6.500zM12 6.500V20"/>'
  ),
  user: _u('<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/>'),
  out: _u(
    '<path d="M14 4h6v6M20 4l-9 9M18 14v3.500a2.500 2.500 0 01-2.500 2.500h-9A2.500 2.500 0 014 17.500v-9A2.500 2.500 0 016.500 6H10"/>'
  ),
  grip: _u('<path d="M5 8h14M5 12h14M5 16h14"/>'),
  lr: _u('<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>'),
  mao: _u('<path d="M9 12.500V5.200a1.700 1.700 0 013.400 0v5.600l4.900 1a3 3 0 012.300 3.500l-.6 3A4 4 0 0115 21.500h-2.300a4 4 0 01-3-1.300l-4.300-4.900a1.600 1.600 0 012.300-2.200z"/>'),
  olho: _u('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>'),
  play: _u('<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>'),
  again: _u('<path d="M19.500 12a7.500 7.500 0 11-2.200-5.300L20 9.500M20 4.500v5h-5"/>'),
  giro: _u('<path d="M20 12a8 8 0 11-2.600-5.900M20 3v4.500h-4.500"/>'),
  dado: _u('<rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01" stroke-width="2.600"/>'),
  pen: _u('<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/>'),
  flame:
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2c.6 3.600-3.900 5.300-5.800 9C5 15.300 7.600 22 12.300 22c4.500 0 7.200-3.300 7.200-7.300 0-3-1.700-5.200-2.600-6.900-.5 1.500-1.300 2.300-2.300 2.700C15 7.500 14.700 4 13 2z"/></svg>',
  trava: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10V8a5 5 0 0110 0v2h.5a2 2 0 012 2v7a2 2 0 01-2 2h-11a2 2 0 01-2-2v-7a2 2 0 012-2zm2.600 0h4.800V8a2.400 2.400 0 00-4.800 0z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.500 2L5 13.500h5.500L9.500 22 19 9.800h-6z"/></svg>',
  paste: _u('<rect x="5" y="5" width="14" height="16" rx="3"/><path d="M9 5a3 3 0 016 0M9 12h6M9 16h4"/>'),
  send: _u('<path d="M4 11.500L20 4l-6 16-3-6.500z"/>'),
  chat: _u(
    '<path d="M4 7.500A3.500 3.500 0 017.500 4h9A3.500 3.500 0 0120 7.500v5a3.500 3.500 0 01-3.500 3.500H11l-5 4v-4.300a3.500 3.500 0 01-2-3.200z"/>'
  ),
  phone: _u('<rect x="7" y="3" width="10" height="18" rx="3"/><path d="M11 17.500h2"/>'),
  plus: _u('<path d="M12 5v14M5 12h14"/>'),
  spark: _u('<path d="M12 3c.8 5 3.500 8 9 9-5.500 1-8.200 4-9 9-.8-5-3.500-8-9-9 5.500-1 8.200-4 9-9z" fill="currentColor"/>'),
  snd: _u('<path d="M4 9.500v5h3.500L13 19V5L7.500 9.500zM16.500 9a4.500 4.500 0 010 6M19 6.500a8 8 0 010 11"/>')
};
/* Ícones chapados (48) — usam a cor do texto em dois tons */
const _f = p => `<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${p}</svg>`;
const _o = 'opacity=".45"';
const L = {
  aneis: _f(
    `<g fill="none" stroke="currentColor" stroke-width="4.500"><circle cx="24" cy="24" r="19.500" opacity=".4"/><circle cx="24" cy="29.500" r="12" opacity=".7"/></g><circle cx="24" cy="34" r="5.500"/>`
  ),
  linha: _f(
    `<rect x="4" y="25.500" width="40" height="5" rx="2.500" ${_o}/><circle cx="8" cy="28" r="4.500"/><circle cx="20" cy="28" r="6.500"/><circle cx="37" cy="28" r="9"/><path d="M37 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" ${_o}/>`
  ),
  prever: _f(
    `<rect x="4" y="18" width="13" height="12" rx="4"/><rect x="19" y="18" width="10" height="12" rx="4"/><rect x="31" y="6" width="13" height="9" rx="4"/><rect x="31" y="19" width="13" height="9" rx="4" ${_o}/><rect x="31" y="32" width="13" height="9" rx="4" opacity=".25"/>`
  ),
  token: _f(
    `<rect x="4" y="8" width="18" height="14" rx="5"/><rect x="25" y="8" width="19" height="14" rx="5" ${_o}/><rect x="4" y="26" width="11" height="14" rx="5" ${_o}/><rect x="18" y="26" width="26" height="14" rx="5"/>`
  ),
  janela: _f(
    `<rect x="5" y="6" width="38" height="36" rx="8" ${_o}/><rect x="12" y="13" width="24" height="5" rx="2.500"/><rect x="12" y="21.500" width="24" height="5" rx="2.500"/><rect x="12" y="30" width="14" height="5" rx="2.500"/>`
  ),
  modelos: _f(
    `<rect x="5" y="28" width="10" height="14" rx="4" ${_o}/><rect x="19" y="18" width="10" height="24" rx="4" opacity=".7"/><rect x="33" y="6" width="10" height="36" rx="4"/>`
  ),
  esforco: _f(
    `<path d="M24 8A19 19 0 005 27a18 18 0 004 11h30a18 18 0 004-11A19 19 0 0024 8z" ${_o}/><path d="M22 28L34 15l-7 16z"/><circle cx="24" cy="29.500" r="4.500"/>`
  ),
  ptcf: _f(
    `<path d="M10 16h6.200a6.300 6.300 0 119.600 0H32a3 3 0 013 3v6.200a6.300 6.300 0 110 9.600V41a3 3 0 01-3 3H10a3 3 0 01-3-3v-5.700a6.300 6.300 0 100-10.600V19a3 3 0 013-3z"/>`
  ),
  escrever: _f(
    `<path d="M14 6h20a9 9 0 019 9v11a9 9 0 01-9 9H25L13.500 44.500c-.8.700-1.500.200-1.500-.8V35a9 9 0 01-7-9V15a9 9 0 019-9z" ${_o}/><rect x="13" y="14" width="22" height="5" rx="2.500"/><rect x="13" y="22.500" width="13" height="5" rx="2.500"/>`
  ),
  iterar: _f(
    `<path d="M24 6a18 18 0 1017.700 21.300l-6-1.300A12 12 0 1124 12c3.200 0 6 1.200 8.200 3.200L27 20h16V5l-6.300 6A18 18 0 0024 6z"/><circle cx="24" cy="24" r="5" ${_o}/>`
  ),
  caixa: _f(
    `<rect x="4" y="16" width="40" height="26" rx="7" ${_o}/><path d="M17 16v-3a5 5 0 015-5h4a5 5 0 015 5v3h-5v-3h-4v3z"/><rect x="4" y="25" width="40" height="5"/><rect x="19" y="22" width="10" height="11" rx="3"/>`
  ),
  balanca: _f(
    `<rect x="22" y="6" width="4" height="34" rx="2"/><rect x="8" y="10" width="32" height="4" rx="2"/><path d="M3 26h16a8 8 0 01-16 0zM29 22h16a8 8 0 01-16 0z"/><path d="M11 13l-7 13h14zM37 13l-7 9h14z" ${_o}/><rect x="14" y="39" width="20" height="4" rx="2"/>`
  ),
  pico: _f(
    `<path d="M4 40L18 12l8 14 6-8 12 22z" ${_o}/><path d="M18 12l5 9-4 3-4-2-2 1z"/><rect x="33" y="5" width="3" height="14" rx="1.500"/><path d="M36 5l9 4-9 4z"/>`
  ),
  zero: _f(
    `<circle cx="24" cy="24" r="20" ${_o}/><path d="M24 11c-5.500 0-9 5-9 13s3.500 13 9 13 9-5 9-13-3.500-13-9-13zm0 6c2 0 3 2.700 3 7s-1 7-3 7-3-2.700-3-7 1-7 3-7z"/>`
  ),
  imagem: _f(
    `<rect x="4" y="7" width="40" height="34" rx="8" ${_o}/><circle cx="15" cy="17" r="4"/><path d="M8 37l11-13 7 8 6-6 9 11z"/>`
  ),
  pincel: _f(
    `<path d="M42 6c2 2 .5 5-1 7L25 31l-7-7L35 7c2-1.500 5-3 7-1z"/><path d="M16 26l7 7c0 6-5 9-17 9 4-3 3-6 4-10a6.500 6.500 0 016-6z" ${_o}/>`
  ),
  camera: _f(
    `<rect x="3" y="14" width="29" height="24" rx="7" ${_o}/><path d="M34 22l10-6v20l-10-6z"/><circle cx="12" cy="9" r="5"/><circle cx="24" cy="9" r="5"/><circle cx="17.500" cy="26" r="5"/>`
  ),
  filme: _f(
    `<path fill-rule="evenodd" d="M9 7h30a5 5 0 015 5v24a5 5 0 01-5 5H9a5 5 0 01-5-5V12a5 5 0 015-5zM8.500 11v4h5v-4zm8.700 0v4h5v-4zm8.600 0v4h5v-4zm8.700 0v4h5v-4zM8.500 33v4h5v-4zm8.700 0v4h5v-4zm8.600 0v4h5v-4zm8.700 0v4h5v-4zM8 18.500v11h14.500v-11zm17.500 0v11H40v-11z"/><path d="M8 18.500h14.500v11H8zM25.500 18.500H40v11H25.500z" ${_o}/>`
  ),
  onda: _f(
    `<rect x="4" y="19" width="5" height="10" rx="2.500"/><rect x="12" y="11" width="5" height="26" rx="2.500"/><rect x="20" y="5" width="5" height="38" rx="2.500"/><rect x="28" y="14" width="5" height="20" rx="2.500" ${_o}/><rect x="36" y="20" width="5" height="8" rx="2.500" ${_o}/>`
  ),
  lupa: _f(
    `<circle cx="20" cy="20" r="16" ${_o}/><rect x="30" y="26" width="7" height="20" rx="3.500" transform="rotate(-45 33 30)"/><path d="M18 11h4.500l-.6 11h-3.300z"/><circle cx="20.200" cy="26.500" r="2.500"/>`
  ),
  cadeado: _f(
    `<path d="M13 21v-5a11 11 0 0122 0v5h-6v-5a5 5 0 00-10 0v5z" ${_o}/><rect x="7" y="20" width="34" height="23" rx="8"/><circle cx="24" cy="30" r="3.500" fill="#fff"/><rect x="22.300" y="31" width="3.400" height="7" rx="1.700" fill="#fff"/>`
  ),
  terminal: _f(
    `<rect x="4" y="7" width="40" height="34" rx="8" ${_o}/><path d="M12 16l8 7-8 7" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><rect x="23" y="29" width="13" height="4.500" rx="2.200"/>`
  ),
  plugue: _f(
    `<rect x="14" y="4" width="5" height="13" rx="2.500"/><rect x="29" y="4" width="5" height="13" rx="2.500"/><path d="M9 14h30v7a15 15 0 01-30 0z"/><rect x="21.500" y="34" width="5" height="11" rx="2.500" ${_o}/>`
  ),
  cartao: _f(
    `<rect x="11" y="4" width="30" height="34" rx="7" ${_o}/><rect x="6" y="10" width="30" height="34" rx="7"/><path d="M21 17l2.500 6 6 2.500-6 2.500-2.500 6-2.500-6-6-2.500 6-2.500z" fill="#fff"/>`
  ),
  calendario: _f(
    `<rect x="5" y="9" width="38" height="34" rx="8" ${_o}/><path d="M13 9h22a8 8 0 018 8v2H5v-2a8 8 0 018-8z"/><rect x="13" y="4" width="5" height="10" rx="2.500"/><rect x="30" y="4" width="5" height="10" rx="2.500"/><rect x="13" y="25" width="7" height="7" rx="2"/><rect x="27" y="25" width="7" height="7" rx="2"/>`
  ),
  diploma: _f(
    `<path d="M24 6L2 17l22 11 22-11z"/><path d="M11 25v9c3 4 8 6 13 6s10-2 13-6v-9l-13 6.500z" ${_o}/><rect x="41" y="18" width="3" height="16" rx="1.500"/>`
  ),
  coracao: _f(
    `<path d="M24 43C11 34 4 27 4 18A10.500 10.500 0 0124 13a10.500 10.500 0 0120 5c0 9-7 16-20 25z" ${_o}/><path d="M3 24h12l4-8 6 15 4-7h16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
  ),
  relogio: _f(
    `<circle cx="24" cy="27" r="17" ${_o}/><rect x="19" y="3" width="10" height="6" rx="3"/><path d="M24 17v11l7 4" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>`
  ),
  helice: _f(
    `<path d="M12 4c0 13 24 13 24 26 0 7-6 9-6 14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M36 4c0 13-24 13-24 26 0 7 6 9 6 14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" ${_o}/>`
  ),
  bandeira: _f(`<rect x="9" y="4" width="5" height="40" rx="2.500"/><path d="M14 7h26l-6 9 6 9H14z" ${_o}/>`),
  globo: _f(
    `<circle cx="24" cy="24" r="20" ${_o}/><g fill="none" stroke="currentColor" stroke-width="4"><circle cx="24" cy="24" r="18"/><ellipse cx="24" cy="24" rx="8" ry="18"/><path d="M6 24h36"/></g>`
  ),
  livro: _f(`<path d="M24 11C18 7 11 6 4 7v31c7-1 14 0 20 4z"/><path d="M24 11c6-4 13-5 20-4v31c-7-1-14 0-20 4z" ${_o}/>`),
  estrela: _f(`<path d="M24 4l6 13 14 2-10 10 2.500 14L24 36.500 11.500 43 14 29 4 19l14-2z"/>`)
};

/* Toke parado: retrato 3D desenhado por tools/retratos.js. humor: feliz, uau, pensa, festa, serio.
   Onde ele está em destaque, tokeVivo (estudio.js) põe a versão animada por cima. */
const tokeSrc = m => (typeof RETRATOS === 'undefined' ? '' : RETRATOS.toke[m] || RETRATOS.toke.feliz);
const toke = (m = 'feliz', cls = '') =>
  `<img class="toke ${cls}" src="${tokeSrc(m)}" alt="" width="100" height="108" draggable="false">`;

/* Os 12 personagens, na ordem de BON.DEF */
const AV = ['Toke', 'Gota', 'Nuvem', 'Planeta', 'Cacto', 'Gato', 'Polvo', 'Robô', 'Cogumelo', 'Raposa', 'Farol', 'Foguete'];

/* A cena do farol: usada em geração, edição e vídeo */
const SKY = {
  dia: ['#5FB4F5', '#CDEBFF', '#1D7FC4', '#0F5F9E', '#FFE27A'],
  poente: ['#28408F', '#FF9E6B', '#23539B', '#173B7A', '#FFD36E'],
  noite: ['#020D2C', '#123C80', '#0A2C63', '#061D47', '#F3F7FF']
};
function scene(o = {}) {
  o = Object.assign(
    {
      hora: 'poente',
      estilo: 'plano',
      clima: 'limpo',
      quadro: 'aberto',
      faixa: '#C62368',
      barco: '#fff',
      vela: '#FFC649',
      mostra: 'farol,barco,sol,nuvem,rocha',
      cx: 0,
      cy: 0,
      z: 1,
      rot: 0,
      uid: 's' + (scene.n = (scene.n || 0) + 1)
    },
    o
  );
  const [a, b, m1, m2, su] = SKY[o.hora],
    has = k => o.mostra.includes(k),
    u = o.uid,
    night = o.hora === 'noite',
    ln = o.estilo === 'traço';
  const par = d => `transform="translate(${-o.cx * d} ${-o.cy * d})"`;
  const fil =
    o.estilo === 'aquarela'
      ? `<filter id="${u}w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="13"/><feGaussianBlur stdDeviation=".7"/></filter>`
      : '';
  const zoom = {
    aberto: 'translate(0 0) scale(1)',
    medio: 'translate(-204 -70) scale(1.62)',
    close: 'translate(-488 -110) scale(2.7)'
  }[o.quadro];
  const F = c => (ln ? `fill="#F3F7FF" stroke="#00205B" stroke-width="2"` : `fill="${c}"`);
  const farol = has('farol')
    ? `<g class="c-farol" ${par(1)}><path class="c-costa" d="M186 152q30-26 74-22 34 4 74 30v60H186z" ${F(night ? '#0B2A52' : '#1B4A4F')}/><path class="c-mato" d="M214 146q26-10 50-6 20 4 36 14l-10 10H200z" ${F(night ? '#12406B' : '#2F7F6B')}/>${night || o.hora === 'poente' ? `<path class="c-feixe" d="M240 56L60 22v52zM240 56l120-22v44z" fill="#FFE9A8" opacity="${night ? 0.38 : 0.2}"/>` : ''}<path d="M229 70h22l6 72h-34z" ${F('#fff')}/><path d="M228 84h24.200l1.300 15H226.700zM225.400 114h29.200l1.300 15h-31.800z" fill="${ln ? '#CFE0F8' : o.faixa}"/><path d="M244 70h7l6 72h-9z" fill="#00205B" opacity=".16"/><rect x="226" y="66" width="28" height="5" rx="2.500" ${F('#00205B')}/><rect class="c-luz" x="231" y="49" width="18" height="17" rx="3" ${F('#FFE27A')}/><path d="M227 50l13-13 13 13z" ${F('#00205B')}/><rect x="236" y="129" width="8" height="13" rx="4" fill="#00205B"/></g>`
    : '';
  const barco = has('barco')
    ? `<g ${par(1.5)}><g transform="translate(${o.bx ?? 92} ${o.by ?? 166})"><path d="M-3-6V-52L-34-6z" ${F(o.vela)}/><path d="M3-6V-58L30-6z" ${F('#fff')}/><rect x="-1.500" y="-60" width="3" height="58" fill="#00205B"/><path d="M-36 0h72l-12 17h-48z" ${F(o.barco)}/><path d="M-30 9h60l-6 8h-48z" fill="#00205B" opacity=".22"/><ellipse cx="0" cy="19" rx="42" ry="3.500" fill="#fff" opacity=".28"/></g></g>`
    : '';
  const est = night
    ? Array.from(
        { length: 26 },
        (_, i) =>
          `<circle cx="${(i * 73) % 320}" cy="${((i * 41) % 88) + 4}" r="${0.7 + (i % 3) * 0.5}" fill="#fff" opacity="${0.5 + (i % 4) * 0.12}"/>`
      ).join('')
    : '';
  const chuva =
    o.clima === 'chuva'
      ? `<g stroke="#DDEBFF" stroke-width="1.600" opacity=".65" stroke-linecap="round">${Array.from({ length: 46 }, (_, i) => `<path d="M${(i * 57) % 340} ${(i * 37) % 200}l-5 14"/>`).join('')}</g>`
      : '';
  const nevoa =
    o.clima === 'névoa'
      ? '<g fill="#fff"><rect x="-20" y="86" width="360" height="26" rx="13" opacity=".35"/><rect x="40" y="110" width="340" height="24" rx="12" opacity=".42"/><rect x="-60" y="138" width="330" height="26" rx="13" opacity=".34"/></g>'
      : '';
  return `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${o.alt || 'Ilustração de um farol na costa com um veleiro'}"><defs><linearGradient id="${u}a" x2="0" y2="1"><stop stop-color="${ln ? '#fff' : a}"/><stop offset="1" stop-color="${ln ? '#E8F0FC' : b}"/></linearGradient><linearGradient id="${u}b" x2="0" y2="1"><stop stop-color="${ln ? '#DCE8FA' : m1}"/><stop offset="1" stop-color="${ln ? '#C3D5F3' : m2}"/></linearGradient>${fil}</defs><g transform="translate(160 100) rotate(${o.rot}) scale(${o.z}) translate(-160 -100)"><g ${fil ? `filter="url(#${u}w)"` : ''}><g transform="${zoom}"><rect x="-120" y="-90" width="560" height="260" fill="url(#${u}a)"/><g ${par(0.15)}><g class="c-estrelas">${est}</g>${has('sol') ? (night && !ln ? `<path class="c-lua" d="M${o.sx ?? 112} 25a17 17 0 1017 21 13 13 0 01-17-21z" fill="${su}"/>` : `<circle cx="${o.sx ?? 112}" cy="${o.hora === 'dia' ? 44 : o.hora === 'poente' ? 104 : 42}" r="23" ${ln ? 'fill="#fff" stroke="#00205B" stroke-width="2"' : `fill="${su}"`}/>`) : ''}</g><g ${par(0.35)}>${has('nuvem') ? `<g class="c-nuvem" ${ln ? 'fill="#fff" stroke="#00205B" stroke-width="1.600"' : `fill="#fff" opacity="${night ? 0.16 : 0.82}"`}><path d="M20 52a10 10 0 011-20 14 14 0 0127-3 12 12 0 013 23z"/><path d="M262 34a8 8 0 010-16 12 12 0 0123-2 9 9 0 012 18z"/></g>` : ''}<path class="c-serra" d="M-120 122q50-34 96-14 40-22 84 2 44-20 92 4 60-22 110 6 60-18 180 8v20h-562z" ${F(night ? '#0E3163' : o.hora === 'dia' ? '#5C9FC9' : '#4A5EA6')} opacity="${ln ? 1 : 0.8}"/></g><rect x="-120" y="122" width="560" height="180" fill="url(#${u}b)"/><g stroke="${ln ? '#00205B' : '#fff'}" stroke-width="2" stroke-linecap="round" opacity="${ln ? 0.35 : 0.28}" ${par(0.8)}><path d="M18 138h34M70 148h22M130 140h40M20 180h46M120 176h58M250 186h40M-60 160h40M330 170h50"/></g>${farol}${barco}<g ${par(2.2)}>${has('rocha') ? `<path class="c-rocha" d="M-140 214V188q50-18 96-4 30-16 62 6 14 10 30 24z" ${F(night ? '#041738' : '#10314A')}/><path class="c-rocha" d="M270 214q10-22 40-20 24-14 60-2l90 6v24z" ${F(night ? '#041738' : '#10314A')}/>` : ''}</g>${nevoa}${chuva}</g></g></g>${o.estilo === 'pixel' ? '' : ''}</svg>`;
}
/* A mesma cena com a hora solta, de 0 (dia) a 200 (noite). Desenha uma vez; depois só mistura cores, alturas e brilhos
   entre cinco momentos vizinhos, e por isso não há salto em posição nenhuma. */
const HORAS = {
  ceuA: ['#5FB4F5', '#5A97DC', '#28408F', '#13245F', '#020D2C'],
  ceuB: ['#CDEBFF', '#FFE6BD', '#FF9E6B', '#94619F', '#123C80'],
  marA: ['#1D7FC4', '#2B70B2', '#23539B', '#153C7E', '#0A2C63'],
  marB: ['#0F5F9E', '#1A508D', '#173B7A', '#0E2B60', '#061D47'],
  serra: ['#5C9FC9', '#6B8FC0', '#4A5EA6', '#283F80', '#0E3163'],
  costa: ['#1B4A4F', '#1B4A4F', '#1B4A4F', '#133A51', '#0B2A52'],
  mato: ['#2F7F6B', '#2F7F6B', '#2F7F6B', '#20606B', '#12406B'],
  rocha: ['#10314A', '#10314A', '#10314A', '#0A2441', '#041738'],
  nuvem: ['#FFFFFF', '#FFF4E2', '#FFDCC8', '#C9B8DE', '#FFFFFF'],
  sol: ['#FFE27A', '#FFDC68', '#FFD36E', '#FF9A62', '#FF7E5E'],
  luz: ['#DCE8F8', '#F2E6BE', '#FFE27A', '#FFE890', '#FFF1B8'],
  solY: [40, 70, 104, 142, 176],
  solX: [84, 98, 112, 124, 134],
  halo: [0.22, 0.3, 0.46, 0.3, 0],
  luaY: [96, 96, 82, 34, 0],
  lua: [0, 0, 0, 0.55, 1],
  estrelas: [0, 0, 0.06, 0.5, 1],
  nuvemO: [0.82, 0.8, 0.7, 0.36, 0.16],
  feixe: [0, 0.05, 0.2, 0.36, 0.5],
  clarao: [0, 0.08, 0.34, 0.6, 0.8],
  brilhoSol: [0.16, 0.36, 0.72, 0.34, 0],
  brilhoLua: [0, 0, 0, 0.22, 0.5]
};
const RGB = Object.fromEntries(
  Object.entries(HORAS)
    .filter(([, l]) => l[0][0] === '#')
    .map(([k, l]) => [k, l.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)))])
);
function horas(v) {
  const e = h('div.scene', { html: scene({ uid: 'onb', hora: 'noite' }) }),
    q = c => $$('.c-' + c, e),
    [a, b] = $$('linearGradient', e).map(g => $$('stop', g)),
    svg = t => frag(`<svg xmlns="http://www.w3.org/2000/svg"><g>${t}</g></svg>`).firstChild,
    set = (l, k, x) => l.forEach(n => n.setAttribute(k, x));
  /* o rastro na água alarga e se espaça conforme chega perto */
  const rastro = svg(
      [0, 1, 2, 3, 4, 5]
        .map(i => `<rect x="${-(9 + i * 3.4)}" y="${125 + i * i * 1.5 + i * 5}" width="${18 + i * 6.8}" height="${2 + i * 0.45}" rx="1.6"/>`)
        .join('')
    ),
    prata = rastro.cloneNode(true),
    halo = svg('<circle r="46" fill="url(#onbh)"/><circle r="23"/>'),
    clarao = svg('<circle cx="240" cy="57" r="30" fill="url(#onbl)"/>'),
    lua = q('lua')[0],
    farol = q('farol')[0];
  $('defs', e).append(
    ...svg(
      '<radialGradient id="onbh"><stop offset=".45" stop-color="#FFE9B0"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/></radialGradient><radialGradient id="onbl"><stop stop-color="#FFF6CF"/><stop offset="1" stop-color="#FFE27A" stop-opacity="0"/></radialGradient>'
    ).children
  );
  lua.before(halo);
  farol.before(rastro, prata);
  q('luz')[0].before(clarao);
  prata.setAttribute('fill', '#DCE9FF');
  prata.setAttribute('transform', 'translate(162 0)');
  e.hora = v => {
    const p = clamp(v / 50, 0, 4),
      i = Math.min(3, Math.floor(p)),
      f = p - i,
      n = k => +lerp(HORAS[k][i], HORAS[k][i + 1], f).toFixed(3),
      c = k => `rgb(${RGB[k][i].map((x, j) => Math.round(lerp(x, RGB[k][i + 1][j], f)))})`;
    set([a[0]], 'stop-color', c('ceuA'));
    set([a[1]], 'stop-color', c('ceuB'));
    set([b[0]], 'stop-color', c('marA'));
    set([b[1]], 'stop-color', c('marB'));
    ['serra', 'costa', 'mato', 'rocha', 'nuvem', 'luz'].forEach(k => set(q(k), 'fill', c(k)));
    halo.setAttribute('transform', `translate(${n('solX')} ${n('solY')})`);
    halo.firstChild.setAttribute('opacity', n('halo'));
    halo.lastChild.setAttribute('fill', c('sol'));
    rastro.setAttribute('fill', c('sol'));
    rastro.setAttribute('transform', `translate(${n('solX')} 0)`);
    rastro.setAttribute('opacity', n('brilhoSol'));
    lua.setAttribute('transform', `translate(46 ${n('luaY')})`);
    lua.setAttribute('opacity', n('lua'));
    prata.setAttribute('opacity', n('brilhoLua'));
    set(q('estrelas'), 'opacity', n('estrelas'));
    set(q('nuvem'), 'opacity', n('nuvemO'));
    set(q('feixe'), 'opacity', n('feixe'));
    clarao.setAttribute('opacity', n('clarao'));
  };
  e.hora(v);
  return e;
}
