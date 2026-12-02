import { RefreshCw } from 'lucide-react'

import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'

import { GallerySection, Specimen } from './primitives'

/** Textos longos em português: o layout precisa aguentar sem cortar nem transbordar. */
export function LongTextSection() {
  return (
    <GallerySection
      id="textos-longos"
      title="Textos longos"
      description="Rótulos, nomes de loja e mensagens longas em português. Nada pode ser cortado nem transbordar a 320 px ou com zoom de 200%."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Specimen label="Ações e rótulos longos">
          <div className="flex flex-col items-start gap-3">
            <Button icon={<RefreshCw />}>
              Reenviar o relatório de disponibilidade para todos os responsáveis da loja
            </Button>
            <Badge tone="warning">
              Verificação com degradação persistente nas últimas vinte e quatro horas
            </Badge>
            <Breadcrumb
              label="Trilha de navegação (texto longo)"
              items={[
                { label: 'Lojas', href: '#textos-longos' },
                {
                  label: 'distribuidora-de-materiais-de-construcao-e-acabamento.example',
                  href: '#textos-longos',
                },
                { label: 'Compra com cartão de crédito parcelado em até doze vezes' },
              ]}
            />
          </div>
        </Specimen>
        <Specimen label="Mensagens longas">
          <Alert
            tone="danger"
            title="A finalização da compra retornou erro de comunicação com o intermediador de pagamentos"
          >
            Desde a última atualização do tema, o botão de confirmação não envia o formulário em
            navegadores móveis. Revise as alterações recentes no arquivo de checkout.
          </Alert>
        </Specimen>
      </div>
    </GallerySection>
  )
}
