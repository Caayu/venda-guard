/**
 * Executado uma vez na inicialização do servidor. Carregar a configuração
 * privada aqui faz o processo falhar no boot — e não na primeira requisição —
 * quando uma variável obrigatória está ausente ou inválida.
 */
export async function register(): Promise<void> {
  await import('./env/server')
}
