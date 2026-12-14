import type { FixtureLayer } from '../render3d/fixtures'
import type { Viewport } from '../render3d/scene'
import { q } from './dom'

/** Controles flotantes sobre la vista 3D: zoom, vistas predefinidas y luz de sala. */
export function mountViewControls(view: HTMLElement, vp: Viewport, fixtures: FixtureLayer): void {
  view.insertAdjacentHTML(
    'beforeend',
    `<div class="vc vc-house">
       <label>Luz de sala <input type="range" class="hl" min="0" max="100" value="55" aria-label="Luz de sala"></label>
       <button type="button" class="hlt">Apagar luz de sala</button>
     </div>
     <div class="vc vc-zoom">
       <button type="button" data-v="in" aria-label="Acercar">+</button>
       <button type="button" data-v="out" aria-label="Alejar">−</button>
       <button type="button" data-v="sala">Sala</button>
       <button type="button" data-v="cenital">Cenital</button>
       <button type="button" data-v="lateral">Lateral</button>
     </div>
     <span class="hint">Arrastra para girar · rueda o pellizco para zoom · Mayús o clic derecho (dos dedos en móvil) para desplazar · pulsa un foco o personaje para elegirlo</span>`,
  )
  const slider = q<HTMLInputElement>(view, '.hl')
  const toggle = q<HTMLButtonElement>(view, '.hlt')
  let previous = 0.55

  const sync = (): void => {
    toggle.textContent = fixtures.houseTarget > 0 ? 'Apagar luz de sala' : 'Encender luz de sala'
    slider.value = String(Math.round(fixtures.houseTarget * 100))
  }
  slider.addEventListener('input', () => {
    fixtures.houseTarget = +slider.value / 100
    sync()
  })
  toggle.addEventListener('click', () => {
    if (fixtures.houseTarget > 0) {
      previous = fixtures.houseTarget
      fixtures.houseTarget = 0
    } else {
      fixtures.houseTarget = previous || 0.55
    }
    sync()
  })

  q(view, '.vc-zoom').addEventListener('click', (e) => {
    const v = (e.target as HTMLElement).closest('button')?.dataset.v
    if (v === 'in') vp.rig.zoom(0.8)
    else if (v === 'out') vp.rig.zoom(1.25)
    else if (v === 'sala' || v === 'cenital' || v === 'lateral') vp.rig.setView(v, vp.sx, vp.sy, vp.sz)
  })
}
