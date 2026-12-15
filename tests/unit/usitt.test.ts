import { describe, expect, it } from 'vitest'
import { addFixture, setChannel, setFixtureState } from '../../src/model/actions'
import { createSeedMontaje } from '../../src/model/seed'
import type { Montaje } from '../../src/model/types'
import { montajeToUsitt, toAscii } from '../../src/export/usitt'

const lines = (m: Montaje): string[] => montajeToUsitt(m).trimEnd().split('\r\n')

describe('USITT ASCII', () => {
  it('un cue por escena, en orden y con su nombre', () => {
    const m = createSeedMontaje()
    const l = lines(m)
    expect(l[0]).toBe('Ident 3:0')
    expect(l.at(-1)).toBe('EndData')
    const cues = l.filter((x) => x.startsWith('Cue '))
    expect(cues).toEqual(m.scenes.map((_, i) => `Cue ${i + 1} 1`))
    expect(l).toContain(`Text ${toAscii(m.scenes[0]!.name)}`)
  })

  it('nivel = intensidad si está encendido y 0 si está apagado', () => {
    let m = createSeedMontaje()
    const [a, b] = m.fixtures
    m = setChannel(a!.id, 40)(m)
    m = setFixtureState([a!.id], { on: true, intensity: 70 })(m)
    m = setFixtureState([b!.id], { on: false, intensity: 90 })(m)
    const active = m.activeScene + 1
    const text = montajeToUsitt(m)
    const block = text.split(/\r\nCue /)[active]!
    expect(block).toMatch(/ 40@70\b/)
    expect(block).toMatch(new RegExp(` ${b!.channel}@0\\b`))
  })

  it('solo ASCII, líneas de 80 como máximo y canales partidos en varias líneas', () => {
    let m = createSeedMontaje()
    while (m.fixtures.length < 30) m = addFixture('frontal')(m)
    m = { ...m, scenes: m.scenes.map((s, i) => (i ? s : { ...s, name: 'Ñandú «bajo» la lluvia — acto 1 con un nombre larguísimo' })) }
    const text = montajeToUsitt(m)
    expect(/^[\x20-\x7e\r\n]*$/.test(text)).toBe(true)
    for (const l of text.split('\r\n')) expect(l.length).toBeLessThanOrEqual(80)
    expect(text).toContain('Text Nandu bajo la lluvia')
    const first = text.split('Cue 2 1')[0]!
    const chans = first.match(/\d+@\d+/g)!
    expect(chans).toHaveLength(30)
  })

  it('sin focos no genera nada', () => {
    const m = { ...createSeedMontaje(), fixtures: [] }
    expect(() => montajeToUsitt(m)).toThrow(/No hay focos/)
  })
})
