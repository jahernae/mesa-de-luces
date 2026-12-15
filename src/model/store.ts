import { emptyHistory, isNavigationOnly, record, redo as redoH, undo as undoH, type History } from './history'
import type { Action, Montaje } from './types'

export type Listener = (state: Montaje, prev: Montaje) => void

export interface DispatchOptions {
  /** Cambios consecutivos con la misma clave (arrastres, deslizadores) cuentan como un solo paso. */
  group?: string
  /** `false` para no registrar el cambio en el historial. */
  record?: boolean
}

export interface Store {
  getState(): Montaje
  /** Aplica una acción pura. Si devuelve el mismo estado, no notifica. */
  dispatch(action: Action, opts?: DispatchOptions): void
  /** Devuelve la función para darse de baja. */
  subscribe(listener: Listener): () => void
  undo(): boolean
  redo(): boolean
  canUndo(): boolean
  canRedo(): boolean
}

export function createStore(initial: Montaje, now: () => number = () => Date.now()): Store {
  let state = initial
  let history: History = emptyHistory()
  const listeners = new Set<Listener>()
  const set = (next: Montaje): void => {
    const prev = state
    state = next
    listeners.forEach((l) => l(next, prev))
  }
  return {
    getState: () => state,
    dispatch(action, opts = {}) {
      const next = action(state)
      if (next === state) return
      if (opts.record !== false && !isNavigationOnly(state, next)) history = record(history, state, opts.group, now())
      set(next)
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    undo() {
      const r = undoH(history, state)
      if (!r) return false
      history = r.history
      set(r.state)
      return true
    },
    redo() {
      const r = redoH(history, state)
      if (!r) return false
      history = r.history
      set(r.state)
      return true
    },
    canUndo: () => history.past.length > 0,
    canRedo: () => history.future.length > 0,
  }
}
