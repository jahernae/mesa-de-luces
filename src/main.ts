import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import { createSeedMontaje } from './model/seed'
import { createStore } from './model/store'
import { ActorLayer } from './render3d/actors'
import { FixtureLayer } from './render3d/fixtures'
import { Interaction } from './render3d/interaction'
import { hasWebGL, Viewport } from './render3d/scene'

const app = document.querySelector<HTMLDivElement>('#app')
if (app) {
  app.style.cssText = 'position:fixed;inset:0'
  if (hasWebGL()) {
    const store = createStore(createSeedMontaje())
    const vp = new Viewport(app)
    vp.setStage(store.getState().stage)
    new FixtureLayer(vp, store, () => ({ ids: new Set(), primary: null }))
    new ActorLayer(vp, store, () => null)
    new Interaction(vp)
    vp.start()
  } else {
    app.innerHTML = '<p class="label" style="padding:16px">Este navegador no puede mostrar la vista 3D (WebGL no disponible).</p>'
  }
}
