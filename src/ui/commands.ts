import { addActor, addScene, allOff, deleteActiveScene, removeActor, setActiveScene } from '../model/actions'
import type { Store } from '../model/store'
import type { Viewport } from '../render3d/scene'
import type { Dialogs } from './dialogs'
import type { MenuDef } from './menu'
import { deleteSelectedFixtures } from './selection-actions'
import { applyTheme, loadTheme, type ThemeMode } from './theme'
import { toast } from './toast'
import type { UiState } from './ui-state'

export interface CommandDeps {
  store: Store
  ui: UiState
  /** `null` si el navegador no puede mostrar 3D. */
  vp: Viewport | null
  dialogs: Dialogs
  view: HTMLElement
}

/** Definición de los menús: cada elemento ejecuta una acción sobre el modelo o la interfaz. */
export function buildMenus({ store, ui, vp, dialogs, view }: CommandDeps): MenuDef[] {
  let theme: ThemeMode = loadTheme()
  const setTheme = (m: ThemeMode) => () => {
    theme = m
    applyTheme(m)
  }
  const go = (delta: number) => () => store.dispatch(setActiveScene(store.getState().activeScene + delta))
  const setView = (name: 'sala' | 'cenital' | 'lateral') => () => vp?.rig.setView(name, vp.sx, vp.sy, vp.sz)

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

  return [
    {
      title: 'Escena',
      items: [
        { label: 'Nueva escena vacía', run: () => store.dispatch(addScene('blank')) },
        { label: 'Duplicar escena', run: () => store.dispatch(addScene('copy')) },
        { label: 'Eliminar escena', run: deleteScene },
        '-',
        { label: 'Escena anterior', kbd: '←', run: go(-1) },
        { label: 'Escena siguiente', kbd: '→', run: go(1) },
      ],
    },
    {
      title: 'Focos',
      items: [
        { label: 'Añadir desde el catálogo…', run: () => ui.setTab('c') },
        '-',
        { label: 'Seleccionar todos', run: () => ui.selectAll(store.getState().fixtures.map((f) => f.id)) },
        { label: 'Deseleccionar', kbd: 'Esc', run: () => ui.clear() },
        {
          label: 'Selección múltiple',
          checked: () => ui.multi,
          run: () => {
            ui.toggleMulti()
            toast(ui.multi ? 'Selección múltiple activada' : 'Selección múltiple desactivada')
          },
        },
        '-',
        { label: 'Apagar todos los focos', run: () => store.dispatch(allOff) },
        { label: 'Quitar focos seleccionados', run: () => deleteSelectedFixtures(store, ui) },
      ],
    },
    {
      title: 'Personajes',
      items: [
        {
          label: 'Añadir personaje',
          run: () => {
            store.dispatch(addActor)
            ui.setActor('a' + store.getState().counters.actor)
            ui.setTab('p')
          },
        },
        { label: 'Quitar personaje seleccionado', run: () => ui.actor && store.dispatch(removeActor(ui.actor)) },
      ],
    },
    {
      title: 'Ver',
      items: [
        { label: 'Tamaño del escenario…', run: () => dialogs.openStage() },
        '-',
        { label: 'Acercar', run: () => vp?.rig.zoom(0.8) },
        { label: 'Alejar', run: () => vp?.rig.zoom(1.25) },
        '-',
        { label: 'Vista desde sala', run: setView('sala') },
        { label: 'Vista cenital', run: setView('cenital') },
        { label: 'Vista lateral', run: setView('lateral') },
        '-',
        { label: 'Encender / apagar luz de sala', run: () => view.querySelector<HTMLButtonElement>('.hlt')?.click() },
        '-',
        { label: 'Tema oscuro', checked: () => theme === 'dark', run: setTheme('dark') },
        { label: 'Tema claro', checked: () => theme === 'light', run: setTheme('light') },
        { label: 'Tema del sistema', checked: () => theme === 'system', run: setTheme('system') },
      ],
    },
    { title: 'Ayuda', items: [{ label: 'Cómo se usa', run: () => dialogs.openHelp() }] },
  ]
}
