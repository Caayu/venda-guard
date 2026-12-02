/**
 * Seções da galeria interna, cada uma em sua própria rota (`/design-system/<slug>`). A ordem é a
 * da navegação: da marca à composição.
 */
export const gallerySections = [
  {
    slug: 'identidade',
    label: 'Identidade',
    summary: 'Assinatura, símbolo, favicon, linguagem de estados e iconografia.',
  },
  {
    slug: 'fundamentos',
    label: 'Fundamentos',
    summary: 'Paleta, gradiente aurora, estados, tipografia, raios, elevação e movimento.',
  },
  {
    slug: 'componentes',
    label: 'Componentes',
    summary: 'Ações, formulários, feedback, navegação, sobreposições e estrutura.',
  },
  {
    slug: 'monitoramento',
    label: 'Monitoramento',
    summary: 'Jornada, sismógrafo de verificações, incidentes e métricas.',
  },
  {
    slug: 'composicao',
    label: 'Composição',
    summary: 'Uma tela de monitor montada só com o sistema, com dados demonstrativos.',
  },
  {
    slug: 'textos-longos',
    label: 'Textos longos',
    summary: 'Rótulos, nomes de loja e mensagens longas em português, sem cortes.',
  },
] as const

export type GallerySlug = (typeof gallerySections)[number]['slug']
