/* Cursos gratuitos de IA que emitem certificado ou selo sem cobrar. Aparecem na aba Fontes (#cursos).
   Só entra curso com as duas coisas escritas na página oficial: aula gratuita e comprovante gratuito.
   Ao revisar, abra cada link: inscrição aberta, preço e certificado mudam. Atualize CURSOS_EM. */
const CURSOS_EM = '23 de dezembro de 2026';
const CURSO_TEMA = {
  basico: 'Começar do zero',
  trabalho: 'Trabalho e negócios',
  estudo: 'Estudo e ensino',
  publico: 'Serviço público',
  areas: 'Direito, justiça e outras áreas',
  codigo: 'Programação e dados'
};
const CURSOS = (() => {
  const EV = 'https://www.ev.org.br/cursos/',
    GOV = 'https://www.escolavirtual.gov.br/curso/',
    CL = 'https://academy.claude.com/courses/',
    HP = 'https://www.life-global.org/course/',
    KG = 'https://www.kaggle.com/learn/',
    CC = 'https://cognitiveclass.ai/courses/',
    IBM = 'https://skills.yourlearning.ibm.com/activity/';
  /* quem oferece: [nome, idioma, comprovante, condição para receber] */
  const Q = {
    ev: ['Fundação Bradesco', 'pt', 'Certificado', 'Pede 70% na avaliação final.'],
    gov: ['Escola Virtual de Governo (Enap)', 'pt', 'Certificado', ''],
    cl: ['Claude Academy, da Anthropic', 'en', 'Selo digital', 'Pede conta grátis no Claude e aprovação nos testes.'],
    hp: ['HP LIFE', 'en', 'Certificado', ''],
    kg: ['Kaggle Learn', 'en', 'Certificado', ''],
    cc: ['Cognitive Class, da IBM', 'en', 'Certificado', ''],
    ibm: ['IBM SkillsBuild', 'pt', 'Selo digital', ''],
    ibme: ['IBM SkillsBuild', 'en', 'Selo digital', ''],
    hf: ['Hugging Face', 'en', 'Certificado', ''],
    sy: ['Saylor University', 'en', 'Certificado', 'Pede aprovação na prova final.'],
    hv: ['Universidade Harvard', 'en', 'Certificado', 'Pede 70% em cada projeto. O certificado grátis é o do CS50; o da edX é pago.'],
    hel: ['Universidade de Helsinque e MinnaLearn', 'en', 'Certificado', 'O certificado grátis é o deste curso. O do Building AI é pago.']
  };
  /* tema, quem, título, horas, link, o que se aprende */
  return [
    ['basico', 'ev', 'FluêncIA em Inteligência Artificial', 4, EV + 'fluencia', 'O que é IA generativa e onde ela entra no dia a dia. Bom primeiro curso.'],
    ['basico', 'ev', 'Ética na Era da IA', 2, EV + 'etica_IA', 'O que muda nas escolhas de quem usa e de quem cria sistemas de IA.'],
    ['basico', 'gov', 'Inteligência Artificial Generativa', 2, GOV + 1091, 'Diferença entre IA e IA generativa, com texto e imagem. Feito pela Microsoft.'],
    ['basico', 'gov', 'A História da IA', 2, GOV + 1088, 'De sistemas inteligentes a deep learning, em ordem. Feito pela Microsoft.'],
    ['basico', 'gov', 'Ética em IA', 2, GOV + 1090, 'Uso responsável, impacto social e acessibilidade. Feito pela Microsoft.'],
    ['basico', 'gov', 'Como escrever bons prompts com Copilot', 2, GOV + 1544, 'Instruções claras para texto, análise e código no Copilot.'],
    ['basico', 'ibm', 'Letramento em IA', 4, IBM + 'PLAN-1C903152880C?lang=pt-br', 'Como a IA funciona, benefícios, riscos e princípios éticos, sem jargão.'],
    ['basico', 'ibm', 'Introdução à IA Generativa', 3, IBM + 'PLAN-BAEFCCAAD520?lang=pt-br', 'Como máquinas criam texto, imagem e código a partir de exemplos.'],
    ['basico', 'ibm', 'Fundamentos de Inteligência Artificial', 10, IBM + 'PLAN-7913EE1DB030?lang=pt-br', 'Linguagem, visão, redes neurais, chatbots e ética, com mais fôlego.'],
    ['basico', 'hel', 'Introduction to AI (Elements of AI)', 0, 'https://course.elementsofai.com/', 'Busca, probabilidade e redes neurais com exercícios, sem programar.'],
    ['basico', 'cl', 'AI Fluency: Framework and foundations', 4, CL + 'ai-fluency-framework-foundations', 'O que delegar, como descrever, como avaliar e quem responde pelo resultado.'],
    ['basico', 'cl', 'AI capabilities and limitations', 3.5, CL + 'ai-capabilities-and-limitations', 'O que um modelo de linguagem consegue fazer e onde ele falha.'],
    ['basico', 'cl', 'Claude 101', 1.5, CL + 'claude-101', 'Primeiros passos no Claude, com uma avaliação no fim.'],
    ['basico', 'hp', 'AI for Beginners', 1, HP + '391-ai-for-beginners', 'Conceitos, papel dos dados, regras e tendências. Feito com a UNIDO, da ONU.'],
    ['basico', 'hp', 'Critical Thinking in the AI Era', 1, HP + '439-critical-thinking-in-the-ai-era', 'Como checar fontes e reconhecer desinformação feita com IA.'],
    ['basico', 'cc', 'Prompt Engineering for Everyone', 5, CC + 'prompt-engineering-for-everyone', 'Persona, entrevista e cadeia de raciocínio, com exercícios.'],

    ['trabalho', 'ev', 'IA para seu novo emprego: Do currículo à entrevista', 2, EV + 'iaempregos', 'IA para melhorar o currículo e treinar a entrevista.'],
    ['trabalho', 'ev', 'Inteligência Artificial para Pequenas e Médias Empresas', 4, EV + 'pmes', 'Onde a IA ajuda um negócio pequeno a trabalhar melhor.'],
    ['trabalho', 'ev', 'Inteligência Artificial para ONGs', 4, EV + 'ONGS', 'Usos para organizações sociais.'],
    ['trabalho', 'ev', 'Comunicação e Mobilização com IA', 2, EV + 'comunicacao_IA', 'Comunicação de organizações do Terceiro Setor com apoio de IA.'],
    ['trabalho', 'gov', 'FluêncIA Empreendedores', 3, GOV + 1400, 'Copilot para e-mails, fluxo de caixa e campanhas. Feito pela Microsoft.'],
    ['trabalho', 'gov', 'Empregabilidade com o Copilot', 2, GOV + 1414, 'Palavras-chave da vaga, currículo e preparo para entrevista.'],
    ['trabalho', 'gov', 'IA Generativo da Microsoft - Copilot', 2, GOV + 1167, 'Copilot no Teams, Outlook, Word, PowerPoint e Excel.'],
    ['trabalho', 'gov', 'Criando Agentes com Copilot Studio para Microsoft 365', 1, GOV + 1557, 'Um primeiro agente simples, sem experiência prévia.'],
    ['trabalho', 'cl', 'Introduction to Claude Cowork', 2.5, CL + 'introduction-to-claude-cowork', 'Como entregar tarefas inteiras ao Claude no computador.'],
    ['trabalho', 'cl', 'Introduction to Claude Tag', 2.5, CL + 'introduction-to-claude-tag', 'O Claude no Slack, em trabalho de equipe.'],
    ['trabalho', 'cl', 'Building effective human-agent teams', 0.75, CL + 'building-effective-human-agent-teams', 'Como dividir trabalho entre pessoas e agentes. Versão beta.'],
    ['trabalho', 'cl', 'AI Fluency for small businesses', 0, CL + 'ai-fluency-for-small-businesses', 'As quatro competências do curso de fluência em um negócio pequeno.'],
    ['trabalho', 'cl', 'AI Fluency for nonprofits', 0, CL + 'ai-fluency-for-nonprofits', 'O mesmo método, voltado a organizações sem fins lucrativos.'],
    ['trabalho', 'cl', 'AI Fluency for creative work', 0, CL + 'ai-fluency-for-creative-work', 'O mesmo método, para quem escreve, desenha e cria.'],
    ['trabalho', 'hp', 'AI for Business Professionals', 1, HP + '423-ai-for-business-professionals', 'Escolha de ferramentas, prompts e um plano para usar no trabalho.'],
    ['trabalho', 'ibme', 'Make Agentic AI Work for You', 4, 'https://ibm.biz/BdbsTC', 'O que são agentes e em que tarefas eles ajudam.'],
    ['trabalho', 'ibme', 'AI-Enabled Applications for Customer Service', 8, 'https://ibm.biz/Bde3Xp', 'Atendimento com IA e o desenho de uma conversa de chatbot.'],
    ['trabalho', 'ibme', 'Team Essentials for Designing AI Solutions', 3, 'https://ibm.biz/BdpXGU', 'Como uma equipe planeja uma solução com IA.'],

    ['estudo', 'ev', 'Inteligência Artificial para Estudantes', 4, EV + 'iaestudantes', 'IA como apoio para estudar.'],
    ['estudo', 'ev', 'Inteligência Artificial para Educadores', 4, EV + 'iaeduc', 'IA no planejamento e na sala de aula.'],
    ['estudo', 'gov', 'FluêncIA Estudantes', 2, GOV + 1422, 'Pesquisa, organização e treino para provas com o Copilot.'],
    ['estudo', 'gov', 'FluêncIA Educadores', 3, GOV + 1419, 'IA no ensino superior, com casos de uso em aula.'],
    ['estudo', 'gov', 'Como Produzir Cursos à Distância com Inteligência Artificial Generativa', 25, GOV + 1039, 'Produção de curso on-line com IA, do conteúdo à ética.'],
    ['estudo', 'cl', 'AI Fluency for students', 0, CL + 'ai-fluency-for-students', 'Como usar IA para aprender sem entregar o aprendizado a ela.'],
    ['estudo', 'cl', 'AI Fluency for educators', 0, CL + 'ai-fluency-for-educators', 'O método de fluência aplicado a quem ensina.'],

    ['publico', 'gov', 'Inteligência Artificial no Contexto do Serviço Público', 20, GOV + 377, 'Conceitos, tecnologias e problemas de organizações públicas.'],
    ['publico', 'gov', 'Desvendando a Inteligência Artificial na Administração Pública', 25, GOV + 810, 'Oportunidades, limites e casos no setor público.'],
    ['publico', 'gov', 'Liderança Estratégica com IA na Administração Pública', 30, GOV + 1498, 'IA para gestores: produtividade, equipes e planejamento.'],
    ['publico', 'gov', 'IA e Transformação Digital', 15, GOV + 1588, 'Dados, direitos, governança e serviços. Feito pela Universidade de Oxford.'],
    ['publico', 'gov', 'IA - Aplicações no Governo Federal', 8, GOV + 1395, 'Biometria, antifraude, previsão e linguagem. Feito pelo Serpro.'],
    ['publico', 'gov', 'Entenda como a IA afeta você e o seu governo', 4, GOV + 1437, 'Riscos, prevenção de danos e uso em cada cargo.'],
    ['publico', 'gov', 'Liderança em IA no governo', 4, GOV + 1432, 'Como preparar equipes para trabalhar com IA.'],
    ['publico', 'gov', 'Engenharia de prompt eficaz para servidores públicos', 2, GOV + 1439, 'Como montar e refinar prompts no trabalho público.'],
    ['publico', 'gov', 'IA e produtividade pessoal no serviço público', 2, GOV + 1560, 'SEI, documentos, atendimento e dados abertos.'],
    ['publico', 'gov', 'Fundamentos da IA no Contexto do Serviço Público', 1, GOV + 1559, 'Regulação, transparência e ética, em uma hora.'],

    ['areas', 'ev', 'IA para profissionais do Direito', 2, EV + 'IA_Direito', 'IA no trabalho jurídico.'],
    ['areas', 'ev', 'IA para Profissionais da Justiça', 2, EV + 'justica', 'Aplicações de IA para quem atua na Justiça.'],
    ['areas', 'gov', 'IA para profissionais do direito', 2, GOV + 1447, 'Jurisprudência, redação assistida e pesquisa legal.'],
    ['areas', 'gov', 'IA para Profissionais da Justiça', 2, GOV + 1449, 'Análise de documentos e apoio à decisão, com as implicações éticas.'],
    ['areas', 'gov', 'IA e o futuro dos sistemas de saúde', 5, GOV + 1442, 'Diagnóstico, assistência, riscos e regulamentação.'],
    ['areas', 'gov', 'IA e clima: contrapartidas e transformação', 4, GOV + 1446, 'A pegada ambiental da IA e o que ela resolve no clima.'],

    ['codigo', 'ev', 'AI-900 - Fundamentos de IA no Azure', 16, EV + 'AI900Azure', 'Fundamentos de IA na nuvem da Microsoft. A prova oficial da Microsoft é outra, e paga.'],
    ['codigo', 'ev', 'IA na Prática: Como Dados bem Estruturados fazem a Diferença', 2, EV + 'IA_pratica', 'Organização de dados para usar com IA, no Microsoft Fabric.'],
    ['codigo', 'gov', 'Visão Geral da IA no Azure', 4, GOV + 1304, 'Aprendizado de máquina e os serviços de IA do Azure.'],
    ['codigo', 'gov', 'Fundamentos da Visão Computacional - IA do Azure', 5, GOV + 1305, 'Imagens, rostos e leitura de texto em fotos.'],
    ['codigo', 'gov', 'Github Copilot', 8, GOV + 1374, 'Copilot no VS Code, com projetos em JavaScript.'],
    ['codigo', 'kg', 'Intro to Programming', 0, KG + 'intro-to-programming', 'Para quem nunca programou. Abre caminho para os outros da Kaggle.'],
    ['codigo', 'kg', 'Python', 0, KG + 'python', 'A linguagem mais usada em IA, em lições curtas.'],
    ['codigo', 'kg', 'Pandas', 0, KG + 'pandas', 'Tabelas e dados em Python.'],
    ['codigo', 'kg', 'Intro to Machine Learning', 0, KG + 'intro-to-machine-learning', 'Os primeiros modelos de previsão, feitos por você.'],
    ['codigo', 'hv', "CS50's Introduction to Artificial Intelligence with Python", 0, 'https://cs50.harvard.edu/ai/', 'Busca, otimização, aprendizado e linguagem, com projetos. Pede Python.'],
    ['codigo', 'hf', 'AI Agents Course', 0, 'https://huggingface.co/learn/agents-course/unit0/introduction', 'Agentes do conceito ao projeto final. Pede Python.'],
    ['codigo', 'hf', 'MCP Course', 0, 'https://huggingface.co/learn/mcp-course/unit0/introduction', 'O protocolo que liga modelos a ferramentas, com projetos.'],
    ['codigo', 'sy', 'CS205: Building with Artificial Intelligence', 48, 'https://learn.saylor.org/course/cs205', 'Agentes, modelos e algoritmos de busca, em ritmo de faculdade.'],
    ['codigo', 'sy', 'CS207: Fundamentals of Machine Learning', 19, 'https://learn.saylor.org/course/cs207', 'Fundamentos de aprendizado de máquina.'],
    ['codigo', 'cc', 'Deep Learning Fundamentals', 0, CC + 'introduction-deep-learning', 'O que são redes profundas e quando usar cada tipo.'],
    ['codigo', 'cl', 'Claude Code 101', 1.5, CL + 'claude-code-101', 'Programar com o Claude no terminal, do começo.'],
    ['codigo', 'cl', 'Claude Code in action', 1, CL + 'claude-code-in-action', 'O Claude Code em um projeto de verdade.'],
    ['codigo', 'cl', 'Claude Platform 101', 1.5, CL + 'claude-platform-101', 'Primeira chamada à API e o que vem depois.'],
    ['codigo', 'cl', 'Building with the Claude API', 9, CL + 'building-with-the-claude-api', 'O curso mais completo sobre a API, com oito testes.'],
    ['codigo', 'cl', 'Tool use with the Messages API', 1.5, CL + 'tool-use-with-the-messages-api', 'Como dar ferramentas ao modelo.'],
    ['codigo', 'cl', 'Give Claude the right context', 2, CL + 'give-claude-the-right-context', 'O que pôr no contexto, e o que deixar fora.'],
    ['codigo', 'cl', 'Introduction to evals', 1, CL + 'introduction-to-evals', 'Como medir se uma mudança melhorou o resultado.'],
    ['codigo', 'cl', 'Introduction to Model Context Protocol', 1, CL + 'introduction-to-model-context-protocol', 'O MCP, por dentro e em uso.'],
    ['codigo', 'cl', 'Build an MCP server', 2.5, CL + 'build-an-mcp-server', 'Um servidor MCP do zero.'],
    ['codigo', 'cl', 'Model Context Protocol: Advanced topics', 1.5, CL + 'model-context-protocol-advanced-topics', 'Para quem já fez o curso inicial de MCP.'],
    ['codigo', 'cl', 'AI Fluency for builders', 0, CL + 'ai-fluency-for-builders', 'O método de fluência para quem constrói produtos.'],
    ['codigo', 'cl', 'Claude with Amazon Bedrock', 8, CL + 'claude-with-amazon-bedrock', 'O Claude dentro da nuvem da Amazon.'],
    ['codigo', 'cl', 'Claude on Google Cloud', 8.5, CL + 'claude-with-google-cloud-s-vertex-ai', 'O Claude dentro da nuvem do Google.'],
    ['codigo', 'ibme', 'Craft Precise Prompts for AI Models', 4, 'https://ibm.biz/BdbkLm', 'Prompts com variáveis e modelos de pedido.'],
    ['codigo', 'ibme', 'Generative AI Essentials: Using LLMs to Work with Data', 4, 'https://ibm.biz/BdbsTG', 'Modelos de linguagem aplicados a dados.'],
    ['codigo', 'ibme', 'Retrieval-Augmented Generation for Enhanced AI Outputs', 4, 'https://ibm.biz/Bdb8TG', 'Respostas apoiadas em documentos, a técnica chamada RAG.'],
    ['codigo', 'ibme', 'AI Fundamentals: Language and Vision in AI', 9, 'https://ibm.biz/Bdb8w6', 'Como a IA processa linguagem e imagem.']
  ].map(([tema, q, t, horas, link, d]) => ({ tema, t, horas, link, d, quem: Q[q][0], lingua: Q[q][1], sai: Q[q][2], nota: Q[q][3] }));
})();

const duraCurso = n => (!n ? '' : n < 1 ? Math.round(n * 60) + ' min' : String(n).replace('.', ',') + ' h');
/* filtros guardados enquanto a página está aberta */
const FC = { lingua: '', tema: '', curto: false };
function painelCursos() {
  const cx = h('div.cursos'),
    conta = h('p.note', { 'aria-live': 'polite' }),
    chips = h('div.filtro');
  const chip = (t, on, muda) =>
    h('button.chip', { 'aria-pressed': String(on), onclick: e => { const i = [...chips.children].indexOf(e.currentTarget); muda(); S.tick(); pinta(); chips.children[i].focus({ preventScroll: true }); } }, t);
  const cartao = c =>
    h(
      'article.res.curso',
      h('div.hd', h('div', h('h3', { lang: c.lingua === 'en' ? 'en' : null }, c.t), h('p.quem', c.quem))),
      h('p', c.d, c.nota && h('small', c.nota)),
      h('div.tags', h('span', c.lingua === 'pt' ? 'Português' : 'Inglês'), c.horas ? h('span', duraCurso(c.horas)) : null, h('span', c.sai)),
      h('a.btn.sm', { href: c.link, target: '_blank', rel: 'noopener', 'aria-label': `Abrir a página oficial de ${c.t}, ${c.quem}` }, 'Abrir curso', h('span', { html: I.out }))
    );
  const pinta = () => {
    chips.replaceChildren(
      chip('Em português', FC.lingua === 'pt', () => (FC.lingua = FC.lingua === 'pt' ? '' : 'pt')),
      chip('Em inglês', FC.lingua === 'en', () => (FC.lingua = FC.lingua === 'en' ? '' : 'en')),
      chip('Até 2 horas', FC.curto, () => (FC.curto = !FC.curto)),
      ...Object.entries(CURSO_TEMA).map(([k, t]) => chip(t, FC.tema === k, () => (FC.tema = FC.tema === k ? '' : k)))
    );
    const l = CURSOS.filter(c => (!FC.lingua || c.lingua === FC.lingua) && (!FC.tema || c.tema === FC.tema) && (!FC.curto || (c.horas && c.horas <= 2)));
    conta.textContent = l.length === 1 ? '1 curso' : l.length + ' cursos';
    cx.replaceChildren(
      ...(l.length
        ? Object.entries(CURSO_TEMA).flatMap(([k, t]) => {
            const g = l.filter(c => c.tema === k);
            return g.length ? [h('h2.sec', t), h('div.grid', g.map(cartao))] : [];
          })
        : [h('div.empty', h('p', 'Nenhum curso com essa combinação.'), h('button.btn.sm', { onclick: () => { Object.assign(FC, { lingua: '', tema: '', curto: false }); pinta(); } }, 'Limpar filtros'))])
    );
  };
  pinta();
  return [
    h('p.note', `Aula e comprovante de graça, segundo a página oficial de cada curso em ${CURSOS_EM}. Alguns pedem cadastro.`),
    chips,
    conta,
    cx,
    h(
      'p.fact',
      { style: { marginTop: '18px' } },
      'Preço, inscrição e certificado podem mudar: confira na página antes de começar. Nos cursos da IBM SkillsBuild, a conferência foi no catálogo oficial. Selo digital é um comprovante com link, e não tem o mesmo peso de um diploma. O Toke não tem vínculo com nenhuma dessas instituições.'
    )
  ];
}
