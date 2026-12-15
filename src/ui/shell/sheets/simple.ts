import { setActiveScene, getActive } from '../../../model/actions'
import type { Store } from '../../../model/store'
import type { Command } from '../../commands'
import { esc } from '../../dom'
import { icon2 } from '../../icons'

/** Hoja Exportar: un botón por formato, desde el registro de comandos. */
/** Devuelve `render`, para redibujar cuando los comandos estén listos. */
export function mountExportSheet(root: HTMLElement, commands: () => Command[]): () => void {
  const ids = ['exportar.pdf', 'exportar.csv', 'exportar.json', 'copia.restaurar']
  const render = (): void => {
    const byId = new Map(commands().map((c) => [c.id, c]))
    root.innerHTML =
      `<p class="hint2">Descarga el montaje para imprimirlo, pasarlo a la mesa o guardarlo.</p><div class="acts">` +
      ids
        .map((id, i) => {
          const c = byId.get(id)
          return c
            ? `<button type="button" class="btn2${i === 0 ? ' pri' : ''}" data-id="${id}"${c.enabled?.() === false ? ' disabled' : ''}>${esc(c.label)}</button>`
            : ''
        })
        .join('') +
      `</div>`
  }
  root.addEventListener('click', (e) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>('[data-id]')?.dataset.id
    commands()
      .find((c) => c.id === id)
      ?.run()
  })
  render()
  return render
}

/** Hoja Presentar (versión inicial): pasar escenas. */
export function mountPresentSheet(root: HTMLElement, store: Store): void {
  const render = (): void => {
    const m = store.getState()
    root.innerHTML = `
      <p class="subh"><b>${esc(getActive(m).name)}</b><span class="mu">escena ${m.activeScene + 1} de ${m.scenes.length} · usa ← →</span></p>
      <div class="acts">
        <button type="button" class="btn2" data-d="-1">${icon2.prev}Anterior</button>
        <button type="button" class="btn2 pri" data-d="1">Siguiente${icon2.next}</button>
      </div>`
  }
  root.addEventListener('click', (e) => {
    const d = (e.target as HTMLElement).closest<HTMLElement>('[data-d]')?.dataset.d
    if (d) store.dispatch(setActiveScene(store.getState().activeScene + +d))
  })
  store.subscribe(render)
  render()
}
