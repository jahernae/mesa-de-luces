import type { Store } from '../../model/store'
import { icon2 } from '../icons'

/** Botones Deshacer, Rehacer y Buscar; se activan o desactivan según el historial. */
export function mountQuickActions(root: HTMLElement, store: Store, openPalette: () => void): void {
  root.innerHTML = `
    <button type="button" class="qb" data-a="undo" aria-label="Deshacer" title="Deshacer (Ctrl+Z)">${icon2.undo}</button>
    <button type="button" class="qb" data-a="redo" aria-label="Rehacer" title="Rehacer (Ctrl+Mayús+Z)">${icon2.redo}</button>
    <button type="button" class="qb qs" data-a="find" aria-label="Buscar acción" title="Buscar acción (Ctrl+K)">${icon2.search}<span>Buscar</span><kbd>Ctrl K</kbd></button>`
  const undo = root.querySelector<HTMLButtonElement>('[data-a="undo"]')!
  const redo = root.querySelector<HTMLButtonElement>('[data-a="redo"]')!
  const sync = (): void => {
    undo.disabled = !store.canUndo()
    redo.disabled = !store.canRedo()
  }
  root.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (a === 'undo') store.undo()
    else if (a === 'redo') store.redo()
    else if (a === 'find') openPalette()
  })
  store.subscribe(sync)
  sync()
}
