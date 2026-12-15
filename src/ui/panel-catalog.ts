import { icon } from './icons'
import { categories, searchCatalog, ZONE_NAMES } from '../catalog/catalog'
import { MAX_FIXTURES, typeDef } from '../model/fixture-types'
import type { Store } from '../model/store'
import { placeAt } from '../render3d/placement'
import type { Viewport } from '../render3d/scene'
import { esc, q } from './dom'
import { fixtureIcon } from './fixture-icons'
import { dropFixture } from './place'
import type { UiState } from './ui-state'

const DEFAULT_MSG = 'Arrastra un foco al escenario, o púlsalo y después pulsa una zona resaltada.'

/** Pestaña Catálogo: buscar y colocar focos arrastrando o pulsando una zona resaltada. */
export function mountCatalogPanel(root: HTMLElement, store: Store, ui: UiState, vp: Viewport, opts: { gallery?: boolean } = {}): void {
  const gallery = opts.gallery === true
  root.innerHTML = gallery
    ? `
    <div class="gal-h">
      <input type="text" class="q" placeholder="Buscar foco: PAR, LED, perfil, suelo…" aria-label="Buscar foco">
      <div class="chips2 gal-f" role="group" aria-label="Categorías"></div>
    </div>
    <p class="cmsg hint2" aria-live="polite"></p>
    <div class="cat gal3"></div>`
    : `
    <input type="text" class="q" placeholder="Buscar foco: PAR, LED, perfil, suelo…" aria-label="Buscar foco">
    <small class="cmsg"></small>
    <div class="cat"></div>`
  const input = q<HTMLInputElement>(root, '.q')
  const msg = q(root, '.cmsg')
  const cat = q(root, '.cat')
  let message: string | null = null
  let category: string | null = null

  const renderGallery = (): void => {
    const found = searchCatalog(input.value).filter((i) => !category || i.category === category)
    q(root, '.gal-f').innerHTML = [null, ...categories()]
      .map(
        (c) =>
          `<button type="button" class="chip2${c === category ? ' on' : ''}" data-cat="${esc(c ?? '')}" aria-pressed="${c === category}">${esc(c ?? 'Todos')}</button>`,
      )
      .join('')
    cat.innerHTML =
      found
        .map(
          (i) =>
            `<div class="card gcard${ui.arm === i.key ? ' on' : ''}" data-t="${i.key}" role="button" tabindex="0" aria-pressed="${ui.arm === i.key}" aria-label="${esc(i.name)}: ${esc(i.description)}">` +
            `<span class="grip" title="Arrastrar">${icon.grip}</span><span class="pic">${fixtureIcon(i.key)}</span>` +
            `<b>${esc(i.name)}</b><small>${esc(i.description)}</small>` +
            `<div class="tags">${i.zones.map((z) => `<i>${esc(ZONE_NAMES[z] ?? z)}</i>`).join('')}</div></div>`,
        )
        .join('') || '<p class="hint2">No hay focos que coincidan.</p>'
    const n = store.getState().fixtures.length
    msg.textContent =
      message ??
      (n >= MAX_FIXTURES
        ? `Has llegado al máximo de ${MAX_FIXTURES} focos: quita alguno para añadir más.`
        : ui.arm
          ? `Pulsa una zona resaltada del escenario para colocar el ${typeDef(ui.arm).name.toLowerCase()} (Esc cancela).`
          : `Arrastra un foco al escenario, o púlsalo y después pulsa una zona resaltada · ${n} de ${MAX_FIXTURES}`)
  }

  const render = (): void => {
    if (gallery) return renderGallery()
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
  if (gallery) {
    q(root, '.gal-f').addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-cat]')
      if (!b) return
      category = b.dataset.cat || null
      render()
    })
    cat.addEventListener('keydown', (e) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('.card')
      if (!card?.dataset.t || (e.key !== 'Enter' && e.key !== ' ')) return
      e.preventDefault()
      ui.setArm(ui.arm === card.dataset.t ? null : card.dataset.t)
    })
    store.subscribe(render)
  }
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
