import { registerSW } from 'virtual:pwa-register'
import { toast } from './toast'

interface InstallEvent extends Event {
  prompt(): Promise<void>
}

/** Registra el service worker (modo offline) y avisa de versiones nuevas. No hace nada en el build de un solo archivo. */
export function mountPwa(onInstallable: (install: () => void) => void): void {
  if (!('serviceWorker' in navigator)) return
  const update = registerSW({
    onNeedRefresh: () => {
      toast('Nueva versión disponible: se aplicará al recargar')
      update(true).catch(() => undefined)
    },
    onOfflineReady: () => toast('Lista para usarse sin conexión'),
  })
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    const ev = e as InstallEvent
    onInstallable(() => void ev.prompt())
  })
}
