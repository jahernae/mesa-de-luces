import { shortcutLabel, type Command } from '../commands'
import { esc } from '../dom'

export interface Popover {
  /** Cierra el menú abierto; `true` si había uno. */
  close(): boolean
}

/**
 * Menú emergente anclado a un botón. Los elementos salen del registro de comandos
 * y se recalculan al abrirse (para reflejar marcas y estados desactivados).
 */
export function mountPopover(
  button: HTMLButtonElement,
  items: () => Array<Command | '-'>,
  align: 'left' | 'right' | 'rail' = 'right',
  onOpenChange?: (open: boolean) => void,
  footer?: string,
): Popover {
  const menu = document.createElement('div')
  menu.className = `pop glass pop-${align}`
  menu.setAttribute('role', 'menu')
  menu.hidden = true
  button.after(menu)
  button.setAttribute('aria-haspopup', 'menu')
  button.setAttribute('aria-expanded', 'false')
  let list: Array<Command | '-'> = []

  const open = (): void => {
    list = items()
    menu.innerHTML =
      list
        .map((c, i) =>
          c === '-'
            ? '<hr>'
            : `<button type="button" role="menuitem${c.checked ? 'checkbox' : ''}" data-i="${i}"${c.checked ? ` aria-checked="${c.checked()}"` : ''}${c.enabled?.() === false ? ' disabled' : ''}>` +
              `<span>${c.checked?.() ? '✓ ' : ''}${esc(c.label)}</span>${c.shortcut?.[0] ? `<kbd>${esc(shortcutLabel(c.shortcut[0]))}</kbd>` : ''}</button>`,
        )
        .join('') + (footer ? `<p class="pop-foot">${esc(footer)}</p>` : '')
    menu.hidden = false
    button.setAttribute('aria-expanded', 'true')
    onOpenChange?.(true)
    menu.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus()
  }
  const close = (): boolean => {
    if (menu.hidden) return false
    menu.hidden = true
    button.setAttribute('aria-expanded', 'false')
    onOpenChange?.(false)
    return true
  }
  button.addEventListener('click', () => (menu.hidden ? open() : close()))
  menu.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-i]')
    const c = b ? list[+b.dataset.i!] : undefined
    if (!c || c === '-') return
    close()
    button.focus()
    c.run()
  })
  menu.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const all = [...menu.querySelectorAll<HTMLButtonElement>('button:not([disabled])')]
    const i = all.indexOf(document.activeElement as HTMLButtonElement)
    all[(i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length]?.focus()
  })
  document.addEventListener('pointerdown', (e) => {
    if (!e.composedPath().includes(menu) && !e.composedPath().includes(button)) close()
  })
  return { close }
}
