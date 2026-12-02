import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import { isDesignGalleryEnabled } from '@/env/design-gallery'

import { Gallery } from './_gallery/gallery'

export const metadata: Metadata = {
  title: 'Design system',
  robots: { index: false, follow: false },
}

/**
 * Galeria interna do design system. Avaliada por requisição: o mesmo build serve 404 quando
 * a galeria está desligada (padrão) ou o endereço não é de loopback. Ver
 * env/design-gallery-policy.ts.
 */
export default async function DesignSystemPage() {
  await connection()
  if (!isDesignGalleryEnabled()) notFound()
  return <Gallery />
}
