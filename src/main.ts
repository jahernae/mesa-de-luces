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
import { buildShell, mountTools, type Tools } from './ui/shell/shell'
import { mountTopbar } from './ui/shell/topbar'
import { mountTour, type Tour } from './ui/shell/tour'
import { mountBuildSheet, type BuildSheet } from './ui/shell/sheets/build'
import { mountLightSheet } from './ui/shell/sheets/light'
import { mountScenesSheet } from './ui/shell/sheets/scenes'
import { mountExportSheet, mountPresentSheet } from './ui/shell/sheets/simple'
import { loadPrefs, savePrefs, type ToolId } from './ui/prefs'
import type { Closer } from './ui/keyboard'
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
  /** Interfaz nueva (spec 002) mientras se construye: `?ui=2`. */
  const v2 = new URLSearchParams(location.search).get('ui') === '2'
  const prefs = loadPrefs()
  const loaded = loadMontaje()
  if (!loaded.ok && loaded.reason === 'invalid') keepBrokenCopy()
  const store = createStore(loaded.ok ? loaded.montaje : createSeedMontaje())
  const ui = new UiState()
  applyTheme(loadTheme())
  const dialogs = mountDialogs(store)
  let commands: ReturnType<typeof buildCommands> = []
  const closers: Closer[] = []

  let view: HTMLElement
  let catalogHost: HTMLElement | null = null
  let quickHost: HTMLElement | null = null
  let menuHost: HTMLElement | null = null
  let tools: Tools | null = null
  let build: BuildSheet | null = null
  let renderExport = (): void => {}
  let tour: Tour | null = null

  if (v2) {
    const shell = buildShell(app)
    view = shell.view
    tools = mountTools(shell, prefs.tool === 'presentar' ? 'escenas' : prefs.tool, (t) => {
      if (t !== 'presentar') savePrefs({ tool: t })
    })
    const t = tools
    build = mountBuildSheet(shell.sheets.montar, store, ui, () => t.set('luz'))
    catalogHost = build.catalog
    const b = build
    const openCatalog = (): void => {
      t.set('montar')
      b.showCatalog()
    }
    mountLightSheet(shell.sheets.luz, store, ui, openCatalog)
    const renderScenes = mountScenesSheet(shell.sheets.escenas, store, () => t.get() === 'escenas')
    t.onChange((tool) => tool === 'escenas' && renderScenes())
    // Presentar: al salir se vuelve a la herramienta anterior y se deja la pantalla completa.
    let beforePresent: ToolId | null = 'escenas'
    const exitPresent = (): boolean => {
      if (t.get() !== 'presentar') return false
      if (document.fullscreenElement) void document.exitFullscreen()
      t.set(beforePresent)
      return true
    }
    let prevTool = t.get()
    t.onChange((tool) => {
      if (tool === 'presentar') {
        beforePresent = prevTool === 'presentar' ? 'escenas' : prevTool
        ui.clear()
      }
      prevTool = tool
    })
    mountPresentSheet(shell.sheets.presentar, store, () => void exitPresent())
    renderExport = mountExportSheet(shell.sheets.exportar, () => commands)
    t.onChange((tool) => tool === 'exportar' && renderExport())
    const pops = mountTopbar(shell.bar, {
      store,
      commands: () => commands,
      title: prefs.title,
      onTitle: (title) => savePrefs({ title }),
      openPalette: () => palette.open(),
    })
    tour = mountTour(shell.root, () => savePrefs({ tourSeen: true }))
    closers.push(...pops.map((p) => p.close), () => b.back(), tour.close, exitPresent)
    if (!prefs.tourSeen) tour.open()
    // Elegir un foco en el escenario abre la hoja Luz (en Montar se queda para moverlo).
    let lastPrimary: string | null = null
    ui.subscribe(() => {
      if (ui.primary && ui.primary !== lastPrimary && t.get() !== 'montar') t.set('luz')
      lastPrimary = ui.primary
    })
  } else {
    const layout = buildLayout(app)
    view = layout.view
    quickHost = layout.quick
    menuHost = layout.menu
    mountSceneBar(layout.bar, store)
    const sections = mountPanel(layout.panel, ui, [
      { id: 'f', label: 'Focos' },
      { id: 'c', label: 'Catálogo' },
      { id: 'p', label: 'Personajes' },
    ])
    catalogHost = sections.c!
    mountFixturesPanel(sections.f!, store, ui)
    mountActorsPanel(sections.p!, store, ui)
  }

  let vp: Viewport | null = null
  let installFn: (() => void) | null = null
  let fixtureLayer: FixtureLayer | null = null
  if (hasWebGL()) {
    const viewport = new Viewport(view)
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
    if (catalogHost) mountCatalogPanel(catalogHost, store, ui, viewport, { gallery: v2 })
    mountViewControls(view, viewport, fixtures)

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
    view.innerHTML = '<p class="label" style="padding:16px">Este navegador no puede mostrar la vista 3D (WebGL no disponible).</p>'
  }

  autosave(store, () => toast('No se pudo guardar: el navegador no deja escribir datos locales'))
  if (!loaded.ok && loaded.reason === 'invalid') {
    toast('No se pudieron leer los datos guardados (' + loaded.message + ') Se conserva una copia aparte.')
  } else if (loaded.ok && loaded.source === 'legacy') {
    toast('Se han recuperado tus datos de la versión anterior')
  }

  mountPwa((fn) => (installFn = fn))
  const b = build
  commands = buildCommands({
    store,
    ui,
    vp,
    dialogs,
    view,
    fixtures: fixtureLayer,
    pickFile,
    install: () => installFn,
    openPalette: () => palette.open(),
    openTour: tour ? () => tour?.open() : undefined,
    setTool: tools ? (t) => tools?.set(t) : undefined,
    openCatalog: tools && b ? () => (tools?.set('montar'), b.showCatalog()) : undefined,
  })
  const palette = mountPalette(() => commands)
  renderExport()
  // Si deshacer quita un foco seleccionado, se limpia la selección.
  store.subscribe((m) => ui.prune(new Set(m.fixtures.map((f) => f.id))))
  closers.unshift(palette.close, dialogs.close)
  if (quickHost) mountQuickActions(quickHost, store, () => palette.open())
  if (menuHost) closers.push(mountMenu(menuHost, () => commandsToMenus(commands)).close)
  mountKeyboard(ui, closers, () => commands, tools ? () => void tools?.close() : undefined)
}
