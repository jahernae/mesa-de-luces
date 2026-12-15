import type { Montaje } from '../model/types'

/** Tiempo de fundido (s) de cada cue: la app aún no guarda tiempos por escena. */
export const CUE_FADE_S = 3
const MAX_LINE = 80
const MAX_TEXT = 40

/** Solo ASCII imprimible: quita tildes y cambia lo demás por espacios. */
export const toAscii = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7e]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Nivel (0–100) de cada canal en cada escena: intensidad si está encendido, 0 si no. */
export function cueLevels(m: Montaje): { number: number; label: string; levels: [number, number][] }[] {
  const fixtures = [...m.fixtures].sort((a, b) => a.channel - b.channel)
  return m.scenes.map((sc, i) => ({
    number: i + 1,
    label: sc.name,
    levels: fixtures.map((f): [number, number] => {
      const s = sc.states[f.id]
      return [f.channel, s?.on ? Math.round(s.intensity) : 0]
    }),
  }))
}

/**
 * Archivo de cues en USITT ASCII (núcleo del estándar, sin extensiones de fabricante):
 * un cue por escena con el nivel de cada canal. Líneas ≤ 80 caracteres, CRLF.
 */
export function montajeToUsitt(m: Montaje): string {
  if (!m.fixtures.length || !m.scenes.length) throw new Error('No hay focos o escenas que exportar.')
  const out = [
    'Ident 3:0',
    'Manufacturer Mesa de luces',
    'Console Mesa de luces',
    `! ${m.fixtures.length} canales, ${m.scenes.length} cues. Fundidos de ${CUE_FADE_S} s.`,
    'Clear ALL',
  ]
  for (const cue of cueLevels(m)) {
    out.push(`Cue ${cue.number} 1`)
    const text = toAscii(cue.label).slice(0, MAX_TEXT)
    if (text) out.push(`Text ${text}`)
    out.push(`Up ${CUE_FADE_S}`, `Down ${CUE_FADE_S}`)
    let line = 'Chan'
    for (const [ch, lvl] of cue.levels) {
      const item = ` ${ch}@${lvl}`
      if (line.length + item.length > MAX_LINE) {
        out.push(line)
        line = 'Chan'
      }
      line += item
    }
    out.push(line)
  }
  out.push('EndData')
  return out.join('\r\n') + '\r\n'
}
