import { icon } from './icons'
import { renameScene, setActiveScene } from '../model/actions'
import type { Store } from '../model/store'
import { esc, isTyping, q } from './dom'

/** Barra inferior: escena anterior/siguiente, memorias de escena y nombre de la activa. */
export function mountSceneBar(root: HTMLElement, store: Store): void {
  root.innerHTML = `
    <button type="button" data-a="prev" aria-label="Escena anterior">${icon.prev}</button>
    <div class="chips" role="tablist" aria-label="Escenas"></div>
    <button type="button" data-a="next" aria-label="Escena siguiente">${icon.next}</button>
    <input class="sname" type="text" aria-label="Nombre de la escena">`
  const chips = q(root, '.chips')
  const name = q<HTMLInputElement>(root, '.sname')

  const render = (): void => {
    const m = store.getState()
    chips.innerHTML = m.scenes
      .map(
        (s, i) =>
          `<button type="button" role="tab" class="chip${i === m.activeScene ? ' on' : ''}" aria-selected="${i === m.activeScene}" data-i="${i}">${esc(s.name)}</button>`,
      )
      .join('')
    const active = m.scenes[m.activeScene]
    if (active && name.value !== active.name) name.value = active.name
  }

  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    const m = store.getState()
    if (b.dataset.a === 'prev') store.dispatch(setActiveScene(m.activeScene - 1))
    else if (b.dataset.a === 'next') store.dispatch(setActiveScene(m.activeScene + 1))
    else if (b.dataset.i !== undefined) store.dispatch(setActiveScene(+b.dataset.i))
  })
  name.addEventListener('input', () => store.dispatch(renameScene(store.getState().activeScene, name.value), { group: `scene-name:${store.getState().activeScene}` }))
  document.addEventListener('keydown', (e) => {
    if (isTyping(e.target)) return
    const m = store.getState()
    if (e.key === 'ArrowLeft') store.dispatch(setActiveScene(m.activeScene - 1))
    else if (e.key === 'ArrowRight') store.dispatch(setActiveScene(m.activeScene + 1))
  })

  store.subscribe(render)
  render()
}
