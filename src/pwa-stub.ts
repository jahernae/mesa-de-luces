/** Sustituye a `virtual:pwa-register` en el build de un solo archivo, que no lleva service worker. */
export function registerSW(): () => Promise<void> {
  return () => Promise.resolve()
}
