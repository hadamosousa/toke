# Auditoria de movimento

Medido em Chromium sem tela, 390 × 844, processador 4 vezes mais lento. Antes: versão c77f375.

| Onde | Antes | Depois | Por quê |
| --- | --- | --- | --- |
| Lição, passar cartão | Só pelo botão | Botão, setas ou dedo; um assume do outro no meio | A posição é uma só |
| Lição, abrir e fechar | Esc não fechava; o foco se perdia | Sai do nó e volta para ele; Esc, X e voltar fecham; o foco volta ao nó | A pessoa sabe de onde veio |
| Toque duplo | Pulava uma tela | Anda um cartão | O segundo toque não é um pedido novo |
| Peça pega na volta | Ficava 50 px longe do dedo | Fica com o dedo | A mola para onde está |
| Peça solta | Voltava sem impulso | Segue o impulso e volta | A mão continua no movimento |
| Baralho | Perdia o 2º comando; respondia a gesto cancelado | Conta os dois; ignora o cancelado | Resposta só com intenção |
| Janela | O fundo travava toques ao fechar | O fundo responde na hora; a folha pode ser pega de volta | Fechar não prende ninguém |
| Lista de ordenar | Impedia rolar a página | Rola; a alça arrasta | Gesto vertical é da página |
| Experimento atrasado | Creditava outro cartão | Credita o seu | Progresso certo |
| Boas-vindas, parada | 221 ms/s de processador | 9 ms/s | Nada se move sem o dedo |
| Cortina | 115 recálculos de página | 5 | Move por transformação |
| Filtro de recursos | 124 recálculos | 18 | Recorte em vez de altura |
| Movimento reduzido | Variava por tela | Só esmaecimento; a tela antiga sai na hora | Mesma informação, sem deslocamento |

## O que ficou mais caro

Abrir e passar cartões usa mais processador do que antes (204 → 278 e 199 → 276 ms/s), porque agora duas páginas se movem juntas. O quadro típico segue em 16,7 ms, com um quadro lento de 67 ms em cinco passagens (antes, 33 ms).

## Pendências

- Falta sentir em aparelhos de verdade: iPhone, Android, vibração e som.
- Duas abas abertas ainda podem sobrescrever o progresso uma da outra; a solução está na ag/plataforma.
- `tools/walk.js` às vezes acusa `m1-funciona#1` (5 em 64 na master, 6 em 64 aqui): a frase é sorteada e o teste pode desistir antes da hora.
