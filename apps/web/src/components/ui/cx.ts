/**
 * Junta classes ignorando valores falsos. Não resolve conflitos de utilitários: por convenção,
 * o `className` recebido de fora serve para posicionamento (margem, largura, grid), nunca para
 * redefinir a aparência de um componente. Variações visuais são props tipadas.
 */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}
