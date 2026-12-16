import { describe, expect, it } from 'vitest'
import { setActiveScene, setSceneFade } from '../../src/model/actions'
import { createSeedMontaje } from '../../src/model/seed'
import { createStore } from '../../src/model/store'
import { createPlayer } from '../../src/ui/player'

/** Temporizador manual: avanza el reloj y ejecuta lo que toque. */
function fakeTimers() {
  let now = 0
  let id = 0
  const q = new Map<number, { at: number; fn: () => void }>()
  return {
    set: (fn: () => void, ms: number) => (q.set(++id, { at: now + ms, fn }), id),
    clear: (i: unknown) => void q.delete(i as number),
    advance(ms: number) {
      const end = now + ms
      for (;;) {
        const due = [...q.entries()].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0]
        if (!due) break
        q.delete(due[0])
        now = due[1].at
        due[1].fn()
      }
      now = end
    },
  }
}

function setup() {
  let m = createSeedMontaje() // 4 escenas
  m = setSceneFade(1, 10)(m)
  m = setSceneFade(2, 0)(m)
  m = setSceneFade(3, 2)(m)
  const store = createStore(m)
  const t = fakeTimers()
  const states: boolean[] = []
  const p = createPlayer(
    store,
    () => 5,
    (s) => states.push(s),
    t,
  )
  return { store, t, p, states }
}

describe('reproductor de Presentar', () => {
  it('mantiene la escena, avanza con cada fundido y se para en la última', () => {
    const { store, t, p, states } = setup()
    p.play()
    expect(p.playing).toBe(true)
    t.advance(4999)
    expect(store.getState().activeScene).toBe(0)
    t.advance(1) // 5 s de espera
    expect(store.getState().activeScene).toBe(1)
    t.advance(14999) // fundido 10 + espera 5
    expect(store.getState().activeScene).toBe(1)
    t.advance(1)
    expect(store.getState().activeScene).toBe(2)
    t.advance(5000) // fundido 0 + espera 5
    expect(store.getState().activeScene).toBe(3)
    expect(p.playing).toBe(true)
    t.advance(2000) // fundido de la última
    expect(p.playing).toBe(false)
    expect(states).toEqual([true, false])
  })
  it('desde la última empieza otra vez por la primera', () => {
    const { store, p } = setup()
    store.dispatch(setActiveScene(3))
    p.play()
    expect(store.getState().activeScene).toBe(0)
  })
  it('un cambio manual de escena la detiene', () => {
    const { store, t, p } = setup()
    p.play()
    store.dispatch(setActiveScene(2))
    expect(p.playing).toBe(false)
    t.advance(60000)
    expect(store.getState().activeScene).toBe(2)
  })
  it('pausa y toggle', () => {
    const { store, t, p } = setup()
    p.toggle()
    expect(p.playing).toBe(true)
    p.toggle()
    expect(p.playing).toBe(false)
    t.advance(60000)
    expect(store.getState().activeScene).toBe(0)
  })
})
