import type { Montaje } from '../model/types'

/** Ancho y alto de la miniatura en unidades SVG. */
export const THUMB_W = 160
export const THUMB_H = 90

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v))
const n = (v: number): string => (Math.round(v * 10) / 10).toString()
const safeColor = (c: string): string => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#ffffff')

/**
 * Proyecta un punto del escenario (x: izquierda–derecha, z: fondo–boca) sobre un suelo en perspectiva.
 * Devuelve la posición y la escala de profundidad (0 al fondo, 1 en la boca).
 */
function project(m: Montaje, x: number, z: number): { px: number; py: number; t: number } {
  const { width: w, depth: d } = m.stage
  const t = clamp((z + d / 2) / d, 0, 1)
  const half = 40 + 37 * t
  return { px: THUMB_W / 2 + clamp(x / (w / 2), -1.1, 1.1) * half, py: 36 + 48 * t, t }
}

/**
 * Miniatura 2D de una escena (specs/002-rediseno-interfaz/research.md § D3): suelo en perspectiva,
 * una mancha por foco encendido en su punto de mira con su color e intensidad, y los personajes.
 * Determinista y sin WebGL.
 */
export function thumbnailSvg(m: Montaje, index: number): string {
  const scene = m.scenes[index]
  if (!scene) return ''
  const id = `th${index}`
  const spots = m.fixtures
    .map((f) => ({ f, s: scene.states[f.id] }))
    .filter((x) => x.s?.on && x.s.intensity > 0)
    .map(({ f, s }, i) => {
      const st = s!
      const { px, py, t } = project(m, st.target.x, st.target.z)
      const r = (12 + st.beam * 0.8) * (0.6 + 0.4 * t)
      const op = n(0.25 + 0.6 * (st.intensity / 100))
      return (
        `<radialGradient id="${id}g${i}"><stop offset="0" stop-color="${safeColor(st.color)}" stop-opacity="${op}"/>` +
        `<stop offset="1" stop-color="${safeColor(st.color)}" stop-opacity="0"/></radialGradient>` +
        `<ellipse class="spot" data-f="${f.id}" cx="${n(px)}" cy="${n(py)}" rx="${n(r)}" ry="${n(r * 0.42)}" fill="url(#${id}g${i})"/>`
      )
    })
    .join('')
  const actors = scene.actors
    .map((a) => {
      const { px, py, t } = project(m, a.position.x, a.position.z)
      const h = 10 + 6 * t
      return `<rect class="actor" x="${n(px - h * 0.22)}" y="${n(py - h)}" width="${n(h * 0.44)}" height="${n(h)}" rx="${n(h * 0.22)}" fill="${safeColor(a.color)}" opacity=".9"/>`
    })
    .join('')
  return (
    `<svg viewBox="0 0 ${THUMB_W} ${THUMB_H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
    `<rect width="${THUMB_W}" height="${THUMB_H}" fill="#0d0f14"/>` +
    `<polygon points="40,36 120,36 157,84 3,84" fill="#232833"/>` +
    `<g style="mix-blend-mode:screen">${spots}</g>${actors}</svg>`
  )
}

/** Número de focos encendidos en una escena. */
export const litCount = (m: Montaje, index: number): number =>
  Object.values(m.scenes[index]?.states ?? {}).filter((s) => s.on && s.intensity > 0).length
