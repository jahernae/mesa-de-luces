import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/** Lee los tokens nuevos de un bloque de tokens.css. */
function tokens(block: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const m of block.matchAll(/--(bg|s1|s2|s3|tx|mu|ac|ac-ink):\s*(#[0-9a-f]{6})\b/gi)) out[m[1]!] = m[2]!
  return out
}
const css = readFileSync('src/styles/tokens.css', 'utf8')
const dark = tokens(css.slice(0, css.indexOf("[data-theme='light']")))
const light = tokens(css.slice(css.indexOf("[data-theme='light']"), css.indexOf('@media (prefers-color-scheme')))

const lum = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
export const contrast = (a: string, b: string): number => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x! + 0.05) / (y! + 0.05)
}

describe.each([
  ['oscuro', dark],
  ['claro', light],
])('contraste del tema %s (contracts/design-tokens.md)', (_, t) => {
  it('tiene todos los tokens', () => {
    for (const k of ['bg', 's1', 's2', 's3', 'tx', 'mu', 'ac', 'ac-ink']) expect(t[k], k).toMatch(/^#/)
  })
  it.each(['bg', 's1', 's2', 's3'])('texto principal sobre %s ≥ 4,5:1', (s) => {
    expect(contrast(t.tx!, t[s]!)).toBeGreaterThanOrEqual(4.5)
  })
  it.each(['bg', 's1', 's2'])('texto secundario sobre %s ≥ 4,5:1', (s) => {
    expect(contrast(t.mu!, t[s]!)).toBeGreaterThanOrEqual(4.5)
  })
  it('texto sobre el acento ≥ 4,5:1', () => {
    expect(contrast(t['ac-ink']!, t.ac!)).toBeGreaterThanOrEqual(4.5)
  })
  it.each(['bg', 's1', 's2'])('acento como control sobre %s ≥ 3:1', (s) => {
    expect(contrast(t.ac!, t[s]!)).toBeGreaterThanOrEqual(3)
  })
})
