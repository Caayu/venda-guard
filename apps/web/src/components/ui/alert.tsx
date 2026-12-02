import { CircleAlert, CircleCheck, CircleHelp, Info, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

import { cx } from './cx'
import { toneClasses, type StatusTone } from './status'

type AlertTone = Exclude<StatusTone, 'neutral'> | 'info'

interface AlertProps {
  tone?: AlertTone
  title: string
  children?: ReactNode
  /** Ação relacionada (link ou botão), alinhada ao fim. */
  action?: ReactNode
  /**
   * `polite` para mensagens que surgem após uma ação (ex.: "Configuração salva"). `assertive`
   * só para erros que bloqueiam a tarefa em curso. Alertas presentes no carregamento não
   * precisam de região viva.
   */
  live?: 'polite' | 'assertive'
  className?: string
}

const icons: Record<AlertTone, ReactNode> = {
  info: <Info />,
  success: <CircleCheck />,
  warning: <TriangleAlert />,
  danger: <CircleAlert />,
  inconclusive: <CircleHelp />,
}

const info = { ink: 'text-ink', mark: 'text-ink-link', soft: 'bg-accent-soft' }

export function Alert({ tone = 'info', title, children, action, live, className }: AlertProps) {
  const colors = tone === 'info' ? info : toneClasses[tone]
  const role = live === 'assertive' ? 'alert' : live === 'polite' ? 'status' : undefined
  return (
    <div
      role={role}
      className={cx(
        'flex flex-col gap-3 rounded-md px-4 py-3.5 sm:flex-row sm:items-start',
        colors.soft,
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 gap-3">
        <span
          aria-hidden="true"
          className={cx('mt-0.5 flex [&_svg]:size-4.5 [&_svg]:stroke-2', colors.mark)}
        >
          {icons[tone]}
        </span>
        <div className="min-w-0 flex-1">
          <p className={cx('font-semibold', colors.ink)}>{title}</p>
          {children !== undefined && <div className="mt-1 text-ink">{children}</div>}
        </div>
      </div>
      {action !== undefined && <div className="shrink-0 pl-7.5 sm:pl-0">{action}</div>}
    </div>
  )
}
