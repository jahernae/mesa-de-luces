import { getActive, moveActor, moveFixture } from '../model/actions'
import type { Store } from '../model/store'
import type { UiState } from './ui-state'

/** Paso de las flechas en metros; con Mayús, el paso grande. */
export const NUDGE_STEP = 0.25
export const NUDGE_STEP_BIG = 1

const DIR: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/**
 * Mueve con las flechas lo elegido: un personaje en las cuatro direcciones (↑ hacia el fondo)
 * y los focos a lo largo de su vara (← →). Devuelve `true` si ha movido algo.
 * Las pulsaciones seguidas cuentan como un solo paso de deshacer.
 */
export function nudge(store: Store, ui: UiState, e: KeyboardEvent): boolean {
  const dir = DIR[e.key]
  if (!dir || e.ctrlKey || e.metaKey || e.altKey) return false
  const step = e.shiftKey ? NUDGE_STEP_BIG : NUDGE_STEP
  const m = store.getState()
  const [dx, dz] = dir

  if (ui.actor) {
    const a = getActive(m).actors.find((x) => x.id === ui.actor)
    if (!a) return false
    const pos = { x: round(a.position.x + dx * step), z: round(a.position.z + dz * step) }
    store.dispatch(moveActor(a.id, pos), { group: `nudge:${a.id}` })
    return true
  }

  if (ui.selected.size && dx !== 0) {
    const half = m.stage.width / 2
    const ids = [...ui.selected]
    for (const f of m.fixtures) {
      if (!ui.selected.has(f.id)) continue
      const x = round(Math.max(-half, Math.min(half, f.position.x + dx * step)))
      store.dispatch(moveFixture(f.id, { ...f.position, x }), { group: `nudge:${ids.join(',')}` })
    }
    return true
  }
  // Con focos elegidos, ↑ ↓ no hacen nada pero tampoco cambian de escena por sorpresa.
  return ui.selected.size > 0
}

const round = (v: number): number => Math.round(v * 100) / 100
