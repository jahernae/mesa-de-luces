import { describe, expect, it } from 'vitest'
import { aimPoint, fixtureMatrix, montajeToMvr, mvrXml, stableUuid, toMvrPoint } from '../../src/export/mvr'
import { unzipStored } from '../../src/export/zip'
import { createSeedMontaje } from '../../src/model/seed'

const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i]!, 0)

describe('mvr', () => {
  it('uuid v5 igual que la referencia (Python uuid5)', () => {
    expect(stableUuid('mesa-luces/f1')).toBe('1235C1CD-39C3-5B3C-A258-95123FCCDE2D')
  })
  it('convierte ejes y unidades', () => {
    expect(toMvrPoint({ x: 1, y: 2, z: 3 })).toEqual([1000, -3000, 2000])
  })
  it('matriz ortonormal con el haz hacia el objetivo', () => {
    const pos = { x: 2, y: 7, z: 6 }
    const tgt = { x: 0, y: 1, z: 0 }
    const { u, v, w, o } = fixtureMatrix(pos, tgt)
    for (const a of [u, v, w]) expect(dot(a, a)).toBeCloseTo(1, 6)
    expect(dot(u, v)).toBeCloseTo(0, 6)
    expect(dot(u, w)).toBeCloseTo(0, 6)
    expect(dot(v, w)).toBeCloseTo(0, 6)
    const t = toMvrPoint(tgt)
    const d = t.map((c, i) => c - o[i]!)
    const l = Math.hypot(...d)
    expect(
      dot(
        w.map((c) => -c),
        d.map((c) => c / l),
      ),
    ).toBeCloseTo(1, 6)
  })
  it('haz vertical no degenera', () => {
    const { u } = fixtureMatrix({ x: 0, y: 8, z: 0 }, { x: 0, y: 0, z: 0 })
    expect(Math.hypot(...u)).toBeCloseTo(1, 6)
  })
  it('enfoca según la escena activa', () => {
    const m = createSeedMontaje()
    const f = m.fixtures[0]!
    const st = m.scenes[m.activeScene]!.states[f.id]!
    expect(aimPoint(m, f)).toEqual({ x: st.target.x, y: f.target.y, z: st.target.z })
  })
  it('XML con un Fixture por foco, canal y dirección', () => {
    const m = createSeedMontaje()
    const xml = mvrXml(m)
    expect(xml.match(/<Fixture /g)).toHaveLength(m.fixtures.length)
    const f = m.fixtures[0]!
    expect(xml).toContain(`<FixtureID>${f.channel}</FixtureID>`)
    expect(xml).toContain(`<Address break="0">${f.channel}</Address>`)
    expect(xml).toContain(stableUuid('mesa-luces/' + f.id))
    expect(xml).toMatch(/<GDTFSpec>Generic@[A-Za-z0-9_]+\.gdtf<\/GDTFSpec>/)
  })
  it('zip con GeneralSceneDescription.xml y estable', () => {
    const m = createSeedMontaje()
    const files = unzipStored(montajeToMvr(m))
    expect(new TextDecoder().decode(files['GeneralSceneDescription.xml'])).toBe(mvrXml(m))
    expect(montajeToMvr(m)).toEqual(montajeToMvr(m))
  })
})
