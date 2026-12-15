// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { createSeedMontaje } from '../../src/model/seed'
import { createStore } from '../../src/model/store'
import { searchCommands } from '../../src/ui/command-search'
import { buildCommands, commandsToMenus, matchesShortcut, type CommandDeps } from '../../src/ui/commands'
import type { Dialogs } from '../../src/ui/dialogs'
import { UiState } from '../../src/ui/ui-state'

function deps(extra: Partial<CommandDeps> = {}): CommandDeps {
  const dialogs: Dialogs = { openHelp() {}, openStage() {}, close: () => false }
  return {
    store: createStore(createSeedMontaje()),
    ui: new UiState(),
    vp: null,
    dialogs,
    view: document.createElement('div'),
    fixtures: null,
    install: () => null,
    pickFile: async () => null,
    ...extra,
  }
}

/** Ids del contrato: primera columna de la tabla, admitiendo celdas con varios ids (`a` / `b`) y rangos `x` … `y`. */
function contractIds(): string[] {
  const md = readFileSync('specs/002-rediseno-interfaz/contracts/commands.md', 'utf8')
  const ids: string[] = []
  for (const line of md.split('\n')) {
    if (!line.startsWith('| `')) continue
    const cell = line.split('|')[1]!
    const found = [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]!)
    if (cell.includes('…'))
      ids.push('herramienta.montar', 'herramienta.luz', 'herramienta.escenas', 'herramienta.presentar', 'herramienta.exportar')
    else ids.push(...found)
  }
  return ids
}

describe('registro de comandos', () => {
  const cmds = buildCommands(deps())

  it('contiene todos los comandos del contrato, sin ids repetidos', () => {
    const ids = cmds.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    const wanted = contractIds()
    expect(wanted.length).toBeGreaterThan(30)
    for (const id of wanted) expect(ids, id).toContain(id)
  })

  it('deshacer y rehacer siguen al historial', () => {
    const d = deps()
    const c = buildCommands(d)
    const undo = c.find((x) => x.id === 'historial.deshacer')!
    expect(undo.enabled?.()).toBe(false)
    c.find((x) => x.id === 'foco.apagarTodos')!.run()
    expect(undo.enabled?.()).toBe(true)
    undo.run()
    expect(c.find((x) => x.id === 'historial.rehacer')!.enabled?.()).toBe(true)
  })

  it('las herramientas solo están disponibles con la interfaz nueva', () => {
    expect(cmds.find((c) => c.id === 'herramienta.luz')!.enabled?.()).toBe(false)
    let opened = ''
    const c = buildCommands(deps({ setTool: (t) => (opened = t) }))
    c.find((x) => x.id === 'herramienta.luz')!.run()
    expect(opened).toBe('luz')
  })

  it('genera los menús actuales con Deshacer desactivado al empezar', () => {
    const menus = commandsToMenus(cmds)
    expect(menus.map((m) => m.title)).toEqual(['Archivo', 'Edición', 'Escena', 'Focos', 'Personajes', 'Ver', 'Ayuda'])
    const edit = menus.find((m) => m.title === 'Edición')!.items[0]
    expect(edit !== '-' && edit?.disabled).toBe(true)
  })
})

describe('buscador de acciones', () => {
  const cmds = buildCommands(deps())
  const labels = (q: string) => searchCommands(cmds, q).map((c) => c.id)

  it('sin consulta lista todo lo disponible', () => {
    expect(labels('').length).toBe(cmds.filter((c) => c.enabled?.() !== false).length)
  })
  it('ignora mayúsculas y tildes', () => {
    expect(labels('TAMANO')).toContain('ver.escenario')
    expect(labels('añadir foco')[0]).toBe('foco.anadir')
  })
  it('busca en palabras clave y prioriza el inicio de la etiqueta', () => {
    expect(labels('excel')).toEqual(['exportar.csv'])
    expect(labels('exportar')[0]).toMatch(/^exportar\./)
  })
  it('omite lo que no está disponible', () => {
    expect(labels('deshacer')).toEqual([])
  })
})

describe('atajos', () => {
  const ev = (key: string, mods: Partial<{ ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }> = {}) => ({
    key,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    altKey: false,
    ...mods,
  })
  it('Ctrl y Cmd valen igual', () => {
    expect(matchesShortcut(ev('z', { ctrlKey: true }), 'Ctrl+Z')).toBe(true)
    expect(matchesShortcut(ev('z', { metaKey: true }), 'Ctrl+Z')).toBe(true)
  })
  it('distingue Mayús', () => {
    expect(matchesShortcut(ev('Z', { ctrlKey: true, shiftKey: true }), 'Ctrl+Z')).toBe(false)
    expect(matchesShortcut(ev('Z', { ctrlKey: true, shiftKey: true }), 'Ctrl+Shift+Z')).toBe(true)
  })
  it('teclas simples y signos', () => {
    expect(matchesShortcut(ev('ArrowLeft'), 'ArrowLeft')).toBe(true)
    expect(matchesShortcut(ev('+', { shiftKey: true }), '+')).toBe(true)
    expect(matchesShortcut(ev('-'), '-')).toBe(true)
    expect(matchesShortcut(ev('1', { ctrlKey: true }), '1')).toBe(false)
  })
})
