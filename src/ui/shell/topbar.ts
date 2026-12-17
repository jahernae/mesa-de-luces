import type { Store } from '../../model/store'
import type { Command } from '../commands'
import { q } from '../dom'
import { icon2 } from '../icons'
import { mountPopover, type Popover } from './popover'

export interface TopbarDeps {
  store: Store
  commands: () => Command[]
  title: string
  onTitle: (t: string) => void
  openPalette: () => void
  /** Botón "Más" del carril, que abre el menú de opciones. */
  moreButton: HTMLButtonElement
  /** Se abre o se cierra el menú "Más". */
  onMoreToggle?: (open: boolean) => void
}

/** Barra flotante: nombre del montaje, deshacer/rehacer y buscar. El menú "Más" se ancla al carril. */
export function mountTopbar(bar: HTMLElement, d: TopbarDeps): Popover[] {
  bar.innerHTML = `
    <input type="text" class="title glass" aria-label="Nombre del montaje" maxlength="80" spellcheck="false">
    <span class="bar-sp"></span>
    <div class="glass grp">
      <button type="button" class="ib" data-a="undo" aria-label="Deshacer" title="Deshacer (Ctrl+Z)">${icon2.undo}</button>
      <button type="button" class="ib" data-a="redo" aria-label="Rehacer" title="Rehacer (Ctrl+Mayús+Z)">${icon2.redo}</button>
    </div>
    <button type="button" class="btn2 glass" data-a="find" aria-label="Buscar acción" title="Buscar acción (Ctrl+K)">${icon2.search}<span class="t">Buscar</span><kbd>Ctrl K</kbd></button>`
  const title = q<HTMLInputElement>(bar, '.title')
  title.value = d.title
  title.addEventListener('change', () => {
    const v = title.value.trim() || 'Mi montaje'
    title.value = v
    d.onTitle(v)
  })
  title.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') title.blur()
  })

  const undo = q<HTMLButtonElement>(bar, '[data-a="undo"]')
  const redo = q<HTMLButtonElement>(bar, '[data-a="redo"]')
  const sync = (): void => {
    undo.disabled = !d.store.canUndo()
    redo.disabled = !d.store.canRedo()
  }
  bar.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (a === 'undo') d.store.undo()
    else if (a === 'redo') d.store.redo()
    else if (a === 'find') d.openPalette()
  })
  d.store.subscribe(sync)
  sync()

  return [
    mountPopover(
      d.moreButton,
      () => commandMenu(d.commands(), (c) => c.menu === true),
      'rail',
      d.onMoreToggle,
      `Mesa de luces ${__APP_VERSION__}`,
    ),
  ]
}

/** Lista de comandos para un menú, con separadores entre grupos. */
export function commandMenu(cmds: Command[], pred: (c: Command) => boolean): Array<Command | '-'> {
  const out: Array<Command | '-'> = []
  let group = ''
  for (const c of cmds.filter(pred)) {
    if (group && c.group !== group) out.push('-')
    group = c.group
    out.push(c)
  }
  return out
}
