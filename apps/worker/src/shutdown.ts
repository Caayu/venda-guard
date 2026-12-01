import type { Logger } from './logger.ts'

export interface ShutdownOptions {
  /** Libera recursos (conexões, consumidores de fila). Deve ser idempotente. */
  readonly cleanup: () => Promise<void>
  /** Prazo máximo para `cleanup`; excedido, o processo encerra com erro. */
  readonly timeoutMs: number
  readonly logger: Logger
  /** Encerra o processo. Injetado para permitir testes sem matar o runner. */
  readonly exit: (code: number) => void
}

export type ShutdownHandler = (signal: string) => Promise<void>

/**
 * Cria o tratador de encerramento gracioso.
 *
 * - Sucesso do cleanup dentro do prazo: código 0.
 * - Falha ou estouro de prazo: código 1 (o orquestrador deve tratar como erro).
 * - Sinais repetidos durante o encerramento são ignorados.
 */
export function createShutdownHandler(options: ShutdownOptions): ShutdownHandler {
  const { cleanup, timeoutMs, logger, exit } = options
  let shuttingDown = false

  return async (signal) => {
    if (shuttingDown) {
      logger.warn('encerramento já em andamento; sinal ignorado', { signal })
      return
    }
    shuttingDown = true
    logger.info('encerramento iniciado', { signal, timeoutMs })

    let timer: NodeJS.Timeout | undefined
    const deadline = new Promise<'timeout'>((resolve) => {
      timer = setTimeout(() => {
        resolve('timeout')
      }, timeoutMs)
    })

    try {
      const outcome = await Promise.race([cleanup().then(() => 'done' as const), deadline])
      if (outcome === 'timeout') {
        logger.error('prazo de encerramento excedido', { signal, timeoutMs })
        exit(1)
        return
      }
      logger.info('encerramento concluído', { signal })
      exit(0)
    } catch (error) {
      logger.error('falha durante o encerramento', {
        signal,
        error: error instanceof Error ? error.message : String(error),
      })
      exit(1)
    } finally {
      clearTimeout(timer)
    }
  }
}
