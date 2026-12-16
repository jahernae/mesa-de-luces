import { esc } from '../../dom'
import { setActiveScene, getActive } from '../../../model/actions'
import type { Store } from '../../../model/store'
import type { Command } from '../../commands'
import { icon2 } from '../../icons'
import { HOLD_DEFAULT, HOLD_OPTIONS, createPlayer, type Player } from '../../player'

/** Hoja Exportar: un botón por formato, desde el registro de comandos. */
/** Devuelve `render`, para redibujar cuando los comandos estén listos. */
export function mountExportSheet(root: HTMLElement, commands: () => Command[]): () => void {
  const ids = [
    'exportar.mesa',
    'exportar.mvr',
    'exportar.hoja-pdf',
    'exportar.hoja-csv',
    'exportar.pdf',
    'exportar.csv',
    'exportar.json',
    'copia.restaurar',
  ]
  const render = (): void => {
    const byId = new Map(commands().map((c) => [c.id, c]))
    root.innerHTML =
      `<p class="hint2">Descarga el montaje para importarlo en la mesa del teatro, imprimirlo o guardarlo.</p><div class="acts">` +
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

/** Hoja Presentar: cápsula mínima para pasar escenas a pantalla casi completa. */
export function mountPresentSheet(root: HTMLElement, store: Store, exit: () => void, isVisible: () => boolean): Player {
  root.innerHTML = `
    <div class="cap">
      <button type="button" class="ib pri-ib" data-a="play" aria-label="Reproducir" title="Reproducir (espacio)">${icon2.play}</button>
      <label class="cap-hold" title="Tiempo que se mantiene cada escena antes de pasar a la siguiente"><span class="sr">Mantener cada escena</span><select data-k="hold" aria-label="Mantener cada escena">${HOLD_OPTIONS.map((s) => `<option value="${s}"${s === HOLD_DEFAULT ? ' selected' : ''}>${s} s</option>`).join('')}</select></label>
      <button type="button" class="ib" data-d="-1" aria-label="Escena anterior" title="Anterior (←)">${icon2.prev}</button>
      <div class="cap-t" aria-live="polite"><b></b><span class="mu"></span></div>
      <button type="button" class="ib" data-d="1" aria-label="Escena siguiente" title="Siguiente (→)">${icon2.next}</button>
      <button type="button" class="btn2" data-a="fs">Pantalla completa</button>
      <button type="button" class="btn2 pri" data-a="exit">Salir</button>
    </div>`
  const title = root.querySelector('.cap-t b')!
  const sub = root.querySelector('.cap-t span')!
  const fs = root.querySelector<HTMLButtonElement>('[data-a="fs"]')!
  const playBtn = root.querySelector<HTMLButtonElement>('[data-a="play"]')!
  const holdSel = root.querySelector<HTMLSelectElement>('[data-k="hold"]')!
  const player = createPlayer(
    store,
    () => +holdSel.value,
    (on) => {
      playBtn.innerHTML = on ? icon2.pause : icon2.play
      playBtn.setAttribute('aria-label', on ? 'Pausa' : 'Reproducir')
      playBtn.title = on ? 'Pausa (espacio)' : 'Reproducir (espacio)'
      playBtn.classList.toggle('on', on)
      render()
    },
  )
  const render = (): void => {
    const m = store.getState()
    title.textContent = getActive(m).name
    const fade = String(getActive(m).fade).replace('.', ',')
    sub.textContent = `${m.activeScene + 1} de ${m.scenes.length} · fundido ${fade} s${player?.playing ? ' · reproduciendo' : ''}`
    fs.textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa'
    fs.hidden = !document.fullscreenEnabled
  }
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement
    const d = t.closest<HTMLElement>('[data-d]')?.dataset.d
    if (d) store.dispatch(setActiveScene(store.getState().activeScene + +d))
    const a = t.closest<HTMLElement>('[data-a]')?.dataset.a
    if (a === 'play') player.toggle()
    else if (a === 'exit') exit()
    else if (a === 'fs') {
      if (document.fullscreenElement) void document.exitFullscreen()
      else void document.documentElement.requestFullscreen().catch(() => undefined)
    }
  })
  document.addEventListener('fullscreenchange', render)
  // Barra espaciadora: reproducir/pausa (salvo si el foco está en un control que la usa).
  document.addEventListener('keydown', (e) => {
    if (e.key !== ' ' || !isVisible() || e.ctrlKey || e.metaKey || e.altKey) return
    const el = e.target as HTMLElement
    if (el.closest('input, select, textarea, button, [contenteditable]')) return
    e.preventDefault()
    player.toggle()
  })
  store.subscribe(render)
  render()
  return player
}
