'use client'

// Client Component: abrir um <dialog> modal exige `showModal()`. O navegador cuida do resto:
// foco movido para dentro, fundo inerte e Escape. Este componente acrescenta:
// - o ciclo de Tab (sem ele, o Chromium deixa o foco sair para a interface do navegador);
// - a transição de saída: todo pedido de fechamento (Escape, botão Fechar, clique no fundo,
//   ações do rodapé) marca o diálogo com `data-closing`, espera as transições CSS em curso
//   terminarem e só então chama `close()`. Enquanto isso o diálogo continua modal — o fundo
//   segue inerte — e ignora cliques e novos pedidos de fechamento.

import { X } from 'lucide-react'
import {
  useId,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react'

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
  // Cada abertura ganha um número; um fechamento animado só conclui se ainda pertence à
  // abertura em curso (evita fechar um diálogo reaberto por um pedido antigo).
  const session = useRef(0)
  const closing = useRef(false)
  const titleId = useId()
  const descriptionId = useId()

  function open() {
    const dialog = dialogRef.current
    if (dialog === null || dialog.open) return
    session.current += 1
    closing.current = false
    dialog.removeAttribute('data-closing')
    dialog.showModal()
  }

  function requestClose(returnValue?: string) {
    const dialog = dialogRef.current
    if (dialog === null || !dialog.open || closing.current) return
    closing.current = true
    const current = session.current
    dialog.setAttribute('data-closing', '')
    // `getAnimations` atualiza os estilos: as transições de saída já aparecem aqui.
    const running = dialog.getAnimations({ subtree: true }).map((animation) => animation.finished)
    void Promise.allSettled(running).then(() => {
      if (session.current === current && closing.current) dialog.close(returnValue)
    })
  }

  function handleClose() {
    closing.current = false
    dialogRef.current?.removeAttribute('data-closing')
    // Devolve o foco a quem abriu o diálogo, mesmo em navegadores que não o fazem sozinhos.
    triggerRef.current?.focus()
    onClose?.(dialogRef.current?.returnValue ?? '')
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    // Escape: o navegador fecharia na hora; a saída animada assume.
    event.preventDefault()
    requestClose()
  }

  function handleSubmit(event: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    event.preventDefault()
    // O botão que enviou o formulário define o returnValue, como no fechamento nativo.
    const submitter = event.nativeEvent.submitter
    requestClose(submitter instanceof HTMLButtonElement ? submitter.value : '')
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
    if (dismissOnBackdrop && event.target === event.currentTarget) requestClose()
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
        onCancel={handleCancel}
        onClick={handleBackdropClick}
        onKeyDown={handleKeyDown}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-lg border border-line bg-surface p-0 text-ink shadow-overlay transition-[opacity,translate,scale] duration-(--duration-base) ease-enter backdrop:bg-scrim backdrop:transition-opacity backdrop:duration-(--duration-base) data-closing:pointer-events-none data-closing:translate-y-1 data-closing:scale-[0.99] data-closing:opacity-0 data-closing:duration-(--duration-fast) data-closing:ease-exit data-closing:backdrop:opacity-0 data-closing:backdrop:duration-(--duration-fast) starting:open:translate-y-2 starting:open:opacity-0 starting:open:backdrop:opacity-0"
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            <h2 id={titleId} className="text-xl font-semibold">
              {title}
            </h2>
            {description !== undefined && (
              <p id={descriptionId} className="mt-1.5 text-ink-muted">
                {description}
              </p>
            )}
          </div>
          <IconButton
            label="Fechar"
            icon={<X />}
            onClick={() => {
              requestClose()
            }}
            className="-mt-1.5 -mr-2"
          />
        </div>
        {children !== undefined && <div className="px-5 pt-4 sm:px-6">{children}</div>}
        {footer === undefined ? (
          <div className="h-5 sm:h-6" />
        ) : (
          <form
            method="dialog"
            onSubmit={handleSubmit}
            className="mt-5 flex flex-col-reverse gap-2 border-t border-line bg-canvas px-5 py-4 sm:flex-row sm:justify-end sm:px-6"
          >
            {footer}
          </form>
        )}
      </dialog>
    </>
  )
}
