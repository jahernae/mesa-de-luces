import { q } from './dom'

export interface Layout {
  menu: HTMLElement
  view: HTMLElement
  bar: HTMLElement
  panel: HTMLElement
}

/** Estructura de la aplicación: menú, vista 3D, barra de escenas y panel lateral. */
export function buildLayout(root: HTMLElement): Layout {
  root.innerHTML = `
    <nav id="mb" class="menubar" aria-label="Menú principal"></nav>
    <main id="view" class="view"></main>
    <div id="bar" class="scenebar"></div>
    <aside id="panel" class="panel" aria-label="Panel de trabajo"></aside>`
  return {
    menu: q(root, '#mb'),
    view: q(root, '#view'),
    bar: q(root, '#bar'),
    panel: q(root, '#panel'),
  }
}
