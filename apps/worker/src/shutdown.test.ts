import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createLogger, type Logger } from './logger.ts'
import { createShutdownHandler } from './shutdown.ts'

interface LogRecord {
  level: string
  message: string
  [field: string]: unknown
}

function createRecordingLogger(): { logger: Logger; records: LogRecord[] } {
  const records: LogRecord[] = []
  const logger = createLogger((line) => {
    records.push(JSON.parse(line) as LogRecord)
  })
  return { logger, records }
}

describe('createShutdownHandler', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('executa o cleanup e encerra com código 0', async () => {
    const { logger, records } = createRecordingLogger()
    const cleanup = vi.fn(() => Promise.resolve())
    const exit = vi.fn()
    const shutdown = createShutdownHandler({ cleanup, timeoutMs: 5_000, logger, exit })

    await shutdown('SIGTERM')

    expect(cleanup).toHaveBeenCalledOnce()
    expect(exit).toHaveBeenCalledExactlyOnceWith(0)
    expect(records.map((record) => record.message)).toEqual([
      'encerramento iniciado',
      'encerramento concluído',
    ])
    expect(vi.getTimerCount()).toBe(0)
  })

  it('só encerra depois que o cleanup termina', async () => {
    const { logger } = createRecordingLogger()
    const exit = vi.fn()
    let finishCleanup: () => void = () => undefined
    const cleanup = () =>
      new Promise<void>((resolve) => {
        finishCleanup = resolve
      })
    const shutdown = createShutdownHandler({ cleanup, timeoutMs: 5_000, logger, exit })

    const pending = shutdown('SIGTERM')
    await vi.advanceTimersByTimeAsync(1_000)
    expect(exit).not.toHaveBeenCalled()

    finishCleanup()
    await pending
    expect(exit).toHaveBeenCalledExactlyOnceWith(0)
  })

  it('encerra com código 1 quando o cleanup falha', async () => {
    const { logger, records } = createRecordingLogger()
    const exit = vi.fn()
    const shutdown = createShutdownHandler({
      cleanup: () => Promise.reject(new Error('conexão recusada')),
      timeoutMs: 5_000,
      logger,
      exit,
    })

    await shutdown('SIGTERM')

    expect(exit).toHaveBeenCalledExactlyOnceWith(1)
    expect(records.at(-1)).toMatchObject({
      level: 'error',
      message: 'falha durante o encerramento',
      error: 'conexão recusada',
    })
  })

  it('registra a causa mesmo quando o cleanup rejeita com um valor que não é Error', async () => {
    const { logger, records } = createRecordingLogger()
    const exit = vi.fn()
    const shutdown = createShutdownHandler({
      // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- simula biblioteca de terceiros que rejeita com string
      cleanup: () => Promise.reject('fila indisponível'),
      timeoutMs: 5_000,
      logger,
      exit,
    })

    await shutdown('SIGTERM')

    expect(exit).toHaveBeenCalledExactlyOnceWith(1)
    expect(records.at(-1)).toMatchObject({ level: 'error', error: 'fila indisponível' })
  })

  it('encerra com código 1 quando o cleanup excede o prazo', async () => {
    const { logger, records } = createRecordingLogger()
    const exit = vi.fn()
    const shutdown = createShutdownHandler({
      cleanup: () => new Promise<void>(() => undefined),
      timeoutMs: 5_000,
      logger,
      exit,
    })

    const pending = shutdown('SIGTERM')
    await vi.advanceTimersByTimeAsync(4_999)
    expect(exit).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    await pending

    expect(exit).toHaveBeenCalledExactlyOnceWith(1)
    expect(records.at(-1)).toMatchObject({
      level: 'error',
      message: 'prazo de encerramento excedido',
    })
  })

  it('ignora sinais repetidos enquanto o encerramento está em andamento', async () => {
    const { logger, records } = createRecordingLogger()
    const cleanup = vi.fn(() => Promise.resolve())
    const exit = vi.fn()
    const shutdown = createShutdownHandler({ cleanup, timeoutMs: 5_000, logger, exit })

    await Promise.all([shutdown('SIGTERM'), shutdown('SIGINT')])

    expect(cleanup).toHaveBeenCalledOnce()
    expect(exit).toHaveBeenCalledOnce()
    expect(records).toContainEqual(
      expect.objectContaining({ level: 'warn', signal: 'SIGINT' }) as unknown,
    )
  })
})

describe('createLogger', () => {
  it('emite uma linha JSON por evento com nível, mensagem, horário e campos', () => {
    const lines: string[] = []
    const logger = createLogger(
      (line) => lines.push(line),
      () => new Date('2026-12-01T12:00:00.000Z'),
    )

    logger.info('worker iniciado', { pid: 42 })

    expect(lines).toHaveLength(1)
    expect(JSON.parse(lines[0] ?? '')).toEqual({
      pid: 42,
      time: '2026-12-01T12:00:00.000Z',
      level: 'info',
      message: 'worker iniciado',
    })
  })

  it('não permite que campos extras sobrescrevam nível, mensagem ou horário', () => {
    const lines: string[] = []
    const logger = createLogger((line) => lines.push(line))

    logger.error('falha real', { level: 'info', message: 'forjada' })

    expect(JSON.parse(lines[0] ?? '')).toMatchObject({ level: 'error', message: 'falha real' })
  })
})
