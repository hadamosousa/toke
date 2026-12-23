/* Módulo 6: O que fazer depois do curso */
gloss({
  domínio: [
    'Domínio',
    'O nome registrado de um site, com um dono. Em “fotos.exemplo.com.br/verao”, o domínio é exemplo.com.br. O que vem antes dele e o que vem depois da barra, o dono escreve como quiser.',
    'm6-gemini'
  ],
  med: [
    'MED',
    'Mecanismo Especial de Devolução, criado pelo Banco Central para tentar recuperar um Pix feito em golpe. O pedido é feito ao seu banco, e a devolução depende de ainda haver dinheiro na conta que recebeu.',
    'm6-gemini'
  ],
  sepse: [
    'Sepse',
    'Reação grave e desregulada do corpo a uma infecção, que pode comprometer os órgãos. Como evolui rápido, os hospitais procuram sinais cedo, e por isso há tanto interesse em alertas automáticos.',
    'm6-medicina'
  ],
  'ensaio clínico': [
    'Ensaio clínico randomizado',
    'Estudo em que um sorteio decide quem recebe a novidade e quem segue como antes. O sorteio serve para que os dois grupos comecem parecidos, e a diferença no fim possa ser atribuída à novidade.',
    'm6-medicina'
  ],
  aminoácido: [
    'Aminoácido',
    'Cada uma das peças que, enfileiradas, formam uma proteína. São vinte tipos principais, e uma proteína comum junta algumas centenas de peças em uma ordem própria.',
    'm6-mural'
  ]
});

COURSE.push({
  id: 'm6',
  t: 'O que fazer depois do curso',
  s: 'Uma oferta, alguns cursos, boas fontes e um projeto seu',
  abre: [
    'Esta é a última unidade, e o assunto continua andando. Modelos trocam de versão, preços sobem, aplicativos fecham. O que serve em qualquer ano é o hábito de conferir, e esta unidade é um treino dele.',
    'Você vai usá-lo diante de uma oferta “grátis por 12 meses”, de um curso que promete certificado, de uma manchete sobre médicos e máquinas e de seis histórias impressionantes.',
    'No meio disso há cinco minutos de relógio para você fazer uma coisa sua, do pedido até a conferência. Se for pular alguma lição, que não seja essa.'
  ],
  cor: '#3DF3D5',
  ic: 'estrela',
  lessons: [
    {
      id: 'm6-gemini',
      t: 'Como conferir o Gemini grátis de estudante',
      tema: 'Como ter 12 meses de Gemini Plus gratuito (dica temporária)',
      ic: 'cartao',
      s: 'Ler uma oferta grátis e não pagar sem querer',
      abre: [
        'Procure “Gemini grátis para estudante” e você acha respostas que não batem. Um site diz 12 meses, outro diz 15. Um fala em Google AI Pro, outro em Google AI Plus. Um garante que acabou, outro que vai até o fim de 2026.',
        'Todos podem ter dito a verdade no dia em que publicaram. Em maio de 2025 a campanha no Brasil dava 15 meses do plano Pro. Em agosto, 12 meses do mesmo plano. Em dezembro de 2026, quando conferimos, eram 12 meses do Plus, com resgate até o dia 31. A oferta mudou, e as páginas velhas continuaram no ar.',
        'Esta lição usa a campanha de dezembro de 2026 como exemplo. Se você estuda e o prazo ainda não passou, aproveite. Se passou, ou se você não estuda, a próxima oferta se confere do mesmo jeito: quem pode, o que pedem em troca, quando começa a cobrança e de quem é o site.'
      ],
      cards: [
        {
          t: 'Veja se a oferta serve para você',
          p: [
            'A campanha de dezembro de 2026 dava 12 meses do <b>Google AI Plus</b>, um dos planos pagos, a universitários fora dos Estados Unidos, Brasil incluído. A matrícula era conferida por uma empresa contratada, a SheerID. A conta tinha de ser a sua, pessoal, porque a da faculdade não ativava.',
            'O último item da lista é o que mais surpreende em uma coisa gratuita, e convém procurar por ele em qualquer oferta.',
            '<span class="fact">Regras de dezembro de 2026, com resgate anunciado até 31/12/2026. Campanhas mudam, e quem decide é a página oficial.</span>'
          ],
          w: (el, done) => {
            falta(done, 'Falta conferir');
            const Q = [
                ['Tenho 18 anos ou mais', 'Exigência da campanha.'],
                ['Tenho matrícula em curso superior', 'A oferta é para universitários. A verificação decide se o seu curso conta.'],
                ['Consigo comprovar a matrícula', 'A SheerID confere os dados que você informar.'],
                ['Vou usar a minha conta Google pessoal', 'A conta institucional da faculdade não ativa a oferta.'],
                ['Tenho um cartão ou outra forma de pagamento', 'Pedem no cadastro, porque a cobrança começa sozinha depois.']
              ],
              on = Q.map(() => false),
              b = bars([['Requisitos', 0]]),
              f = fb('Nada do que você marcar sai deste aparelho.');
            const seen = new Set();
            const say = all => {
              const n = on.filter(Boolean).length;
              b.set([['Requisitos', n * 20, n === 5 ? 'var(--teal)' : 'var(--yellow)', n + '/5']]);
              f.say(
                n === 5
                  ? 'Você cumpre os cinco. Veja se a campanha continua de pé digitando à mão o endereço oficial: <b>gemini.google/br/students</b>'
                  : !all && seen.size < 5
                    ? 'Continue. Falta ver os outros itens.'
                    : !on[1]
                      ? 'Sem matrícula em curso superior, esta oferta não é para você. A versão gratuita do Gemini dá conta de quase tudo o que este curso pratica.'
                      : 'Resolva o que ficou desmarcado antes de começar o cadastro.',
                n === 5 ? 'y' : ''
              );
              falta(done, all || n === 5 ? '' : 'Falta conferir');
              if (all || n === 5) done();
            };
            Q.forEach((q, i) =>
              el.append(
                sw(q[0], q[1], false, v => {
                  on[i] = v;
                  seen.add(i);
                  say(false);
                })
              )
            );
            el.append(h('div.row', h('button.btn.sm', { onclick: () => say(true) }, 'Conferir')));
            el.append(b, f);
          },
          faz: 'Ligue cada requisito que você cumpre hoje e depois toque em “Conferir”.',
          veja: 'O resultado diz se a oferta serve para você ou o que falta resolver antes do cadastro.',
          ok: [
            'Pedir cartão para dar uma coisa de graça parece golpe, e neste caso tinha explicação. O que se ativava era uma assinatura com o primeiro ano pago pelo Google. No décimo terceiro mês ela passa a custar R$ 24,99, no valor anunciado quando conferimos, e segue assim até alguém cancelar.',
            'A letra miúda também conta. A ajuda do Google dizia que cada estudante resgata uma vez só e que quem está no plano familiar de outra pessoa não consegue. Com a matrícula de outra pessoa, nem tente: em uma campanha anterior, segundo o Tecnoblog, o Google avisou que poderia cancelar o benefício de quem pegou sem ter direito. Para quem não estuda, a página de planos do Google One lista períodos de teste, e algumas operadoras incluem o plano no pacote.'
          ]
        },
        {
          t: 'Marque hoje o dia de cancelar',
          p: [
            'Um ano é tempo de sobra para esquecer. Quem ativa no intervalo da aula não vai se lembrar da data doze meses depois, e a primeira cobrança chega pequena, no meio da fatura.'
          ],
          w: (el, done) => {
            const D = new Date();
            D.setHours(12, 0, 0, 0);
            let a = 0,
              w = 14,
              ta = 0,
              tb = 0;
            const f = d => d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }),
              o = h('div.stack', { style: { gap: '8px' }, 'aria-live': 'polite' });
            let ics = null;
            const conta = () => falta(done, !ta + !tb, 'data para ajustar', 'datas para ajustar');
            conta();
            const up = () => {
              const s = new Date(D);
              s.setDate(s.getDate() + a);
              const e = new Date(s);
              e.setFullYear(e.getFullYear() + 1);
              const r = new Date(e);
              r.setDate(r.getDate() - w);
              o.innerHTML = [
                ['Ativação', s, 'var(--teal)'],
                ['Dia de decidir', r, 'var(--yellow)'],
                ['Primeira cobrança, se você não fizer nada', e, 'var(--rose)']
              ]
                .map(
                  ([t, d, c]) =>
                    `<div class="box" style="display:grid;grid-template-columns:12px 1fr;gap:12px;padding:12px 14px"><i style="border-radius:8px;background:${c}"></i><div><span class="note">${t}</span><br><b>${f(d)}</b></div></div>`
                )
                .join('');
              ics = r;
            };
            el.append(
              range('Ativar daqui a', {
                min: 0,
                max: 60,
                value: 0,
                fmt: v => (v ? v + (v === 1 ? ' dia' : ' dias') : 'hoje'),
                on: (v, u) => {
                  a = v;
                  up();
                  u && ta++;
                  conta();
                  if (u && tb) done();
                }
              }),
              range('Ser avisado antes', {
                min: 3,
                max: 45,
                value: 14,
                fmt: v => v + ' dias',
                on: (v, u) => {
                  w = v;
                  up();
                  u && tb++;
                  conta();
                  if (u && ta) done();
                }
              }),
              o,
              h(
                'div.row',
                h(
                  'button.btn.sm',
                  {
                    onclick: async () => {
                      const ok = await copyText(
                        `${f(ics)}: decidir se fico com o plano de IA ou cancelo. Quantas vezes usei no último mês? Para cancelar: one.google.com > Configurações > Cancelar plano.`
                      );
                      toast(ok ? 'Lembrete copiado. Cole na sua agenda.' : 'Não consegui copiar. Anote a data do lembrete.');
                      done();
                    }
                  },
                  h('span', { html: I.copy, style: { width: '20px' } }),
                  'Copiar lembrete'
                )
              )
            );
            up();
          },
          faz: 'Arraste os dois controles: em quantos dias você ativaria e com quanta folga quer ser avisado. Depois copie o lembrete.',
          veja: 'Três datas se ajustam na hora. A do meio, o dia de decidir, é a que precisa ir para a sua agenda.',
          ok: [
            'Crie o lembrete no mesmo minuto da ativação, porque ninguém volta depois para criar. Ponha nele o endereço de onde se cancela, para não ter de procurar daqui a um ano, e uma pergunta com resposta em número: quantas vezes usei no último mês?',
            'Muitos serviços deixam cancelar a renovação no primeiro dia e continuar usando até o fim do período. Outros cortam na hora. Leia a tela de cancelamento antes de confirmar. Se ela não disser até que dia você fica com o plano, deixe a assinatura quieta e confie no lembrete.'
          ]
        },
        {
          t: 'Ache os cinco sinais de golpe',
          p: [
            'Oferta de verdade atrai imitação, e a boa imitação copia a parte verdadeira: o nome do plano, a quantidade de meses, até o tom animado. Esta mensagem é inventada. Tem cinco sinais de golpe e um trecho que está certo.'
          ],
          w: 'hunt',
          d: {
            text: '<b>GEMINI PLUS GRÁTIS</b><br>Parabéns! {Você foi selecionado|x|A oferta de verdade vale para quem cumpre as regras. Ninguém é sorteado.} para {12 meses de plano gratuito|k|Esta parte existe. O fato verdadeiro está aí para o resto pegar carona.}. {Restam 9 minutos!|x|A campanha tem prazo de meses. Nove minutos servem para você não parar e conferir.} Acesse {gemini-gratis.oferta-br.net|x|Leia do fim para o começo. O dono do site é quem registrou oferta-br.net, e antes disso ele escreve o que quiser, inclusive gemini.}, informe {sua senha do Google|x|Senha do Google se digita na tela de entrada do Google, e em mais nenhum lugar.} e {pague R$ 4,90 por Pix para liberar|x|O valor é baixo para você não pensar muito. O que é grátis não tem taxa de liberação.}.'
          },
          faz: 'Toque nos cinco trechos que parecem estranhos.',
          veja: 'A cada sinal, pense no que ele impede você de fazer: parar, conferir ou perguntar a alguém.',
          ok: [
            'O golpista copia o texto, as cores e o logotipo. O que ele não consegue copiar é o {{domínio}}, e domínio se lê do fim para o começo. Em gemini.google/br/students, o que vem logo antes da primeira barra é .google, uma terminação reservada à própria empresa. Em gemini-gratis.oferta-br.net, quem manda é o dono de oferta-br.net.',
            'Melhor ainda é nem precisar ler. Recebeu a promoção por mensagem, feche, abra o navegador e digite o endereço oficial. Se a oferta não estiver lá, ela não existe. E, se o Pix já foi, fale com o seu banco no mesmo dia e peça a devolução pelo {{Mecanismo Especial de Devolução|med}}, o sistema do Pix para casos de golpe, que os bancos chamam de MED. O prazo é de 80 dias, mas o dinheiro costuma sair da conta do golpista bem antes.'
          ]
        }
      ],
      fica: 'Oferta grátis de verdade também tem prazo para resgatar e cobrança automática no fim. Digite o endereço oficial, leia as regras daquele dia e, no minuto em que ativar, marque na agenda o dia de decidir se fica. O que um site contou no semestre passado pode ter sido verdade e já não ser.',
      agora:
        'Se você estuda, digite gemini.google/br/students no navegador, sem clicar em link nenhum, e procure até quando se pode resgatar, por quantos meses vale e quanto custa depois. Se algo não bater com o que leu aqui, a página está certa e esta lição envelheceu. Se não estuda, faça o mesmo com uma assinatura que já paga: quanto custa, quando renova e onde se cancela.'
    },

    {
      id: 'm6-cursos',
      t: 'Cursos gratuitos e o que o certificado prova',
      tema: 'Cursos gratuitos sobre IA com certificados',
      ic: 'diploma',
      s: 'Escolher um, terminar e ter o que mostrar',
      abre: [
        'De cada cem pessoas inscritas nos cursos abertos do MIT e de Harvard na plataforma edX em 2017 e 2018, três terminaram. O número exato é 3,13%, e saiu na revista Science em 2019. Entre quem tinha pagado pelo certificado, foram 46 em cada cem.',
        'Dá para ler isso como preguiça coletiva. Há outra leitura. Inscrever-se é um clique, e muita gente entra para ver uma aula, vê e vai embora satisfeita. O caso triste é o da pessoa que queria aprender, juntou sete matrículas e não usou nada de nenhuma.',
        'Existe curso bom e gratuito de IA para quase todo objetivo, inclusive em português. A rota daqui tem um ou dois, do tamanho da sua semana, e termina com alguma coisa para mostrar além do certificado.'
      ],
      cards: [
        {
          t: 'Escolha um curso que caiba na semana',
          p: [
            'Diga primeiro o que você quer e depois quanto tempo tem. Seja honesto na segunda parte: uma hora que acontece toda semana rende mais que cinco prometidas. O quadro sugere um curso para quem tem pouco tempo e dois, em sequência, para quem tem mais, com o idioma de cada um.',
            'A última linha do quadro é a meta de saída. Ela diz o que você deveria conseguir fazer quando terminar, e serve para escolher melhor que o nome do curso.'
          ],
          w: 'mix',
          d: {
            need: 3,
            axes: [
              { t: 'Quero', o: ['Entender o básico', 'Usar no trabalho e estudo', 'Criar com código'] },
              { t: 'Tenho por semana', o: ['1 hora', '3 horas ou mais'] }
            ],
            out: (a, b) => {
              const R = [
                [
                  [
                    'FluêncIA em Inteligência Artificial',
                    'Fundação Bradesco e Microsoft | em português',
                    'Cerca de 4 horas, no site da Escola Virtual. O que é IA generativa e onde ela entra no dia a dia.'
                  ],
                  [
                    'Generative AI for Everyone',
                    'DeepLearning.AI | em inglês',
                    'Andrew Ng explica sem código, com exemplos de trabalho. Um módulo por semana.'
                  ]
                ],
                [
                  [
                    'Guias da OpenAI Academy',
                    'OpenAI | textos em português, vídeos em inglês',
                    'Uso do ChatGPT no dia a dia, em leituras curtas. Escolha só as que falam da sua tarefa.'
                  ],
                  [
                    'AI Fluency',
                    'Claude Academy, da Anthropic | em inglês',
                    'O que delegar, como descrever o que você quer, como avaliar a resposta e quem responde por ela.'
                  ]
                ],
                [
                  [
                    'Tutorial interativo de prompts',
                    'Anthropic, no GitHub | em inglês',
                    'Nove capítulos com exercícios e correção. Você escreve o pedido e vê se passou.'
                  ],
                  [
                    'Cursos de Claude Code',
                    'Claude Academy, da Anthropic | em inglês',
                    'Para continuar depois do tutorial, já com um projeto seu na pasta.'
                  ]
                ]
              ][a];
              const l = b ? R : [R[0]];
              return `<div class="stack" style="gap:10px">${l.map((x, i) => `<div class="box" style="border-left:6px solid ${i ? 'var(--yellow)' : 'var(--teal)'}"><span class="note">${b ? (i ? 'Depois' : 'Primeiro') : 'Comece por este'} | ${x[1]}</span><br><b>${x[0]}</b><p style="margin-top:4px">${x[2]}</p></div>`).join('')}<p class="note">Meta de saída: ${['explicar a um amigo por que a IA inventa coisas com tanta segurança.', 'ter três pedidos seus, testados, em uso toda semana.', 'um projeto pequeno no ar, que outra pessoa consiga abrir.'][a]}</p></div>`;
            }
          },
          faz: 'Combine o que você quer com o tempo que tem de verdade. Teste três combinações.',
          veja: 'O curso sugerido e a última linha, a meta de saída. Fique com a que você gostaria de poder contar a alguém.',
          ok: [
            'A rota para em dois cursos de propósito. Com cinco matrículas abertas, a semana vai embora escolhendo qual abrir. Faça um e procure o segundo quando o primeiro tiver virado alguma coisa, como um pedido que você passou a usar ou uma página que alguém visitou.',
            'E nada impede de começar antes do curso. Com o que viu nas unidades 1 a 4 você já consegue tentar a tarefa hoje. Vai travar em algum ponto, e esse ponto é um ótimo motivo para abrir a aula. Com uma dúvida sua na cabeça, você assiste procurando a resposta.'
          ]
        },
        {
          t: 'O que sai de graça em cada curso',
          p: [
            '“Gratuito” pode valer para a aula, para o exercício corrigido ou para o certificado. Muita página anuncia a primeira parte em letra grande e conta o preço da terceira quando você já terminou.',
            'As cartas trazem seis exemplos. A lista completa, com o link oficial de cada curso que dá certificado ou selo sem cobrar, está na aba Fontes, em <a href="#cursos">Cursos gratuitos</a>.',
            '<span class="fact">Preços, idiomas e certificados conferidos em dezembro de 2026. Podem mudar.</span>'
          ],
          w: 'flip',
          d: {
            need: 4,
            items: [
              {
                t: 'FluêncIA em Inteligência Artificial',
                i: 'bandeira',
                m: 'Fundação Bradesco e Microsoft | em português',
                b: '<p>Gratuito do começo ao fim, inclusive o certificado digital, que depende da nota na avaliação final. O cadastro é no site da Escola Virtual, ev.org.br. São cerca de 4 horas.</p>'
              },
              {
                t: 'Introduction to Generative AI',
                i: 'globo',
                m: 'Google Cloud | inglês, com legendas em português',
                b: '<p>Aula de uns 45 minutos, gratuita até o fim, com um selo digital quando você conclui. Pede uma conta Google.</p>'
              },
              {
                t: 'Generative AI for Everyone',
                i: 'livro',
                m: 'DeepLearning.AI | em inglês',
                b: '<p>Assistir é gratuito. O certificado costuma ser pago. A mesma escola tem no Coursera um curso falado em português, IA para Todos, mais geral.</p>'
              },
              {
                t: 'AI Fluency e outros',
                i: 'diploma',
                m: 'Claude Academy, da Anthropic | em inglês',
                b: '<p>Dá para ver os cursos sem criar conta. Com uma conta grátis, você guarda o progresso e recebe um selo ao passar nos testes. As provas de certificação são outra coisa, e pagas.</p>'
              },
              {
                t: 'OpenAI Academy',
                i: 'estrela',
                m: 'OpenAI | textos em português, vídeos em inglês',
                b: '<p>Guias, vídeos e encontros abertos. Nem tudo dá certificado, então veja na página de cada item.</p>'
              },
              {
                t: 'Tutorial interativo de prompts',
                i: 'terminal',
                m: 'Anthropic, no GitHub | em inglês',
                b: '<p>Não dá certificado nenhum. Em troca, você escreve, erra e corrige do primeiro ao nono capítulo.</p>'
              }
            ]
          },
          faz: 'Abra quatro cartas e procure, em cada uma, onde acaba a parte grátis.',
          veja: 'Em algumas, tudo sai de graça. Em outras, a aula é livre e o certificado é pago.',
          ok: [
            'Em páginas em inglês, duas palavras mostram onde acaba a parte grátis. “Audit” é assistir sem pagar, quase sempre sem exercício corrigido e sem certificado. “Certificate” é o papel, e o preço costuma estar ao lado. Procure as duas antes de criar a conta.',
            'E aqueles 46%? Quem pagou terminou umas quinze vezes mais, e seria fácil concluir que pagar faz a pessoa terminar. Só que quem paga já entrou decidido. O dado não separa uma coisa da outra. Pague se a sua empresa exige ou reembolsa. Como empurrão, marcar a aula na agenda sai mais barato.'
          ]
        },
        {
          t: 'O que pôr no currículo',
          p: [
            'Fique no lugar de quem vai ler quarenta currículos hoje à tarde. “Curso de IA, 1 hora” aparece em uma porção deles. O que essa pessoa consegue abrir, testar ou perguntar na entrevista?'
          ],
          w: 'sort',
          d: {
            zones: [
              { id: 'a', t: 'Mostra que você assistiu', s: 'Alguém registrou a sua presença' },
              { id: 'b', t: 'Mostra que você fez', s: 'Dá para abrir e conferir' }
            ],
            items: [
              {
                t: 'Certificado de um curso de 1 hora',
                z: 'a',
                why: 'Diz que a aula tocou até o fim. É um sinal de interesse, e só.',
                no: 'Parece prova de habilidade, mas ninguém avaliou o que você faz com o que ouviu.'
              },
              {
                t: 'O antes e o depois de um relatório que você refez',
                z: 'b',
                why: 'Mostra qual era o problema, o que mudou e o que você decidiu no caminho.',
                no: 'Não tem carimbo, e mesmo assim qualquer um compara as duas versões.'
              },
              {
                t: 'Selo digital de curso introdutório',
                z: 'a',
                why: 'Indica que você conhece as palavras. O trabalho fica por mostrar.',
                no: 'O selo é bonito e verificável. O que ele verifica é a presença.'
              },
              {
                t: 'Link de um projeto pequeno, no ar',
                z: 'b',
                why: 'A pessoa clica e vê se funciona.',
                no: 'Pequeno ou não, dá para abrir e testar.'
              },
              {
                t: 'Um texto sobre um erro da IA que você pegou',
                z: 'b',
                why: 'Mostra que você confere antes de usar, coisa que nenhum curso de uma hora atesta.',
                no: 'Um texto parece pouco, mas nele aparece como você confere.'
              }
            ]
          },
          faz: 'Separe as cinco provas: as que mostram que você assistiu e as que mostram que você fez.',
          veja: 'A explicação diz o que cada uma permite a quem contrata abrir, testar ou perguntar.',
          ok: [
            'Se tiver os dois, ponha os dois, com o que você fez em primeiro lugar. Escreva com verbo, tarefa e um número que aguente pergunta: “Reduzi de 2 horas para 30 minutos a preparação do relatório mensal com IA, e reviso os valores à mão”. O fim da frase é o que faz alguém confiar no começo.',
            'O número precisa ser seu e medido. O dado do antes costuma faltar, porque a pessoa só pensa em cronometrar depois que mudou o jeito de trabalhar. Cronometre esta semana, enquanto o jeito antigo ainda existe. Daqui a um mês não dá mais para voltar e medir.'
          ]
        }
      ],
      fica: 'Você não precisa de certificado para começar a usar IA. Escolha um curso só, do tamanho da sua semana, e termine com alguma coisa que outra pessoa possa abrir. Um relatório refeito, com o tempo de antes e o de depois, dá mais assunto em uma entrevista que uma lista de selos.',
      agora:
        'Escolha um curso da rota e marque 45 minutos na agenda desta semana, com o link dentro do compromisso. Antes de dar play, complete a frase: “No fim da semana vai existir ___, que hoje não existe”. Pode ser um pedido pronto para o relatório de sexta. Assista procurando só o que serve para isso.'
    },

    {
      id: 'm6-medicina',
      t: 'Quem seguir para entender IA e medicina',
      tema: 'Melhores perfis sobre IA e medicina',
      ic: 'coracao',
      s: 'Fontes confiáveis e quatro perguntas para uma manchete',
      abre: [
        'Um estudo da Nature Medicine de fevereiro de 2026 deu dez casos médicos fictícios a modelos de linguagem. Sozinhos, eles reconheceram o problema em 94,9% das vezes. Depois 1.298 moradores do Reino Unido receberam os mesmos casos, parte deles com um desses modelos à disposição. Quem usou a IA acertou menos de 34,5%, e não se saiu melhor que quem pesquisou do jeito de sempre.',
        'Dá para fazer uma manchete com cada número. “IA acerta 95% dos diagnósticos.” “IA não ajuda paciente a descobrir o que tem.” As duas saem do mesmo estudo, e quem leu só uma ficou com uma opinião firme e metade da história.',
        'Escapa disso quem tem boas fontes e sabe o que perguntar a uma notícia dessas. É treino de leitura. Nada nesta lição serve para decidir tratamento.'
      ],
      cards: [
        {
          t: 'Monte a sua lista de quem seguir',
          p: [
            'Uma revista científica mostra o que foi medido. Um médico que atende diz se aquilo caberia em uma consulta de vinte minutos. Um bom repórter volta um ano depois para ver no que deu a promessa. A sua lista precisa dos três.',
            'Um dos oito perfis abaixo não deveria estar aí, e as barras acusam. Cada um traz o idioma em que publica. O peso de cada perfil é estimativa nossa, para efeito do exercício.'
          ],
          w: (el, done) => {
            const P = [
              ['NEJM AI', 'Revista sobre IA clínica, do grupo do New England Journal of Medicine (NEJM). Em inglês', [40, 14, 4]],
              ['Nature Medicine', 'Revista científica que publicou o estudo dos 94,9%. Em inglês', [40, 8, 8]],
              ['Conselho Federal de Medicina', 'As regras para o médico que usa IA no Brasil. Em português', [6, 34, 16]],
              ['Eric Topol', 'Cardiologista, autor de Deep Medicine e do boletim Ground Truths. Em inglês', [8, 34, 18]],
              ['Isaac Kohane', 'Editor-chefe fundador da NEJM AI. Em inglês', [14, 32, 14]],
              ['Pesquisa FAPESP', 'Revista de reportagens sobre a ciência feita no país. Em português', [20, 8, 36]],
              ['MIT Technology Review', 'Reportagens que contam também o que deu errado. Em inglês', [2, 10, 40]],
              ['“Médico IA Milagrosa”', 'Diagnóstico em 1 clique. Curso com vagas limitadas', [-20, -20, -20]]
            ];
            const on = new Set(),
              b = bars([
                ['Pesquisa', 0],
                ['Visão clínica', 0],
                ['Contexto', 0]
              ]),
              f = fb('Comece por um de cada tipo.');
            const g = h(
              'div.stack',
              { style: { gap: '8px' } },
              P.map((p, i) => {
                const e = h(
                  'button.sw',
                  { role: 'switch', 'aria-checked': 'false' },
                  h('i'),
                  h('span', h('b', p[0]), h('small', p[1]))
                );
                e.onclick = () => {
                  on.has(i) ? on.delete(i) : on.add(i);
                  e.setAttribute('aria-checked', on.has(i));
                  S.tick();
                  const s = [0, 1, 2].map(k =>
                    clamp(
                      [...on].reduce((q, j) => q + P[j][2][k], 0),
                      0,
                      100
                    )
                  );
                  b.set(
                    ['Pesquisa', 'Visão clínica', 'Contexto'].map((t, k) => [
                      t,
                      s[k],
                      s[k] > 49 ? 'var(--teal)' : s[k] > 25 ? 'var(--yellow)' : 'var(--rose)'
                    ])
                  );
                  const ok = s.every(x => x > 49);
                  f.say(
                    on.has(7)
                      ? 'As três barras caíram. Este perfil promete sem mostrar estudo e tem um curso para vender.'
                      : ok
                        ? 'Agora há quem meça, quem atenda e quem cobre o resultado.'
                        : on.size < 4
                          ? 'Continue. Ainda falta gente de outro tipo.'
                          : 'Quase. Procure um perfil que puxe a barra mais baixa.',
                    on.has(7) ? 'n' : ok ? 'y' : ''
                  );
                  falta(
                    done,
                    on.has(7) ? 'Falta tirar um perfil' : s.filter(x => x < 50).length,
                    'barra abaixo da metade',
                    'barras abaixo da metade'
                  );
                  if (ok && !on.has(7)) done();
                };
                return e;
              })
            );
            el.append(b, f, g);
            falta(done, 3, '', 'barras abaixo da metade');
          },
          faz: 'Ligue perfis até as três barras passarem da metade.',
          veja: 'Cada perfil puxa uma barra diferente. Se as três caírem de uma vez, você achou o que não deveria estar na lista.',
          ok: [
            'Estudo científico é leitura pesada, e por isso as pessoas da lista importam tanto quanto as revistas. Procure quem explique por que aquele estudo merece atenção e volte ao assunto quando um colega acha um erro nele. Se o inglês atrapalha, comece pelas duas fontes em português e deixe o tradutor do navegador cuidar das outras.',
            'Fora daqui não há barra para acusar o perfil falso. Procure duas coisas nele: o link do estudo original e alguma publicação que contrarie o que ele vende. Número de seguidores não ajuda, nem jaleco na foto. Para ouvir em vez de ler, há o podcast NEJM AI Grand Rounds, em inglês.'
          ],
          deep: [
            'Um estudo lido com a IA',
            '<p>O resumo de um artigo científico, o <i>abstract</i>, costuma ser público mesmo quando o texto completo é pago. Copie e cole no chat com este pedido: “Explique para quem não é da área. Quem participou? Com o que a IA foi comparada? O que foi medido? O que os autores dizem que o estudo não mostra? Para cada resposta, copie a frase do original que a sustenta”.</p><p>O final do pedido é o mesmo da unidade 4: copiar o trecho que sustenta cada resposta. Com a frase ao lado, a conferência leva segundos, e o que vier sem frase é palpite.</p><p>A pergunta sobre o que o estudo não mostra costuma render mais que as outras. É ali que os autores admitem, em tom discreto, o que a manchete deixou de fora.</p>'
          ]
        },
        {
          t: 'Do vídeo bonito ao teste com pacientes',
          p: [
            'Um sistema pode gabaritar prova de medicina e falhar no corredor do hospital, porque cada tipo de estudo responde a uma pergunta. O vídeo da empresa mostra que dá para fazer um vídeo. O estudo com sorteio mostra se alguém passou melhor por causa daquilo.',
            'Quando a decisão envolve gente de verdade, eles não pesam igual.'
          ],
          w: 'order',
          d: {
            items: [
              'Vídeo de demonstração da empresa',
              'Nota em questões de prova médica',
              'Estudo com registros antigos de um hospital',
              'Teste em vários hospitais diferentes',
              'Ensaio com pacientes sorteados em dois grupos',
              'Revisão que reúne vários ensaios'
            ],
            mix: [2, 4, 0, 5, 1, 3],
            why: 'A pergunta fica mais difícil a cada degrau. Funciona no palco? No papel? Em outro hospital? Alguém passou melhor por causa disso?',
            tip: 'A prova ainda não tem paciente nenhum. E o que funcionou em um hospital pode ser particularidade dele.'
          },
          faz: 'Monte a escada, do estudo que pesa menos ao que pesa mais, e toque em “Conferir ordem”.',
          veja: 'Quanto mais alto o degrau, mais perto o estudo chega de dizer se algum paciente ficou melhor.',
          ok: [
            'Muita coisa cai do terceiro degrau para o quarto. A Epic, que faz prontuários eletrônicos, vendia um alerta de {{sepse}} adotado por centenas de hospitais americanos. Em 2021, a Universidade de Michigan testou o alerta nos registros de 27.697 pacientes. Ele deixou passar cerca de dois terços dos casos e apitou em 18% das internações. A Epic contestou o estudo.',
            'O quinto degrau também existe. Na Suécia, um {{ensaio clínico}} sorteou 105.915 mulheres entre a leitura comum da mamografia e a leitura com apoio de IA. O grupo da IA teve 29% mais cânceres encontrados sem mais alarmes falsos, e a carga de leitura dos médicos caiu 44%. Mesmo assim foi um país, um tipo de aparelho e um programa. Falta alguém repetir em outro lugar.'
          ],
          deep: [
            'O atalho do raio X',
            '<p>Em 2018, pesquisadores treinaram um modelo para achar pneumonia em radiografias, com 158.323 imagens de três instituições americanas. Em três de cinco comparações, ele foi pior com imagens de fora do que com as do lugar onde tinha aprendido.</p><p>Procurando o motivo, descobriram que dava para dizer de qual hospital vinha uma radiografia com acerto acima de 99%. Cada lugar tem o seu aparelho, a sua posição de paciente, as suas marcas no filme. E cada lugar tem uma proporção diferente de doentes. Reconhecer o hospital já era meio caminho para o palpite.</p><p>Ninguém programou o atalho. Ele estava nos exemplos, como a cor estava nas frutas que você mostrou à máquina na unidade 1. É por isso que o quarto degrau pesa tanto mais que o terceiro.</p>'
          ]
        },
        {
          t: 'Quatro perguntas para uma manchete',
          p: [
            '“IA supera médicos no diagnóstico de câncer.” A frase pode estar correta e ainda assim não informar quase nada. Faltam os médicos, os pacientes e o que ela chama de superar.'
          ],
          w: 'flip',
          d: {
            items: [
              {
                t: 'Superou quais médicos?',
                i: 'lupa',
                b: '<p>Radiologistas experientes ou residentes no fim do plantão? Com o histórico do paciente ou só com a imagem na mão? A disputa é justa quando os dois lados recebem a mesma informação.</p>'
              },
              {
                t: 'Em quais pacientes?',
                i: 'coracao',
                b: '<p>Um modelo treinado em um hospital, com um aparelho e uma população, pode falhar em outro. Veja onde foi o teste e se havia nele gente de idade e origem parecidas com as suas.</p>'
              },
              {
                t: 'Errou para qual lado?',
                i: 'balanca',
                b: '<p>Deixar passar um câncer e assustar uma pessoa saudável são erros de custo diferente. Procure a sensibilidade, quantos doentes ele achou, e a especificidade, quantos saudáveis ele deixou em paz. “Acurácia” mistura os dois.</p>'
              },
              {
                t: 'Alguém passou melhor?',
                i: 'pico',
                b: '<p>Achar mais doença pode virar vida mais longa ou só mais exame. Quase nunca a notícia avisa que isso ainda não foi medido.</p>'
              }
            ]
          },
          faz: 'Abra as quatro cartas. Depois de cada uma, tente reescrever a manchete respondendo à pergunta.',
          veja: 'A manchete vai ficar mais comprida e muito menos animada. É sinal de que chegou mais perto do que o estudo mostrou.',
          ok: [
            'A terceira carta esconde uma conta que o anúncio não faz. Imagine uma doença que atinge 1 em cada 100 pessoas e um teste que acerta 95% dos doentes e 95% dos saudáveis. Em 10.000 pessoas há 100 doentes, e o teste acha 95. Há 9.900 saudáveis, e ele erra com 5% deles, o que dá 495 alarmes falsos.',
            'No total, 590 pessoas recebem um positivo, e 95 estão doentes. Quem está com a má notícia na mão tem 16% de chance de ter a doença, com um teste que “acerta 95%”. Quanto mais rara a doença, maior o efeito. Por isso um positivo desses pede um segundo exame.',
            'E pede consulta. A IA ajuda a se preparar para ela: “Tenho consulta na quinta por causa de uma dor no joelho. Que perguntas eu poderia levar?”. Sintoma que preocupa pede atendimento, sem escala no chat.'
          ],
          deep: [
            'Do estudo ao consultório',
            '<p>“Mas saiu em revista médica.” Isso indica que outros pesquisadores leram o trabalho e acharam o método aceitável. O resultado vale para o grupo estudado, nas condições do estudo. Você tem outra idade, outros exames e outro histórico, e a consulta existe para tratar dessa diferença.</p><p>No Brasil, o Conselho Federal de Medicina escreveu uma regra para essa consulta, a Resolução 2.454, de 2026. Por ela, a IA serve de apoio, e a decisão sobre diagnóstico e tratamento continua com o médico. O paciente tem direito a saber que ela foi usada e pode recusar. Entidades de saúde contestaram a norma na Justiça, e o caso ainda corria em outubro de 2026, então confira no site do Conselho como ela está hoje. Se ficar na dúvida diante de um laudo, pergunte se algum sistema participou e quem conferiu.</p><p class="fact">Regra conferida em dezembro de 2026.</p>'
          ]
        }
      ],
      fica: 'Antes de repassar uma notícia sobre IA na medicina, veja em que tipo de estudo ela se apoia, com quem foi feito e para que lado a máquina errou. Um sistema que vai muito bem sozinho pode não ajudar nada na mão das pessoas. Sobre a sua saúde, o estudo dá assunto para a consulta e não toma o lugar dela.',
      agora:
        'Pesquise “IA supera médicos” em um site de notícias e abra a primeira reportagem. Procure o nome da revista, o número de pacientes e com quem a IA foi comparada. Se faltarem duas das três coisas, não repasse. Se estiverem lá, tente dizer em que degrau o estudo fica.'
    },

    {
      id: 'm6-desafio',
      t: 'Cinco minutos para resolver algo seu',
      tema: 'Mini-desafio prático de 5 minutos para começar hoje',
      ic: 'relogio',
      s: 'Um pedido, uma crítica e uma conferência, no relógio',
      abre: [
        'Alguma coisa na sua semana está parada porque o primeiro passo é chato. O recurso da multa. A mensagem para a escola. O jantar de sete dias para uma casa em que todo mundo chega às oito com fome.',
        'Escolha uma dessas pendências agora, antes de continuar. Quanto menor, melhor. Se não vier nenhuma, abra as mensagens que você ainda não respondeu e pegue a mais antiga.',
        'Os próximos cinco minutos são dela, e acontecem fora daqui. Você vai copiar um pedido, colar no assistente que preferir e voltar com duas versões. A primeira provavelmente sai genérica. O exercício é o que você faz com ela.'
      ],
      cards: [
        {
          t: 'Monte o pedido que você vai usar',
          p: [
            'O pedido abaixo começa pela sua situação e traz três das quatro partes da unidade 2: contexto, tarefa e formato. A persona ficou de fora porque muda o tom e não faz a resposta acertar mais. O contexto está entre colchetes, à sua espera: só você sabe qual é a pendência e o que já tentou.'
          ],
          w: (el, done) => {
            falta(done, 2, 'escolha');
            const A = [
                ['Estudo', 'Estou estudando e travei em um ponto'],
                ['Trabalho', 'Tenho uma tarefa de trabalho parada'],
                ['Casa', 'Preciso resolver uma coisa em casa'],
                ['Criação', 'Tenho uma ideia que não sai do papel']
              ],
              B = [
                ['Um plano', 'monte um plano de 3 passos para hoje', 'uma lista numerada, com o tempo de cada passo'],
                [
                  'Uma explicação',
                  'explique como se eu nunca tivesse visto o assunto',
                  'um parágrafo, um exemplo e uma pergunta para me testar'
                ],
                [
                  'Um rascunho',
                  'escreva uma primeira versão que eu possa editar',
                  'até 120 palavras, do jeito que uma pessoa falaria'
                ]
              ];
            let a = 0,
              b = 0,
              n = 0;
            const p = h('div.paper'),
              txt = () =>
                `${A[a][1]}: [escreva aqui em uma frase].\n\nAntes de responder, faça até 2 perguntas se faltar algo importante. Depois, ${B[b][1]}.\n\nFormato: ${B[b][2]}. Se não tiver certeza de algum fato, diga.`;
            const up = () => {
              p.innerHTML = esc(txt())
                .replace(/\n/g, '<br>')
                .replace('[escreva aqui em uma frase]', '<span class="warn">[escreva aqui em uma frase]</span>');
            };
            el.append(
              h('span.lab', 'Área'),
              seg(
                A.map(x => x[0]),
                0,
                i => {
                  a = i;
                  n++;
                  up();
                  falta(done, 2 - n, 'escolha');
                  n > 1 && done();
                },
                'Área'
              ),
              h('span.lab', 'Quero sair com'),
              seg(
                B.map(x => x[0]),
                0,
                i => {
                  b = i;
                  n++;
                  up();
                  falta(done, 2 - n, 'escolha');
                  n > 1 && done();
                },
                'Resultado'
              ),
              p,
              h(
                'div.row',
                h(
                  'button.btn.sm',
                  {
                    onclick: async () => {
                      toast((await copyText(txt())) ? 'Pedido copiado' : 'Não consegui copiar. Selecione o texto e copie à mão.');
                      done();
                    }
                  },
                  h('span', { html: I.copy, style: { width: '20px' } }),
                  'Copiar pedido'
                )
              )
            );
            up();
          },
          faz: 'Escolha a área e o que você quer ter na mão daqui a cinco minutos. Depois toque em “Copiar pedido”.',
          veja: 'O pedido se reescreve a cada escolha. O trecho entre colchetes é o que só você pode completar.',
          ok: [
            'Duas frases desse pedido trabalham mais do que parecem. “Faça até 2 perguntas” leva o modelo a descobrir o que falta antes de escrever. “Se não tiver certeza de algum fato, diga” abre um lugar para a dúvida, que raramente aparece sem convite.',
            'Nenhuma das duas garante nada, e a unidade 4 mostrou por quê. Elas diminuem o conserto. Já no trecho entre colchetes, escreva como contaria a um vizinho: “preciso convencer minha mãe a trocar o plano do celular, e ela odeia mudança”. Isso vale por uma lista inteira de adjetivos, porque diz com quem, o quê e onde está a dificuldade.'
          ]
        },
        {
          t: 'Faça agora, com o relógio correndo',
          p: [
            'O relógio está aí para você não gastar os cinco minutos escolhendo palavras na primeira etapa e chegar sem tempo na quarta, que é a de conferir.',
            'O pedaço maior do tempo ficou para criticar, porque é ali que a resposta mais melhora.'
          ],
          w: (el, done) => {
            falta(done, 3, 'etapa');
            const E = [
              ['Colar e completar', 'Troque o trecho entre colchetes por uma frase sua.', 60],
              ['Responder às perguntas', 'Quem, quando, qual o limite. Frase curta basta.', 60],
              ['Criticar', 'Aponte a frase mais genérica e peça outra versão.', 90],
              ['Conferir', 'Pegue um fato, número ou nome e procure fora da IA.', 60],
              ['Guardar', 'Salve o pedido que funcionou onde você vá achar.', 30]
            ];
            let t = 0,
              run = false,
              last = 0;
            const T = 300,
              done_ = new Set(),
              c = cv(0.5, (g, W, H) => {
                const x = W / 2,
                  y = H / 2,
                  r = Math.min(W, H) / 2 - 14;
                g.lineWidth = 14;
                g.lineCap = 'butt';
                let a0 = -Math.PI / 2,
                  s = 0;
                E.forEach((e, i) => {
                  const a1 = a0 + (e[2] / T) * Math.PI * 2,
                    k = clamp((t - s) / e[2], 0, 1);
                  g.strokeStyle = 'rgba(191,211,242,.2)';
                  g.beginPath();
                  g.arc(x, y, r, a0 + 0.03, a1 - 0.03);
                  g.stroke();
                  if (k > 0) {
                    g.strokeStyle = ['#01CFB5', '#6DB3FF', '#FFC649', '#FF9DBD', '#3DF3D5'][i];
                    g.beginPath();
                    g.arc(x, y, r, a0 + 0.03, a0 + 0.03 + (a1 - a0 - 0.06) * k);
                    g.stroke();
                  }
                  a0 = a1;
                  s += e[2];
                });
                const l = T - Math.floor(t);
                g.fillStyle = '#fff';
                g.font = '900 ' + Math.round(r * 0.56) + 'px Montserrat,system-ui';
                g.textAlign = 'center';
                g.textBaseline = 'middle';
                g.fillText(Math.floor(l / 60) + ':' + String(l % 60).padStart(2, '0'), x, y + 3);
              });
            const cur = () => {
              let s = 0;
              for (let i = 0; i < E.length; i++) {
                s += E[i][2];
                if (t < s) return i;
              }
              return E.length - 1;
            };
            let ci = -1;
            const cl = h(
              'div.stack',
              { style: { gap: '8px' } },
              E.map((e, i) => {
                const b = h(
                  'button.sw',
                  { role: 'checkbox', 'aria-checked': 'false' },
                  h('i'),
                  h('span', h('b', e[0]), h('small', e[1]))
                );
                b.onclick = () => {
                  const v = b.getAttribute('aria-checked') !== 'true';
                  b.setAttribute('aria-checked', v);
                  v ? done_.add(i) : done_.delete(i);
                  S.tick();
                  falta(done, 3 - done_.size, 'etapa');
                  if (done_.size >= 3) done();
                };
                return b;
              })
            );
            const btn = h('button.btn.sm');
            const lb = () =>
              btn.replaceChildren(
                h('span', { html: run ? I.x : I.play, style: { width: '20px' } }),
                run ? 'Pausar' : t ? 'Continuar' : 'Começar'
              );
            const paint = () => {
              c.redraw();
              const i = cur();
              if (i !== ci) {
                ci = i;
                [...cl.children].forEach((x, j) => (x.style.outline = j === i && t ? '3px solid var(--yellow)' : ''));
                if (t)
                  S.play([
                    [660, 0, 0.12],
                    [880, 0.1, 0.16]
                  ]);
              }
            };
            let dito = 0;
            const marca = () => {
              dito = t;
              anota(c, Math.round(t), true);
            };
            c._volta = x => {
              t = x;
              lb();
              paint();
            };
            const tick = n => {
              if (!run || !c.isConnected) return;
              t = Math.min(T, t + (n - last) / 1000);
              last = n;
              paint();
              if (t - dito > 3) marca();
              if (t >= T) {
                run = false;
                lb();
                S.win();
                done();
                return;
              }
              setTimeout(() => requestAnimationFrame(tick), 200);
            };
            btn.onclick = () => {
              run = !run;
              last = performance.now();
              lb();
              marca();
              if (run) requestAnimationFrame(tick);
            };
            lb();
            btn._fora = true;
            el.append(
              c,
              h(
                'div.row',
                { style: { justifyContent: 'center' } },
                btn,
                h(
                  'button.btn.sm.ghost',
                  {
                    onclick: () => {
                      t = 0;
                      run = false;
                      lb();
                      paint();
                    }
                  },
                  'Zerar'
                )
              ),
              cl
            );
          },
          faz: 'Abra o seu assistente, no aplicativo dele ou em outra aba, cole o pedido e toque em “Começar”. Marque cada etapa ao terminar, pelo menos três.',
          veja: 'A etapa com contorno amarelo é a que o relógio espera de você agora. Se a campainha da porta tocar, pause.',
          ok: [
            'Se a segunda versão ficou melhor, veja o que você escreveu entre uma e outra. Costuma ser uma frase comum, como “o segundo parágrafo serve para qualquer pessoa, troque por algo do meu caso”. Criticar rende mais que caprichar no primeiro pedido, porque já existe um texto na tela e você enxerga o que falta nele.',
            'Se nada melhorou, também serviu. Ou a tarefa depende de algo que só você sabe e ainda não contou, ou sai mais rápido sem IA. Anote qual dos dois foi. Uma lista do que não compensa pedir poupa mais tempo que uma lista de prompts, e só aparece assim, tentando.'
          ]
        },
        {
          t: 'Dê três notas ao resultado',
          p: [
            'Volte com a última versão na sua frente. “Ficou bom” não diz onde mexer. Três notas separadas dizem.'
          ],
          w: (el, done) => {
            falta(done, 3, 'nota');
            const C = [
              'Outra pessoa entenderia de primeira?',
              'Fala do meu caso, com detalhes meus?',
              'Eu consigo mostrar de onde veio cada fato?'
            ];
            const v = C.map(() => 0),
              f = fb('Dê uma nota para cada pergunta.'),
              b = bars([['Pronto para usar', 0]]);
            const touched = new Set();
            C.forEach((t, i) =>
              el.append(
                range(t, {
                  min: 0,
                  max: 5,
                  value: 0,
                  fmt: x => x + ' de 5',
                  on: (x, u) => {
                    v[i] = x;
                    if (!u) return;
                    touched.add(i);
                    const s = (v.reduce((a, c) => a + c, 0) / 15) * 100;
                    b.set([['Pronto para usar', s, s > 70 ? 'var(--teal)' : s > 40 ? 'var(--yellow)' : 'var(--rose)']]);
                    const m = v.indexOf(Math.min(...v));
                    f.say(
                      s > 85
                        ? 'Pode usar. E guarde o pedido, que ele serve de molde para o próximo.'
                        : [
                            'Peça: “Reescreva para alguém de 15 anos entender na primeira leitura.”',
                            'Peça: “O que você precisaria saber de mim para isto não servir a qualquer pessoa? Pergunte.”',
                            'Peça: “Liste os fatos desta resposta e onde eu confiro cada um.” E confira pelo menos um.'
                          ][m],
                      s > 85 ? 'y' : ''
                    );
                    falta(done, 3 - touched.size, 'nota');
                    if (touched.size === 3) done();
                  }
                })
              )
            );
            el.append(b, f);
          },
          faz: 'Dê de 0 a 5 para cada uma das três perguntas, com o rigor de quem vai assinar embaixo.',
          veja: 'Depois de cada nota aparece o pedido que conserta o ponto mais fraco. É a sua próxima mensagem para a IA.',
          ok: [
            'A nota mais baixa já escreveu o próximo pedido. Texto se conserta uma falha por vez, começando pela maior. O tutorial de prompts da Anthropic trabalha do mesmo jeito e compara o resultado antes e depois de cada ajuste. Quem muda três coisas de uma vez não fica sabendo qual delas funcionou.',
            'Se a pior nota foi a terceira, pare e confira antes de usar. Clareza e detalhe a IA conserta em segundos. A origem de um fato só aparece quando alguém abre a fonte e lê.'
          ]
        }
      ],
      fica: 'Pegue uma pendência pequena, conte o seu caso no pedido, critique a primeira resposta e confira um fato fora da conversa. Cinco minutos dão para tudo isso. O resultado melhora mais com o que você escreve depois de ler do que com o primeiro pedido perfeito.',
      agora:
        'Mande o resultado para a pessoa que ia recebê-lo e conte que usou IA. Pergunte qual frase pareceu escrita por máquina. Copie essa frase no fim do seu próximo pedido, com a instrução “evite escrever assim”, e veja se a diferença aparece.'
    },

    {
      id: 'm6-mural',
      t: 'O que a IA já faz de mais impressionante',
      tema: 'Mural de inspiração: as coisas mais incríveis que a IA está fazendo',
      ic: 'helice',
      s: 'Proteínas, papiros queimados e a ideia que falta, a sua',
      abre: [
        'Em 1937, em Cambridge, Max Perutz começou a tentar descobrir a forma da hemoglobina, a proteína que carrega o oxigênio no sangue. Terminou em 1959. Foram vinte e dois anos, com uma guerra no meio, para saber como uma única molécula se dobra. O Nobel de Química veio em 1962, dividido com John Kendrew.',
        'Hoje um estudante abre um banco de dados gratuito e vê a forma prevista de quase qualquer proteína catalogada antes de o café esfriar.',
        'Entre as duas cenas estão décadas de gente como Perutz, medindo proteínas uma a uma e publicando o resultado, e um modelo que aprendeu com essas medidas. As histórias deste mural têm quase todas esse desenho. No fim há um cartão em branco para a sua.'
      ],
      cards: [
        {
          t: 'Dobre uma proteína com o dedo',
          p: [
            'Uma proteína nasce como um fio de peças enfileiradas, os {{aminoácidos|aminoácido}}. Quase na mesma hora ele se enrola sozinho, e a forma que toma decide o serviço que presta: carregar oxigênio, digerir o almoço, reconhecer um vírus. Ler a ordem das peças é fácil. A forma final é que custava anos de laboratório. O desenho é esquemático.'
          ],
          w: (el, done) => {
            let k = 0,
              rot = 0;
            const N = 192,
              st = [],
              ta = [];
            const A = 72,
              B = 100,
              C = 168,
              w = 0.62;
            for (let i = 0; i < N; i++) {
              const e = i / N;
              st.push([(e - 0.5) * 3.3, Math.sin(i * 0.19) * 0.17 + Math.sin(i * 0.071) * 0.1, Math.cos(i * 0.13) * 0.12]);
              if (i < A) ta.push([-0.58 + Math.cos(i * w) * 0.27, -0.82 + (i / A) * 1.6, Math.sin(i * w) * 0.27]);
              else if (i < B) {
                const u = (i - A) / (B - A),
                  x0 = -0.58 + Math.cos(A * w) * 0.27;
                ta.push([
                  x0 + u * (0.58 + Math.cos(B * w) * 0.27 - x0),
                  0.78 + Math.sin(u * 3.1416) * 0.3,
                  Math.sin(A * w) * 0.27 * (1 - u) + Math.sin(B * w) * 0.27 * u + Math.sin(u * 3.1416) * 0.3
                ]);
              } else if (i < C)
                ta.push([0.58 + Math.cos(i * w) * 0.27, 0.78 - ((i - B) / (C - B)) * 1.55, Math.sin(i * w) * 0.27]);
              else {
                const u = (i - C) / (N - C),
                  x0 = 0.58 + Math.cos(C * w) * 0.27;
                ta.push([x0 - u * 0.8, -0.77 - Math.sin(u * 3.1416) * 0.26, Math.sin(C * w) * 0.27 * (1 - u) + u * 0.5]);
              }
            }
            const c = cv(0.72, (g, W, H) => {
              const e = k * k * (3 - 2 * k),
                R = Math.min(W * 0.27, H * 0.42),
                cr = Math.cos(rot),
                sr = Math.sin(rot),
                p = st.map((a, i) => {
                  const b = ta[i],
                    X = lerp(a[0], b[0], e),
                    Y = lerp(a[1], b[1], e),
                    Z = lerp(a[2], b[2], e),
                    xr = X * cr + Z * sr * 1,
                    zr = Z * cr - X * sr;
                  return [W / 2 + xr * R * (1 + zr * 0.16), H / 2 + Y * R, zr, i];
                });
              g.lineCap = 'round';
              g.lineJoin = 'round';
              const col = i => {
                const t = i / N;
                return t < 0.375 ? '#01CFB5' : t < 0.52 ? '#6DB3FF' : t < 0.875 ? '#FFC649' : '#FF9DBD';
              };
              const seg = [];
              for (let i = 0; i < N - 1; i++) seg.push([i, (p[i][2] + p[i + 1][2]) / 2]);
              seg.sort((a, b) => a[1] - b[1]);
              for (const [i, z] of seg) {
                g.strokeStyle = col(i);
                g.globalAlpha = clamp(0.78 + z * 0.6, 0.3, 1);
                g.lineWidth = clamp(8.5 + z * 9, 4, 14);
                g.beginPath();
                g.moveTo(p[i][0], p[i][1]);
                g.lineTo(p[i + 1][0], p[i + 1][1]);
                g.stroke();
              }
              g.globalAlpha = 1;
              if (e < 0.35)
                for (const q of p) {
                  if (q[3] % 4) continue;
                  g.fillStyle = '#fff';
                  g.globalAlpha = 1 - e * 2.8;
                  g.beginPath();
                  g.arc(q[0], q[1], 2.6, 0, 7);
                  g.fill();
                }
              g.globalAlpha = 1;
              /* as duas pontas do fio, ligadas por um tracejado que encurta */
              const a = p[0],
                b = p[N - 1];
              g.strokeStyle = '#fff';
              g.lineWidth = 2;
              g.setLineDash([4, 6]);
              g.beginPath();
              g.moveTo(a[0], a[1]);
              g.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - (1 - e) * H * 0.42 - 12, b[0], b[1]);
              g.stroke();
              g.setLineDash([]);
              for (const q of [a, b]) {
                g.beginPath();
                g.arc(q[0], q[1], 9, 0, 7);
                g.fillStyle = '#fff';
                g.fill();
                g.lineWidth = 3;
                g.strokeStyle = '#00205B';
                g.stroke();
              }
            });
            pan(c, {
              axis: 'x',
              start() {
                c._r = rot;
              },
              move(dx) {
                rot = c._r + dx / 90;
                c.redraw();
              },
              end() {
                anota(c, +rot.toFixed(2), true);
              }
            });
            c._volta = x => {
              rot = x;
              c.redraw();
            };
            c.style.cursor = 'grab';
            const n = h('p.note');
            el.append(
              c,
              range('Dobramento', {
                min: 0,
                max: 100,
                value: 0,
                fmt: v => v + '%',
                on: v => {
                  k = v / 100;
                  c.redraw();
                  n.textContent =
                    v < 5
                      ? 'Só a sequência, uma lista de peças em ordem. As pontas estão nos dois extremos.'
                      : v < 60
                        ? 'O fio se enrola, e as duas pontas começam a se aproximar.'
                        : v < 98
                          ? 'As hélices se formam e se encostam. As pontas estão quase lado a lado.'
                          : 'Forma final: as duas pontas viraram vizinhas. Arraste a imagem para girar.';
                  falta(done, v > 97 ? '' : 'Falta dobrar até 100%');
                  if (v > 97) done();
                }
              }),
              n
            );
            n.textContent = 'Só a sequência, uma lista de peças em ordem. As pontas estão nos dois extremos.';
            falta(done, 'Falta dobrar até 100%');
          },
          faz: 'Arraste o controle do zero até 100% e dobre o fio. No final, gire a forma com o dedo.',
          veja: 'As duas bolas brancas marcam as pontas do fio. Elas começam longe uma da outra e terminam vizinhas.',
          ok: [
            'A dificuldade estava nessas peças que começam longe e terminam vizinhas. O AlphaFold, do Google DeepMind, foi treinado com as estruturas que os cientistas já tinham medido em laboratório. A partir da sequência, ele prevê quem acaba perto de quem. Hoje há mais de 200 milhões de previsões em um banco aberto, usado por mais de 3 milhões de pesquisadores em mais de 190 países.',
            'Em 2024, Demis Hassabis e John Jumper receberam por isso metade do Nobel de Química. A outra metade foi para David Baker, que faz o caminho contrário: escolhe uma forma e projeta a proteína, inclusive algumas que não existem na natureza.'
          ],
          deep: [
            'O que ele não resolve',
            '<p>O AlphaFold devolve uma forma provável. Cada região da previsão vem com um grau de confiança, e há trechos em que ele avisa que é quase um chute. O pesquisador começa por aí, decidindo o que compensa levar ao laboratório e o que ainda precisa ser medido do jeito antigo.</p><p>Conhecer a forma também está longe de ser um remédio. Falta achar uma molécula que encaixe nela, que chegue ao lugar certo do corpo, que não faça mal, e depois subir os degraus que você viu na lição de medicina. O que encolheu foi a primeira etapa. Para quem gastava anos nela é muito. Para uma manchete que diz “IA vai curar doenças”, é bem menos do que parece.</p>'
          ]
        },
        {
          t: 'Seis histórias e quem estava nelas',
          p: [
            'Todo feito da IA tem gente que fez a pergunta, gente que juntou os dados e gente que conferiu a resposta. A notícia costuma deixar essa parte de fora. Destas seis histórias, uma ainda é motivo de briga.'
          ],
          w: 'flip',
          d: {
            need: 4,
            items: [
              {
                t: 'Enxergar com os ouvidos',
                i: 'lupa',
                b: '<p>O Be My Eyes liga pessoas cegas a voluntários por vídeo. Em 2023 ganhou um assistente que descreve uma foto em voz alta, como o rótulo de uma lata ou o painel da máquina de lavar. Quando a descrição não basta, ainda dá para chamar um voluntário.</p>'
              },
              {
                t: 'Prever o tempo em um minuto',
                i: 'onda',
                b: '<p>O GraphCast, do Google DeepMind, aprendeu com quatro décadas de registros do clima e faz a previsão de dez dias em menos de um minuto. Em 2023, apontou com uns nove dias de antecedência onde o furacão Lee chegaria à costa do Canadá. Os métodos comuns firmaram a resposta com seis.</p>'
              },
              {
                t: 'Ler um papiro queimado',
                i: 'livro',
                b: '<p>Rolos carbonizados pelo Vesúvio há quase 2.000 anos se desfazem se alguém tentar abrir. Em outubro de 2023, Luke Farritor, estudante de computação de 21 anos, treinou um modelo com tomografias e fez aparecer a primeira palavra de dentro de um rolo fechado. Era “porphyras”, púrpura em grego.</p>'
              },
              {
                t: 'Devolver a voz',
                i: 'coracao',
                b: '<p>A ELA, doença que paralisa os músculos aos poucos, deixou a fala de Casey Harrell tão difícil de entender que outras pessoas precisavam traduzir. Um implante testado na Universidade da Califórnia em Davis, com resultado publicado em 2024, lê no cérebro a tentativa de falar e a transforma em som. Acerta até 97% das palavras, com uma voz refeita a partir de gravações antigas.</p>'
              },
              {
                t: 'Novos materiais',
                i: 'caixa',
                b: '<p>O GNoME, do Google DeepMind, propôs 2,2 milhões de cristais e apontou 380 mil como estáveis. Em 2024, dois pesquisadores da área examinaram uma amostra e acharam pouca coisa que fosse ao mesmo tempo nova, plausível e útil. A empresa mantém o que publicou.</p>'
              },
              {
                t: 'Um estúdio de uma pessoa só',
                i: 'filme',
                b: '<p>Com o que você viu na unidade 3, uma pessoa faz sozinha o roteiro, as imagens, o som e a montagem de um curta. Ficou tão barato que a internet encheu de curtas bonitos em que nada acontece.</p>'
              }
            ]
          },
          faz: 'Abra pelo menos quatro cartas e tente descobrir qual das seis histórias é contestada por especialistas da própria área.',
          veja: 'Em cada uma, procure as pessoas: quem escolheu a pergunta, de onde vieram os dados e quem conferiu se a máquina tinha acertado.',
          ok: [
            'A contestada é a dos cristais. Propor candidatos ficou fácil. Saber quais prestam ainda pede forno, bancada e meses. Diante de qualquer anúncio de IA, procure saber quantos dos resultados alguém de fora já conferiu.',
            'A palavra do papiro passou por isso. As tomografias vinham de uma competição aberta, criada em torno do trabalho de Brent Seales, na Universidade de Kentucky, e quem leu a palavra na imagem foram papirologistas, gente que passa a vida em cima de grego antigo. O modelo de Farritor fez a parte do meio, a de achar tinta onde o olho via carvão.'
          ]
        },
        {
          t: 'Escreva a sua ideia em uma frase',
          p: [
            'Quando a palavra apareceu, Farritor ainda estava na faculdade. Tinha um problema que achava interessante e dados que alguém deixou abertos. A sua ideia pode ser muito menor. Basta um problema que você conhece de perto e uma pessoa com nome que se incomoda com ele.',
            'A frase fica guardada só neste aparelho e aparece no seu perfil.'
          ],
          w: (el, done) => {
            const E = [
              'Transformar as receitas da minha avó em um livro ilustrado para os netos',
              'Um guia de estudos que insiste no que eu mais erro',
              'Organizar os papéis da associação do bairro para a próxima diretoria'
            ];
            const i = h('textarea', { rows: 3, maxlength: 180, placeholder: 'Quero usar IA para…', 'aria-label': 'Sua ideia' }),
              card = h('div.paper', {
                style: { transform: 'rotate(-1.2deg)', fontSize: '1.12rem', fontWeight: 600, minHeight: '92px' }
              });
            const up = () => {
              card.textContent = i.value.trim() || 'Sua ideia aparece aqui.';
            };
            i.value = DB.idea || '';
            i.oninput = up;
            const ch = h(
              'div.chips',
              E.map(x =>
                h(
                  'button.chip',
                  {
                    onclick: () => {
                      i.value = x;
                      S.tick();
                      up();
                    }
                  },
                  x
                )
              )
            );
            const f = fb();
            const b = h(
              'button.btn.sm',
              {
                onclick: () => {
                  const v = i.value.trim();
                  if (v.length < 8) {
                    f.say('Falta um pedaço. Diga o que é e para quem.', 'n');
                    return;
                  }
                  DB.idea = v;
                  DB.ideaEm = carimbo(DB.ideaEm);
                  save();
                  S.ok();
                  f.say('Guardada. Você acha essa frase no seu perfil.', 'y');
                  done();
                }
              },
              'Pregar no mural'
            );
            falta(done, 'Falta pregar a sua ideia');
            el.append(i, h('span.lab', 'Sem ideia? Comece por uma destas'), ch, card, h('div.row', b), f);
            up();
          },
          faz: 'Escreva o quê e para quem, ou comece por um dos exemplos. Depois toque em “Pregar no mural”.',
          veja: 'A frase aparece no cartão. Leia em voz alta: se alguém de fora do assunto entender, está pronta.',
          ok: [
            'Ideia grande trava no primeiro dia. O que anda é um pedaço que cabe em uma tarde: uma receita só, com foto. Os erros de uma prova só. A caixa de papéis que está por cima.',
            'Na Central de Recursos, a aba Recursos do menu do curso, há um pedido chamado “Plano de projeto em 7 dias”. Cole a sua frase nele e peça que o primeiro dia termine com alguma coisa que dê para mostrar. Se no terceiro dia a ideia tiver perdido a graça, troque por outra e comece de novo pelo menor pedaço.'
          ]
        }
      ],
      fica: 'As histórias que impressionam costumam ter alguém que conhecia o problema de perto, dados para aprender com eles e gente que conferiu o resultado. A IA entrou no meio. O problema que você conhece de perto ela não tem como trazer, então comece por ele.',
      agora:
        'Conte a sua ideia para uma pessoa que tem esse problema. Em vez de perguntar se ela usaria, porque todo mundo diz que sim, pergunte como ela resolve hoje e quanto tempo leva. Anote a resposta com as palavras dela. É o melhor contexto que você vai pôr em um pedido.'
    }
  ],

  quiz: [
    {
      t: 'Quarenta minutos e três fontes',
      p: ['Uma situação que usa quase tudo o que você viu, dos modelos à conferência.'],
      w: 'mcq',
      d: {
        top: '<div class="paper">Você precisa entregar amanhã um texto sobre <b>IA no diagnóstico de doenças</b>, com três fontes confiáveis. Tem 40 minutos. Qual plano é o melhor?</div>',
        o: [
          [
            'Pedir o texto pronto com três fontes e entregar.',
            false,
            'É o mais rápido, e sobra tempo. Só que as três fontes podem não existir, e o nome no alto do texto é o seu.'
          ],
          [
            'Achar as três fontes por conta própria, dar os textos à IA, pedir um rascunho com citações e conferir cada uma.',
            true,
            'As fontes existem, porque foi você quem achou: um estudo, a regra do Conselho Federal de Medicina e uma reportagem já servem. O rascunho sai depressa e as citações se conferem em minutos. Sobra tempo para escrever a conclusão com as suas palavras.'
          ],
          [
            'Fazer tudo sem IA, porque ela erra.',
            false,
            'Com uma tarde livre, daria certo. Em 40 minutos, é melhor deixar o rascunho com ela e gastar o seu tempo procurando os erros.'
          ],
          [
            'Pedir o texto a uma IA que pesquisa na internet, abrir os três links para ver se existem e entregar.',
            false,
            'O link existir é metade da conferência. A bateria “que dura 1 ano” também tinha link, e a página falava em garantia. Falta procurar em cada fonte a frase que o texto atribui a ela.'
          ]
        ]
      }
    }
  ]
});
