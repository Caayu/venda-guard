import type { InputHTMLAttributes, ReactNode } from 'react'

import { cx } from './cx'

// Controles nativos com aparência própria. O <label> envolve controle e texto: a linha inteira
// é o alvo de clique (sem zonas mortas) e o nome acessível vem do texto visível.

type NativeInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'>

interface ChoiceProps extends NativeInputProps {
  label: ReactNode
  /** Texto auxiliar abaixo do rótulo, ligado ao controle por aria-describedby. */
  description?: string
}

const rowClasses =
  'group flex min-h-6 cursor-pointer items-start gap-3 py-1 text-base text-ink has-disabled:cursor-not-allowed has-disabled:opacity-55'

const boxBase =
  'peer relative size-4.5 shrink-0 cursor-[inherit] appearance-none border border-line-strong bg-surface transition-[background-color,border-color] duration-(--duration-fast) ease-standard group-hover:border-ink-muted checked:border-action checked:bg-action'

function ChoiceText({
  id,
  label,
  description,
}: {
  id: string | undefined
  label: ReactNode
  description: string | undefined
}) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="leading-6">{label}</span>
      {description !== undefined && (
        <span
          id={id === undefined ? undefined : `${id}-descricao`}
          className="text-sm text-ink-muted"
        >
          {description}
        </span>
      )}
    </span>
  )
}

function describedBy(id: string | undefined, description: string | undefined) {
  return id !== undefined && description !== undefined ? `${id}-descricao` : undefined
}

export function Checkbox({ label, description, className, id, ...props }: ChoiceProps) {
  return (
    <label className={cx(rowClasses, className)}>
      <span className="relative mt-0.5 flex">
        <input
          type="checkbox"
          id={id}
          aria-describedby={describedBy(id, description)}
          className={cx(boxBase, 'rounded-xs')}
          {...props}
        />
        <svg
          viewBox="0 0 18 18"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden size-4.5 text-on-action peer-checked:block"
        >
          <path
            d="m4.5 9.2 3 3 6-6.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <ChoiceText id={id} label={label} description={description} />
    </label>
  )
}

interface RadioOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

interface RadioGroupProps {
  name: string
  legend: string
  options: readonly RadioOption[]
  defaultValue?: string
  /** Erro do grupo inteiro, anunciado junto com a legenda. */
  error?: string
  className?: string
}

/** Grupo de opções exclusivas. Setas navegam entre opções (comportamento nativo). */
export function RadioGroup({
  name,
  legend,
  options,
  defaultValue,
  error,
  className,
}: RadioGroupProps) {
  const errorId = `${name}-erro`
  return (
    <fieldset
      className={cx('flex min-w-0 flex-col gap-1', className)}
      aria-describedby={error === undefined ? undefined : errorId}
      aria-invalid={error === undefined ? undefined : true}
    >
      <legend className="mb-1.5 text-sm font-medium text-ink">{legend}</legend>
      {options.map((option) => {
        const id = `${name}-${option.value}`
        return (
          <label key={option.value} className={rowClasses}>
            <span className="relative mt-0.5 flex">
              <input
                type="radio"
                id={id}
                name={name}
                value={option.value}
                defaultChecked={option.value === defaultValue}
                disabled={option.disabled}
                aria-describedby={describedBy(id, option.description)}
                className={cx(boxBase, 'rounded-full checked:bg-surface')}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 hidden size-2 -translate-1/2 rounded-full bg-action peer-checked:block"
              />
            </span>
            <ChoiceText id={id} label={option.label} description={option.description} />
          </label>
        )
      })}
      {error !== undefined && (
        <p id={errorId} className="text-sm text-danger-ink">
          {error}
        </p>
      )}
    </fieldset>
  )
}

/**
 * Liga/desliga com efeito imediato (ex.: pausar alertas). Para escolhas que só valem após
 * salvar um formulário, use Checkbox. A posição do marcador comunica o estado além da cor.
 */
export function Switch({ label, description, className, id, ...props }: ChoiceProps) {
  return (
    <label className={cx(rowClasses, 'items-center justify-between gap-4', className)}>
      <ChoiceText id={id} label={label} description={description} />
      <span className="relative flex shrink-0">
        <input
          type="checkbox"
          role="switch"
          id={id}
          aria-describedby={describedBy(id, description)}
          className="peer h-6 w-10 cursor-[inherit] appearance-none rounded-full border border-line-strong bg-sunken transition-[background-color,border-color] duration-(--duration-fast) ease-standard group-hover:border-ink-muted checked:border-action checked:bg-action"
          {...props}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 left-1 size-4 rounded-full bg-ink-muted shadow-control transition-[translate,background-color] duration-(--duration-base) ease-standard peer-checked:translate-x-4 peer-checked:bg-surface"
        />
      </span>
    </label>
  )
}
