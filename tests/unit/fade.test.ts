import { describe, expect, it } from 'vitest'
import { FADE_DEFAULT, addScene, parseFade, setSceneFade } from '../../src/model/actions'
import { createSeedMontaje } from '../../src/model/seed'
import { normalizeMontaje } from '../../src/model/validate'

describe('fundido por escena', () => {
  it('las escenas de ejemplo empiezan con 3 s', () => {
    expect(createSeedMontaje().scenes.every((s) => s.fade === FADE_DEFAULT)).toBe(true)
  })
  it('setSceneFade guarda, redondea a décimas y rechaza fuera de rango', () => {
    const m = createSeedMontaje()
    expect(setSceneFade(0, 2.54)(m).scenes[0]!.fade).toBe(2.5)
    expect(setSceneFade(0, 0)(m).scenes[0]!.fade).toBe(0)
    expect(setSceneFade(0, -1)(m)).toBe(m)
    expect(setSceneFade(0, 301)(m)).toBe(m)
    expect(setSceneFade(0, NaN)(m)).toBe(m)
    expect(setSceneFade(99, 5)(m)).toBe(m)
  })
  it('parseFade admite coma y punto', () => {
    expect(parseFade('2,5')).toBe(2.5)
    expect(parseFade(' 10 ')).toBe(10)
    expect(parseFade('-1')).toBeNull()
    expect(parseFade('abc')).toBeNull()
    expect(parseFade('')).toBeNull()
    expect(parseFade('301')).toBeNull()
  })
  it('duplicar copia el fundido; nueva vuelve a 3 s', () => {
    const m = setSceneFade(0, 10)(createSeedMontaje())
    const copy = addScene('copy')(m)
    expect(copy.scenes[1]!.fade).toBe(10)
    const blank = addScene('blank')(m)
    expect(blank.scenes[1]!.fade).toBe(FADE_DEFAULT)
  })
  it('montajes sin fundido cargan con 3 s y los no válidos se corrigen', () => {
    const m = JSON.parse(JSON.stringify(createSeedMontaje()))
    delete m.scenes[0].fade
    m.scenes[1].fade = 999
    m.scenes[2].fade = 'x'
    const n = normalizeMontaje(m)
    expect(n.scenes.map((s) => s.fade).slice(0, 3)).toEqual([3, 300, 3])
  })
})
