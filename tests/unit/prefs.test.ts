// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_PREFS, loadPrefs, PREFS_KEY, savePrefs } from '../../src/ui/prefs'

describe('preferencias de interfaz', () => {
  beforeEach(() => localStorage.clear())

  it('por defecto si no hay nada', () => {
    expect(loadPrefs()).toEqual(DEFAULT_PREFS)
  })
  it('guarda y lee cambios parciales', () => {
    savePrefs({ tool: 'escenas' })
    savePrefs({ tourSeen: true })
    expect(loadPrefs()).toEqual({ ...DEFAULT_PREFS, tool: 'escenas', tourSeen: true })
  })
  it('acepta la hoja cerrada', () => {
    savePrefs({ tool: null })
    expect(loadPrefs().tool).toBeNull()
  })
  it('ignora valores no válidos y datos dañados', () => {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ tool: 'x', tourSeen: 'si', theme: 'rosa' }))
    expect(loadPrefs()).toEqual(DEFAULT_PREFS)
    localStorage.setItem(PREFS_KEY, '{roto')
    expect(loadPrefs()).toEqual(DEFAULT_PREFS)
  })
  it('toma el tema de la clave antigua', () => {
    localStorage.setItem('mesa-luces-tema', 'light')
    expect(loadPrefs().theme).toBe('light')
  })
})
