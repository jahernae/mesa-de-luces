import * as THREE from 'three'
import { getActive, removeActor, setFixtureState, updateActor, type StatePatch } from '../../model/actions'
import { ACTOR_COLORS, GELS, typeDef } from '../../model/fixture-types'
import type { Store } from '../../model/store'
import type { Viewport } from '../../render3d/scene'
import { esc } from '../dom'
import { deleteSelectedFixtures } from '../selection-actions'
import type { UiState } from '../ui-state'

export interface PickCardDeps {
  store: Store
  ui: UiState
  vp: Viewport
  /** Contenedor de la vista 3D, donde flota la tarjeta. */
  host: HTMLElement
  /** Si la tarjeta de un foco o de un personaje puede mostrarse ahora. */
  active: (kind: 'fixture' | 'actor') => boolean
  /** Abre la hoja Luz del foco elegido con «Más ajustes» desplegado. */
  openLight: () => void
}

const ACTOR_HEIGHT = 1.9
const GAP = 14

/**
 * Tarjeta junto al foco o personaje elegido en el escenario (herramienta Montar).
 * Sigue al objeto en pantalla mientras se gira la cámara.
 */
export function mountPickCard(d: PickCardDeps): { refresh(): void; focus(): void } {
  const { store, ui, vp } = d
  const card = document.createElement('div')
  card.className = 'pick-card'
  card.setAttribute('role', 'dialog')
  card.hidden = true
  d.host.append(card)
  const world = new THREE.Vector3()
  let key = ''

  /** Punto del mundo al que se ancla la tarjeta, o `null` si no hay nada que mostrar. */
  const anchor = (): THREE.Vector3 | null => {
    const m = store.getState()
    if (ui.primary) {
      const f = m.fixtures.find((x) => x.id === ui.primary)
      return f && d.active('fixture') ? world.set(f.position.x, f.position.y, f.position.z) : null
    }
    if (ui.actor) {
      const a = getActive(m).actors.find((x) => x.id === ui.actor)
      return a && d.active('actor') ? world.set(a.position.x, ACTOR_HEIGHT, a.position.z) : null
    }
    return null
  }

  const render = (): void => {
    const m = store.getState()
    const show = anchor() !== null
    const k = show ? `${ui.primary}|${ui.selected.size}|${ui.actor}|${m.activeScene}` : ''
    card.hidden = !show
    if (show && k === key) return sync()
    if (!show) return
    key = k
    if (ui.primary) {
      const f = m.fixtures.find((x) => x.id === ui.primary)!
      const st = getActive(m).states[f.id]
      const n = ui.selected.size
      card.setAttribute('aria-label', f.name)
      card.innerHTML = `
        <div class="pc-h"><b>${n > 1 ? `${n} focos` : esc(f.name)}</b>
          <span class="mu">${n > 1 ? 'los cambios se aplican a todos' : esc(typeDef(f.type).name)}</span></div>
        <div class="pc-row">
          <input type="checkbox" role="switch" class="sw2" data-k="on" ${st?.on ? 'checked' : ''} aria-label="Encendido">
          <input type="range" data-k="i" min="0" max="100" step="1" value="${st?.intensity ?? 0}" aria-label="Intensidad">
          <output data-o="i">${st?.intensity ?? 0} %</output>
        </div>
        <div class="pc-sw" role="group" aria-label="Color">${GELS.map(
          (g) => `<button type="button" data-a="gel" data-c="${g}" style="background:${g}" aria-label="Color ${g}"></button>`,
        ).join('')}</div>
        <div class="pc-acts">
          <button type="button" class="btn2" data-a="light">Más ajustes</button>
          <button type="button" class="btn2 danger" data-a="del">Quitar</button>
        </div>`
      sync()
    } else {
      const a = getActive(m).actors.find((x) => x.id === ui.actor)!
      card.setAttribute('aria-label', a.name)
      card.innerHTML = `
        <div class="pc-h"><input type="text" data-p="name" value="${esc(a.name)}" aria-label="Nombre del personaje">
          <span class="mu">arrástralo para moverlo</span></div>
        <div class="pc-sw">${ACTOR_COLORS.map(
          (c) =>
            `<button type="button" data-a="col" data-c="${c}" style="background:${c}" aria-label="Color ${c}"${c === a.color ? ' aria-pressed="true"' : ''}></button>`,
        ).join('')}</div>
        <div class="pc-acts"><button type="button" class="btn2 danger" data-a="delA">Quitar de esta escena</button></div>`
    }
    place()
  }

  /** Refleja el estado del foco sin redibujar (deshacer, cambios desde otra parte). */
  const sync = (): void => {
    if (!ui.primary) return
    const st = getActive(store.getState()).states[ui.primary]
    if (!st) return
    const on = card.querySelector<HTMLInputElement>('[data-k="on"]')
    const i = card.querySelector<HTMLInputElement>('[data-k="i"]')
    const out = card.querySelector('[data-o="i"]')
    if (on) on.checked = st.on
    if (i && i !== document.activeElement) i.value = String(st.intensity)
    if (out) out.textContent = `${st.intensity} %`
    card
      .querySelectorAll<HTMLButtonElement>('[data-a="gel"]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c!.toLowerCase() === st.color.toLowerCase())))
  }

  /** Coloca la tarjeta encima del objeto, sin salirse de la vista. */
  const place = (): void => {
    if (card.hidden) return
    const p = anchor()
    if (!p) return
    p.project(vp.camera)
    const r = d.host.getBoundingClientRect()
    const x = ((p.x + 1) / 2) * r.width
    const y = ((1 - p.y) / 2) * r.height
    const w = card.offsetWidth
    const h = card.offsetHeight
    // Zona libre: sin la barra de arriba, la hoja de abajo ni el carril.
    const box = (sel: string): DOMRect | null => {
      const el = document.querySelector<HTMLElement>(sel)
      return el && !el.hidden && el.offsetParent !== null ? el.getBoundingClientRect() : null
    }
    const bar = box('.bar2')
    const sheet = box('.sheet:not([hidden])')
    const rail = box('.rail')
    const minTop = (bar ? bar.bottom - r.top : 0) + 8
    const maxBottom = (sheet && sheet.height > 0 ? sheet.top - r.top : rail && rail.width > rail.height ? rail.top - r.top : r.height) - 8
    const minLeft = (rail && rail.height > rail.width ? rail.right - r.left : 0) + 8
    const left = Math.min(Math.max(x - w / 2, minLeft), r.width - w - 8)
    // Encima del objeto; si no cabe, debajo.
    const above = y - h - GAP
    const top = Math.max(minTop, Math.min(above >= minTop ? above : y + GAP, maxBottom - h))
    card.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`
    card.classList.toggle('behind', p.z > 1)
  }

  card.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-a]')
    if (!b) return
    const a = b.dataset.a
    if (a === 'light') d.openLight()
    else if (a === 'del') deleteSelectedFixtures(store, ui)
    else if (a === 'gel' && b.dataset.c) store.dispatch(setFixtureState([...ui.selected], { color: b.dataset.c, on: true }))
    else if (a === 'delA' && ui.actor) {
      store.dispatch(removeActor(ui.actor))
      ui.setActor(null)
    } else if (a === 'col' && ui.actor && b.dataset.c) {
      store.dispatch(updateActor(ui.actor, { color: b.dataset.c }))
      key = ''
      render()
    }
  })
  card.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement
    const k = t.dataset.k
    if (k && ui.selected.size) {
      const patch: StatePatch = k === 'on' ? { on: t.checked } : { intensity: +t.value }
      store.dispatch(setFixtureState([...ui.selected], patch), { group: `fx:${k}:${[...ui.selected].join(',')}` })
      return
    }
    if (t.dataset.p === 'name' && ui.actor) store.dispatch(updateActor(ui.actor, { name: t.value }), { group: `actor-name:${ui.actor}` })
  })
  // Que los clics en la tarjeta no lleguen al escenario (no deben quitar la selección).
  for (const ev of ['pointerdown', 'pointerup', 'wheel'] as const) card.addEventListener(ev, (e) => e.stopPropagation())

  store.subscribe(render)
  ui.subscribe(render)
  vp.onFrame(place)
  render()
  return {
    refresh: () => {
      key = ''
      render()
    },
    /** Lleva el foco del teclado al primer control de la tarjeta. */
    focus: () => {
      key = ''
      render()
      if (!card.hidden) card.querySelector<HTMLElement>('input, button')?.focus()
    },
  }
}
