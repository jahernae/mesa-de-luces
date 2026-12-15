import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/components.css'
import './styles/shell.css'
import { createSeedMontaje } from './model/seed'
import { createStore } from './model/store'
import { autosave, keepBrokenCopy, loadMontaje } from './storage/persistence'
import { ActorLayer } from './render3d/actors'
import { FixtureLayer } from './render3d/fixtures'
import { Interaction } from './render3d/interaction'
import { hasWebGL, Viewport } from './render3d/scene'
import { buildCommands, commandsToMenus } from './ui/commands'
import { mountDialogs } from './ui/dialogs'
import { mountKeyboard } from './ui/keyboard'
import { buildLayout } from './ui/layout'
import { mountMenu } from './ui/menu'
import { mountPwa } from './ui/pwa'
import { mountPalette } from './ui/shell/palette'
import { mountQuickActions } from './ui/shell/quick'
import { mountPanel } from './ui/panel'
import { mountActorsPanel } from './ui/panel-actors'
import { mountCatalogPanel } from './ui/panel-catalog'
import { mountFixturesPanel } from './ui/panel-fixtures'
import { dropFixture } from './ui/place'
import { mountSceneBar } from './ui/scene-bar'
import { applyTheme, loadTheme } from './ui/theme'
import { toast } from './ui/toast'
import { UiState } from './ui/ui-state'
import { mountViewControls } from './ui/view-controls'

/** Selector de archivo de texto; resuelve `null` si se cancela. */
function pickFile(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,application/json'
    input.addEventListener('change', () => resolve(input.files?.[0] ? input.files[0].text() : null))
    input.addEventListener('cancel', () => resolve(null))
    input.click()
  })
}

const app = document.querySelector<HTMLDivElement>('#app')
if (app) {
  const layout = buildLayout(app)
  const loaded = loadMontaje()
  if (!loaded.ok && loaded.reason === 'invalid') keepBrokenCopy()
  const store = createStore(loaded.ok ? loaded.montaje : createSeedMontaje())
  const ui = new UiState()
  applyTheme(loadTheme())

  mountSceneBar(layout.bar, store)
  const sections = mountPanel(layout.panel, ui, [
    { id: 'f', label: 'Focos' },
    { id: 'c', label: 'Catálogo' },
    { id: 'p', label: 'Personajes' },
  ])
  mountFixturesPanel(sections.f!, store, ui)
  mountActorsPanel(sections.p!, store, ui)
  const dialogs = mountDialogs(store)

  let vp: Viewport | null = null
  let installFn: (() => void) | null = null
  let fixtureLayer: FixtureLayer | null = null
  if (hasWebGL()) {
    const viewport = new Viewport(layout.view)
    vp = viewport
    viewport.setStage(store.getState().stage)
    const fixtures = new FixtureLayer(viewport, store, () => ({ ids: ui.selected, primary: ui.primary }))
    fixtureLayer = fixtures
    const actors = new ActorLayer(viewport, store, () => ui.actor)
    ui.subscribe(() => actors.refresh())
    const interaction = new Interaction({
      vp: viewport,
      store,
      ui,
      fixtures,
      actors,
      onDrop: (type, spot) => dropFixture(store, ui, viewport, type, spot),
    })
    interaction.syncZones()
    mountCatalogPanel(sections.c!, store, ui, viewport)
    mountViewControls(layout.view, viewport, fixtures)

    // Al cambiar las medidas del escenario se reconstruye y se recoloca la cámara.
    const stageKey = (s: { width: number; depth: number; height: number }): string => `${s.width}|${s.depth}|${s.height}`
    let lastStage = stageKey(store.getState().stage)
    store.subscribe((m) => {
      if (stageKey(m.stage) === lastStage) return
      lastStage = stageKey(m.stage)
      viewport.setStage(m.stage)
      viewport.rig.setView('sala', viewport.sx, viewport.sy, viewport.sz)
    })
    viewport.start()
  } else {
    layout.view.innerHTML = '<p class="label" style="padding:16px">Este navegador no puede mostrar la vista 3D (WebGL no disponible).</p>'
  }

  autosave(store, () => toast('No se pudo guardar: el navegador no deja escribir datos locales'))
  if (!loaded.ok && loaded.reason === 'invalid') {
    toast('No se pudieron leer los datos guardados (' + loaded.message + ') Se conserva una copia aparte.')
  } else if (loaded.ok && loaded.source === 'legacy') {
    toast('Se han recuperado tus datos de la versión anterior')
  }

  mountPwa((fn) => (installFn = fn))
  const commands = buildCommands({
    store,
    ui,
    vp,
    dialogs,
    view: layout.view,
    fixtures: fixtureLayer,
    pickFile,
    install: () => installFn,
    openPalette: () => palette.open(),
  })
  const palette = mountPalette(() => commands)
  mountQuickActions(layout.quick, store, () => palette.open())
  // Si deshacer quita un foco seleccionado, se limpia la selección.
  store.subscribe((m) => ui.prune(new Set(m.fixtures.map((f) => f.id))))
  const menu = mountMenu(layout.menu, () => commandsToMenus(commands))
  mountKeyboard(ui, [palette.close, dialogs.close, menu.close], () => commands)
}
