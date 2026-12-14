import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import { Interaction } from './render3d/interaction'
import { hasWebGL, Viewport } from './render3d/scene'

const app = document.querySelector<HTMLDivElement>('#app')
if (app) {
  app.style.cssText = 'position:fixed;inset:0'
  if (hasWebGL()) {
    const vp = new Viewport(app)
    new Interaction(vp)
    vp.start()
  } else {
    app.innerHTML = '<p class="label" style="padding:16px">Este navegador no puede mostrar la vista 3D (WebGL no disponible).</p>'
  }
}
