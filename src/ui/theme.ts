import { loadPrefs, savePrefs, type ThemeMode } from './prefs'

export type { ThemeMode }

export function loadTheme(): ThemeMode {
  return loadPrefs().theme
}

/** Aplica el tema al documento y lo recuerda. Por defecto la app es oscura. */
export function applyTheme(mode: ThemeMode): void {
  document.documentElement.dataset.theme = mode
  savePrefs({ theme: mode })
}
