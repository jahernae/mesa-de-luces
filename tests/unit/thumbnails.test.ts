import { describe, expect, it } from 'vitest'
import { allOff, setFixtureState } from '../../src/model/actions'
import { createSeedMontaje } from '../../src/model/seed'
import { litCount, thumbnailSvg } from '../../src/ui/thumbnails'

const count = (svg: string, cls: string): number => svg.split(`class="${cls}"`).length - 1

describe('miniaturas de escena', () => {
  const m = createSeedMontaje()

  it('una mancha por foco encendido, con su color', () => {
    const svg = thumbnailSvg(m, 0)
    expect(count(svg, 'spot')).toBe(litCount(m, 0))
    expect(litCount(m, 0)).toBeGreaterThan(0)
    const id = m.fixtures[0]!.id
    const red = setFixtureState([id], { on: true, color: '#ff0000', intensity: 80 })(m)
    expect(thumbnailSvg(red, 0)).toContain('stop-color="#ff0000"')
  })
  it('ninguna mancha con todo apagado', () => {
    const off = allOff(m)
    expect(count(thumbnailSvg(off, off.activeScene), 'spot')).toBe(0)
  })
  it('dibuja los personajes', () => {
    expect(count(thumbnailSvg(m, 0), 'actor')).toBe(m.scenes[0]!.actors.length)
  })
  it('es determinista y vacía si la escena no existe', () => {
    expect(thumbnailSvg(m, 1)).toBe(thumbnailSvg(structuredClone(m), 1))
    expect(thumbnailSvg(m, 99)).toBe('')
  })
  it('no deja pasar colores no válidos', () => {
    const bad = structuredClone(m)
    const s = Object.values(bad.scenes[0]!.states).find((x) => x.on)!
    s.color = '"><script>'
    expect(thumbnailSvg(bad, 0)).not.toContain('<script>')
  })
})
