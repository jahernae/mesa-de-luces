import { addActor, getActive, removeActor, updateActor } from '../../../model/actions'
import { ACTOR_COLORS, MAX_FIXTURES } from '../../../model/fixture-types'
import type { Store } from '../../../model/store'
import { esc, q } from '../../dom'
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

/** Hoja Montar: «+ Foco», «+ Personaje» y, si hay un personaje elegido, una fila para editarlo. */
export function mountBuildSheet(root: HTMLElement, store: Store, ui: UiState): BuildSheet {
  root.innerHTML = `
    <div class="b-main">
      <div class="b-bar">
        <button type="button" class="btn2 pri" data-a="cat">${icon2.plus}Foco</button>
        <button type="button" class="btn2" data-a="actor">${icon2.plus}Personaje</button>
        <span class="mu b-hint" data-o="hint"></span>
      </div>
      <div class="sel-row b-actor" hidden></div>
    </div>
    <div class="b-cat" hidden>
      <div class="acts top-acts"><button type="button" class="btn2" data-a="back">${icon2.prev}Volver</button></div>
      <div class="b-cat-body"></div>
    </div>`
  const main = q(root, '.b-main')
  const cat = q(root, '.b-cat')
  const hint = q(root, '[data-o="hint"]')
  const actorRow = q(root, '.b-actor')
  let actorKey = ''

  /** Fila del personaje elegido: nombre, color y quitar. Se redibuja solo al cambiar de personaje. */
  const renderActor = (): void => {
    const m = store.getState()
    const a = getActive(m).actors.find((x) => x.id === ui.actor)
    const k = a ? `${m.activeScene}|${a.id}` : ''
    actorRow.hidden = !a
    if (!a) return
    if (k === actorKey) {
      // Mismo personaje: se actualizan nombre y color sin rehacer la fila (no se pierde el cursor).
      const name = actorRow.querySelector<HTMLInputElement>('[data-p="aname"]')
      if (name && document.activeElement !== name) name.value = a.name
      actorRow.querySelectorAll<HTMLButtonElement>('[data-a="acol"]').forEach((b) => {
        const on = b.dataset.c === a.color
        b.classList.toggle('on', on)
        b.setAttribute('aria-pressed', String(on))
      })
      return
    }
    actorKey = k
    actorRow.innerHTML = `
      <input type="text" class="b-name" data-p="aname" data-id="${a.id}" value="${esc(a.name)}" aria-label="Nombre del personaje" maxlength="80">
      <div class="gels" role="group" aria-label="Color del personaje">${ACTOR_COLORS.map(
        (c) =>
          `<button type="button" class="gel2${c === a.color ? ' on' : ''}" data-a="acol" data-c="${c}" style="--c:${c}" aria-label="Color ${c}" aria-pressed="${c === a.color}"></button>`,
      ).join('')}</div>
      <span class="mu">Arrástralo o muévelo con las flechas</span>
      <div class="sel-acts"><button type="button" class="btn2 danger" data-a="delA">Quitar de esta escena</button></div>`
  }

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
    } else if (a === 'acol' && ui.actor && b.dataset.c) store.dispatch(updateActor(ui.actor, { color: b.dataset.c }))
    else if (a === 'delA' && ui.actor) {
      store.dispatch(removeActor(ui.actor))
      ui.setActor(null)
    }
  })
  root.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement
    if (t.dataset.p === 'aname' && ui.actor) store.dispatch(updateActor(ui.actor, { name: t.value }), { group: `actor-name:${ui.actor}` })
  })
  store.subscribe(render)
  store.subscribe(renderActor)
  ui.subscribe(renderActor)
  render()
  renderActor()
  return { showCatalog, back, catalog: q(root, '.b-cat-body') }
}
