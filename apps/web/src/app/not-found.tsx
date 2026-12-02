import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Página não encontrada',
}

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight">Página não encontrada</h1>
        <p className="mt-4 text-md text-ink-muted">
          O endereço acessado não existe. Confira o link ou volte ao início.
        </p>
        <p className="mt-8">
          <Link
            href="/"
            className="font-medium text-ink-link underline decoration-line-strong underline-offset-4 transition-colors duration-(--duration-fast) hover:decoration-ink-link"
          >
            Voltar para a página inicial
          </Link>
        </p>
      </div>
    </div>
  )
}
