import type { Metadata } from 'next'

import { requireDesignGallery } from '../_gallery/access'
import { MonitoringSection } from '../_gallery/monitoring-section'
import { GalleryShell } from '../_gallery/shell'

export const metadata: Metadata = { title: 'Monitoramento' }

export default async function MonitoringPage() {
  await requireDesignGallery()
  return (
    <GalleryShell current="monitoramento">
      <MonitoringSection />
    </GalleryShell>
  )
}
