import type { Montaje } from '../model/types'
import { MontajeError } from '../model/validate'
import { migrate } from '../storage/migrations'

/** Contenido de la copia de seguridad: el montaje v2 más datos de origen. */
export function montajeToJson(m: Montaje, now: Date = new Date()): string {
  return JSON.stringify({ app: 'mesa-de-luces', exportedAt: now.toISOString(), ...m }, null, 1)
}

/** Tamaño máximo de una copia: las reales ocupan unos pocos kB. */
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024
export const TOO_BIG = 'El archivo es demasiado grande para ser una copia (máximo 5 MB).'

/** Lee una copia (v2 o legacy). Lanza `MontajeError` en español sin tocar el montaje actual. */
export function jsonToMontaje(text: string): Montaje {
  if (text.length > MAX_IMPORT_BYTES) throw new MontajeError(TOO_BIG)
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new MontajeError('El archivo no es un JSON válido.')
  }
  return migrate(raw)
}
