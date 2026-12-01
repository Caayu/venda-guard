// Liveness: responde apenas "o processo está de pé e atendendo HTTP".
// Não consulta banco, Redis nem qualquer dependência — isso caberá a um
// endpoint de readiness quando essas dependências forem de fato utilizadas.
// A resposta é deliberadamente mínima: nada de versão, ambiente ou configuração.

export const dynamic = 'force-dynamic'

export function GET(): Response {
  return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } })
}
