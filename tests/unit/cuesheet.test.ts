import { describe, expect, it } from 'vitest'
import { cueSheetCsv, cueSheetPdf } from '../../src/export/cuesheet'
import { aimText, colorLabel } from '../../src/model/describe'
import { setChannel, setFixtureState } from '../../src/model/actions'
import { createSeedMontaje } from '../../src/model/seed'

describe('hoja de cues', () => {
  it('CSV: una fila por cue y canal, ordenada por canal, con ; y BOM', () => {
    let m = createSeedMontaje()
    const f = m.fixtures[0]!
    m = setChannel(f.id, 99)(m)
    m = setFixtureState([f.id], { on: true, intensity: 42, color: '#ffb066' })(m)
    const csv = cueSheetCsv(m)
    expect(csv.startsWith('\ufeff"cue";"nombre_cue";"fundido_s";"canal"')).toBe(true)
    const rows = csv.trim().split('\r\n')
    expect(rows).toHaveLength(1 + m.scenes.length * m.fixtures.length)
    const cue = m.activeScene + 1
    const mine = rows.filter((r) => r.startsWith(`"${cue}";`))
    expect(mine.at(-1)).toContain(`"99";"${f.name}";"42";"sí";"Ámbar";"#ffb066"`)
  })

  it('CSV: un foco apagado sale a 0', () => {
    let m = createSeedMontaje()
    const f = m.fixtures[0]!
    m = setFixtureState([f.id], { on: false, intensity: 80 })(m)
    const row = cueSheetCsv(m)
      .split('\r\n')
      .find((r) => r.startsWith(`"${m.activeScene + 1}";`) && r.includes(`"${f.name}"`))!
    expect(row).toContain('"0";"no"')
  })

  it('PDF: patch + una página por cue como mínimo', async () => {
    const m = createSeedMontaje()
    const text = await cueSheetPdf(m).text()
    expect(text.startsWith('%PDF-')).toBe(true)
    expect((text.match(/\/Type\s*\/Page\b/g) ?? []).length).toBeGreaterThanOrEqual(1 + m.scenes.length)
  })

  it('describe la puntería y el color en palabras', () => {
    expect(aimText({ target: { x: -1.2, z: 1 } })).toBe('1,2 m a la izquierda · 1 m hacia el público')
    expect(aimText({ target: { x: 0, z: -2 } })).toBe('al centro · 2 m hacia el fondo')
    expect(colorLabel('#4A7BFF')).toBe('Azul (#4A7BFF)')
    expect(colorLabel('#123456')).toBe('#123456')
  })
})
