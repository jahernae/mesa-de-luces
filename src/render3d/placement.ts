import * as THREE from 'three'
import { typeDef } from '../model/fixture-types'
import type { Viewport } from './scene'

/** Posición válida de colgado: zona y coordenadas. */
export interface Spot {
  k: string
  x: number
  y: number
  z: number
}

export function rayFromClient(
  vp: Viewport,
  clientX: number,
  clientY: number,
): { ray: THREE.Raycaster; nx: number; ny: number; rect: DOMRect } {
  const rect = vp.canvas.getBoundingClientRect()
  const nx = ((clientX - rect.left) / rect.width) * 2 - 1
  const ny = -(((clientY - rect.top) / rect.height) * 2 - 1)
  const ray = new THREE.Raycaster()
  ray.setFromCamera(new THREE.Vector2(nx, ny), vp.camera)
  return { ray, nx, ny, rect }
}

/**
 * Traduce un punto de la pantalla a una posición de colgado válida para ese tipo de foco,
 * o `null` si el punto no cae sobre ninguna zona permitida.
 */
export function placeAt(vp: Viewport, clientX: number, clientY: number, type: string): Spot | null {
  const { width: w, depth: d, height: h } = vp.stage
  const z0 = -0.6 * d
  const z1 = 0.4 * d
  const lx = 0.4375 * w
  const { ray, nx, ny, rect } = rayFromClient(vp, clientX, clientY)
  if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null
  const zones = typeDef(type).zones
  const p = new THREE.Vector3()
  const atY = (y: number): THREE.Vector3 | null =>
    ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), p) ? p.clone() : null

  // Varas y sala: la más cercana en pantalla (menos de 34 px)
  let best: Spot | null = null
  let bestDist = 34
  for (const b of vp.bars) {
    if (!zones.includes(b.k)) continue
    const q = atY(b.y)
    if (!q) continue
    const c = new THREE.Vector3(Math.max(-b.w, Math.min(b.w, q.x)), b.y, b.z)
    const s = c.clone().project(vp.camera)
    const dist = Math.hypot(((s.x - nx) * rect.width) / 2, ((s.y - ny) * rect.height) / 2)
    if (dist < bestDist) {
      bestDist = dist
      best = { k: b.k, x: Math.round(c.x * 2) / 2, y: b.y - 0.3, z: b.z }
    }
  }
  if (best) return best

  // Calles laterales
  if (zones.includes('lateral')) {
    for (const s of [-1, 1]) {
      if (
        ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(1, 0, 0), -s * lx), p) &&
        p.y > 0.4 &&
        p.y < 0.46 * h &&
        p.z > z0 + 1.2 &&
        p.z < z1 - 0.4
      ) {
        return { k: 'lateral', x: s * lx, y: Math.round(p.y * 4) / 4, z: Math.round(p.z * 2) / 2 }
      }
    }
  }

  // Suelo: pie de ciclorama, proscenio y escenario
  const q = atY(0)
  if (q && Math.abs(q.x) <= 0.475 * w) {
    const x = Math.round(q.x * 2) / 2
    if (zones.includes('cicl') && q.z > z0 + 0.5 && q.z < z0 + 1.9) return { k: 'cicl', x, y: 0.25, z: z0 + 1.2 }
    if (zones.includes('proscenio') && q.z > z1 - 0.5 && q.z < z1 + 0.4) return { k: 'proscenio', x, y: 0.2, z: z1 }
    if (zones.includes('suelo') && q.z > z0 + 0.5 && q.z < z1 - 0.5) return { k: 'suelo', x, y: 0.25, z: Math.round(q.z * 2) / 2 }
  }
  return null
}
