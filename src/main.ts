import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import { createSeedMontaje } from './model/seed'
import { createStore } from './model/store'
import { ActorLayer } from './render3d/actors'
import { FixtureLayer } from './render3d/fixtures'
import { Interaction } from './render3d/interaction'
import { hasWebGL, Viewport } from './render3d/scene'
import { mountKeyboard } from './ui/keyboard'
import { buildLayout } from './ui/layout'
import { mountActorsPanel } from './ui/panel-actors'
import { mountCatalogPanel } from './ui/panel-catalog'
import { dropFixture } from './ui/place'
import { mountPanel } from './ui/panel'
import { mountFixturesPanel } from './ui/panel-fixtures'
import { UiState } from './ui/ui-state'
import { mountSceneBar } from './ui/scene-bar'
import { mountViewControls } from './ui/view-controls'

const app = document.querySelector<HTMLDivElement>('#app')
if (app) {
  const layout = buildLayout(app)
  const store = createStore(createSeedMontaje())
  const ui = new UiState()
  mountSceneBar(layout.bar, store)
  const sections = mountPanel(layout.panel, ui, [
    { id: 'f', label: 'Focos' },
    { id: 'c', label: 'Catálogo' },
    { id: 'p', label: 'Personajes' },
  ])
  mountFixturesPanel(sections.f!, store, ui)
  mountActorsPanel(sections.p!, store, ui)

  mountKeyboard(ui)

  if (hasWebGL()) {
    const vp = new Viewport(layout.view)
    vp.setStage(store.getState().stage)
    const fixtures = new FixtureLayer(vp, store, () => ({ ids: ui.selected, primary: ui.primary }))
    const actors = new ActorLayer(vp, store, () => ui.actor)
    ui.subscribe(() => actors.refresh())
    const interaction = new Interaction({
      vp,
      store,
      ui,
      fixtures,
      actors,
      onDrop: (type, spot) => dropFixture(store, ui, vp, type, spot),
    })
    interaction.syncZones()
    mountCatalogPanel(sections.c!, store, ui, vp)
    mountViewControls(layout.view, vp, fixtures)
    vp.start()
  } else {
    layout.view.innerHTML =
      '<p class="label" style="padding:16px">Este navegador no puede mostrar la vista 3D (WebGL no disponible).</p>'
  }
}
