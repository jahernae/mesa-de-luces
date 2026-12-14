import * as THREE from 'three'

export type ViewName = 'sala' | 'cenital' | 'lateral'

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v))

/** Cámara orbital: ángulos, distancia y punto de mira. Sin eventos; los gestos los traduce `Interaction`. */
export class CameraRig {
  theta = 0
  phi = 1.25
  radius = 20
  readonly target = new THREE.Vector3(0, 2.2, 0)

  constructor(readonly camera: THREE.PerspectiveCamera) {}

  zoom(factor: number): void {
    this.radius = clamp(this.radius * factor, 3, 120)
  }

  orbit(dx: number, dy: number): void {
    this.theta -= dx * 0.006
    this.phi = clamp(this.phi - dy * 0.006, 0.3, 1.55)
  }

  pan(dx: number, dy: number): void {
    const s = this.radius * 0.0018
    const t = this.target
    t.x = clamp(t.x - dx * s * Math.cos(this.theta), -14, 14)
    t.z = clamp(t.z + dx * s * Math.sin(this.theta), -14, 14)
    t.y = clamp(t.y + dy * s, 0, 9)
  }

  /** Vistas predefinidas; las proporciones del escenario (respecto a 16×12,5×10) ajustan distancia y altura. */
  setView(name: ViewName, sx: number, sy: number, sz: number): void {
    const k = Math.max(sx, sz)
    if (name === 'sala') {
      this.theta = 0
      this.phi = 1.25
      this.radius = 20 * k
      this.target.set(0, 2.2 * sy, 0)
    } else if (name === 'cenital') {
      this.theta = 0
      this.phi = 0.35
      this.radius = 24 * k
      this.target.set(0, 0, -sz)
    } else {
      this.theta = 1.3
      this.phi = 1.3
      this.radius = 22 * k
      this.target.set(0, 2.2 * sy, 0)
    }
  }

  /** Copia de la posición actual de la cámara, para restaurarla tras una captura. */
  save(): { theta: number; phi: number; radius: number; target: THREE.Vector3 } {
    return { theta: this.theta, phi: this.phi, radius: this.radius, target: this.target.clone() }
  }

  restore(s: { theta: number; phi: number; radius: number; target: THREE.Vector3 }): void {
    this.theta = s.theta
    this.phi = s.phi
    this.radius = s.radius
    this.target.copy(s.target)
  }

  apply(): void {
    const { theta, phi, radius, target } = this
    this.camera.position.set(
      target.x + radius * Math.sin(phi) * Math.sin(theta),
      target.y + radius * Math.cos(phi),
      target.z + radius * Math.sin(phi) * Math.cos(theta),
    )
    this.camera.lookAt(target)
  }
}
