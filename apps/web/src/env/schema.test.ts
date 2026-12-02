import { EnvValidationError, parseEnv } from '@vendaguard/config'
import { describe, expect, it } from 'vitest'

import { publicEnvSchema, serverEnvSchema } from './schema'

const fullEnvironment = {
  NODE_ENV: 'production',
  NEXT_PUBLIC_APP_URL: 'https://vendaguard.example',
  DATABASE_URL: 'postgresql://app:senha-privada@db.internal:5432/vendaguard',
}

describe('configuração pública da web', () => {
  it('aceita uma URL http(s) válida', () => {
    const env = parseEnv('web:public', publicEnvSchema, fullEnvironment)

    expect(env.NEXT_PUBLIC_APP_URL).toBe('https://vendaguard.example')
  })

  it('nunca carrega variáveis privadas, mesmo quando presentes no ambiente', () => {
    const env = parseEnv('web:public', publicEnvSchema, fullEnvironment)

    expect(Object.keys(env)).toEqual(['NEXT_PUBLIC_APP_URL'])
    expect(JSON.stringify(env)).not.toContain('senha-privada')
  })

  it('rejeita a ausência de NEXT_PUBLIC_APP_URL', () => {
    expect(() => parseEnv('web:public', publicEnvSchema, {})).toThrow(EnvValidationError)
  })

  it('rejeita URL com protocolo não http(s)', () => {
    expect(() =>
      parseEnv('web:public', publicEnvSchema, { NEXT_PUBLIC_APP_URL: 'javascript:alert(1)' }),
    ).toThrow(/NEXT_PUBLIC_APP_URL: deve ser uma URL http\(s\) válida/)
  })
})

describe('configuração privada da web', () => {
  it('aceita um ambiente válido', () => {
    expect(parseEnv('web:server', serverEnvSchema, fullEnvironment)).toEqual({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://app:senha-privada@db.internal:5432/vendaguard',
      DESIGN_GALLERY: 'disabled',
    })
  })

  it('aceita somente enabled ou disabled para DESIGN_GALLERY', () => {
    expect(
      parseEnv('web:server', serverEnvSchema, { ...fullEnvironment, DESIGN_GALLERY: 'enabled' })
        .DESIGN_GALLERY,
    ).toBe('enabled')
    expect(() =>
      parseEnv('web:server', serverEnvSchema, { ...fullEnvironment, DESIGN_GALLERY: 'true' }),
    ).toThrow(/DESIGN_GALLERY: deve ser enabled ou disabled/)
  })

  it('rejeita a ausência de DATABASE_URL', () => {
    expect(() => parseEnv('web:server', serverEnvSchema, { NODE_ENV: 'production' })).toThrow(
      /DATABASE_URL: obrigatória, mas ausente ou vazia/,
    )
  })

  it('rejeita DATABASE_URL que não seja PostgreSQL', () => {
    expect(() =>
      parseEnv('web:server', serverEnvSchema, { DATABASE_URL: 'mysql://root@localhost/app' }),
    ).toThrow(/DATABASE_URL: deve ser uma URL postgresql:\/\/ válida/)
  })

  it('rejeita NODE_ENV fora dos valores conhecidos', () => {
    expect(() =>
      parseEnv('web:server', serverEnvSchema, { ...fullEnvironment, NODE_ENV: 'staging' }),
    ).toThrow(/NODE_ENV: deve ser development, test ou production/)
  })
})
