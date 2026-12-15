import * as THREE from 'three'
import { actorBounds, getActive, moveActor, moveFixture, setFixtureState } from '../model/actions'
import { typeDef } from '../model/fixture-types'
import type { Store } from '../model/store'
import type { UiState } from '../ui/ui-state'
import type { ActorLayer } from './actors'
import type { FixtureLayer } from './fixtures'
import { placeAt, rayFromClient, type Spot } from './placement'
import type { Viewport } from './scene'

const MOVED = 6
/** Radio (m) alrededor del punto de mira en el que se puede agarrar para arrastrarlo. */
const AIM_GRAB = 0.9

interface Drag {
  pan: boolean
  x: number
  y: number
  /** Distancia recorrida en píxeles: por debajo de `MOVED` es un clic. */
  moved: number
  actor: string | null
  fixture: string | null
  /** Se pulsó con Mayús/Ctrl o en modo múltiple. */
  mod: boolean
  actorPos?: { x: number; z: number }
  /** Foco cuyo punto de mira se está arrastrando. */
  aim?: string
  fixturePos?: Spot
}

export interface InteractionDeps {
  vp: Viewport
  store: Store
  ui: UiState
  fixtures: FixtureLayer
  actors: ActorLayer
  /** Coloca un foco del catálogo (clic con un tipo armado). */
  onDrop: (type: string, spot: Spot) => void
}

/** Gestos sobre la vista 3D: cámara, selección, arrastre de focos y personajes, colocación desde el catálogo. */
export class Interaction {
  private readonly pointers = new Map<number, { x: number; y: number }>()
  private drag: Drag | null = null
  private pinch = 0
  private pinchCenter: { x: number; y: number } | null = null
  private readonly vp: Viewport
  private readonly store: Store
  private readonly ui: UiState
  private readonly fixtures: FixtureLayer
  private readonly actors: ActorLayer
  private readonly onDrop: InteractionDeps['onDrop']

  constructor(deps: InteractionDeps) {
    ;({ vp: this.vp, store: this.store, ui: this.ui, fixtures: this.fixtures, actors: this.actors, onDrop: this.onDrop } = deps)
    const cv = this.vp.canvas
    cv.style.touchAction = 'none'
    cv.style.cursor = 'grab'
    cv.addEventListener('pointerdown', this.down)
    cv.addEventListener('pointermove', this.move)
    cv.addEventListener('pointerup', this.up)
    cv.addEventListener('pointercancel', this.cancel)
    cv.addEventListener('contextmenu', (e) => e.preventDefault())
    cv.addEventListener('wheel', this.wheel, { passive: false })
    this.ui.subscribe(() => this.syncZones())
  }

  /** Muestra las zonas válidas del tipo de foco armado (o ninguna). */
  syncZones(): void {
    this.vp.showZones(this.ui.arm ? typeDef(this.ui.arm).zones : null)
  }

  private hitFixture(e: { clientX: number; clientY: number }): string | null {
    const hit = rayFromClient(this.vp, e.clientX, e.clientY).ray.intersectObjects(this.fixtures.pickables(), false)[0]
    return (hit?.object.userData.id as string | undefined) ?? null
  }

  private hitActor(e: { clientX: number; clientY: number }): string | null {
    const hit = rayFromClient(this.vp, e.clientX, e.clientY).ray.intersectObjects(this.actors.pickables(), true)[0]
    return (hit?.object.userData.aid as string | undefined) ?? null
  }

  private floorPoint(e: { clientX: number; clientY: number }): THREE.Vector3 | null {
    const p = new THREE.Vector3()
    return rayFromClient(this.vp, e.clientX, e.clientY).ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)
  }

  /** ¿El puntero está sobre el punto de mira (círculo ámbar) del foco principal? */
  private hitAim(e: { clientX: number; clientY: number }): string | null {
    const id = this.ui.primary
    if (!id || this.ui.arm) return null
    const s = getActive(this.store.getState()).states[id]
    const p = this.floorPoint(e)
    if (!s || !p) return null
    return Math.hypot(p.x - s.target.x, p.z - s.target.z) <= AIM_GRAB ? id : null
  }

  private dragAim(e: PointerEvent, id: string): void {
    const p = this.floorPoint(e)
    if (!p) return
    const { width: w, depth: dd } = this.store.getState().stage
    // Mismos límites que los deslizadores de la hoja Luz.
    const x = +Math.max(-w / 2, Math.min(w / 2, p.x)).toFixed(2)
    const z = +Math.max(-0.6 * dd, Math.min(0.72 * dd + 1, p.z)).toFixed(2)
    this.store.dispatch(setFixtureState([id], { target: { x, z } }), { group: `aim:${id}` })
  }

  private down = (e: PointerEvent): void => {
    const aim = e.button === 0 && !e.shiftKey ? this.hitAim(e) : null
    if (aim) {
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      this.drag = { pan: false, x: e.clientX, y: e.clientY, moved: 0, actor: null, fixture: null, mod: false, aim }
      this.vp.canvas.setPointerCapture(e.pointerId)
      this.vp.canvas.style.cursor = 'grabbing'
      return
    }
    const actor = this.hitActor(e)
    const fixture = !actor && !this.ui.arm ? this.hitFixture(e) : null
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const drag: Drag = {
      pan: e.button === 2 || e.button === 1 || e.shiftKey,
      x: e.clientX,
      y: e.clientY,
      moved: 0,
      actor,
      fixture,
      mod: false,
    }
    this.drag = drag
    if (actor) {
      this.ui.pickActor(actor)
    }
    if (fixture) {
      const mod = e.shiftKey || e.ctrlKey || e.metaKey || this.ui.multi
      if (mod) {
        drag.mod = true
        drag.pan = false
      }
      if (mod || !this.ui.selected.has(fixture)) this.ui.select(fixture, mod)
    }
    this.vp.canvas.setPointerCapture(e.pointerId)
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()] as [{ x: number; y: number }, { x: number; y: number }]
      this.drag = null
      this.pinch = Math.hypot(a.x - b.x, a.y - b.y)
      this.pinchCenter = null
    }
  }

  private move = (e: PointerEvent): void => {
    if (this.pointers.has(e.pointerId)) this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (this.pointers.size === 2) return this.twoFingers()
    const d = this.drag
    if (!d) return this.hover(e)
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    d.x = e.clientX
    d.y = e.clientY
    d.moved += Math.abs(dx) + Math.abs(dy)
    if (d.aim) {
      if (d.moved >= MOVED) this.dragAim(e, d.aim)
    } else if (d.actor) {
      if (d.moved >= MOVED) this.dragActor(e, d)
    } else if (d.fixture) {
      if (d.moved >= MOVED) this.dragFixture(e, d)
    } else if (d.pan) this.vp.rig.pan(dx, dy)
    else this.vp.rig.orbit(dx, dy)
  }

  private up = (e: PointerEvent): void => {
    this.pointers.delete(e.pointerId)
    this.pinch = 0
    this.pinchCenter = null
    const d = this.drag
    this.drag = null
    if (!d) return
    if (d.aim) return
    const click = d.moved < MOVED

    if (click && this.ui.arm) {
      const spot = placeAt(this.vp, e.clientX, e.clientY, this.ui.arm)
      if (spot) {
        this.onDrop(this.ui.arm, spot)
        this.vp.setGhost(null)
        this.syncZones()
        return
      }
    }
    if (click) {
      // Lo pulsado al bajar el ratón manda: al elegirlo se redibuja y al soltar el rayo podría no darle.
      const actor = d.actor ?? this.hitActor(e)
      const fixture = d.fixture ?? this.hitFixture(e)
      if (actor) {
        this.ui.pickActor(actor)
      } else if (fixture) {
        if (!d.mod && this.ui.selected.size > 1) this.ui.select(fixture, false)
      } else if (!d.mod && !d.pan && !this.ui.multi) this.ui.clear()
    }
    if (d.actor && d.actorPos) this.store.dispatch(moveActor(d.actor, d.actorPos))
    if (d.fixture && d.fixturePos) {
      const s = d.fixturePos
      this.store.dispatch(moveFixture(d.fixture, { x: s.x, y: s.y, z: s.z }, s.k))
    }
    this.syncZones()
  }

  private cancel = (e: PointerEvent): void => {
    this.pointers.delete(e.pointerId)
    this.pinch = 0
    this.pinchCenter = null
    this.drag = null
  }

  private wheel = (e: WheelEvent): void => {
    e.preventDefault()
    this.vp.rig.zoom(1 + e.deltaY * 0.001)
  }

  private twoFingers(): void {
    const [a, b] = [...this.pointers.values()] as [{ x: number; y: number }, { x: number; y: number }]
    const dist = Math.hypot(a.x - b.x, a.y - b.y)
    const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    if (this.pinch) this.vp.rig.zoom(this.pinch / dist)
    this.pinch = dist
    if (this.pinchCenter) this.vp.rig.pan(c.x - this.pinchCenter.x, c.y - this.pinchCenter.y)
    this.pinchCenter = c
  }

  private hover(e: PointerEvent): void {
    const cv = this.vp.canvas
    if (this.ui.arm) {
      const spot = placeAt(this.vp, e.clientX, e.clientY, this.ui.arm)
      this.vp.setGhost(spot)
      cv.style.cursor = spot ? 'copy' : 'not-allowed'
      return
    }
    cv.style.cursor = this.hitAim(e) ? 'move' : this.hitFixture(e) || this.hitActor(e) ? 'pointer' : 'grab'
  }

  private dragActor(e: PointerEvent, d: Drag): void {
    const { ray } = rayFromClient(this.vp, e.clientX, e.clientY)
    const p = new THREE.Vector3()
    if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) return
    const b = actorBounds(this.store.getState().stage)
    const pos = { x: Math.max(b.xMin, Math.min(b.xMax, p.x)), z: Math.max(b.zMin, Math.min(b.zMax, p.z)) }
    if (!d.actor || !getActive(this.store.getState()).actors.some((a) => a.id === d.actor)) return
    d.actorPos = pos
    this.actors.previewPosition(d.actor, pos.x, pos.z)
  }

  private dragFixture(e: PointerEvent, d: Drag): void {
    const f = this.store.getState().fixtures.find((x) => x.id === d.fixture)
    if (!f || !d.fixture) return
    this.vp.showZones(typeDef(f.type).zones)
    const spot = placeAt(this.vp, e.clientX, e.clientY, f.type)
    if (!spot) return
    d.fixturePos = spot
    this.fixtures.previewPosition(d.fixture, spot.x, spot.y, spot.z)
  }
}
