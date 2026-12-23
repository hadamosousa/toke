/* Abertura dos baús, loja de acessórios e gravação do visual */
/* o visual é guardado a cada escolha; o retrato parado se refaz quando alguém precisar dele */
const gravaVisual = (av, look) => {
  DB.av = av;
  DB.look = look;
  DB.perf = carimbo(DB.perf);
  save();
};
/* fundos têm nome de cor ou de lugar; fora da aba deles, o nome precisa dizer o que é */
const nomeDe = id => (ACS.POR[id].lugar === 'fun' && !/^Fundo/.test(ACS.POR[id].n) ? 'Fundo ' + ACS.POR[id].n.toLowerCase() : ACS.POR[id].n);
const equipa = id => {
  veste({ look: ECO.veste(id), perf: carimbo(DB.perf) });
  save();
};
/* miniatura de uma peça no personagem, desenhada na fila do VIVO */
const mini = (av, id) => {
  const k = ACS.POR[id].lugar,
    c = h('canvas', { width: 192, height: 192, 'aria-hidden': 'true' });
  VIVO.enfileira(c, () => {
    const f = BONECO.figura(av, { [k]: id });
    BONECO.pinta(c.getContext('2d'), 192, f, f.t0 + (k === 'efe' ? 1.7 : 0), { perto: { cab: 1.22, olh: 1.6, ouv: 1.4 }[k] || 1, foco: k === 'olh' || k === 'ouv' ? f.olhar + 0.12 : undefined, giro: k === 'cos' ? -0.5 : 0 });
    c.classList.add('ok');
  });
  return c;
};
const seloRaro = id => h('span.raro.r-' + { Inicial: 'i', Comum: 'c', Raro: 'r', Épico: 'e' }[ECO.raro(id)], ECO.raro(id));
/* número que anda até o novo valor */
const conta = (e, de, para) => (calm() ? (e.textContent = nf(para)) : spring({ from: de, to: para, resp: 0.7, eps: 0.5, on: v => (e.textContent = nf(Math.round(v))) }));

/* ---------- Abrir um baú: treme e junta luz, a tampa abre, a peça aparece vestida ----------
   pega() grava o prêmio e devolve as peças; roda antes da animação, então fechar no meio não perde nada. */
function abreBau(b, depois2, pega = () => ECO.abre(b) && b.itens) {
  $$('.toast').forEach(e => e.remove());
  let aberto = false,
    fig = null,
    v = null,
    peca = null;
  sheet(
    (box, close) => {
      box.classList.add('cx-abre');
      box.style.setProperty('--bc', b.cor);
      const t = h('h2', b.n),
        p = h('p.sub', b.u ? `Unidade ${b.u} · ${BIOMA[b.u - 1].n}` : 'Uma peça da loja que você ainda não tem'),
        img = h('img', { src: RETRATOS.bau[b.tipo][0], alt: '', draggable: 'false' }),
        alvo = h('span.alvo', img),
        raios = h('i.raios'),
        graos = h('i.graos', [...Array(12)].map(() => h('i'))),
        cofre = h('button.cofre', { 'aria-label': 'Abrir o ' + b.n, onclick: () => abre() }, raios, graos, alvo),
        diz = h('p.diz', 'Toque no baú para abrir'),
        pe = h('div.stack.pe', diz);
      if (G3.pronto())
        depois(() => {
          if (!alvo.isConnected) return;
          fig = BAU.figura(b.tipo);
          v = VIVO.poe(alvo, { fig, fundo: false });
        });
      const mostra = (itens, i) => {
        const id = itens[i],
          a = ACS.POR[id],
          ult = i === itens.length - 1;
        peca = h('div.premio', h('img', { src: RETRATOS.av[DB.av], alt: '' }));
        const nome = h('h2', { tabindex: '-1' }, nomeDe(id)),
          passa = () => {
            if (ult) return close();
            mostra(itens, i + 1);
          };
        const quadro = h(
          'div.ganho',
          h('i.raios.on'),
          peca,
          h('div.row.cen', seloRaro(id), itens.length > 1 && h('span.note', `Peça ${i + 1} de ${itens.length}`)),
          nome,
          i === 0 && b.bonus ? h('p.sub', energia(b.bonus, ' energias de bônus')) : h('p.sub', 'Já está guardado no seu inventário'),
          h(
            'div.stack.pe',
            h('button.btn.go', { onclick: () => { equipa(id); S.ok(); toast('Equipado: ' + nomeDe(id)); passa(); } }, 'Equipar agora'),
            h('button.btn', { onclick: passa }, 'Guardar no inventário')
          )
        );
        const velho = $('.ganho', box);
        velho ? velho.replaceWith(quadro) : [t, p, cofre, pe].forEach((e, k) => (k ? e.remove() : e.replaceWith(quadro)));
        if (G3.pronto()) {
          const m = VIVO.poe(peca, { fig: BONECO.figura(DB.av, ECO.veste(id)) });
          if (m) {
            brinca(peca, m);
            calm() || spring({ from: -2.6, to: 0, resp: 0.9, damp: 0.86, eps: 0.01, on: x => { m.giro = x; m.sujo = true; } });
          }
        }
        calm() ? fade(quadro) : spring({ from: 0.5, to: 1, resp: 0.46, damp: 0.66, eps: 0.004, on: x => (peca.style.scale = x) });
        nome.focus({ preventScroll: true });
      };
      const abre = () => {
        if (aberto) return;
        const itens = pega();
        if (!itens || !itens.length) return close();
        aberto = true;
        cofre.setAttribute('aria-disabled', 'true');
        diz.textContent = 'Abrindo…';
        if (calm()) {
          S.win();
          return mostra(itens, 0);
        }
        cofre.classList.add('treme');
        /* a luz se junta em três batidas, cada uma mais forte e mais aguda */
        [0, 1, 2].forEach(k => setTimeout(() => box.isConnected && (S.play([[262 * 1.26 ** (k * 2), 0, 0.16]], 'triangle', 0.05), S.buzz(10 + k * 10)), k * 330));
        spring({ from: 0, to: 1, resp: 1.5, damp: 1, eps: 0.004, on: q => { if (fig && !fig.abre) { fig.treme = q * 1.15; fig.luz = q; } raios.style.opacity = q * 0.55; } });
        fig || alvo.animate([0, -5, 5, -7, 7, -4, 4, 0].map(x => ({ transform: `rotate(${x}deg)` })), { duration: 500, iterations: 2 });
        setTimeout(() => {
          if (!box.isConnected) return;
          cofre.classList.replace('treme', 'abriu');
          S.win();
          if (fig) {
            fig.treme = 0;
            spring({ from: 0.02, to: 1, resp: 0.5, damp: 0.55, eps: 0.004, on: q => (fig.abre = Math.max(0.02, q)) });
          } else img.src = RETRATOS.bau[b.tipo][1];
          confetti({ from: cofre, n: b.tipo === 'quantico' ? 130 : 80, host: box });
          setTimeout(() => box.isConnected && mostra(itens, 0), 760);
        }, 1080);
      };
      box.append(t, p, cofre, pe);
      cofre._abre = abre;
    },
    {
      label: b.n,
      fim: () => {
        if (!aberto) return;
        depois2 && depois2();
        LAYERS.length || overlay || render();
      }
    }
  );
}

/* ---------- Loja ---------- */
function loja() {
  const antes = JSON.stringify([DB.compras, DB.look]);
  sheet(
    (box, close) => {
      box.classList.add('loja');
      const n = h('span', nf(ECO.saldo())),
        bolsa = h('span.pill.pts.bolsa', { role: 'status' }, h('span', { html: I.bolt }), n, h('span.sr', 'energias')),
        lista = h('div.vitrine');
      let era = ECO.saldo();
      const paga = () => {
        const s = ECO.saldo();
        conta(n, era, s);
        calm() || bolsa.animate([{ transform: 'none' }, { transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
        era = s;
      };
      /* Baú Surpresa */
      const cxS = h('div.surpresa');
      const surpresa = () => {
        const p = ECO.precoSurpresa(),
          l = ECO.faltam().length,
          pode = ECO.saldo() >= p;
        cxS.replaceChildren(
          h('img', { src: RETRATOS.bau.neural[l ? 0 : 1], alt: '' }),
          h('div', h('h3', 'Baú Surpresa'), h('p.note', l ? `Sorteia uma das ${l} peças da loja que você ainda não tem, com a mesma chance para cada uma. Sai mais barato do que a média delas.` : 'Você já tem tudo o que a loja vende.')),
          l
            ? h(
                'button.btn.sm' + (pode ? '.go' : ''),
                {
                  disabled: !pode,
                  onclick: () => {
                    abreBau({ n: 'Baú Surpresa', tipo: 'neural', cor: '#3DF3D5', bonus: 0 }, () => { paga(); monta(); }, () => { const id = ECO.surpresa(); return id && [id]; });
                  }
                },
                pode ? ['Abrir por ', energia(p)] : ['Faltam ', energia(p - ECO.saldo())]
              )
            : ''
        );
      };
      const cartao = id => {
        const a = ACS.POR[id],
          e = h('div.item', { 'data-id': id });
        const q = h('span.q', mini(DB.av, id));
        const pinta = () => {
          const tem = ECO.tem(id),
            uso = DB.look[a.lugar] === id,
            falta = ECO.LOJA[id] - ECO.saldo();
          e.classList.toggle('meu', tem);
          const b = tem
            ? h('button.btn.sm', { disabled: uso, onclick: () => { equipa(id); S.ok(); todos(); } }, uso ? 'Em uso' : 'Equipar')
            : h(
                'button.btn.sm' + (falta > 0 ? '' : '.go'),
                {
                  disabled: falta > 0,
                  'aria-label': falta > 0 ? `${a.n}: faltam ${falta} energias` : `Comprar ${a.n} por ${ECO.LOJA[id]} energias`,
                  onclick: () => {
                    if (!ECO.compra(id)) return;
                    S.win();
                    paga();
                    todos();
                    surpresa();
                    calm() || spring({ from: 0.86, to: 1, resp: 0.34, damp: 0.5, eps: 0.004, on: x => (q.style.scale = x) });
                    $('button', e).focus({ preventScroll: true });
                  }
                },
                falta > 0 ? ['Faltam ', energia(falta)] : ['Comprar ', energia(ECO.LOJA[id])]
              );
          e.replaceChildren(q, h('b', a.n), h('div.row.cen', seloRaro(id), !tem && falta > 0 && h('span.note', ECO.LOJA[id] + ' energias')), b);
        };
        e._pinta = pinta;
        pinta();
        return e;
      };
      const todos = () => $$('.item', lista).forEach(e => e._pinta());
      const monta = () => {
        surpresa();
        lista.replaceChildren(
          ...ACS.LUGAR.flatMap(([k, nome]) => {
            const l = Object.keys(ECO.LOJA).filter(id => ACS.POR[id].lugar === k);
            return l.length ? [h('h3', nome), h('div.itens', l.map(cartao))] : [];
          })
        );
      };
      box.append(
        h('div.cab', h('h2', 'Loja'), bolsa),
        h('p.note', 'Cada cartão resolvido, lição e avaliação rende energias. Gastar não baixa o seu nível. Elas também abrem uma unidade futura, na trilha.'),
        G3.pronto() ? '' : h('p.note', 'Este navegador não desenha em 3D: as peças ficam guardadas, mas não aparecem no personagem aqui.')
      );
      if (G3.pronto()) {
        monta();
        box.append(cxS, lista, h('p.note', 'As outras peças estão nos baús do caminho.'));
      } else box.append(h('button.btn.go', { onclick: () => close() }, 'Voltar'));
    },
    { label: 'Loja de acessórios', fim: () => antes !== JSON.stringify([DB.compras, DB.look]) && !LAYERS.length && !overlay && render() }
  );
}
