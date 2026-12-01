# Skills do projeto

Skills de terceiros copiadas para o repositório (escopo de projeto do Claude Code), fixadas em um
commit específico e revisadas antes da inclusão. O conteúdo é idêntico à origem — não edite os
arquivos; para atualizar, substitua a pasta inteira por uma versão mais nova e atualize esta tabela.

| Skill                         | Origem                                                                                     | Commit                                     | Licença    | Uso previsto                             |
| ----------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------ | ---------- | ---------------------------------------- |
| `vercel-react-best-practices` | `vercel-labs/agent-skills` → `skills/react-best-practices`                                 | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | MIT        | Código React/Next.js em todas as etapas  |
| `web-design-guidelines`       | `vercel-labs/agent-skills` → `skills/web-design-guidelines`                                | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | MIT        | Revisão de UI e acessibilidade (02–04+)  |
| `frontend-design`             | `anthropics/claude-plugins-official` → `plugins/frontend-design/skills/frontend-design`    | `30202c767cfaf325212b3921ab484f83adaec850` | Apache-2.0 | Identidade visual e design system (02–04) |

Incluídas em 2026-12-01.

## Verificação de procedência

- Os dois repositórios pertencem às organizações oficiais `vercel-labs` e `anthropics` no GitHub.
- `web-design-guidelines/references/command.md` confere com o SHA-256 declarado pela própria skill
  (`d246b026…e0234`), que por sua vez aponta para `vercel-labs/web-interface-guidelines@434b7f9`.
- Nenhuma das três skills contém scripts executáveis; são apenas instruções em Markdown.
- O caminho citado originalmente para a skill da Anthropic
  (`anthropics/claude-code/plugins/frontend-design`) não existe mais: os plugins foram movidos
  para `anthropics/claude-plugins-official`.

## Skills avaliadas e não incluídas

`composition-patterns`, `react-view-transitions`, `writing-guidelines`, `react-native-skills`,
`vercel-optimize`, `deploy-to-vercel` e `vercel-cli-with-tokens` (todas de `vercel-labs/agent-skills`)
não têm uso nesta etapa. Reavaliar `composition-patterns` na Etapa 03 (design system).
