import { removeFixtures } from '../model/actions'
import type { Store } from '../model/store'
import { toast } from './toast'
import type { UiState } from './ui-state'

/** Quita los focos seleccionados (menú y panel). Nunca deja el montaje sin focos. */
export function deleteSelectedFixtures(store: Store, ui: UiState): void {
  if (!ui.selected.size) {
    toast('Selecciona antes algún foco')
    return
  }
  store.dispatch(removeFixtures([...ui.selected]))
  ui.prune(new Set(store.getState().fixtures.map((f) => f.id)))
}
