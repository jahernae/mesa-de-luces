import { GELS } from './fixture-types'

const r1 = (v: number): number => Math.round(v * 10) / 10

/** A dónde apunta, en palabras y visto desde el público: «1,2 m a la izquierda · 1 m hacia el público». */
export function aimText(s: { target: { x: number; z: number } }): string {
  const n = (v: number): string => Math.abs(r1(v)).toLocaleString('es-ES')
  const { x: tx, z: tz } = s.target
  const x = r1(tx) === 0 ? 'al centro' : `${n(tx)} m a la ${tx < 0 ? 'izquierda' : 'derecha'}`
  const z = r1(tz) === 0 ? 'en medio' : `${n(tz)} m hacia ${tz < 0 ? 'el fondo' : 'el público'}`
  return `${x} · ${z}`
}

/** Nombres de los colores rápidos (mismo orden que `GELS`). */
const GEL_NAMES = ['Blanco', 'Ámbar claro', 'Ámbar', 'Naranja', 'Rojo', 'Rosa', 'Lavanda', 'Azul', 'Azul noche', 'Cian', 'Verde'] as const

/** Nombre del color si es uno de los rápidos; si no, cadena vacía. */
export function colorName(hex: string): string {
  const i = (GELS as readonly string[]).indexOf(hex.toLowerCase())
  return i >= 0 ? (GEL_NAMES[i] ?? '') : ''
}

/** Color para la documentación: «Ámbar (#ffb066)» o solo «#123456». */
export const colorLabel = (hex: string): string => (colorName(hex) ? `${colorName(hex)} (${hex})` : hex)
