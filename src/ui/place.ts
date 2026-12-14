import { addFixture, lastFixtureId } from '../model/actions'
import { MAX_FIXTURES } from '../model/fixture-types'
import { aimFor } from '../model/placement'
import type { Store } from '../model/store'
import type { Spot } from '../render3d/placement'
import type { Viewport } from '../render3d/scene'
import { toast } from './toast'
import type { UiState } from './ui-state'

/** Crea un foco del catálogo en la posición elegida y lo deja seleccionado. */
export function dropFixture(store: Store, ui: UiState, vp: Viewport, type: string, spot: Spot): void {
  if (store.getState().fixtures.length >= MAX_FIXTURES) {
    toast(`Máximo de ${MAX_FIXTURES} focos alcanzado.`)
    return
  }
  store.dispatch(
    addFixture(type, {
      position: { x: spot.x, y: +spot.y.toFixed(2), z: spot.z },
      target: aimFor(spot.k, spot.x, spot.z, { sx: vp.sx, sy: vp.sy, sz: vp.sz }),
      zone: spot.k,
    }),
  )
  ui.setArm(null)
  ui.select(lastFixtureId(store.getState()), false)
}
