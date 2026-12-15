import { describe, expect, it } from 'vitest'
import {
  addFixture,
  addScene,
  allOff,
  deleteActiveScene,
  renameScene,
  replaceMontaje,
  resizeStage,
  setActiveScene,
  setFixtureState,
} from '../../src/model/actions'
import { HISTORY_LIMIT } from '../../src/model/history'
import { createSeedMontaje } from '../../src/model/seed'
import { createStore } from '../../src/model/store'

function clockStore() {
  let t = 0
  const store = createStore(createSeedMontaje(), () => t)
  return { store, tick: (ms: number) => (t += ms) }
}

describe('historial', () => {
  it('deshace y rehace', () => {
    const { store } = clockStore()
    const a = store.getState()
    store.dispatch(allOff)
    const b = store.getState()
    expect(store.canUndo()).toBe(true)
    expect(store.undo()).toBe(true)
    expect(store.getState()).toEqual(a)
    expect(store.redo()).toBe(true)
    expect(store.getState()).toEqual(b)
    expect(store.canRedo()).toBe(false)
  })

  it('sin nada que deshacer devuelve false', () => {
    const { store } = clockStore()
    expect(store.canUndo()).toBe(false)
    expect(store.undo()).toBe(false)
    expect(store.redo()).toBe(false)
  })

  it('un cambio nuevo descarta rehacer', () => {
    const { store } = clockStore()
    store.dispatch(allOff)
    store.undo()
    store.dispatch(addScene('blank'))
    expect(store.canRedo()).toBe(false)
  })

  it('20 cambios variados se deshacen y rehacen exactamente', () => {
    const { store, tick } = clockStore()
    const start = store.getState()
    const ids = start.fixtures.map((f) => f.id)
    const steps = [
      allOff,
      addScene('copy'),
      renameScene(0, 'Uno'),
      resizeStage(20, 14, 9),
      addFixture('par64'),
      setFixtureState([ids[0]!], { intensity: 10 }),
      addScene('blank'),
      deleteActiveScene,
      setFixtureState([ids[1]!], { color: '#ff0000' }),
      addFixture('fresnel'),
    ]
    for (let i = 0; i < 20; i++) {
      store.dispatch(steps[i % steps.length]!)
      tick(1000)
    }
    const end = store.getState()
    let n = 0
    while (store.undo()) n++
    expect(store.getState().scenes).toEqual(start.scenes)
    expect(store.getState().fixtures).toEqual(start.fixtures)
    expect(store.getState().stage).toEqual(start.stage)
    while (store.redo()) n--
    expect(n).toBe(0)
    expect(store.getState().fixtures).toEqual(end.fixtures)
    expect(store.getState().scenes).toEqual(end.scenes)
  })

  it('agrupa un gesto continuo en un solo paso', () => {
    const { store, tick } = clockStore()
    const id = store.getState().fixtures[0]!.id
    for (let v = 0; v <= 50; v += 5) {
      store.dispatch(setFixtureState([id], { intensity: v }), { group: 'int' })
      tick(30)
    }
    store.undo()
    expect(store.canUndo()).toBe(false)
  })

  it('no agrupa si pasa demasiado tiempo o cambia la clave', () => {
    const { store, tick } = clockStore()
    const id = store.getState().fixtures[0]!.id
    store.dispatch(setFixtureState([id], { intensity: 1 }), { group: 'int' })
    tick(1000)
    store.dispatch(setFixtureState([id], { intensity: 2 }), { group: 'int' })
    store.dispatch(setFixtureState([id], { beam: 30 }), { group: 'beam' })
    let n = 0
    while (store.undo()) n++
    expect(n).toBe(3)
  })

  it('navegar entre escenas no se registra y deshacer conserva la escena activa', () => {
    const { store } = clockStore()
    store.dispatch(allOff)
    store.dispatch(setActiveScene(2))
    store.undo()
    expect(store.canUndo()).toBe(false)
    expect(store.getState().activeScene).toBe(2)
  })

  it('restaurar una copia se puede deshacer', () => {
    const { store } = clockStore()
    const before = store.getState()
    const other = structuredClone(before)
    other.scenes = other.scenes.slice(0, 1)
    other.activeScene = 0
    store.dispatch(replaceMontaje(other))
    store.undo()
    expect(store.getState().scenes).toEqual(before.scenes)
  })

  it('acota la escena activa al deshacer si sobran', () => {
    const { store } = clockStore()
    store.dispatch(addScene('copy'))
    store.dispatch(setActiveScene(4))
    store.undo()
    expect(store.getState().activeScene).toBe(3)
  })

  it(`limita el historial a ${HISTORY_LIMIT} pasos`, () => {
    const { store, tick } = clockStore()
    const id = store.getState().fixtures[0]!.id
    for (let i = 0; i < HISTORY_LIMIT + 20; i++) {
      store.dispatch(setFixtureState([id], { intensity: i % 100 }))
      tick(1000)
    }
    let n = 0
    while (store.undo()) n++
    expect(n).toBe(HISTORY_LIMIT)
  })
})
