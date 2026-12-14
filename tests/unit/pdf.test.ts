import { describe, expect, it } from 'vitest'
import { montajeToPdf } from '../../src/export/pdf'
import { addScene } from '../../src/model/actions'
import { createSeedMontaje } from '../../src/model/seed'

describe('PDF', () => {
  it('genera una página por escena', async () => {
    let m = createSeedMontaje()
    m = addScene('copy')(m)
    const blob = montajeToPdf(m, [], 0.6)
    const text = await blob.text()
    expect(text.startsWith('%PDF-')).toBe(true)
    expect((text.match(/\/Type\s*\/Page\b/g) ?? []).length).toBe(m.scenes.length)
  })
})
