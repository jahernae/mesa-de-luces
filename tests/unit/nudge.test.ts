// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { getActive } from '../../src/model/actions'
import { createSeedMontaje } from '../../src/model/seed'
import { createStore } from '../../src/model/store'
import { nudge, NUDGE_STEP, NUDGE_STEP_BIG } from '../../src/ui/nudge'
import { UiState } from '../../src/ui/ui-state'

const key = (k: string, shiftKey = false): KeyboardEvent => new KeyboardEvent('keydown', { key: k, shiftKey })

describe('mover con las flechas', () => {
  it('mueve un personaje en las cuatro direcciones y se deshace de una vez', () => {
    let now = 0
    const store = createStore(createSeedMontaje(), () => now)
    const ui = new UiState()
    const a = getActive(store.getState()).actors[0]!
    ui.pickActor(a.id)
    expect(nudge(store, ui, key('ArrowRight'))).toBe(true)
    now += 100
    nudge(store, ui, key('ArrowUp', true))
    const moved = getActive(store.getState()).actors[0]!.position
    expect(moved.x).toBeCloseTo(a.position.x + NUDGE_STEP)
    expect(moved.z).toBeCloseTo(a.position.z - NUDGE_STEP_BIG)
    store.undo()
    expect(getActive(store.getState()).actors[0]!.position).toEqual(a.position)
  })

  it('mueve los focos elegidos a lo largo de la vara sin salirse del escenario', () => {
    const store = createStore(createSeedMontaje())
    const ui = new UiState()
    const f = store.getState().fixtures[0]!
    ui.select(f.id, false)
    for (let i = 0; i < 200; i++) nudge(store, ui, key('ArrowRight', true))
    const after = store.getState().fixtures[0]!.position
    expect(after.x).toBe(store.getState().stage.width / 2)
    expect(after.z).toBe(f.position.z)
    // ↑ ↓ no mueven focos, pero se consumen para no cambiar de escena por sorpresa.
    expect(nudge(store, ui, key('ArrowUp'))).toBe(true)
    expect(store.getState().activeScene).toBe(0)
  })

  it('sin nada elegido deja las flechas para cambiar de escena', () => {
    const store = createStore(createSeedMontaje())
    expect(nudge(store, new UiState(), key('ArrowRight'))).toBe(false)
  })
})
