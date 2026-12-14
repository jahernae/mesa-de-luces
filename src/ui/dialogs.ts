import { resizeStage, STAGE_LIMITS } from '../model/actions'
import type { Store } from '../model/store'
import { q } from './dom'
import { toast } from './toast'

export interface Dialogs {
  openHelp(): void
  openStage(): void
  /** Cierra el diálogo abierto; devuelve `true` si había alguno. */
  close(): boolean
}

/** Diálogos modales: ayuda y tamaño del escenario. */
export function mountDialogs(store: Store): Dialogs {
  const help = document.createElement('div')
  help.className = 'overlay'
  help.hidden = true
  help.innerHTML = `
    <div class="hbox" role="dialog" aria-modal="true" aria-labelledby="help-t">
      <h2 id="help-t">Cómo se usa</h2>
      <ul>
        <li>Arrastra el escenario para girarlo; rueda o pellizco para zoom; Mayús, clic derecho o dos dedos para desplazar.</li>
        <li>Pulsa un foco para ajustar su luz. Con Mayús/Ctrl (o Focos › Selección múltiple) eliges varios.</li>
        <li>En el Catálogo, arrastra un foco a una zona resaltada del escenario.</li>
        <li>En Personajes, arrástralos por el escenario para colocarlos en cada escena.</li>
        <li>Cambia de escena con los botones de escena o las flechas del teclado. Esc cierra menús y selección.</li>
      </ul>
      <div class="row"><button type="button" data-a="close">Cerrar</button></div>
    </div>`

  const [wMin, wMax] = STAGE_LIMITS.width
  const [dMin, dMax] = STAGE_LIMITS.depth
  const [hMin, hMax] = STAGE_LIMITS.height
  const stage = document.createElement('div')
  stage.className = 'overlay'
  stage.hidden = true
  stage.innerHTML = `
    <div class="hbox" role="dialog" aria-modal="true" aria-labelledby="stage-t">
      <h2 id="stage-t">Tamaño del escenario</h2>
      <small>Medidas en metros. Los focos y personajes se reajustan en proporción.</small>
      <div class="dims">
        <label for="dw">Ancho de la boca</label><input id="dw" type="number" min="${wMin}" max="${wMax}" step="0.5">
        <label for="dd">Fondo</label><input id="dd" type="number" min="${dMin}" max="${dMax}" step="0.5">
        <label for="dh">Alto (varas y ciclorama)</label><input id="dh" type="number" min="${hMin}" max="${hMax}" step="0.5">
      </div>
      <div class="row"><button type="button" data-a="apply">Aplicar</button><button type="button" data-a="close">Cancelar</button></div>
    </div>`

  document.body.append(help, stage)
  const dw = q<HTMLInputElement>(stage, '#dw')
  const dd = q<HTMLInputElement>(stage, '#dd')
  const dh = q<HTMLInputElement>(stage, '#dh')

  const close = (): boolean => {
    const was = !help.hidden || !stage.hidden
    help.hidden = stage.hidden = true
    return was
  }

  for (const o of [help, stage]) {
    o.addEventListener('click', (e) => {
      const t = e.target as HTMLElement
      if (t === o || t.closest('[data-a="close"]')) close()
    })
  }
  q(stage, '[data-a="apply"]').addEventListener('click', () => {
    store.dispatch(resizeStage(+dw.value, +dd.value, +dh.value))
    const s = store.getState().stage
    close()
    toast(`Escenario: ${s.width} × ${s.depth} × ${s.height} m`)
  })

  return {
    openHelp() {
      close()
      help.hidden = false
      q(help, 'button').focus()
    },
    openStage() {
      close()
      const s = store.getState().stage
      dw.value = String(s.width)
      dd.value = String(s.depth)
      dh.value = String(s.height)
      stage.hidden = false
      dw.focus()
    },
    close,
  }
}
