/* Plataforma: onde o curso está aberto, instalação, arquivos para baixar, cópia do progresso e versão nova.
   MOLDE, VERSAO e ENDERECO são escritos por tools/build.py. Ordem no build: antes de app.js. */
const CASA = window.claude && typeof window.claude.use === 'function' ? window.claude : null;
/* moldura de outra página, como a do Claude: dali o navegador não instala o curso */
const DENTRO = !!CASA || window.top !== window;
const usa = n =>
  CASA
    ? Promise.resolve()
        .then(() => CASA.use(n))
        .catch(() => null)
    : Promise.resolve(null);
const APARELHO = (() => {
  const u = navigator.userAgent,
    pad = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const so =
    /iP(hone|ad|od)/.test(u) || pad
      ? 'ios'
      : /Android/.test(u)
        ? 'android'
        : /CrOS/.test(u)
          ? 'cros'
          : /Mac/.test(u)
            ? 'mac'
            : /Windows/.test(u)
              ? 'win'
              : 'linux';
  /* Navegador embutido em rede social não instala nada: o caminho começa por sair dele */
  const preso = /FBAN|FBAV|Instagram|Line\/|LinkedInApp|TikTok|Snapchat|; wv\)/.test(u) || (so === 'ios' && !/Safari\//.test(u));
  const nav = /Edg/.test(u)
    ? 'edge'
    : /Firefox|FxiOS/.test(u)
      ? 'firefox'
      : /SamsungBrowser/.test(u)
        ? 'samsung'
        : /Chrome|CriOS|Chromium/.test(u)
          ? 'chrome'
          : 'safari';
  return { so, nav, preso, movel: so === 'ios' || so === 'android' };
})();
const emApp = () =>
  navigator.standalone === true ||
  ['standalone', 'minimal-ui', 'fullscreen', 'window-controls-overlay'].some(m => matchMedia(`(display-mode:${m})`).matches);
const EST = { desktop: null, inst: '', baixar: null, convite: null, offline: false, feito: false };
const LUGAR = () =>
  DENTRO
    ? EST.desktop && EST.desktop.app
      ? 'claude-app'
      : 'claude'
    : !/^https?:/.test(location.protocol)
      ? 'arquivo'
      : emApp()
        ? 'app'
        : 'site';

const _svg = p =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const _dl = _svg('<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>'),
  _pc = _svg('<rect x="4" y="5" width="16" height="11" rx="2.500"/><path d="M2.500 19.500h19"/>');

/* ---------- Arquivos: o curso refeito a partir do texto original da página, nunca do que está na tela ---------- */
/* levado = registro do progresso que viaja dentro do arquivo; a cópia para outra pessoa sai sem ele */
const fonte = (tipo, levado) => {
  const c = $('#toke-css'),
    j = $('#toke-js');
  if (!c || !j || !MOLDE) return null;
  return (
    MOLDE.a +
    MOLDE[tipo] +
    MOLDE.b +
    c.textContent +
    MOLDE.c.replace('<script id="toke-js">', x => (levado ? mala(levado) : '') + x) +
    j.textContent +
    MOLDE.d
  );
};
const mala = d =>
  `<script type="application/json" id="toke-levado">${JSON.stringify({ em: Date.now(), d }).replace(/</g, '\\u003c')}<\/script>\n`;
const texto = s => new TextEncoder().encode(s);
/* Ícone desenhado na hora. escala encolhe o Toke; sem canto, preenche o quadrado inteiro */
const icone = (escala = 1, canto = true) =>
  MOLDE.icone
    .replace('rx="116"', canto ? 'rx="116"' : 'rx="0"')
    .replace('<g transform="', `<g transform="translate(${256 * (1 - escala)} ${256 * (1 - escala)}) scale(${escala}) `);
const desenha = (svg, w, ht = w, k = 1, fundo) =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => {
      const c = h('canvas');
      c.width = w;
      c.height = ht;
      const g = c.getContext('2d'),
        s = Math.min(w, ht) * k;
      if (fundo) {
        g.fillStyle = fundo;
        g.fillRect(0, 0, w, ht);
      }
      g.drawImage(i, (w - s) / 2, (ht - s) / 2, s, s);
      ok(c);
    };
    i.onerror = no;
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
const png = async (svg, w) => {
  const c = await desenha(svg, w),
    b = await new Promise(r => c.toBlob(r, 'image/png'));
  return new Uint8Array(await b.arrayBuffer());
};
/* .ico com um PNG dentro */
const ico = (d, s) => {
  const b = new Uint8Array(22 + d.length),
    v = new DataView(b.buffer);
  v.setUint16(2, 1, true);
  v.setUint16(4, 1, true);
  b[6] = b[7] = s;
  v.setUint16(10, 1, true);
  v.setUint16(12, 32, true);
  v.setUint32(14, d.length, true);
  v.setUint32(18, 22, true);
  b.set(d, 22);
  return b;
};
async function zipar(lista) {
  const T = [...Array(256)].map((_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  const crc = d => {
    let c = -1;
    for (const x of d) c = T[(c ^ x) & 255] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
  const bloco = campos => {
    const b = new DataView(new ArrayBuffer(campos.reduce((n, [t]) => n + t, 0)));
    let o = 0;
    for (const [t, v] of campos) {
      t === 2 ? b.setUint16(o, v, true) : b.setUint32(o, v, true);
      o += t;
    }
    return new Uint8Array(b.buffer);
  };
  const D = new Date(),
    hora = (D.getHours() << 11) | (D.getMinutes() << 5) | (D.getSeconds() >> 1),
    dia = ((D.getFullYear() - 1980) << 9) | ((D.getMonth() + 1) << 5) | D.getDate();
  const corpo = [],
    indice = [];
  let pos = 0;
  for (const [nome, d] of lista) {
    const n = texto(nome);
    let z = d,
      m = 0;
    if (window.CompressionStream && !nome.endsWith('.png'))
      try {
        z = new Uint8Array(
          await new Response(new Blob([d]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()
        );
        m = 8;
      } catch (_) {
        z = d;
      }
    const comum = [
      [2, 20],
      [2, 0x800],
      [2, m],
      [2, hora],
      [2, dia],
      [4, crc(d)],
      [4, z.length],
      [4, d.length],
      [2, n.length],
      [2, 0]
    ];
    corpo.push(bloco([[4, 0x04034b50], ...comum]), n, z);
    indice.push(bloco([[4, 0x02014b50], [2, 20], ...comum, [2, 0], [2, 0], [2, 0], [4, 0], [4, pos]]), n);
    pos += 30 + n.length + z.length;
  }
  const tam = indice.reduce((n, x) => n + x.length, 0);
  const fim = bloco([
    [4, 0x06054b50],
    [2, 0],
    [2, 0],
    [2, lista.length],
    [2, lista.length],
    [4, tam],
    [4, pos],
    [2, 0]
  ]);
  return new Blob([...corpo, ...indice, fim], { type: 'application/zip' });
}
const pacote = async () =>
  zipar([
    ['index.html', texto(fonte('pwa'))],
    ...Object.entries(MOLDE.pasta).map(([n, t]) => [n, texto(t)]),
    ['icons/favicon.svg', texto(MOLDE.icone)],
    ['favicon.ico', ico(await png(MOLDE.icone, 32), 32)],
    ['apple-touch-icon.png', await png(icone(0.97, false), 180)],
    ['icons/icon-192x192.png', await png(MOLDE.icone, 192)],
    ['icons/icon-512x512.png', await png(MOLDE.icone, 512)],
    ['icons/icon-maskable-512x512.png', await png(icone(0.86, false), 512)]
  ]);
/* Dentro do Claude quem salva é a janela do Claude; fora, o próprio navegador */
async function salvar(nome, dados) {
  if (CASA) {
    if (!EST.baixar) throw { code: 'unavailable' };
    return EST.baixar.save({ filename: nome, data: dados });
  }
  const a = h('a', { href: URL.createObjectURL(dados), download: nome, style: { display: 'none' } });
  document.body.append(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 60000);
}
const podeBaixar = () => !!fonte('arquivo') && (DENTRO ? !!EST.baixar : APARELHO.so !== 'ios');
const tamanho = () => nf(new Blob([fonte('arquivo')]).size / 1048576, 1) + ' MB';
function botaoBaixar(rotulo, nome, gera, forte) {
  const aviso = h('p.note', { 'aria-live': 'polite', hidden: true }),
    b = h('button.btn.sm' + (forte ? '.go' : ''), h('span', { html: _dl }), rotulo);
  const diz = t => {
    aviso.textContent = t;
    aviso.hidden = !t;
  };
  b.onclick = async () => {
    b.disabled = true;
    diz('');
    try {
      const d = gera();
      await salvar(nome, d instanceof Blob ? d : await d);
      diz(CASA ? 'Arquivo entregue: ' + nome + '.' : 'O arquivo ' + nome + ' foi para a pasta Downloads.');
    } catch (e) {
      const c = e && e.code;
      if (c === 'declined') diz('Nada foi salvo.');
      else if (c === 'rate_limited') diz('Espere alguns segundos e toque de novo.');
      else if (c) diz('Este aplicativo não salva arquivos. Abra o mesmo link em claude.ai, no navegador do computador.');
      else diz('Não deu para montar o arquivo neste navegador. Tente no Chrome, no Edge ou no Safari do computador.');
    }
    b.disabled = false;
  };
  return h('div.pl-baixa', b, aviso);
}
const baixarCurso = forte => [
  botaoBaixar(
    `Baixar o curso (${tamanho()})`,
    'toke.html',
    () => new Blob([fonte('arquivo', DB.name ? DB : null)], { type: 'text/html' }),
    forte
  ),
  h('p.note', 'Este arquivo leva seu nome e seu progresso. Para dar o curso a outra pessoa, use a cópia em branco.'),
  botaoBaixar(
    'Baixar cópia em branco',
    'toke-em-branco.html',
    () => new Blob([fonte('arquivo')], { type: 'text/html' })
  )
];
const baixarPacote = forte => botaoBaixar('Baixar o pacote (.zip)', 'toke-pwa.zip', pacote, forte);

/* ---------- Código QR: leva o endereço do computador para o celular. Modo byte, correção M, versões 1 a 6 ---------- */
function qr(t) {
  const B = [...texto(t)],
    /* correção por bloco, quantidade de blocos, bytes de dados por bloco */
    V = [, [10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 32], [24, 2, 43], [16, 4, 27]];
  const v = V.findIndex(x => x && x[1] * x[2] >= B.length + 2);
  if (v < 1) return null;
  const [E, nb, nd] = V[v],
    N = 17 + 4 * v,
    cap = nb * nd;
  let bits = '0100' + B.length.toString(2).padStart(8, '0') + B.map(x => x.toString(2).padStart(8, '0')).join('') + '0000';
  bits = bits.slice(0, cap * 8);
  bits = bits.padEnd(Math.ceil(bits.length / 8) * 8, '0');
  const D = bits.match(/.{8}/g).map(x => parseInt(x, 2));
  for (let i = 0; D.length < cap; i++) D.push(i % 2 ? 17 : 236);
  const ex = [],
    lg = [];
  for (let i = 0, x = 1; i < 255; i++) {
    ex[i] = x;
    lg[x] = i;
    x = (x << 1) ^ (x & 128 ? 0x11d : 0);
  }
  const mul = (a, b) => (a && b ? ex[(lg[a] + lg[b]) % 255] : 0);
  let G = [1];
  for (let i = 0; i < E; i++) {
    const n = [...G, 0];
    G.forEach((c, k) => (n[k + 1] ^= mul(c, ex[i])));
    G = n;
  }
  const blocos = [...Array(nb)].map((_, i) => D.slice(i * nd, i * nd + nd));
  const cor = blocos.map(b => {
    const r = [...b, ...Array(E).fill(0)];
    for (let i = 0; i < nd; i++) {
      const c = r[i];
      if (c) G.forEach((g, k) => (r[i + k] ^= mul(g, c)));
    }
    return r.slice(nd);
  });
  const S1 = [];
  for (let i = 0; i < nd; i++) blocos.forEach(b => S1.push(b[i]));
  for (let i = 0; i < E; i++) cor.forEach(b => S1.push(b[i]));
  const M = [...Array(N)].map(() => Array(N).fill(null)),
    olho = (y, x) => {
      for (let i = -1; i < 8; i++)
        for (let j = -1; j < 8; j++)
          if (M[y + i] && M[y + i][x + j] !== undefined)
            M[y + i][x + j] =
              i >= 0 && i < 7 && j >= 0 && j < 7 && (i % 6 === 0 || j % 6 === 0 || (i > 1 && i < 5 && j > 1 && j < 5)) ? 1 : 0;
    };
  olho(0, 0);
  olho(0, N - 7);
  olho(N - 7, 0);
  for (let i = 8; i < N - 8; i++) M[6][i] = M[i][6] = i % 2 ? 0 : 1;
  if (v > 1)
    for (let i = -2; i < 3; i++)
      for (let j = -2; j < 3; j++) M[N - 7 + i][N - 7 + j] = Math.max(Math.abs(i), Math.abs(j)) === 1 ? 0 : 1;
  /* Correção M com máscara 0: 101010000010010 */
  const F = 0b101010000010010,
    f = i => (F >> i) & 1;
  for (let i = 0; i < 15; i++) {
    M[i < 6 ? i : i < 8 ? i + 1 : N - 15 + i][8] = f(i);
    M[8][i < 8 ? N - 1 - i : i === 8 ? 7 : 14 - i] = f(i);
  }
  M[N - 8][8] = 1;
  let k = 0;
  for (let x = N - 1, sobe = true; x > 0; x -= 2, sobe = !sobe) {
    if (x === 6) x--;
    for (let n = 0; n < N; n++)
      for (const c of [x, x - 1]) {
        const y = sobe ? N - 1 - n : n;
        if (M[y][c] === null) {
          const b = k < S1.length * 8 ? (S1[k >> 3] >> (7 - (k & 7))) & 1 : 0;
          k++;
          M[y][c] = (y + c) % 2 ? b : b ^ 1;
        }
      }
  }
  return M;
}
function figuraQr(t) {
  const M = qr(t);
  if (!M) return null;
  const n = M.length + 8;
  let d = '';
  M.forEach((l, y) => l.forEach((b, x) => b && (d += `M${x + 4} ${y + 4}h1v1h-1z`)));
  return frag(
    `<svg class="pl-qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="Código QR com o endereço do curso" shape-rendering="crispEdges"><rect width="${n}" height="${n}" rx="2.500" fill="#fff"/><path d="${d}" fill="#00205B"/></svg>`
  );
}

/* ---------- Tela "Instalar no aparelho" ---------- */
const NOMES = { ios: 'iPhone e iPad', android: 'Android', mac: 'Mac', win: 'Windows', cros: 'Chromebook', linux: 'Linux' };
const passos = (...x) =>
  h(
    'ol.steps',
    x.filter(Boolean).map(t => h('li', h('span', { html: t })))
  );
const ondeEstou = () => location.origin + location.pathname.replace(/index\.html$/, '');
const copiaEndereco = () =>
  h(
    'button.btn.sm',
    {
      onclick: async () => toast((await copyText(ENDERECO || ondeEstou())) ? 'Endereço copiado' : ENDERECO || ondeEstou())
    },
    h('span', { html: I.copy }),
    'Copiar o endereço'
  );
/* Passos com o endereço aberto no navegador do aparelho */
const PASSOS = {
  ios: ab =>
    passos(
      ab && 'Abra o endereço do curso no <b>Safari</b>.',
      'Toque em <b>Compartilhar</b>, o quadrado com a seta para cima. Se ele não estiver à vista, toque antes nos três pontos ao lado do endereço.',
      'Role as opções e escolha <b>Adicionar à Tela de Início</b>.',
      'Se aparecer a chave <b>Abrir como App da Web</b>, deixe ligada. Toque em <b>Adicionar</b>.'
    ),
  android: ab =>
    passos(
      ab && 'Abra o endereço do curso no <b>Chrome</b>.',
      'Toque nos <b>três pontos</b>, no alto da tela.',
      'Escolha <b>Adicionar à tela inicial</b> e depois <b>Instalar</b>.'
    ),
  mac: ab =>
    ab || APARELHO.nav === 'safari'
      ? passos(
          ab && 'Abra o endereço do curso no <b>Safari</b>.',
          'No menu <b>Arquivo</b>, escolha <b>Adicionar ao Dock</b>. Existe a partir do macOS Sonoma.',
          'Confirme em <b>Adicionar</b>.',
          ab && 'No Chrome ou no Edge, use o ícone de instalar no fim da barra de endereço.'
        )
      : PASSOS.win(),
  win: ab =>
    passos(
      ab && 'Abra o endereço do curso no <b>Edge</b> ou no <b>Chrome</b>.',
      'Clique no ícone de instalar, no fim da barra de endereço.',
      'Se ele não aparecer, abra o menu de três pontos e procure <b>Instalar</b>. No Chrome fica em Transmitir, salvar e compartilhar; no Edge, em Aplicativos.'
    )
};
PASSOS.cros = PASSOS.linux = PASSOS.win;
const passosClaude = () =>
  passos(
    'Abra este curso no aplicativo <b>Claude para computador</b>. Se ele for antigo, atualize antes.',
    'Clique no título do curso, no alto da janela, e escolha <b>Instalar como app</b> (em inglês, <b>Install as app</b>).',
    'Confirme. No Mac, o curso vai para a pasta Claude Apps, em Aplicativos. No Windows, para o menu Iniciar.'
  );
/* O pacote só serve em um computador: no celular a tela diz isso e não mostra o botão */
const montaAqui = () => podeBaixar() && !APARELHO.movel;
/* Quem recebeu o link de fora não consegue baixar nada pelo Claude */
const PEDE = 'Peça esse endereço a quem mandou o link: só essa pessoa consegue baixar daqui o pacote que o cria.';
const passosPublicar = () => [
  passos(
    (montaAqui() ? 'Baixe o pacote no botão abaixo' : 'Em um computador, abra este curso, volte a esta tela e baixe o pacote') +
      '. Extraia o arquivo: dois cliques no Mac; no Windows, botão direito e <b>Extrair tudo</b>.',
    'Entre em <a href="https://app.netlify.com/drop" target="_blank" rel="noopener">app.netlify.com/drop</a> com uma conta gratuita. Sem conta, o endereço sai do ar em uma hora.',
    'Arraste para a página a pasta extraída, a que tem o <b>index.html</b> dentro.',
    'Abra no celular o endereço que aparecer. O curso mostra ali como instalar.'
  ),
  montaAqui() && baixarPacote()
];
const linkCurso = () =>
  h('a.btn.go', { href: ENDERECO, target: '_blank', rel: 'noopener' }, h('span', { html: I.out }), 'Abrir o endereço do curso');
const noCelular = end => {
  const f = figuraQr(end);
  return h(
    'div.pl-cel',
    f,
    h(
      'div',
      h(
        'p',
        f ? 'Aponte a câmera do celular para o código. O endereço abre no navegador, pronto para instalar.' : 'Abra no celular:'
      ),
      h('p.pl-end', end.replace(/^https?:\/\//, '').replace(/\/$/, '')),
      copiaEndereco()
    )
  );
};
const grupo = (t, s, ...k) => h('details.group', h('summary', t, s && h('span', s)), h('div.in', k));

function cartao() {
  const L0 = LUGAR(),
    { so, nav, preso, movel } = APARELHO,
    ic = movel ? I.phone : _pc;
  const mk = (t, p, ...k) => h('div.pl-main', h('div.pl-hd', h('span', { html: ic }), h('div', h('h3', t), p && h('p', p))), k);
  if (L0 === 'app')
    return mk(
      'O curso está instalado aqui',
      EST.offline ? 'Tudo já está guardado neste aparelho e abre sem internet.' : 'Você está usando o aplicativo.'
    );
  if (L0 === 'claude-app')
    return mk(
      'O curso está instalado neste computador',
      'Este aplicativo abre pela sua conta do Claude e precisa de internet. Para estudar sem conexão, baixe o curso em arquivo.'
    );
  if (L0 === 'claude') {
    if (movel)
      return ENDERECO
        ? mk(
            'Instale pelo endereço do curso',
            'Ele abre no navegador do celular e de lá vira aplicativo.',
            linkCurso(),
            PASSOS[so]()
          )
        : !EST.baixar
          ? mk(
              'No celular, use o endereço do curso',
              'Aqui dentro o curso funciona inteiro, com internet, mas não vira aplicativo. ' + PEDE
            )
          : mk(
              'Para usar no celular, o curso precisa de um site só dele',
              'Aqui dentro o curso funciona inteiro, com internet, mas daqui ele não vira aplicativo de celular. Com um computador, você cria o site em uns dez minutos, uma vez só.',
              passosPublicar()
            );
    if (EST.inst === 'installed')
      return mk(
        'O curso já está instalado neste computador',
        so === 'mac' ? 'Ele fica na pasta Claude Apps, em Aplicativos.' : 'Ele fica no menu Iniciar, na pasta Claude Apps.',
        EST.desktop.install.open && botaoClaude('Abrir o aplicativo', 'open')
      );
    if (EST.inst === 'available')
      return mk(
        'Instale neste computador',
        'O curso ganha janela e ícone próprios. Para abrir, ele usa a sua conta do Claude e a internet.',
        botaoClaude('Instalar como aplicativo', 'request')
      );
    return mk(
      'Instale pelo Claude do computador',
      'Pelo navegador não dá para instalar. Pelo aplicativo do Claude para Mac ou Windows, dá.',
      passosClaude()
    );
  }
  if (L0 === 'arquivo')
    return mk(
      'Este arquivo é o curso inteiro',
      'Ele abre sem internet e guarda o progresso neste navegador. Escolha a pasta antes de começar, porque alguns navegadores ligam o progresso ao lugar do arquivo.',
      so === 'mac'
        ? passos(
            'Guarde o arquivo em Documentos.',
            'Arraste-o para o lado direito do Dock, perto do Lixo. Um clique passa a abrir o curso.'
          )
        : so === 'win'
          ? passos(
              'Guarde o arquivo em Documentos.',
              'Clique nele com o botão direito, depois em <b>Mostrar mais opções</b>, <b>Enviar para</b>, <b>Área de trabalho (criar atalho)</b>.'
            )
          : null
    );
  if (!window.isSecureContext)
    return mk(
      'Este endereço ainda não instala',
      'O navegador só instala páginas que começam com https. Peça a versão https a quem publicou o curso.'
    );
  if (preso)
    return mk(
      so === 'ios' ? 'Abra no Safari para instalar' : 'Abra no Chrome para instalar',
      'Você está no navegador de dentro de outro aplicativo, que não instala nada. Copie o endereço e cole no navegador do aparelho.',
      copiaEndereco()
    );
  if (EST.convite)
    return mk(
      movel ? 'Instale neste aparelho' : 'Instale neste computador',
      'O curso ganha ícone próprio e passa a abrir sem internet.',
      h(
        'button.btn.go',
        {
          onclick: pedeInstalar
        },
        h('span', { html: _dl }),
        'Instalar app'
      )
    );
  if (EST.feito)
    return mk(
      'O curso já foi instalado aqui',
      'Abra pelo ícone do Toke. Se você removeu o aplicativo, recarregue esta página para instalar de novo.'
    );
  if (nav === 'firefox' && !movel)
    return mk(
      'O Firefox não instala o curso',
      'Copie o endereço e abra no Chrome, no Edge ou no Safari. Aqui ele continua funcionando, também sem internet.',
      copiaEndereco()
    );
  return mk(
    movel ? 'Instale neste aparelho' : 'Instale neste computador',
    'O curso ganha ícone próprio e passa a abrir sem internet.',
    PASSOS[so](),
    so === 'ios' &&
      Object.keys(DB.done).length > 0 && [
        h('p.note', 'O aplicativo do iPhone guarda o progresso separado do Safari. Leve o que você já fez com um código.'),
        h('button.btn.sm', { onclick: backup }, h('span', { html: I.copy }), 'Copiar meu progresso')
      ]
  );
}
function botaoClaude(rotulo, acao) {
  const aviso = h('p.note', { 'aria-live': 'polite', hidden: true });
  const b = h('button.btn.go', h('span', { html: acao === 'open' ? I.out : _dl }), rotulo);
  b.onclick = async () => {
    b.disabled = true;
    let r = 'failed';
    try {
      r = await EST.desktop.install[acao]();
    } catch (_) {}
    b.disabled = false;
    if (r === 'installed') {
      EST.inst = 'installed';
      jaTem();
      return repinta();
    }
    aviso.hidden = r === 'cancelled' || r === 'opened';
    aviso.textContent = 'O Claude não completou o pedido. Use o menu do título do curso, no alto da janela: Instalar como app.';
  };
  return h('div.pl-baixa', b, aviso);
}

/* ---------- Convite para instalar ----------
   Fora do aplicativo e com um caminho certo para cada lugar:
   no endereço https, o pedido do Chromium ou o guia do iPhone;
   dentro do Claude, o atalho na tela de início (celular) ou o aplicativo pelo Claude do computador. */
const ADIADO = KEY + ':convite',
  podeInstalar = () => LUGAR() === 'site' && window.isSecureContext && !EST.feito,
  noClaude = () => LUGAR() === 'claude' && EST.inst !== 'installed',
  modoConvite = () => (noClaude() ? (EST.inst === 'available' && !APARELHO.movel ? 'claude' : 'guia') : !podeInstalar() ? '' : EST.convite ? 'botao' : APARELHO.so === 'ios' && !APARELHO.preso ? 'guia' : '');
/* "Agora não" vale por 30 dias; na segunda vez, vale para sempre */
const adiado = () => {
  const [n, em] = (lida(ADIADO) || '0,0').split(',').map(Number);
  return n > 1 || (n === 1 && Date.now() - em < 30 * 864e5);
};
const adiaConvite = () => marca(ADIADO, (+(lida(ADIADO) || '0').split(',')[0] || 0) + 1 + ',' + Date.now());
const _share = _svg('<path d="M12 15V3.500M8 7l4-4 4 4M8 10.500H6.500a1.500 1.500 0 00-1.500 1.500v7a1.500 1.500 0 001.500 1.500h11a1.500 1.500 0 001.500-1.500v-7a1.500 1.500 0 00-1.500-1.500H16"/>'),
  _mais = _svg('<rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M12 8.500v7M8.500 12h7"/>');
const guiaIos = () => [
  h(
    'ol.pl-guia',
    [
      [_share, 'Toque no ícone de <b>Compartilhar</b>, o quadrado com a seta'],
      [_mais, 'Escolha <b>Adicionar à Tela de Início</b>'],
      [I.check, 'Confirme em <b>Adicionar</b>']
    ].map(([i, t]) => h('li', h('span', { html: i }), h('div', { html: t })))
  ),
  h('p.note', 'Não achou o ícone? Toque antes nos três pontos, ao lado do endereço.'),
  Object.keys(DB.done).length > 0 && [
    h('p.note', 'O aplicativo guarda o progresso separado do Safari. Leve o que você já fez com um código.'),
    h('button.btn.sm', { onclick: backup }, h('span', { html: I.copy }), 'Copiar meu progresso')
  ]
];
const _pontos = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2.200"/><circle cx="12" cy="12" r="2.200"/><circle cx="12" cy="19" r="2.200"/></svg>',
  _chave = _svg('<rect x="2.500" y="7" width="19" height="10" rx="5"/><circle cx="7.500" cy="12" r="2.200" fill="currentColor"/>'),
  _barra = _svg('<rect x="3" y="4.500" width="18" height="15" rx="3"/><path d="M3 9.500h18M7 7h6"/>');
const guia = l => h('ol.pl-guia', l.map(([i, t]) => h('li', h('span', { html: i }), h('div', { html: t }))));
/* Sem endereço próprio, o que o celular oferece é um atalho para esta página, e o texto diz isso */
const guiaClaude = () =>
  !APARELHO.movel
    ? [
        guia([
          [_pc, 'Abra este curso no aplicativo <b>Claude para computador</b>'],
          [_barra, 'Clique no título do curso, no alto da janela'],
          [_dl, 'Escolha <b>Instalar como app</b> (em inglês, <b>Install as app</b>)']
        ]),
        h('p.note', 'O curso ganha ícone e janela próprios. Ele usa a sua conta do Claude e a internet.')
      ]
    : ENDERECO
      ? [linkCurso(), h('p.note', 'O curso abre no navegador, e de lá vira aplicativo.')]
      : [
          guia(
            APARELHO.so === 'ios'
              ? [
                  [_share, 'No Safari, toque em <b>Compartilhar</b>, o quadrado com a seta'],
                  [_mais, 'Escolha <b>Adicionar à Tela de Início</b>'],
                  [_chave, 'Se aparecer <b>Abrir como App da Web</b>, desligue. Toque em <b>Adicionar</b>']
                ]
              : [
                  [_pontos, 'No Chrome, toque nos <b>três pontos</b>, no alto da tela'],
                  [_mais, 'Escolha <b>Adicionar à tela inicial</b>'],
                  [I.check, 'Se houver opção, prefira <b>Criar atalho</b>. Confirme em <b>Adicionar</b>']
                ]
          ),
          h('p.note', `É um atalho para a página do Claude: o ícone e a barra do alto são dele. Está no aplicativo do Claude? Abra antes o link no ${APARELHO.so === 'ios' ? 'Safari' : 'Chrome'}.`)
        ];
const guiaDaqui = () => (noClaude() ? guiaClaude() : guiaIos());
let tiraConvite = null;
async function pedeInstalar() {
  const e = EST.convite;
  if (e) {
    EST.convite = null;
    tiraConvite && tiraConvite();
    e.prompt();
    const r = await e.userChoice.catch(() => null);
    r && r.outcome === 'dismissed' && adiaConvite();
    return repinta();
  }
  if (modoConvite() === 'guia') {
    const t = noClaude() && APARELHO.movel ? 'Pôr na tela de início' : 'Instalar app';
    return sheet(box => box.append(h('h2', t), h('div.stack', guiaDaqui())), { label: t });
  }
  const s = $('#instalar');
  s && s.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
}
function convida() {
  const modo = modoConvite(),
    esc = e => e.key === 'Escape' && !LAYERS.length && nao(),
    tira = () => {
      tiraConvite = null;
      removeEventListener('keydown', esc);
      calm() ? c.remove() : (fade(c, 1, 0, 160).onfinish = () => c.remove());
    },
    nao = () => {
      adiaConvite();
      tira();
    };
  const c = h(
    'div.pl-conv',
    { role: 'dialog', 'aria-label': 'Instalar o Toke' },
    h('div.hd', h('span', { html: MOLDE.icone }), h('div', h('h2', 'Leve o Toke com você'), h('p', noClaude() ? (APARELHO.movel ? 'Ponha o curso na tela de início e volte com um toque.' : 'Instale o curso neste computador, com ícone e janela próprios.') : 'Ícone próprio, tela cheia e lições sem internet.'))),
    modo === 'guia' && guiaDaqui(),
    modo === 'claude' && botaoClaude('Instalar app', 'request'),
    h(
      'div.row',
      modo === 'botao' && h('button.btn.go', { onclick: pedeInstalar }, h('span', { html: _dl }), 'Instalar app'),
      h('button.btn.sm' + (modo === 'guia' ? '' : '.ghost'), { onclick: nao }, 'Agora não'),
      modo === 'guia' &&
        noClaude() &&
        h(
          'button.btn.sm.ghost',
          {
            onclick: () => {
              marca(ADIADO, '2,' + Date.now());
              tira();
            }
          },
          'Já adicionei'
        )
    )
  );
  tiraConvite = tira;
  addEventListener('keydown', esc);
  document.body.append(c);
}
/* espera a pessoa estar na trilha, sem nada aberto por cima */
function esperaConvite() {
  if (!DENTRO && (!/^https?:/.test(location.protocol) || emApp())) return;
  let voltas = 0;
  const t = setInterval(() => {
    /* o Claude ainda não respondeu se este é o aplicativo instalado */
    if (CASA && !EST.sabe && ++voltas < 3) return;
    if ((!DENTRO && (emApp() || EST.feito)) || LUGAR() === 'claude-app' || EST.inst === 'installed' || adiado()) return clearInterval(t);
    if (!modoConvite() || !DB.name || cur !== 'trilha' || overlay || LAYERS.length || document.hidden || $('.onb,.pl-nova,.cno,.toast,.sheet')) return;
    clearInterval(t);
    convida();
  }, 2500);
}
/* o aplicativo abriu ou acabou de ser instalado: some tudo que convida */
const jaTem = () => {
  tiraConvite && tiraConvite();
  $$('.pl-bot').forEach(b => (b.hidden = !podeInstalar() && !noClaude()));
};
const jaTemClaude = () => LUGAR() === 'claude-app' || EST.inst === 'installed' ? jaTem() : null;
const botaoInstalar = () =>
  (podeInstalar() || noClaude()) &&
  h('button.btn.sm.pl-bot', { onclick: pedeInstalar }, h('span', { html: _dl }), noClaude() && APARELHO.movel && !ENDERECO ? 'Pôr na tela de início' : 'Instalar app');
function pintaInstalar() {
  const L0 = LUGAR(),
    { so, movel } = APARELHO,
    dentro = DENTRO || L0 === 'arquivo',
    end = ENDERECO || (L0 === 'site' || L0 === 'app' ? ondeEstou() : '');
  const outros = ['ios', 'android', 'mac', 'win'].filter(x => x !== so);
  const arq = podeBaixar() && L0 !== 'arquivo';
  return [
    cartao(),
    arq &&
      grupo(
        CASA ? 'Estudar sem internet' : 'Levar em um arquivo',
        'Arquivo único',
        h(
          'p',
          so === 'android'
            ? 'Um arquivo com o curso inteiro, para abrir com o Chrome. No celular ele pode não guardar o progresso; no computador, guarda.'
            : 'Um arquivo com o curso inteiro. Abre com dois cliques em qualquer computador e pode ir por pen drive ou mensagem.'
        ),
        so === 'ios' && h('p', 'No iPhone o arquivo baixado abre sem interação. Use-o em um computador.'),
        baixarCurso(!CASA || !movel)
      ),
    !movel && end && grupo(L0 === 'app' ? 'Abrir no celular' : 'Pôr no celular', 'Código QR', noCelular(end)),
    L0 !== 'app' && h('h3.pl-tit', 'Outros aparelhos'),
    L0 !== 'app' && outros.map(x =>
      dentro && !end
        ? x === 'mac' || x === 'win'
          ? CASA && grupo(NOMES[x], 'Claude para computador', passosClaude())
          : null
        : grupo(
            NOMES[x],
            { ios: 'Safari', android: 'Chrome', mac: 'Safari, Chrome ou Edge', win: 'Edge ou Chrome' }[x],
            PASSOS[x](true)
          )
    ),
    dentro &&
      !end &&
      !(CASA && movel) &&
      grupo(
        'iPhone, iPad e Android',
        'Endereço próprio',
        podeBaixar()
          ? [
              h(
                'p',
                'O celular instala o curso a partir de um endereço https. Criar um leva uns dez minutos e serve para quantos aparelhos você quiser.'
              ),
              passosPublicar()
            ]
          : h('p', 'O celular instala o curso a partir de um endereço https. ' + PEDE)
      )
  ]
    .flat(3)
    .filter(Boolean);
}
let telaInst = null;
function repinta() {
  if (telaInst && telaInst.isConnected) {
    const ab = $$('details[open]>summary', telaInst).map(x => x.firstChild.textContent);
    telaInst.replaceChildren(...pintaInstalar());
    $$('summary', telaInst).forEach(s => ab.includes(s.firstChild.textContent) && (s.parentNode.open = true));
  }
}
/* Chamada pelo perfil em app.js */
function secInstalar() {
  telaInst = h('div.pl', pintaInstalar());
  return [h('h2.sec', { id: 'instalar' }, LUGAR() === 'app' ? 'Aplicativo' : 'Instalar no aparelho'), telaInst];
}
/* ---------- Progresso que viaja dentro do arquivo baixado ----------
   Conflito: fica o de maior progresso, somado ao que só o outro tinha. */
const peso = d =>
  Object.keys(d.done || {}).length * 100 +
  Object.keys(d.quiz || {}).length * 100 +
  Object.values(d.cards || {}).reduce((n, a) => n + a.length, 0) * 3 +
  (d.copied || []).length +
  (d.idea ? 1 : 0);
const valido = d => d && typeof d.name === 'string' && d.done && typeof d.done === 'object' && Array.isArray(d.days);
/* Muda DB no lugar: a lição aberta guarda referência às listas de cartões. Devolve true se algo novo entrou */
/* energias do que r fez e DB ainda não tinha */
const ganhou = r => {
  let n = 0;
  for (const k in r.cards || {}) n += 10 * r.cards[k].filter(x => !(DB.cards[k] || []).includes(x)).length;
  for (const k in r.done) if (!DB.done[k]) n += 30;
  for (const k in r.quiz || {}) {
    const m = !DB.quiz[k] && COURSE.find(m => m.id === k);
    if (m) n += Math.max(20, m.quiz.length * 25 - (r.quiz[k].best || 0) * 5);
  }
  return n + 5 * (r.copied || []).filter(x => !DB.copied.includes(x)).length;
};
const PERFIL = ['name', 'av', 'sound', 'perf'];
function junta(r) {
  const antes = JSON.stringify(DB),
    base = peso(r) > peso(DB) || !DB.name,
    pf = (r.perf || 0) - (DB.perf || 0),
    xp = Math.max(r.xp || 0, DB.xp + Math.min(ganhou(r), r.xp || 0));
  const nova = (r.ideaEm || 0) > (DB.ideaEm || 0),
    ideia = nova ? r.idea : DB.idea || r.idea || '',
    ideaEm = Math.max(r.ideaEm || 0, DB.ideaEm || 0);
  const une = (a, b) => (b || []).forEach(x => a.includes(x) || a.push(x));
  for (const k in r) if (k !== 'vida' && !(pf < 0 && DB.name && PERFIL.includes(k)) && (!(k in DB) || (base && (typeof r[k] !== 'object' || r[k] === null)))) DB[k] = structuredClone(r[k]);
  if (pf > 0 && r.name) for (const k of PERFIL) DB[k] = r[k];
  for (const k in r.done) {
    if (!DB.done[k]) delete DB.meio[k];
    DB.done[k] = DB.done[k] || r.done[k];
  }
  /* missão pela metade: vale a mexida por último */
  for (const k in r.meio) if ((!DB.meio[k] || (r.meio[k].em || 0) > (DB.meio[k].em || 0)) && !DB.done[k] && !DB.quiz[k.replace('-quiz', '')]) DB.meio[k] = structuredClone(r.meio[k]);
  const vi = new Set(DB.hist.map(String));
  DB.hist = [...DB.hist, ...(r.hist || []).filter(x => !vi.has(String(x)))].sort((a, b) => a[0] - b[0]).slice(-300);
  for (const k in r.quiz) if (!DB.quiz[k] || r.quiz[k].best < DB.quiz[k].best) DB.quiz[k] = { ...r.quiz[k] };
  for (const k in r.cards || {}) une(DB.cards[k] || (DB.cards[k] = []), r.cards[k]);
  une(DB.days, r.days);
  DB.days.sort();
  une(DB.copied, r.copied);
  DB.idea = ideia;
  DB.ideaEm = ideaEm;
  /* peças, baús e compras se somam; o visual é o de quem estudou mais */
  une(DB.inv, r.inv);
  if (!r.eco) une(DB.inv, Object.values(r.look || {}).filter(id => id && ACS.POR[id] && !ECO.PADRAO.has(id)));
  const novas = Object.keys(r.compras || {}).filter(i => !DB.compras[i]);
  for (const k of ['baus', 'compras']) for (const i in r[k] || {}) DB[k][i] = DB[k][i] || r[k][i];
  if (r.look && (pf > 0 || (!pf && base))) DB.look = { ...r.look };
  for (const k of ['xp', 'best']) if (r[k] > (DB[k] || 0)) DB[k] = r[k];
  DB.xp = xp;
  ECO.perdoa(novas);
  return JSON.stringify(DB) !== antes;
}
/* Progresso que veio dentro do arquivo: entra uma vez só, para "Apagar tudo" continuar valendo depois */
function recebe() {
  const e = $('#toke-levado');
  if (!e) return;
  try {
    const { em, d } = JSON.parse(e.textContent),
      k = KEY + ':levado:' + em;
    if (!valido(d) || lida(k)) return;
    junta(d);
    marca(k, '1');
    save();
  } catch (_) {}
}
const marca = (k, v) => {
  try {
    v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
  } catch (_) {}
};
const lida = k => {
  try {
    return localStorage.getItem(k);
  } catch (_) {
    return null;
  }
};
recebe();
/* Duas abas abertas: o que uma grava entra na outra, e nenhuma apaga o avanço da vizinha */
const chega = t => {
  try {
    const d = JSON.parse(t);
    if (!valido(d)) return;
    const v = (d.vida || 0) - (DB.vida || 0);
    if (v) {
      /* a outra aba apagou tudo: esta recomeça com ela. Se foi esta que apagou, o registro velho não volta */
      clearTimeout(adia);
      adia = 0;
      return v > 0 ? location.reload() : save();
    }
    if (junta(d) && !overlay && !$('.onb') && !$('.sheet')) render();
  } catch (_) {}
};
addEventListener('storage', e => e.key === KEY && (e.newValue ? chega(e.newValue) : location.reload()));
/* aba que dormiu pode não ter recebido o aviso: ao voltar, relê antes de gravar por cima */
const rele = () => document.hidden || adia || (lida(KEY) && chega(lida(KEY)));
document.addEventListener('visibilitychange', rele);
addEventListener('pageshow', e => e.persisted && rele());

/* ---------- Versão nova e uso sem internet ---------- */
async function registra() {
  const W = navigator.serviceWorker;
  if (!W || CASA || !$('link[rel=manifest]') || !/^https?:/.test(location.protocol)) return;
  let pedi = false,
    visto = Date.now();
  W.addEventListener('controllerchange', () => pedi && location.reload());
  const troca = w => {
    pedi = true;
    w.postMessage('trocar');
  };
  const avisa = w => {
    if ($('.pl-nova')) return;
    const e = h(
      'div.pl-nova',
      { role: 'status' },
      h('span', 'Nova versão pronta'),
      h('button.btn.sm.go', { onclick: () => troca(w) }, 'Atualizar'),
      h('button.ico', { 'aria-label': 'Agora não', onclick: () => e.remove(), html: I.x })
    );
    document.body.append(e);
  };
  try {
    const r = await W.register('sw.js', { updateViaCache: 'none' });
    /* Uma versão que ficou esperando entra na abertura seguinte, antes de a pessoa começar */
    if (r.waiting && W.controller && performance.now() < 5000) return troca(r.waiting);
    r.addEventListener('updatefound', () => {
      const w = r.installing;
      w && w.addEventListener('statechange', () => w.state === 'installed' && W.controller && avisa(w));
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || Date.now() - visto < 18e5) return;
      visto = Date.now();
      r.update().catch(() => {});
    });
    await W.ready;
    EST.offline = true;
    repinta();
    if (emApp() && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  } catch (_) {}
}

/* ---------- Ícones que só existem em tempo de execução ---------- */
async function enfeita() {
  /* Tela de abertura do iPhone e ícone da Tela de Início, sem pesar no arquivo */
  if (APARELHO.so === 'ios' && !CASA && /^https?:/.test(location.protocol) && !emApp()) {
    const d = devicePixelRatio || 2,
      a = Math.min(screen.width, screen.height) * d,
      b = Math.max(screen.width, screen.height) * d;
    for (const [m, w, ht] of [
      ['portrait', a, b],
      ['landscape', b, a]
    ])
      document.head.append(
        h('link', {
          rel: 'apple-touch-startup-image',
          media: `(orientation: ${m})`,
          href: (await desenha(MOLDE.icone, w, ht, 0.34, '#00205B')).toDataURL('image/png')
        })
      );
    if (!$('link[rel=apple-touch-icon]'))
      document.head.append(
        h('link', { rel: 'apple-touch-icon', href: (await desenha(icone(0.97, false), 180)).toDataURL('image/png') })
      );
  }
  /* Ícone do aplicativo instalado pelo Claude; no Mac o desenho pede margem */
  const D = EST.desktop;
  if (D && D.app && D.app.dock) {
    const so = await (D.os ? D.os.platform().catch(() => '') : '');
    const c = await desenha(MOLDE.icone, 256, 256, so === 'darwin' ? 0.82 : 1);
    await D.app.dock.setIcon(c.toDataURL('image/png'));
  }
}

/* Chamada no fim de app.js */
function iniciaPlataforma() {
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    EST.convite = e;
    EST.feito = false;
    marca(KEY + ':instalado');
    repinta();
  });
  addEventListener('appinstalled', () => {
    EST.convite = null;
    EST.feito = true;
    marca(KEY + ':instalado', '1');
    jaTem();
    toast('Aplicativo instalado');
    repinta();
  });
  EST.feito = !!lida(KEY + ':instalado');
  /* no computador, a aba vira janela do aplicativo sem recarregar */
  const mq = matchMedia('(display-mode:standalone)');
  mq.addEventListener &&
    mq.addEventListener('change', () => {
      if (!emApp()) return;
      jaTem();
      LAYERS.length || overlay || $('.onb') || render();
    });
  esperaConvite();
  /* Atalhos do ícone: segurar o ícone no Android, botão direito no computador */
  const vai = x => {
    const n = x === 'continuar' ? ((parada() || {}).s || seguinte() || { id: 'trilha' }).id : x;
    if (DB.name && n) go(n);
  };
  if (location.hash === '#continuar') {
    history.replaceState(null, '', location.pathname + location.search);
    vai('continuar');
  }
  /* O aplicativo já aberto recebe aqui o atalho; a primeira abertura já veio pelo endereço */
  if (window.launchQueue)
    launchQueue.setConsumer(p => p.targetURL && performance.now() > 3000 && vai(new URL(p.targetURL).hash.slice(1)));
  registra();
  if (CASA) {
    usa('desktop').then(async d => {
      if (d) {
        EST.desktop = d;
        EST.inst = d.install ? await d.install.state().catch(() => '') : '';
      }
      EST.sabe = true;
      jaTemClaude();
      if (!d) return;
      repinta();
      enfeita().catch(() => {});
    });
    usa('downloads').then(d => {
      EST.baixar = d;
      repinta();
    });
  } else enfeita().catch(() => {});
}
