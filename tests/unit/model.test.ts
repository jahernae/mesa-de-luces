import { describe, expect, it, vi } from 'vitest'
import {
  addActor,
  addFixture,
  addScene,
  allOff,
  copyStateToType,
  deleteActiveScene,
  getActive,
  lastFixtureId,
  moveActor,
  moveFixture,
  removeActor,
  removeFixtures,
  renameScene,
  resizeStage,
  setActiveScene,
  setFixtureState,
  updateActor,
} from '../../src/model/actions'
import { MAX_FIXTURES } from '../../src/model/fixture-types'
import { createSeedMontaje } from '../../src/model/seed'
import { createStore } from '../../src/model/store'

const seed = () => createSeedMontaje()

describe('montaje inicial', () => {
  it('tiene 15 focos, 4 escenas, 3 personajes por escena y escenario 16×12,5×10', () => {
    const m = seed()
    expect(m.fixtures).toHaveLength(15)
    expect(m.scenes).toHaveLength(4)
    m.scenes.forEach((s) => expect(s.actors).toHaveLength(3))
    expect(m.stage).toEqual({ width: 16, depth: 12.5, height: 10 })
    expect(m.schemaVersion).toBe(2)
  })

  it('cada escena tiene estado para cada foco', () => {
    const m = seed()
    for (const s of m.scenes) for (const f of m.fixtures) expect(s.states[f.id]).toBeDefined()
  })

  it('escena 1: encendidos solo frontales y ciclorama, con sus colores', () => {
    const m = seed()
    const s = m.scenes[0]!
    const on = m.fixtures.filter((f) => s.states[f.id]!.on).map((f) => f.type)
    expect(new Set(on)).toEqual(new Set(['frontal', 'ciclorama']))
    expect(s.states['f1']!.color).toBe('#ffd9a0')
    expect(s.states['f1']!.intensity).toBe(70)
  })

  it('ids de foco y de personaje únicos; contadores coherentes', () => {
    const m = seed()
    expect(new Set(m.fixtures.map((f) => f.id)).size).toBe(15)
    expect(m.counters).toEqual({ fixture: 15, actor: 12 })
  })

  it('posiciones iniciales como el original (frontal 1 en x=0, y=6, z=9)', () => {
    const f = seed().fixtures[0]!
    expect(f.position).toEqual({ x: 0, y: 6, z: 9 })
    expect(f.target).toEqual({ x: 0, y: 1, z: 1 })
  })
})

describe('acciones sobre focos', () => {
  it('no mutan el estado anterior', () => {
    const m = seed()
    const before = JSON.stringify(m)
    addFixture('par64')(m)
    setFixtureState(['f1'], { intensity: 10 })(m)
    resizeStage(20, 10, 8)(m)
    expect(JSON.stringify(m)).toBe(before)
  })

  it('addFixture añade el foco, con estado en todas las escenas y encendido solo en la activa', () => {
    const m = addFixture('par64')(seed())
    const id = lastFixtureId(m)
    expect(m.fixtures).toHaveLength(16)
    expect(m.scenes.map((s) => s.states[id]!.on)).toEqual([true, false, false, false])
    expect(m.fixtures.at(-1)!.name).toBe('PAR 64 1')
  })

  it('addFixture respeta el máximo', () => {
    let m = seed()
    for (let i = 0; i < 40; i++) m = addFixture('par64')(m)
    expect(m.fixtures).toHaveLength(MAX_FIXTURES)
  })

  it('addFixture con colocación guarda zona y posición', () => {
    const m = addFixture('seg', {
      position: { x: 1, y: 2, z: 3 },
      target: { x: 0, y: 1.5, z: 0 },
      zone: 'cabina',
    })(seed())
    const f = m.fixtures.at(-1)!
    expect(f.zone).toBe('cabina')
    expect(f.position).toEqual({ x: 1, y: 2, z: 3 })
  })

  it('removeFixtures quita focos y sus estados', () => {
    const m = removeFixtures(['f1', 'f2'])(seed())
    expect(m.fixtures).toHaveLength(13)
    m.scenes.forEach((s) => expect(s.states['f1']).toBeUndefined())
  })

  it('removeFixtures no deja el montaje sin focos', () => {
    const m = seed()
    const all = m.fixtures.map((f) => f.id)
    expect(removeFixtures(all)(m)).toBe(m)
  })

  it('moveFixture cambia la posición', () => {
    const m = moveFixture('f1', { x: 4, y: 5, z: 6 }, 'foh')(seed())
    expect(m.fixtures[0]!.position).toEqual({ x: 4, y: 5, z: 6 })
    expect(m.fixtures[0]!.zone).toBe('foh')
  })
})

describe('estado de focos en la escena activa', () => {
  it('cambia varios focos y solo en la escena activa', () => {
    const m = setFixtureState(['f1', 'f2'], { color: '#FF0000', on: false })(seed())
    expect(m.scenes[0]!.states['f1']!.color).toBe('#ff0000')
    expect(m.scenes[0]!.states['f2']!.on).toBe(false)
    expect(m.scenes[1]!.states['f1']!.color).not.toBe('#ff0000')
  })

  it('limita intensidad a 0–100', () => {
    const m = setFixtureState(['f1'], { intensity: 500 })(seed())
    expect(m.scenes[0]!.states['f1']!.intensity).toBe(100)
    expect(setFixtureState(['f1'], { intensity: -5 })(m).scenes[0]!.states['f1']!.intensity).toBe(0)
  })

  it('cambia el punto de mira', () => {
    const m = setFixtureState(['f1'], { target: { x: 2 } })(seed())
    expect(m.scenes[0]!.states['f1']!.target.x).toBe(2)
    expect(m.scenes[0]!.states['f1']!.target.z).toBe(1)
  })

  it('copyStateToType copia a los focos del mismo tipo', () => {
    let m = setFixtureState(['f1'], { color: '#00ff00', intensity: 33, beam: 40 })(seed())
    m = copyStateToType('f1')(m)
    for (const id of ['f2', 'f3']) {
      expect(m.scenes[0]!.states[id]).toMatchObject({ color: '#00ff00', intensity: 33, beam: 40 })
    }
    expect(m.scenes[0]!.states['f4']!.color).not.toBe('#00ff00')
  })

  it('allOff apaga todo en la escena activa', () => {
    const m = allOff(seed())
    expect(Object.values(getActive(m).states).every((s) => !s.on)).toBe(true)
    expect(Object.values(m.scenes[1]!.states).some((s) => s.on)).toBe(true)
  })
})

describe('escenas', () => {
  it('setActiveScene da la vuelta por los extremos', () => {
    expect(setActiveScene(-1)(seed()).activeScene).toBe(3)
    expect(setActiveScene(4)(seed()).activeScene).toBe(0)
  })

  it('addScene blank inserta una escena apagada tras la activa y la activa', () => {
    const m = addScene('blank')(seed())
    expect(m.scenes).toHaveLength(5)
    expect(m.activeScene).toBe(1)
    expect(getActive(m).name).toBe('Escena nueva')
    expect(Object.values(getActive(m).states).every((s) => !s.on)).toBe(true)
  })

  it('addScene copy duplica estado y personajes', () => {
    const m = addScene('copy')(seed())
    expect(getActive(m).name).toBe('1 · Apertura (copia)')
    expect(getActive(m).states).toEqual(m.scenes[0]!.states)
    expect(getActive(m).actors).toEqual(m.scenes[0]!.actors)
  })

  it('renameScene', () => {
    expect(renameScene(2, 'Final')(seed()).scenes[2]!.name).toBe('Final')
  })

  it('deleteActiveScene elimina y ajusta la activa; nunca deja cero', () => {
    let m = setActiveScene(3)(seed())
    m = deleteActiveScene(m)
    expect(m.scenes).toHaveLength(3)
    expect(m.activeScene).toBe(2)
    let one = seed()
    while (one.scenes.length > 1) one = deleteActiveScene(one)
    expect(deleteActiveScene(one)).toBe(one)
  })
})

describe('personajes', () => {
  it('addActor añade a la escena activa con id nuevo', () => {
    const m = addActor(seed())
    expect(getActive(m).actors).toHaveLength(4)
    expect(getActive(m).actors[3]!.name).toBe('Personaje 4')
    expect(m.counters.actor).toBe(13)
    expect(m.scenes[1]!.actors).toHaveLength(3)
  })

  it('moveActor limita al escenario', () => {
    const m = moveActor('a1', { x: 999, z: -999 })(seed())
    const a = getActive(m).actors[0]!
    expect(a.position.x).toBe(7.5)
    expect(a.position.z).toBeCloseTo(-7, 5)
  })

  it('updateActor y removeActor', () => {
    let m = updateActor('a1', { name: 'Hamlet', color: '#AABBCC' })(seed())
    expect(getActive(m).actors[0]).toMatchObject({ name: 'Hamlet', color: '#aabbcc' })
    m = removeActor('a1')(m)
    expect(getActive(m).actors).toHaveLength(2)
  })
})

describe('escenario', () => {
  it('resizeStage reajusta focos, puntos de mira y personajes en proporción', () => {
    const m = resizeStage(32, 12.5, 10)(seed())
    expect(m.stage).toEqual({ width: 32, depth: 12.5, height: 10 })
    expect(m.fixtures[1]!.position.x).toBe(-6)
    expect(m.fixtures[1]!.position.z).toBe(9)
    expect(m.scenes[0]!.states['f2']!.target.x).toBe(-2.4)
    expect(m.scenes[0]!.actors[0]!.position.x).toBe(-4)
  })

  it('resizeStage limita las medidas', () => {
    const m = resizeStage(1000, 1, 1)(seed())
    expect(m.stage).toEqual({ width: 40, depth: 5, height: 4 })
  })
})

describe('store', () => {
  it('notifica cambios con estado nuevo y previo; ignora acciones sin efecto', () => {
    const store = createStore(seed())
    const spy = vi.fn()
    const off = store.subscribe(spy)
    store.dispatch(setActiveScene(0)) // sin efecto
    expect(spy).not.toHaveBeenCalled()
    store.dispatch(setActiveScene(1))
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy.mock.calls[0]![0].activeScene).toBe(1)
    expect(spy.mock.calls[0]![1].activeScene).toBe(0)
    off()
    store.dispatch(setActiveScene(2))
    expect(spy).toHaveBeenCalledTimes(1)
    expect(store.getState().activeScene).toBe(2)
  })
})
