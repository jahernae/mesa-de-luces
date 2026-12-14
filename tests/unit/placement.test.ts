import { describe, expect, it } from 'vitest'
import { aimFor } from '../../src/model/placement'

const one = { sx: 1, sy: 1, sz: 1 }

describe('aimFor', () => {
  it('cabina apunta al centro', () => {
    expect(aimFor('cabina', 3, 10, one)).toEqual({ x: 0, y: 1.5, z: 0 })
  })

  it('sala apunta hacia el escenario', () => {
    expect(aimFor('foh', 5, 9, one)).toEqual({ x: 2, y: 1, z: 1 })
  })

  it('varas: delantera al suelo, media a la escena, trasera al ciclorama', () => {
    expect(aimFor('vara', 2, 3, one)).toEqual({ x: 2, y: 0, z: 3 })
    expect(aimFor('vara', 2, -3, one)).toEqual({ x: 1, y: 1.2, z: 1.5 })
    expect(aimFor('vara', 2, -5, one)).toEqual({ x: 2, y: 1.5, z: -7.4 })
  })

  it('lateral apunta al lado contrario', () => {
    expect(aimFor('lateral', 7, 0, one).x).toBe(-1.5)
    expect(aimFor('lateral', -7, 0, one).x).toBe(1.5)
  })

  it('zonas de suelo y proscenio', () => {
    expect(aimFor('cicl', 4, -6, one)).toEqual({ x: 4, y: 5.5, z: -7.4 })
    expect(aimFor('proscenio', 5, 5, one)).toEqual({ x: 2, y: 1.6, z: 1.5 })
    expect(aimFor('suelo', 5, -6, one)).toEqual({ x: -1, y: 2.5, z: -7 })
  })

  it('se ajusta a las medidas del escenario', () => {
    const r = { sx: 2, sy: 0.5, sz: 2 }
    // x=10,z=18 equivale a x=5,z=9 en el escenario base: foh → (2, 1, 1) → escalado
    expect(aimFor('foh', 10, 18, r)).toEqual({ x: 4, y: 0.5, z: 2 })
  })
})
