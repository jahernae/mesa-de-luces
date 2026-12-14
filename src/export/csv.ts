import { typeDef } from '../model/fixture-types'
import type { Montaje } from '../model/types'

const quote = (v: unknown): string => '"' + String(v).replace(/"/g, '""') + '"'
const hex = (c: string, i: number): number => Number.parseInt(c.slice(1 + i * 2, 3 + i * 2), 16)

/** CSV idéntico al de la versión original: una fila por foco y escena, UTF-8 con BOM. */
export function montajeToCsv(m: Montaje): string {
  const rows: unknown[][] = [
    [
      'escena',
      'foco',
      'tipo',
      'x',
      'y',
      'z',
      'encendido',
      'intensidad_pct',
      'nivel_0_255',
      'color_hex',
      'R',
      'G',
      'B',
      'apertura_grados',
      'apunta_x',
      'apunta_z',
    ],
  ]
  m.scenes.forEach((sc, i) => {
    for (const f of m.fixtures) {
      const s = sc.states[f.id]
      if (!s) continue
      rows.push([
        `${i + 1} ${sc.name}`,
        f.name,
        typeDef(f.type).name,
        f.position.x,
        f.position.y,
        f.position.z,
        s.on ? 1 : 0,
        s.intensity,
        Math.round(s.intensity * 2.55),
        s.color,
        hex(s.color, 0),
        hex(s.color, 1),
        hex(s.color, 2),
        s.beam,
        s.target.x,
        s.target.z,
      ])
    }
  })
  return '﻿' + rows.map((r) => r.map(quote).join(',')).join('\n')
}
