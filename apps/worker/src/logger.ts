export type LogLevel = 'info' | 'warn' | 'error'

export interface Logger {
  info(message: string, fields?: Readonly<Record<string, unknown>>): void
  warn(message: string, fields?: Readonly<Record<string, unknown>>): void
  error(message: string, fields?: Readonly<Record<string, unknown>>): void
}

export type LogSink = (line: string) => void

/** Logger estruturado mínimo: uma linha JSON por evento. */
export function createLogger(sink: LogSink, now: () => Date = () => new Date()): Logger {
  const write = (
    level: LogLevel,
    message: string,
    fields: Readonly<Record<string, unknown>> = {},
  ): void => {
    sink(JSON.stringify({ ...fields, time: now().toISOString(), level, message }))
  }

  return {
    info: (message, fields) => {
      write('info', message, fields)
    },
    warn: (message, fields) => {
      write('warn', message, fields)
    },
    error: (message, fields) => {
      write('error', message, fields)
    },
  }
}
