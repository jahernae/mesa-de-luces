import { ACTOR_COLORS, MAX_FIXTURES, typeDef } from './fixture-types'
import type { Action, Actor, Fixture, FixtureState, FixtureType, Montaje, Scene, Vec2, Vec3 } from './types'

const round2 = (v: number): number => +v.toFixed(2)
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v))

/** Escena activa. El modelo garantiza que existe; si no, es un error de programación. */
export function getActive(m: Montaje): Scene {
  const s = m.scenes[m.activeScene]
  if (!s) throw new Error('Montaje sin escena activa')
  return s
}

export function defaultState(f: Fixture, on: boolean): FixtureState {
  const t = typeDef(f.type)
  return { on, color: t.color, intensity: t.intensity, beam: t.beam, target: { x: f.target.x, z: f.target.z } }
}

/** Crea los personajes por defecto de una escena nueva, consumiendo ids del contador. */
export function makeDefaultActors(counters: Montaje['counters']): Actor[] {
  const base: Array<[string, number, number]> = [
    ['Personaje 1', -2, 1],
    ['Personaje 2', 1.6, -1.5],
    ['Personaje 3', 0, 3.6],
  ]
  return base.map(([name, x, z], i) => ({
    id: 'a' + ++counters.actor,
    name,
    position: { x, z },
    color: ACTOR_COLORS[i] ?? '#ffffff',
  }))
}

export interface Placement {
  position: Vec3
  target: Vec3
  zone?: string
}

/** Posición inicial de un foco nuevo según su tipo y cuántos hay ya de ese tipo. */
export function defaultPlacement(type: FixtureType, n: number): Placement {
  const pick = (a: number[]): number => a[n % a.length] ?? 0
  switch (type) {
    case 'frontal': {
      const x = pick([0, -3, 3, -6, 6])
      return { position: { x, y: 6, z: 9 }, target: { x: x * 0.4, y: 1, z: 1 } }
    }
    case 'contra': {
      const x = pick([0, -3, 3, -6, 6])
      return { position: { x, y: 6.6, z: -3.5 }, target: { x: x * 0.5, y: 1.2, z: 1.5 } }
    }
    case 'lateral': {
      const s = n % 2 ? 1 : -1
      const z = -3 + Math.floor(n / 2) * 3.2
      return { position: { x: s * 7, y: 2.4, z }, target: { x: -s * 1.5, y: 1.2, z } }
    }
    case 'cenital': {
      const x = pick([-2, 2, 0, -5, 5])
      return { position: { x, y: 7.6, z: 1 }, target: { x, y: 0, z: 1 } }
    }
    case 'ciclorama': {
      const x = pick([0, -4, 4, -6, 6])
      return { position: { x, y: 7.2, z: -4.6 }, target: { x, y: 1.5, z: -7.4 } }
    }
    case 'pie': {
      const x = pick([0, -4, 4, -6, 6])
      return { position: { x, y: 0.25, z: -6.3 }, target: { x, y: 5.5, z: -7.4 } }
    }
    default:
      return { position: { x: 0, y: 6.6, z: 10 }, target: { x: 0, y: 1.5, z: 0 } }
  }
}

/** Crea un foco (sin tocar escenas). Usado por el montaje inicial y por `addFixture`. */
export function makeFixture(type: FixtureType, n: number, id: string, placement?: Placement, channel = 1): Fixture {
  const p = placement ?? defaultPlacement(type, n)
  const f: Fixture = { id, type, name: `${typeDef(type).name} ${n + 1}`, channel, position: p.position, target: p.target }
  if (p.zone) f.zone = p.zone
  return f
}

/** Canales de mesa válidos. */
export const CHANNEL_MAX = 512
/** Menor canal libre (≥ 1) entre los focos del montaje. */
export function nextChannel(m: Pick<Montaje, 'fixtures'>): number {
  const used = new Set(m.fixtures.map((f) => f.channel))
  let c = 1
  while (used.has(c)) c++
  return c
}
/** Motivo por el que un canal no vale para un foco, o `null` si vale. */
export function channelProblem(m: Montaje, id: string, ch: number): string | null {
  if (!Number.isInteger(ch) || ch < 1 || ch > CHANNEL_MAX) return `El canal debe ser un número entero entre 1 y ${CHANNEL_MAX}.`
  const other = m.fixtures.find((f) => f.channel === ch && f.id !== id)
  return other ? `El canal ${ch} ya es de «${other.name}».` : null
}
/** Cambia el canal de un foco; si no es válido o está ocupado, no cambia nada. */
export const setChannel =
  (id: string, ch: number): Action =>
  (m) => {
    const f = m.fixtures.find((x) => x.id === id)
    if (!f || f.channel === ch || channelProblem(m, id, ch)) return m
    const next = structuredClone(m)
    next.fixtures.find((x) => x.id === id)!.channel = ch
    return next
  }

/** Id del último foco creado (tras `addFixture`). */
export const lastFixtureId = (m: Montaje): string => 'f' + m.counters.fixture

/** Añade un foco; apagado en todas las escenas salvo la activa, donde se enciende. Máximo `MAX_FIXTURES`. */
export const addFixture =
  (type: FixtureType, placement?: Placement): Action =>
  (m) => {
    if (m.fixtures.length >= MAX_FIXTURES) return m
    const next = structuredClone(m)
    const n = next.fixtures.filter((f) => f.type === type).length
    const f = makeFixture(type, n, 'f' + ++next.counters.fixture, placement, nextChannel(next))
    next.fixtures.push(f)
    next.scenes.forEach((s, i) => {
      s.states[f.id] = defaultState(f, i === next.activeScene)
    })
    return next
  }

/** Quita focos. No permite dejar el montaje sin ningún foco. */
export const removeFixtures =
  (ids: string[]): Action =>
  (m) => {
    const del = new Set(ids.filter((id) => m.fixtures.some((f) => f.id === id)))
    if (del.size === 0 || m.fixtures.length <= del.size) return m
    const next = structuredClone(m)
    next.fixtures = next.fixtures.filter((f) => !del.has(f.id))
    next.scenes.forEach((s) => del.forEach((id) => delete s.states[id]))
    return next
  }

export const moveFixture =
  (id: string, position: Vec3, zone?: string): Action =>
  (m) => {
    if (!m.fixtures.some((f) => f.id === id)) return m
    const next = structuredClone(m)
    const f = next.fixtures.find((x) => x.id === id)!
    f.position = position
    if (zone) f.zone = zone
    return next
  }

export type StatePatch = Partial<Omit<FixtureState, 'target'>> & { target?: Partial<Vec2> }

/** Cambia el estado de uno o varios focos en la escena activa. */
export const setFixtureState =
  (ids: string[], patch: StatePatch): Action =>
  (m) => {
    const next = structuredClone(m)
    const states = getActive(next).states
    for (const id of ids) {
      const s = states[id]
      if (!s) continue
      if (patch.on !== undefined) s.on = patch.on
      if (patch.color !== undefined) s.color = patch.color.toLowerCase()
      if (patch.intensity !== undefined) s.intensity = clamp(patch.intensity, 0, 100)
      if (patch.beam !== undefined) s.beam = clamp(patch.beam, 1, 90)
      if (patch.target?.x !== undefined) s.target.x = patch.target.x
      if (patch.target?.z !== undefined) s.target.z = patch.target.z
    }
    return next
  }

/** Copia encendido, color, intensidad y apertura de un foco a todos los de su mismo tipo. */
export const copyStateToType =
  (sourceId: string): Action =>
  (m) => {
    const src = m.fixtures.find((f) => f.id === sourceId)
    if (!src) return m
    const next = structuredClone(m)
    const states = getActive(next).states
    const from = states[sourceId]
    if (!from) return m
    for (const f of next.fixtures) {
      const s = states[f.id]
      if (f.type !== src.type || !s) continue
      s.on = from.on
      s.color = from.color
      s.intensity = from.intensity
      s.beam = from.beam
    }
    return next
  }

export const allOff: Action = (m) => {
  const next = structuredClone(m)
  Object.values(getActive(next).states).forEach((s) => {
    s.on = false
  })
  return next
}

export const setActiveScene =
  (index: number): Action =>
  (m) => {
    const n = m.scenes.length
    const a = ((Math.trunc(index) % n) + n) % n
    return a === m.activeScene ? m : { ...m, activeScene: a }
  }

/** Inserta una escena tras la activa: vacía (todo apagado) o copia de la activa. Pasa a ser la activa. */
export const addScene =
  (mode: 'blank' | 'copy'): Action =>
  (m) => {
    const next = structuredClone(m)
    const src = getActive(next)
    const scene = structuredClone(src)
    if (mode === 'blank') {
      Object.values(scene.states).forEach((s) => {
        s.on = false
      })
      scene.name = 'Escena nueva'
      scene.fade = FADE_DEFAULT
    } else {
      scene.name = src.name + ' (copia)'
    }
    next.scenes.splice(next.activeScene + 1, 0, scene)
    next.activeScene += 1
    return next
  }

export const FADE_DEFAULT = 3
export const FADE_MAX = 300

/** Recorta al rango 0–300 s y redondea a décimas. */
export const clampFade = (s: number): number => Math.round(Math.min(FADE_MAX, Math.max(0, s)) * 10) / 10

/** Lee un fundido escrito por el usuario («2,5», «10»). Devuelve null si no es válido. */
export function parseFade(text: string): number | null {
  const t = text.trim().replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(t)) return null
  const v = Number(t)
  return v <= FADE_MAX ? clampFade(v) : null
}

export const setSceneFade =
  (index: number, seconds: number): Action =>
  (m) => {
    const sc = m.scenes[index]
    if (!sc || !Number.isFinite(seconds) || seconds < 0 || seconds > FADE_MAX) return m
    const v = clampFade(seconds)
    if (v === sc.fade) return m
    const next = structuredClone(m)
    next.scenes[index]!.fade = v
    return next
  }

export const renameScene =
  (index: number, name: string): Action =>
  (m) => {
    if (!m.scenes[index]) return m
    const next = structuredClone(m)
    next.scenes[index]!.name = name
    return next
  }

/** Elimina la escena activa. Siempre queda al menos una. */
export const deleteActiveScene: Action = (m) => {
  if (m.scenes.length < 2) return m
  const next = structuredClone(m)
  next.scenes.splice(next.activeScene, 1)
  next.activeScene = Math.min(next.activeScene, next.scenes.length - 1)
  return next
}

/** Rango permitido para los personajes dentro del escenario. */
export function actorBounds(stage: Montaje['stage']): { xMin: number; xMax: number; zMin: number; zMax: number } {
  const hw = stage.width / 2 - 0.5
  return { xMin: -hw, xMax: hw, zMin: -0.6 * stage.depth + 0.5, zMax: 0.4 * stage.depth + 0.5 }
}

export const addActor: Action = (m) => {
  const next = structuredClone(m)
  const list = getActive(next).actors
  list.push({
    id: 'a' + ++next.counters.actor,
    name: 'Personaje ' + (list.length + 1),
    position: { x: 0, z: 1 },
    color: ACTOR_COLORS[list.length % ACTOR_COLORS.length] ?? '#ffffff',
  })
  return next
}

export const moveActor =
  (id: string, position: Vec2): Action =>
  (m) => {
    const next = structuredClone(m)
    const a = getActive(next).actors.find((x) => x.id === id)
    if (!a) return m
    const b = actorBounds(next.stage)
    a.position = { x: clamp(position.x, b.xMin, b.xMax), z: clamp(position.z, b.zMin, b.zMax) }
    return next
  }

export const updateActor =
  (id: string, patch: { name?: string; color?: string }): Action =>
  (m) => {
    const next = structuredClone(m)
    const a = getActive(next).actors.find((x) => x.id === id)
    if (!a) return m
    if (patch.name !== undefined) a.name = patch.name
    if (patch.color !== undefined) a.color = patch.color.toLowerCase()
    return next
  }

export const removeActor =
  (id: string): Action =>
  (m) => {
    const next = structuredClone(m)
    const sc = getActive(next)
    sc.actors = sc.actors.filter((a) => a.id !== id)
    return next
  }

export const STAGE_LIMITS = { width: [6, 40], depth: [5, 30], height: [4, 20] } as const

/** Cambia las medidas y reajusta focos, puntos de mira y personajes en proporción. */
export const resizeStage =
  (width: number, depth: number, height: number): Action =>
  (m) => {
    const w = clamp(width || STAGE_LIMITS.width[0], ...STAGE_LIMITS.width)
    const d = clamp(depth || STAGE_LIMITS.depth[0], ...STAGE_LIMITS.depth)
    const h = clamp(height || STAGE_LIMITS.height[0], ...STAGE_LIMITS.height)
    const rx = w / m.stage.width
    const rz = d / m.stage.depth
    const ry = h / m.stage.height
    const next = structuredClone(m)
    next.fixtures.forEach((f) => {
      f.position = { x: round2(f.position.x * rx), y: round2(f.position.y * ry), z: round2(f.position.z * rz) }
      f.target = { x: round2(f.target.x * rx), y: round2(f.target.y * ry), z: round2(f.target.z * rz) }
    })
    next.scenes.forEach((sc) => {
      Object.values(sc.states).forEach((s) => {
        s.target = { x: round2(s.target.x * rx), z: round2(s.target.z * rz) }
      })
      sc.actors.forEach((a) => {
        a.position = { x: round2(a.position.x * rx), z: round2(a.position.z * rz) }
      })
    })
    next.stage = { width: w, depth: d, height: h }
    return next
  }

/** Sustituye todo el montaje (importar copia de seguridad). El llamador valida antes. */
export const replaceMontaje =
  (montaje: Montaje): Action =>
  () =>
    montaje
