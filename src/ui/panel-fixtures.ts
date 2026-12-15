import { icon } from './icons'
import { allOff, copyStateToType, getActive, setFixtureState, type StatePatch } from '../model/actions'
import { FIXTURE_TYPES, GELS, typeDef } from '../model/fixture-types'
import type { Store } from '../model/store'
import { esc, q } from './dom'
import { deleteSelectedFixtures } from './selection-actions'
import { toast } from './toast'
import type { UiState } from './ui-state'

const slider = (k: string, label: string, min: number, max: number, step: number, value: number, unit = ''): string =>
  `<label class="sl"><span>${label}</span><output>${value}${unit}</output>` +
  `<input type="range" aria-label="${label}" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`

const UNITS: Record<string, string> = { i: '%', a: '°' }

/** Pestaña Focos: lista agrupada por tipo, selección e inspector de la luz en la escena activa. */
export function mountFixturesPanel(root: HTMLElement, store: Store, ui: UiState): void {
  root.innerHTML = `
    <div class="row first"><button type="button" class="multi" data-a="multi">Selección múltiple</button>
      <button type="button" data-a="all">Todos</button><button type="button" data-a="none">Ninguno</button></div>
    <small class="tip">Pulsa un foco en el escenario o en la lista para ajustarlo. Con Mayús o Ctrl puedes elegir varios; el nombre de cada grupo selecciona todos sus focos.</small>
    <div class="list"></div>
    <div class="insp"></div>
    <h2>Montaje</h2>
    <div class="row first"><button type="button" data-a="off">Apagar todos</button>
      <button type="button" data-a="cat">+ Añadir desde el catálogo</button></div>
    <small class="warn"></small>`
  const list = q(root, '.list')
  const insp = q(root, '.insp')
  const warn = q(root, '.warn')
  const multiBtn = q(root, '.multi')
  let inspKey = ''

  const renderList = (): void => {
    const m = store.getState()
    const states = getActive(m).states
    list.innerHTML = Object.keys(FIXTURE_TYPES)
      .filter((t) => m.fixtures.some((f) => f.type === t))
      .map((t) => {
        const def = typeDef(t)
        const items = m.fixtures
          .filter((f) => f.type === t)
          .map((f) => {
            const s = states[f.id]
            return (
              `<button type="button" class="fx${ui.selected.has(f.id) ? ' on' : ''}" title="${esc(f.name)}" data-a="sel" data-id="${f.id}">` +
              `<span class="dot${s?.on ? '' : ' off'}" style="background:${s?.color ?? '#fff'}"></span>${esc(f.name.split(' ').pop() ?? '')}</button>`
            )
          })
          .join('')
        return (
          `<div class="fxs"><button type="button" class="gl" data-a="grp" data-t="${t}" title="Seleccionar todos: ${esc(def.name)}">` +
          `${esc(def.short ?? def.name.split(' ')[0] ?? '')}</button>${items}</div>`
        )
      })
      .join('')
    warn.textContent = m.fixtures.length > 16 ? 'Con más de 16 focos el visor puede ir más lento.' : ''
    multiBtn.classList.toggle('on', ui.multi)
  }

  const renderInspector = (force = false): void => {
    const m = store.getState()
    const f = m.fixtures.find((x) => x.id === ui.primary)
    const key = `${m.activeScene}|${ui.primary}|${[...ui.selected].join(',')}|${m.fixtures.length}|${m.stage.width},${m.stage.depth}`
    if (!force && key === inspKey) return
    inspKey = key
    if (!f) {
      insp.innerHTML = ''
      return
    }
    const s = getActive(m).states[f.id]
    if (!s) return
    const { width: w, depth: d } = m.stage
    const many = ui.selected.size > 1
    insp.innerHTML = `
      <div class="ih"><h2>${many ? `${ui.selected.size} focos seleccionados` : esc(f.name)} · en esta escena</h2>
        <button type="button" data-a="clr" aria-label="Cerrar" title="Cerrar (Esc)">${icon.close}</button></div>
      ${many ? '<small>Los cambios se aplican a todos los seleccionados.</small>' : ''}
      <label class="tog"><input type="checkbox" data-k="on" ${s.on ? 'checked' : ''}> Encendido</label>
      <div class="sw">${GELS.map((g) => `<button type="button" data-a="gel" data-c="${g}" style="background:${g}" aria-label="Color ${g}"></button>`).join('')}
        <input type="color" data-k="c" value="${s.color}" aria-label="Color personalizado"></div>
      <div class="sg">${slider('i', 'Intensidad', 0, 100, 1, s.intensity, '%')}${slider('a', 'Apertura', 5, 60, 1, s.beam, '°')}
        ${slider('tx', 'Izquierda–derecha', -w / 2, w / 2, 0.1, +s.target.x.toFixed(1))}${slider('tz', 'Fondo–boca', -0.6 * d, 0.72 * d + 1, 0.1, +s.target.z.toFixed(1))}</div>
      <div class="row"><button type="button" data-a="type">Copiar a todos los ${esc(typeDef(f.type).name.toLowerCase())}</button>
        <button type="button" data-a="del">Quitar foco</button></div>`
  }

  const renderAll = (): void => {
    renderList()
    renderInspector()
  }

  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-a]')
    if (!b) return
    const a = b.dataset.a
    const m = store.getState()
    const mod = e.shiftKey || e.ctrlKey || e.metaKey || ui.multi
    if (a === 'multi') {
      ui.toggleMulti()
      toast(ui.multi ? 'Selección múltiple activada' : 'Selección múltiple desactivada')
    } else if (a === 'all') ui.selectAll(m.fixtures.map((f) => f.id))
    else if (a === 'none' || a === 'clr') ui.clear()
    else if (a === 'sel' && b.dataset.id) ui.select(b.dataset.id, mod)
    else if (a === 'grp') {
      ui.toggleGroup(
        m.fixtures.filter((f) => f.type === b.dataset.t).map((f) => f.id),
        mod,
      )
    } else if (a === 'gel' && b.dataset.c) {
      store.dispatch(setFixtureState([...ui.selected], { color: b.dataset.c, on: true }))
      renderInspector(true)
    } else if (a === 'cat') {
      ui.setTab('c')
    } else if (a === 'off') {
      store.dispatch(allOff)
      renderInspector(true)
    } else if (a === 'type' && ui.primary) {
      store.dispatch(copyStateToType(ui.primary))
    } else if (a === 'del') {
      deleteSelectedFixtures(store, ui)
    }
  })

  root.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement
    const k = t.dataset.k
    if (!k || !ui.primary) return
    const patch: StatePatch = {}
    if (k === 'on') patch.on = t.checked
    else if (k === 'c') patch.color = t.value
    else if (k === 'i') patch.intensity = +t.value
    else if (k === 'a') patch.beam = +t.value
    else if (k === 'tx') patch.target = { x: +t.value }
    else if (k === 'tz') patch.target = { z: +t.value }
    store.dispatch(setFixtureState([...ui.selected], patch), { group: `fx:${k}:${[...ui.selected].join(',')}` })
    const out = t.parentElement?.querySelector('output')
    if (out) out.textContent = t.value + (UNITS[k] ?? '')
  })

  store.subscribe(renderAll)
  ui.subscribe(renderAll)
  renderAll()
}
