export type ThemeMode = 'dark' | 'light' | 'system'

const KEY = 'mesa-luces-tema'
const MODES: readonly ThemeMode[] = ['dark', 'light', 'system']

export function loadTheme(): ThemeMode {
  try {
    const v = localStorage.getItem(KEY)
    return MODES.includes(v as ThemeMode) ? (v as ThemeMode) : 'dark'
  } catch {
    return 'dark'
  }
}

/** Aplica el tema al documento y lo recuerda. Por defecto la app es oscura. */
export function applyTheme(mode: ThemeMode): void {
  document.documentElement.dataset.theme = mode
  try {
    localStorage.setItem(KEY, mode)
  } catch {
    /* sin almacenamiento: el tema solo dura esta sesión */
  }
}
