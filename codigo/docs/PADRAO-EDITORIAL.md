# Padrão editorial de "Toke: aprenda IA do zero"

O dono do curso leu a primeira versão e disse: "as explicações são mecânicas e vazias"; "linguagem de IA cai em prolixidade, redundância, explica demais ou de menos"; "o texto é a parte mais valiosa de tudo". Este documento existe para resolver isso.

## O que estava errado
Todo cartão tinha a mesma forma: definição seca, uma palavra em negrito, brinquedo, frase de efeito. Nenhuma cena, nenhum porquê, nenhum caso, nenhum fio entre uma lição e outra. Trocar palavras não conserta. É preciso reescrever a partir da pergunta: o que uma pessoa inteligente, sem formação técnica, ainda não entendeu aqui, e o que a faria entender?

## Quem lê
Adulto curioso, sem formação técnica, no celular, com dez minutos. Já usou um chatbot. Não é burro nem tem paciência para enrolação. Pode ser professor, feirante, enfermeira, estudante, aposentado. O curso é geral: varie os exemplos entre casa, estudo, trabalho, saúde, burocracia, comida, viagem, dinheiro. Nenhuma menção a datas comemorativas.

## Quem fala
Uma pessoa que usa isso todo dia e explica a um amigo na mesa da cozinha. Frase completa, verbo no lugar de substantivo, "você". Tem opinião e a defende com motivo. Diz "ninguém sabe direito" quando é verdade. Tem humor seco, raro. Não vende nada, não se empolga, não elogia o leitor.
Nunca invente experiência pessoal ("eu testei", "um amigo meu"). Pessoas fictícias em exemplos são permitidas quando fica claro que é exemplo.

## O que cada explicação precisa conter
1. O que acontece, dito com coisas concretas (um número, um nome, um objeto, uma frase real que alguém digitaria).
2. Por que acontece. Se o leitor perguntar "mas por quê?" e o texto não responder, falta parágrafo.
3. O que isso muda para quem está lendo.
E, uma vez por lição: a ideia errada mais comum sobre o tema, desmontada com um caso.
Metáfora: no máximo uma por lição, sustentada, e diga onde ela falha se isso puder enganar.

## Campos da lição e tamanho
| campo | função | palavras |
|---|---|---|
| `abre` | cena, problema, episódio ou contradição que cria a necessidade da lição. Não anuncia tópicos | 70 a 150 |
| `cards[].p` | o que a pessoa precisa saber ANTES de mexer, e o que observar enquanto mexe | 40 a 110 |
| `cards[].ok` | a explicação de verdade, agora que ela viu acontecer. É aqui que se ensina. Parte do que ela acabou de fazer | 60 a 150 |
| `cards[].deep` | para quem quer mais: mecanismo, exceção, história, caso. Texto corrido | 80 a 250 |
| `fica` | um parágrafo que alguém repetiria a um amigo no dia seguinte. Não é resumo em tópicos | 30 a 70 |
| `agora` | uma tarefa real de cinco minutos, com o que digitar e o que observar no resultado | 25 a 70 |
Textos dentro do brinquedo (rótulos, explicações de acerto e erro) seguem o mesmo padrão, mais curtos. Explicação de erro diz por que aquela escolha parece certa e onde ela quebra.

Tamanho é consequência. Curto demais é tão ruim quanto longo demais: na dúvida, acrescente um caso concreto e corte um adjetivo.

## Títulos
Módulo, lição e cartão: dizem o que a pessoa vai entender ou fazer, com palavras que ela usaria. Até 46 letras. Sem trocadilho, sem "desvende", sem dois-pontos, sem "o poder de". Bom: "O que acontece depois do Enter", "Cada tipo erra de um jeito". Ruim: "Iteração: o poder de pedir de novo". A lição precisa continuar reconhecível em relação ao assunto da planilha-base (guarde o assunto original no campo `tema`).

## Proibido
- Travessão. Exclamação (salvo dentro de exemplo). Emoji.
- O molde "não é X, é Y" / "não se trata de" / "não só, mas também". Uma vez por módulo, no máximo, quando for mesmo o ponto.
- Frase de efeito fechando parágrafo. Se o último período do bloco soa como legenda de post, corte. A informação termina, e pronto.
- Revelação com dois-pontos ("O segredo: ..."; "E é simples: ..."). Dois-pontos servem para lista, fala e exemplo.
- Trincas automáticas ("rápido, simples e eficaz"). Use dois ou quatro, ou os que existem.
- Negrito fora da primeira aparição de um termo. Nunca mais de um por parágrafo.
- "Repare", "Note que", "Lembre-se", "Regra de bolso", "Guarde", "Vale lembrar", "Ou seja", "Em resumo", "Além disso", "Portanto".
- "crucial", "fundamental", "essencial", "poderoso", "incrível", "mágica", "jornada", "mergulhar", "potencializar", "robusto", "ecossistema".
- Pergunta retórica como muleta. Uma por lição, no máximo, e só se o leitor de fato a faria.
- Anunciar o que vem ("Nesta lição vamos ver"). A abertura pode dizer o que a pessoa vai fazer, em uma frase concreta.
- Elogio ("Muito bem!", "Você mandou bem").
- Dizer que a IA "quer", "sabe", "entende" sem qualificar, exceto em fala coloquial evidente.

## Variedade
Duas aberturas seguidas não podem ter a mesma forma. Alterne: cena cotidiana, episódio histórico com data e nome, tentativa que dá errado, objeto, contradição, trecho de conversa com a IA, número que surpreende, pedido real de alguém. Frases de tamanhos diferentes porque as ideias têm tamanhos diferentes.

## Fio
Cada lição conhece as vizinhas. Quando um conceito volta, chame pelo nome que já recebeu e avance, sem redefinir. O módulo 1 segue uma mensagem do Enter até a resposta. O 2 é sobre pedir. O 3 é sobre dirigir imagem, vídeo e som. O 4, sobre desconfiar com método. O 5, sobre passar da conversa para o trabalho feito. O 6, sobre o que fazer depois.

## Glossário
Termo técnico no texto: `{{texto que aparece|chave}}`. O verbete vai em `gloss({...})` no topo do arquivo do módulo: `chave: ['Nome', 'duas ou três frases, com exemplo', 'id-da-lição-que-explica']`. Use na primeira ocorrência em cada lição, no máximo 3 por cartão. O verbete não repete o texto da lição.

## Fatos
Número, data, nome, preço, recurso de produto: só entra se já estava no curso ou se foi conferido agora. Registre cada fato novo em `docs/fatos/<modulo>.md` com a frase e o link. Não conseguiu conferir: não entra, ou entra marcado como estimativa. Simulações dizem que são ilustrativas. Fatos existentes não podem mudar de valor na reescrita.

## Piloto
`m1-oque` em `src/m1.js` foi escrita pelo coordenador e serve de referência de densidade, tom e uso dos campos. Imite a altura da régua, não os truques: nem toda lição começa com "Tente", nem todo cartão termina num caso famoso.

## Antes e depois
Antes: "Tokens são a unidade de medida de tudo: limite de leitura, tamanho da resposta e preço."
Depois: "Quem usa a IA por assinatura nunca vê a conta em tokens, mas esbarra nela. Aquele aviso de que você atingiu o limite até as 15h é uma contagem de tokens, e a conversa que ficou aberta a semana inteira pesou mais que as perguntas de hoje, porque é relida do começo a cada resposta."

## Como trabalhar
1. Leia a lição inteira em voz alta (na cabeça) antes de tocar nela. Escreva em uma linha a ideia errada que ela combate.
2. Reescreva a partir do entendimento, não da frase existente.
3. Rode `node tools/estilo.js mN`. O verificador aponta onde reler; ele não sabe se o texto é bom.
4. Releia como leigo: em que frase eu pararia? O que eu perguntaria? Corte a frase que você escreveria no piloto automático.
