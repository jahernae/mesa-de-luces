import { setActiveScene } from '../model/actions'
import type { Store } from '../model/store'

/** Tiempos de espera que se ofrecen en Presentar (segundos). */
export const HOLD_OPTIONS = [3, 5, 10, 20, 30] as const
export const HOLD_DEFAULT = 5

export interface Player {
  readonly playing: boolean
  play(): void
  pause(): void
  toggle(): void
}

interface Timers {
  set: (fn: () => void, ms: number) => unknown
  clear: (id: unknown) => void
}

const realTimers: Timers = {
  set: (fn, ms) => window.setTimeout(fn, ms),
  clear: (id) => window.clearTimeout(id as number),
}

/**
 * Reproduce las escenas en orden: cada una se mantiene `hold()` segundos después de su fundido y
 * entra la siguiente. Se detiene en la última, al pausar o si alguien cambia de escena a mano.
 */
export function createPlayer(store: Store, hold: () => number, onState: (playing: boolean) => void, timers: Timers = realTimers): Player {
  let playing = false
  let timer: unknown = null
  /** Escena a la que ha llevado el reproductor; otra distinta = cambio manual. */
  let expected = -1

  const fadeOf = (i: number): number => store.getState().scenes[i]?.fade ?? 0
  const wait = (s: number, fn: () => void): void => {
    timer = timers.set(fn, Math.max(0, s) * 1000)
  }
  const stop = (): void => {
    if (timer !== null) timers.clear(timer)
    timer = null
    if (!playing) return
    playing = false
    onState(false)
  }
  const go = (i: number): void => {
    expected = i
    store.dispatch(setActiveScene(i))
  }
  const step = (): void => {
    const m = store.getState()
    const next = m.activeScene + 1
    if (next >= m.scenes.length) return stop()
    go(next)
    // En la última se para al terminar su fundido; en las demás, se espera también la pausa.
    if (next === m.scenes.length - 1) wait(fadeOf(next), stop)
    else wait(fadeOf(next) + hold(), step)
  }

  store.subscribe((m) => {
    if (playing && m.activeScene !== expected) stop()
  })

  const player: Player = {
    get playing() {
      return playing
    },
    play() {
      if (playing) return
      const m = store.getState()
      if (m.scenes.length < 2) return
      playing = true
      onState(true)
      if (m.activeScene === m.scenes.length - 1) {
        go(0)
        wait(fadeOf(0) + hold(), step)
      } else {
        expected = m.activeScene
        wait(hold(), step)
      }
    },
    pause: stop,
    toggle() {
      if (playing) stop()
      else player.play()
    },
  }
  return player
}
