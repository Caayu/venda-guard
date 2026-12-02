import type { Metadata } from 'next'

import { requireDesignGallery } from '../_gallery/access'
import { FoundationsSection } from '../_gallery/foundations-section'
import { GalleryShell } from '../_gallery/shell'

export const metadata: Metadata = { title: 'Fundamentos' }

export default async function FoundationsPage() {
  await requireDesignGallery()
  return (
    <GalleryShell current="fundamentos">
      <FoundationsSection />
    </GalleryShell>
  )
}
