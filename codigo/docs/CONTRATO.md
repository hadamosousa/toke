# Contrato técnico
Projeto em JavaScript puro, concatenado por `python3 tools/build.py` em `dist/toke.html` (arquivo único), `dist/toke-pwa/` e zip. Sem bibliotecas, sem rede em tempo de execução.
- `src/core.js`: `h()` cria elementos, `spring()`, `pan()`, `dnd()`, `sheet()`, `S` (som), `DB`/`save()` (localStorage), `range/sw/seg/bars/fb/cv`.
- `src/widgets.js`: `W.sort/order/deck/flip/wipe/stops/time/mix/switches/hunt/talk/gaps/vf/pairs/mcq`. Assinatura `(el, d, done)`.
- `src/glossario.js`: `gloss({})`, `rich()`. `src/cenas.js`: `CENA[id] = () => '<svg>'` (chave: id da lição ou do módulo; vale na página de abertura).
- `src/art.js`: mascote parado `toke(humor)`, nomes dos personagens `AV`, ícones `I` (traço, interface) e `L` (chapados, lições).
- `src/mN.js`: módulo = `{id,t,s,cor,ic,abre:[],lessons:[{id,t,tema,ic,s,abre:[],cards:[{t,p:[],w,d,faz,veja,ok:[],deep:[titulo,html]}],fica,agora}],quiz:[{t,p:[],w,d}]}`. `w` é nome de widget ou função `(el, done)`.
- `id` de módulo, lição e recurso NUNCA mudam (progresso salvo). Quantidade e ordem de lições e cartões também não. Regra de ouro: cartões ensinam mexendo; perguntas só na avaliação, 1 ou 2 por módulo.
- Testes: `node tools/walk.js <larg> <alt> <módulos> [pasta]` resolve tudo sozinho; `node tools/e2e.js` testa gestos, PWA e perfil; `node tools/texto.js saida.md` extrai o texto; `node tools/estilo.js mN` aponta vícios. Rode módulos só do que você mexeu; a máquina tem 4 núcleos e vários agentes.
- Playwright e Chromium já estão instalados. Não rode `playwright install`.
- Identidade: azul-marinho e teal, Montserrat nos títulos, claro = tocável, escuro = leitura. Sem emoji, sem imagem externa, sem tema de data comemorativa.
- Tudo funciona em 360 px de largura, em toque, teclado e com movimento reduzido.

## Personagens e acessórios em 3D

- `src/tres.js` (`G3`): motor próprio em WebGL2, sem biblioteca e sem arquivo externo. Uma tela só, compartilhada; quem desenha copia o resultado na hora.
- `src/bonecos.js` (`BON.DEF`): os 12 personagens, na ordem de `AV`. A ordem NUNCA muda (`DB.av` guarda o número). Cada um devolve `raiz`, `corpo`, `topo`, `anima(t, k)` e `anc`.
- `anc` é a base comum de encaixe, em unidades do modelo (altura útil de -1,45 a 1,35): `massa` (forma do corpo, com `R(y)`, `X(z, y)` e `Z(x, y)`), `olhos {x, y, r, z}`, `orelha {y, z}`, `pescoco {y}`, e, quando fogem do padrão, `topo`, `costas`, `roupa`, `faixa: 'nuca'`, `faixaZ`.
- `src/acessorios.js` (`ACS`): 8 lugares (`cab olh ouv pes rou cos fun efe`). Peça nova: `novo(lugar, id, nome, e => ({ pecas: [[nó, 'corpo']], anima }))`, sempre medida por `e` (`e.aro(q)`, `e.olho`, `e.orelha`, `e.pesc`, `e.roupa`, `e.cost`), nunca por número fixo. Assim ela serve nos 12 e acompanha a animação. O id publicado não muda; id desconhecido é ignorado.
- Regras de convivência: com chapéu, antena, flor e ponta somem e a haste do fone passa pela nuca. Laço não conta como chapéu.
- `src/estudio.js`: `BONECO` (monta e enquadra), `VIVO` (relógio único das figuras animadas), `estudio()` (escolha), `avatarEu()` (retrato parado), `tokeVivo()`.
- Anima só em destaque: escolha de perfil, topo do Perfil, abertura e fim de lição. O resto usa imagem parada. O relógio para fora da tela, com a aba oculta e em movimento reduzido, e reduz sozinho em aparelho lento.
- Mudou `tres.js` ou `bonecos.js`? `RETRATOS=1 ICONS=1 TELAS=1 python3 tools/build.py` refaz imagens paradas, ícones e fotos. Sem WebGL2, o curso usa essas imagens e esconde os acessórios.
- `testes.js --so estúdio` confere cada personagem com cada peça.

## Chamada de cada cartão: `faz`, `veja` e `falta`

- `faz`: o que fazer na tela e quantas vezes ou até onde. Cita o botão pelo nome que aparece nele. O que for opcional vem depois de "Quer ir além?".
- `veja`: o que observar enquanto mexe, e com o que comparar.
- Nenhuma instrução se repete em `p` nem dentro do brinquedo.
- `falta(done, n, 'carta')` escreve no rodapé quanto falta ("Faltam 3 cartas"). Todo brinquedo chama uma vez ao abrir e a cada avanço. Aceita também uma frase pronta. No último passo chega a zero e o rodapé esvazia.
- As perguntas usam o mesmo bloco. O texto padrão de cada tipo está em `VEZ`, em `src/app.js`; `q.faz` e `q.veja` substituem.

## Trilha, baús e energias (Etapa 4)

- `src/mundo.js` desenha os seis biomas (um por unidade, na ordem de `COURSE`): `BIOMA` tem nome, história, céu, tom e dicas do Toke; `LONGE` anda 0,2 da rolagem e `MEIO` anda 0,5. Só `transform` e `opacity` mudam ao rolar, com no máximo duas folhas desenhadas por vez. Unidade nova pede um item em cada lista.
- `src/trilha.js` monta o caminho. O traço passa pelo centro medido de cada ponto e acende até a próxima missão. A trava vale só na trilha: links diretos, Fontes e Recursos continuam abrindo qualquer lição.
- `src/economia.js` é a única fonte de regras. Saldo = `DB.xp` + bônus dos baús abertos - soma das compras; nunca grave um saldo. `DB.xp` só cresce e define o nível.
- Toda peça de `ACS.L` tem exatamente uma origem: `PADRAO`, um baú de `BAUS` ou um preço em `LOJA`. Ids de baú e de peça nunca mudam nem são reaproveitados, porque estão gravados no aparelho das pessoas.
- O prêmio é gravado antes da animação. Fechar no meio não perde nada.
- `src/loja.js` cuida da abertura dos baús e da loja. O visual é gravado a cada escolha.
- Testes: `node tools/testes.js --so jornada`.

## Aplicativo instalado (Etapa 5)

- Uma cor só no alto: `#00205B` em `COR` (tools/build.py: manifesto e `theme-color`), em `--topo` (html e body) e em `--veu`, o degradê que abre toda tela cheia nessa cor. Mudou uma, mude as três. Tela cheia nova precisa de `var(--veu)` como primeira camada do fundo.
- Ícones saem de `node tools/icons.js`, a partir do Toke em 3D. No recortável, o desenho inteiro cabe no círculo central de 80%.
- O convite (`convida` em src/plataforma.js) aparece só na trilha, fora do aplicativo: pedido nativo no Chromium, guia no iPhone. "Agora não" vale por 30 dias; na segunda vez, para sempre.
- O `id` do manifesto nunca muda, ou quem já instalou passa a ter dois aplicativos.
- Nada acompanha a rolagem da trilha: o Toke fica no cartão do alto e nas outras telas.
- Testes: `node tools/testes.js --so aplicativo`.

## Anúncio social

- `src/ongs.js` guarda os dados e `src/ongs/` as fotos (quadradas, 150 px). O `id` de uma ONG nunca muda, porque fica gravado no aparelho. Sem foto, aparecem as iniciais.
- `src/social.js` é a única fonte das regras: um card por sessão, a mesma ONG só depois de 7 dias, 30 dias depois de "Agora não", e espera de 3 e 7 dias depois de duas e três recusas seguidas. Abrir um Instagram zera a contagem.
- Lugares permitidos: fim de lição ou avaliação (`finish`) e pé da trilha (`peSocial`). Nunca dentro de uma lição, por cima de algo ou exigindo resposta. O card conta como mostrado só depois de aparecer na tela.
- Tom leve: sem urgência, culpa, pedido de doação ou chave Pix. Nada é enviado; o link usa `noreferrer`.
- Testes: `node tools/testes.js --so "anúncio social"`.

## Rolagem da trilha e convite dentro do Claude

- Nada dentro de `.trilho` muda enquanto a página rola: nem classe, nem estilo, nem transição. O caminho é uma camada de uns 11 mil px, e no Safari cada mudança repinta tudo (a entrada dos cartões e os postes que acendiam seguravam a rolagem por até 0,7 s). A luz chega pronta e só cresce na volta de uma missão. Os seis cabeçalhos ficam prontos e só alternam. O teste `cursos: rolar não muda nada dentro do caminho` vigia isso.
- O cenário é movido pelo navegador (`ScrollTimeline`); sem esse recurso, por `MUNDO.anda`. Céu e paisagem viram uma imagem opaca por folha, preparada com a página parada. Não ponha ali outra camada de tela cheia, desfoque ou transparência permanente: cada uma custa uma pintura da tela por quadro.
- Dentro do Claude o convite mostra o guia do atalho (celular) ou do Claude para computador. Com `src/endereco.txt` preenchido, no celular ele leva ao endereço próprio, de onde o curso vira aplicativo.

## Unidade futura aberta com energias

- Preço único em `ECO.PRECO_UNIDADE` (150), o que duas ou três lições rendem. Uma unidade inteira rende de 155 a 480.
- Fica em `DB.compras` como `mod-m4`. Abre a primeira lição; as outras seguem em ordem. O nível não baixa.

## Cursos gratuitos

- `src/cursos.js` guarda a lista, mostrada na aba Fontes (`#cursos`). Só entra curso com aula e comprovante gratuitos na página oficial. Ao revisar, abra cada link e atualize `CURSOS_EM`.
- Ficaram fora, em dezembro de 2026: Generative AI for Everyone e Building AI (certificado pago), cinco cursos da Cognitive Class sem certificado, cursos do Google Skills (a página não diz que o selo é gratuito), e FGV, Santander, NVIDIA, Cisco, OpenAI Academy e Sebrae, que não deu para conferir. Da Enap, três cursos presos a produtos antigos (GPT-3, Bing Chat) e os programas sem inscrição aberta.

## Estado: duas abas, dois aparelhos e apagar

- `vida` muda ao apagar tudo: a aba com `vida` menor recarrega, e o progresso velho não volta. `perf`, `ideaEm` e `meio[id].em` dizem qual versão é a mais recente. Todos usam `carimbo()`, que só anda para a frente, porque o relógio do aparelho pode estar errado.
- Restaurar um código soma os progressos e mantém o nome e o visual de quem já estava no aparelho. Num aparelho vazio, o código traz tudo.
- `inteiro()` limpa o registro: campo de tipo errado, energias negativas ou absurdas. Registro ilegível vai para `toke:v1:quebrado` antes de ser substituído.
- O segundo toque em até 350 ms, no mesmo lugar, não aciona um botão que apareceu sob o dedo (`batida`, em app.js).

## Acabamento

- `src/acabamento.css` vem por último de propósito. Nas folhas, o título e o X ficam fixos no alto.
- A régua (`range()`) desenha a bola e o preenchimento, com o campo nativo transparente por cima. O cabeçalho reserva a largura do maior valor (`data-maior`), para não mudar de altura no meio do arraste.
- O build recusa nome repetido entre arquivos: tudo divide um escopo só.
- Na interface, a divisão do curso se chama unidade. "Módulo" só aparece no código e em cursos de fora.
