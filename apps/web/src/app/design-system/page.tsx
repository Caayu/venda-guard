import { requireDesignGallery } from './_gallery/access'
import { GalleryOverview } from './_gallery/overview'

/** Visão geral da galeria interna. Acesso em _gallery/access.ts. */
export default async function DesignSystemPage() {
  await requireDesignGallery()
  return <GalleryOverview />
}
