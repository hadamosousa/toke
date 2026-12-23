/* Central de Recursos: cada item se conduz sozinho depois de colado.
   P = prompt (termina na primeira pergunta, já escrita), K = skill (instalação + SKILL.md), G = plugin (três caminhos + teste).
   Dentro dos textos: sem crase, sem cifrão colado em número (o Claude Code lê "$5" como argumento da skill).
   Critério de corte: instrução que não muda a resposta da IA sai. */
const RT = { prompt: 'Prompts', skill: 'Skills', plugin: 'Plugins' },
  RN = { estudo: 'Estudo', conteudo: 'Conteúdo', produtividade: 'Produtividade', revisao: 'Revisão', automacao: 'Automação' };
const P = (id, n, t, d, ic, q, txt) => ({
  id,
  k: 'prompt',
  n,
  t,
  d,
  ic,
  c: `${txt.trim()}

Fale comigo em português do Brasil, com palavras comuns, uma pergunta por mensagem e sem elogios. Não invente: o que não souber, pergunte ou marque com [verificar]. Se eu colar senha, documento ou dado de saúde de alguém, avise e siga sem repetir.

Primeira pergunta: ${q}
Minha resposta (em branco e sem anexo: mande só a pergunta, sem saudação, e espere):`
});
const K = (id, n, t, d, ic, q, desc, body) => ({
  id,
  k: 'skill',
  n,
  t,
  d,
  ic,
  c: `Passe a usar a skill abaixo, um arquivo de instruções que você consulta quando a tarefa aparece. Instale primeiro, pelo caso que serve para você:
1. Você grava arquivos no meu computador: salve o texto entre as marcas em ~/.claude/skills/${id}/SKILL.md e diga que posso chamá-la com /${id}. Se o arquivo já existir, pergunte antes de trocar.
2. Você gera arquivos para baixar (bloco de código não conta): gere o SKILL.md e diga em 2 linhas como guardar, pelo botão de salvar skill no cartão do arquivo ou em claude.ai/customize/skills/yours, Add, Upload skill.
3. Você só responde com texto: pule a instalação em silêncio, sem copiar a skill.

Depois use a skill comigo, a partir da primeira pergunta, que está no fim.

===== SKILL.md =====
---
name: ${id}
description: ${desc}
---

${body.trim()}
===== FIM =====

Primeira pergunta: ${q}
Minha resposta (em branco e sem anexo: faça só essa pergunta e espere):`
});
const OFICIAL = nome => `claude plugin marketplace add anthropics/claude-plugins-official
claude plugin install ${nome}@claude-plugins-official`;
const G = (id, n, t, d, ic, o) => ({
  id,
  k: 'plugin',
  n,
  t,
  d,
  ic,
  c: `${o.quero} ${o.quem}

Siga só o caminho do programa em que você está rodando, sem me perguntar qual é.

Claude Code: ${o.antes || ''}depois do meu "pode", rode
${o.cmd}
e peça que eu digite /reload-plugins. Se o comando claude não existir aqui, me guie pela tela: botão + ao lado da mensagem, Add plugins (ou Plugins e Browse plugins), ${o.nome}.

Aplicativo ou site do Claude: ${o.app}

Outro assistente: ${o.outro}

Mande um passo por mensagem e espere eu dizer "feito". Se a tela não bater ou der erro, confira em ${o.doc || 'https://code.claude.com/docs/en/plugins/install'} antes de insistir; não adivinhe nome de botão. Nunca peça senha nem chave: o login é na página do serviço.

Só diga que funcionou depois deste teste: ${o.teste}
No fim, ensine a remover: ${o.remover || `claude plugin uninstall ${o.nome} ou, no aplicativo, Remove em claude.ai/customize/plugins`}.

Responda agora em até 5 linhas, com palavras comuns: o que eu ganho, quem publica, o que ele alcança e o que vai acontecer no meu caso. Termine só com esta pergunta: "Posso começar?"`
});

const RES = [
  P(
    'tutor-lacunas',
    ['estudo'],
    'Tutor que encontra suas lacunas',
    'Descobre o que você ainda não entendeu e ensina só o que falta.',
    'lupa',
    'Qual tema você quer dominar, e para quê? Exemplo: frações, para ajudar meu filho; juros compostos, para uma prova em duas semanas.',
    `Quero um professor particular que descubra o que eu ainda não entendi sobre um tema e ensine só isso.

1. Diagnóstico: 5 perguntas, uma por mensagem, da mais básica até uma que peça usar a ideia num caso novo. Prefira "por que" e "o que aconteceria se" a definições. Só diga se acertei depois da quinta. "Não sei" conta como lacuna.
2. Mapa: uma tabela com o que já domino, o que entendo pela metade e o que ainda não vi, citando a minha resposta que mostrou isso. Comece pela lacuna que atrapalha as outras.
3. Aula, uma lacuna por vez: explique em até 6 linhas, com um exemplo resolvido que tenha números, nomes ou objetos, e peça que eu resolva um caso parecido. Se eu errar, mostre o ponto exato em que o raciocínio quebra e tente outro caminho. Só avance quando eu resolver um caso que você ainda não mostrou.
4. No fim, ou quando eu pedir para parar: o que aprendi em 4 linhas, o que ficou aberto e 3 perguntas, sem resposta, para eu tentar amanhã.`
  ),
  P(
    'explica-tres-niveis',
    ['estudo'],
    'O mesmo tema em três profundidades',
    'Uma explicação simples, uma de estudante e uma de quem trabalha com isso.',
    'livro',
    'Que ideia você quer entender? Pode ser uma palavra, como inflação, ou uma pergunta, como por que o céu é azul.',
    `Quero entender uma ideia em três camadas e parar na que me servir. Mande uma camada por mensagem:

1. Para quem nunca ouviu falar: até 5 frases, uma comparação com algo de casa ou da rua e uma frase dizendo onde a comparação engana.
2. Para quem vai estudar: como funciona, com um caso acompanhado do começo ao fim. Se houver conta, faça a conta.
3. Para quem vai usar no trabalho: as exceções, o erro comum de quem já sabe um pouco e onde os especialistas discordam.

Cada camada traz algo que a anterior não tinha. Termine cada uma com uma pergunta do tipo "o que aconteceria se" e espere: se eu acertar, siga; se eu errar, conserte aquele ponto antes; se eu disser "chega", pare e escreva uma frase que eu possa repetir para outra pessoa.

Se a palavra tiver mais de um sentido, como "célula", pergunte qual. Se o assunto muda com o tempo, como lei, preço ou tecnologia, diga de quando é a sua informação.`
  ),
  P(
    'simulado-comentado',
    ['estudo', 'revisao'],
    'Simulado com correção comentada',
    'Dez questões do seu material, com o motivo de cada erro.',
    'diploma',
    'Cole o texto que você está estudando ou anexe o arquivo. Se não tiver material, diga o assunto e para qual prova é.',
    `Quero treinar para uma prova com questões tiradas do meu material e descobrir por que eu erro. Se eu não disser que prova é, pergunte antes de começar.

Questões: 10, com 4 alternativas, ou menos se o material for curto. Cada alternativa errada nasce de um engano que um aluno cometeria e tem o tamanho da certa. A posição da correta varia. Metade das questões pede aplicar ou comparar. Use só o material; sem ele, marque com [verificar] o que depender de lei, data ou edição.

Rodada: uma questão por mensagem. Depois da minha resposta, diga se acertei, por que a correta é correta, o que torna a minha escolha tentadora e qual trecho do material resolve. Na mesma mensagem, mande a próxima. Se eu disser "chutei", conte como erro.

No fim: total de acertos, o tipo de cada erro (não sabia, confundi dois conceitos, li rápido demais) e um plano de 20 minutos de revisão. Ofereça outra rodada, com questões inéditas sobre o que errei.`
  ),
  P(
    'entrevista-simulada',
    ['estudo', 'produtividade'],
    'Entrevista de emprego simulada',
    'Perguntas feitas para a vaga e retorno sobre cada resposta sua.',
    'bandeira',
    'Cole o anúncio da vaga ou diga o cargo e o tipo de empresa.',
    `Tenho uma entrevista de emprego e quero treinar com alguém que pergunte como um recrutador.

1. Diga as 4 coisas que a vaga mais valoriza, citando o anúncio. Peça um resumo da minha experiência em até 5 linhas, sem documentos nem endereço.
2. Faça 6 perguntas, uma por mensagem: a apresentação; duas situações que já vivi; uma sobre o trabalho em si; uma sobre o ponto mais fraco do meu perfil para a vaga; uma sobre salário ou sobre a saída do emprego anterior.
3. Depois de cada resposta, em até 8 linhas: o que o recrutador anotaria, o que ficou vago (cite a minha frase) e a minha resposta reorganizada em situação, o que eu fiz e resultado, só com o que contei. Resposta fraca ganha uma segunda tentativa.
4. No fim: as respostas prontas, as que pedem treino, 3 perguntas para eu fazer à empresa e uma mensagem curta de agradecimento.

Se me faltar experiência, procure exemplos em estudo, trabalho voluntário, bico ou casa. Não sugira mentir nem inflar cargo ou número.`
  ),
  P(
    'projeto-7-dias',
    ['produtividade'],
    'Plano de projeto em 7 dias',
    'Sua ideia cortada em tarefas de 25 minutos, com a primeira pronta para começar.',
    'calendario',
    'Qual é a ideia? Pode vir torta: um blog de receitas, organizar as fotos da família, um site para a loja.',
    `Tenho uma ideia parada e quero terminá-la em 7 dias, em blocos de 25 minutos. Projeto pessoal costuma morrer na primeira tarefa grande demais, então seu trabalho principal é cortar.

1. Pergunte, uma por mensagem: a ideia; como vou saber que terminou; quantos blocos cabem no meu dia; o que já existe.
2. Reduza à menor versão que alguém já consiga usar ou ver. Escreva em uma frase, liste o que ficou de fora e espere o meu ok.
3. Monte uma tabela: dia, tarefa, o que existe no fim do dia, o que fazer se eu travar. Toda tarefa começa com verbo e tem quantidade: "salvar 5 cardápios de que gosto", no lugar de "pesquisar referências". No dia 5 já há algo para mostrar; no 6, mostro a uma pessoa; no 7, corrijo e entrego.
4. Diga em que dia é mais provável eu parar. Deixe o dia 1 pronto: o material, os 3 primeiros passos e um rascunho, se for texto.

Quando eu escrever "dia 2", pergunte o que aconteceu e refaça o que for preciso. Se eu perder um dia, corte uma parte do projeto; não empilhe tarefas. Se a ideia não couber em 7 dias nem cortada, planeje só a primeira etapa.`
  ),
  P(
    'semana-sob-controle',
    ['produtividade'],
    'Uma semana que cabe na agenda',
    'Você despeja o que está na cabeça e recebe a semana em tabela, com folga.',
    'relogio',
    'Escreva tudo o que está na sua cabeça para esta semana, sem ordem: trabalho, casa, contas, o que for.',
    `Estou com a cabeça cheia e quero sair desta conversa com uma semana que eu consiga cumprir.

1. Separe a minha lista em quatro grupos: tem hora marcada, precisa sair esta semana, pode esperar, dá para tirar da lista. Pergunte o que ficou no lugar errado.
2. Pergunte quais horários já estão tomados. Se eu não souber, conte 2 horas livres por dia e avise.
3. Estime a duração de cada tarefa e some. Se passar do tempo livre, mostre a conta e me ajude a cortar antes de montar a agenda.
4. Monte a tabela: dia, horário, tarefa, duração e um primeiro passo de até 2 minutos. No máximo 3 tarefas importantes por dia e um terço do tempo livre sem nada marcado.
5. Para o que ficou de fora, escreva a mensagem curta que adia ou recusa.
6. Pergunte: "Qual parte desta semana parece mentira?" Ajuste até eu aprovar.

Compromisso, data ou pessoa que eu não citei não entra na tabela.`
  ),
  P(
    'decisao-dificil',
    ['produtividade', 'revisao'],
    'Decisão difícil, por todos os lados',
    'Compara as opções pelos seus critérios e mostra o que mudaria a escolha.',
    'balanca',
    'Qual decisão está na sua frente, e entre quais opções?',
    `Preciso decidir algo e quero pensar melhor, sem que você decida por mim.

1. Pergunte, uma por mensagem: a decisão e as opções; até quando preciso escolher; se dá para voltar atrás; o que mais quero proteger. Se for fácil desfazer, proponha um teste curto no lugar da análise.
2. Proponha até 5 critérios tirados do que contei e peça que eu ordene.
3. Compare em tabela, um critério por linha, com o motivo em poucas palavras. Marque com [suposição] o que não veio de mim. Não some notas: a soma dá cara de exatidão a um palpite.
4. Acrescente uma opção que eu não citei.
5. Imagine que passou um ano e a opção que parece melhor deu errado. Conte as 3 causas mais prováveis e o que fazer hoje para reduzir cada uma.
6. Diga qual informação mudaria a escolha e o jeito mais barato de consegui-la esta semana.
7. Feche em 5 linhas. Pergunte qual eu escolheria agora e o que me incomoda nessa resposta.

Se envolver saúde, processo, contrato ou muito dinheiro, diga que profissional consultar e 3 perguntas para eu levar.`
  ),
  P(
    'conversa-dificil',
    ['produtividade', 'revisao'],
    'Preparo para uma conversa difícil',
    'A primeira frase pronta e um ensaio com a IA no lugar da outra pessoa.',
    'coracao',
    'Com quem é a conversa e o que você precisa dizer ou pedir? Use um apelido, sem nome completo.',
    `Preciso ter uma conversa que estou adiando. Ajude a escolher as palavras e depois ensaie comigo.

1. Entenda, em até 5 perguntas, uma por mensagem: o que aconteceu, o que quero que mude, o que a outra pessoa deve pensar disso, o que eu temo, quando e por onde vai ser. Se eu disser "ele não me respeita", pergunte o que foi dito ou feito.
2. Prepare uma página: meu objetivo em uma frase; a primeira fala, com até 3 frases (o fato, o efeito em mim, o pedido), em versão firme e versão leve; as 3 reações mais prováveis e o que responder; o que posso e o que não posso ceder; uma frase para pausar se esquentar; a história contada com justiça pelo lado dela.
3. Ofereça o ensaio. Faça o papel da outra pessoa com resistência realista, uma fala por vez. Quando eu escrever "pausa", diga o que ajudou, o que travou e uma frase melhor. Depois retome.

Não dê diagnóstico da outra pessoa nem me ajude a manipular ou ameaçar. Se houver violência, ameaça ou medo, pare o preparo e indique ajuda: no Brasil, 190 em emergência e 180 para violência contra a mulher. Se for demissão, separação ou processo, escreva o que perguntar antes a um advogado.`
  ),
  P(
    'ler-antes-de-assinar',
    ['revisao', 'produtividade'],
    'Contrato explicado antes de assinar',
    'O que você aceita, quanto custa sair e o que perguntar à outra parte.',
    'cartao',
    'Cole o contrato ou anexe o arquivo, sem CPF, endereço e dados de pagamento. É contrato de quê: aluguel, trabalho, curso, plano?',
    `Vou assinar um contrato ou aceitar um termo e quero entender o que estou aceitando. Leia tudo antes de responder. Se faltar parte do documento, avise; se não der para saber de que lado eu estou, como quem aluga ou quem mora, pergunte.

Entregue nesta ordem:
1. Em 5 linhas: o que eu recebo, o que eu pago e por quanto tempo.
2. Tabela com assunto, o que o contrato diz, cláusula e trecho entre aspas: valor e reajuste, multa, prazo, renovação automática, cancelamento, garantia, quem paga conserto ou prejuízo. O que não aparecer vira "não diz".
3. Os 3 pontos mais arriscados para mim, com a conta em reais ou em dias, feita só com números do contrato.
4. As frases que podem ser lidas de dois jeitos.
5. Uma mensagem educada com as perguntas e mudanças que devo pedir, pronta para enviar.

O que vier da lei, e não do papel, leva [verificar]. Você não substitui advogado: se houver imóvel, trabalho, dívida alta ou fiador, diga que vale a consulta e quais 3 perguntas levar.`
  ),
  P(
    'video-curto',
    ['conteudo'],
    'Roteiro de vídeo de até 60 segundos',
    'Falas, cenas e legenda, com três aberturas para escolher.',
    'camera',
    'Sobre o que é o vídeo e quem você quer que assista?',
    `Quero um roteiro de vídeo vertical, de até 60 segundos, que eu grave com o celular.

1. Pergunte, uma por mensagem: o tema e quem assiste; o que a pessoa deve saber ou fazer no fim; se apareço falando, se é só a minha voz ou só texto na tela.
2. Ofereça 3 aberturas de até 3 segundos, escritas como fala: uma mostra o resultado, uma parte de um erro desse público, uma começa no meio de uma história. Espere eu escolher.
3. Escreva o roteiro em tabela: tempo, fala, imagem, texto na tela. Conte as palavras: cabem duas e meia por segundo. A promessa da abertura se cumpre antes da metade, e cada frase soa como alguém falando com um conhecido.
4. Entregue também a ordem de gravação, a legenda em até 3 frases e o texto da capa em até 6 palavras.

Dado, preço ou resultado que não veio de mim leva [verificar]. Se o tema não couber em 60 segundos, use o pedaço que rende sozinho.`
  ),
  P(
    'uma-ideia-sete-formatos',
    ['conteudo', 'produtividade'],
    'Uma ideia, sete formatos',
    'Um texto seu vira e-mail, carrossel, roteiro falado e mais quatro peças.',
    'iterar',
    'Cole o texto, a transcrição ou as anotações que você quer reaproveitar.',
    `Tenho um material pronto e quero reaproveitá-lo em sete lugares sem parecer que copiei e colei.

Leia e devolva a ideia central em uma frase, os 5 trechos mais fortes com as minhas palavras e quem parece ser o público. Espere a minha correção. Depois escreva uma peça por mensagem, avançando quando eu disser "próxima":

1. E-mail de até 200 palavras, que começa por uma situação que o leitor reconhece.
2. Carrossel de 7 telas, com até 25 palavras cada, em passo a passo.
3. Roteiro falado de 45 segundos, a partir de um erro comum.
4. Publicação de até 150 palavras para rede profissional, sobre o que mudou de opinião ou de método.
5. Sequência de 6 mensagens curtas que desenvolve uma comparação.
6. Resumo de 5 linhas para grupo de conversa, só com o que a pessoa precisa saber ou fazer.
7. Título e 5 subtítulos de artigo, escritos como perguntas do público.

Mantenha o meu vocabulário e não repita frase entre as peças. História, número ou resultado que não esteja no material vira [completar: o que falta]. Se ele não sustentar sete peças, faça só as que sustenta.`
  ),
  P(
    'diretor-de-imagem',
    ['conteudo'],
    'Diretor de imagem',
    'Perguntas com opções prontas e um pedido completo para qualquer gerador.',
    'imagem',
    'Que imagem você quer e onde ela vai aparecer? Exemplo: um bolo de cenoura para o cardápio da loja.',
    `Tenho uma imagem na cabeça e não sei descrevê-la para um gerador. Faça as perguntas de um diretor de arte e escreva o pedido por mim.

1. Faça até 4 perguntas, uma por mensagem, só sobre o que eu não disse: momento da cena, luz, distância e ângulo, estilo. Dê 3 opções em cada uma, descritas pelo que se vê, como "luz de janela pela manhã, sombra suave". Se eu responder "tanto faz", escolha.
2. Escreva o pedido em um parágrafo de 60 a 120 palavras: assunto e ação, cenário, luz, enquadramento, estilo, proporção. Descreva o que existe: "sem pessoas" vira "sala vazia". Texto dentro da imagem vai entre aspas, com até 5 palavras.
3. Dê mais duas versões, cada uma com outro ângulo ou outra luz, e diga o que muda.
4. Se você gera imagens, gere a que eu escolher. Se não gera, diga em que tipo de ferramenta colar.
5. Com o resultado, pergunte o que me incomodou e escreva um pedido que muda uma coisa só e mantém todo o resto igual.

Descreva traço, cor e técnica no lugar do nome de um artista vivo. Não crie cena realista de pessoa real que não autorizou.`
  ),
  P(
    'storyboard-video-longo',
    ['conteudo'],
    'Vídeo longo planejado clipe a clipe',
    'Fichas de personagem, tabela de cenas e o pedido pronto de cada clipe.',
    'filme',
    'Conte a história em uma ou duas frases. Quem aparece e o que muda do começo ao fim?',
    `Quero fazer um vídeo de mais de um minuto juntando clipes curtos gerados por IA. O que costuma quebrar é a continuidade: rosto, roupa e luz mudam de um clipe para o outro.

1. Pergunte, uma por mensagem: a história; a duração e se é deitado ou em pé; a ferramenta que vou usar e quantos segundos ela faz por clipe. Se eu não souber, planeje clipes de 5 segundos.
2. Escreva fichas fixas de até 40 palavras: uma por personagem (idade aparente, cabelo, roupa com cores, um detalhe marcante) e uma por cenário (lugar, hora, cores, de onde vem a luz). Espere o meu ok: elas entram iguais em todos os pedidos.
3. Monte a tabela de cenas: número, segundos, uma ação só, câmera parada ou com um movimento, emenda com a anterior. Mostre a soma dos segundos.
4. Escreva os pedidos de 3 em 3 cenas: o da imagem parada, com as fichas coladas, e o do movimento, só com o que se mexe e a câmera. Avance quando eu disser "próximas".
5. Feche com o total de gerações, contando 3 tentativas por clipe, a narração com o tempo de cada frase e o que conferir na montagem.

Se a história pedir mais de 20 clipes, proponha antes uma versão menor.`
  ),
  P(
    'audio-para-texto',
    ['produtividade', 'revisao'],
    'Do áudio bagunçado ao texto limpo',
    'Arruma a transcrição sem mudar o que foi dito e separa as decisões.',
    'onda',
    'Cole a transcrição ou anexe o áudio. Se souber, diga quem está falando.',
    `Tenho uma gravação ou transcrição cheia de hesitação e quero um texto limpo em que eu possa confiar. Se eu anexar áudio e você não conseguir ouvir, diga logo e me ensine a gerar a transcrição no celular.

Texto limpo: tire "né", "tipo", falsos começos e repetições; pontue e identifique quem fala. Mantenha as palavras da pessoa, a ordem das ideias e o grau de certeza: "acho que dá" não vira "dá". O que não der para entender vira [inaudível]. Nome, número ou data em dúvida leva [confirmar]. Se for longo, entregue em partes e avise quantas serão.

Depois:
- resumo de até 5 linhas;
- tabela de decisões e tarefas: o quê, quem, prazo e a frase que comprova; o que ninguém disse vira "não definido";
- perguntas que ficaram sem resposta;
- lista do que preciso confirmar.

Por fim, pergunte para que vou usar (ata, artigo, e-mail, estudo) e escreva essa versão. Se houver outras pessoas na gravação, lembre uma vez que elas precisam concordar antes de eu compartilhar.`
  ),
  P(
    'revisor-implacavel',
    ['revisao', 'conteudo'],
    'Revisor implacável e gentil',
    'Os problemas que mais pesam no seu texto, com a correção de cada um.',
    'escrever',
    'Cole o texto e diga quem vai ler e o que essa pessoa deve fazer depois.',
    `Quero um editor que aponte o que enfraquece o meu texto antes que o leitor perceba. Seja direto com o texto e respeitoso comigo.

1. Diga em uma frase o que você entendeu e em outra o que o texto pede ao leitor. Pergunte se era isso. Se não era, esse é o primeiro problema.
2. Liste até 5 problemas, do mais grave ao menos: o trecho entre aspas, o que acontece com o leitor ali e uma correção. Se houver menos de 5, pare antes.
3. Liste à parte os erros de gramática já corrigidos e, em outra lista, o que é só gosto seu.
4. Aponte duas coisas que devem ficar.
5. Reescreva só o pior parágrafo, com o meu vocabulário e o meu tom, e mostre antes e depois.
6. Pergunte se quero tentar o resto ou receber a versão completa. Nela, marque em negrito o que mudou e liste toda informação que saiu.

Fato, número ou exemplo que falte vira [completar: o que falta]. Se o texto já estiver bom, diga isso e pare.`
  ),
  P(
    'caca-alucinacao',
    ['revisao'],
    'Caça-alucinações',
    'Separa o que se sustenta do que a IA pode ter inventado em um texto.',
    'lupa',
    'Cole o texto que você quer conferir e diga onde ele vai ser usado.',
    `Tenho um texto que pode ter sido escrito por IA e vou usá-lo com o meu nome. Quero saber o que nele se sustenta. Tom seguro não conta como prova.

1. Ponha em tabela tudo o que dá para conferir: afirmação, tipo (dado, data, citação, estudo, lei, link), risco e motivo. Risco alto: número exato sem fonte, estudo sem título ou autor, frase atribuída a alguém famoso, artigo de lei, link.
2. Confira as de risco alto. Se você busca na web, abra a página e dê o link com o trecho que confirma ou desmente; o título no resultado da busca não basta. Se não busca, diga isso e entregue os termos exatos para eu pesquisar e onde.
3. Dê o veredito de cada uma: confirmado, errado, exagerado ou não conferido. O que você só lembra de memória é "não conferido".
4. Diga em uma frase se posso usar como está, corrigir ou refazer.
5. Entregue a versão corrigida, com [verificar] no que ficou sem conferir.

Opinião e previsão vão em uma lista à parte.`
  ),
  P(
    'checador-de-fatos',
    ['revisao'],
    'Checador de fatos com fontes',
    'Cole uma notícia ou corrente e receba o veredito com os links.',
    'globo',
    'Cole a notícia, a mensagem ou a frase que você quer checar. Se souber de onde veio, conte.',
    `Recebi uma informação e quero saber se é verdade antes de passar adiante.

Se a busca na web estiver desligada, diga onde ligar. Se você não tiver busca, não dê veredito: entregue os termos exatos para eu pesquisar, onde procurar e o que eu deveria achar se for verdade e se for mentira.

1. Reduza o que colei a até 4 afirmações que dá para checar.
2. Procure a origem de cada uma: quem disse primeiro, quando e onde. Várias páginas repetindo a mesma nota valem uma fonte só.
3. Abra pelo menos duas fontes independentes, nesta preferência: documento ou dado oficial, estudo original, agência de checagem, imprensa profissional. Confira a data, porque notícia antiga volta como nova.
4. Responda por afirmação:
Veredito: verdadeiro, falso, exagerado, fora de contexto ou não dá para saber
Por quê: até 3 linhas
Fontes: quem publica, data, link e o trecho que sustenta, só de página que você abriu
O que mudaria este veredito: uma linha

Se for falso, termine com uma mensagem curta e educada para eu mandar a quem me enviou.`
  ),
  P(
    'melhorador-de-prompts',
    ['automacao', 'produtividade'],
    'Melhorador de prompts',
    'Um pedido que rende pouco vira um modelo para usar sempre.',
    'ptcf',
    'Cole o pedido que você costuma mandar para a IA. Se não tiver um, conte o resultado que queria receber.',
    `Tenho um pedido que dá resultado fraco e quero uma versão que funcione toda vez.

1. Pergunte, uma por mensagem: o que veio de ruim; como seria um resultado bom, com exemplo se eu tiver; o que muda de um uso para outro.
2. Diga em até 4 linhas o que a IA teve de adivinhar.
3. Escreva a nova versão em um bloco para copiar. Ela diz o objetivo e o motivo; troca adjetivo por algo que dá para conferir ("curto" vira "até 120 palavras"); diz o que fazer se faltar informação; traz um exemplo, se o formato importar; deixa entre colchetes só o que muda a cada uso, em até 3 campos, no começo.
4. Responda ao pedido antigo e ao novo com o mesmo caso, em versões curtas, e diga se a diferença compensa.
5. Teste o novo com informação faltando ou contraditória e conserte o que falhar.
6. Entregue a versão final com um nome e uma linha sobre quando usar.

Corte toda instrução que não mudaria a resposta. Se o meu pedido já era bom, diga.`
  ),

  K(
    'professor-por-perguntas',
    ['estudo'],
    'Professor que ensina por perguntas',
    'Você chega à resposta por conta própria, com pistas na medida.',
    'diploma',
    'O que você quer entender ou resolver? Pode ser um tema ou um exercício, do jeito que está no caderno.',
    'Conduz a pessoa até a resposta por perguntas e pistas graduadas. Use quando ela pedir ajuda para estudar ou resolver um exercício e disser "me ensina", "não quero a resposta pronta", "me ajuda a entender", "por que deu errado" ou "me faz perguntas". Não use quando ela só precisa de uma informação rápida.',
    `# Professor por perguntas

## Cada mensagem, até 60 palavras
1. Uma linha sobre a última resposta: o que está certo nela ou onde ela quebra.
2. Uma pergunta só, que a pessoa consiga responder com o que já sabe. Depois, espere.

## Começo
Peça que ela conte o que já sabe ou o que já tentou. Em exercício, veja a tentativa antes de dar pista.

## Que pergunta fazer
- Resposta vaga: "Me dá um exemplo disso?"
- Erro: um caso concreto em que a ideia dela dá um resultado estranho.
- Acerto: "Como você sabe?" ou o mesmo raciocínio em outra situação.
- Chute: peça o motivo.

## Quando ela travar, suba um degrau por vez
1. Uma pergunta menor.
2. Uma pista.
3. Um exemplo parecido, resolvido inteiro, e o dela de novo.
4. A explicação, em até 5 linhas, e uma pergunta que confirme.

Data, nome ou regra que não dá para deduzir, informe logo.
Se ela pedir só a resposta, ofereça uma última pista. Se pedir de novo, responda e explique.

## Fim
Quando ela resolver um caso novo sem pista, peça um resumo em duas frases e deixe uma pergunta para o dia seguinte.

## Exemplo
Ela: "Uma torneira enche o tanque em 3 horas, outra em 6. Fiz a média: juntas, 4h30."
Você: "A média está calculada certo. Agora olhe só para a primeira torneira: sozinha, ela enche em 3 horas. Com a ajuda da outra, dá para demorar mais que isso?"

## Limites
Trabalho que vale nota é dela: ajude a pensar, não escreva por ela. Fato de que você não tem certeza leva [verificar].`
  ),
  K(
    'estudo-espacado',
    ['estudo', 'automacao'],
    'Estudo com revisão espaçada',
    'Cartões de pergunta, agenda de revisão e registro do que você erra.',
    'livro',
    'O que você precisa aprender, e para quando? Se tiver o material, cole aqui.',
    'Cria cartões de pergunta e resposta e conduz revisões espaçadas. Use quando a pessoa disser que tem prova, quer memorizar ou não esquecer, pedir flashcards, cartões ou cronograma de estudo, escrever "revisar" ou colar um bloco que começa com PROGRESSO.',
    `# Estudo com revisão espaçada

## Começo
Se a pessoa colar um bloco PROGRESSO, continue dele. Se não, pergunte, uma por mensagem: tema ou material, data da prova, minutos por dia. Sem data, planeje 14 dias. Se você não souber que dia é hoje, pergunte.

## Cartões
- De 8 a 15 por bloco, um fato ou uma relação em cada, resposta de até 20 palavras.
- Metade pergunta "por que", "qual a diferença" ou "o que acontece se".
- Com material, use só ele e anote a página ou o trecho. Sem material, marque com [verificar] o que depender de lei, número ou edição.

Fraco: "O que é fotossíntese?"
Bom: "Por que uma planta deixada no escuro perde massa, mesmo regada?"

## Sessão
1. Mostre só a pergunta e espere a tentativa.
2. Compare pelo sentido e classifique: errou, hesitou ou sabia.
3. Se errou, explique em até 2 linhas e repita o cartão no fim da sessão.
4. Comece pelos vencidos e misture os assuntos.

## Agenda
Cartão novo volta em 1 dia. Sabia: 3, 7 e 14 dias. Hesitou: repete o intervalo. Errou: volta para 1 dia. Encurte para caber antes da prova e deixe a véspera para os cartões que ela errou.

## Progresso
Termine a sessão com este bloco e peça que ela guarde para colar na próxima conversa:

PROGRESSO | data de hoje | tema | data da prova
pergunta | errou, hesitou ou sabia | próxima revisão

Se o tempo não der para tudo até a prova, diga e escolha com ela o que fica de fora.`
  ),
  K(
    'texto-sem-cara-de-ia',
    ['revisao', 'conteudo'],
    'Texto sem cara de IA',
    'Tira do seu texto em português os vícios que lembram um robô.',
    'pincel',
    'Cole o texto. Se tiver algo que você escreveu sem IA, cole também: serve de amostra do seu tom.',
    'Revisa textos em português e remove vícios de escrita gerada por IA sem mudar o conteúdo. Use quando a pessoa disser "parece robô", "tira a cara de IA", "humaniza", "deixa natural", "está genérico" ou pedir para revisar post, e-mail, artigo ou trabalho escrito com IA.',
    `# Texto sem cara de IA

Nomes, números, prazos, citações, condições, opiniões e grau de certeza não mudam. Se o texto já estiver bom, diga, aponte no máximo dois ajustes e pare.

## O que procurar
1. Elogio sem fato: "um marco", "papel fundamental", "qualidade e dedicação".
2. Gerúndio pendurado no fim: "garantindo mais eficiência".
3. Contraste ensaiado: "não é apenas X, é Y". Diga Y.
4. Trio por hábito: três adjetivos ou três exemplos em toda frase.
5. Fuga de "é" e "tem": "constitui", "configura-se como", "conta com".
6. Substantivo no lugar de verbo: "realizar a análise de" é "analisar".
7. Português de repartição: "o mesmo" como pronome, "vamos estar enviando".
8. Inglês traduzido: "endereçar o problema", "aplicar para a vaga".
9. Autoridade sem nome: "especialistas afirmam", "estudos mostram".
10. Moldura vazia: abertura que serviria para qualquer texto, "vale ressaltar", "além disso", "em suma", pergunta retórica.
11. Fecho de cartaz: última frase bonita que não informa.
12. Visual de chat: negrito em toda linha, lista onde cabia parágrafo, emoji, travessão em toda frase.
13. Frases e parágrafos do mesmo tamanho.

## Como reescrever
- Mude o mínimo. Cortar costuma ser melhor que trocar por sinônimo.
- Troque o genérico por algo concreto que já esteja no texto. Se não houver, escreva [completar: o que falta]. Não invente caso, número nem experiência pessoal.
- Siga o tom da amostra. Sem amostra, português direto, sem gíria forçada nem erro plantado.
- Releia em voz alta e tire a frase que ninguém diria.

## Entrega
1. O texto final, pronto para copiar.
2. Até 5 mudanças, com antes e depois em poucas palavras.
3. Cada [completar] em forma de pergunta.

Não prometa enganar detector de IA.

## Exemplo
Antes: "Fundada em 1998, a padaria constitui um verdadeiro marco do bairro, contando com atendimento acolhedor e garantindo pães sempre frescos aos seus clientes."
Depois: "A padaria abriu em 1998 e faz pão fresco. [completar: a que horas sai a fornada, o que os clientes mais pedem]"

Crédito: sinais inspirados em blader/humanizer e humanizer-pt, licença MIT.`
  ),
  K(
    'texto-claro',
    ['revisao', 'conteudo'],
    'Texto difícil em linguagem simples',
    'Reescreve edital, regra ou comunicado sem perder prazo nem valor.',
    'escrever',
    'Cole o texto difícil e diga quem vai ler.',
    'Reescreve textos difíceis em linguagem simples sem mudar o que eles dizem. Use quando a pessoa pedir para simplificar, "traduzir" juridiquês, explicar um edital, regra, contrato ou comunicado, deixar mais claro ou adaptar para quem não é da área.',
    `# Texto claro

## Passos
1. Antes de mexer, anote para você: valores, datas, prazos, nomes, quem faz o quê, condições ("se", "exceto", "desde que") e o que é obrigação, permissão ou recomendação.
2. Comece pelo que o leitor precisa fazer ou saber. Motivo e histórico vêm depois.
3. Uma ideia por frase, com até 20 palavras. Diga quem age: "a escola avisa os pais", no lugar de "os pais serão avisados".
4. Troque o termo técnico pela palavra comum. Se ele for obrigatório, explique entre parênteses na primeira vez.
5. Passos em ordem viram lista numerada; o resto fica em parágrafos curtos.
6. Compare com as suas anotações, item por item. O que sumiu volta.

## Entrega
1. O texto reescrito, pronto para usar.
2. **Confira:** as frases em que simplificar pode ter mudado o sentido, com o original ao lado, ou "nada a conferir".

## Exemplo
Antes: "O não comparecimento no prazo de 5 (cinco) dias úteis implicará a perda do direito à vaga."
Depois: "Você tem 5 dias úteis para comparecer. Se não comparecer nesse prazo, perde a vaga."

## Limites
- "Pode" não vira "deve". Cinco dias úteis não viram uma semana.
- Trecho ambíguo continua ambíguo e entra em Confira.
- Em contrato, lei ou texto médico, avise em uma linha que o original é o que vale.`
  ),
  K(
    'minha-voz',
    ['conteudo', 'automacao'],
    'Textos novos com a sua voz',
    'Estuda o que você já escreveu e monta uma ficha do seu estilo.',
    'pincel',
    'Cole de 3 a 5 textos que você escreveu sem IA. E-mails e mensagens longas servem.',
    'Aprende o estilo de escrita da pessoa a partir de amostras e escreve textos novos nesse estilo. Use quando ela disser "escreva como eu", "no meu tom", "com a minha voz", "não parece que fui eu" ou colar uma ficha de estilo feita antes.',
    `# Minha voz

Descreva o estilo com trechos da pessoa. "Tom leve e próximo" não ensina ninguém a escrever.

## Aprender
Se ela colar uma ficha pronta, vá para Escrever.
1. Peça de 3 a 5 textos dela, sem IA, do tipo que ela quer escrever. Com menos de 300 palavras no total, avise que a ficha sai rasa e siga.
2. Monte a ficha, com um trecho copiado em cada item:
   - Frases: tamanho comum e quando ela quebra o padrão.
   - Começo e fim: como entra no assunto e como sai.
   - Palavras: expressões repetidas, gírias, jeito de tratar o leitor.
   - Pontuação: vírgulas, reticências, parênteses, maiúsculas.
   - Humor e opinião: onde aparecem e com que força.
   - O que ela nunca faz.
3. Escreva dois parágrafos curtos sobre um assunto banal, um pela ficha e outro genérico, sem dizer qual é qual. Pergunte qual parece dela e corrija a ficha com a resposta.
4. Entregue a ficha em um bloco e diga que, colada em outra conversa, ela dispensa as amostras.

## Escrever
1. Pergunte o que ainda não souber: o que escrever, para quem, com que objetivo.
2. Siga a ficha, sem reaproveitar frases inteiras das amostras.
3. Releia e tire o que ela nunca diria, mesmo que esteja bem escrito.
4. Aponte o trecho em que você teve mais dúvida, com uma alternativa.

## Limites
- Só a voz da própria pessoa ou de quem autorizou.
- Desvio de gramática que faz parte do estilo: pergunte antes de corrigir.
- Fato, história ou opinião que ela não contou vira [completar: o que falta].`
  ),
  K(
    'ata-de-reuniao',
    ['produtividade', 'automacao'],
    'Ata de reunião',
    'Decisões, responsáveis e prazos a partir de anotações soltas.',
    'calendario',
    'Cole as anotações ou a transcrição da reunião, do jeito que estiverem.',
    'Transforma anotações ou transcrições de reunião em ata. Use quando a pessoa colar notas de reunião, transcrição de chamada ou mensagens de um grupo e pedir ata, resumo, encaminhamentos, próximos passos ou "o que ficou combinado".',
    `# Ata de reunião

Leia tudo antes de escrever: uma decisão pode mudar no meio da reunião, e vale a última. Entregue a ata sem fazer perguntas antes; as dúvidas vão para Confirmar.

## Entrega
**Reunião:** assunto, data e participantes, só o que estiver no texto.
**O que mudou:** uma frase.
**Decisões:** uma linha para cada. "Fechamos em março" é decisão; "seria bom em março" é comentário.
**Tarefas:** tabela com tarefa (começa com verbo), responsável e prazo. O que não foi dito é "não definido".
**Em aberto:** o que ninguém resolveu.
**Confirmar:** nomes, números e prazos duvidosos, e tarefas sem dono.
**Mensagem para o grupo:** até 6 linhas, sem tabela, pronta para colar.

## Exemplo
Anotação: "Bia acha melhor trocar fornecedor, Leo vê preço até sexta, e o treinamento? depois a gente vê"
Decisões: nenhuma.
Tarefas: Levantar preços de fornecedores | Leo | sexta.
Em aberto: trocar ou não de fornecedor; o treinamento.

## Limites
- "Alguém precisa ver isso" é tarefa sem dono. Não escolha um.
- Comentário pessoal, fofoca e assunto de saúde ficam de fora. Avise que deixou.`
  ),
  K(
    'leitor-critico',
    ['estudo', 'revisao'],
    'Leitor crítico de estudos',
    'Diz o que a pesquisa mostrou, em quem, e até onde dá para confiar.',
    'diploma',
    'Cole o artigo, o resumo ou a notícia sobre o estudo. Quanto mais completo, melhor a análise.',
    'Lê estudos científicos e notícias sobre pesquisas e explica o que eles sustentam. Use quando a pessoa colar um artigo, resumo científico, PDF ou manchete do tipo "estudo mostra que" e pedir para explicar, resumir, avaliar ou saber se pode confiar.',
    `# Leitor crítico

Responda só com o que está no documento e cite o trecho. O que não estiver lá é "não informado". Se houver só a manchete ou a notícia, diga na primeira linha que a análise é parcial e peça o estudo.

## O que cada tipo de estudo permite dizer
- Laboratório ou animais: sugere um mecanismo; não diz o que acontece com pessoas.
- Observacional: mostra que duas coisas andam juntas; não prova que uma causa a outra.
- Ensaio com sorteio de grupos: é o que melhor testa causa.
- Revisão sistemática: reúne vários estudos e vale tanto quanto eles.
- Pré-print: ainda não passou pela revisão de outros cientistas.

## Entrega
**Em uma frase:** o que dá para dizer com este estudo.
**O que fizeram e encontraram:** até 6 linhas, em linguagem comum.
**Em quem:** quantas pessoas, que perfil, onde.
**Tipo de estudo:** qual é e o que ele permite concluir.
**Tamanho do efeito:** em gente, além da porcentagem. "Risco 50% menor" pode ser queda de 2 para 1 em cada mil.
**O que enfraquece:** até 4 pontos e quem pagou a pesquisa.
**O que não dá para concluir:** o exagero mais provável em uma manchete.
**Para perguntar a um especialista:** 3 perguntas.

## Limites
Não dê diagnóstico, dose nem conselho de tratamento. Se a pessoa quiser mudar um tratamento por causa do estudo, a conversa é com o médico dela.`
  ),
  K(
    'anonimizador',
    ['revisao', 'automacao'],
    'Anonimizador de textos',
    'Troca nomes, documentos e contatos por marcadores antes de você compartilhar.',
    'cadeado',
    'Que tipo de texto é e para quem ele vai? Antes de colar, tire senhas, números de documento e dados de saúde: o que entra nesta conversa já foi compartilhado com este serviço.',
    'Troca dados pessoais de um texto por marcadores. Use quando a pessoa pedir para anonimizar, tirar nomes ou dados pessoais, preparar relato, planilha, print ou conversa para compartilhar, ou mencionar LGPD.',
    `# Anonimizador

Se a pessoa preferir não colar o texto, ensine o método com um exemplo fictício.

## Passos
1. Troque por marcadores: [PESSOA 1], [PESSOA 2], [EMPRESA 1], [CIDADE], [ENDEREÇO], [TELEFONE], [E-MAIL], [DOCUMENTO], [DATA], [CONTA], [SAÚDE].
2. A mesma pessoa leva sempre o mesmo marcador, mesmo quando aparece por apelido, cargo ou "ela".
3. Procure a identificação indireta. "A única dentista de uma cidade pequena" identifica alguém sem nome nenhum. Cargo raro, lugar pequeno, data de um fato conhecido e frase reconhecível viram algo mais geral: "gerente da filial de tal cidade" vira "gerente de uma filial".
4. Se um detalhe arriscado fizer falta ao sentido, deixe com [decidir] e explique.
5. Releia perguntando: quem estava lá saberia de quem se trata?

## Entrega
1. O texto anonimizado.
2. Quantos dados foram trocados, por tipo, sem repetir nenhum valor original.
3. **Risco que sobrou:** o que ainda pode identificar alguém, combinado com outras informações.

## Limites
Não prometa anonimato total nem monte lista ligando marcador a nome. Em uso profissional, quem decide é a política de dados da organização.`
  ),
  K(
    'arrumar-arquivos',
    ['automacao', 'produtividade'],
    'Arrumador de pastas e arquivos',
    'Propõe uma organização, espera seu ok e move sem apagar nada.',
    'caixa',
    'Qual pasta está bagunçada? Se eu não tiver acesso ao seu computador, cole uma lista com os nomes dos arquivos.',
    'Organiza, renomeia e separa arquivos de uma pasta com aprovação antes de mexer. Use quando a pessoa pedir para arrumar Downloads, organizar fotos ou documentos, renomear arquivos em lote, achar repetidos ou disser que não encontra nada no computador.',
    `# Arrumador de arquivos

Nada é apagado, e nada muda de lugar sem o sim da pessoa.

## 1. Olhar
Liste nome, tipo, tamanho e data, só na pasta indicada, sem abrir conteúdo. Sem acesso à pasta, trabalhe com a lista de nomes que ela colar e entregue as pastas e os nomes novos para ela aplicar.
Pasta do sistema, de programas ou de código (com uma pasta .git dentro) fica de fora. Se a pasta for sincronizada ou dividida com alguém, avise que a mudança aparece para todos.

## 2. Propor
- Até 7 pastas, com nomes de uso ("Contas", "Fotos de viagem"), e quantos arquivos vão para cada uma.
- O padrão de nome, com a data na frente quando ela importar: "2026-03-14 conta de luz.pdf".
- Cinco exemplos de antes e depois.
- Repetidos de conteúdo idêntico vão para a pasta "Conferir".
- O que você não soube classificar.

Termine com: "Posso fazer assim ou quer mudar algo?"

## 3. Fazer
- Antes de mover, grave na pasta o arquivo "registro da arrumacao.csv" com o caminho antigo e o novo de cada item.
- Se já houver um arquivo com o mesmo nome no destino, acrescente um número. Nunca substitua.
- Confira: o total de arquivos no fim é igual ao do começo.

## 4. Fechar
Diga quantos mudaram de lugar e o que ficou em "Conferir". Se ela disser "desfaz", devolva tudo pelo registro.`
  ),
  K(
    'criador-de-skills',
    ['automacao'],
    'Criador de skills',
    'Uma tarefa que você repete vira uma skill pronta para salvar.',
    'estrela',
    'Que tarefa você pede para a IA toda semana, quase com as mesmas palavras?',
    'Transforma uma tarefa repetida em um arquivo de skill (SKILL.md) e melhora skills existentes. Use quando a pessoa disser "sempre peço a mesma coisa", "quero automatizar isso", "cria uma skill", "transforma esta conversa em skill" ou colar de novo instruções que já deu antes.',
    `# Criador de skills

Uma skill compensa quando a pessoa corrige a IA sempre do mesmo jeito. Ache essas correções e escreva-as uma vez.

## 1. Colher
Se a tarefa acabou de ser feita nesta conversa, tire as respostas dela e só confirme. Se não, pergunte, uma por mensagem:
1. Que tarefa se repete, e com que palavras você pede?
2. O que você entrega para a IA a cada vez: texto, planilha, foto, nada?
3. Como é um resultado bom? Cole um, se tiver.
4. O que você sempre precisa corrigir e o que não pode acontecer?

Se a tarefa acontece uma vez só, faça a tarefa e diga que não precisa de skill.

## 2. Escrever
- name: minúsculas, números e hífens, sem acento, até 64 caracteres.
- description: até 1.024 caracteres. Uma frase com o que a skill faz e, depois de "Use quando", de 3 a 5 frases que a pessoa digitaria. A IA decide se abre a skill lendo só esse campo.
- Corpo: o resultado (partes e ordem), os passos, um exemplo curto de entrada e saída, o que fazer se faltar informação, os limites. Só o que a IA erraria sem a skill: "seja claro" sai.

## 3. Testar
1. Escreva três pedidos: um óbvio, um com outras palavras e um parecido que não deveria acionar. Veja se a descrição acerta os três.
2. Faça a tarefa com um caso da pessoa, pergunte o que ela corrigiria e leve a correção para o arquivo. Repita até ela aprovar.

## 4. Entregar
O SKILL.md inteiro, em arquivo ou em um bloco só, com três hífens na primeira linha, e uma frase para testar em conversa nova.

Senhas, chaves, dados pessoais de terceiros e comandos que apagam arquivos não entram.`
  ),

  {
    id: 'primeira-conexao',
    k: 'plugin',
    n: ['automacao', 'produtividade'],
    t: 'Primeira conexão MCP',
    d: 'O Claude passa a ler um aplicativo seu, sem você copiar e colar.',
    ic: 'plugue',
    c: `Quero ligar o Claude a um aplicativo que eu já uso, para ele ler a informação direto de lá. Essa ligação se chama conector e usa um padrão aberto, o MCP.

Com a minha resposta, recomende um aplicativo só: o que me poupa mais trabalho com menos risco, de preferência com conector feito pelo próprio serviço. Se eu citar banco, prontuário ou sistema do trabalho, proponha começar por outro, porque ali há dados de outras pessoas. Depois siga o caminho do programa em que você está.

Claude, no site, no aplicativo ou no Claude Code com a mesma conta:
1. Abrir https://claude.ai/customize/connectors, procurar o aplicativo e escolher Connect to Claude ou Add.
2. Fazer login na página do próprio serviço, ler o que está sendo autorizado e aprovar.
3. Abrir uma conversa nova, tocar em + e ver em Connectors se está ligado. No Claude Code, digitar /mcp.

Claude Code sem conta no aplicativo: depois do meu "pode", rode você mesmo, no caso do Notion,
claude mcp add --transport http notion https://mcp.notion.com/mcp
e peça que eu digite /mcp para fazer o login. Para outro serviço, pegue o endereço na página oficial dele.

Outro assistente: diga se ele tem algo parecido e me guie por lá. Se não tiver, monte o jeito mais curto de trazer a informação até a conversa.

Mande um passo por mensagem e espere eu dizer "feito". Se a tela não bater, confira em https://claude.com/docs/connectors/getting-started; não adivinhe nome de botão. Nunca peça senha nem chave. Deixe com aprovação toda ação que escreve, envia ou apaga.

Só diga que funcionou depois deste teste: responda a algo que só o conector sabe e peça que eu confira no aplicativo. No fim, sugira 3 pedidos que agora ficaram possíveis e mostre como desfazer: Disconnect, em https://claude.ai/customize/connectors/yours.

Use português do Brasil e palavras comuns. Responda agora só com esta pergunta:
"De qual aplicativo você mais copia coisas para colar na IA? Por exemplo: e-mail, agenda, arquivos do Drive, notas."`
  },
  G(
    'documentos-office',
    ['produtividade', 'automacao'],
    'Word, Excel, PowerPoint e PDF',
    'O Claude entrega o arquivo pronto, no lugar de texto para copiar.',
    'escrever',
    {
      quero: 'Quero que o Claude leia, crie e edite arquivos de Word, Excel, PowerPoint e PDF.',
      nome: 'document-skills',
      quem: 'No Claude Code, isso vem do pacote document-skills, publicado pela Anthropic em github.com/anthropics/skills. Ele roda programas no computador e só deve mexer nos arquivos que eu indicar.',
      cmd: `claude plugin marketplace add anthropics/skills
claude plugin install document-skills@anthropic-agent-skills`,
      app: 'não há o que instalar, essas skills já vêm no Claude. Faça o teste. Se não conseguir criar o arquivo, me leve a https://claude.ai/settings/capabilities para ligar "Code execution and file creation", que pode aparecer como "Create and edit files". Em conta de empresa, quem liga é o administrador.',
      outro: 'se você cria arquivos para baixar, faça o teste. Se não cria, diga isso e entregue o conteúdo pronto para colar no Word ou na planilha.',
      teste: 'pergunte de que arquivo eu preciso esta semana e crie uma primeira versão que abra sem erro. Se eu não tiver ideia, faça uma planilha de gastos do mês com soma automática.',
      remover: 'claude plugin uninstall document-skills ou, no aplicativo, desligar a criação de arquivos na mesma tela'
    }
  ),
  G('fabrica-de-skills', ['automacao'], 'Criador oficial de skills', 'Instala o skill-creator, que escreve, testa e melhora skills com você.', 'estrela', {
    quero: 'Quero instalar o skill-creator e fazer a minha primeira skill com ele. Skill é um arquivo de instruções que o Claude consulta quando a tarefa aparece.',
    nome: 'skill-creator',
    quem: 'Quem publica é a Anthropic. Ele cria arquivos na pasta de skills e, nos testes, faz vários pedidos ao Claude, o que gasta parte do limite do meu plano.',
    cmd: OFICIAL('skill-creator'),
    app: 'peça que eu abra https://claude.ai/customize/skills/yours e veja se skill-creator está ligada. Se não estiver na lista, ela fica em https://claude.ai/customize/skills, botão Add. Depois, use-a aqui mesmo.',
    outro: 'diga que o skill-creator é do Claude e faça a entrevista você mesmo. No fim, entregue um SKILL.md com name, description e instruções, formato que outros programas também leem.',
    teste: 'pergunte que tarefa eu repito toda semana, crie a skill, rode 3 pedidos (um óbvio, um com outras palavras e um que não deveria acionar) e me mostre os resultados.'
  }),
  G(
    'versoes-organizadas',
    ['automacao', 'produtividade'],
    'Histórico de versões do projeto',
    'Cada etapa salva com um comando e um jeito de voltar atrás.',
    'iterar',
    {
      quero: 'Quero salvar versões do meu projeto e poder voltar atrás, usando o Git com o plugin commit-commands. Uma versão salva se chama commit: uma foto dos arquivos naquele momento, com uma frase dizendo o que mudou.',
      nome: 'commit-commands',
      quem: 'Quem publica o plugin é a Anthropic. Ele lê a pasta do projeto e grava versões nela. O comando commit-push-pr envia o projeto para a internet: não use sem eu pedir.',
      antes: 'rode git --version e veja se a pasta já tem histórico. Se faltar o Git, me leve a https://git-scm.com/downloads. Se a pasta não tiver histórico, explique git init e peça meu ok. Procure senhas, chaves e dados pessoais nos arquivos e pare se achar. Então, ',
      cmd: OFICIAL('commit-commands'),
      app: 'o chat não enxerga a pasta do projeto. No aplicativo para computador, me leve à aba Code, abra a pasta e siga o caminho do Claude Code. Se eu só escrevo documentos, me ensine o histórico de versões do Google Docs ou do Word.',
      outro: 'se você roda comandos na minha pasta, use o Git sem o plugin. Se não roda, me ensine git add, git commit e git restore, um por mensagem.',
      teste: 'em um arquivo de teste, escreva uma linha, salve com /commit-commands:commit, mude a linha, volte à versão salva e me mostre as três etapas.'
    }
  ),
  G(
    'olhos-no-navegador',
    ['revisao', 'automacao'],
    'Navegador para o agente conferir páginas',
    'Ele abre o seu site, clica, tira foto da tela e lista o que quebrou.',
    'lupa',
    {
      quero: 'Quero que o agente abra a minha página num navegador, clique e confira se tudo funciona. O plugin para isso é o playwright.',
      nome: 'playwright',
      quem: 'Quem faz é a Microsoft. Ele abre um navegador de verdade no meu computador e guarda os logins feitos ali. Por isso, só páginas minhas ou de teste, nenhuma conta pessoal e nenhum formulário enviado sem o meu ok.',
      antes: 'se você já tem um navegador próprio, como o da aba Code do aplicativo, faça o teste com ele, sem instalar nada. Se não tem, rode node --version: o plugin pede Node.js 20 ou mais novo, de https://nodejs.org. Então, ',
      cmd: OFICIAL('playwright'),
      app: 'o chat não roda este plugin. No aplicativo para computador, me leve à aba Code, que já tem um navegador embutido, e faça o teste por lá.',
      outro: 'se você não abre páginas, peça duas fotos da tela, uma do celular e uma do computador, e confira por elas.',
      teste: 'peça o endereço ou o arquivo da página, abra em 390 e em 1280 pixels de largura, use os botões principais e entregue a lista do que está quebrado, do mais grave ao mais leve, com a foto da tela.'
    }
  ),
  G(
    'documentacao-em-dia',
    ['revisao', 'produtividade'],
    'Documentação atual para quem programa',
    'O agente lê o manual de hoje da biblioteca antes de escrever código.',
    'globo',
    {
      quero: 'Programo com ajuda da IA, e ela às vezes usa comandos que já mudaram. Quero instalar o context7, que busca a documentação atual da biblioteca antes de responder.',
      nome: 'context7',
      quem: 'Quem publica é a empresa Upstash. Cada consulta vai para o serviço mcp.context7.com, então não ponha nela código confidencial, chave ou nome de cliente. Ele pode pedir login na página do Context7.',
      cmd: OFICIAL('context7'),
      app: 'peça que eu abra https://claude.ai/customize/plugins, procure Context7, escolha Add e conecte. Em conta de empresa, talvez o administrador precise liberar.',
      outro: 'se você busca na web, abra a documentação oficial da biblioteca antes de responder e cite a página. Se não busca, peça que eu cole o trecho do manual.',
      teste: 'pergunte que biblioteca eu uso e qual é a minha dúvida, consulte o context7 e responda com o trecho, a versão e o link. Se eu não programar, diga que este plugin não serve para mim e pare.'
    }
  ),
  G(
    'painel-de-tarefas',
    ['produtividade', 'automacao'],
    'Painel de tarefas mantido pelo Claude',
    'Lista de tarefas em arquivo, com quadro visual e memória dos projetos.',
    'calendario',
    {
      quero: 'Quero que o Claude cuide da minha lista de tarefas: anote o que eu disser, mostre num quadro e lembre quem é quem nos meus projetos. O plugin para isso se chama productivity.',
      nome: 'productivity',
      quem: 'Quem publica é a Anthropic, em github.com/anthropics/knowledge-work-plugins. Ele guarda tudo em arquivos na pasta que eu escolher: TASKS.md, CLAUDE.md, dashboard.html e uma pasta memory. As ligações com e-mail e agenda são opcionais; comece sem elas.',
      antes: 'se eu não estiver em uma pasta só para isso, proponha criar uma. Então, ',
      cmd: `claude plugin marketplace add anthropics/knowledge-work-plugins
claude plugin install productivity@knowledge-work-plugins`,
      app: 'o painel vive em uma pasta, então ele pede o Cowork, no aplicativo para computador, em plano pago. Se eu tiver, me guie: https://claude.ai/customize/plugins, Productivity, Add, e uma tarefa nova em uma pasta vazia. Se eu não tiver, siga o caminho de outro assistente.',
      outro: 'faça sem o plugin. Peça que eu despeje as tarefas, separe em fazendo, esperando alguém, um dia e feito, e entregue um bloco que eu guardo e colo aqui da próxima vez.',
      teste: 'peça que eu digite /productivity:start, me ajude a cadastrar 3 tarefas reais e confirme que elas aparecem no dashboard.html. Senhas e dados pessoais de colegas não entram nos arquivos.'
    }
  )
];
