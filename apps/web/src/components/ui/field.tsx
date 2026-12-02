import { CircleAlert } from 'lucide-react'
import type {
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'

import { cx } from './cx'

export function Label({ className, children, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label className={cx('text-sm font-medium text-ink', className)} {...props}>
      {children}
    </label>
  )
}

/** Atributos que `Field` injeta no controle para ligá-lo ao rótulo, à dica e ao erro. */
export interface FieldControlProps {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: true
  required?: boolean
}

interface FieldProps {
  id: string
  label: string
  /** Orientação permanente: formato esperado, consequência da escolha. */
  hint?: string
  /** Mensagem de erro: o que aconteceu e como corrigir. Substitui visualmente a dica. */
  error?: string
  /** Campos obrigatórios são o padrão; os opcionais são marcados no rótulo. */
  optional?: boolean
  className?: string
  children: (control: FieldControlProps) => ReactNode
}

/**
 * Rótulo, controle, dica e erro com as ligações de acessibilidade corretas. Exemplo:
 *
 *   <Field id="url" label="Endereço da loja" hint="Inclua https://">
 *     {(control) => <Input {...control} type="url" />}
 *   </Field>
 */
export function Field({
  id,
  label,
  hint,
  error,
  optional = false,
  className,
  children,
}: FieldProps) {
  const hintId = hint === undefined ? undefined : `${id}-dica`
  const errorId = error === undefined ? undefined : `${id}-erro`
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <Label htmlFor={id}>
        {label}
        {optional && <span className="font-normal text-ink-muted"> (opcional)</span>}
      </Label>
      {children({
        id,
        ...(describedBy === undefined ? {} : { 'aria-describedby': describedBy }),
        ...(error === undefined ? {} : { 'aria-invalid': true }),
        required: !optional,
      })}
      {error !== undefined && (
        <p id={errorId} className="flex items-start gap-1.5 text-sm text-danger-ink">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          {error}
        </p>
      )}
      {hint !== undefined && (
        <p id={hintId} className="text-sm text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  )
}

// Borda ≥ 3:1; em erro, a borda vira vermelha e o rótulo ganha a mensagem com ícone.
const controlBase =
  'w-full min-w-0 rounded-sm border border-line-strong bg-surface text-base text-ink shadow-control transition-[border-color,box-shadow] duration-(--duration-fast) ease-standard placeholder:text-ink-muted hover:border-ink-muted focus-visible:border-focus focus-visible:shadow-focus focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:bg-sunken disabled:opacity-60 aria-invalid:border-danger-mark aria-invalid:ring-1 aria-invalid:ring-danger-mark'

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx(controlBase, 'h-11 px-3 sm:h-10', className)} {...props} />
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cx(controlBase, 'min-h-24 resize-y px-3 py-2 leading-normal', className)}
      {...props}
    />
  )
}

/** `<select>` nativo: teclado, leitores de tela e seletores móveis funcionam sem JavaScript. */
export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={cx('relative', className)}>
      <select className={cx(controlBase, 'h-11 appearance-none pr-10 pl-3 sm:h-10')} {...props}>
        {children}
      </select>
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted"
      >
        <path
          d="m4 6 4 4 4-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
