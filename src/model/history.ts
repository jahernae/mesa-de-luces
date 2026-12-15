import type { Montaje } from './types'

/** Historial de deshacer/rehacer, solo en memoria. Ver specs/002-rediseno-interfaz/data-model.md § Historial */
export interface History {
  past: Montaje[]
  future: Montaje[]
  lastGroup?: { key: string; at: number }
}

export const HISTORY_LIMIT = 100
/** Tiempo máximo entre dos cambios del mismo gesto para fundirlos en un paso. */
export const GROUP_WINDOW_MS = 600

export const emptyHistory = (): History => ({ past: [], future: [] })

/** Un cambio que solo mueve la escena activa (navegar) no se registra. */
export function isNavigationOnly(prev: Montaje, next: Montaje): boolean {
  return next.scenes === prev.scenes && next.fixtures === prev.fixtures && next.stage === prev.stage && next.counters === prev.counters
}

/** Registra `prev` como estado al que volver, salvo que se funda con el paso anterior del mismo gesto. */
export function record(h: History, prev: Montaje, group: string | undefined, now: number): History {
  const merge = group !== undefined && h.lastGroup?.key === group && now - h.lastGroup.at < GROUP_WINDOW_MS && h.past.length > 0
  const past = merge ? h.past : [...h.past, prev].slice(-HISTORY_LIMIT)
  return { past, future: [], lastGroup: group !== undefined ? { key: group, at: now } : undefined }
}

const keepScene = (m: Montaje, active: number): Montaje => {
  const a = Math.max(0, Math.min(m.scenes.length - 1, active))
  return a === m.activeScene ? m : { ...m, activeScene: a }
}

/** Vuelve al estado anterior conservando la escena activa actual. `null` si no hay nada que deshacer. */
export function undo(h: History, current: Montaje): { history: History; state: Montaje } | null {
  const prev = h.past[h.past.length - 1]
  if (!prev) return null
  return { history: { past: h.past.slice(0, -1), future: [current, ...h.future] }, state: keepScene(prev, current.activeScene) }
}

export function redo(h: History, current: Montaje): { history: History; state: Montaje } | null {
  const next = h.future[0]
  if (!next) return null
  return {
    history: { past: [...h.past, current].slice(-HISTORY_LIMIT), future: h.future.slice(1) },
    state: keepScene(next, current.activeScene),
  }
}
