import { esc, q } from '../dom'
import { icon2 } from '../icons'
import type { ToolId } from '../prefs'

export const TOOLS: Array<{ id: ToolId; label: string; icon: string; key: string }> = [
  { id: 'montar', label: 'Montar', icon: icon2.build, key: '1' },
  { id: 'luz', label: 'Luz', icon: icon2.light, key: '2' },
  { id: 'escenas', label: 'Escenas', icon: icon2.scenes, key: '3' },
  { id: 'presentar', label: 'Presentar', icon: icon2.play, key: '4' },
  { id: 'exportar', label: 'Exportar', icon: icon2.export, key: '5' },
]

export interface ShellLayout {
  root: HTMLElement
  view: HTMLElement
  /** Barra flotante superior. */
  bar: HTMLElement
  rail: HTMLElement
  /** Botón "Más" del carril. */
  more: HTMLButtonElement
  sheet: HTMLElement
  /** Contenido de cada hoja. */
  sheets: Record<ToolId, HTMLElement>
}

/** Estructura de la interfaz nueva: escenario a pantalla completa, barra flotante, carril y hoja inferior. */
export function buildShell(app: HTMLElement): ShellLayout {
  app.className = 'shell'
  app.innerHTML = `
    <main id="view" class="view2" aria-label="Escenario"></main>
    <header class="bar2"></header>
    <nav class="rail glass" aria-label="Herramientas">
      ${TOOLS.map(
        (t) =>
          `${t.id === 'exportar' ? '<span class="rail-sp"></span>' : ''}<button type="button" data-tool="${t.id}" title="${t.label} (${t.key})">${t.icon}<span>${t.label}</span></button>`,
      ).join('')}
      <div class="anchor"><button type="button" data-a="more" aria-label="Más opciones" title="Más opciones">${icon2.more}<span>Más</span></button></div>
    </nav>
    <section class="sheet glass" role="region" aria-label="Herramienta" hidden>
      <header class="sheet-h"><h2></h2><button type="button" class="ib" data-a="close-sheet" aria-label="Cerrar hoja" title="Cerrar (Esc)">${icon2.close}</button></header>
      ${TOOLS.map((t) => `<div class="sheet-b" data-sheet="${t.id}" hidden></div>`).join('')}
    </section>`
  const sheet = q(app, '.sheet')
  const sheets = Object.fromEntries(TOOLS.map((t) => [t.id, q(sheet, `[data-sheet="${t.id}"]`)])) as Record<ToolId, HTMLElement>
  return {
    root: app,
    view: q(app, '#view'),
    bar: q(app, '.bar2'),
    rail: q(app, '.rail'),
    more: q<HTMLButtonElement>(app, '.rail [data-a="more"]'),
    sheet,
    sheets,
  }
}

export interface Tools {
  get(): ToolId | null
  /** Abre una herramienta; si ya está abierta y `toggle`, la cierra. */
  set(tool: ToolId | null, toggle?: boolean): void
  /** Cierra la hoja; `true` si estaba abierta. */
  close(): boolean
  onChange(fn: (tool: ToolId | null) => void): void
}

/** Carril de herramientas: una sola hoja abierta; pulsar la activa o Esc la cierra. */
export function mountTools(layout: ShellLayout, initial: ToolId | null, save: (t: ToolId | null) => void): Tools {
  let tool: ToolId | null = null
  const listeners: Array<(t: ToolId | null) => void> = []
  const title = q(layout.sheet, '.sheet-h h2')

  const apply = (): void => {
    layout.rail.querySelectorAll<HTMLButtonElement>('[data-tool]').forEach((b) => {
      const on = b.dataset.tool === tool
      b.classList.toggle('on', on)
      if (on) b.setAttribute('aria-current', 'page')
      else b.removeAttribute('aria-current')
    })
    layout.sheet.hidden = tool === null
    for (const [id, el] of Object.entries(layout.sheets)) el.hidden = id !== tool
    const t = TOOLS.find((x) => x.id === tool)
    title.textContent = t?.label ?? ''
    layout.sheet.setAttribute('aria-label', t ? `Herramienta ${esc(t.label)}` : 'Herramienta')
    layout.sheet.dataset.tool = tool ?? ''
    layout.root.dataset.tool = tool ?? ''
  }
  const set = (next: ToolId | null, toggle = false): void => {
    if (toggle && next === tool) next = null
    if (next === tool) return
    tool = next
    apply()
    save(tool)
    listeners.forEach((fn) => fn(tool))
  }

  layout.rail.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-tool]')
    if (b) set(b.dataset.tool as ToolId, true)
  })
  layout.sheet.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('[data-a="close-sheet"]')) set(null)
  })
  tool = initial
  apply()
  return {
    get: () => tool,
    set,
    close() {
      if (tool === null) return false
      const btn = layout.rail.querySelector<HTMLButtonElement>(`[data-tool="${tool}"]`)
      set(null)
      btn?.focus()
      return true
    },
    onChange: (fn) => void listeners.push(fn),
  }
}
