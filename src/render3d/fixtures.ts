import * as THREE from 'three'
import { getActive } from '../model/actions'
import type { Store } from '../model/store'
import type { Fixture, Montaje } from '../model/types'
import { makeLabel } from './label'
import type { Viewport } from './scene'

const rad = (d: number): number => (d * Math.PI) / 180
const AMBER = 0xf2c46d
const BODY = 0x8e8ea3

/**
 * Brillo del foco de three actual respecto al original (r128).
 * Allí la luz no dividía por π y se atenuaba linealmente hasta 40 m (≈0,75 de media en escena).
 * Aquí sin atenuación por distancia: intensidad × 2,4 × π × 0,75.
 */
const LIGHT_GAIN = 2.4 * Math.PI * 0.75

export interface SelectionInfo {
  ids: ReadonlySet<string>
  primary: string | null
}

interface Anim {
  i: number
  a: number
  tx: number
  tz: number
  col: THREE.Color
}

interface Obj {
  id: string
  light: THREE.SpotLight
  g: THREE.Group
  lens: THREE.Mesh
  cone: THREE.Mesh
  box: THREE.Mesh
  cur: Anim | null
}

const coneGeo = new THREE.ConeGeometry(1, 1, 28, 1, true)
coneGeo.translate(0, -0.5, 0)
coneGeo.rotateX(-Math.PI / 2)

const fixturesKey = (m: Montaje): string =>
  m.fixtures.map((f) => `${f.id}|${f.type}|${f.name}|${f.position.x},${f.position.y},${f.position.z}`).join(';')

/** Capa 3D de los focos: se reconstruye cuando cambian los focos y se anima hacia el estado de la escena activa. */
export class FixtureLayer {
  /** Modo captura (PDF): sin resaltado de selección. */
  capture = false
  /** Luz de sala objetivo (0–1). La real se acerca a ella con suavidad. */
  houseTarget = 0.55
  private house = 0.55
  /**
   * Fundidos de escena (Presentar): al cambiar de escena, la transición es lineal y dura el
   * fundido de la escena de destino. Si no, se usa el suavizado rápido de siempre.
   */
  fadeScenes = false
  private fade: { from: Map<string, Anim>; dur: number; t: number } | null = null
  private lastActive = -1

  private model: Montaje
  private key = ''
  private objs = new Map<string, Obj>()
  private byId = new Map<string, Fixture>()
  private readonly group = new THREE.Group()
  private readonly marker: SelectionMarker

  constructor(
    private readonly vp: Viewport,
    store: Store,
    private readonly selection: () => SelectionInfo,
  ) {
    this.model = store.getState()
    this.marker = new SelectionMarker(vp)
    vp.fixturesGroup.add(this.group)
    this.rebuild()
    this.lastActive = this.model.activeScene
    store.subscribe((m) => {
      this.model = m
      if (fixturesKey(m) !== this.key) this.rebuild()
      if (m.activeScene !== this.lastActive) {
        this.lastActive = m.activeScene
        this.startFade()
      }
    })
    vp.onFrame((dt) => this.update(1 - Math.exp(-dt * 5), dt))
  }

  /** Cajas de los focos para el picking; `userData.id` lleva el id del foco. */
  pickables(): THREE.Object3D[] {
    return [...this.objs.values()].map((o) => o.box)
  }

  /** Empieza el fundido hacia la escena activa desde lo que se ve ahora. */
  private startFade(): void {
    if (!this.fadeScenes) {
      this.fade = null
      return
    }
    const from = new Map<string, Anim>()
    for (const [id, o] of this.objs) if (o.cur) from.set(id, { ...o.cur, col: o.cur.col.clone() })
    this.fade = { from, dur: getActive(this.model).fade, t: 0 }
  }

  /** True mientras dura un fundido de escena. */
  get fading(): boolean {
    return this.fade !== null
  }

  /** Salta las animaciones al estado final (exportar imágenes). */
  snap(): void {
    this.fade = null
    this.objs.forEach((o) => (o.cur = null))
    this.house = this.houseTarget
    this.update(1, 0)
  }

  /** Mueve el foco en vivo mientras se arrastra, sin esperar a reconstruir. */
  previewPosition(id: string, x: number, y: number, z: number): void {
    const o = this.objs.get(id)
    if (!o) return
    o.g.position.set(x, y, z)
    o.light.position.copy(o.g.position)
  }

  private rebuild(): void {
    const prev = this.objs
    while (this.group.children.length) this.group.remove(this.group.children[0]!)
    this.objs = new Map()
    this.byId = new Map(this.model.fixtures.map((f) => [f.id, f]))
    this.key = fixturesKey(this.model)

    for (const f of this.model.fixtures) {
      const light = new THREE.SpotLight(0xffffff, 0, 0, rad(20), 0.45, 0)
      const g = new THREE.Group()
      g.position.set(f.position.x, f.position.y, f.position.z)
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.6), new THREE.MeshBasicMaterial({ color: BODY }))
      box.userData.id = f.id
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial())
      lens.position.z = 0.32
      g.add(box, lens)
      const cone = new THREE.Mesh(
        coneGeo,
        new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      )
      light.position.copy(g.position)
      this.group.add(light, light.target, g, cone)
      if (f.type === 'lateral') {
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, f.position.y, 6),
          new THREE.MeshLambertMaterial({ color: 0x6a6a7c }),
        )
        pole.position.set(f.position.x, f.position.y / 2, f.position.z)
        this.group.add(pole)
      }
      this.objs.set(f.id, { id: f.id, light, g, lens, cone, box, cur: prev.get(f.id)?.cur ?? null })
    }
  }

  private update(k: number, dt: number): void {
    let fp = -1
    if (this.fade) {
      this.fade.t += dt
      fp = this.fade.dur > 0 ? Math.min(1, this.fade.t / this.fade.dur) : 1
    }
    this.house += (this.houseTarget - this.house) * k
    this.vp.setHouseLight(this.house)
    const scene = getActive(this.model)
    const sel = this.selection()
    const showSel = !this.capture

    for (const [id, o] of this.objs) {
      const f = this.byId.get(id)
      const s = scene.states[id]
      if (!f || !s) continue
      const tc = new THREE.Color(s.color)
      let c = o.cur
      if (!c) c = o.cur = { i: 0, a: s.beam, tx: s.target.x, tz: s.target.z, col: tc.clone() }
      const from = fp >= 0 ? this.fade!.from.get(id) : undefined
      if (from) {
        // Fundido lineal desde lo que se veía al cambiar de escena.
        c.i = from.i + ((s.on ? s.intensity : 0) - from.i) * fp
        c.a = from.a + (s.beam - from.a) * fp
        c.tx = from.tx + (s.target.x - from.tx) * fp
        c.tz = from.tz + (s.target.z - from.tz) * fp
        c.col.copy(from.col).lerp(tc, fp)
      } else {
        c.i += ((s.on ? s.intensity : 0) - c.i) * k
        c.a += (s.beam - c.a) * k
        c.tx += (s.target.x - c.tx) * k
        c.tz += (s.target.z - c.tz) * k
        c.col.lerp(tc, k)
      }

      const L = o.light
      L.intensity = (c.i / 100) * LIGHT_GAIN
      L.color.copy(c.col)
      L.angle = rad(c.a)
      L.target.position.set(c.tx, f.target.y, c.tz)
      L.target.updateMatrixWorld()

      o.g.lookAt(c.tx, f.target.y, c.tz)
      const d = Math.hypot(c.tx - f.position.x, f.target.y - f.position.y, c.tz - f.position.z)
      const r = Math.tan(rad(c.a)) * d
      const v = c.i / 100
      o.cone.position.copy(o.g.position)
      o.cone.lookAt(c.tx, f.target.y, c.tz)
      o.cone.scale.set(r, r, d)
      o.cone.visible = v > 0.01
      const cm = o.cone.material as THREE.MeshBasicMaterial
      cm.color.copy(c.col)
      cm.opacity = 0.07 * v
      ;(o.lens.material as THREE.MeshBasicMaterial).color.copy(c.col).multiplyScalar(0.15 + 0.85 * v)

      const picked = showSel && sel.ids.has(id)
      o.lens.scale.setScalar(picked ? 1.6 : 1)
      ;(o.box.material as THREE.MeshBasicMaterial).color.setHex(picked ? AMBER : BODY)
      o.box.scale.setScalar(picked ? 1.6 : 1)
    }
    if (fp >= 1) this.fade = null

    const p = showSel && sel.primary ? this.objs.get(sel.primary) : undefined
    const pf = sel.primary ? this.byId.get(sel.primary) : undefined
    this.marker.update(p && pf && p.cur ? { f: pf, tx: p.cur.tx, tz: p.cur.tz } : null)
  }
}

/** Anillo en el punto de mira, línea desde el foco y etiqueta con su nombre. */
class SelectionMarker {
  private readonly ring = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.62, 32),
    new THREE.MeshBasicMaterial({ color: AMBER, side: THREE.DoubleSide }),
  )
  private readonly line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
    new THREE.LineBasicMaterial({ color: AMBER }),
  )
  private label = makeLabel('')
  private text = ''

  constructor(private readonly vp: Viewport) {
    this.ring.rotation.x = -Math.PI / 2
    this.line.frustumCulled = false
    vp.scene.add(this.ring, this.line, this.label)
    this.update(null)
  }

  update(info: { f: Fixture; tx: number; tz: number } | null): void {
    this.ring.visible = this.line.visible = this.label.visible = info !== null
    if (!info) return
    const { f, tx, tz } = info
    this.ring.position.set(tx, 0.04, tz)
    const p = this.line.geometry.attributes.position as THREE.BufferAttribute
    p.setXYZ(0, f.position.x, f.position.y, f.position.z)
    p.setXYZ(1, tx, f.target.y, tz)
    p.needsUpdate = true
    this.label.position.set(f.position.x, f.position.y + 0.8, f.position.z)
    if (this.text !== f.name) {
      this.vp.scene.remove(this.label)
      this.label.material.map?.dispose()
      this.label.material.dispose()
      this.label = makeLabel(f.name)
      this.text = f.name
      this.vp.scene.add(this.label)
    }
  }
}
