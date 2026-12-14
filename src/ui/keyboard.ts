import type { UiState } from './ui-state'

/** Cierra lo que haya abierto, de lo más encima a lo más debajo. Cada cierre devuelve `true` si cerró algo. */
export type Closer = () => boolean

/** Atajos globales. Esc: cierra diálogos y menús, cancela el foco armado o quita la selección. */
export function mountKeyboard(ui: UiState, closers: Closer[] = []): void {
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    for (const close of closers) if (close()) return
    if (ui.arm) ui.setArm(null)
    else if (ui.selected.size) ui.clear()
  })
}
