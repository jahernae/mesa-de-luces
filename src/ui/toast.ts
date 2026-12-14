let timer = 0

/** Aviso breve en la parte inferior de la pantalla. */
export function toast(text: string): void {
  let el = document.querySelector<HTMLDivElement>('#toast')
  if (!el) {
    el = document.createElement('div')
    el.id = 'toast'
    el.setAttribute('role', 'status')
    document.body.appendChild(el)
  }
  el.textContent = text
  el.hidden = false
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    if (el) el.hidden = true
  }, 2600)
}
