import { esc } from './dom'

export interface MenuItem {
  label: string
  run: () => void
  /** Atajo que se muestra a la derecha. */
  kbd?: string
  /** Si devuelve `true`, el elemento aparece marcado. */
  checked?: () => boolean
  disabled?: boolean
}

export interface MenuDef {
  title: string
  items: Array<MenuItem | '-'>
}

/** Barra de menús desplegables. Devuelve `close`, que cierra el menú abierto y dice si había alguno. */
export function mountMenu(root: HTMLElement, source: MenuDef[] | (() => MenuDef[])): { close: () => boolean } {
  let open: number | null = null
  let menus: MenuDef[] = []

  const render = (): void => {
    menus = typeof source === 'function' ? source() : source
    root.innerHTML = menus
      .map((m, i) => {
        const items =
          open === i
            ? `<div class="dd" role="menu">` +
              m.items
                .map((it, j) =>
                  it === '-'
                    ? '<hr>'
                    : `<button type="button" role="menuitem" data-i="${i}" data-j="${j}"${it.disabled ? ' disabled' : ''}>` +
                      `${it.checked?.() ? '✓ ' : ''}${esc(it.label)}${it.kbd ? `<kbd>${esc(it.kbd)}</kbd>` : ''}</button>`,
                )
                .join('') +
              `</div>`
            : ''
        return (
          `<div class="mn"><button type="button" class="mt${open === i ? ' on' : ''}" data-menu="${i}" ` +
          `aria-haspopup="menu" aria-expanded="${open === i}">${esc(m.title)}</button>${items}</div>`
        )
      })
      .join('')
  }

  const close = (): boolean => {
    if (open === null) return false
    open = null
    render()
    return true
  }

  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement
    const top = t.closest<HTMLElement>('[data-menu]')
    if (top) {
      const i = +top.dataset.menu!
      open = open === i ? null : i
      render()
      return
    }
    const item = t.closest<HTMLElement>('[data-j]')
    if (item) {
      const def = menus[+item.dataset.i!]?.items[+item.dataset.j!]
      open = null
      render()
      if (def && def !== '-') def.run()
    }
  })
  // Con un menú abierto, pasar el ratón por otro título lo abre.
  root.addEventListener('pointerover', (e) => {
    const top = (e.target as HTMLElement).closest<HTMLElement>('[data-menu]')
    if (top && open !== null && +top.dataset.menu! !== open) {
      open = +top.dataset.menu!
      render()
    }
  })
  // `composedPath` se calcula al lanzar el evento, así que vale aunque el botón pulsado
  // ya se haya sustituido al redibujar el menú.
  document.addEventListener('click', (e) => {
    if (open !== null && !e.composedPath().includes(root)) close()
  })

  render()
  return { close }
}
