import { makeDefaultActors } from '../model/actions'
import { MontajeError, normalizeMontaje } from '../model/validate'
import { SCHEMA_VERSION, type Montaje } from '../model/types'

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const n = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)
const KNOWN_FIXTURE = new Set(['id', 'type', 'name', 'x', 'y', 'z', 'tx', 'ty', 'tz', 'zone'])

/** Convierte el formato legacy (`mesa-luces-v1`) a v2 sin validar; `normalizeMontaje` valida después. */
export function legacyToV2(d: Obj): Obj {
  if (!Array.isArray(d.rig) || !d.rig.length || !Array.isArray(d.scenes) || !d.scenes.length) {
    throw new MontajeError('Los datos guardados no tienen focos o escenas.')
  }
  const fixtures = d.rig.map((r: unknown) => {
    const f = isObj(r) ? r : {}
    const extra: Obj = {}
    for (const k of Object.keys(f)) if (!KNOWN_FIXTURE.has(k)) extra[k] = f[k]
    const out: Obj = {
      id: f.id,
      type: f.type,
      name: f.name,
      position: { x: n(f.x, 0), y: n(f.y, 0), z: n(f.z, 0) },
      target: { x: n(f.tx, 0), y: n(f.ty, 0), z: n(f.tz, 0) },
    }
    if (typeof f.zone === 'string') out.zone = f.zone
    if (Object.keys(extra).length) out.extra = extra
    return out
  })
  const counters = { fixture: n(d.uid, 0) | 0, actor: 0 }
  const scenes = d.scenes.map((s: unknown) => {
    const sc = isObj(s) ? s : {}
    const st = isObj(sc.st) ? sc.st : {}
    const states: Obj = {}
    for (const id of Object.keys(st)) {
      const x = isObj(st[id]) ? (st[id] as Obj) : {}
      states[id] = { on: x.on, color: x.c, intensity: x.i, beam: x.a, target: { x: n(x.tx, 0), z: n(x.tz, 0) } }
    }
    const actors = Array.isArray(sc.actors)
      ? sc.actors.map((a: unknown) => {
          const o = isObj(a) ? a : {}
          return { id: o.id, name: o.name, position: { x: n(o.x, 0), z: n(o.z, 0) }, color: o.c }
        })
      : makeDefaultActors(counters)
    return { name: sc.name, states, actors }
  })
  const dim = isObj(d.dim) ? d.dim : {}
  return {
    schemaVersion: SCHEMA_VERSION,
    stage: { width: n(dim.w, 16), depth: n(dim.d, 12.5), height: n(dim.h, 10) },
    fixtures,
    scenes,
    activeScene: n(d.active, 0) | 0,
    counters,
  }
}

/** Acepta datos de cualquier versión conocida y devuelve un `Montaje` v2 válido. Lanza `MontajeError` si no es posible. */
export function migrate(raw: unknown): Montaje {
  if (!isObj(raw)) throw new MontajeError('Datos no válidos: no es un montaje.')
  if (typeof raw.schemaVersion === 'number') return normalizeMontaje(raw)
  if ('rig' in raw) return normalizeMontaje(legacyToV2(raw))
  throw new MontajeError('Formato de montaje no reconocido.')
}
