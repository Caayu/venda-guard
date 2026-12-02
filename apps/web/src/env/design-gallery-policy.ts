export interface DesignGalleryPolicyInput {
  nodeEnv: 'development' | 'test' | 'production'
  flag: 'enabled' | 'disabled'
  appUrl: string
}

const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]'])

function isLoopback(url: string): boolean {
  const { hostname } = new URL(url)
  return loopbackHosts.has(hostname) || hostname.endsWith('.localhost')
}

/**
 * A galeria do design system é ferramenta interna. Ela só é servida quando:
 *
 * 1. a aplicação está configurada para um endereço de loopback — uma implantação pública
 *    (domínio real) nunca a expõe, nem com a variável ligada por engano; e
 * 2. o servidor é de desenvolvimento ou `DESIGN_GALLERY=enabled` foi definido
 *    explicitamente (revisão do build de produção na máquina local e testes E2E).
 */
export function canServeDesignGallery({
  nodeEnv,
  flag,
  appUrl,
}: DesignGalleryPolicyInput): boolean {
  if (!isLoopback(appUrl)) return false
  return nodeEnv === 'development' || flag === 'enabled'
}
