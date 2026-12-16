import { CHANNEL_MAX, defaultState, STAGE_LIMITS } from './actions'
import { ACTOR_COLORS, MAX_FIXTURES, typeDef } from './fixture-types'
import { FADE_DEFAULT, clampFade } from './actions'
import { SCHEMA_VERSION, type Actor, type Fixture, type FixtureState, type Montaje, type Scene, type Vec2, type Vec3 } from './types'

/** Error de datos con mensaje en español, apto para mostrar al usuario. */
export class MontajeError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MontajeError'
  }
}

const HEX = /^#[0-9a-f]{6}$/i

/** Topes al leer datos: una copia manipulada no puede colgar la página. */
export const IMPORT_LIMITS = { scenes: 200, actorsPerScene: 50, name: 80, coord: 100 } as const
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
/** Coordenada en metros, recortada a un margen amplio alrededor del escenario. */
const coord = (v: unknown, what: string): number => clamp(num(v, what), -IMPORT_LIMITS.coord, IMPORT_LIMITS.coord)
/** Nombre recortado a la longitud máxima. */
const name = (v: unknown, fallback: string): string => (typeof v === 'string' && v ? v : fallback).slice(0, IMPORT_LIMITS.name)
function vec3(v: unknown, what: string): Vec3 {
  const o = obj(v, what)
  return { x: coord(o.x, `${what}.x`), y: coord(o.y, `${what}.y`), z: coord(o.z, `${what}.z`) }
}
function vec2(v: unknown, what: string): Vec2 {
  const o = obj(v, what)
  return { x: coord(o.x, `${what}.x`), z: coord(o.z, `${what}.z`) }
}
const color = (v: unknown, fallback: string): string => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : fallback)
const idNumber = (id: string): number => Number.parseInt(id.slice(1), 10) || 0

function fixture(raw: unknown, i: number): Fixture {
  const o = obj(raw, `foco ${i + 1}`)
  const f: Fixture = {
    id: str(o.id, `foco ${i + 1}: id`),
    type: str(o.type, `foco ${i + 1}: tipo`),
    name: name(o.name, `Foco ${i + 1}`),
    channel: Number.isInteger(o.channel) && (o.channel as number) >= 1 && (o.channel as number) <= CHANNEL_MAX ? (o.channel as number) : 0,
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
    name: name(o.name, `Personaje ${i + 1}`),
    position: vec2(o.position, `${where}: personaje ${i + 1}: posición`),
    color: color(o.color, ACTOR_COLORS[i % ACTOR_COLORS.length] ?? '#ffffff'),
  }
}

/** Fundido guardado: si falta o no es válido vale 3 s; se recorta al rango. */
function normalizeFade(v: unknown): number {
  return isNum(v) ? clampFade(v) : FADE_DEFAULT
}

function scene(raw: unknown, i: number, fixtures: Fixture[]): Scene {
  const where = `escena ${i + 1}`
  const o = obj(raw, where)
  const rawStates = isObj(o.states) ? o.states : {}
  const states: Scene['states'] = {}
  for (const f of fixtures) states[f.id] = state(rawStates[f.id], f)
  const rawActors = arr(o.actors ?? [], `${where}: personajes`)
  if (rawActors.length > IMPORT_LIMITS.actorsPerScene) {
    throw new MontajeError(`La ${where} tiene demasiados personajes (máximo ${IMPORT_LIMITS.actorsPerScene}).`)
  }
  const actors = rawActors.map((a, j) => actor(a, where, j))
  if (new Set(actors.map((a) => a.id)).size !== actors.length) {
    throw new MontajeError(`Datos no válidos: ${where} tiene personajes con el mismo id.`)
  }
  return { name: name(o.name, `Escena ${i + 1}`), fade: normalizeFade(o.fade), states, actors }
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
  // La versión 2 solo difiere en que los focos no tienen canal: se asignan abajo.
  if (o.schemaVersion !== SCHEMA_VERSION && o.schemaVersion !== 2) throw new MontajeError('Formato de montaje no reconocido.')

  const st = obj(o.stage, 'escenario')
  const raw3 = { width: num(st.width, 'ancho'), depth: num(st.depth, 'fondo'), height: num(st.height, 'alto') }
  if (raw3.width <= 0 || raw3.depth <= 0 || raw3.height <= 0) {
    throw new MontajeError('Datos no válidos: las medidas del escenario deben ser positivas.')
  }
  // Las medidas se llevan a los límites que permite la aplicación.
  const stage = {
    width: clamp(raw3.width, ...STAGE_LIMITS.width),
    depth: clamp(raw3.depth, ...STAGE_LIMITS.depth),
    height: clamp(raw3.height, ...STAGE_LIMITS.height),
  }

  const rawFixtures = arr(o.fixtures, 'focos')
  if (rawFixtures.length > MAX_FIXTURES) {
    throw new MontajeError(`El montaje tiene ${rawFixtures.length} focos; el máximo es ${MAX_FIXTURES}.`)
  }
  const fixtures = rawFixtures.map(fixture)
  if (fixtures.length === 0) throw new MontajeError('El montaje no tiene ningún foco.')
  if (new Set(fixtures.map((f) => f.id)).size !== fixtures.length) {
    throw new MontajeError('Datos no válidos: hay focos con el mismo id.')
  }
  // Canales: se conservan los válidos y únicos; el resto recibe el menor libre, en orden.
  const used = new Set<number>()
  const fix: Fixture[] = []
  for (const f of fixtures) {
    if (f.channel && !used.has(f.channel)) used.add(f.channel)
    else fix.push(f)
  }
  let free = 1
  for (const f of fix) {
    while (used.has(free)) free++
    f.channel = free
    used.add(free)
  }

  const rawScenes = arr(o.scenes, 'escenas')
  if (rawScenes.length > IMPORT_LIMITS.scenes) {
    throw new MontajeError(`El montaje tiene demasiadas escenas (máximo ${IMPORT_LIMITS.scenes}).`)
  }
  const scenes = rawScenes.map((s, i) => scene(s, i, fixtures))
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
