import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/parts.css'
import './styles/shell.css'
import { createSeedMontaje } from './model/seed'
import { createStore } from './model/store'
import { autosave, keepBrokenCopy, loadMontaje } from './storage/persistence'
import { ActorLayer } from './render3d/actors'
import { FixtureLayer } from './render3d/fixtures'
import { Interaction } from './render3d/interaction'
import { hasWebGL, Viewport } from './render3d/scene'
import { MAX_IMPORT_BYTES, TOO_BIG } from './export/json'
import { MontajeError } from './model/validate'
import { nudge } from './ui/nudge'
import { buildCommands, pickCommands } from './ui/commands'
import { mountDialogs } from './ui/dialogs'
import { mountKeyboard } from './ui/keyboard'
import { mountPwa } from './ui/pwa'
import { mountPalette } from './ui/shell/palette'
import { buildShell, mountTools } from './ui/shell/shell'
import { mountTopbar } from './ui/shell/topbar'
import { mountTour } from './ui/shell/tour'
import { mountBuildSheet } from './ui/shell/sheets/build'
import { mountLightSheet } from './ui/shell/sheets/light'
import { mountScenesSheet } from './ui/shell/sheets/scenes'
import { mountExportSheet, mountPresentSheet } from './ui/shell/sheets/simple'
import { loadPrefs, savePrefs, type ToolId } from './ui/prefs'
import type { Closer } from './ui/keyboard'
import { mountCatalogPanel } from './ui/panel-catalog'
import { dropFixture } from './ui/place'
import { applyTheme, loadTheme } from './ui/theme'
import { toast } from './ui/toast'
import { UiState } from './ui/ui-state'
import { mountViewControls } from './ui/view-controls'

/** Selector de archivo de texto; resuelve `null` si se cancela. */
function pickFile(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,application/json'
    input.addEventListener('change', () => {
      const file = input.files?.[0]
      if (!file) return resolve(null)
      // Un archivo enorme no se llega a leer: no puede ser una copia de la aplicación.
      if (file.size > MAX_IMPORT_BYTES) return reject(new MontajeError(TOO_BIG))
      resolve(file.text())
    })
    input.addEventListener('cancel', () => resolve(null))
    input.click()
  })
}

const app = document.querySelector<HTMLDivElement>('#app')
if (app) {
  const prefs = loadPrefs()
  const loaded = loadMontaje()
  if (!loaded.ok && loaded.reason === 'invalid') keepBrokenCopy()
  const store = createStore(loaded.ok ? loaded.montaje : createSeedMontaje())
  const ui = new UiState()
  applyTheme(loadTheme())
  const dialogs = mountDialogs(store)
  let commands: ReturnType<typeof buildCommands> = []
  const closers: Closer[] = []

  const shell = buildShell(app)
  const view = shell.view
  const t = mountTools(shell, prefs.tool === 'presentar' ? 'escenas' : prefs.tool, (t) => {
    if (t !== 'presentar') savePrefs({ tool: t })
  })
  const b = mountBuildSheet(shell.sheets.montar, store, ui)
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
  const player = mountPresentSheet(
    shell.sheets.presentar,
    store,
    () => void exitPresent(),
    () => t.get() === 'presentar',
  )
  t.onChange((tool) => tool !== 'presentar' && player.pause())
  const renderExport = mountExportSheet(shell.sheets.exportar, () => commands)
  t.onChange((tool) => tool === 'exportar' && renderExport())
  const pops = mountTopbar(shell.bar, {
    store,
    commands: () => commands,
    title: prefs.title,
    onTitle: (title) => savePrefs({ title }),
    openPalette: () => palette.open(),
    moreButton: shell.more,
    // Mientras el menú Más está abierto, la hoja de debajo se oculta para que no se vean dos paneles a la vez.
    onMoreToggle: (open) => shell.root.classList.toggle('more-open', open),
  })
  const tour = mountTour(shell.root, () => savePrefs({ tourSeen: true }))
  closers.push(...pops.map((p) => p.close), () => b.back(), tour.close, exitPresent)
  if (!prefs.tourSeen) tour.open()
  // Elegir un foco abre la hoja Luz y elegir un personaje, la hoja Montar (salvo en Presentar).
  let lastPrimary: string | null = null
  ui.subscribe(() => {
    if (ui.primary && ui.primary !== lastPrimary && t.get() !== 'presentar') t.set('luz')
    lastPrimary = ui.primary
  })
  ui.actorPicked.add(() => t.get() !== 'presentar' && t.set('montar'))
  /** Lleva el teclado al primer control de la hoja abierta (tras elegir desde Ctrl+K). */
  const focusSheet = (): void => {
    const tool = t.get()
    const root = tool ? shell.sheets[tool] : null
    root?.querySelector<HTMLElement>('.sel-row input, .sel-row button')?.focus()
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
    // En Presentar, los cambios de escena duran el fundido de cada escena, como en la mesa.
    fixtures.fadeScenes = t.get() === 'presentar'
    t.onChange((tool) => (fixtures.fadeScenes = tool === 'presentar'))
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
    mountCatalogPanel(b.catalog, store, ui, viewport, { gallery: true })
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
    openTour: () => tour.open(),
    setTool: (tool) => t.set(tool),
    openCatalog,
  })
  // El buscador añade «Elegir foco/personaje: …»; al elegir, el teclado pasa a su hoja.
  const palette = mountPalette(() => [...commands, ...pickCommands(store, ui, () => setTimeout(focusSheet, 0))])
  renderExport()
  // Si deshacer quita un foco seleccionado, se limpia la selección.
  store.subscribe((m) => ui.prune(new Set(m.fixtures.map((f) => f.id))))
  closers.unshift(palette.close, dialogs.close)
  mountKeyboard(
    ui,
    closers,
    () => commands,
    () => void t.close(),
    (e) => nudge(store, ui, e),
  )
}
