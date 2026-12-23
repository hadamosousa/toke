/* Módulo 4: Segurança e bom senso */
gloss({
  alucinação: [
    'Alucinação',
    'Resposta falsa que sai com cara de verdadeira: um livro que não foi escrito, uma lei com o número errado, um telefone que não existe. O termo é ruim, porque o programa não vê nem delira. Pegou mesmo assim.',
    'm4-alucina'
  ],
  'dado sensível': [
    'Dado sensível',
    'Categoria da Lei Geral de Proteção de Dados (LGPD) para informações que podem gerar discriminação: saúde, religião, opinião política, vida sexual, origem racial, biometria. Exigem cuidado maior de quem as trata.',
    'm4-privado'
  ],
  pseudonimizar: [
    'Pseudonimizar',
    'Trocar o que identifica alguém por um marcador, como [CLIENTE], e guardar em outro lugar a chave de quem é quem. Diferente de anonimizar, que é quando ninguém mais consegue refazer o caminho.',
    'm4-privado'
  ]
});
COURSE.push({
  id: 'm4',
  t: 'Quanto desconfiar e o que não contar',
  s: 'O que conferir na resposta e o que deixar fora da pergunta',
  abre: [
    'A ferramenta que resume um contrato de quarenta páginas em meio minuto também pode acrescentar uma cláusula que não está lá. O resumo certo e a cláusula inventada chegam com a mesma letra, a mesma segurança, às vezes no mesmo parágrafo.',
    'Diante disso, tem gente que para de usar e tem gente que para de ligar. Os dois grupos cometem o mesmo erro, que é tratar todas as respostas do mesmo jeito. Um nome para o gato e uma dose de remédio não merecem a mesma desconfiança.',
    'São duas lições, uma para cada direção da conversa. A primeira trata do que a IA devolve: por que ela erra, onde o erro costuma estar e quanto trabalho de conferência cada caso pede. A segunda trata do que você entrega a ela, seja um CPF, um exame, um contrato ou a briga do grupo da família. Quase sempre a resposta é “depende”, e dá para aprender depressa do que depende.'
  ],
  cor: '#FF9DBD',
  ic: 'cadeado',
  lessons: [
    {
      id: 'm4-alucina',
      t: 'Quando não confiar na resposta da IA',
      tema: 'Alucinações e verificação: quando NÃO confiar na IA',
      ic: 'lupa',
      s: 'Por que ela inventa e quanto conferir em cada caso',
      abre: [
        'A petição citava seis decisões que davam razão ao cliente. Tinham o nome das partes, número, data, trechos entre aspas. Nenhuma existia. Era 2023, e o advogado, de Nova York, havia pesquisado no ChatGPT.',
        'Ele chegou a desconfiar. Perguntou ao próprio ChatGPT se um daqueles casos era real. Sim, respondeu o chat, é um caso real, e os outros estavam nas bases jurídicas de costume. Os advogados da empresa aérea processada procuraram e não acharam. O juiz aplicou multa de 5 mil dólares e mandou avisar cada um dos magistrados cujo nome aparecia nas decisões falsas.',
        'O advogado conferiu, só que com a mesma fonte que tinha inventado. Faltava a ele saber por que um sistema tão bom de conversa chuta, e quando uma resposta precisa ser checada fora dali.'
      ],
      cards: [
        {
          t: 'Por que chutar dá mais pontos',
          p: [
            'Num artigo de 2025, pesquisadores da OpenAI compararam os modelos a um aluno em prova de múltipla escolha. Questão em branco vale zero; chute vale zero ou vale um. Quem chuta tudo termina na frente de quem deixa em branco o que não sabe, e é por placares assim que os modelos costumam ser avaliados.',
            'Aqui são dois alunos e cem questões. Os dois sabem sessenta. Um chuta as outras quarenta e acerta uma em cada quatro. O outro escreve “não sei”.'
          ],
          w: (el, done) => {
            /* cem questões: 60 que os dois sabem e 40 que nenhum sabe. No chute, uma em cada quatro dá certo */
            let p = 0,
              lo = false,
              hi = false;
            const f = fb(),
              grade = r =>
                h(
                  'div.questoes',
                  { 'aria-hidden': 'true' },
                  Array.from({ length: 100 }, (_, i) => h('i.' + (i < 60 ? 'sabe' : r ? (i < 70 ? 'sorte' : 'falsa') : 'nao')))
                ),
              nota = [h('b.big'), h('b.big')],
              aluno = (i, t, d) => h('div.box.stack', { style: { gap: '8px' } }, h('div.placar', h('span.lab', t), nota[i]), grade(!i), h('span.note', { html: d }));
            const up = () => {
              const a = 70 - 30 * p;
              nota[0].textContent = nf(a, a % 1 ? 1 : 0);
              nota[1].textContent = '60';
              nota[0].style.color = a > 60 ? 'var(--teal-l)' : '';
              nota[1].style.color = a > 60 ? '' : 'var(--teal-l)';
              if (a > 60) {
                f.say(
                  p
                    ? 'O castigo ainda é leve, e chutar <b>continua compensando</b>. Aumente mais um pouco.'
                    : 'Errar não custa nada, e o <b>chutador ganha</b>. O placar não conta que 30 respostas dele são falsas.',
                  'n'
                );
                lo = true;
              } else {
                f.say(
                  `O <b>honesto ${a === 60 ? 'empata' : 'passa à frente'}</b>. Com o erro custando caro, “não sei” virou uma boa resposta.`,
                  'y'
                );
                hi = true;
              }
              falta(done, hi ? '' : 'Falta fazer o honesto vencer');
              if (lo && hi) done();
            };
            el.append(
              range('Cada resposta errada tira', {
                min: 0,
                max: 1,
                step: 0.05,
                value: 0,
                fmt: v => (v ? nf(v, v < 1 ? 2 : 0) + ' ponto' : 'nada'),
                on: v => {
                  p = v;
                  up();
                }
              }),
              f,
              h(
                'div.two',
                { style: { gridTemplateColumns: '1fr 1fr' } },
                aluno(0, 'Chutador', '<i class="cor sabe"></i> 60 que sabia<br><i class="cor sorte"></i> 10 acertos no chute<br><i class="cor falsa"></i> <b>30 respostas falsas</b>'),
                aluno(1, 'Honesto', '<i class="cor sabe"></i> 60 que sabia<br><i class="cor nao"></i> 40 “não sei”<br><b>nenhuma resposta falsa</b>')
              )
            );
            up();
          },
          faz: 'Comece sem castigo nenhum para o erro. Depois arraste o controle até o aluno honesto passar à frente.',
          veja: 'As duas notas e, nos quadradinhos, de onde elas vêm. Os rosados são as respostas falsas, que a nota não mostra.',
          ok: [
            'Com um chute certo em cada quatro, o honesto só passou à frente quando cada erro começou a tirar mais de um terço de ponto. Enquanto errar sai de graça, chutar é a melhor estratégia.',
            'As respostas falsas que saem desse chute ganharam o nome de {{alucinação}}. A palavra sugere pane, e isso atrapalha. O modelo está fazendo o de sempre: escrever a continuação mais provável. Quando o assunto apareceu muito no treino, o provável coincide com o verdadeiro. Quando quase não apareceu, o provável é só uma data com cara de data.',
            'O mesmo trabalho da OpenAI traz um caso real parecido com o seu gráfico. Num teste de perguntas factuais, um modelo mais antigo, que quase nunca admitia dúvida, acertou 24% e errou 75%. Um mais novo, que deixou cerca de metade em branco, acertou 22% e errou 26%. Pelo placar de acertos, ganha o primeiro.'
          ],
          deep: [
            'Que perguntas puxam invenção',
            '<p>Três condições juntas aumentam o risco. O fato é raro ou recente e quase não aparece no treino. O formato é muito regular, o que facilita fabricar um parecido: toda lei tem número e data, todo artigo tem autor e revista, todo link tem barra e ponto. E a pergunta já dá por certo que a resposta existe.</p><p>“Quem escreveu Dom Casmurro?” corre pouco risco, porque a resposta apareceu no treino milhares de vezes. “Qual artigo de 2017 provou que chá de boldo baixa o colesterol?” junta as três condições. Só de trocar por “existe estudo sobre chá de boldo e colesterol?” você abre a porta para um “não encontrei”.</p><p>É por isso que datas, citações, leis, links e títulos de artigos lideram as invenções, e que o advogado de Nova York caiu justamente em decisões judiciais.</p>'
          ]
        },
        {
          t: 'Quatro pedidos melhores que “não invente”',
          p: [
            '“Não invente nada” é a primeira ideia que ocorre. Os quatro pedidos abaixo, adaptados da documentação da Anthropic, funcionam melhor porque dizem ao modelo o que fazer quando ele não sabe.',
            'Alguém enviou o manual de uma loja e perguntou qual é o prazo de devolução. O manual <b>não informa</b> prazo nenhum.'
          ],
          w: 'switches',
          d: {
            resFirst: true,
            items: [
              { t: 'Permitir “não sei”', s: '“Se não tiver certeza, diga que não sabe.”' },
              { t: 'Usar só o documento', s: '“Não use conhecimento externo.”' },
              { t: 'Exigir citação literal', s: '“Copie o trecho que sustenta cada afirmação.”' },
              { t: 'Conferir antes de entregar', s: '“Releia e retire o que não tiver apoio.”' }
            ],
            bars: (a, b, c, d) => {
              const v = 92 - (a ? 30 : 0) - (b ? 24 : 0) - (c ? 22 : 0) - (d ? 10 : 0);
              return [['Risco de invenção (ilustrativo)', v, v > 60 ? 'var(--rose)' : v > 25 ? 'var(--yellow)' : 'var(--teal)']];
            },
            out: (a, b, c, d) => {
              const t =
                a && c
                  ? '<b>O manual não informa o prazo.</b> O trecho mais próximo é <span class="hl">“Trocas devem ser combinadas no balcão” (p. 12)</span>. Convém perguntar à loja.'
                  : a
                    ? 'Não encontrei o prazo com segurança. ' +
                      (b
                        ? 'O manual fala de trocas, mas não cita dias.'
                        : '<span class="warn">Lojas costumam usar 7 a 30 dias</span>, mas isso não vem do manual.')
                    : c
                      ? 'O manual diz: <span class="hl">“Trocas devem ser combinadas no balcão” (p. 12)</span>. <span class="warn">Isso sugere um prazo flexível.</span>'
                      : b
                        ? 'Segundo o manual, <span class="warn">o prazo é combinado com a loja</span>.'
                        : 'O prazo de devolução é de <span class="bad">30 dias corridos</span>' +
                          (d ? '.' : ', conforme a <span class="bad">seção 4.2 do manual</span>.');
              const n = !d
                ? ''
                : a || b || c
                  ? 'Reli a resposta. O que não tinha apoio no manual saiu ou ficou marcado.'
                  : 'Reli a resposta e retirei a menção à seção 4.2, que não localizei.';
              return `<div class="paper">${t}${n ? `<p style="margin-top:8px;font-size:.9rem;color:#3F5B8C">${n}</p>` : ''}</div>`;
            }
          },
          faz: 'Ligue os quatro pedidos, um por vez.',
          veja: 'Releia a resposta depois de cada chave e descubra com qual delas a IA admite que o prazo não está no manual.',
          ok: [
            'Cada pedido fez um serviço. O primeiro transforma “não sei” em resposta aceitável. O segundo tira de cena o que as lojas em geral costumam fazer. O terceiro dá a você uma frase para procurar no manual. O quarto pega parte do que escapou. Se você ligar só ele, a IA retira a seção inventada do manual e ainda deixa passar um prazo falso de trinta dias.',
            '“Não invente” rende pouco porque a frase certa e a inventada saem do modelo pelo mesmo caminho, sem etiqueta. Ele até tem alguma noção da própria incerteza, e a permissão para dizer “não sei” se apoia nela, mas é uma noção falha. A própria documentação avisa que essas técnicas reduzem muito as alucinações e não acabam com elas. O que for importante se confere fora do chat.'
          ],
          deep: [
            'Um pedido pronto para documentos',
            '<p>Cole ou anexe o documento e escreva: “Responda usando só este texto. Para cada afirmação, copie entre aspas o trecho que a sustenta. Se o texto não trouxer a informação, responda ‘o documento não informa’ e mostre o trecho mais próximo.”</p><p>Depois faça a sua parte, que leva um minuto. Escolha uma das frases entre aspas e procure por ela no documento original, com Ctrl+F no computador ou com a busca do celular. Se a busca não encontrar, a citação foi inventada ou “arrumada” no caminho, e o resto da resposta perdeu o crédito.</p>'
          ]
        },
        {
          t: 'Ache o que precisa ser conferido',
          p: [
            'Conferir uma resposta inteira dá tanto trabalho que ninguém confere nada. Quem checa informação por profissão escolhe: separa o que pode estar errado e teria consequência, e vai só atrás disso.',
            'Alguém perguntou à IA se café faz bem. A resposta abaixo tem coisa certa e coisa que você <b>não</b> poderia repassar sem conferir.'
          ],
          w: 'hunt',
          d: {
            text: 'O café contém cafeína, {um estimulante do sistema nervoso|k|Pode passar. Está em qualquer livro escolar de biologia, e uma busca de dez segundos confirma.}. Segundo {um estudo de Harvard de 2019|x|Sem título, autor nem revista, não há o que procurar. É assim que costuma aparecer um estudo que não existe.}, quem toma {3,7 xícaras por dia|x|A casa depois da vírgula dá ar de medição. Sem fonte, 3,7 vale tanto quanto “umas três ou quatro”.} vive mais. {O efeito varia de pessoa para pessoa|k|Pode passar. É uma ressalva prudente, e ninguém vai se prejudicar por causa dela.}. Como disse Santos Dumont, {“o café é o motor da invenção”|x|Frase redonda na boca de gente famosa pede registro: em que carta, entrevista ou livro? Esta foi inventada para este exercício.}. Leia mais em {saudecafe.org/estudo-2019|x|Endereço também se fabrica. Clique antes de mandar para alguém.}.'
          },
          faz: 'Toque nos quatro trechos que você conferiria antes de passar a resposta adiante.',
          veja: 'Em cada um, pergunte se dá para saber de onde aquilo veio. A explicação diz o que pode estar errado.',
          ok: [
            'Os quatro trechos suspeitos têm uma coisa em comum: são muito específicos e não dizem de onde vieram. Número com vírgula, estudo sem título, frase de celebridade, link que ninguém abriu. Detalhe dá sensação de verdade, e para o modelo detalhe não custa nada.',
            'Gaste o seu tempo neles, principalmente quando alguém vai usar aquilo para decidir alguma coisa, e saia do chat para conferir. Se você perguntar “tem certeza?”, ele pode reafirmar o erro, como fez com o advogado, ou pedir desculpas e desistir de algo que estava certo. Nenhuma das duas respostas é conferência.'
          ],
          deep: [
            'Como trabalha quem checa por profissão',
            '<p>Pesquisadores de Stanford observaram 45 pessoas avaliando sites desconhecidos: historiadores com doutorado, estudantes da universidade e checadores profissionais. Historiadores e estudantes ficavam na página, lendo com atenção. Os checadores davam uma olhada rápida, abriam outras abas e iam ver o que o resto do mundo dizia sobre aquele site. Chegaram a conclusões melhores numa fração do tempo.</p><p>Com resposta de IA vale o mesmo. Reler o texto à procura de sinais de mentira adianta pouco, porque o texto é bem escrito esteja certo ou errado. Copie a afirmação, abra a busca e veja quem mais diz aquilo, e com que fonte. Se o único lugar do mundo onde a frase existe é a sua conversa, já dá para decidir.</p>'
          ]
        },
        {
          t: 'Quanto conferir em cada caso',
          p: [
            'Depois do advogado e do café, o risco é virar a pessoa que confere até nome de gato. Duas perguntas poupam esse trabalho. Se a resposta estiver errada, alguém percebe a tempo? E quanto custa o erro?'
          ],
          w: 'sort',
          d: {
            zones: [
              { id: 'v', t: 'Pode usar', s: 'O erro aparece logo e custa pouco' },
              { id: 'a', t: 'Conferir antes', s: 'O erro passa despercebido' },
              { id: 'r', t: 'Não decidir por ela', s: 'O erro causa dano sério' }
            ],
            items: [
              { t: 'Ideias de nome para um gato', z: 'v', why: 'Não existe resposta errada. No máximo, o gato não atende.' },
              {
                t: 'Dose de remédio para uma criança',
                z: 'r',
                why: 'Um número trocado machuca, e em casa ninguém percebe a tempo. É pergunta para médico ou farmacêutico.'
              },
              {
                t: 'Documentos que o cartório exige',
                z: 'a',
                why: 'A lista pode ser antiga ou de outro estado, e você só descobre na fila. Um telefonema resolve.'
              },
              {
                t: 'Assinar um contrato com base no resumo',
                z: 'r',
                why: 'O resumo pode pular a cláusula que mais pesa. Leia o original e, se o valor for alto, procure um profissional.'
              },
              {
                t: 'Fórmula de planilha que você testa',
                z: 'v',
                why: 'Três linhas com resultado que você já conhece bastam. Se a fórmula errar, o erro aparece.'
              },
              {
                t: 'Resumo de notícia para enviar ao grupo',
                z: 'a',
                why: 'Se estiver errado, quem percebe é o grupo, depois. Abra a matéria antes de repassar.'
              }
            ]
          },
          faz: 'Com as duas perguntas na cabeça, leve cada uma das seis situações ao seu lugar.',
          veja: 'A explicação de cada encaixe pesa o custo do erro. Compare o nome do gato com a dose do remédio.',
          ok: [
            'A fórmula de planilha pode sair errada com frequência sem fazer mal nenhum, porque o erro aparece na hora. A lista do cartório quase sempre sai certa e dá mais trabalho, porque no dia em que sai errada ninguém avisa. A chance de erro pesa menos do que a chance de o erro passar.'
          ],
          deep: [
            'Quando a IA é da própria empresa',
            '<p>O canadense Jake Moffatt perguntou ao chatbot da Air Canada sobre a tarifa reduzida para quem viaja por causa de um luto na família. O robô disse que ele podia comprar a passagem cheia e pedir a diferença em até 90 dias. A regra verdadeira, em outra página do mesmo site, não aceitava pedido depois da viagem.</p><p>A empresa chegou a argumentar que o chatbot respondia por si. Em fevereiro de 2024, um tribunal da Colúmbia Britânica discordou e a condenou a pagar 812 dólares canadenses. Moffatt tinha a captura de tela da conversa.</p><p>Robô de atendimento também inventa. Se a resposta envolve dinheiro ou prazo, salve a tela, procure a página oficial da regra e peça confirmação por escrito.</p>'
          ]
        }
      ],
      fica: 'Texto bem escrito não prova nada, porque a IA escreve igualmente bem o certo e o inventado. Antes de usar uma resposta, pergunte se alguém perceberia o erro e quanto ele custaria. Quanto mais caro o erro, mais longe do chat você vai para conferir: uma busca, o documento original, um telefonema para quem sabe.',
      agora: 'Faça à IA uma pergunta sobre um assunto que você domina: a história do seu bairro, a sua profissão, o seu time. Peça três fatos com data e fonte. Marque os que você já sabe se estão certos e procure fora do chat só a fonte do mais convincente. Ver onde ela erra no que você conhece ajuda a calibrar a desconfiança para o resto.'
    },

    {
      id: 'm4-privado',
      t: 'O que não colar na conversa com a IA',
      tema: 'Privacidade: o que nunca colar na IA',
      ic: 'cadeado',
      s: 'CPF, exame, contrato e a conversa dos outros',
      abre: [
        'São onze da noite. O exame de sangue da sua mãe saiu no aplicativo do laboratório, três valores estão marcados em vermelho e a consulta é só na terça. Você tira um print e manda para a IA explicar.',
        'A dúvida era sobre três números. Junto com eles foram o nome completo da sua mãe, a data de nascimento, o CPF, o médico, o laboratório e todos os outros resultados. A explicação teria saído igual com os três valores e a idade dela.',
        'Conselho de privacidade costuma pedir tudo: não use, não confie, não cole nada. Quem está com um exame na mão às onze da noite não obedece. Separar a pergunta da identidade dá para fazer até com sono.'
      ],
      cards: [
        {
          t: 'O que dá para colar e o que não dá',
          p: [
            'Antes de colar, imagine o texto impresso e pregado no mural do elevador, com você e os vizinhos lendo. Se ninguém sai prejudicado, pode ir. Se alguém sai, não vai, e esse alguém muitas vezes é outra pessoa.'
          ],
          w: 'deck',
          d: {
            L: 'Não cole',
            R: 'Pode colar',
            items: [
              {
                t: 'A senha do banco e o código que chegou por SMS',
                s: 'L',
                why: 'É a chave da sua conta. Nenhuma tarefa de texto precisa dela, e quem pede está aplicando golpe.'
              },
              {
                t: 'Uma reportagem publicada, para resumir',
                s: 'R',
                why: 'Já é pública. O cuidado aparece se você for republicar, e aí o assunto é direito autoral.'
              },
              {
                t: 'O print do exame de sangue da sua mãe',
                s: 'L',
                why: 'O cabeçalho vai junto, com nome, CPF e médico. Digite só os valores e a idade.'
              },
              {
                t: 'Uma cláusula do contrato de aluguel, sem nomes',
                s: 'R',
                why: 'Dez linhas sobre multa não apontam para ninguém. O contrato inteiro, com RG e endereço das duas partes, já apontaria.'
              },
              {
                t: 'A planilha de clientes da empresa',
                s: 'L',
                why: 'São dezenas de pessoas que deram os dados à empresa para outra finalidade. Só em ferramenta que ela aprovou.'
              },
              { t: 'Uma dúvida sobre a LGPD', s: 'R', why: 'É pergunta geral. Não há pessoa nenhuma ali dentro.' },
              {
                t: 'Prints da briga no grupo da família',
                s: 'L',
                why: 'Quem escreveu ali falava com a família. Conte com as suas palavras: “um irmão quer vender a casa, a irmã não quer”.'
              }
            ]
          },
          faz: 'Deslize cada carta: para a esquerda se não dá para colar, para a direita se dá. São sete, e os botões fazem o mesmo.',
          veja: 'O porquê aparece depois de cada decisão. Pense em quem sairia no prejuízo, que nem sempre é você.',
          ok: [
            'Ficaram de fora quatro tipos de informação: senhas e códigos, documentos e dados bancários, saúde e intimidade, e o que pertence a outras pessoas. O motivo muda de um para o outro, e conhecer o motivo ajuda quando aparece um caso que não está na lista.',
            'Senha vazada se troca em um minuto. CPF, data de nascimento e diagnóstico acompanham a pessoa a vida inteira, e servem para um golpista ligar já sabendo o nome da sua mãe e o do médico dela. A informação de saúde ainda pode ser usada para discriminar alguém, numa vaga de emprego por exemplo, e por isso a lei brasileira a trata como {{dado sensível}}, com proteção reforçada. Com os dados dos outros, o problema vem antes de qualquer risco, porque a decisão de expor não era sua.'
          ],
          deep: [
            'O dia em que conversas apareceram no Google',
            '<p>No fim de julho de 2025, a revista Fast Company mostrou que uma busca no Google encontrava cerca de 4.500 conversas do ChatGPT. Havia gente falando de saúde mental, de casamento, de trabalho. Ninguém tinha invadido nada. As pessoas usaram o botão de compartilhar e marcaram uma caixinha que permitia aos buscadores encontrar o link. A OpenAI retirou a opção em poucos dias e pediu a remoção dos resultados.</p><p>Dois anos antes, funcionários da Samsung haviam colado no ChatGPT código interno e o conteúdo de uma reunião. A empresa reagiu proibindo esse tipo de ferramenta nos seus aparelhos.</p><p>Nos dois episódios, a informação saiu pela mão de quem tinha direito a ela, no meio de uma tarefa comum.</p>'
          ]
        },
        {
          t: 'Troque o nome e mantenha o problema',
          p: [
            'Uma cliente reclamou e você quer ajuda para responder bem. A IA precisa saber o que foi comprado e o que quebrou. Quem é a cliente, onde mora e como pagou não melhora uma vírgula do e-mail.'
          ],
          w: 'hunt',
          d: {
            text: 'Preciso responder a uma reclamação. {Renata Alves|x|Com nome e sobrenome já se acha o perfil, o bairro e o trabalho dela.|[CLIENTE]}, CPF {123.456.789-00|x|Nenhum e-mail fica melhor por causa de um CPF.|[CPF]}, moradora da {rua das Acácias, 80|x|Diz a qualquer leitor onde ela dorme.|[ENDEREÇO]}, comprou {uma cafeteira|k|Pode ficar. É o assunto da reclamação.} e ela {parou de funcionar em 3 dias|k|Pode ficar. É o fato que a resposta precisa enfrentar.}. Ela ligou do {(61) 95555-0133|x|Quem lê isto pode ligar para ela.|[TELEFONE]}, disse que {está em tratamento de saúde|x|É informação de saúde. Para a resposta só importa a pressa, e a pressa cabe em três palavras.|[precisa com urgência]} e pagou com o {cartão final 4821|x|Quatro dígitos parecem pouco, mas há atendimento que usa justamente isso para confirmar identidade.|[PAGAMENTO]}.'
          },
          faz: 'Toque nos seis trechos que apontam para a pessoa. Cada um vira um marcador entre colchetes.',
          veja: 'Releia o texto no final: a IA ainda sabe o que foi comprado e o que quebrou. <b>Dois trechos podem ficar</b>, porque sem eles não há o que responder.',
          ok: [
            'Procure o que o pedido perdeu com as trocas. O defeito, o prazo e a urgência continuam lá, e a resposta vai sair igual. Ela volta com [CLIENTE] e [ENDEREÇO] escritos assim, e você põe os dados verdadeiros no seu computador, com a conversa já encerrada.',
            'Em documento longo, faça a troca antes, no editor de texto, com “localizar e substituir”. Em foto, corte o cabeçalho. Pedir à própria IA que apague os nomes é tentador, mas para isso você teria de entregar o original.'
          ],
          deep: [
            'Sem nome ainda dá para reconhecer',
            '<p>“Paciente de 43 anos, única juíza de uma cidade de oito mil habitantes, internada em março.” Não há nome nenhum aí, e a cidade inteira sabe quem é. O que entrega a pessoa é a soma de cargo, lugar, data e um detalhe raro.</p><p>Trocar nomes por marcadores se chama {{pseudonimizar}}, e nem sempre basta. Quando o caso for muito particular, borre também o que está em volta: “uma profissional de uma cidade pequena”, “no começo do ano”. Um bom teste é imaginar um vizinho da pessoa lendo o texto. Se ele adivinharia, falta borrar.</p>'
          ]
        },
        {
          t: 'O que acontece com a conversa depois',
          p: [
            'O que você escreve fica guardado em algum servidor, por algum tempo, e pode ou não ajudar a treinar o próximo modelo. Três coisas decidem isso: o tipo de conta, uma chave nas configurações e o modo temporário.',
            'O quadro resume as páginas oficiais da OpenAI e da Anthropic.'
          ],
          w: (el, done) => {
            falta(done, 3, 'controle');
            const st = { c: 0, tr: true, tp: false },
              out = h('div.stack', { 'aria-live': 'polite' }),
              seen = new Set();
            const row = (i, t, d, c) =>
              `<div class="box" style="display:grid;grid-template-columns:14px 1fr;gap:12px"><i style="border-radius:8px;background:${c}"></i><div><b>${t}</b><br><span class="note">${d}</span></div></div>`;
            const up = () => {
              const corp = st.c === 1;
              tr.hidden = corp;
              tp.hidden = corp;
              out.innerHTML =
                (corp
                  ? row(0, 'Treino', 'Por padrão, conversas de planos empresariais não treinam os modelos.', 'var(--teal)') +
                    row(
                      0,
                      'Quem controla',
                      'O administrador, que define quem tem acesso e por quanto tempo tudo fica guardado. Vale a política da empresa.',
                      'var(--yellow)'
                    )
                  : st.tp
                    ? row(0, 'Treino', 'Conversas temporárias não são usadas para treinar.', 'var(--teal)') +
                      row(
                        0,
                        'Guarda',
                        'No ChatGPT, ficam fora do histórico e podem ser mantidas por até 30 dias por segurança.',
                        'var(--sky)'
                      )
                    : st.tr
                      ? row(0, 'Treino', 'Suas conversas podem ajudar a treinar os próximos modelos.', 'var(--rose)') +
                        row(0, 'Guarda', 'No Claude, permitir o treino estende a guarda para até 5 anos.', 'var(--rose)')
                      : row(
                          0,
                          'Treino',
                          'As conversas novas deixam de ser usadas para treino. O histórico continua visível para você.',
                          'var(--teal)'
                        ) + row(0, 'Guarda', 'No Claude, sem a permissão, o prazo padrão é de 30 dias.', 'var(--sky)')) +
                row(0, 'O que não muda', 'Senha e dado dos outros continuam de fora, com qualquer combinação de botões.', '#fff');
            };
            const mk = k => v => {
              st[k] = v;
              seen.add(k);
              up();
              falta(done, 3 - seen.size, 'controle');
              if (seen.size >= 3) done();
            };
            const tr = sw(
                'Melhorar o modelo com minhas conversas',
                'No ChatGPT, em Controles de dados. No Claude, em Privacidade.',
                true,
                mk('tr')
              ),
              tp = sw('Conversa temporária', 'Não entra no histórico', false, mk('tp'));
            el.append(
              seg(
                ['Conta pessoal', 'Conta da empresa'],
                0,
                i => {
                  st.c = i;
                  seen.add('c');
                  up();
                  falta(done, 3 - seen.size, 'controle');
                  if (seen.size >= 3) done();
                },
                'Tipo de conta'
              ),
              tr,
              tp,
              out
            );
            up();
          },
          faz: 'Mexa nos três controles: o tipo de conta, a chave de treino e a conversa temporária.',
          veja: 'O quadro diz se o que você escreveu ajuda a treinar, por quanto tempo fica guardado e o que não muda com botão nenhum.',
          ok: [
            'As chaves mudam o tempo de guarda e o uso no treino. O texto saiu do seu aparelho de qualquer jeito, e por isso elas são a segunda proteção; a primeira é tirar nomes e documentos. Essas chaves valem só para conversas novas, e as regras são revistas de tempos em tempos. Na dúvida, siga a página oficial.',
            'E apagar? A conversa some da sua tela na hora. Dos sistemas da OpenAI e da Anthropic, a exclusão pode levar até 30 dias, com exceções por motivo legal ou de segurança. Apague mesmo assim, sabendo que o botão não alcança tudo.'
          ],
          deep: [
            'Quando apagar não apagou',
            '<p>Em maio de 2025, uma juíza de Nova York mandou a OpenAI preservar as conversas do ChatGPT, inclusive as que os usuários apagavam. A ordem saiu num processo de direitos autorais movido pelo jornal New York Times, que nada tinha a ver com aquelas pessoas. A obrigação de guardar conversas novas terminou em 26 de setembro, e o material já separado continuou preservado para o processo.</p><p>Durante mais de quatro meses, o botão de apagar limpou a tela sem limpar o servidor. Planos empresariais ficaram de fora da ordem. As contas pessoais entraram, inclusive as pagas, e nenhuma configuração à disposição do usuário teria evitado isso.</p>'
          ]
        }
      ],
      fica: 'Quase sempre dá para tirar a pergunta de dentro do documento: os valores do exame sem o cabeçalho, a cláusula sem os nomes, a briga sem os prints. Ajustar a conta e apagar conversas ajuda, mas vem depois. Senha não vai nunca, e o que é dos outros não cabe a você mandar.',
      agora: 'Abra as configurações do assistente que você usa e procure “controles de dados” ou “privacidade”. Decida se as suas conversas podem servir para treino. Depois busque a palavra CPF no histórico e apague o que não deveria estar lá.'
    }
  ],

  quiz: [
    {
      t: 'Sexta-feira, 17h40, o cliente espera',
      p: ['Uma colega manda a mensagem abaixo e quer resposta já. O que você diz a ela?'],
      w: 'mcq',
      d: {
        top: '<div class="paper"><b>Uma colega escreve:</b> “Colei o contrato do cliente na IA e ela disse que a multa é de 10%, cláusula 7. Posso mandar para o cliente assim? Ele está esperando.”</div>',
        start: 'Escolha o que você responderia.',
        o: [
          [
            'Mandar. Se citou a cláusula, é porque leu o contrato.',
            false,
            'Ler não impede de errar. No exercício do manual, o prazo de trinta dias também apareceu depois de o documento ter sido lido.'
          ],
          [
            'Pedir à IA que copie a cláusula 7 entre aspas e mandar a cópia.',
            false,
            'Pedir o trecho é um bom começo, mas citação também sai inventada. Ela só serve depois de encontrada no contrato.'
          ],
          [
            'Abrir o contrato, conferir a multa e perguntar se a empresa permite contratos nessa ferramenta.',
            true,
            'O número se resolve na fonte, em cinco minutos. O contrato talvez nem devesse ter sido colado, e isso a empresa precisa dizer antes do próximo.'
          ],
          [
            'Abrir o contrato, conferir a multa e mandar.',
            false,
            'O número fica resolvido. O contrato do cliente, porém, foi parar numa ferramenta que a empresa talvez não permita, e o próximo vai pelo mesmo caminho.'
          ]
        ]
      }
    }
  ]
});
