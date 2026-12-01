import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
})

// Fora da condição `react-server` (isto é, em qualquer bundle que não seja de
// servidor), o pacote `server-only` lança ao ser importado. É esse mecanismo que
// impede `env/server` de ser incluído em código client-side.
it('env/server recusa ser carregado fora de um ambiente de servidor', async () => {
  // Configuração válida: a única causa possível de falha é a guarda `server-only`.
  vi.stubEnv('DATABASE_URL', 'postgresql://app:senha@db.internal:5432/vendaguard')

  await expect(import('./server')).rejects.toThrow(/Client Component/)
})
