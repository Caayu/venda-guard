import localFont from 'next/font/local'

// Fontes servidas pela própria aplicação (sem requisições a terceiros), subconjunto
// latino (cobre o português) e eixo de peso variável. Licença: SIL OFL 1.1 — ver os
// arquivos OFL-*.txt nesta pasta. Origem: pacotes @fontsource-variable 5.3.0.

/** Títulos, números de destaque e wordmark. */
export const funnelDisplay = localFont({
  src: './funnel-display-latin-wght-normal.woff2',
  weight: '300 800',
  display: 'swap',
  variable: '--font-funnel-display',
})

/** Texto corrido e interface. */
export const funnelSans = localFont({
  src: './funnel-sans-latin-wght-normal.woff2',
  weight: '300 800',
  display: 'swap',
  variable: '--font-funnel-sans',
})

/**
 * Somente para conteúdo que é código: URLs, identificadores, seletores, códigos HTTP.
 * Não é pré-carregada: a página pública não a utiliza.
 */
export const redHatMono = localFont({
  src: './red-hat-mono-latin-wght-normal.woff2',
  weight: '300 700',
  display: 'swap',
  preload: false,
  variable: '--font-red-hat-mono',
})
