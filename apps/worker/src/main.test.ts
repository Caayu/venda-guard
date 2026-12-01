import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'
import { once } from 'node:events'
import path from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

// Testes de integração: executam o worker real como processo filho.

const workerDir = path.resolve(import.meta.dirname, '..')

const validEnv = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://worker:senha@127.0.0.1:5432/vendaguard',
  REDIS_URL: 'redis://:senha@127.0.0.1:6379',
  WORKER_SHUTDOWN_TIMEOUT_MS: '2000',
}

interface RunningWorker {
  child: ChildProcessWithoutNullStreams
  output: () => string
  waitForOutput: (text: string) => Promise<void>
}

const running = new Set<ChildProcessWithoutNullStreams>()

function startWorker(env: Record<string, string>): RunningWorker {
  const child = spawn(process.execPath, ['src/main.ts'], {
    cwd: workerDir,
    // Ambiente explícito: nada é herdado do `.env` local nem do shell.
    env: { ...env, SystemRoot: process.env['SystemRoot'] ?? '' },
    stdio: 'pipe',
  })
  running.add(child)

  let output = ''
  const listeners = new Set<() => void>()
  for (const stream of [child.stdout, child.stderr]) {
    stream.setEncoding('utf8')
    stream.on('data', (chunk: string) => {
      output += chunk
      for (const notify of listeners) notify()
    })
  }

  const waitForOutput = (text: string) =>
    new Promise<void>((resolve, reject) => {
      const check = () => {
        if (output.includes(text)) {
          listeners.delete(check)
          resolve()
        }
      }
      listeners.add(check)
      child.once('exit', (code) => {
        reject(
          new Error(`worker saiu (código ${String(code)}) antes de emitir "${text}":\n${output}`),
        )
      })
      check()
    })

  return { child, output: () => output, waitForOutput }
}

afterEach(() => {
  for (const child of running) {
    child.kill('SIGKILL')
  }
  running.clear()
})

describe('worker (processo real)', () => {
  it('inicia com configuração válida e permanece em execução', async () => {
    const worker = startWorker(validEnv)

    await worker.waitForOutput('worker iniciado')

    expect(worker.child.exitCode).toBeNull()
    expect(JSON.parse(worker.output().trim())).toMatchObject({
      level: 'info',
      message: 'worker iniciado',
      nodeEnv: 'test',
    })
  })

  it('recusa iniciar com configuração inválida, sem vazar valores', async () => {
    const secret = 'senha-que-nao-pode-vazar'
    const worker = startWorker({
      ...validEnv,
      DATABASE_URL: `mysql://root:${secret}@127.0.0.1/app`,
      REDIS_URL: '',
    })

    const [exitCode] = (await once(worker.child, 'exit')) as [number | null]

    expect(exitCode).toBe(1)
    expect(worker.output()).toContain('configuração inválida; worker não iniciado')
    expect(worker.output()).toContain('DATABASE_URL')
    expect(worker.output()).toContain('REDIS_URL')
    expect(worker.output()).not.toContain(secret)
    expect(worker.output()).not.toContain('worker iniciado')
  })

  // No Windows não existem sinais POSIX: `child.kill()` encerra o processo de
  // forma abrupta, sem acionar os handlers. O comportamento é coberto no Linux (CI).
  it.skipIf(process.platform === 'win32')(
    'encerra graciosamente com código 0 ao receber SIGTERM',
    async () => {
      const worker = startWorker(validEnv)
      await worker.waitForOutput('worker iniciado')

      worker.child.kill('SIGTERM')
      const [exitCode, signal] = (await once(worker.child, 'exit')) as [
        number | null,
        NodeJS.Signals | null,
      ]

      expect(signal).toBeNull()
      expect(exitCode).toBe(0)
      expect(worker.output()).toContain('encerramento iniciado')
      expect(worker.output()).toContain('encerramento concluído')
    },
  )
})
