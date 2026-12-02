import type { Metadata } from 'next'

import { requireDesignGallery } from '../_gallery/access'
import { IdentitySection } from '../_gallery/identity-section'
import { GalleryShell } from '../_gallery/shell'

export const metadata: Metadata = { title: 'Identidade' }

export default async function IdentityPage() {
  await requireDesignGallery()
  return (
    <GalleryShell current="identidade">
      <IdentitySection />
    </GalleryShell>
  )
}
