import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import { isDesignGalleryEnabled } from '@/env/design-gallery'

/**
 * Barreira de acesso de toda rota da galeria. Avaliada por requisição: o mesmo build responde
 * 404 quando a galeria está desligada (padrão) ou o endereço não é de loopback. Ver
 * env/design-gallery-policy.ts.
 *
 * Chamada no layout de `/design-system` (cobre qualquer rota futura) e em cada página (a decisão
 * não depende de o layout ter sido avaliado na mesma requisição). Precisa ocorrer antes de
 * qualquer streaming para que a resposta seja um 404 de verdade.
 */
export async function requireDesignGallery(): Promise<void> {
  await connection()
  if (!isDesignGalleryEnabled()) notFound()
}
