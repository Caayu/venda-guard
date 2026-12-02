import type { Metadata } from 'next'

import { requireDesignGallery } from '../_gallery/access'
import { CompositionSection } from '../_gallery/composition-section'
import { GalleryShell } from '../_gallery/shell'

export const metadata: Metadata = { title: 'Composição' }

export default async function CompositionPage() {
  await requireDesignGallery()
  return (
    <GalleryShell current="composicao">
      <CompositionSection />
    </GalleryShell>
  )
}
