# Segurança

Estado em v0.3.0 (Etapas 01 a 03). A aplicação ainda não tem autenticação, banco em uso, entrada de
usuário nem acesso a URLs externas. Este documento registra **apenas** o que está implementado e
o que está comprometido para etapas futuras. Não há alegação de proteção além do que está listado.

## Controles implementados

| Controle                       | Onde                             | Verificado por                                              |
| ------------------------------ | -------------------------------- | ----------------------------------------------------------- |
| Headers de segurança           | `apps/web/next.config.ts`        | `tests/e2e/server.spec.ts`                                  |
| Configuração validada no boot  | `packages/config`, módulos `env` | Testes unitários e de integração                            |
| Secrets inacessíveis ao client | `import 'server-only'`           | Teste unitário + falha de build comprovada manualmente      |
| Erros sem valores de variáveis | `EnvValidationError`             | Testes unitários (web, worker e package)                    |
| `process.env` restrito         | `eslint.config.mjs`              | `pnpm lint`                                                 |
| Liveness sem detalhes internos | `/api/health/live`               | Testes unitário e E2E                                       |
| Galeria interna não exposta    | `env/design-gallery-policy.ts`   | Testes unitários; E2E: 404 no servidor público              |
| Sem header `X-Powered-By`      | `poweredByHeader: false`         | `tests/e2e/server.spec.ts`                                  |
| `.env` fora do Git             | `.gitignore`                     | Revisão do índice do Git antes de cada commit               |
| Portas locais só em loopback   | `compose.yaml` (`127.0.0.1:`)    | Job `infra` da CI                                           |
| Supply chain                   | `pnpm-workspace.yaml`, lockfile  | `minimumReleaseAge` de 3 dias, versões exatas, `pnpm audit` |
| CI com permissão mínima        | `.github/workflows/ci.yml`       | `permissions: contents: read`; actions fixadas por SHA      |

### Headers enviados em todas as rotas

| Header                       | Valor                                                                   |
| ---------------------------- | ----------------------------------------------------------------------- |
| `Content-Security-Policy`    | ver abaixo                                                              |
| `Strict-Transport-Security`  | `max-age=63072000; includeSubDomains` (somente fora de desenvolvimento) |
| `X-Content-Type-Options`     | `nosniff`                                                               |
| `X-Frame-Options`            | `DENY`                                                                  |
| `Referrer-Policy`            | `strict-origin-when-cross-origin`                                       |
| `Cross-Origin-Opener-Policy` | `same-origin`                                                           |
| `Permissions-Policy`         | `camera=(), microphone=(), geolocation=(), payment=()`                  |

## Decisões

### Content Security Policy

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none';
base-uri 'self'; form-action 'self'; frame-ancestors 'none'
```

- **Limitação conhecida:** `script-src` permite `'unsafe-inline'`. O Next.js injeta scripts inline
  para hidratação; a alternativa recomendada (nonce por requisição) obriga todas as páginas a
  serem renderizadas dinamicamente, o que contraria a meta de páginas públicas estáticas. Com
  `'unsafe-inline'`, **a CSP atual não mitiga XSS por injeção de script inline**. Ela restringe
  origens de recursos, plugins, `<base>`, destino de formulários e enquadramento.
- Hoje não existe conteúdo gerado por usuário, então não há vetor de injeção conhecido. A
  decisão deve ser revista **antes** de qualquer página renderizar conteúdo de terceiros e, no
  máximo, na Etapa 16 (nonce nas rotas autenticadas e/ou hashes/SRI nas estáticas).
- Em desenvolvimento a política acrescenta `'unsafe-eval'`, exigido pelo React para depuração.
  O teste E2E garante que ele não aparece no build de produção.
- `upgrade-insecure-requests` não é usado: a aplicação não referencia recursos HTTP, e o HSTS
  cobre o transporte.

### Transporte seguro

- HSTS de dois anos com `includeSubDomains`. Sem `preload` até o domínio definitivo existir
  (preload é difícil de reverter).
- A terminação TLS e o redirecionamento HTTP→HTTPS ficam a cargo da plataforma de hospedagem
  (Etapa 19). A aplicação não os implementa.

### Cookies

A aplicação não define nenhum cookie nesta etapa. A política de sessão (`HttpOnly`, `Secure`,
`SameSite=Lax` ou mais restrito, prefixo `__Host-`) e a proteção contra CSRF são gate obrigatório
da Etapa 07.

### Ambientes

- **Desenvolvimento:** `.env` local com credenciais descartáveis de `.env.example`; serviços em
  containers acessíveis somente por `127.0.0.1`.
- **CI:** usa os mesmos valores descartáveis, declarados no workflow. Não há secrets configurados.
- **Produção:** ainda não existe. Secrets virão exclusivamente da plataforma (Etapa 19); nenhum
  arquivo `.env` é lido em produção.

### Galeria interna do design system

`/design-system` e todas as rotas abaixo dela só são servidas quando `NEXT_PUBLIC_APP_URL` é de
loopback **e** o servidor é de desenvolvimento ou `DESIGN_GALLERY=enabled`. A barreira
(`_gallery/access.ts`) é chamada no layout do segmento, que cobre qualquer rota futura, e em cada
página. Uma implantação com domínio real responde 404 mesmo que a variável seja ligada por engano.
Todas as rotas têm `robots: noindex` e só contêm dados demonstrativos. Verificado por testes
unitários (`design-gallery-policy.test.ts`, `design-gallery.test.ts`) e E2E: 404 com `noindex`
em cada rota no servidor configurado como público, inclusive para uma seção inexistente.

## Limitações atuais

- Sem autenticação, autorização, rate limiting ou proteção contra CSRF — não há o que proteger ainda.
- Sem readiness: o orquestrador não tem como saber se banco e Redis estão acessíveis.
- PostgreSQL 18 nativo e Memurai foram validados localmente, ambos restritos a loopback. O
  `compose.yaml` só é exercitado pela CI. Ver `IMPLEMENTATION_STATUS.md`.
- No PostgreSQL nativo, o papel da aplicação não é superusuário e não pode criar bancos nem
  papéis. A senha do superusuário fica fora do repositório (`%APPDATA%\postgresql\pgpass.conf`).
- O Prisma Postgres Local (`pnpm db:local`) abre um servidor HTTP auxiliar na porta 51213 em
  todas as interfaces, sem HTTPS e com credenciais fixas (`postgres`/`postgres`). É ferramenta
  de desenvolvimento: usar somente em redes confiáveis e nunca expor.
- Memurai e Redis via WSL, na instalação padrão, não exigem senha; a proteção é escutar somente
  em loopback. Não alterar o `bind` desses serviços.
- `pnpm audit` cobre apenas vulnerabilidades conhecidas e publicadas.

## Gates obrigatórios para etapas futuras

Nenhum código que acesse URLs fornecidas por clientes pode ser mesclado antes de os três
primeiros itens estarem implementados e testados.

| Requisito                | Etapas     | Critério mínimo                                                                                                                                                                                                  |
| ------------------------ | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Proteção contra SSRF     | 05, 10     | Validar esquema e porta; resolver DNS e bloquear IPs privados, loopback, link-local e metadados de nuvem; revalidar a cada redirecionamento; proteger contra DNS rebinding. Testes automatizados para cada caso. |
| Isolamento do navegador  | 05, 10     | O navegador de monitoramento roda sem acesso à rede interna, ao banco, ao Redis e a secrets; perfil descartável por execução; limites de tempo, memória e download.                                              |
| Controle de egress       | 05, 10, 19 | O worker só alcança destinos públicos; bloqueio aplicado na rede, não apenas no código.                                                                                                                          |
| Sessão e CSRF            | 07         | Cookies `HttpOnly`/`Secure`/`SameSite`; proteção contra CSRF em toda mutação.                                                                                                                                    |
| Isolamento entre tenants | 08         | Toda consulta filtrada por tenant; testes de acesso cruzado.                                                                                                                                                     |
| Revisão da CSP           | 16         | Remover `'unsafe-inline'` de `script-src`.                                                                                                                                                                       |
| Auditoria de segurança   | 16         | Revisão completa antes de qualquer release público.                                                                                                                                                              |
