import type { CheckRecord, JourneyStep } from '@/components/monitoring/summaries'
import type { Incident } from '@/components/monitoring/incident-summary'

// DADOS DEMONSTRATIVOS. Tudo aqui é fictício e existe só para revisar os componentes na
// galeria. Os domínios usam o TLD reservado `.example` (RFC 2606). Nada aqui representa
// medição real de loja alguma.

export const demoStore = 'loja-demonstracao.example'

export const demoJourneyComplete: JourneyStep[] = [
  { id: 'inicio', label: 'Página inicial', status: 'operational', duration: 1.1 },
  {
    id: 'produto',
    label: 'Produto',
    status: 'operational',
    duration: 0.9,
    detail: 'Preço e estoque visíveis',
  },
  { id: 'carrinho', label: 'Carrinho', status: 'operational', duration: 0.6 },
  {
    id: 'checkout',
    label: 'Checkout',
    status: 'degraded',
    duration: 4.8,
    detail: 'O esperado é até 3 s',
  },
  { id: 'pagamento', label: 'Pagamento', status: 'operational', duration: 1.2 },
]

export const demoJourneyInterrupted: JourneyStep[] = [
  { id: 'inicio', label: 'Página inicial', status: 'operational', duration: 1.3 },
  { id: 'produto', label: 'Produto', status: 'operational', duration: 0.9 },
  { id: 'carrinho', label: 'Carrinho', status: 'operational', duration: 0.6 },
  {
    id: 'checkout',
    label: 'Checkout',
    status: 'failing',
    duration: 4.2,
    detail: 'Erro 502 ao calcular o frete pelo CEP',
  },
  { id: 'pagamento', label: 'Pagamento', status: 'not-checked' },
]

export const demoJourneyInconclusive: JourneyStep[] = [
  { id: 'inicio', label: 'Página inicial', status: 'operational', duration: 0.9 },
  {
    id: 'produto',
    label: 'Produto',
    status: 'inconclusive',
    detail: 'A verificação expirou após 30 s; a loja pode estar operacional',
  },
  { id: 'carrinho', label: 'Carrinho', status: 'not-checked' },
  { id: 'checkout', label: 'Checkout', status: 'not-checked' },
  { id: 'pagamento', label: 'Pagamento', status: 'not-checked' },
]

/** Gera 48 verificações horárias determinísticas (mesmo resultado em todo build). */
function demoChecks(overrides: Record<number, CheckRecord['status']>, count = 48): CheckRecord[] {
  const start = Date.UTC(2026, 10, 28, 12, 0, 0)
  return Array.from({ length: count }, (_, index) => ({
    at: new Date(start + index * 60 * 60 * 1000).toISOString(),
    status: overrides[index] ?? 'operational',
  }))
}

export const demoChecksMixed = demoChecks({
  6: 'degraded',
  7: 'degraded',
  19: 'inconclusive',
  31: 'failing',
  32: 'failing',
  33: 'degraded',
  44: 'degraded',
})

export const demoChecksHealthy = demoChecks({ 12: 'degraded', 40: 'inconclusive' })

/**
 * Histórico da composição de referência, coerente com o restante da tela: verificação de hora
 * em hora (28/11 09:00 a 30/11 08:00, horário de Brasília) e falhas seguidas desde 05:00 de
 * 30/11 — o mesmo início do incidente aberto e da jornada interrompida.
 */
export const demoChecksIncident = demoChecks({
  10: 'degraded',
  11: 'degraded',
  30: 'inconclusive',
  43: 'degraded',
  44: 'failing',
  45: 'failing',
  46: 'failing',
  47: 'failing',
})

/** Última verificação da composição de referência (30/11, 08:00 em Brasília). */
export const demoLastCheck = '2026-11-30T11:00:00.000Z'

export const demoChecksUnstable = demoChecks({
  2: 'failing',
  3: 'failing',
  4: 'failing',
  5: 'inconclusive',
  14: 'degraded',
  15: 'failing',
  16: 'degraded',
  27: 'inconclusive',
  28: 'inconclusive',
  36: 'failing',
  37: 'failing',
  38: 'failing',
  39: 'failing',
  47: 'degraded',
})

export const demoIncidentOpen: Incident = {
  id: 'INC-2041',
  title: 'Cálculo de frete indisponível no checkout',
  severity: 'critical',
  state: 'open',
  step: 'Checkout',
  consequence:
    'Se o erro também ocorre para clientes, eles não conseguem calcular o frete e não concluem a compra.',
  evidence: 'Resposta HTTP 502 e captura de tela das 4 últimas verificações',
  startedAt: '2026-11-30T08:00:00.000Z',
}

export const demoIncidentResolved: Incident = {
  id: 'INC-2038',
  title: 'Página de produto lenta em conexões móveis',
  severity: 'major',
  state: 'resolved',
  step: 'Produto',
  consequence: 'Parte dos visitantes pode desistir antes de adicionar o item ao carrinho.',
  evidence: 'Tempo de carregamento de 7,9 s em conexão móvel simulada',
  startedAt: '2026-11-27T13:12:00.000Z',
  resolvedAt: '2026-11-27T15:40:00.000Z',
}

export const demoIncidentMinor: Incident = {
  id: 'INC-2035',
  title: 'Imagem secundária do produto não carregou',
  severity: 'minor',
  state: 'open',
  step: 'Produto',
  consequence: 'Sem impacto direto na compra; a vitrine fica incompleta.',
  startedAt: '2026-11-30T08:20:00.000Z',
}

export const demoMonitors = [
  {
    store: 'loja-demonstracao.example',
    journey: 'Compra com cartão',
    status: 'failing',
    lastCheck: '2026-11-30T11:58:00.000Z',
    availability: 0.9561,
  },
  {
    store: 'moda-exemplo.example',
    journey: 'Compra com Pix',
    status: 'operational',
    lastCheck: '2026-11-30T11:55:00.000Z',
    availability: 0.9993,
  },
  {
    store: 'casa-e-cozinha.example',
    journey: 'Compra com boleto e retirada na loja física do centro',
    status: 'degraded',
    lastCheck: '2026-11-30T11:52:00.000Z',
    availability: 0.9874,
  },
  {
    store: 'eletronicos-demonstracao.example',
    journey: 'Compra com cartão',
    status: 'inconclusive',
    lastCheck: '2026-11-30T11:49:00.000Z',
    availability: 0.9912,
  },
] as const

/**
 * Séries diárias dos últimos 30 dias para as minisséries das métricas (fictícias e
 * determinísticas). A disponibilidade cai no fim, com o incidente aberto.
 */
export const demoAvailabilitySeries = [
  0.991, 0.994, 0.989, 0.996, 0.993, 0.99, 0.995, 0.997, 0.992, 0.988, 0.985, 0.99, 0.994, 0.996,
  0.993, 0.991, 0.995, 0.998, 0.996, 0.992, 0.989, 0.993, 0.995, 0.997, 0.994, 0.99, 0.986, 0.981,
  0.972, 0.958,
]

/** Mediana diária do tempo até o pagamento, em segundos. */
export const demoPaymentTimeSeries = [
  3.9, 3.8, 4.0, 3.7, 3.9, 4.1, 3.8, 3.6, 3.7, 3.9, 4.2, 4.0, 3.8, 3.7, 3.9, 4.0, 3.8, 3.6, 3.7,
  3.9, 4.1, 4.3, 4.0, 3.9, 4.2, 4.4, 4.1, 4.3, 4.5, 4.6,
]
