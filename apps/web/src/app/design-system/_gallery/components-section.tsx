import { Bell, Download, Pause, Plus, RefreshCw, Search, Store, Trash2 } from 'lucide-react'

import { Accordion } from '@/components/ui/accordion'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Checkbox, RadioGroup, Switch } from '@/components/ui/choice'
import { Dialog } from '@/components/ui/dialog'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { EmptyState, ErrorState } from '@/components/ui/feedback-state'
import { Field, Input, Select, Textarea } from '@/components/ui/field'
import { IconButton } from '@/components/ui/icon-button'
import { Pagination } from '@/components/ui/pagination'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { StatusGlyph, StatusIndicator } from '@/components/ui/status-indicator'
import { Surface } from '@/components/ui/surface'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@/components/ui/table'
import { Tabs } from '@/components/ui/tabs'
import { Tooltip } from '@/components/ui/tooltip'
import { dateTimeFormatter, percentFormatter } from '@/components/monitoring/format'

import { demoMonitors } from './demo-data'
import { DemoNotice, GallerySection, Specimen, SubSection } from './primitives'

const hrefForPage = (page: number) => `?pagina=${String(page)}#navegacao`

export function ComponentsSection() {
  return (
    <GallerySection
      id="componentes"
      title="Componentes"
      description="Fundação para as próximas etapas. Server Components por padrão; Tooltip, Dialog, DropdownMenu e Tabs são os únicos Client Components, cada um isolado no próprio arquivo."
    >
      <ActionsDemo />
      <FormsDemo />
      <FeedbackDemo />
      <NavigationDemo />
      <OverlaysDemo />
      <StructureDemo />
    </GallerySection>
  )
}

function ActionsDemo() {
  return (
    <SubSection
      title="Ações"
      description="Uma ação primária por área. O rótulo diz exatamente o que acontece. Durante o carregamento o botão fica desabilitado e mostra o progresso."
    >
      <div id="acoes" className="grid gap-4 lg:grid-cols-2">
        <Specimen label="Variantes">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Iniciar verificação</Button>
            <Button variant="secondary">Exportar relatório</Button>
            <Button variant="ghost">Cancelar</Button>
            <Button variant="danger" icon={<Trash2 />}>
              Excluir monitor
            </Button>
          </div>
        </Specimen>
        <Specimen label="Tamanhos e ícone">
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" icon={<Plus />}>
              Adicionar loja
            </Button>
            <Button size="md" icon={<RefreshCw />}>
              Verificar agora
            </Button>
            <Button size="lg" icon={<Download />}>
              Baixar evidências
            </Button>
          </div>
        </Specimen>
        <Specimen label="Estados: desabilitado e carregando">
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled>Salvar alterações</Button>
            <Button loading loadingText="Salvando…">
              Salvar alterações
            </Button>
            <Button variant="secondary" loading loadingText="Gerando relatório…">
              Gerar relatório
            </Button>
          </div>
        </Specimen>
        <Specimen label="IconButton com Tooltip (passe o mouse ou foque com Tab)">
          <div className="flex flex-wrap items-center gap-2">
            <Tooltip content="Pausar alertas desta loja">
              <IconButton label="Pausar alertas" icon={<Pause />} variant="secondary" />
            </Tooltip>
            <Tooltip content="Verificar agora">
              <IconButton label="Verificar agora" icon={<RefreshCw />} />
            </Tooltip>
            <Tooltip content="Notificações">
              <IconButton label="Notificações" icon={<Bell />} />
            </Tooltip>
            <IconButton label="Buscar" icon={<Search />} size="sm" />
            <IconButton label="Ação indisponível" icon={<Store />} disabled />
          </div>
        </Specimen>
      </div>
    </SubSection>
  )
}

function FormsDemo() {
  return (
    <SubSection
      title="Formulários"
      description="Rótulo sempre visível, dica permanente abaixo do campo e erro que diz como corrigir. Campos obrigatórios são o padrão; os opcionais são marcados."
    >
      <div id="formularios" className="grid gap-4 lg:grid-cols-2">
        <Specimen label="Campos de texto">
          <div className="flex flex-col gap-5">
            <Field
              id="demo-url"
              label="Endereço da loja"
              hint="Inclua https://. Ex.: https://minhaloja.com.br"
            >
              {(control) => (
                <Input
                  {...control}
                  type="url"
                  name="url"
                  inputMode="url"
                  autoComplete="url"
                  spellCheck={false}
                  placeholder="https://…"
                />
              )}
            </Field>
            <Field
              id="demo-email"
              label="E-mail para alertas"
              error="Informe um e-mail completo, como nome@empresa.com.br."
            >
              {(control) => (
                <Input
                  {...control}
                  type="email"
                  name="email"
                  autoComplete="email"
                  spellCheck={false}
                  defaultValue="financeiro@"
                />
              )}
            </Field>
            <Field
              id="demo-nota"
              label="Observação interna"
              optional
              hint="Visível só para a sua equipe."
            >
              {(control) => <Textarea {...control} name="nota" rows={3} />}
            </Field>
            <Field id="demo-bloqueado" label="Plano atual">
              {(control) => <Input {...control} name="plano" defaultValue="Essencial" disabled />}
            </Field>
          </div>
        </Specimen>
        <Specimen label="Seleção e escolhas">
          <div className="flex flex-col gap-6">
            <Field
              id="demo-frequencia"
              label="Frequência de verificação"
              hint="Intervalos menores detectam falhas mais cedo."
            >
              {(control) => (
                <Select {...control} name="frequencia" defaultValue="15">
                  <option value="5">A cada 5 minutos</option>
                  <option value="15">A cada 15 minutos</option>
                  <option value="60">A cada hora</option>
                </Select>
              )}
            </Field>
            <RadioGroup
              name="demo-canal"
              legend="Canal de alerta"
              defaultValue="email"
              options={[
                { value: 'email', label: 'E-mail' },
                {
                  value: 'whatsapp',
                  label: 'WhatsApp',
                  description: 'Somente para incidentes críticos.',
                },
                {
                  value: 'sms',
                  label: 'SMS',
                  disabled: true,
                  description: 'Indisponível no seu plano.',
                },
              ]}
            />
            <div className="flex flex-col gap-1">
              <Checkbox
                id="demo-resumo"
                name="resumo"
                label="Enviar resumo semanal"
                defaultChecked
              />
              <Checkbox
                id="demo-resolvidos"
                name="resolvidos"
                label="Avisar quando um incidente for resolvido"
                description="Uma mensagem por incidente encerrado."
              />
            </div>
            <Separator />
            <Switch
              id="demo-pausa"
              name="pausa"
              label="Pausar alertas desta loja"
              description="As verificações continuam; só as notificações param."
            />
          </div>
        </Specimen>
      </div>
    </SubSection>
  )
}

function FeedbackDemo() {
  return (
    <SubSection
      title="Feedback e estados"
      description="Mensagens dizem o que aconteceu e o que fazer. Estados sempre combinam forma, cor e texto."
    >
      <div id="feedback" className="flex flex-col gap-4">
        <div className="grid gap-3 lg:grid-cols-2">
          <Alert tone="danger" title="O checkout parou de responder">
            Desde 16h04, o cálculo de frete retorna erro. Verifique o serviço de frete da
            plataforma.
          </Alert>
          <Alert tone="warning" title="Checkout mais lento que o esperado">
            Resposta média de 4,8 s nas últimas 3 verificações.
          </Alert>
          <Alert tone="inconclusive" title="Não foi possível concluir a verificação">
            A loja bloqueou o acesso automatizado. Isso não indica falha na loja.
          </Alert>
          <Alert
            tone="success"
            title="Jornada restabelecida"
            action={
              <Button size="sm" variant="secondary">
                Ver linha do tempo
              </Button>
            }
          >
            As 3 últimas verificações concluíram a compra.
          </Alert>
          <Alert tone="info" title="Nova verificação agendada" className="lg:col-span-2">
            A próxima verificação acontece em 15 minutos.
          </Alert>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Specimen label="Badge">
            <div className="flex flex-wrap gap-2">
              <Badge tone="danger" icon={<StatusGlyph status="failing" className="size-2.5" />}>
                Crítico
              </Badge>
              <Badge tone="warning" icon={<StatusGlyph status="degraded" className="size-2.5" />}>
                Alto
              </Badge>
              <Badge tone="inconclusive">Inconclusivo</Badge>
              <Badge tone="success">Ativo</Badge>
              <Badge>Pausado</Badge>
              <Badge tone="accent">Plano Essencial</Badge>
            </div>
          </Specimen>
          <Specimen label="StatusIndicator">
            <ul className="flex flex-col gap-2">
              <li>
                <StatusIndicator status="operational" />
              </li>
              <li>
                <StatusIndicator status="degraded" label="Lento: 4,8 s" />
              </li>
              <li>
                <StatusIndicator status="failing" />
              </li>
              <li>
                <StatusIndicator status="inconclusive" />
              </li>
              <li>
                <StatusIndicator status="not-checked" />
              </li>
            </ul>
          </Specimen>
          <Specimen label="Spinner e Skeleton">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 text-sm text-ink-muted">
                <Spinner label="Carregando verificações…" />
                <span aria-hidden="true">Carregando verificações…</span>
              </div>
              <div aria-busy="true" className="flex flex-col gap-2">
                <span className="sr-only">Carregando resumo da loja…</span>
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="h-8 w-3/5" />
                <Skeleton className="h-3 w-4/5" />
              </div>
            </div>
          </Specimen>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <EmptyState
            icon={<Store />}
            title="Nenhuma loja monitorada"
            description="Adicione o endereço da sua loja para verificar a jornada de compra a cada 15 minutos."
            action={<Button icon={<Plus />}>Adicionar loja</Button>}
          />
          <ErrorState
            title="Histórico de verificações indisponível"
            description="O serviço de histórico não respondeu a tempo."
            resolution="Tente novamente em alguns instantes. Se persistir, informe o código abaixo ao suporte."
            reference="REQ-7F3A-91C2"
            action={
              <Button variant="secondary" icon={<RefreshCw />}>
                Tentar novamente
              </Button>
            }
          />
        </div>
      </div>
    </SubSection>
  )
}

function NavigationDemo() {
  return (
    <SubSection
      title="Navegação"
      description="Trilha, abas e paginação. A página atual é marcada com aria-current; a paginação mantém o estado na URL."
    >
      <div id="navegacao" className="flex flex-col gap-4">
        <Specimen label="Breadcrumb">
          <Breadcrumb
            items={[
              { label: 'Lojas', href: '#navegacao' },
              { label: 'loja-demonstracao.example', href: '#navegacao' },
              { label: 'Compra com cartão' },
            ]}
          />
        </Specimen>
        <Specimen label="Tabs (setas alternam entre as abas)">
          <Tabs
            label="Detalhes do monitor"
            items={[
              {
                value: 'incidentes',
                label: 'Incidentes',
                count: 2,
                content: (
                  <p className="text-ink-muted">
                    Dois incidentes no período. O mais recente afeta o checkout.
                  </p>
                ),
              },
              {
                value: 'verificacoes',
                label: 'Verificações',
                content: <p className="text-ink-muted">48 verificações nas últimas 48 horas.</p>,
              },
              {
                value: 'configuracao',
                label: 'Configuração',
                content: (
                  <p className="text-ink-muted">
                    Verificação a cada 15 minutos, alertas por e-mail.
                  </p>
                ),
              },
            ]}
          />
        </Specimen>
        <div className="grid gap-4 lg:grid-cols-2">
          <Specimen label="Pagination">
            <Pagination page={6} totalPages={14} hrefForPage={hrefForPage} />
          </Specimen>
          <Specimen label="DropdownMenu">
            <div className="flex flex-wrap items-center gap-3">
              <DropdownMenu
                triggerLabel="Ações do monitor"
                items={[
                  { label: 'Verificar agora', icon: <RefreshCw /> },
                  { label: 'Pausar monitoramento', icon: <Pause /> },
                  { label: 'Baixar evidências', icon: <Download />, href: '#navegacao' },
                  {
                    label: 'Excluir monitor',
                    icon: <Trash2 />,
                    tone: 'danger',
                    separatorBefore: true,
                  },
                ]}
              />
              <DropdownMenu
                iconOnly
                triggerLabel="Mais opções da loja"
                items={[
                  { label: 'Editar loja' },
                  { label: 'Transferir para outra conta', disabled: true },
                ]}
              />
            </div>
          </Specimen>
        </div>
      </div>
    </SubSection>
  )
}

function OverlaysDemo() {
  return (
    <SubSection
      title="Sobreposições"
      description="Diálogo modal nativo: o foco entra no diálogo, fica preso nele, Escape fecha e o foco volta ao botão que o abriu."
    >
      <div id="sobreposicoes" className="grid gap-4 lg:grid-cols-2">
        <Specimen label="Dialog de confirmação">
          <Dialog
            triggerLabel="Pausar monitoramento"
            triggerIcon={<Pause />}
            title="Pausar o monitoramento?"
            description="Nenhuma verificação será feita até você retomar. Incidentes abertos continuam visíveis."
            footer={
              <>
                <Button type="submit" value="cancelar" variant="secondary" autoFocus>
                  Continuar monitorando
                </Button>
                <Button type="submit" value="pausar">
                  Pausar monitoramento
                </Button>
              </>
            }
          />
        </Specimen>
        <Specimen label="Dialog com formulário">
          <Dialog
            triggerLabel="Editar destinatários"
            title="Destinatários dos alertas"
            description="Quem recebe os avisos de incidentes desta loja."
            footer={
              <>
                <Button type="submit" value="cancelar" variant="ghost">
                  Cancelar
                </Button>
                <Button type="submit" value="salvar">
                  Salvar destinatários
                </Button>
              </>
            }
          >
            <Field
              id="demo-dialog-email"
              label="E-mail"
              hint="Separe vários endereços por vírgula."
            >
              {(control) => (
                <Input
                  {...control}
                  type="email"
                  name="destinatarios"
                  autoComplete="off"
                  spellCheck={false}
                />
              )}
            </Field>
          </Dialog>
        </Specimen>
      </div>
    </SubSection>
  )
}

function StructureDemo() {
  return (
    <SubSection
      title="Estrutura"
      description="Superfícies delimitam conteúdo sem se aninhar. Tabelas rolam na própria região em telas estreitas."
    >
      <div id="estrutura" className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-3">
          <Surface>
            <p className="font-medium">Surface raised</p>
            <p className="mt-1 text-sm text-ink-muted">Conteúdo principal, cartões de métrica.</p>
          </Surface>
          <Surface tone="sunken">
            <p className="font-medium">Surface sunken</p>
            <p className="mt-1 text-sm text-ink-muted">Subdivisões e áreas secundárias.</p>
          </Surface>
          <Surface tone="inverse">
            <p className="font-medium">Surface inverse</p>
            <p className="mt-1 text-sm text-accent">Destaque institucional, uso raro.</p>
          </Surface>
        </div>

        <Specimen label="Accordion (um item aberto por vez)">
          <Accordion
            exclusiveName="demo-faq"
            items={[
              {
                id: 'como',
                title: 'Como o VendaGuard verifica a loja?',
                content:
                  'Um navegador percorre a jornada de compra como um cliente: página de produto, carrinho, checkout e pagamento.',
                defaultOpen: true,
              },
              {
                id: 'inconclusivo',
                title: 'O que significa uma verificação inconclusiva?',
                content:
                  'A verificação não pôde terminar por um motivo externo à loja, como bloqueio de acesso automatizado. Ela não conta como falha.',
              },
              {
                id: 'frequencia',
                title: 'Com que frequência a jornada é verificada?',
                content: 'Depende do plano: de 5 em 5 minutos a uma vez por hora.',
              },
            ]}
          />
        </Specimen>

        <DemoNotice />
        <Table caption="Monitores ativos (dados demonstrativos)">
          <TableHead>
            <TableRow>
              <TableHeaderCell>Loja</TableHeaderCell>
              <TableHeaderCell>Jornada</TableHeaderCell>
              <TableHeaderCell>Estado</TableHeaderCell>
              <TableHeaderCell>Última verificação</TableHeaderCell>
              <TableHeaderCell numeric>Disponibilidade (30 dias)</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {demoMonitors.map((monitor) => (
              <TableRow key={monitor.store}>
                <TableCell>
                  <span translate="no" className="font-medium whitespace-nowrap">
                    {monitor.store}
                  </span>
                </TableCell>
                <TableCell className="min-w-48">{monitor.journey}</TableCell>
                <TableCell className="whitespace-nowrap">
                  <StatusIndicator status={monitor.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap tabular-nums">
                  <time dateTime={monitor.lastCheck}>
                    {dateTimeFormatter.format(new Date(monitor.lastCheck))}
                  </time>
                </TableCell>
                <TableCell numeric>{percentFormatter.format(monitor.availability)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </SubSection>
  )
}
