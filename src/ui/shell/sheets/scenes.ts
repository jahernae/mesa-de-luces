import { FADE_MAX, addScene, deleteActiveScene, parseFade, renameScene, setActiveScene, setSceneFade } from '../../../model/actions'
import type { Store } from '../../../model/store'
import type { Montaje } from '../../../model/types'
import { esc, q } from '../../dom'
import { icon2 } from '../../icons'
import { toast } from '../../toast'
import { litCount, thumbnailSvg } from '../../thumbnails'

/** Hoja Escenas: tira de miniaturas, nueva/duplicar, renombrar y eliminar con confirmación. */
export function mountScenesSheet(root: HTMLElement, store: Store, isVisible: () => boolean): () => void {
  root.innerHTML = `
    <div class="acts top-acts">
      <button type="button" class="btn2 pri" data-a="new">${icon2.plus}Nueva escena</button>
      <button type="button" class="btn2" data-a="dup">Duplicar esta</button>
      <label class="sc-name"><span class="lab">Nombre</span><input type="text" data-k="name" aria-label="Nombre de la escena" maxlength="60"></label>
      <label class="sc-name sc-fade" title="Tiempo que tarda en entrar la escena en la mesa"><span class="lab">Fundido</span><input type="text" inputmode="decimal" data-k="fade" aria-label="Fundido de la escena en segundos" maxlength="5"><span class="mu">s</span></label>
      <span class="bar-sp"></span>
      <span class="sc-del"></span>
    </div>
    <div class="strip2" role="listbox" aria-label="Escenas" aria-orientation="horizontal"></div>`
  const strip = q(root, '.strip2')
  const name = q<HTMLInputElement>(root, '[data-k="name"]')
  const del = q(root, '.sc-del')
  const fade = q<HTMLInputElement>(root, '[data-k="fade"]')
  const fadeText = (s: number): string => String(s).replace('.', ',')
  let confirming = false
  /** Caché de miniaturas: se regeneran solo las escenas cuyo contenido cambió. */
  const cache = new Map<number, { key: unknown[]; svg: string }>()

  const thumb = (m: Montaje, i: number): string => {
    const s = m.scenes[i]!
    const key = [s, m.fixtures, m.stage]
    const hit = cache.get(i)
    if (hit && hit.key.every((k, j) => k === key[j])) return hit.svg
    const svg = thumbnailSvg(m, i)
    cache.set(i, { key, svg })
    return svg
  }

  const renderDelete = (): void => {
    const many = store.getState().scenes.length > 1
    del.innerHTML = confirming
      ? `<span class="mu">¿Eliminar esta escena?</span> <button type="button" class="btn2 danger" data-a="del-yes">Eliminar</button> <button type="button" class="btn2" data-a="del-no">Cancelar</button>`
      : `<button type="button" class="btn2 danger" data-a="del"${many ? '' : ' disabled title="Tiene que quedar al menos una escena"'}>Eliminar escena</button>`
  }

  const render = (): void => {
    const m = store.getState()
    strip.innerHTML = m.scenes
      .map((s, i) => {
        const on = i === m.activeScene
        const lit = litCount(m, i)
        return (
          `<button type="button" role="option" class="th2${on ? ' on' : ''}" data-i="${i}" aria-selected="${on}">` +
          `${thumb(m, i)}<b>${esc(s.name)}</b><span class="mu">${lit ? `${lit} ${lit === 1 ? 'foco encendido' : 'focos encendidos'}` : 'Sin luces'}</span></button>`
        )
      })
      .join('')
    const active = m.scenes[m.activeScene]
    if (active && document.activeElement !== name) name.value = active.name
    if (active && document.activeElement !== fade) fade.value = fadeText(active.fade)
    renderDelete()
    strip.querySelector('.th2.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  let timer = 0
  let lastActive = store.getState().activeScene
  let lastCount = store.getState().scenes.length
  store.subscribe((m) => {
    if (!isVisible()) return
    // Cambiar de escena se ve al momento; las miniaturas se recalculan con un pequeño retraso.
    if (m.activeScene !== lastActive || m.scenes.length !== lastCount) {
      lastActive = m.activeScene
      lastCount = m.scenes.length
      clearTimeout(timer)
      confirming = false
      render()
      return
    }
    clearTimeout(timer)
    timer = window.setTimeout(render, 250)
  })

  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button')
    if (!b) return
    if (b.dataset.i !== undefined) store.dispatch(setActiveScene(+b.dataset.i))
    const a = b.dataset.a
    if (a === 'new') store.dispatch(addScene('blank'))
    else if (a === 'dup') store.dispatch(addScene('copy'))
    else if (a === 'del') {
      confirming = true
      renderDelete()
      del.querySelector<HTMLButtonElement>('[data-a="del-no"]')?.focus()
    } else if (a === 'del-no') {
      confirming = false
      renderDelete()
    } else if (a === 'del-yes') {
      confirming = false
      store.dispatch(deleteActiveScene)
    }
  })
  strip.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    // Las flechas ya cambian de escena desde los atajos globales; aquí solo se lleva el foco con ella.
    queueMicrotask(() => strip.querySelector<HTMLButtonElement>('.th2.on')?.focus())
  })
  name.addEventListener('input', () => {
    const i = store.getState().activeScene
    store.dispatch(renameScene(i, name.value), { group: `scene-name:${i}` })
  })

  fade.addEventListener('change', () => {
    const m = store.getState()
    const v = parseFade(fade.value)
    if (v === null) {
      toast(`El fundido va de 0 a ${FADE_MAX} segundos (por ejemplo 2,5).`)
      fade.value = fadeText(m.scenes[m.activeScene]!.fade)
      return
    }
    store.dispatch(setSceneFade(m.activeScene, v))
    fade.value = fadeText(v)
  })
  fade.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') fade.blur()
  })

  render()
  return render
}
