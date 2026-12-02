import 'server-only'

import { canServeDesignGallery } from './design-gallery-policy'
import { publicEnv } from './public'
import { serverEnv } from './server'

/** Decisão avaliada por requisição na rota da galeria (ver app/design-system/_gallery/access.ts). */
export function isDesignGalleryEnabled(): boolean {
  return canServeDesignGallery({
    nodeEnv: serverEnv.NODE_ENV,
    flag: serverEnv.DESIGN_GALLERY,
    appUrl: publicEnv.NEXT_PUBLIC_APP_URL,
  })
}
