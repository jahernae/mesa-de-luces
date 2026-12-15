import { setFixtureState } from '../../model/actions'
import type { Store } from '../../model/store'
import type { Fixture, FixtureState, Montaje } from '../../model/types'
import type { UiState } from '../ui-state'

/** Límites del punto de mira (los mismos que al arrastrarlo en el escenario). */
export function aimBounds(stage: Montaje['stage']): { xMin: number; xMax: number; zMin: number; zMax: number } {
  return { xMin: -stage.width / 2, xMax: stage.width / 2, zMin: -0.6 * stage.depth, zMax: 0.72 * stage.depth + 1 }
}

const r1 = (v: number): number => Math.round(v * 10) / 10

/** Dibujo del haz para la apertura: un cono que se abre con el ángulo. */
export function beamIcon(deg: number): string {
  const half = Math.tan(((deg / 2) * Math.PI) / 180) * 26
  return (
    `<svg class="beam-ic" viewBox="-30 0 60 32" aria-hidden="true">` +
    `<path class="beam-cone" d="M0 3 L${(-half).toFixed(1)} 30 L${half.toFixed(1)} 30 Z"/>` +
    `<rect x="-5" y="0" width="10" height="5" rx="1.5" class="beam-body"/></svg>`
  )
}

/**
 * Plano visto desde arriba para elegir a dónde apunta el foco: el escenario, el público,
 * el foco y su punto de mira. Se arrastra el punto o se mueve con las flechas.
 */
export function aimPadHtml(m: Montaje, f: Fixture, s: FixtureState): string {
  const b = aimBounds(m.stage)
  const { width: w, depth: d } = m.stage
  const pad = 0.6
  const x0 = Math.min(b.xMin, f.position.x) - pad
  const x1 = Math.max(b.xMax, f.position.x) + pad
  const z0 = Math.min(b.zMin, f.position.z) - pad
  const z1 = Math.max(b.zMax, f.position.z) + pad
  const floorBack = -0.6 * d
  const floorFront = 0.4 * d
  return `
    <div class="aim">
      <span class="lab">A dónde apunta</span>
      <svg class="aim-pad" viewBox="${x0} ${z0} ${x1 - x0} ${z1 - z0}" tabindex="0" role="group"
        data-b="${b.xMin},${b.xMax},${b.zMin},${b.zMax}"
        aria-label="${aimLabel(s)}. Arrastra el punto o usa las flechas (Mayús: paso grande)">
        <rect class="aim-aud" x="${-w / 2}" y="${floorFront}" width="${w}" height="${b.zMax - floorFront}"/>
        <rect class="aim-floor" x="${-w / 2}" y="${floorBack}" width="${w}" height="${floorFront - floorBack}"/>
        <text class="aim-t" x="0" y="${floorBack + 0.9}">Fondo</text>
        <text class="aim-t" x="0" y="${b.zMax - 0.3}">Público</text>
        <line class="aim-line" x1="${f.position.x}" y1="${f.position.z}" x2="${s.target.x}" y2="${s.target.z}"/>
        <rect class="aim-fx" x="${f.position.x - 0.35}" y="${f.position.z - 0.35}" width="0.7" height="0.7" rx="0.15"/>
        <circle class="aim-dot" cx="${s.target.x}" cy="${s.target.z}" r="0.45"/>
      </svg>
      <output class="mu aim-v">${aimText(s)}</output>
    </div>`
}

/** Posición en palabras, vista desde el público: «1,2 m a la izquierda · 1 m hacia el público». */
const aimText = (s: FixtureState): string => {
  const n = (v: number): string => Math.abs(r1(v)).toLocaleString('es-ES')
  const x = r1(s.target.x) === 0 ? 'al centro' : `${n(s.target.x)} m a la ${s.target.x < 0 ? 'izquierda' : 'derecha'}`
  const z = r1(s.target.z) === 0 ? 'en medio' : `${n(s.target.z)} m hacia ${s.target.z < 0 ? 'el fondo' : 'el público'}`
  return `${x} · ${z}`
}
const aimLabel = (s: FixtureState): string => `Punto de mira: ${aimText(s)}`

/** Mueve el punto y la línea sin redibujar el plano. */
export function syncAimPad(root: ParentNode, s: FixtureState): void {
  const svg = root.querySelector<SVGSVGElement>('.aim-pad')
  if (!svg) return
  svg.querySelector('.aim-dot')?.setAttribute('cx', String(s.target.x))
  svg.querySelector('.aim-dot')?.setAttribute('cy', String(s.target.z))
  svg.querySelector('.aim-line')?.setAttribute('x2', String(s.target.x))
  svg.querySelector('.aim-line')?.setAttribute('y2', String(s.target.z))
  svg.setAttribute('aria-label', `${aimLabel(s)}. Arrastra el punto o usa las flechas (Mayús: paso grande)`)
  const v = root.querySelector('.aim-v')
  if (v) v.textContent = aimText(s)
}

/** Arrastre y teclado del plano. Se llama una vez por contenedor. */
export function wireAimPad(root: HTMLElement, store: Store, ui: UiState): void {
  const bounds = (svg: SVGSVGElement): number[] => svg.dataset.b!.split(',').map(Number)
  const set = (svg: SVGSVGElement, x: number, z: number): void => {
    const [xMin, xMax, zMin, zMax] = bounds(svg) as [number, number, number, number]
    const target = { x: r1(Math.min(xMax, Math.max(xMin, x))), z: r1(Math.min(zMax, Math.max(zMin, z))) }
    store.dispatch(setFixtureState([...ui.selected], { target }), { group: `fx:aim:${[...ui.selected].join(',')}` })
  }
  const toWorld = (svg: SVGSVGElement, e: PointerEvent): DOMPoint | null => {
    const ctm = svg.getScreenCTM()
    return ctm ? new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse()) : null
  }
  let dragging: SVGSVGElement | null = null
  root.addEventListener('pointerdown', (e) => {
    const svg = (e.target as Element).closest?.<SVGSVGElement>('.aim-pad')
    if (!svg || e.button !== 0) return
    dragging = svg
    svg.setPointerCapture(e.pointerId)
    const p = toWorld(svg, e)
    if (p) set(svg, p.x, p.y)
    e.preventDefault()
  })
  root.addEventListener('pointermove', (e) => {
    if (!dragging) return
    const p = toWorld(dragging, e)
    if (p) set(dragging, p.x, p.y)
  })
  const stop = (): void => {
    dragging = null
  }
  root.addEventListener('pointerup', stop)
  root.addEventListener('pointercancel', stop)
  root.addEventListener('keydown', (e) => {
    const svg = (e.target as Element).closest?.<SVGSVGElement>('.aim-pad')
    if (!svg || !ui.primary) return
    const dir: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    const d = dir[e.key]
    if (!d) return
    const s = store.getState().scenes[store.getState().activeScene]?.states[ui.primary]
    if (!s) return
    const step = e.shiftKey ? 1 : 0.2
    set(svg, s.target.x + d[0] * step, s.target.z + d[1] * step)
    // Las flechas son del plano: no mueven el foco ni cambian de escena.
    e.preventDefault()
    e.stopPropagation()
  })
}
