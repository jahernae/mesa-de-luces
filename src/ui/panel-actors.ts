import { actorBounds, addActor, getActive, moveActor, removeActor, updateActor } from '../model/actions'
import { ACTOR_COLORS } from '../model/fixture-types'
import type { Store } from '../model/store'
import { esc, q } from './dom'
import type { UiState } from './ui-state'

const slider = (k: string, label: string, min: number, max: number, value: number): string =>
  `<label class="sl"><span>${label}</span><output>${value}</output>` +
  `<input type="range" aria-label="${label}" data-p="${k}" min="${min}" max="${max}" step="0.1" value="${value}"></label>`

/** Pestaña Personajes: lista de la escena activa, nombre, color y posición. */
export function mountActorsPanel(root: HTMLElement, store: Store, ui: UiState): void {
  root.innerHTML = `
    <small>Arrastra a los personajes por el escenario o ajusta su posición. Cada escena guarda las suyas.</small>
    <div class="row"><button type="button" data-a="addA">+ Añadir personaje</button></div>
    <div class="list plist"></div>
    <div class="pinsp"></div>`
  const list = q(root, '.plist')
  const insp = q(root, '.pinsp')
  let inspKey = ''

  const render = (): void => {
    const m = store.getState()
    const actors = getActive(m).actors
    const first = actors[0]?.id ?? null
    if (!actors.some((a) => a.id === ui.actor) && ui.actor !== first) queueMicrotask(() => ui.setActor(first))

    list.innerHTML =
      actors
        .map(
          (a) =>
            `<button type="button" class="fx${a.id === ui.actor ? ' on' : ''}" data-a="selA" data-id="${a.id}">` +
            `<span class="dot" style="background:${a.color}"></span>${esc(a.name)}</button>`,
        )
        .join('') || '<small>No hay personajes en esta escena.</small>'

    const a = actors.find((x) => x.id === ui.actor)
    const key = `${m.activeScene}|${a?.id ?? ''}|${actors.length}|${m.stage.width},${m.stage.depth}`
    if (key === inspKey) return
    inspKey = key
    if (!a) {
      insp.innerHTML = ''
      return
    }
    const b = actorBounds(m.stage)
    insp.innerHTML = `
      <h2>${esc(a.name)} · en esta escena</h2>
      <input type="text" data-p="name" value="${esc(a.name)}" aria-label="Nombre" class="wide">
      <div class="sw spaced">${ACTOR_COLORS.map((c) => `<button type="button" data-a="acol" data-c="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}
        <input type="color" data-p="c" value="${a.color}" aria-label="Color personalizado"></div>
      <div class="sg">${slider('x', 'Izquierda–derecha', +b.xMin.toFixed(1), +b.xMax.toFixed(1), +a.position.x.toFixed(1))}
        ${slider('z', 'Fondo–boca', +b.zMin.toFixed(1), +b.zMax.toFixed(1), +a.position.z.toFixed(1))}</div>
      <div class="row"><button type="button" data-a="delA">Quitar de esta escena</button></div>`
  }

  root.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-a]')
    if (!btn) return
    const a = btn.dataset.a
    if (a === 'addA') {
      store.dispatch(addActor)
      ui.setActor('a' + store.getState().counters.actor)
    } else if (a === 'selA' && btn.dataset.id) ui.setActor(btn.dataset.id)
    else if (a === 'delA' && ui.actor) {
      store.dispatch(removeActor(ui.actor))
      inspKey = ''
      render()
    } else if (a === 'acol' && ui.actor && btn.dataset.c) {
      store.dispatch(updateActor(ui.actor, { color: btn.dataset.c }))
      inspKey = ''
      render()
    }
  })

  root.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement
    const k = t.dataset.p
    if (!k || !ui.actor) return
    if (k === 'name') store.dispatch(updateActor(ui.actor, { name: t.value }), { group: `actor-name:${ui.actor}` })
    else if (k === 'c') store.dispatch(updateActor(ui.actor, { color: t.value }), { group: `actor-color:${ui.actor}` })
    else {
      const x = q<HTMLInputElement>(insp, '[data-p="x"]')
      const z = q<HTMLInputElement>(insp, '[data-p="z"]')
      store.dispatch(moveActor(ui.actor, { x: +x.value, z: +z.value }), { group: `actor-pos:${ui.actor}` })
      const out = t.parentElement?.querySelector('output')
      if (out) out.textContent = t.value
    }
  })

  store.subscribe(render)
  ui.subscribe(render)
  render()
}
