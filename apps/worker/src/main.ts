import { EnvValidationError } from '@vendaguard/config'

import { loadWorkerEnv, type WorkerEnv } from './env.ts'
import { createLogger } from './logger.ts'
import { createShutdownHandler } from './shutdown.ts'

const logger = createLogger((line) => {
  process.stdout.write(`${line}\n`)
})

function loadEnvOrExit(): WorkerEnv {
  try {
    return loadWorkerEnv(process.env)
  } catch (error) {
    if (error instanceof EnvValidationError) {
      logger.error('configuração inválida; worker não iniciado', { issues: error.issues })
      process.exit(1)
    }
    throw error
  }
}

const env = loadEnvOrExit()

// Ainda não há filas nem monitoramentos (Etapas 10 e 11). Este timer apenas
// mantém o processo vivo, ocupando o lugar dos futuros consumidores.
const idle = setInterval(() => undefined, 60_000)

const shutdown = createShutdownHandler({
  cleanup: () => {
    clearInterval(idle)
    return Promise.resolve()
  },
  timeoutMs: env.WORKER_SHUTDOWN_TIMEOUT_MS,
  logger,
  exit: (code) => {
    process.exit(code)
  },
})

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    void shutdown(signal)
  })
}

logger.info('worker iniciado', { nodeEnv: env.NODE_ENV, pid: process.pid })
