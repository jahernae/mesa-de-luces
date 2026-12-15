/**
 * Botón de color compacto: muestra el color actual y, al pulsarlo, abre una paleta pequeña.
 * Los botones de la paleta llevan `data-a="<acción>"` y `data-c="<color>"`; quien monta la hoja
 * atiende esa acción como antes. La paleta se cierra al elegir, al pulsar fuera o con Esc.
 */
export function colorPopHtml(opts: {
  current: string
  colors: readonly string[]
  action: string
  label: string
  /** Control extra al final de la paleta (p. ej. el selector «Otro color»). */
  extra?: string
}): string {
  const cur = opts.current.toLowerCase()
  return (
    `<div class="cpick"><button type="button" class="cbtn" data-a="cpop" aria-haspopup="true" aria-expanded="false" ` +
    `aria-label="${opts.label}: ${cur}" title="${opts.label}" style="--c:${cur}"><i></i></button>` +
    `<div class="cpop" role="group" aria-label="${opts.label}" hidden>` +
    opts.colors
      .map((c) => {
        const on = c.toLowerCase() === cur
        return `<button type="button" class="gel2${on ? ' on' : ''}" data-a="${opts.action}" data-c="${c}" style="--c:${c}" aria-label="Color ${c}" aria-pressed="${on}"></button>`
      })
      .join('') +
    (opts.extra ?? '') +
    `</div></div>`
  )
}

/** Refleja el color actual en el botón y en la paleta sin redibujar. */
export function syncColorPop(root: ParentNode, current: string): void {
  const cur = current.toLowerCase()
  root.querySelectorAll<HTMLElement>('.cbtn').forEach((b) => b.style.setProperty('--c', cur))
  root.querySelectorAll<HTMLButtonElement>('.cpop .gel2').forEach((b) => {
    const on = b.dataset.c!.toLowerCase() === cur
    b.classList.toggle('on', on)
    b.setAttribute('aria-pressed', String(on))
  })
}

/** Abre y cierra las paletas de una hoja. Se llama una vez por contenedor. */
export function wireColorPops(root: HTMLElement): void {
  const closeAll = (except?: Element | null): void => {
    root.querySelectorAll<HTMLElement>('.cpop:not([hidden])').forEach((p) => {
      if (p === except) return
      p.hidden = true
      p.parentElement?.querySelector('.cbtn')?.setAttribute('aria-expanded', 'false')
    })
  }
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement
    const btn = t.closest<HTMLButtonElement>('.cbtn')
    if (btn) {
      const pop = btn.nextElementSibling as HTMLElement
      const open = pop.hidden
      closeAll()
      pop.hidden = !open
      btn.setAttribute('aria-expanded', String(open))
      if (open) pop.querySelector<HTMLElement>('.gel2.on, .gel2')?.focus()
      return
    }
    // Elegir un color de la paleta la cierra (la acción la atiende la hoja).
    if (t.closest('.cpop .gel2')) {
      const pop = t.closest<HTMLElement>('.cpop')!
      queueMicrotask(() => {
        pop.hidden = true
        pop.parentElement?.querySelector<HTMLElement>('.cbtn')?.setAttribute('aria-expanded', 'false')
      })
    }
  })
  document.addEventListener('pointerdown', (e) => {
    if (!(e.target as Element).closest?.('.cpick')) closeAll()
  })
  // Esc con el teclado dentro de la paleta solo cierra la paleta.
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    const pop = (e.target as Element).closest?.('.cpick')?.querySelector<HTMLElement>('.cpop:not([hidden])')
    if (!pop) return
    e.stopPropagation()
    pop.hidden = true
    const btn = pop.parentElement?.querySelector<HTMLElement>('.cbtn')
    btn?.setAttribute('aria-expanded', 'false')
    btn?.focus()
  })
}
