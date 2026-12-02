import type { Metadata } from 'next'

import { requireDesignGallery } from '../_gallery/access'
import { ComponentsSection } from '../_gallery/components-section'
import { GalleryShell } from '../_gallery/shell'

export const metadata: Metadata = { title: 'Componentes' }

export default async function ComponentsPage() {
  await requireDesignGallery()
  return (
    <GalleryShell current="componentes">
      <ComponentsSection />
    </GalleryShell>
  )
}
