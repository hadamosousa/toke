/* Energias, baús e acessórios.
   DB.xp      energias ganhas estudando. Só cresce, e é o que define o nível
   DB.baus    { id do baú: dia em que foi aberto }
   DB.compras { id da peça, ou 'mod-' + id da unidade: quanto custou }
   DB.inv     peças desbloqueadas por baú, compra ou herdadas de antes de existir baú
   O saldo é sempre calculado: xp + bônus dos baús abertos - compras. Não há contador para dessincronizar. */
const ECO = (() => {
  /* liberadas desde o começo */
  const PADRAO = new Set(['cab-bone', 'cab-laco', 'olh-redondo', 'ouv-concha', 'pes-cachecol', 'rou-listrada', 'fun-menta', 'fun-coral']);
  const TIPO = {
    faisca: { n: 'Baú Faísca', r: 'Comum', bonus: 20, cor: '#FFC649' },
    neural: { n: 'Baú Neural', r: 'Raro', bonus: 40, cor: '#3DF3D5' },
    quantico: { n: 'Baú Quântico', r: 'Épico', bonus: 80, cor: '#FF9DF0' }
  };
  /* id que não muda, tipo, unidade, etapa que o libera, peças */
  const BAUS = [
    ['u1a', 'faisca', 1, 'm1-surgiu', ['fun-lilas']],
    ['u1b', 'faisca', 1, 'm1-contexto', ['pes-bandana']],
    ['u1c', 'neural', 1, 'm1-quiz', ['olh-mergulho']],
    ['u2a', 'faisca', 2, 'm2-iteracao', ['cab-festa']],
    ['u2b', 'neural', 2, 'm2-diferenca', ['ouv-gatinho']],
    ['u2c', 'quantico', 2, 'm2-quiz', ['fun-floresta', 'efe-folhas']],
    ['u3a', 'neural', 3, 'm3-videos', ['olh-visor']],
    ['u3b', 'quantico', 3, 'm3-quiz', ['fun-espaco', 'efe-anel']],
    ['u4a', 'faisca', 4, 'm4-alucina', ['pes-gravata']],
    ['u4b', 'neural', 4, 'm4-quiz', ['cab-mago']],
    ['u5a', 'neural', 5, 'm5-plugins', ['cab-helice']],
    ['u5b', 'quantico', 5, 'm5-quiz', ['fun-circuito', 'efe-tokens']],
    ['u6a', 'neural', 6, 'm6-cursos', ['olh-estrela']],
    ['u6b', 'neural', 6, 'm6-desafio', ['cos-capa']],
    ['u6c', 'quantico', 6, 'm6-quiz', ['cab-capelo', 'cos-asas']]
  ].map(([id, tipo, u, depois, itens]) => ({ id, tipo, u, depois, itens, ...TIPO[tipo] }));
  /* à venda */
  const LOJA = {
    'cab-touca': 40, 'cab-palha': 40, 'cab-cartola': 80, 'cab-coroa': 180,
    'olh-quadrado': 40, 'olh-escuros': 50, 'olh-coracao': 80, 'olh-monoculo': 80,
    'ouv-sem-fio': 40, 'ouv-gamer': 80, 'ouv-felpudo': 80,
    'pes-borboleta': 40, 'pes-guizo': 40, 'pes-colar': 60, 'pes-medalha': 90,
    'rou-moletom': 60, 'rou-jardineira': 70, 'rou-jaleco': 90,
    'cos-mochila': 70, 'cos-baloes': 120, 'cos-jato': 180,
    'fun-sol': 40, 'fun-bolinhas': 40, 'fun-caderno': 40, 'fun-mar': 120, 'fun-entardecer': 120, 'fun-cidade': 140,
    'efe-bolhas': 100, 'efe-estrelas': 120, 'efe-coracoes': 120, 'efe-faiscas': 140, 'efe-confete': 160
  };
  const DE = {};
  BAUS.forEach(b => b.itens.forEach(i => (DE[i] = b)));
  const tem = id => !id || PADRAO.has(id) || DB.inv.includes(id);
  const raro = id => (PADRAO.has(id) ? 'Inicial' : DE[id] ? DE[id].r : LOJA[id] <= 60 ? 'Comum' : LOJA[id] <= 100 ? 'Raro' : 'Épico');
  const soma = l => l.reduce((a, b) => a + (+b || 0), 0);
  const conta = () => DB.xp + soma(BAUS.filter(b => DB.baus[b.id]).map(b => b.bonus)) - soma(Object.values(DB.compras));
  const saldo = () => Math.max(0, conta());
  /* dois aparelhos gastaram as mesmas energias: ninguém fica devendo, e as peças continuam */
  const perdoa = novas => {
    for (const i of novas) if (conta() < 0) DB.compras[i] = Math.max(1, DB.compras[i] + conta());
  };
  /* onde se consegue uma peça bloqueada */
  const origem = id => (DE[id] ? { bau: DE[id], t: `${DE[id].n} (Unidade ${DE[id].u})` } : { preco: LOJA[id], t: LOJA[id] + ' energias' });
  const feita = id => (id.endsWith('-quiz') ? !!DB.quiz[id.slice(0, -5)] : !!DB.done[id]);
  const estado = b => (DB.baus[b.id] ? 'aberto' : feita(b.depois) ? 'pronto' : 'fechado');
  const guardaPeca = id => DB.inv.includes(id) || DB.inv.push(id);
  /* o prêmio é gravado antes da animação: fechar no meio não perde nada */
  const abre = b => {
    if (estado(b) !== 'pronto') return false;
    DB.baus[b.id] = today();
    b.itens.forEach(guardaPeca);
    save();
    return true;
  };
  const compra = (id, preco = LOJA[id]) => {
    if (tem(id) || !(preco > 0) || saldo() < preco) return false;
    DB.compras[id] = preco;
    guardaPeca(id);
    save();
    return true;
  };
  /* Unidade futura: abre por um preço único, o que duas ou três lições rendem.
     Fica em DB.compras como 'mod-m4', então saldo, cópia de segurança e união entre aparelhos já a conhecem */
  const PRECO_UNIDADE = 150;
  const pagou = m => !!DB.compras['mod-' + m.id];
  const abreUnidade = m => {
    if (pagou(m) || saldo() < PRECO_UNIDADE) return false;
    DB.compras['mod-' + m.id] = PRECO_UNIDADE;
    save();
    return true;
  };
  const faltam = () => Object.keys(LOJA).filter(id => !tem(id));
  /* Baú Surpresa: uma peça da loja, sem repetição, por três quartos do preço médio do que falta */
  const precoSurpresa = () => {
    const l = faltam();
    return l.length ? Math.max(30, Math.round((soma(l.map(i => LOJA[i])) / l.length) * 0.075) * 10) : 0;
  };
  const surpresa = () => {
    const l = faltam(),
      p = precoSurpresa();
    if (!l.length || saldo() < p) return null;
    const id = l[Math.floor(Math.random() * l.length)];
    return compra(id, p) ? id : null;
  };
  const veste = id => ({ ...BONECO.limpa(DB.look), [ACS.POR[id].lugar]: id });
  /* completa registros antigos: quem já vestia uma peça antes de existir baú continua com ela */
  const ajeita = () => {
    for (const k of ['baus', 'compras']) if (!DB[k] || typeof DB[k] !== 'object' || Array.isArray(DB[k])) DB[k] = {};
    if (!Array.isArray(DB.inv)) DB.inv = [];
    if (DB.eco) return;
    DB.eco = 1;
    Object.values(DB.look || {}).forEach(id => id && ACS.POR[id] && !PADRAO.has(id) && guardaPeca(id));
  };
  ajeita();
  return { PADRAO, TIPO, BAUS, LOJA, tem, raro, saldo, perdoa, origem, estado, abre, compra, PRECO_UNIDADE, pagou, abreUnidade, faltam, precoSurpresa, surpresa, veste, ajeita, feita };
})();
