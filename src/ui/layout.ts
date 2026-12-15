import { q } from './dom'

export interface Layout {
  menu: HTMLElement
  /** Botones rápidos a la derecha del menú: deshacer, rehacer, buscar. */
  quick: HTMLElement
  view: HTMLElement
  bar: HTMLElement
  panel: HTMLElement
}

/** Estructura de la aplicación: menú, vista 3D, barra de escenas y panel lateral. */
export function buildLayout(root: HTMLElement): Layout {
  root.innerHTML = `
    <div class="menubar"><nav id="mb" class="menus" aria-label="Menú principal"></nav><div id="qk" class="quick"></div></div>
    <main id="view" class="view"></main>
    <div id="bar" class="scenebar"></div>
    <aside id="panel" class="panel" aria-label="Panel de trabajo"></aside>`
  return {
    menu: q(root, '#mb'),
    quick: q(root, '#qk'),
    view: q(root, '#view'),
    bar: q(root, '#bar'),
    panel: q(root, '#panel'),
  }
}
