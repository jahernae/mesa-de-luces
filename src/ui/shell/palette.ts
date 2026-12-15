import { searchCommands } from '../command-search'
import { shortcutLabel, type Command } from '../commands'
import { esc } from '../dom'
import { icon2 } from '../icons'

export interface Palette {
  open(): void
  /** Cierra el buscador; devuelve `true` si estaba abierto. */
  close(): boolean
}

/** Buscador de acciones (Ctrl+K): escribir filtra, flechas eligen, Enter ejecuta, Esc cierra. */
export function mountPalette(commands: () => Command[]): Palette {
  const ov = document.createElement('div')
  ov.className = 'pal-ov'
  ov.hidden = true
  ov.innerHTML = `
    <div class="pal" role="dialog" aria-modal="true" aria-label="Buscar acción">
      <div class="pal-in">${icon2.search}
        <input type="text" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list"
          placeholder="¿Qué quieres hacer? Exportar, tema, escena…" aria-label="Buscar acción" autocomplete="off" spellcheck="false">
        <kbd>Esc</kbd></div>
      <ul id="pal-list" role="listbox" aria-label="Acciones"></ul>
    </div>`
  document.body.appendChild(ov)
  const input = ov.querySelector('input')!
  const list = ov.querySelector('ul')!
  let items: Command[] = []
  let sel = 0
  let returnTo: HTMLElement | null = null

  const render = (): void => {
    items = searchCommands(
      commands().filter((c) => c.id !== 'buscar'),
      input.value,
    ).slice(0, 40)
    sel = Math.min(sel, Math.max(0, items.length - 1))
    list.innerHTML =
      items
        .map(
          (c, i) =>
            `<li role="option" id="pal-${i}" data-i="${i}" aria-selected="${i === sel}">` +
            `<span class="pal-l">${c.checked?.() ? '✓ ' : ''}${esc(c.label)}</span>` +
            `<span class="pal-g">${c.shortcut?.[0] ? `<kbd>${esc(shortcutLabel(c.shortcut[0]))}</kbd>` : esc(c.group)}</span></li>`,
        )
        .join('') || '<li class="pal-empty" role="presentation">No hay ninguna acción con ese nombre.</li>'
    input.setAttribute('aria-activedescendant', items.length ? `pal-${sel}` : '')
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }

  const close = (): boolean => {
    if (ov.hidden) return false
    ov.hidden = true
    returnTo?.focus()
    return true
  }
  const runAt = (i: number): void => {
    const c = items[i]
    if (!c) return
    close()
    c.run()
  }

  input.addEventListener('input', () => {
    sel = 0
    render()
  })
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!items.length) return
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
      render()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      runAt(sel)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      close()
    } else if (e.key === 'Tab') e.preventDefault()
  })
  list.addEventListener('click', (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>('[data-i]')
    if (li) runAt(+li.dataset.i!)
  })
  list.addEventListener('pointermove', (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>('[data-i]')
    if (li && +li.dataset.i! !== sel) {
      sel = +li.dataset.i!
      render()
    }
  })
  ov.addEventListener('pointerdown', (e) => {
    if (e.target === ov) close()
  })

  return {
    open() {
      returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null
      input.value = ''
      sel = 0
      ov.hidden = false
      render()
      input.focus()
    },
    close,
  }
}
