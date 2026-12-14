import { q } from './dom'
import type { Tab, UiState } from './ui-state'

export interface PanelSections {
  [tab: string]: HTMLElement
}

/** Panel lateral con pestañas. Solo se muestran las pestañas que se le piden. */
export function mountPanel(root: HTMLElement, ui: UiState, tabs: Array<{ id: Tab; label: string }>): PanelSections {
  root.innerHTML =
    `<div class="tabs" role="tablist">` +
    tabs.map((t) => `<button type="button" role="tab" data-t="${t.id}">${t.label}</button>`).join('') +
    `</div>` +
    tabs.map((t) => `<section data-s="${t.id}" role="tabpanel"></section>`).join('')

  ui.available = new Set(tabs.map((t) => t.id))
  if (!ui.available.has(ui.tab)) ui.tab = tabs[0]?.id ?? 'f'

  const sync = (): void => {
    root.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((b) => {
      const on = b.dataset.t === ui.tab
      b.classList.toggle('on', on)
      b.setAttribute('aria-selected', String(on))
    })
    root.querySelectorAll<HTMLElement>('section[data-s]').forEach((s) => (s.hidden = s.dataset.s !== ui.tab))
  }
  q(root, '.tabs').addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest('button')?.dataset.t as Tab | undefined
    if (t) ui.setTab(t)
  })
  ui.subscribe(sync)
  sync()

  const sections: PanelSections = {}
  root.querySelectorAll<HTMLElement>('section[data-s]').forEach((s) => (sections[s.dataset.s!] = s))
  return sections
}
