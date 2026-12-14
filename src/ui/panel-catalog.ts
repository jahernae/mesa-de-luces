import { icon } from './icons'
import { categories, searchCatalog, ZONE_NAMES } from '../catalog/catalog'
import { typeDef } from '../model/fixture-types'
import type { Store } from '../model/store'
import { placeAt } from '../render3d/placement'
import type { Viewport } from '../render3d/scene'
import { esc, q } from './dom'
import { fixtureIcon } from './fixture-icons'
import { dropFixture } from './place'
import type { UiState } from './ui-state'

const DEFAULT_MSG = 'Arrastra un foco al escenario, o púlsalo y después pulsa una zona resaltada.'

/** Pestaña Catálogo: buscar y colocar focos arrastrando o pulsando una zona resaltada. */
export function mountCatalogPanel(root: HTMLElement, store: Store, ui: UiState, vp: Viewport): void {
  root.innerHTML = `
    <input type="text" class="q" placeholder="Buscar foco: PAR, LED, perfil, suelo…" aria-label="Buscar foco">
    <small class="cmsg"></small>
    <div class="cat"></div>`
  const input = q<HTMLInputElement>(root, '.q')
  const msg = q(root, '.cmsg')
  const cat = q(root, '.cat')
  let message: string | null = null

  const render = (): void => {
    const found = searchCatalog(input.value)
    cat.innerHTML =
      categories()
        .map((c) => {
          const items = found.filter((i) => i.category === c)
          if (!items.length) return ''
          return (
            `<h2>${esc(c)}</h2>` +
            items
              .map(
                (i) =>
                  `<div class="card${ui.arm === i.key ? ' on' : ''}" data-t="${i.key}">` +
                  `<span class="grip" title="Arrastrar">${icon.grip}</span><span class="pic">${fixtureIcon(i.key)}</span>` +
                  `<div><b>${esc(i.name)}</b><small>${esc(i.description)}</small>` +
                  `<div class="tags">${i.zones.map((z) => `<i>${esc(ZONE_NAMES[z] ?? z)}</i>`).join('')}</div></div></div>`,
              )
              .join('')
          )
        })
        .join('') || '<small>No hay focos que coincidan.</small>'
    msg.textContent = message ?? (ui.arm ? 'Pulsa una zona resaltada del escenario (Esc cancela).' : DEFAULT_MSG)
  }

  input.addEventListener('input', render)
  ui.subscribe(() => {
    message = null
    render()
  })

  // Pulsar un foco lo "arma"; después se pulsa una zona resaltada del escenario.
  let justDragged = false
  cat.addEventListener('click', (e) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>('.card')
    if (card?.dataset.t && !justDragged) ui.setArm(ui.arm === card.dataset.t ? null : card.dataset.t)
  })

  // Arrastrar una tarjeta hasta el escenario.
  let pending: { type: string; x: number; y: number; on: boolean } | null = null
  const label = document.createElement('div')
  label.id = 'dg'
  label.hidden = true
  document.body.appendChild(label)

  const end = (): void => {
    label.hidden = true
    document.body.style.cursor = ''
    vp.setGhost(null)
    pending = null
    vp.showZones(ui.arm ? typeDef(ui.arm).zones : null)
  }
  cat.addEventListener('pointerdown', (e) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>('.card')
    if (!card?.dataset.t) return
    // En pantallas táctiles solo se arrastra desde el asa, para poder desplazar la lista.
    if (e.pointerType === 'touch' && !(e.target as HTMLElement).closest('.grip')) return
    pending = { type: card.dataset.t, x: e.clientX, y: e.clientY, on: false }
  })
  window.addEventListener('pointermove', (e) => {
    if (!pending) return
    if (!pending.on && Math.hypot(e.clientX - pending.x, e.clientY - pending.y) > 6) {
      pending.on = true
      vp.showZones(typeDef(pending.type).zones)
      label.textContent = typeDef(pending.type).name
      label.hidden = false
    }
    if (!pending.on) return
    label.style.left = e.clientX + 'px'
    label.style.top = e.clientY + 'px'
    const spot = placeAt(vp, e.clientX, e.clientY, pending.type)
    vp.setGhost(spot)
    document.body.style.cursor = spot ? 'copy' : 'not-allowed'
  })
  window.addEventListener('pointerup', (e) => {
    if (!pending) return
    const p = pending
    const spot = p.on ? placeAt(vp, e.clientX, e.clientY, p.type) : null
    end()
    if (!p.on) return
    justDragged = true
    setTimeout(() => (justDragged = false), 80)
    if (spot) dropFixture(store, ui, vp, p.type, spot)
    else {
      message = 'Ahí no se puede colocar este foco: suéltalo sobre una zona resaltada.'
      render()
    }
  })
  window.addEventListener('pointercancel', () => {
    if (pending) end()
  })

  render()
}
