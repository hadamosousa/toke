/* As 58 referências da planilha-base, duas por lição, e mais três em português no módulo 6: [instituição, título, link, o que você encontra e por que abrir] */
const SRC = {
  'm1-funciona': [
    [
      'Anthropic',
      'Introducing Claude',
      'https://www.anthropic.com/claude',
      'Exemplos de trabalho com o Claude em reuniões, contratos e relatórios, para ver o que dá para pedir a um modelo de linguagem.'
    ],
    [
      'OpenAI',
      'How ChatGPT and our foundation models are developed',
      'https://help.openai.com/en/articles/7842364-how-chatgpt-and-our-foundation-models-are-developed',
      'De onde vêm os dados de treino do ChatGPT (internet pública, parceiros e pessoas) e como um site pode impedir a coleta.'
    ]
  ],
  'm1-surgiu': [
    [
      'MIT News',
      'Explained: Generative AI',
      'https://news.mit.edu/2023/explained-generative-ai-1109',
      'A linha que vai das cadeias de Markov, de 1906, aos geradores de texto e imagem, contada para leigos e com os riscos no final.'
    ],
    [
      'Google Research',
      'Attention Is All You Need',
      'https://arxiv.org/abs/1706.03762',
      'O artigo original do Transformer; mesmo sem seguir as fórmulas, vale ver o desenho que quase todo modelo atual herdou.'
    ]
  ],
  'm1-oque': [
    [
      'Google Cloud',
      'What is Artificial Intelligence (AI)?',
      'https://cloud.google.com/learn/what-is-artificial-intelligence',
      'Um guia para iniciantes que parte de coisas que você já usa, como mapas e filtro de spam, antes de entrar nos termos.'
    ],
    [
      'Stanford HAI',
      'AI Index Report',
      'https://aiindex.stanford.edu/',
      'Comece pelos 12 destaques deste retrato anual em números, que vai de desempenho e economia a educação e opinião pública.'
    ]
  ],
  'm1-contexto': [
    [
      'Anthropic',
      'Context windows',
      'https://docs.anthropic.com/en/docs/build-with-claude/context-windows',
      'Diagramas de como a conversa vai enchendo a memória de trabalho do modelo e por que mais texto nem sempre melhora a resposta.'
    ],
    [
      'Google AI',
      'Long context',
      'https://ai.google.dev/gemini-api/docs/long-context',
      'O que muda quando cabem um milhão de tokens, como ler livros e ouvir horas de áudio de uma vez, e quanto isso custa.'
    ]
  ],
  'm1-esforco': [
    [
      'OpenAI',
      'Reasoning models',
      'https://platform.openai.com/docs/guides/reasoning',
      'Por que o raciocínio que você não vê também ocupa espaço e é cobrado, e quando vale aumentar ou baixar o esforço.'
    ],
    [
      'Anthropic',
      'Extended thinking',
      'https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking',
      'Como o Claude mostrava o raciocínio nos modelos anteriores, com o link para o pensamento adaptativo, que tomou esse lugar.'
    ]
  ],
  'm1-modelos': [
    [
      'Anthropic',
      'Models overview',
      'https://docs.anthropic.com/en/docs/about-claude/models/overview',
      'A tabela que põe os Claude lado a lado em preço, velocidade e tamanho da janela, para escolher sem adivinhar.'
    ],
    [
      'Google AI',
      'Gemini models',
      'https://ai.google.dev/gemini-api/docs/models',
      'A família Gemini em dia, com o que cada versão aceita e para que tipo de tarefa o Google a indica.'
    ]
  ],
  'm1-tokens': [
    [
      'OpenAI',
      'What are tokens and how to count them?',
      'https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them',
      'A conta prática de quatro caracteres por pedaço em inglês e o link do Tokenizer, onde você cola um texto e vê os cortes.'
    ],
    [
      'Anthropic',
      'Token counting',
      'https://docs.anthropic.com/en/docs/build-with-claude/token-counting',
      'Como medir um pedido antes de enviar, inclusive quando ele leva imagem ou PDF.'
    ]
  ],
  'm2-escrever': [
    [
      'OpenAI',
      'Prompt engineering',
      'https://platform.openai.com/docs/guides/prompt-engineering',
      'Como separar instrução, exemplos e contexto em um pedido, com modelos para adaptar.'
    ],
    [
      'Anthropic',
      'Be clear, direct, and detailed',
      'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/be-clear-and-direct',
      'Um teste que serve para qualquer pedido: mostre a um colega sem contexto e veja se ele saberia o que fazer.'
    ]
  ],
  'm2-usar': [
    [
      'Anthropic',
      'Prompt engineering overview',
      'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview',
      'O que definir antes de mexer nas palavras, como critério de sucesso e jeito de testar, e a entrada para os tutoriais da Anthropic.'
    ],
    [
      'Google',
      'Gemini for Google Workspace Prompting Guide 101',
      'https://workspace.google.com/learning/content/gemini-prompt-guide',
      'Pedidos prontos por profissão, montados com persona, tarefa, contexto e formato, para copiar e trocar os dados.'
    ]
  ],
  'm2-iteracao': [
    [
      'Anthropic',
      'Building effective agents',
      'https://www.anthropic.com/engineering/building-effective-agents',
      'O padrão em que uma IA escreve e outra avalia até ficar bom, e a diferença entre um fluxo fixo e um agente.'
    ],
    [
      'Anthropic',
      'Use XML tags to structure your prompts',
      'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/use-xml-tags',
      'Como marcar onde começa e termina cada parte do pedido, para o modelo não confundir a sua instrução com o material.'
    ]
  ],
  'm2-sobressai': [
    [
      'MIT Sloan Management Review',
      'Artificial intelligence',
      'https://sloanreview.mit.edu/tag/artificial-intelligence/',
      'Artigos e pesquisas sobre IA dentro das empresas, para escolher ferramenta olhando a experiência de outras equipes.'
    ],
    [
      'MIT Sloan',
      'How to get the most out of generative AI',
      'https://mitsloan.mit.edu/ideas-made-to-matter/how-to-get-most-out-generative-ai',
      'Conselhos da escola de negócios do MIT sobre que tarefas entregar à máquina e quais manter com você.'
    ]
  ],
  'm2-ferramentas': [
    ['Google', 'Google AI', 'https://ai.google/', 'A vitrine do que o Google oferece, de assistente e pesquisa a imagem e vídeo, para achar ferramentas que você ainda não testou.'],
    [
      'OpenAI',
      'ChatGPT overview',
      'https://openai.com/chatgpt/overview/',
      'O que ele faz além de conversar por texto, como voz, leitura de imagens, análise de dados e busca.'
    ]
  ],
  'm2-diferenca': [
    [
      'Google Workspace',
      'Gemini for Google Workspace',
      'https://workspace.google.com/solutions/ai/',
      'Como o assistente aparece dentro do Gmail, do Docs e do Planilhas, para quem já passa o dia nessas ferramentas.'
    ],
    [
      'Anthropic',
      'Claude',
      'https://www.anthropic.com/claude',
      'As tarefas em que a própria Anthropic recomenda o Claude, boas para comparar com o que você faz na semana.'
    ]
  ],
  'm2-gratis': [
    [
      'Google',
      'NotebookLM (hoje Gemini Notebook)',
      'https://notebooklm.google/',
      'A ferramenta que responde com base nos arquivos que você envia e mostra o trecho de onde tirou cada resposta.'
    ],
    [
      'Perplexity',
      'What is Perplexity?',
      'https://www.perplexity.ai/hub/faq/what-is-perplexity',
      'Como funciona uma busca que responde em texto corrido e numera as fontes, para você abrir e conferir.'
    ]
  ],
  'm3-audio': [
    [
      'OpenAI',
      'Introducing Whisper',
      'https://openai.com/index/whisper/',
      'O anúncio do modelo que transcreve fala em vários idiomas, com áudios difíceis de exemplo, como sotaque forte e fala rápida.'
    ],
    [
      'Google',
      'NotebookLM Audio Overview',
      'https://notebooklm.google/',
      'Onde transformar um documento seu em conversa gravada, para estudar ouvindo.'
    ]
  ],
  'm3-longos': [
    [
      'OpenAI',
      'Sora: Creating video from text',
      'https://openai.com/sora/',
      'O produto foi encerrado em 2026, mas a ideia de manter personagem e cenário coerentes ao longo do clipe continua valendo.'
    ],
    [
      'Google DeepMind',
      'Veo e narrativa em vídeo',
      'https://deepmind.google/technologies/veo/',
      'Pedidos longos com câmera, ação e som descritos em ordem, bons de estudar antes de planejar uma sequência.'
    ]
  ],
  'm3-editar': [
    [
      'Google AI',
      'Gemini image generation and editing',
      'https://ai.google.dev/gemini-api/docs/image-generation',
      'Exemplos de edição por conversa, como trocar um objeto ou juntar fotos, com o pedido exato de cada um.'
    ],
    [
      'Adobe',
      'Adobe Firefly (Generative Fill)',
      'https://www.adobe.com/products/firefly.html',
      'Edição de partes da foto com modelos treinados em conteúdo licenciado, o que pesa quando a imagem vai para uso comercial.'
    ]
  ],
  'm3-imagens': [
    [
      'Google DeepMind',
      'Imagen 3',
      'https://deepmind.google/technologies/imagen-3/',
      'A página hoje apresenta os modelos de imagem Gemini, que vieram depois do Imagen, com amostras do que dá para pedir.'
    ],
    [
      'OpenAI',
      'DALL·E 3',
      'https://openai.com/index/dall-e-3/',
      'O momento em que os geradores passaram a obedecer os detalhes do pedido, com o texto ao lado de cada imagem.'
    ]
  ],
  'm3-videos': [
    [
      'Google DeepMind',
      'Veo',
      'https://deepmind.google/technologies/veo/',
      'Clipes ao lado do pedido que os gerou, um atalho para aprender a descrever câmera, luz e movimento.'
    ],
    [
      'Runway',
      'Introducing Gen-3 Alpha',
      'https://runwayml.com/research/introducing-gen-3-alpha',
      'O anúncio de junho de 2024, com rostos expressivos e controle do que acontece a cada momento, e o pedido usado em cada clipe.'
    ]
  ],
  'm4-alucina': [
    [
      'Anthropic',
      'Reduce hallucinations',
      'https://docs.anthropic.com/en/docs/test-and-evaluate/strengthen-guardrails/reduce-hallucinations',
      'Técnicas para reduzir invenção, como autorizar o “não sei” e exigir o trecho literal, com o texto pronto para copiar.'
    ],
    [
      'OpenAI',
      'Does ChatGPT tell the truth?',
      'https://help.openai.com/en/articles/8313428-does-chatgpt-tell-the-truth',
      'A própria OpenAI fala de datas erradas e citações inventadas e recomenda tratar a resposta como rascunho.'
    ]
  ],
  'm4-privado': [
    [
      'OpenAI',
      'Enterprise privacy',
      'https://openai.com/enterprise-privacy/',
      'O que muda nos planos para empresas, em que as conversas não treinam os modelos por padrão e o cliente controla a guarda dos dados.'
    ],
    [
      'Anthropic',
      'Privacy Center',
      'https://privacy.anthropic.com/',
      'Respostas curtas sobre o que o Claude guarda, por quanto tempo e onde desligar o uso das suas conversas em treino.'
    ]
  ],
  'm5-code': [
    [
      'Anthropic',
      'Claude Code overview',
      'https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/overview',
      'O que ele faz no terminal, no editor e no aplicativo, com o passo a passo para instalar.'
    ],
    [
      'Anthropic',
      'Claude Code best practices',
      'https://www.anthropic.com/engineering/claude-code-best-practices',
      'Hábitos de quem usa todo dia, a começar por dar ao agente um jeito de conferir o próprio trabalho.'
    ]
  ],
  'm5-plugins': [
    [
      'Anthropic',
      'Introducing the Model Context Protocol',
      'https://www.anthropic.com/news/model-context-protocol',
      'O anúncio de 2024, que explica por que cada aplicativo precisava de uma ligação própria e o que um padrão aberto resolveu.'
    ],
    [
      'Model Context Protocol',
      'Documentation and servers',
      'https://modelcontextprotocol.io/introduction',
      'A ideia explicada pela comparação com a porta USB-C, e o caminho para usar uma conexão pronta ou criar a sua.'
    ]
  ],
  'm5-skills': [
    [
      'Anthropic',
      'Prompt library',
      'https://code.claude.com/docs/en/prompt-library',
      'Pedidos prontos para o Claude Code, separados por tarefa e por função, com a explicação de por que cada um funciona.'
    ],
    [
      'Anthropic',
      'What are projects?',
      'https://support.anthropic.com/en/articles/9517075-what-are-projects',
      'Como deixar instruções e arquivos em um espaço fixo, para não explicar tudo de novo a cada conversa.'
    ]
  ],
  'm6-gemini': [
    [
      'Google One',
      'Google One AI plans',
      'https://one.google.com/about/plans',
      'Preço e limites de cada assinatura, para conferir antes de pagar ou quando uma promoção acabar.'
    ],
    [
      'Google for Education',
      'Gemini for Students',
      'https://gemini.google/br/students',
      'A página brasileira da oferta: quem pode pedir, por quantos meses e até que data.'
    ]
  ],
  'm6-cursos': [
    [
      'Google Cloud',
      'Introduction to Generative AI',
      'https://www.skills.google/course_templates/536',
      'Cerca de 45 minutos, de graça e com teste no final, bom para fechar os fundamentos de uma vez.'
    ],
    [
      'DeepLearning.AI',
      'Generative AI for Everyone',
      'https://www.deeplearning.ai/courses/generative-ai-for-everyone/',
      'Cerca de cinco horas com Andrew Ng, sem programação, sobre o que a IA faz bem e como levá-la para o trabalho.'
    ],
    [
      'Fundação Bradesco',
      'Escola Virtual',
      'https://www.ev.org.br/areas-de-interesse/inteligencia-artificial',
      'Cursos gratuitos em português, com certificado. Busque por FluêncIA em Inteligência Artificial, feito com a Microsoft.'
    ]
  ],
  'm6-medicina': [
    [
      'Nature Medicine',
      'Artificial intelligence',
      'https://www.nature.com/subjects/artificial-intelligence/nm',
      'Estudos revisados por pares sobre IA em diagnóstico e tratamento, para separar promessa de resultado medido.'
    ],
    ['NEJM AI', 'NEJM AI', 'https://ai.nejm.org/', 'Revista mensal que publica ensaios clínicos com IA, o teste mais exigente antes de uma ferramenta chegar ao paciente.'],
    [
      'Conselho Federal de Medicina',
      'Regras sobre uso da IA na medicina',
      'https://portal.cfm.org.br/noticias/regras-sobre-uso-da-ia-na-medicina-entram-em-vigor-no-dia-26-de-agosto',
      'O que mudou no consultório brasileiro desde agosto de 2026, em português.'
    ],
    [
      'Pesquisa FAPESP',
      'A inteligência artificial chega à saúde',
      'https://revistapesquisa.fapesp.br/a-inteligencia-artificial-chega-a-saude',
      'Reportagem em português sobre os usos no Brasil e o que ainda falta resolver.'
    ]
  ],
  'm6-desafio': [
    [
      'Anthropic',
      'Interactive prompt engineering tutorial',
      'https://github.com/anthropics/prompt-eng-interactive-tutorial',
      'Nove capítulos com exercício e gabarito; os exemplos citam modelos antigos, e as técnicas continuam servindo.'
    ],
    [
      'OpenAI Academy',
      'Learning resources',
      'https://academy.openai.com/',
      'Cursos gratuitos separados por perfil, com aulas ao vivo e selo para quem conclui.'
    ]
  ],
  'm6-mural': [
    [
      'MIT Technology Review',
      'Artificial intelligence',
      'https://www.technologyreview.com/topic/artificial-intelligence/',
      'Reportagens sobre o que está por trás dos anúncios, para acompanhar o assunto sem depender de manchete.'
    ],
    [
      'Google DeepMind',
      'AlphaFold',
      'https://deepmind.google/science/alphafold/',
      'O programa que previu a forma de quase todas as proteínas conhecidas e rendeu o Nobel de Química de 2024.'
    ]
  ]
};
