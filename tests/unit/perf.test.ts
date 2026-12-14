import { describe, expect, it } from 'vitest'
import { addFixture, addScene, setActiveScene } from '../../src/model/actions'
import { createSeedMontaje } from '../../src/model/seed'
import { createStore } from '../../src/model/store'
import { montajeToCsv } from '../../src/export/csv'
import { jsonToMontaje, montajeToJson } from '../../src/export/json'

/** Montaje grande: 30 focos (máximo de la app) y 50 escenas. */
function big() {
  const store = createStore(createSeedMontaje())
  for (let i = 0; i < 30; i++) store.dispatch(addFixture('par64'))
  for (let i = 0; i < 46; i++) store.dispatch(addScene('copy'))
  return store
}

describe('rendimiento del modelo', () => {
  const store = big()
  it('tiene el tamaño esperado', () => {
    expect(store.getState().fixtures.length).toBe(30)
    expect(store.getState().scenes.length).toBe(50)
  })
  it('cambiar de escena tarda menos de 500 ms', () => {
    const t = performance.now()
    for (let i = 0; i < 50; i++) store.dispatch(setActiveScene(i))
    expect((performance.now() - t) / 50).toBeLessThan(500)
  })
  it('exportar y reimportar tarda menos de 2 s', () => {
    const t = performance.now()
    const m = jsonToMontaje(montajeToJson(store.getState()))
    montajeToCsv(m)
    expect(performance.now() - t).toBeLessThan(2000)
  })
})
