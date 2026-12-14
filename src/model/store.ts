import type { Action, Montaje } from './types'

export type Listener = (state: Montaje, prev: Montaje) => void

export interface Store {
  getState(): Montaje
  /** Aplica una acción pura. Si devuelve el mismo estado, no notifica. */
  dispatch(action: Action): void
  /** Devuelve la función para darse de baja. */
  subscribe(listener: Listener): () => void
}

export function createStore(initial: Montaje): Store {
  let state = initial
  const listeners = new Set<Listener>()
  return {
    getState: () => state,
    dispatch(action) {
      const next = action(state)
      if (next === state) return
      const prev = state
      state = next
      listeners.forEach((l) => l(next, prev))
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
