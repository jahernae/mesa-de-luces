import { addActor } from '../../../model/actions'
import { MAX_FIXTURES } from '../../../model/fixture-types'
import type { Store } from '../../../model/store'
import { q } from '../../dom'
import { icon2 } from '../../icons'
import type { UiState } from '../../ui-state'

export interface BuildSheet {
  /** Muestra el catálogo para añadir un foco. */
  showCatalog(): void
  /** Vuelve a la vista general; `true` si estaba en el catálogo. */
  back(): boolean
  /** Contenedor donde montar el catálogo (necesita la vista 3D). */
  catalog: HTMLElement
}

/** Hoja Montar: una barra con «+ Foco» y «+ Personaje». Lo elegido se edita en la tarjeta junto al objeto. */
export function mountBuildSheet(root: HTMLElement, store: Store, ui: UiState): BuildSheet {
  root.innerHTML = `
    <div class="b-main">
      <div class="b-bar">
        <button type="button" class="btn2 pri" data-a="cat">${icon2.plus}Foco</button>
        <button type="button" class="btn2" data-a="actor">${icon2.plus}Personaje</button>
        <span class="mu b-hint" data-o="hint"></span>
      </div>
    </div>
    <div class="b-cat" hidden>
      <div class="acts top-acts"><button type="button" class="btn2" data-a="back">${icon2.prev}Volver</button></div>
      <div class="b-cat-body"></div>
    </div>`
  const main = q(root, '.b-main')
  const cat = q(root, '.b-cat')
  const hint = q(root, '[data-o="hint"]')

  const render = (): void => {
    const m = store.getState()
    const n = m.fixtures.length
    hint.textContent = n
      ? `${n} de ${MAX_FIXTURES} focos · pulsa uno o un personaje en el escenario para editarlo o arrástralo para moverlo`
      : 'El escenario está vacío. Empieza añadiendo un foco.'
  }

  const showCatalog = (): void => {
    main.hidden = true
    cat.hidden = false
    cat.querySelector<HTMLInputElement>('input')?.focus()
  }
  const back = (): boolean => {
    if (cat.hidden) return false
    ui.setArm(null)
    cat.hidden = true
    main.hidden = false
    q<HTMLButtonElement>(root, '[data-a="cat"]').focus()
    return true
  }

  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-a]')
    if (!b) return
    const a = b.dataset.a
    if (a === 'cat') showCatalog()
    else if (a === 'back') back()
    else if (a === 'actor') {
      store.dispatch(addActor)
      ui.pickActor('a' + store.getState().counters.actor)
    }
  })
  store.subscribe(render)
  render()
  return { showCatalog, back, catalog: q(root, '.b-cat-body') }
}
