/** Preferencias de interfaz, guardadas aparte del montaje. Ver specs/002-rediseno-interfaz/data-model.md */

export type ToolId = 'montar' | 'luz' | 'escenas' | 'presentar' | 'exportar'
export type ThemeMode = 'dark' | 'light' | 'system'

export interface UiPrefs {
  version: 1
  /** Herramienta con la hoja abierta; `null` = hoja cerrada. */
  tool: ToolId | null
  tourSeen: boolean
  theme: ThemeMode
  /** Nombre del montaje que se ve en la barra (no forma parte del montaje guardado). */
  title: string
}

export const PREFS_KEY = 'mesa-luces-ui'
const OLD_THEME_KEY = 'mesa-luces-tema'
const TOOLS: readonly ToolId[] = ['montar', 'luz', 'escenas', 'presentar', 'exportar']
const THEMES: readonly ThemeMode[] = ['dark', 'light', 'system']

export const DEFAULT_PREFS: UiPrefs = { version: 1, tool: 'luz', tourSeen: false, theme: 'dark', title: 'Mi montaje' }

function storage(): Storage | null {
  try {
    return localStorage
  } catch {
    return null
  }
}

/** Lee las preferencias; los valores ausentes o no válidos toman el valor por defecto. */
export function loadPrefs(s: Storage | null = storage()): UiPrefs {
  const out: UiPrefs = { ...DEFAULT_PREFS }
  if (!s) return out
  let raw: Record<string, unknown> | null = null
  try {
    const parsed: unknown = JSON.parse(s.getItem(PREFS_KEY) ?? 'null')
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) raw = parsed as Record<string, unknown>
  } catch {
    /* datos dañados: por defecto */
  }
  if (raw) {
    if (raw.tool === null || TOOLS.includes(raw.tool as ToolId)) out.tool = raw.tool as ToolId | null
    if (typeof raw.tourSeen === 'boolean') out.tourSeen = raw.tourSeen
    if (THEMES.includes(raw.theme as ThemeMode)) out.theme = raw.theme as ThemeMode
    if (typeof raw.title === 'string' && raw.title.trim()) out.title = raw.title.slice(0, 80)
  } else {
    const old = s.getItem(OLD_THEME_KEY)
    if (THEMES.includes(old as ThemeMode)) out.theme = old as ThemeMode
  }
  return out
}

/** Guarda un cambio parcial y devuelve las preferencias resultantes. */
export function savePrefs(patch: Partial<Omit<UiPrefs, 'version'>>, s: Storage | null = storage()): UiPrefs {
  const next = { ...loadPrefs(s), ...patch, version: 1 as const }
  try {
    s?.setItem(PREFS_KEY, JSON.stringify(next))
  } catch {
    /* sin espacio: solo dura esta sesión */
  }
  return next
}
