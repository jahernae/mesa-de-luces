import { addActor, getActive } from '../../../model/actions'
import { MAX_FIXTURES, typeDef } from '../../../model/fixture-types'
import type { Store } from '../../../model/store'
import { esc, q } from '../../dom'
import { icon2 } from '../../icons'
import { mountActorsPanel } from '../../panel-actors'
import type { UiState } from '../../ui-state'

export interface BuildSheet {
  /** Muestra el catálogo para añadir un foco. */
  showCatalog(): void
  /** Vuelve a la vista general; `true` si estaba en el catálogo. */
  back(): boolean
  /** Contenedor donde montar el catálogo (necesita la vista 3D). */
  catalog: HTMLElement
}

/** Hoja Montar: focos y personajes del montaje; "Añadir foco" abre el catálogo dentro de la hoja. */
export function mountBuildSheet(root: HTMLElement, store: Store, ui: UiState, onPickFixture: () => void): BuildSheet {
  root.innerHTML = `
    <div class="b-main">
      <div class="acts top-acts">
        <button type="button" class="btn2 pri" data-a="cat">${icon2.plus}Añadir foco</button>
        <button type="button" class="btn2" data-a="actor">${icon2.plus}Añadir personaje</button>
      </div>
      <div class="cols2">
        <div><h3 class="h3">Focos <span class="mu" data-o="count"></span></h3><div class="b-fx"></div></div>
        <div><h3 class="h3">Personajes <span class="mu">· en esta escena</span></h3><div class="b-actors"></div></div>
      </div>
    </div>
    <div class="b-cat" hidden>
      <div class="acts top-acts"><button type="button" class="btn2" data-a="back">${icon2.prev}Volver</button></div>
      <div class="b-cat-body"></div>
    </div>`
  const main = q(root, '.b-main')
  const cat = q(root, '.b-cat')
  const fx = q(root, '.b-fx')
  const count = q(root, '[data-o="count"]')
  mountActorsPanel(q(root, '.b-actors'), store, ui)

  const render = (): void => {
    const m = store.getState()
    const states = getActive(m).states
    count.textContent = `· ${m.fixtures.length} de ${MAX_FIXTURES}`
    fx.innerHTML = m.fixtures.length
      ? `<div class="chips2">${m.fixtures
          .map((f) => {
            const s = states[f.id]
            return (
              `<button type="button" class="chip2${ui.selected.has(f.id) ? ' on' : ''}" data-a="sel" data-id="${f.id}" title="${esc(typeDef(f.type).name)}">` +
              `<i class="dot2${s?.on ? '' : ' off'}" style="--c:${s?.color ?? '#fff'}"></i>${esc(f.name)}</button>`
            )
          })
          .join('')}</div>`
      : `<div class="empty"><p>El escenario está vacío. Empieza añadiendo un foco.</p></div>`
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
      ui.setActor('a' + store.getState().counters.actor)
    } else if (a === 'sel' && b.dataset.id) {
      ui.select(b.dataset.id, e.shiftKey || e.ctrlKey || e.metaKey || ui.multi)
      onPickFixture()
    }
  })
  store.subscribe(render)
  ui.subscribe(render)
  render()
  return { showCatalog, back, catalog: q(root, '.b-cat-body') }
}
