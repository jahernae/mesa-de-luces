import type { Vec3 } from './types'

export interface StageRatios {
  sx: number
  sy: number
  sz: number
}

/** Punto al que apunta por defecto un foco recién colocado, según su zona (medidas de un escenario 16×12,5×10). */
function aimBase(zone: string, x: number, z: number): Vec3 {
  switch (zone) {
    case 'cabina':
      return { x: 0, y: 1.5, z: 0 }
    case 'foh':
      return { x: x * 0.4, y: 1, z: 1 }
    case 'vara':
      if (z > -2) return { x, y: 0, z }
      if (z < -4) return { x, y: 1.5, z: -7.4 }
      return { x: x * 0.5, y: 1.2, z: 1.5 }
    case 'lateral':
      return { x: -Math.sign(x) * 1.5, y: 1.2, z }
    case 'cicl':
      return { x, y: 5.5, z: -7.4 }
    case 'proscenio':
      return { x: x * 0.4, y: 1.6, z: 1.5 }
    default:
      return { x: -x * 0.2, y: 2.5, z: Math.max(-7, z - 1.5) }
  }
}

/** Punto de mira inicial de un foco colocado en `zone` en (x, z), ajustado a las medidas reales del escenario. */
export function aimFor(zone: string, x: number, z: number, r: StageRatios): Vec3 {
  const a = aimBase(zone, x / r.sx, z / r.sz)
  return { x: a.x * r.sx, y: a.y * r.sy, z: a.z * r.sz }
}
