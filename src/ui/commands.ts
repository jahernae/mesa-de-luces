import { montajeToCsv } from '../export/csv'
import { downloadFile, slug } from '../export/download'
import { jsonToMontaje, montajeToJson } from '../export/json'
import { montajeToPdf } from '../export/pdf'
import { cueSheetCsv, cueSheetPdf } from '../export/cuesheet'
import { montajeToUsitt } from '../export/usitt'
import { montajeToMvr } from '../export/mvr'
import { addActor, addScene, allOff, deleteActiveScene, removeActor, replaceMontaje, setActiveScene } from '../model/actions'
import type { Store } from '../model/store'
import { MontajeError } from '../model/validate'
import type { FixtureLayer } from '../render3d/fixtures'
import type { Viewport } from '../render3d/scene'
import { captureScenes } from '../render3d/snapshot'
import type { Dialogs } from './dialogs'
import type { ThemeMode, ToolId } from './prefs'
import { deleteSelectedFixtures } from './selection-actions'
import { applyTheme, loadTheme } from './theme'
import { toast } from './toast'
import type { UiState } from './ui-state'

/** Una acción de la aplicación. Ver specs/002-rediseno-interfaz/contracts/commands.md */
export interface Command {
  id: string
  label: string
  group: string
  keywords?: string[]
  /** Atajos, p. ej. `Ctrl+Z`, `ArrowLeft`. El primero es el que se muestra. */
  shortcut?: string[]
  /** Aparece en el menú "más" de la interfaz nueva. */
  menu?: boolean
  checked?: () => boolean
  enabled?: () => boolean
  run: () => void
}

export interface CommandDeps {
  store: Store
  ui: UiState
  /** `null` si el navegador no puede mostrar 3D. */
  vp: Viewport | null
  dialogs: Dialogs
  view: HTMLElement
  fixtures: FixtureLayer | null
  /** Función de instalación de la PWA, si el navegador la ofrece. */
  install: () => (() => void) | null
  /** Abre el selector de archivos y devuelve el texto elegido (o `null` si se cancela). */
  pickFile: () => Promise<string | null>
  /** Interfaz nueva: abrir una herramienta del carril. */
  setTool?: (tool: ToolId) => void
  /** Abrir el buscador de acciones. */
  openPalette?: () => void
  /** Abrir la guía de primer uso. */
  openTour?: () => void
  /** Abrir la galería o el catálogo para añadir un foco. */
  openCatalog?: () => void
}

/** Todas las acciones de la aplicación en un único registro. */
export function buildCommands(d: CommandDeps): Command[] {
  const { store, ui, vp, dialogs, view, fixtures, pickFile, install } = d
  let theme: ThemeMode = loadTheme()
  const setTheme = (m: ThemeMode) => () => {
    theme = m
    applyTheme(m)
  }
  const go = (delta: number) => () => store.dispatch(setActiveScene(store.getState().activeScene + delta))
  const setView = (name: 'sala' | 'cenital' | 'lateral') => () => vp?.rig.setView(name, vp.sx, vp.sy, vp.sz)
  const has3d = (): boolean => vp !== null

  let deleteArmed = false
  const deleteScene = (): void => {
    if (store.getState().scenes.length < 2) return
    if (!deleteArmed) {
      deleteArmed = true
      toast('Elige Eliminar escena otra vez para confirmar')
      setTimeout(() => (deleteArmed = false), 2500)
      return
    }
    deleteArmed = false
    store.dispatch(deleteActiveScene)
  }

  const file = (): string => slug(store.getState().scenes[0]?.name ?? 'montaje')
  const exportPdf = async (): Promise<void> => {
    if (!vp || !fixtures) return toast('El PDF necesita la vista 3D, que este navegador no puede mostrar')
    toast('Generando PDF…')
    await new Promise((r) => setTimeout(r, 40))
    try {
      const { images, ratio } = await captureScenes(vp, store, fixtures)
      downloadFile('escenas-luces.pdf', montajeToPdf(store.getState(), images, ratio), 'application/pdf')
      toast('PDF generado')
    } catch {
      toast('No se pudo generar el PDF')
    }
  }
  const restore = async (): Promise<void> => {
    try {
      const text = await pickFile()
      if (text === null) return
      const m = jsonToMontaje(text)
      store.dispatch(replaceMontaje(m))
      ui.clear()
      vp?.rig.setView('sala', vp.sx, vp.sy, vp.sz)
      toast('Copia restaurada · puedes deshacerlo con Ctrl+Z')
    } catch (e) {
      toast(e instanceof MontajeError ? e.message : 'El archivo no es una copia válida.')
    }
  }
  const tool = (t: ToolId, label: string, key: string): Command => ({
    id: `herramienta.${t}`,
    label: `Ir a ${label}`,
    group: 'Ir a',
    shortcut: [key],
    enabled: () => d.setTool !== undefined,
    run: () => d.setTool?.(t),
  })

  return [
    {
      id: 'historial.deshacer',
      label: 'Deshacer',
      group: 'Edición',
      shortcut: ['Ctrl+Z'],
      enabled: () => store.canUndo(),
      run: () => void store.undo(),
    },
    {
      id: 'historial.rehacer',
      label: 'Rehacer',
      group: 'Edición',
      shortcut: ['Ctrl+Shift+Z', 'Ctrl+Y'],
      enabled: () => store.canRedo(),
      run: () => void store.redo(),
    },
    {
      id: 'buscar',
      label: 'Buscar acción',
      group: 'Ayuda',
      keywords: ['comandos', 'paleta'],
      shortcut: ['Ctrl+K'],
      enabled: () => d.openPalette !== undefined,
      run: () => d.openPalette?.(),
    },

    {
      id: 'exportar.mesa',
      label: 'Archivo de cues para la mesa (USITT ASCII)',
      group: 'Exportar',
      keywords: ['mesa', 'cues', 'usitt', 'ascii', 'eos', 'consola', 'canales'],
      run: () => {
        try {
          downloadFile('cues-mesa.asc', montajeToUsitt(store.getState()), 'text/plain;charset=us-ascii')
          toast('Archivo de cues descargado: impórtalo en la mesa del teatro')
        } catch (e) {
          toast(e instanceof Error ? e.message : 'No se pudo generar el archivo')
        }
      },
    },
    {
      id: 'exportar.mvr',
      label: 'Planta de focos para el visualizador (MVR)',
      group: 'Exportar',
      keywords: ['mvr', 'planta', 'posiciones', 'visualizador', 'augment3d', '3d', 'patch'],
      run: () => {
        try {
          const m = store.getState()
          const data = montajeToMvr(m)
          downloadFile('planta-de-focos.mvr', data.buffer as ArrayBuffer, 'application/zip')
          const sc = m.scenes[m.activeScene]?.name ?? ''
          toast(`Planta de focos descargada, enfocada como en «${sc}»`)
        } catch (e) {
          toast(e instanceof Error ? e.message : 'No se pudo generar el archivo')
        }
      },
    },
    {
      id: 'exportar.hoja-pdf',
      label: 'Hoja de cues para imprimir (PDF)',
      group: 'Exportar',
      keywords: ['mesa', 'cues', 'patch', 'enfoque', 'canales', 'técnico', 'imprimir'],
      run: () => {
        downloadFile('hoja-de-cues.pdf', cueSheetPdf(store.getState()), 'application/pdf')
        toast('Hoja de cues descargada')
      },
    },
    {
      id: 'exportar.hoja-csv',
      label: 'Hoja de cues para hoja de cálculo (CSV)',
      group: 'Exportar',
      keywords: ['mesa', 'cues', 'canales', 'excel', 'tabla'],
      run: () => downloadFile('hoja-de-cues.csv', cueSheetCsv(store.getState()), 'text/csv;charset=utf-8'),
    },
    {
      id: 'exportar.pdf',
      label: 'PDF con imagen de cada escena',
      group: 'Exportar',
      keywords: ['imprimir', 'documento'],
      enabled: has3d,
      run: () => void exportPdf(),
    },
    {
      id: 'exportar.csv',
      label: 'Todos los datos en CSV',
      group: 'Exportar',
      keywords: ['excel', 'tabla'],
      run: () => downloadFile('escenas-luces.csv', montajeToCsv(store.getState()), 'text/csv;charset=utf-8'),
    },
    {
      id: 'exportar.json',
      label: 'Copia de seguridad (JSON)',
      group: 'Exportar',
      keywords: ['guardar', 'descargar', 'backup'],
      run: () => downloadFile(`${file()}-montaje.json`, montajeToJson(store.getState()), 'application/json'),
    },
    {
      id: 'copia.restaurar',
      label: 'Restaurar copia…',
      group: 'Exportar',
      keywords: ['abrir', 'importar', 'cargar'],
      menu: true,
      run: () => void restore(),
    },

    {
      id: 'escena.nueva',
      label: 'Nueva escena vacía',
      group: 'Escena',
      keywords: ['añadir', 'crear'],
      run: () => store.dispatch(addScene('blank')),
    },
    { id: 'escena.duplicar', label: 'Duplicar escena', group: 'Escena', keywords: ['copiar'], run: () => store.dispatch(addScene('copy')) },
    {
      id: 'escena.eliminar',
      label: 'Eliminar escena',
      group: 'Escena',
      keywords: ['borrar', 'quitar'],
      enabled: () => store.getState().scenes.length > 1,
      run: deleteScene,
    },
    { id: 'escena.anterior', label: 'Escena anterior', group: 'Escena', shortcut: ['ArrowLeft'], run: go(-1) },
    { id: 'escena.siguiente', label: 'Escena siguiente', group: 'Escena', shortcut: ['ArrowRight'], run: go(1) },

    {
      id: 'foco.anadir',
      label: 'Añadir foco…',
      group: 'Focos',
      keywords: ['catálogo', 'nuevo', 'colocar'],
      run: () => d.openCatalog?.(),
    },
    {
      id: 'foco.seleccionarTodos',
      label: 'Seleccionar todos los focos',
      group: 'Focos',
      run: () => ui.selectAll(store.getState().fixtures.map((f) => f.id)),
    },
    { id: 'foco.deseleccionar', label: 'Deseleccionar', group: 'Focos', enabled: () => ui.selected.size > 0, run: () => ui.clear() },
    {
      id: 'foco.multiple',
      label: 'Selección múltiple',
      group: 'Focos',
      checked: () => ui.multi,
      run: () => {
        ui.toggleMulti()
        toast(ui.multi ? 'Selección múltiple activada' : 'Selección múltiple desactivada')
      },
    },
    {
      id: 'foco.apagarTodos',
      label: 'Apagar todos los focos',
      group: 'Focos',
      keywords: ['oscuro', 'blackout'],
      run: () => store.dispatch(allOff),
    },
    {
      id: 'foco.quitar',
      label: 'Quitar focos seleccionados',
      group: 'Focos',
      keywords: ['borrar', 'eliminar'],
      shortcut: ['Delete'],
      enabled: () => ui.selected.size > 0,
      run: () => deleteSelectedFixtures(store, ui),
    },

    {
      id: 'personaje.anadir',
      label: 'Añadir personaje',
      group: 'Personajes',
      keywords: ['actor', 'actriz'],
      run: () => {
        store.dispatch(addActor)
        ui.setActor('a' + store.getState().counters.actor)
        d.setTool?.('montar')
      },
    },
    {
      id: 'personaje.quitar',
      label: 'Quitar personaje seleccionado',
      group: 'Personajes',
      enabled: () => ui.actor !== null,
      run: () => ui.actor && store.dispatch(removeActor(ui.actor)),
    },

    {
      id: 'ver.escenario',
      label: 'Tamaño del escenario…',
      group: 'Ver',
      keywords: ['medidas', 'ancho', 'fondo', 'alto'],
      menu: true,
      run: () => dialogs.openStage(),
    },
    {
      id: 'ver.acercar',
      label: 'Acercar',
      group: 'Ver',
      keywords: ['zoom'],
      shortcut: ['+'],
      enabled: has3d,
      run: () => vp?.rig.zoom(0.8),
    },
    { id: 'ver.alejar', label: 'Alejar', group: 'Ver', keywords: ['zoom'], shortcut: ['-'], enabled: has3d, run: () => vp?.rig.zoom(1.25) },
    {
      id: 'ver.sala',
      label: 'Vista desde sala',
      group: 'Ver',
      keywords: ['cámara', 'frente'],
      enabled: has3d,
      run: setView('sala'),
    },
    {
      id: 'ver.cenital',
      label: 'Vista cenital',
      group: 'Ver',
      keywords: ['cámara', 'arriba', 'planta'],
      enabled: has3d,
      run: setView('cenital'),
    },
    { id: 'ver.lateral', label: 'Vista lateral', group: 'Ver', keywords: ['cámara', 'lado'], enabled: has3d, run: setView('lateral') },
    {
      id: 'ver.luzSala',
      label: 'Encender / apagar luz de sala',
      group: 'Ver',
      enabled: has3d,
      run: () => view.querySelector<HTMLButtonElement>('.hlt')?.click(),
    },
    {
      id: 'tema.oscuro',
      label: 'Tema oscuro',
      group: 'Ver',
      keywords: ['noche'],
      menu: true,
      checked: () => theme === 'dark',
      run: setTheme('dark'),
    },
    {
      id: 'tema.claro',
      label: 'Tema claro',
      group: 'Ver',
      keywords: ['día'],
      menu: true,
      checked: () => theme === 'light',
      run: setTheme('light'),
    },
    {
      id: 'tema.sistema',
      label: 'Tema del sistema',
      group: 'Ver',
      keywords: ['automático'],
      menu: true,
      checked: () => theme === 'system',
      run: setTheme('system'),
    },

    tool('montar', 'Montar', '1'),
    tool('luz', 'Luz', '2'),
    tool('escenas', 'Escenas', '3'),
    tool('presentar', 'Presentar', '4'),
    tool('exportar', 'Exportar', '5'),

    {
      id: 'ayuda.uso',
      label: 'Cómo se usa',
      group: 'Ayuda',
      keywords: ['ayuda', 'instrucciones'],
      menu: true,
      run: () => dialogs.openHelp(),
    },
    {
      id: 'ayuda.guia',
      label: 'Ver la guía de primer uso',
      group: 'Ayuda',
      keywords: ['tutorial', 'introducción'],
      menu: true,
      enabled: () => d.openTour !== undefined,
      run: () => d.openTour?.(),
    },
    {
      id: 'app.unArchivo',
      label: 'Descargar versión de un solo archivo',
      group: 'Ayuda',
      keywords: ['offline', 'html'],
      menu: true,
      run: () => window.open('./mesa-de-luces.html', '_blank'),
    },
    {
      id: 'app.instalar',
      label: 'Instalar como aplicación',
      group: 'Ayuda',
      keywords: ['pwa', 'escritorio'],
      menu: true,
      run: () => {
        const run = install()
        if (run) run()
        else toast('Tu navegador no ofrece instalar ahora; usa su menú «Instalar» si existe')
      },
    },
  ]
}

const KEY_NAMES: Record<string, string> = { ArrowLeft: '←', ArrowRight: '→', Delete: 'Supr', Shift: 'Mayús' }
const isMac = (): boolean => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

/** Texto de un atajo para mostrar: `Ctrl+Shift+Z` → `Ctrl+Mayús+Z` (o `⌘⇧Z` en Mac). */
export function shortcutLabel(s: string): string {
  const parts = s === '+' ? ['+'] : s.endsWith('++') ? [...s.slice(0, -2).split('+'), '+'] : s.split('+')
  if (isMac()) return parts.map((p) => (p === 'Ctrl' ? '⌘' : p === 'Shift' ? '⇧' : (KEY_NAMES[p] ?? p))).join('')
  return parts.map((p) => KEY_NAMES[p] ?? p).join('+')
}

/** ¿El evento de teclado corresponde al atajo? `Ctrl` acepta también Cmd. */
export function matchesShortcut(e: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>, s: string): boolean {
  const parts = s === '+' ? ['+'] : s.split('+')
  const key = parts[parts.length - 1]!
  const ctrl = parts.includes('Ctrl')
  const shift = parts.includes('Shift')
  if (ctrl !== (e.ctrlKey || e.metaKey) || e.altKey) return false
  if (key.length === 1 && !/[a-z0-9]/i.test(key)) return e.key === key // signos: no exigir Mayús
  if (shift !== e.shiftKey) return false
  return e.key.toLowerCase() === key.toLowerCase()
}

/**
 * Comandos del buscador para elegir cada foco y cada personaje de la escena por su nombre.
 * Se generan al abrir el buscador, porque cambian con el montaje.
 */
export function pickCommands(store: Store, ui: UiState, after: () => void): Command[] {
  const m = store.getState()
  const scene = m.scenes[m.activeScene]
  return [
    ...m.fixtures.map((f): Command => ({
      id: `elegir.foco.${f.id}`,
      label: `Elegir foco: ${f.name} · canal ${f.channel}`,
      group: 'Elegir',
      keywords: ['seleccionar', 'foco'],
      run: () => {
        ui.select(f.id, false)
        after()
      },
    })),
    ...(scene?.actors ?? []).map((a): Command => ({
      id: `elegir.personaje.${a.id}`,
      label: `Elegir personaje: ${a.name}`,
      group: 'Elegir',
      keywords: ['seleccionar', 'personaje', 'actor'],
      run: () => {
        ui.pickActor(a.id)
        after()
      },
    })),
  ]
}
