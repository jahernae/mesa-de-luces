import { describe, expect, it } from 'vitest'
import { createSeedMontaje } from '../../src/model/seed'
import { MontajeError, normalizeMontaje } from '../../src/model/validate'

const seedJson = (): Record<string, any> => JSON.parse(JSON.stringify(createSeedMontaje()))

describe('normalizeMontaje', () => {
  it('acepta el montaje inicial y lo devuelve igual', () => {
    const m = createSeedMontaje()
    expect(normalizeMontaje(JSON.parse(JSON.stringify(m)))).toEqual(m)
  })

  it('rechaza lo que no es un objeto', () => {
    for (const bad of [null, 5, 'x', [], undefined]) {
      expect(() => normalizeMontaje(bad)).toThrow(MontajeError)
    }
  })

  it('rechaza versiones futuras con un mensaje claro', () => {
    const d = seedJson()
    d.schemaVersion = 99
    expect(() => normalizeMontaje(d)).toThrow(/versión más nueva/)
  })

  it('rechaza formato sin versión (los datos antiguos se migran antes)', () => {
    const d = seedJson()
    delete d.schemaVersion
    expect(() => normalizeMontaje(d)).toThrow(/no reconocido/)
  })

  it('rechaza escenario con medidas no positivas', () => {
    const d = seedJson()
    d.stage.width = 0
    expect(() => normalizeMontaje(d)).toThrow(/positivas/)
  })

  it('rechaza montaje sin focos o sin escenas', () => {
    const a = seedJson()
    a.fixtures = []
    expect(() => normalizeMontaje(a)).toThrow(/ningún foco/)
    const b = seedJson()
    b.scenes = []
    expect(() => normalizeMontaje(b)).toThrow(/ninguna escena/)
  })

  it('rechaza ids de foco repetidos', () => {
    const d = seedJson()
    d.fixtures[1].id = d.fixtures[0].id
    expect(() => normalizeMontaje(d)).toThrow(/mismo id/)
  })

  it('rechaza ids de personaje repetidos dentro de una escena, pero no entre escenas', () => {
    const d = seedJson()
    d.scenes[0].actors[1].id = d.scenes[0].actors[0].id
    expect(() => normalizeMontaje(d)).toThrow(/mismo id/)
    const ok = seedJson()
    ok.scenes[1].actors[0].id = ok.scenes[0].actors[0].id
    expect(() => normalizeMontaje(ok)).not.toThrow()
  })

  it('rellena estados que falten y descarta los de focos inexistentes', () => {
    const d = seedJson()
    delete d.scenes[0].states.f1
    d.scenes[0].states.fantasma = { on: true }
    const m = normalizeMontaje(d)
    expect(m.scenes[0]!.states['f1']).toMatchObject({ on: false, color: '#ffd9a0', intensity: 80 })
    expect(m.scenes[0]!.states['fantasma']).toBeUndefined()
  })

  it('normaliza color e intensidad', () => {
    const d = seedJson()
    d.scenes[0].states.f1.color = '#ABCDEF'
    d.scenes[0].states.f2.color = 'rojo'
    d.scenes[0].states.f3.intensity = 250
    const m = normalizeMontaje(d)
    expect(m.scenes[0]!.states['f1']!.color).toBe('#abcdef')
    expect(m.scenes[0]!.states['f2']!.color).toBe('#ffd9a0')
    expect(m.scenes[0]!.states['f3']!.intensity).toBe(100)
  })

  it('corrige escena activa fuera de rango y recalcula contadores bajos', () => {
    const d = seedJson()
    d.activeScene = 40
    d.counters = { fixture: 0, actor: 0 }
    const m = normalizeMontaje(d)
    expect(m.activeScene).toBe(0)
    expect(m.counters).toEqual({ fixture: 15, actor: 12 })
  })

  it('preserva campos extra y zona del foco', () => {
    const d = seedJson()
    d.fixtures[0].zone = 'foh'
    d.fixtures[0].extra = { rareza: 1 }
    const f = normalizeMontaje(d).fixtures[0]!
    expect(f.zone).toBe('foh')
    expect(f.extra).toEqual({ rareza: 1 })
  })

  it('un foco con posición inválida da error con su número', () => {
    const d = seedJson()
    d.fixtures[2].position = { x: 'a', y: 1, z: 1 }
    expect(() => normalizeMontaje(d)).toThrow(/foco 3/)
  })
})
