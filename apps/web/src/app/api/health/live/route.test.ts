import { describe, expect, it } from 'vitest'

import { GET } from './route'

describe('GET /api/health/live', () => {
  it('responde 200 com o estado do processo', async () => {
    const response = GET()

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('application/json')
    await expect(response.json()).resolves.toEqual({ status: 'ok' })
  })

  it('proíbe cache, para que a resposta sempre reflita o processo atual', () => {
    expect(GET().headers.get('cache-control')).toBe('no-store')
  })

  it('não expõe nada além do estado', async () => {
    const body: unknown = await GET().json()

    expect(Object.keys(body as object)).toEqual(['status'])
  })
})
