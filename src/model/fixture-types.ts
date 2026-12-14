import { CATALOG } from '../catalog/catalog'
import type { FixtureType } from './types'

export interface FixtureTypeDef {
  name: string
  /** Nombre corto para la lista de focos. */
  short?: string
  /** Apertura por defecto en grados. */
  beam: number
  /** Intensidad por defecto 0–100. */
  intensity: number
  color: string
  /** Zonas de colgado válidas. */
  zones: string[]
}

const base = (name: string, beam: number, intensity: number, color: string, zone: string): FixtureTypeDef => ({
  name,
  beam,
  intensity,
  color,
  zones: [zone],
})

/** Tipos del montaje inicial, más todos los del catálogo. */
export const FIXTURE_TYPES: Record<FixtureType, FixtureTypeDef> = {
  frontal: base('Frontal', 20, 80, '#ffd9a0', 'foh'),
  contra: base('Contra', 24, 80, '#cfe0ff', 'vara'),
  lateral: base('Lateral', 20, 80, '#ffffff', 'lateral'),
  cenital: base('Cenital', 17, 85, '#ffffff', 'vara'),
  ciclorama: base('Bañador de ciclorama', 38, 70, '#ffffff', 'vara'),
  pie: base('Pie de ciclorama', 30, 70, '#ffffff', 'cicl'),
  seguidor: base('Seguidor', 7, 90, '#fff3dc', 'cabina'),
}

for (const item of CATALOG) {
  FIXTURE_TYPES[item.key] = {
    name: item.name,
    short: item.short,
    beam: item.beam,
    intensity: item.intensity,
    color: item.color,
    zones: item.zones,
  }
}

/** Definición del tipo; si es desconocido (datos antiguos) devuelve una genérica. */
export function typeDef(type: FixtureType): FixtureTypeDef {
  return FIXTURE_TYPES[type] ?? base(type, 20, 80, '#ffffff', 'vara')
}

/** Geles (colores rápidos) del inspector. */
export const GELS = [
  '#ffffff',
  '#ffd9a0',
  '#ffb066',
  '#ff5a2a',
  '#e8304a',
  '#ff7ab8',
  '#8a5bff',
  '#4a7bff',
  '#1d3fb0',
  '#2bc4c4',
  '#3fd16a',
] as const

/** Colores de personajes. */
export const ACTOR_COLORS = ['#e07a5f', '#81b29a', '#f2cc8f', '#6d9dc5', '#c77dff', '#e9c46a'] as const

export const MAX_FIXTURES = 30
