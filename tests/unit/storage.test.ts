// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it } from 'vitest'
import { createSeedMontaje } from '../../src/model/seed'
import { createStore } from '../../src/model/store'
import { allOff } from '../../src/model/actions'
import { legacyToV2, migrate } from '../../src/storage/migrations'
import { autosave, KEY, LEGACY_KEY, loadMontaje, saveMontaje } from '../../src/storage/persistence'

const legacy = (): unknown => JSON.parse(readFileSync('tests/fixtures/legacy-basic.json', 'utf8'))

describe('migración legacy → v2', () => {
  it('convierte campos, escenario, escena activa y extras', () => {
    const m = migrate(legacy())
    expect(m.schemaVersion).toBe(3)
    expect(m.stage).toEqual({ width: 20, depth: 10, height: 8 })
    expect(m.activeScene).toBe(1)
    expect(m.fixtures[0]?.position).toEqual({ x: -3, y: 6.6, z: 10 })
    expect(m.fixtures[0]?.extra).toEqual({ foo: 'bar' })
    expect(m.fixtures[1]?.zone).toBe('vara')
    expect(m.scenes[0]?.states.f1?.color).toBe('#ffd9a0')
    expect(m.scenes[0]?.states.f1?.beam).toBe(30)
    expect(m.scenes[0]?.actors[0]).toMatchObject({ id: 'a4', name: 'Ana', position: { x: 1, z: 2 } })
  })
  it('crea personajes por defecto si faltan y rellena focos sin estado', () => {
    const m = migrate(legacy())
    expect(m.scenes[1]?.actors).toHaveLength(3)
    expect(m.scenes[1]?.states.f2).toBeDefined()
    expect(m.counters.actor).toBeGreaterThanOrEqual(4)
  })
  it('rechaza datos corruptos o futuros con mensaje en español', () => {
    expect(() => migrate({ rig: [], scenes: [] })).toThrow(/focos o escenas/)
    expect(() => migrate(null)).toThrow()
    expect(() => migrate({ schemaVersion: 99 })).toThrow(/más nueva/)
    expect(() => legacyToV2({})).toThrow()
  })
  it('un v2 válido pasa tal cual', () => {
    const seed = createSeedMontaje()
    expect(migrate(JSON.parse(JSON.stringify(seed)))).toEqual(seed)
  })
})

describe('persistencia', () => {
  beforeEach(() => localStorage.clear())

  it('guarda y recarga', () => {
    const seed = createSeedMontaje()
    expect(saveMontaje(seed)).toBe(true)
    const r = loadMontaje()
    expect(r.ok && r.source).toBe('v2')
    expect(r.ok && r.montaje).toEqual(seed)
  })
  it('lee la clave legacy sin borrarla', () => {
    localStorage.setItem(LEGACY_KEY, JSON.stringify(legacy()))
    const r = loadMontaje()
    expect(r.ok && r.source).toBe('legacy')
    expect(localStorage.getItem(LEGACY_KEY)).not.toBeNull()
  })
  it('la clave nueva tiene prioridad sobre la legacy', () => {
    localStorage.setItem(LEGACY_KEY, JSON.stringify(legacy()))
    saveMontaje(createSeedMontaje())
    const r = loadMontaje()
    expect(r.ok && r.source).toBe('v2')
  })
  it('datos dañados: avisa y no los borra', () => {
    localStorage.setItem(KEY, '{no es json')
    const r = loadMontaje()
    expect(r).toMatchObject({ ok: false, reason: 'invalid' })
    expect(localStorage.getItem(KEY)).toBe('{no es json')
  })
  it('sin nada guardado devuelve vacío', () => {
    expect(loadMontaje()).toEqual({ ok: false, reason: 'empty' })
  })
  it('almacenamiento lleno: devuelve false', () => {
    const full = {
      setItem: () => {
        throw new Error('quota')
      },
    } as unknown as Storage
    expect(saveMontaje(createSeedMontaje(), full)).toBe(false)
  })
  it('autosave espera el debounce y avisa una vez si falla', async () => {
    const store = createStore(createSeedMontaje())
    let errors = 0
    autosave(store, () => errors++, localStorage, 20)
    store.dispatch(allOff)
    expect(localStorage.getItem(KEY)).toBeNull()
    await new Promise((r) => setTimeout(r, 60))
    expect(localStorage.getItem(KEY)).not.toBeNull()
    expect(errors).toBe(0)
  })
})
