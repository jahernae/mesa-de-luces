import { describe, expect, it } from 'vitest'
import { montajeToCsv } from '../../src/export/csv'
import { jsonToMontaje, montajeToJson } from '../../src/export/json'
import { createSeedMontaje } from '../../src/model/seed'

describe('CSV', () => {
  const m = createSeedMontaje()
  const csv = montajeToCsv(m)
  const lines = csv.slice(1).split('\n')
  it('lleva BOM, cabecera original y una fila por foco y escena', () => {
    expect(csv.charCodeAt(0)).toBe(0xfeff)
    expect(lines[0]).toBe(
      '"escena","foco","tipo","x","y","z","encendido","intensidad_pct","nivel_0_255","color_hex","R","G","B","apertura_grados","apunta_x","apunta_z"',
    )
    expect(lines).toHaveLength(1 + m.scenes.length * m.fixtures.length)
  })
  it('calcula nivel y RGB', () => {
    const f = m.fixtures[0]!
    const s = m.scenes[0]!.states[f.id]!
    const cols = lines[1]!.split('","').map((c) => c.replace(/"/g, ''))
    expect(cols[0]).toBe(`1 ${m.scenes[0]!.name}`)
    expect(+cols[8]!).toBe(Math.round(s.intensity * 2.55))
    expect(+cols[10]!).toBe(Number.parseInt(s.color.slice(1, 3), 16))
  })
  it('escapa comillas', () => {
    const x = createSeedMontaje()
    x.scenes[0]!.name = 'Di "hola"'
    expect(montajeToCsv(x)).toContain('"1 Di ""hola"""')
  })
})

describe('JSON', () => {
  it('ida y vuelta', () => {
    const m = createSeedMontaje()
    expect(jsonToMontaje(montajeToJson(m))).toEqual(m)
  })
  it('rechaza inválido y versión futura sin romper', () => {
    expect(() => jsonToMontaje('{x')).toThrow(/JSON válido/)
    expect(() => jsonToMontaje('{"schemaVersion":9}')).toThrow(/más nueva/)
    expect(() => jsonToMontaje('[]')).toThrow()
  })
  it('importa copias del formato antiguo', () => {
    const legacy = {
      rig: [{ id: 'f1', type: 'frontal', name: 'F', x: 0, y: 1, z: 2, tx: 0, ty: 0, tz: 0 }],
      scenes: [{ name: 'A', st: {} }],
      active: 0,
      uid: 1,
      aid: 0,
      dim: { w: 16, d: 12.5, h: 10 },
    }
    expect(jsonToMontaje(JSON.stringify(legacy)).fixtures[0]?.position.z).toBe(2)
  })
})
