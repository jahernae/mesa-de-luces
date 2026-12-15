import { setFixtureState } from '../../model/actions'
import type { Store } from '../../model/store'
import type { Fixture, FixtureState, Montaje } from '../../model/types'
import type { UiState } from '../ui-state'

/** Límites del punto de mira (los mismos que al arrastrarlo en el escenario). */
export function aimBounds(stage: Montaje['stage']): { xMin: number; xMax: number; zMin: number; zMax: number } {
  return { xMin: -stage.width / 2, xMax: stage.width / 2, zMin: -0.6 * stage.depth, zMax: 0.72 * stage.depth + 1 }
}

const r1 = (v: number): number => Math.round(v * 10) / 10

/** Dibujo del haz para la apertura: el foco, su cono de luz y la mancha que deja en el suelo. */
export function beamIcon(deg: number, color = '#ffd9a0'): string {
  const half = Math.min(96, Math.tan(((deg / 2) * Math.PI) / 180) * 66)
  return (
    `<svg class="beam-ic" viewBox="0 0 200 92" aria-hidden="true" style="--lc:${color}">` +
    `<line class="beam-floor" x1="0" y1="84" x2="200" y2="84"/>` +
    `<ellipse class="beam-pool" cx="100" cy="84" rx="${half.toFixed(1)}" ry="5"/>` +
    `<path class="beam-cone" d="M100 18 L${(100 - half).toFixed(1)} 84 L${(100 + half).toFixed(1)} 84 Z"/>` +
    `<rect class="beam-body" x="88" y="2" width="24" height="16" rx="4"/>` +
    `<rect class="beam-lens" x="92" y="15" width="16" height="4" rx="2"/></svg>`
  )
}

/** Radio de la mancha de luz en el suelo, según la distancia del foco al punto y la apertura. */
const poolRadius = (f: Fixture['position'], s: FixtureState): number => {
  const dist = Math.hypot(f.x - s.target.x, f.y, f.z - s.target.z)
  return Math.max(0.3, dist * Math.tan(((s.beam / 2) * Math.PI) / 180))
}

/**
 * Plano visto desde arriba para elegir a dónde apunta el foco: el escenario, las butacas,
 * el foco, su punto de mira y la mancha de luz. Se arrastra el punto o se mueve con las flechas.
 */
export function aimPadHtml(m: Montaje, f: Fixture, s: FixtureState): string {
  const b = aimBounds(m.stage)
  const { width: w, depth: d } = m.stage
  const pad = 0.5
  const x0 = Math.min(b.xMin, f.position.x) - pad
  const x1 = Math.max(b.xMax, f.position.x) + pad
  const z0 = Math.min(b.zMin, f.position.z) - pad
  const z1 = Math.max(b.zMax, f.position.z) + pad
  const back = -0.6 * d
  const front = 0.4 * d
  const grid: string[] = []
  for (let x = Math.ceil(-w / 2) + 1; x < w / 2; x++) grid.push(`<line x1="${x}" y1="${back}" x2="${x}" y2="${front}"/>`)
  for (let z = Math.ceil(back) + 1; z < front; z++) grid.push(`<line x1="${-w / 2}" y1="${z}" x2="${w / 2}" y2="${z}"/>`)
  const seats: string[] = []
  for (let z = front + 1; z < b.zMax - 0.2; z += 0.9)
    for (let x = -w / 2 + 0.6; x < w / 2 - 0.3; x += 0.8)
      seats.push(`<rect x="${(x - 0.25).toFixed(2)}" y="${(z - 0.2).toFixed(2)}" width="0.5" height="0.4" rx="0.12"/>`)
  return `
    <div class="aim">
      <svg class="aim-pad" viewBox="${x0} ${z0} ${x1 - x0} ${z1 - z0}" style="--ar:${((x1 - x0) / (z1 - z0)).toFixed(3)}" tabindex="0" role="group"
        data-b="${b.xMin},${b.xMax},${b.zMin},${b.zMax}" data-f="${f.position.x},${f.position.y},${f.position.z}"
        aria-label="${aimLabel(s)}. Arrastra el punto o usa las flechas (Mayús: paso grande)">
        <rect class="aim-bg" x="${x0}" y="${z0}" width="${x1 - x0}" height="${z1 - z0}" rx="0.6"/>
        <g class="aim-seats">${seats.join('')}</g>
        <rect class="aim-floor" x="${-w / 2}" y="${back}" width="${w}" height="${front - back}" rx="0.25"/>
        <g class="aim-grid">${grid.join('')}</g>
        <text class="aim-t" x="${-w / 2 + 0.4}" y="${back + 1}">Fondo</text>
        <text class="aim-t" x="${-w / 2 + 0.4}" y="${front + 0.75}">Público</text>
        <circle class="aim-pool" cx="${s.target.x}" cy="${s.target.z}" r="${poolRadius(f.position, s).toFixed(2)}" style="--lc:${s.color}" opacity="${s.on ? 1 : 0.35}"/>
        <line class="aim-line" x1="${f.position.x}" y1="${f.position.z}" x2="${s.target.x}" y2="${s.target.z}"/>
        <rect class="aim-fx" x="${f.position.x - 0.35}" y="${f.position.z - 0.35}" width="0.7" height="0.7" rx="0.18"/>
        <circle class="aim-dot" cx="${s.target.x}" cy="${s.target.z}" r="0.38"/>
      </svg>
      <div class="aim-info">
        <span class="lab">A dónde apunta</span>
        <output class="aim-v">${aimText(s).replace(' · ', '<br>')}</output>
        <ul class="aim-key">
          <li><i class="k-fx"></i>El foco</li>
          <li><i class="k-dot"></i>Punto de mira: arrástralo</li>
          <li><i class="k-pool" style="--lc:${s.color}"></i>Zona que ilumina</li>
        </ul>
        <span class="mu aim-tip">También con Tab y las flechas</span>
      </div>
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

/** Mueve el punto, la línea y la mancha sin redibujar el plano. */
export function syncAimPad(root: ParentNode, s: FixtureState): void {
  const svg = root.querySelector<SVGSVGElement>('.aim-pad')
  if (!svg) return
  const [fx, fy, fz] = svg.dataset.f!.split(',').map(Number) as [number, number, number]
  const set = (sel: string, attrs: Record<string, string | number>): void => {
    const el = svg.querySelector(sel)
    if (el) for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v))
  }
  set('.aim-dot', { cx: s.target.x, cy: s.target.z })
  set('.aim-line', { x2: s.target.x, y2: s.target.z })
  set('.aim-pool', { cx: s.target.x, cy: s.target.z, r: poolRadius({ x: fx, y: fy, z: fz }, s).toFixed(2), opacity: s.on ? 1 : 0.35 })
  svg.querySelector<SVGElement>('.aim-pool')?.style.setProperty('--lc', s.color)
  svg.setAttribute('aria-label', `${aimLabel(s)}. Arrastra el punto o usa las flechas (Mayús: paso grande)`)
  const v = root.querySelector('.aim-v')
  if (v) v.innerHTML = aimText(s).replace(' · ', '<br>')
  root.querySelector<HTMLElement>('.k-pool')?.style.setProperty('--lc', s.color)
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
