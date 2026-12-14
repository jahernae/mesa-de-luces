/** Escapa texto para insertarlo en HTML. */
export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

/** `querySelector` que falla con un mensaje claro si falta el elemento. */
export function q<T extends HTMLElement = HTMLElement>(root: ParentNode, selector: string): T {
  const e = root.querySelector<T>(selector)
  if (!e) throw new Error(`Falta el elemento ${selector}`)
  return e
}

/** ¿El evento viene de un campo de texto, desplegable, etc., donde las teclas no deben ser atajos? */
export function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName)
}
