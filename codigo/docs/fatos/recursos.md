# Fatos conferidos: Central de Recursos e fontes

Cada linha traz a frase que o curso usa, onde ela foi conferida e como. "Testado" quer dizer que o comando rodou de verdade, em uma configuração isolada do Claude Code 2.1.357.

## Plugins no Claude Code

- Registrar uma coleção: `claude plugin marketplace add <dono>/<repositório>`. Pode ser repetido sem erro. Testado. https://code.claude.com/docs/en/plugins/install
- Instalar: `claude plugin install <nome>@<coleção>`. Testado com skill-creator, commit-commands, playwright e context7 (`@claude-plugins-official`), document-skills (`@anthropic-agent-skills`) e productivity (`@knowledge-work-plugins`).
- Remover: `claude plugin uninstall <nome>`. Testado. Em sessão aberta, `/reload-plugins` carrega o que mudou. https://code.claude.com/docs/en/plugins/install
- A IA não digita `/plugin` nem `/reload-plugins`: quem digita é a pessoa. O comando `claude plugin install` a IA consegue rodar no terminal.
- No aplicativo para computador: botão +, "Add plugins" ou "Plugins" e depois "Browse plugins". https://code.claude.com/docs/en/plugins/install

## Plugins e skills no aplicativo do Claude

- Plugins se adicionam em https://claude.ai/customize/plugins. O chat ignora partes que rodam no computador; o Cowork e o Claude Code carregam. https://claude.com/docs/plugins/overview e https://claude.com/docs/plugins/platform-support
- Skills se guardam em https://claude.ai/customize/skills/yours, Add, Upload skill. Aceita ZIP, `.skill` ou um único `.md` com name e description. https://claude.com/docs/skills/how-to
- `name` tem até 64 caracteres (minúsculas, números e hífens) e `description`, até 1.024. https://claude.com/docs/skills/overview
- No Claude Code, a skill pessoal fica em `~/.claude/skills/<nome>/SKILL.md` e é chamada com `/<nome>`. https://code.claude.com/docs/en/skills
- Criação de arquivos se liga em https://claude.ai/settings/capabilities, com o nome "Code execution and file creation" ou "Create and edit files". Skills de Word, Excel, PowerPoint e PDF já vêm no aplicativo. https://support.claude.com/en/articles/12512180-using-skills-in-claude

## Cada plugin

- skill-creator: Anthropic. https://claude.com/marketplace/plugins/skill-creator
- commit-commands: Anthropic. Comandos `/commit-commands:commit` e `commit-push-pr`; pede Git. https://claude.com/marketplace/plugins/commit-commands
- playwright: Microsoft. Pede Node.js 20 ou mais novo e guarda os logins feitos no navegador que abre. https://github.com/microsoft/playwright-mcp
- A aba Code do aplicativo para computador já tem navegador próprio. https://code.claude.com/docs/en/desktop
- context7: Upstash. As consultas vão para mcp.context7.com. https://claude.com/marketplace/plugins/context7
- document-skills: Anthropic. https://github.com/anthropics/skills
- productivity: Anthropic. Comando `/productivity:start`; cria TASKS.md, CLAUDE.md, dashboard.html e a pasta memory. https://github.com/anthropics/knowledge-work-plugins/tree/main/productivity
- Atenção: o README de https://github.com/anthropics/claude-plugins-official avisa que a coleção vai ficar só com plugins da Anthropic. Playwright e context7 podem sair dela; conferir de tempos em tempos.

## Conectores (MCP)

- Endereço para adicionar: https://claude.ai/customize/connectors. Para desligar: https://claude.ai/customize/connectors/yours. O conector da conta aparece também no Claude Code. https://claude.com/docs/connectors/getting-started
- Só no Claude Code: `claude mcp add --transport http notion https://mcp.notion.com/mcp` e login por `/mcp`. Comando testado; o login não. https://code.claude.com/docs/en/mcp

## Outros

- 190 é emergência policial e 180 atende violência contra a mulher, de graça e 24 horas. https://www.gov.br/pt-br/servicos/denunciar-e-buscar-ajuda-a-vitimas-de-violencia-contra-mulheres
- Sinais de texto de IA: adaptados de https://github.com/blader/humanizer e do humanizer-pt, ambos com licença MIT.

## Fontes das lições

Abertas direto: documentação da Anthropic e do Claude Code, GitHub. As outras foram conferidas por resultado de busca, porque a rede desta sessão não abre os sites.

- A antiga Prompt library da Anthropic passou a levar a uma página de boas práticas. O link agora é https://code.claude.com/docs/en/prompt-library
- "Extended thinking" está marcado como recurso legado, trocado por adaptive thinking. https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking
- A página de modelos compara preço, latência e janela de contexto. https://platform.claude.com/docs/en/about-claude/models/overview
- A introdução do MCP usa a comparação com a porta USB-C. https://modelcontextprotocol.io/introduction
- O tutorial interativo de prompts tem nove capítulos e avisa que será arquivado a partir de 21/12/2026. https://github.com/anthropics/prompt-eng-interactive-tutorial
- Não localizado em busca: https://mitsloan.mit.edu/ideas-made-to-matter/how-to-get-most-out-generative-ai. Se estiver fora do ar, este artigo da mesma escola existe e cobre o tema: https://mitsloan.mit.edu/ideas-made-to-matter/10-levers-shaping-generative-ai-truly-improves-worker-performance
- Não aberto nem confirmado: https://www.perplexity.ai/hub/faq/what-is-perplexity
