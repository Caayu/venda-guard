import type { Page } from '@playwright/test'

/**
 * Registra tudo o que indica um carregamento defeituoso: erros e avisos do
 * console, exceções não tratadas, requisições que falharam e respostas HTTP
 * com status de erro. Deve ser chamado antes da navegação.
 */
export function trackPageIssues(page: Page): string[] {
  const issues: string[] = []

  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') {
      issues.push(`console.${message.type()}: ${message.text()}`)
    }
  })
  page.on('pageerror', (error) => {
    issues.push(`pageerror: ${error.message}`)
  })
  page.on('requestfailed', (request) => {
    issues.push(
      `requestfailed: ${request.method()} ${request.url()} (${request.failure()?.errorText ?? 'sem detalhe'})`,
    )
  })
  page.on('response', (response) => {
    if (response.status() >= 400) {
      issues.push(`http ${String(response.status())}: ${response.url()}`)
    }
  })

  return issues
}
