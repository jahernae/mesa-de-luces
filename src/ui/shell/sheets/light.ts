import { allOff, copyStateToType, getActive, setFixtureState, type StatePatch } from '../../../model/actions'
import { GELS, typeDef } from '../../../model/fixture-types'
import type { Store } from '../../../model/store'
import { esc } from '../../dom'
import { deleteSelectedFixtures } from '../../selection-actions'
import type { UiState } from '../../ui-state'

const range = (k: string, label: string, min: number, max: number, step: number, value: number, unit: string): string =>
  `<label class="fld"><span class="lab">${label}</span><output class="val" data-o="${k}">${value}${unit}</output>` +
  `<input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label}"></label>`

const UNIT: Record<string, string> = { i: ' %', a: '°', tx: ' m', tz: ' m' }

/** Hoja Luz: encendido, intensidad y color del foco elegido; el resto en "Más ajustes". */
export function mountLightSheet(root: HTMLElement, store: Store, ui: UiState, openCatalog: () => void): { showMore(): void } {
  let key = ''
  let more = false

  const chips = (): string => {
    const m = store.getState()
    const states = getActive(m).states
    return m.fixtures
      .map((f) => {
        const s = states[f.id]
        return (
          `<button type="button" class="chip2${ui.selected.has(f.id) ? ' on' : ''}" data-a="sel" data-id="${f.id}" aria-pressed="${ui.selected.has(f.id)}">` +
          `<i class="dot2${s?.on ? '' : ' off'}" style="--c:${s?.color ?? '#fff'}"></i>${esc(f.name)}</button>`
        )
      })
      .join('')
  }

  const render = (): void => {
    const m = store.getState()
    const f = m.fixtures.find((x) => x.id === ui.primary)
    const nextKey = `${m.activeScene}|${ui.primary}|${[...ui.selected].join(',')}|${m.fixtures.length}|${m.stage.width},${m.stage.depth}|${more}`
    if (nextKey === key) return sync()
    key = nextKey
    if (!m.fixtures.length) {
      root.innerHTML = `<div class="empty"><p>Todavía no hay focos en el escenario.</p><button type="button" class="btn2 pri" data-a="add">Añadir un foco</button></div>`
      return
    }
    if (!f) {
      root.innerHTML = `
        <p class="hint2">${
          Object.values(getActive(m).states).some((s) => s.on)
            ? 'Elige un foco en el escenario o aquí para ajustar su luz en esta escena.'
            : 'En esta escena no hay ninguna luz encendida. Elige un foco para encenderlo.'
        }</p>
        <div class="chips2">${chips()}</div>
        <div class="acts"><button type="button" class="btn2" data-a="off">Apagar todos</button></div>`
      return
    }
    const s = getActive(m).states[f.id]
    if (!s) return
    const many = ui.selected.size > 1
    const { width: w, depth: d } = m.stage
    root.innerHTML = `
      <div class="subh"><b>${many ? `${ui.selected.size} focos` : esc(f.name)}</b>
        <span class="mu">en «${esc(getActive(m).name)}»${many ? ' · los cambios se aplican a todos' : ' · arrastra el círculo del suelo para apuntarlo'}</span>
        <button type="button" class="lnk" data-a="clr">Elegir otro</button></div>
      <div class="sel-row">
        <input type="checkbox" role="switch" class="sw2" data-k="on" ${s.on ? 'checked' : ''} aria-label="Encendido" title="Encendido">
        <label class="lint"><span class="lab">Intensidad</span>
          <input type="range" data-k="i" min="0" max="100" step="1" value="${s.intensity}" aria-label="Intensidad">
          <output class="val" data-o="i">${s.intensity}${UNIT.i!}</output></label>
        <div class="gels" role="group" aria-label="Color">
          ${GELS.map((g) => `<button type="button" class="gel2${g.toLowerCase() === s.color.toLowerCase() ? ' on' : ''}" data-a="gel" data-c="${g}" style="--c:${g}" aria-label="Color ${g}" aria-pressed="${g.toLowerCase() === s.color.toLowerCase()}"></button>`).join('')}
          <input type="color" data-k="c" value="${s.color}" aria-label="Otro color">
        </div>
        <div class="sel-acts">
          <button type="button" class="more2" data-a="more" aria-expanded="${more}">Más ajustes</button>
          <button type="button" class="btn2 danger" data-a="del">Quitar</button>
        </div>
      </div>
      <div class="cols2 sel-more" ${more ? '' : 'hidden'}>
        <div>${range('a', 'Apertura', 5, 60, 1, s.beam, UNIT.a!)}</div>
        <div>${range('tx', 'Apunta: izquierda–derecha', -w / 2, w / 2, 0.1, +s.target.x.toFixed(1), UNIT.tx!)}
          ${range('tz', 'Apunta: fondo–boca', -0.6 * d, 0.72 * d + 1, 0.1, +s.target.z.toFixed(1), UNIT.tz!)}</div>
        <div class="acts">
          <button type="button" class="btn2" data-a="type">Copiar a todos los ${esc(typeDef(f.type).name.toLowerCase())}</button>
        </div>
      </div>`
  }

  /** Actualiza valores sin redibujar (deshacer, cambios desde el 3D), sin tocar el control que se está usando. */
  const sync = (): void => {
    const m = store.getState()
    const s = ui.primary ? getActive(m).states[ui.primary] : undefined
    if (!s) {
      const list = root.querySelector('.chips2')
      if (list) list.innerHTML = chips()
      return
    }
    const vals: Record<string, string | number> = {
      i: s.intensity,
      a: s.beam,
      tx: +s.target.x.toFixed(1),
      tz: +s.target.z.toFixed(1),
      c: s.color,
    }
    root.querySelectorAll<HTMLInputElement>('input[data-k]').forEach((el) => {
      if (el === document.activeElement && el.type === 'range') return
      const k = el.dataset.k!
      if (k === 'on') el.checked = s.on
      else if (vals[k] !== undefined) el.value = String(vals[k])
    })
    root.querySelectorAll<HTMLOutputElement>('output[data-o]').forEach((o) => {
      const k = o.dataset.o!
      o.textContent = `${vals[k]}${UNIT[k] ?? ''}`
    })
    root.querySelectorAll<HTMLButtonElement>('.gel2').forEach((b) => {
      const on = b.dataset.c!.toLowerCase() === s.color.toLowerCase()
      b.classList.toggle('on', on)
      b.setAttribute('aria-pressed', String(on))
    })
  }

  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-a]')
    if (!b) return
    const a = b.dataset.a
    const add = e.shiftKey || e.ctrlKey || e.metaKey || ui.multi
    if (a === 'sel' && b.dataset.id) ui.select(b.dataset.id, add)
    else if (a === 'clr') ui.clear()
    else if (a === 'off') store.dispatch(allOff)
    else if (a === 'add') openCatalog()
    else if (a === 'gel' && b.dataset.c) store.dispatch(setFixtureState([...ui.selected], { color: b.dataset.c, on: true }))
    else if (a === 'more') {
      more = !more
      render()
      root.querySelector<HTMLButtonElement>('[data-a="more"]')?.focus()
    } else if (a === 'type' && ui.primary) store.dispatch(copyStateToType(ui.primary))
    else if (a === 'del') deleteSelectedFixtures(store, ui)
  })
  root.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement
    const k = t.dataset.k
    if (!k || !ui.selected.size) return
    const patch: StatePatch = {}
    if (k === 'on') patch.on = t.checked
    else if (k === 'c') patch.color = t.value
    else if (k === 'i') patch.intensity = +t.value
    else if (k === 'a') patch.beam = +t.value
    else if (k === 'tx') patch.target = { x: +t.value }
    else if (k === 'tz') patch.target = { z: +t.value }
    store.dispatch(setFixtureState([...ui.selected], patch), { group: `fx:${k}:${[...ui.selected].join(',')}` })
  })

  store.subscribe(render)
  ui.subscribe(render)
  render()
  return {
    showMore: () => {
      more = true
      render()
    },
  }
}
