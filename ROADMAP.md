# Roadmap

O VendaGuard é desenvolvido em 20 etapas independentes. Cada etapa termina com um gate
quantitativo ([docs/quality/QUALITY_GATES.md](docs/quality/QUALITY_GATES.md)) e uma revisão; a
etapa seguinte só começa depois de um `PASS`. O estado atual está em
[IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).

| Nº  | Etapa                            | Versão alvo | Estado                                                      |
| --- | -------------------------------- | ----------- | ----------------------------------------------------------- |
| 01  | Fundação técnica e governança    | v0.1.0      | PASS                                                        |
| 02  | Identidade visual                | v0.3.1      | Aprovada pelo proprietário; CI do encerramento em andamento |
| 03  | Design system                    | v0.3.1      | Aprovada pelo proprietário; CI do encerramento em andamento |
| 04  | Landing page                     | —           | Não iniciada                                                |
| 05  | Motor do scanner                 | —           | Não iniciada                                                |
| 06  | Interface e conversão do scanner | —           | Não iniciada                                                |
| 07  | Autenticação                     | —           | Não iniciada                                                |
| 08  | Multi-tenancy                    | —           | Não iniciada                                                |
| 09  | Onboarding e lojas               | —           | Não iniciada                                                |
| 10  | Motor de monitoramento           | —           | Não iniciada                                                |
| 11  | Workers e filas                  | —           | Não iniciada                                                |
| 12  | Incidentes e evidências          | —           | Não iniciada                                                |
| 13  | Dashboard                        | —           | Não iniciada                                                |
| 14  | Notificações                     | —           | Não iniciada                                                |
| 15  | Assinaturas                      | —           | Não iniciada                                                |
| 16  | Auditoria de segurança           | —           | Não iniciada                                                |
| 17  | Performance                      | —           | Não iniciada                                                |
| 18  | Auditoria visual e UX            | —           | Não iniciada                                                |
| 19  | Infraestrutura de produção       | —           | Não iniciada                                                |
| 20  | Auditoria independente e release | —           | Não iniciada                                                |

## Gates obrigatórios já comprometidos para etapas futuras

Registrados na Etapa 01 para que não sejam esquecidos. Detalhes em
[docs/architecture/SECURITY.md](docs/architecture/SECURITY.md).

| Etapa   | Gate                                                                                                        |
| ------- | ----------------------------------------------------------------------------------------------------------- |
| 05 e 10 | Proteção contra SSRF em toda URL fornecida por cliente (resolução de DNS, IPs privados, redirecionamentos). |
| 05 e 10 | Navegador de monitoramento isolado: sem acesso à rede interna, ao banco ou a secrets.                       |
| 05 e 10 | Controle de egress do worker: somente destinos públicos permitidos.                                         |
| 07      | Política de cookies de sessão (`HttpOnly`, `Secure`, `SameSite`) e proteção contra CSRF.                    |
| 16      | Revisão da CSP: remover `'unsafe-inline'` de `script-src` (nonce ou hashes).                                |
| 17      | Latências de backend (P50/P95/P99) medidas em ambiente de benchmark documentado.                            |
