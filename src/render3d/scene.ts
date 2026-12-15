import * as THREE from 'three'
import type { Stage } from '../model/types'
import { CameraRig } from './camera'

// El original usaba el pipeline de color sin gestionar de three r128. Se mantiene para que
// los colores y la iluminación se vean igual.
THREE.ColorManagement.enabled = false

/** Barra de colgado: zona, posición y ancho útil. */
export interface Bar {
  k: string
  z: number
  y: number
  w: number
}

const lambert = (color: number): THREE.MeshLambertMaterial => new THREE.MeshLambertMaterial({ color })

function disposeChildren(g: THREE.Group): void {
  for (const child of [...g.children]) {
    g.remove(child)
    child.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      const mat = m.material
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
      else mat?.dispose()
    })
  }
}

/** Escena three.js: renderer, cámara, escenario y zonas de colgado. No conoce el modelo de datos salvo `Stage`. */
export class Viewport {
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
  readonly renderer: THREE.WebGLRenderer
  readonly rig: CameraRig
  readonly canvas: HTMLCanvasElement
  /** Grupos donde las capas de focos y personajes añaden sus objetos. */
  readonly fixturesGroup = new THREE.Group()
  readonly actorsGroup = new THREE.Group()
  readonly ambient = new THREE.AmbientLight(0xffffff, 0.05)
  readonly sun = new THREE.DirectionalLight(0xffffff, 0)

  /** Marcador que muestra dónde se colocaría un foco. */
  private readonly ghost = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.5, 0.7),
    new THREE.MeshBasicMaterial({ color: 0xf2c46d, transparent: true, opacity: 0.75 }),
  )

  bars: Bar[] = []
  stage: Stage = { width: 16, depth: 12.5, height: 10 }

  private readonly stageGroup = new THREE.Group()
  private readonly zonesGroup = new THREE.Group()
  private readonly frameListeners = new Set<(dt: number) => void>()
  private last = 0
  private raf = 0
  private observer: ResizeObserver

  constructor(private readonly container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.canvas = this.renderer.domElement
    container.prepend(this.canvas)

    this.scene.background = new THREE.Color(0x16151e)
    this.sun.position.set(4, 12, 14)
    this.scene.add(this.ambient, this.sun, this.stageGroup, this.zonesGroup, this.fixturesGroup, this.actorsGroup)

    const outer = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), lambert(0x24232f))
    outer.rotation.x = -Math.PI / 2
    outer.position.set(0, -0.02, 12)
    this.scene.add(outer)

    this.zonesGroup.visible = false
    this.ghost.visible = false
    this.scene.add(this.ghost)
    this.setHouseLight(0.55)
    this.setStage(this.stage)
    this.rig = new CameraRig(this.camera)
    this.rig.setView('sala', this.sx, this.sy, this.sz)

    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(container)
    this.resize()
  }

  /** Proporciones del escenario respecto a las medidas por defecto (16 × 12,5 × 10). */
  get sx(): number {
    return this.stage.width / 16
  }
  get sy(): number {
    return this.stage.height / 10
  }
  get sz(): number {
    return this.stage.depth / 12.5
  }

  setStage(stage: Stage): void {
    this.stage = stage
    disposeChildren(this.stageGroup)
    disposeChildren(this.zonesGroup)
    const { width: w, depth: d, height: h } = stage
    const z0 = -0.6 * d
    const z1 = 0.4 * d

    const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0): THREE.Mesh => {
      const o = new THREE.Mesh(g, m)
      o.position.set(x, y, z)
      if (rx) o.rotation.x = rx
      this.stageGroup.add(o)
      return o
    }

    add(new THREE.PlaneGeometry(w, d), lambert(0x8a6a4a), 0, 0, -0.1 * d, -Math.PI / 2)
    const grid = new THREE.GridHelper(w, Math.round(w), 0x000000, 0x000000)
    const gm = grid.material as THREE.Material
    gm.transparent = true
    gm.opacity = 0.22
    grid.position.set(0, 0.01, -0.1 * d)
    grid.scale.z = d / w
    this.stageGroup.add(grid)
    add(new THREE.BoxGeometry(w, 0.3, 0.2), lambert(0xb89a6e), 0, 0.15, z1)
    add(new THREE.PlaneGeometry(w, h), lambert(0xcfd2dc), 0, h / 2, z0)
    // (Se quitó el volumen de la cabina de control: tapaba la escena desde la vista de sala.)

    this.bars = [
      { k: 'foh', z: 0.72 * d, y: 0.64 * h, w: 0.475 * w },
      { k: 'vara', z: z0 + 0.32 * d, y: 0.7 * h, w: 0.475 * w },
      { k: 'vara', z: z0 + 0.68 * d, y: 0.79 * h, w: 0.475 * w },
      { k: 'vara', z: z0 + 0.232 * d, y: 0.76 * h, w: 0.475 * w },
      { k: 'cabina', z: 0.88 * d, y: 0.74 * h, w: 0.1875 * w },
    ]

    const zone = (
      k: string,
      g: THREE.BufferGeometry,
      x: number,
      y: number,
      z: number,
      rot: [number, number, number],
      opacity: number,
    ): void => {
      const m = new THREE.Mesh(
        g,
        new THREE.MeshBasicMaterial({ color: 0xf2c46d, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false }),
      )
      m.position.set(x, y, z)
      m.rotation.set(...rot)
      m.userData.k = k
      this.zonesGroup.add(m)
    }

    for (const b of this.bars) {
      if (b.k !== 'cabina') {
        const rod = add(new THREE.CylinderGeometry(0.06, 0.06, w - 1, 6), lambert(0x55556a), 0, b.y, b.z)
        rod.rotation.z = Math.PI / 2
      }
      zone(b.k, new THREE.BoxGeometry(b.w * 2, 0.3, 0.3), 0, b.y, b.z, [0, 0, 0], 0.55)
    }
    for (const s of [-1, 1]) {
      zone('lateral', new THREE.PlaneGeometry(0.872 * d, 0.42 * h), s * 0.4375 * w, 0.25 * h, -0.068 * d, [0, Math.PI / 2, 0], 0.2)
    }
    zone('cicl', new THREE.PlaneGeometry(w - 0.8, 1.4), 0, 0.04, z0 + 1.2, [-Math.PI / 2, 0, 0], 0.35)
    zone('proscenio', new THREE.PlaneGeometry(w - 0.8, 0.9), 0, 0.04, z1 - 0.05, [-Math.PI / 2, 0, 0], 0.35)
    zone('suelo', new THREE.PlaneGeometry(w - 0.8, 0.808 * d), 0, 0.03, -0.044 * d, [-Math.PI / 2, 0, 0], 0.14)
  }

  /**
   * Luz de sala (0–1). Las luces de three actuales ya no multiplican por π como r128,
   * así que se compensa para que la imagen coincida con la del original.
   */
  setHouseLight(level: number): void {
    this.ambient.intensity = (0.05 + level * 0.85) * Math.PI
    this.sun.intensity = level * 0.5 * Math.PI
  }

  /** Resalta las zonas válidas para un tipo de foco; `null` las oculta. */
  showZones(zones: readonly string[] | null): void {
    this.zonesGroup.visible = zones !== null
    if (zones) this.zonesGroup.children.forEach((m) => (m.visible = zones.includes(m.userData.k as string)))
  }

  /** Muestra el marcador de colocación en una posición, o lo oculta con `null`. */
  setGhost(spot: { x: number; y: number; z: number } | null): void {
    this.ghost.visible = spot !== null
    if (spot) this.ghost.position.set(spot.x, spot.y, spot.z)
  }

  onFrame(fn: (dt: number) => void): () => void {
    this.frameListeners.add(fn)
    return () => this.frameListeners.delete(fn)
  }

  start(): void {
    const tick = (t: number): void => {
      this.raf = requestAnimationFrame(tick)
      const dt = Math.min((t - this.last) / 1000, 0.1)
      this.last = t
      this.frameListeners.forEach((fn) => fn(dt))
      this.render()
    }
    this.raf = requestAnimationFrame(tick)
  }

  render(): void {
    this.rig.apply()
    this.renderer.render(this.scene, this.camera)
  }

  resize(): void {
    const w = this.container.clientWidth
    const h = this.container.clientHeight
    if (w === 0 || h === 0) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  dispose(): void {
    cancelAnimationFrame(this.raf)
    this.observer.disconnect()
    this.renderer.dispose()
    this.canvas.remove()
  }
}

/** ¿Puede este navegador crear un contexto WebGL? */
export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') ?? c.getContext('webgl'))
  } catch {
    return false
  }
}
