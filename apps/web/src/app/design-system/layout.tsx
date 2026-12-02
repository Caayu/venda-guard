import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { requireDesignGallery } from './_gallery/access'

// Vale para todas as rotas da galeria: nenhuma é indexável.
export const metadata: Metadata = {
  title: { default: 'Design system', template: '%s · Design system · VendaGuard' },
  robots: { index: false, follow: false },
}

/**
 * Layout de todas as rotas internas da galeria. A barreira de acesso fica aqui para cobrir
 * qualquer rota futura; cada página a repete (ver _gallery/access.ts).
 */
export default async function DesignSystemLayout({ children }: { children: ReactNode }) {
  await requireDesignGallery()
  return children
}
