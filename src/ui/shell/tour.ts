import { esc } from '../dom'
import { icon2 } from '../icons'

const STEPS: Array<{ title: string; text: string; target: string }> = [
  {
    title: 'Monta el escenario',
    text: 'En «Montar» añades focos desde el catálogo y colocas a los personajes. Arrástralos por el escenario para moverlos.',
    target: '[data-tool="montar"]',
  },
  {
    title: 'Ajusta la luz',
    text: 'Pulsa un foco en el escenario: en la tarjeta que aparece a su lado lo enciendes y cambias su intensidad y color. Cada escena guarda su propia luz.',
    target: '[data-tool="luz"]',
  },
  {
    title: 'Crea escenas y preséntalas',
    text: 'En «Escenas» creas los momentos de la obra; en «Presentar» los pasas uno tras otro. Ctrl+K encuentra cualquier acción y Ctrl+Z deshace.',
    target: '[data-tool="escenas"]',
  },
]

export interface Tour {
  open(): void
  close(): boolean
}

/** Guía de primer uso: 3 pasos sobre el carril, saltable y reabrible desde el menú "más". */
export function mountTour(host: HTMLElement, onDone: () => void): Tour {
  const box = document.createElement('div')
  box.className = 'tour glass'
  box.setAttribute('role', 'dialog')
  box.setAttribute('aria-modal', 'false')
  box.setAttribute('aria-labelledby', 'tour-t')
  box.hidden = true
  host.appendChild(box)
  let step = 0
  let mark: HTMLElement | null = null

  const render = (): void => {
    const s = STEPS[step]!
    box.innerHTML = `
      <p class="mu tour-n">Paso ${step + 1} de ${STEPS.length}</p>
      <h2 id="tour-t">${esc(s.title)}</h2>
      <p>${esc(s.text)}</p>
      <div class="acts">
        <button type="button" class="btn2" data-a="skip">Saltar guía</button>
        <span class="bar-sp"></span>
        ${step > 0 ? `<button type="button" class="ib" data-a="prev" aria-label="Paso anterior">${icon2.prev}</button>` : ''}
        <button type="button" class="btn2 pri" data-a="next">${step === STEPS.length - 1 ? 'Empezar' : 'Siguiente'}</button>
      </div>`
    mark?.classList.remove('tour-mark')
    mark = document.querySelector<HTMLElement>(s.target)
    mark?.classList.add('tour-mark')
    box.querySelector<HTMLButtonElement>('[data-a="next"]')?.focus()
  }
  const close = (): boolean => {
    if (box.hidden) return false
    box.hidden = true
    mark?.classList.remove('tour-mark')
    onDone()
    return true
  }
  box.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (a === 'skip') close()
    else if (a === 'prev') {
      step--
      render()
    } else if (a === 'next') {
      if (step === STEPS.length - 1) close()
      else {
        step++
        render()
      }
    }
  })
  return {
    open() {
      step = 0
      box.hidden = false
      render()
    },
    close,
  }
}
