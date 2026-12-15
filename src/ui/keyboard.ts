import type { Command } from './commands'
import { matchesShortcut } from './commands'
import { isTyping } from './dom'
import type { UiState } from './ui-state'

/** Cierra lo que haya abierto, de lo más encima a lo más debajo. Cada cierre devuelve `true` si cerró algo. */
export type Closer = () => boolean

const NON_TEXT = ['range', 'checkbox', 'radio', 'color', 'button', 'submit']
/** Campo donde se escribe texto (tiene su propio deshacer). */
const isTextField = (t: EventTarget | null): boolean =>
  t instanceof HTMLTextAreaElement || (t instanceof HTMLInputElement && !NON_TEXT.includes(t.type))

/**
 * Atajos globales. Esc cierra diálogos y menús, cancela el foco armado o quita la selección.
 * El resto sale del registro de comandos. Las teclas sin Ctrl no actúan mientras se escribe en un campo.
 */
export function mountKeyboard(
  ui: UiState,
  closers: Closer[] = [],
  commands: () => Command[] = () => [],
  onIdleEscape?: () => void,
  /** Tecla para lo elegido en el escenario (p. ej. moverlo con flechas); `true` si la usó. */
  onStageKey?: (e: KeyboardEvent) => boolean,
): void {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      for (const close of closers) if (close()) return
      if (ui.arm) ui.setArm(null)
      else if (ui.selected.size || ui.actor) ui.clear()
      else onIdleEscape?.()
      return
    }
    const withCtrl = e.ctrlKey || e.metaKey
    if (!withCtrl && isTyping(e.target)) return
    // En campos de texto, Ctrl+Z es el deshacer del propio campo, salvo Ctrl+K.
    if (withCtrl && isTextField(e.target) && e.key.toLowerCase() !== 'k') return
    // Las flechas dentro de menús, hojas o listas son de esos controles.
    const inWidget = e.target instanceof Element && e.target.closest('.pop, .sheet, [role="listbox"], [role="menu"]')
    if (!withCtrl && !inWidget && onStageKey?.(e)) {
      e.preventDefault()
      return
    }
    for (const c of commands()) {
      if (!c.shortcut?.some((s) => matchesShortcut(e, s))) continue
      if (c.enabled?.() === false) return
      e.preventDefault()
      c.run()
      return
    }
  })
}
