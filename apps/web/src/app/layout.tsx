import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { publicEnv } from '@/env/public'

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
  themeColor: '#ffffff',
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="flex min-h-dvh flex-col bg-white text-slate-900 antialiased">
        <header className="border-b border-slate-200">
          <div className="mx-auto w-full max-w-3xl px-6 py-4">
            <span className="text-base font-semibold tracking-tight">VendaGuard</span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">{children}</main>
        <footer className="border-t border-slate-200">
          <div className="mx-auto w-full max-w-3xl px-6 py-4 text-sm text-slate-600">
            <p>VendaGuard — produto em desenvolvimento.</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
