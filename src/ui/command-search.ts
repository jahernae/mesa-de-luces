import type { Command } from './commands'

/** Minúsculas y sin tildes, para buscar sin preocuparse de cómo se escribe. */
export const fold = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

/**
 * Filtra y ordena comandos para el buscador. Cada palabra de la consulta debe aparecer en la etiqueta,
 * el grupo o las palabras clave. Puntúa más si la etiqueta empieza por la consulta o alguna palabra por ella.
 */
export function searchCommands(cmds: Command[], query: string): Command[] {
  const q = fold(query.trim())
  const usable = cmds.filter((c) => c.enabled?.() !== false)
  if (!q) return usable
  const words = q.split(/\s+/)
  const scored: Array<[Command, number]> = []
  for (const c of usable) {
    const label = fold(c.label)
    const hay = `${label} ${fold(c.group)} ${(c.keywords ?? []).map(fold).join(' ')}`
    if (!words.every((w) => hay.includes(w))) continue
    let score = 0
    if (label.startsWith(q)) score += 100
    if (label.split(/\W+/).some((w) => w.startsWith(words[0]!))) score += 40
    if (label.includes(q)) score += 20
    scored.push([c, score])
  }
  return scored.sort((a, b) => b[1] - a[1]).map(([c]) => c)
}
