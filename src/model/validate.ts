import { defaultState } from './actions'
import { ACTOR_COLORS, typeDef } from './fixture-types'
import { SCHEMA_VERSION, type Actor, type Fixture, type FixtureState, type Montaje, type Scene, type Vec2, type Vec3 } from './types'

/** Error de datos con mensaje en español, apto para mostrar al usuario. */
export class MontajeError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MontajeError'
  }
}

const HEX = /^#[0-9a-f]{6}$/i
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v))

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

function obj(v: unknown, what: string): Obj {
  if (!isObj(v)) throw new MontajeError(`Datos no válidos: ${what}.`)
  return v
}
function arr(v: unknown, what: string): unknown[] {
  if (!Array.isArray(v)) throw new MontajeError(`Datos no válidos: ${what}.`)
  return v
}
function str(v: unknown, what: string): string {
  if (typeof v !== 'string' || v === '') throw new MontajeError(`Datos no válidos: ${what}.`)
  return v
}
function num(v: unknown, what: string): number {
  if (!isNum(v)) throw new MontajeError(`Datos no válidos: ${what}.`)
  return v
}
function vec3(v: unknown, what: string): Vec3 {
  const o = obj(v, what)
  return { x: num(o.x, `${what}.x`), y: num(o.y, `${what}.y`), z: num(o.z, `${what}.z`) }
}
function vec2(v: unknown, what: string): Vec2 {
  const o = obj(v, what)
  return { x: num(o.x, `${what}.x`), z: num(o.z, `${what}.z`) }
}
const color = (v: unknown, fallback: string): string => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : fallback)
const idNumber = (id: string): number => Number.parseInt(id.slice(1), 10) || 0

function fixture(raw: unknown, i: number): Fixture {
  const o = obj(raw, `foco ${i + 1}`)
  const f: Fixture = {
    id: str(o.id, `foco ${i + 1}: id`),
    type: str(o.type, `foco ${i + 1}: tipo`),
    name: typeof o.name === 'string' && o.name ? o.name : `Foco ${i + 1}`,
    position: vec3(o.position, `foco ${i + 1}: posición`),
    target: vec3(o.target, `foco ${i + 1}: punto de mira`),
  }
  if (typeof o.zone === 'string' && o.zone) f.zone = o.zone
  if (isObj(o.extra)) f.extra = o.extra
  return f
}

function state(raw: unknown, f: Fixture): FixtureState {
  const def = defaultState(f, false)
  if (!isObj(raw)) return def
  const t = typeDef(f.type)
  const target = isObj(raw.target) && isNum(raw.target.x) && isNum(raw.target.z) ? { x: raw.target.x, z: raw.target.z } : def.target
  return {
    on: raw.on === true,
    color: color(raw.color, t.color),
    intensity: isNum(raw.intensity) ? clamp(raw.intensity, 0, 100) : t.intensity,
    beam: isNum(raw.beam) ? clamp(raw.beam, 1, 90) : t.beam,
    target,
  }
}

function actor(raw: unknown, where: string, i: number): Actor {
  const o = obj(raw, `${where}: personaje ${i + 1}`)
  return {
    id: str(o.id, `${where}: personaje ${i + 1}: id`),
    name: typeof o.name === 'string' ? o.name : `Personaje ${i + 1}`,
    position: vec2(o.position, `${where}: personaje ${i + 1}: posición`),
    color: color(o.color, ACTOR_COLORS[i % ACTOR_COLORS.length] ?? '#ffffff'),
  }
}

function scene(raw: unknown, i: number, fixtures: Fixture[]): Scene {
  const where = `escena ${i + 1}`
  const o = obj(raw, where)
  const rawStates = isObj(o.states) ? o.states : {}
  const states: Scene['states'] = {}
  for (const f of fixtures) states[f.id] = state(rawStates[f.id], f)
  const actors = arr(o.actors ?? [], `${where}: personajes`).map((a, j) => actor(a, where, j))
  if (new Set(actors.map((a) => a.id)).size !== actors.length) {
    throw new MontajeError(`Datos no válidos: ${where} tiene personajes con el mismo id.`)
  }
  return { name: typeof o.name === 'string' ? o.name : `Escena ${i + 1}`, states, actors }
}

/**
 * Valida y normaliza un montaje en formato v2. Rellena lo que falte con valores por defecto
 * (estados de foco, colores, contadores) y lanza `MontajeError` si no es utilizable.
 * Las versiones anteriores se convierten antes, en `storage/migrations`.
 */
export function normalizeMontaje(raw: unknown): Montaje {
  const o = obj(raw, 'el montaje')
  if (isNum(o.schemaVersion) && o.schemaVersion > SCHEMA_VERSION) {
    throw new MontajeError('Este archivo se creó con una versión más nueva de la aplicación.')
  }
  if (o.schemaVersion !== SCHEMA_VERSION) throw new MontajeError('Formato de montaje no reconocido.')

  const st = obj(o.stage, 'escenario')
  const stage = { width: num(st.width, 'ancho'), depth: num(st.depth, 'fondo'), height: num(st.height, 'alto') }
  if (stage.width <= 0 || stage.depth <= 0 || stage.height <= 0) {
    throw new MontajeError('Datos no válidos: las medidas del escenario deben ser positivas.')
  }

  const fixtures = arr(o.fixtures, 'focos').map(fixture)
  if (fixtures.length === 0) throw new MontajeError('El montaje no tiene ningún foco.')
  if (new Set(fixtures.map((f) => f.id)).size !== fixtures.length) {
    throw new MontajeError('Datos no válidos: hay focos con el mismo id.')
  }

  const scenes = arr(o.scenes, 'escenas').map((s, i) => scene(s, i, fixtures))
  if (scenes.length === 0) throw new MontajeError('El montaje no tiene ninguna escena.')

  const active = isNum(o.activeScene) ? Math.trunc(o.activeScene) : 0
  const c = isObj(o.counters) ? o.counters : {}
  const maxFixture = Math.max(0, ...fixtures.map((f) => idNumber(f.id)))
  const maxActor = Math.max(0, ...scenes.flatMap((s) => s.actors.map((a) => idNumber(a.id))))

  return {
    schemaVersion: SCHEMA_VERSION,
    stage,
    fixtures,
    scenes,
    activeScene: active >= 0 && active < scenes.length ? active : 0,
    counters: {
      fixture: Math.max(isNum(c.fixture) ? Math.trunc(c.fixture) : 0, maxFixture),
      actor: Math.max(isNum(c.actor) ? Math.trunc(c.actor) : 0, maxActor),
    },
  }
}
