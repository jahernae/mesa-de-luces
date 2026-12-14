import type { Store } from '../model/store'
import type { Montaje } from '../model/types'
import { migrate } from './migrations'

export const KEY = 'mesa-luces'
export const LEGACY_KEY = 'mesa-luces-v1'

export type LoadResult =
  | { ok: true; montaje: Montaje; source: 'v2' | 'legacy' }
  | { ok: false; reason: 'empty' }
  | { ok: false; reason: 'invalid'; message: string }

function read(storage: Storage, key: string): LoadResult {
  const text = storage.getItem(key)
  if (text === null) return { ok: false, reason: 'empty' }
  try {
    return { ok: true, montaje: migrate(JSON.parse(text)), source: key === KEY ? 'v2' : 'legacy' }
  } catch (e) {
    return { ok: false, reason: 'invalid', message: e instanceof Error ? e.message : 'Datos no válidos.' }
  }
}

/** Carga el montaje guardado: primero `mesa-luces`, si no existe el legacy `mesa-luces-v1` (que nunca se borra). */
export function loadMontaje(storage: Storage = localStorage): LoadResult {
  try {
    const v2 = read(storage, KEY)
    if (v2.ok || v2.reason === 'invalid') return v2
    return read(storage, LEGACY_KEY)
  } catch {
    return { ok: false, reason: 'empty' }
  }
}

/** Guarda el montaje. Devuelve `false` si el navegador no lo permite (almacenamiento lleno o bloqueado). */
export function saveMontaje(m: Montaje, storage: Storage = localStorage): boolean {
  try {
    storage.setItem(KEY, JSON.stringify(m))
    return true
  } catch {
    return false
  }
}

/** Guarda tras cada cambio con un pequeño retardo para no escribir en cada movimiento de ratón. */
export function autosave(store: Store, onError: () => void, storage: Storage = localStorage, delay = 300): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined
  let failed = false
  const flush = (): void => {
    timer = undefined
    const ok = saveMontaje(store.getState(), storage)
    if (!ok && !failed) onError()
    failed = !ok
  }
  const unsub = store.subscribe(() => {
    clearTimeout(timer)
    timer = setTimeout(flush, delay)
  })
  window.addEventListener('pagehide', () => timer !== undefined && (clearTimeout(timer), flush()))
  return unsub
}

export const BROKEN_KEY = 'mesa-luces-danado'

/** Copia aparte los datos que no se pudieron leer, para que el autoguardado no los pise. */
export function keepBrokenCopy(storage: Storage = localStorage): void {
  try {
    const text = storage.getItem(KEY)
    if (text !== null) storage.setItem(BROKEN_KEY, text)
  } catch {
    /* sin espacio: no se puede conservar copia */
  }
}
