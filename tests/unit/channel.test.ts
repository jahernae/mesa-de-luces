import { describe, expect, it } from 'vitest'
import { addFixture, channelProblem, nextChannel, removeFixtures, setChannel } from '../../src/model/actions'
import { createSeedMontaje } from '../../src/model/seed'
import { createStore } from '../../src/model/store'
import { normalizeMontaje } from '../../src/model/validate'

const seed = () => createSeedMontaje()

describe('canal de mesa', () => {
  it('el montaje inicial numera 1..N sin repetir', () => {
    const m = seed()
    expect(m.fixtures.map((f) => f.channel)).toEqual(m.fixtures.map((_, i) => i + 1))
  })

  it('un foco nuevo recibe el menor canal libre', () => {
    let m = seed()
    const n = m.fixtures.length
    m = setChannel(m.fixtures[1]!.id, 100)(m)
    expect(nextChannel(m)).toBe(2)
    m = addFixture('frontal')(m)
    expect(m.fixtures.at(-1)!.channel).toBe(2)
    m = removeFixtures([m.fixtures[0]!.id])(m)
    expect(nextChannel(m)).toBe(1)
    expect(m.fixtures.length).toBe(n)
  })

  it('rechaza repetidos y fuera de rango sin cambiar nada', () => {
    const m = seed()
    const [a, b] = m.fixtures
    expect(channelProblem(m, a!.id, b!.channel)).toMatch(new RegExp(`ya es de «${b!.name}»`))
    expect(setChannel(a!.id, b!.channel)(m)).toBe(m)
    for (const bad of [0, -1, 1.5, 513, Number.NaN]) {
      expect(channelProblem(m, a!.id, bad)).toMatch(/entre 1 y 512/)
      expect(setChannel(a!.id, bad)(m)).toBe(m)
    }
    expect(channelProblem(m, a!.id, a!.channel)).toBeNull()
  })

  it('cambiar el canal se deshace', () => {
    const s = createStore(seed())
    const id = s.getState().fixtures[0]!.id
    s.dispatch(setChannel(id, 40))
    expect(s.getState().fixtures[0]!.channel).toBe(40)
    s.undo()
    expect(s.getState().fixtures[0]!.channel).toBe(1)
  })

  it('migra montajes v2 asignando 1..N', () => {
    const v2 = JSON.parse(JSON.stringify(seed()))
    v2.schemaVersion = 2
    for (const f of v2.fixtures) delete f.channel
    const m = normalizeMontaje(v2)
    expect(m.schemaVersion).toBe(3)
    expect(m.fixtures.map((f) => f.channel)).toEqual(m.fixtures.map((_, i) => i + 1))
  })

  it('repara canales repetidos o no válidos y conserva los buenos', () => {
    const d = JSON.parse(JSON.stringify(seed()))
    d.fixtures[0].channel = 7
    d.fixtures[1].channel = 7
    d.fixtures[2].channel = 'x'
    d.fixtures[3].channel = 999
    const chans = normalizeMontaje(d).fixtures.map((f) => f.channel)
    expect(chans[0]).toBe(7)
    expect(new Set(chans).size).toBe(chans.length)
    expect(chans.every((c) => c >= 1 && c <= 512)).toBe(true)
  })
})
