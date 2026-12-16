/** Modelo de datos de Mesa de luces (formato v2). Ver specs/001-migracion-vite-ts/data-model.md */

export const SCHEMA_VERSION = 3 as const

export interface Vec3 {
  x: number
  y: number
  z: number
}

export interface Vec2 {
  x: number
  z: number
}

/** Identificador del tipo de foco: claves de `FIXTURE_TYPES` (frontal, contra… y las del catálogo). */
export type FixtureType = string

export interface Fixture {
  id: string
  type: FixtureType
  name: string
  /** Canal de la mesa de luces (1–512), único en el montaje. */
  channel: number
  position: Vec3
  /** Punto al que apunta por defecto. */
  target: Vec3
  /** Zona de colgado donde está (foh, vara, lateral…), si se colocó desde el catálogo. */
  zone?: string
  /** Campos desconocidos de versiones anteriores, preservados. */
  extra?: Record<string, unknown>
}

/** Estado de un foco dentro de una escena. */
export interface FixtureState {
  on: boolean
  /** `#rrggbb` en minúsculas. */
  color: string
  /** 0–100. */
  intensity: number
  /** Apertura del haz en grados. */
  beam: number
  target: Vec2
}

export interface Actor {
  id: string
  name: string
  position: Vec2
  color: string
}

export interface Scene {
  name: string
  /** Tiempo de fundido del cue en segundos (0–300, décimas). */
  fade: number
  states: Record<string, FixtureState>
  actors: Actor[]
}

/** Medidas del escenario en metros. */
export interface Stage {
  width: number
  depth: number
  height: number
}

export interface Montaje {
  schemaVersion: typeof SCHEMA_VERSION
  stage: Stage
  fixtures: Fixture[]
  scenes: Scene[]
  activeScene: number
  counters: { fixture: number; actor: number }
}

/** Una acción es una función pura de Montaje a Montaje. */
export type Action = (m: Montaje) => Montaje
