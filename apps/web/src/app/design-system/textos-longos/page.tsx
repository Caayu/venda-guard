import type { Metadata } from 'next'

import { requireDesignGallery } from '../_gallery/access'
import { LongTextSection } from '../_gallery/long-text-section'
import { GalleryShell } from '../_gallery/shell'

export const metadata: Metadata = { title: 'Textos longos' }

export default async function LongTextPage() {
  await requireDesignGallery()
  return (
    <GalleryShell current="textos-longos">
      <LongTextSection />
    </GalleryShell>
  )
}
