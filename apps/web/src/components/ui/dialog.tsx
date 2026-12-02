'use client'

// Client Component: abrir um <dialog> modal exige `showModal()`. O navegador cuida do resto:
// foco movido para dentro, fundo inerte, Escape fecha e botões do rodapé fecham via
// <form method="dialog">. O único acréscimo é o ciclo de Tab: sem ele, o Chromium deixa o
// foco sair do diálogo para a interface do navegador depois do último controle.

import { X } from 'lucide-react'
import { useId, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'

import { Button, type ButtonVariant } from './button'
import { IconButton } from './icon-button'

interface DialogProps {
  triggerLabel: string
  triggerVariant?: ButtonVariant
  triggerIcon?: ReactNode
  title: string
  description?: string
  children?: ReactNode
  /**
   * Ações do rodapé. Ficam dentro de `<form method="dialog">`: todo botão `type="submit"`
   * fecha o diálogo e define `returnValue` com o seu `value`. Para confirmações, ponha
   * `autoFocus` na ação mais segura.
   */
  footer?: ReactNode
  /** Clicar no fundo fecha o diálogo. Desligue em fluxos com dados não salvos. */
  dismissOnBackdrop?: boolean
  onClose?: (returnValue: string) => void
}

export function Dialog({
  triggerLabel,
  triggerVariant = 'secondary',
  triggerIcon,
  title,
  description,
  children,
  footer,
  dismissOnBackdrop = true,
  onClose,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  function open() {
    dialogRef.current?.showModal()
  }

  function close() {
    dialogRef.current?.close()
  }

  function handleClose() {
    // Devolve o foco a quem abriu o diálogo, mesmo em navegadores que não o fazem sozinhos.
    triggerRef.current?.focus()
    onClose?.(dialogRef.current?.returnValue ?? '')
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return
    const focusable = [
      ...event.currentTarget.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
      ),
    ].filter((element) => element.getClientRects().length > 0)
    const first = focusable[0]
    const last = focusable.at(-1)
    if (first === undefined || last === undefined) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    // O conteúdo ocupa toda a caixa do <dialog>: um clique cujo alvo é o próprio elemento
    // aconteceu no ::backdrop.
    if (dismissOnBackdrop && event.target === event.currentTarget) close()
  }

  return (
    <>
      <Button ref={triggerRef} variant={triggerVariant} icon={triggerIcon} onClick={open}>
        {triggerLabel}
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={description === undefined ? undefined : descriptionId}
        onClose={handleClose}
        onClick={handleBackdropClick}
        onKeyDown={handleKeyDown}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-lg border border-line bg-surface p-0 text-ink shadow-overlay transition-[opacity,translate] duration-(--duration-base) ease-enter backdrop:bg-scrim starting:open:translate-y-2 starting:open:opacity-0"
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            <h2 id={titleId} className="text-xl font-semibold tracking-tight">
              {title}
            </h2>
            {description !== undefined && (
              <p id={descriptionId} className="mt-1.5 text-ink-muted">
                {description}
              </p>
            )}
          </div>
          <IconButton label="Fechar" icon={<X />} onClick={close} className="-mt-1.5 -mr-2" />
        </div>
        {children !== undefined && <div className="px-5 pt-4 sm:px-6">{children}</div>}
        {footer === undefined ? (
          <div className="h-5 sm:h-6" />
        ) : (
          <form
            method="dialog"
            className="mt-5 flex flex-col-reverse gap-2 border-t border-line bg-canvas px-5 py-4 sm:flex-row sm:justify-end sm:px-6"
          >
            {footer}
          </form>
        )}
      </dialog>
    </>
  )
}
