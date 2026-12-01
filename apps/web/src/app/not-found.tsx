import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Página não encontrada',
}

export default function NotFound() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight text-balance">Página não encontrada</h1>
      <p className="mt-4 text-lg text-slate-700">O endereço acessado não existe.</p>
      <p className="mt-8">
        <Link href="/" className="font-medium underline underline-offset-4 hover:text-slate-600">
          Voltar para a página inicial
        </Link>
      </p>
    </>
  )
}
