import { describe, expect, it } from 'vitest'
import { CATALOG, categories, searchCatalog } from '../../src/catalog/catalog'
import { FIXTURE_TYPES, typeDef } from '../../src/model/fixture-types'

describe('catálogo', () => {
  it('tiene los 21 focos del original, con claves únicas', () => {
    expect(CATALOG).toHaveLength(21)
    expect(new Set(CATALOG.map((i) => i.key)).size).toBe(21)
  })

  it('todos los focos del catálogo son tipos válidos con zonas', () => {
    for (const item of CATALOG) {
      expect(FIXTURE_TYPES[item.key]?.zones.length).toBeGreaterThan(0)
    }
  })

  it('agrupa en 6 categorías', () => {
    expect(categories()).toHaveLength(6)
  })

  it('busca sin distinguir mayúsculas ni tildes', () => {
    expect(searchCatalog('banador').map((i) => i.key)).toContain('asim')
    expect(searchCatalog('PAR').length).toBeGreaterThan(0)
  })

  it('busca por zona', () => {
    expect(searchCatalog('cabina').map((i) => i.key)).toEqual(['seg'])
  })

  it('consulta vacía devuelve todo; sin coincidencias, nada', () => {
    expect(searchCatalog('')).toHaveLength(21)
    expect(searchCatalog('zzzz')).toHaveLength(0)
  })
})

describe('tipos de foco', () => {
  it('incluye los 7 del montaje inicial', () => {
    for (const t of ['frontal', 'contra', 'lateral', 'cenital', 'ciclorama', 'pie', 'seguidor']) {
      expect(FIXTURE_TYPES[t]).toBeDefined()
    }
  })

  it('un tipo desconocido devuelve una definición genérica', () => {
    expect(typeDef('inventado').beam).toBe(20)
  })
})
