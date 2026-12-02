import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { BrandLogo } from '@/components/brand/logo'
import { publicEnv } from '@/env/public'
import { funnelDisplay, funnelSans, redHatMono } from '@/fonts/fonts'

import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_APP_URL),
  applicationName: 'VendaGuard',
  title: {
    default: 'VendaGuard — monitoramento da capacidade de venda de lojas virtuais',
    template: '%s · VendaGuard',
  },
  description:
    'O VendaGuard monitora a jornada de compra de lojas virtuais e identifica problemas técnicos em páginas de produto, carrinho e checkout.',
  alternates: { canonical: '/' },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  // Igual a --color-canvas (metadata não aceita variáveis CSS).
  themeColor: '#f7f8f4',
}

const fontVariables = `${funnelDisplay.variable} ${funnelSans.variable} ${redHatMono.variable}`

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR" className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#conteudo"
          className="sr-only rounded-sm bg-action px-3 py-2 text-sm font-medium text-on-action focus-visible:not-sr-only focus-visible:fixed focus-visible:top-2 focus-visible:left-2 focus-visible:z-(--z-tooltip)"
        >
          Pular para o conteúdo
        </a>
        <header className="border-b border-line">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center px-5 sm:px-8">
            <Link href="/" className="-mx-1.5 flex items-center rounded-sm px-1.5 py-2.5">
              <BrandLogo className="h-5 w-auto" label={null} />
              <span className="sr-only">VendaGuard — página inicial</span>
            </Link>
          </div>
        </header>
        <main id="conteudo" className="flex-1">
          {children}
        </main>
        <footer className="border-t border-line">
          <div className="mx-auto w-full max-w-7xl px-5 py-6 text-sm text-ink-muted sm:px-8">
            <p>VendaGuard — produto em desenvolvimento.</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
