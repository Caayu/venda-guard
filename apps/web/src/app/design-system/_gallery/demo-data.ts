import type { CheckRecord, JourneyStep } from '@/components/monitoring/summaries'
import type { Incident } from '@/components/monitoring/incident-summary'

// DADOS DEMONSTRATIVOS. Tudo aqui é fictício e existe só para revisar os componentes na
// galeria. Os domínios usam o TLD reservado `.example` (RFC 2606). Nada aqui representa
// medição real de loja alguma.

export const demoStore = 'loja-demonstracao.example'

export const demoJourneyComplete: JourneyStep[] = [
  { id: 'inicio', label: 'Página inicial', status: 'operational', detail: 'Carregou em 1,1 s' },
  { id: 'produto', label: 'Produto', status: 'operational', detail: 'Preço e estoque visíveis' },
  { id: 'carrinho', label: 'Carrinho', status: 'operational', detail: 'Item adicionado' },
  {
    id: 'checkout',
    label: 'Checkout',
    status: 'degraded',
    detail: 'Respondeu em 4,8 s; o esperado é até 3 s',
  },
  { id: 'pagamento', label: 'Pagamento', status: 'operational', detail: 'Formulário disponível' },
]

export const demoJourneyInterrupted: JourneyStep[] = [
  { id: 'inicio', label: 'Página inicial', status: 'operational', detail: 'Carregou em 1,3 s' },
  { id: 'produto', label: 'Produto', status: 'operational', detail: 'Preço e estoque visíveis' },
  { id: 'carrinho', label: 'Carrinho', status: 'operational', detail: 'Item adicionado' },
  {
    id: 'checkout',
    label: 'Checkout',
    status: 'failing',
    detail: 'Erro 502 ao calcular o frete pelo CEP',
  },
  { id: 'pagamento', label: 'Pagamento', status: 'not-checked', detail: 'Não alcançada' },
]

export const demoJourneyInconclusive: JourneyStep[] = [
  { id: 'inicio', label: 'Página inicial', status: 'operational', detail: 'Carregou em 0,9 s' },
  {
    id: 'produto',
    label: 'Produto',
    status: 'inconclusive',
    detail: 'A verificação expirou após 30 s; a loja pode estar operacional',
  },
  { id: 'carrinho', label: 'Carrinho', status: 'not-checked', detail: 'Não alcançada' },
  { id: 'checkout', label: 'Checkout', status: 'not-checked', detail: 'Não alcançada' },
  { id: 'pagamento', label: 'Pagamento', status: 'not-checked', detail: 'Não alcançada' },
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
  consequence: 'Clientes não conseguem informar o CEP e, portanto, não concluem a compra.',
  startedAt: '2026-11-29T19:04:00.000Z',
}

export const demoIncidentResolved: Incident = {
  id: 'INC-2038',
  title: 'Página de produto lenta em conexões móveis',
  severity: 'major',
  state: 'resolved',
  step: 'Produto',
  consequence: 'Parte dos visitantes pode desistir antes de adicionar o item ao carrinho.',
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
