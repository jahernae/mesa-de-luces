import { FADE_DEFAULT, defaultState, makeDefaultActors, makeFixture } from './actions'
import { SCHEMA_VERSION, type Fixture, type Montaje, type Scene } from './types'

type Rules = Record<string, { color: string; intensity: number }>

function makeScene(name: string, fixtures: Fixture[], rules: Rules, counters: Montaje['counters']): Scene {
  const states: Scene['states'] = {}
  for (const f of fixtures) {
    const r = rules[f.type]
    const s = defaultState(f, !!r)
    if (r) {
      s.color = r.color
      s.intensity = r.intensity
    }
    states[f.id] = s
  }
  return { name, fade: FADE_DEFAULT, states, actors: makeDefaultActors(counters) }
}

const SEED_TYPES = [
  'frontal',
  'frontal',
  'frontal',
  'contra',
  'contra',
  'contra',
  'lateral',
  'lateral',
  'lateral',
  'lateral',
  'cenital',
  'cenital',
  'ciclorama',
  'ciclorama',
  'ciclorama',
]

/** Montaje inicial: 15 focos y 4 escenas de ejemplo, igual que la versión original. */
export function createSeedMontaje(): Montaje {
  const counters = { fixture: 0, actor: 0 }
  const seen: Record<string, number> = {}
  const fixtures = SEED_TYPES.map((type) => {
    const n = seen[type] ?? 0
    seen[type] = n + 1
    return makeFixture(type, n, 'f' + ++counters.fixture, undefined, counters.fixture)
  })
  const scenes = [
    makeScene(
      '1 · Apertura',
      fixtures,
      { frontal: { color: '#ffd9a0', intensity: 70 }, ciclorama: { color: '#4a7bff', intensity: 60 } },
      counters,
    ),
    makeScene(
      '2 · Noche azul',
      fixtures,
      {
        contra: { color: '#5b8cff', intensity: 75 },
        lateral: { color: '#8a5bff', intensity: 55 },
        ciclorama: { color: '#1d3fb0', intensity: 55 },
      },
      counters,
    ),
    makeScene(
      '3 · Atardecer',
      fixtures,
      {
        frontal: { color: '#ffb066', intensity: 60 },
        lateral: { color: '#ff6a3d', intensity: 70 },
        ciclorama: { color: '#ff5a2a', intensity: 80 },
      },
      counters,
    ),
    makeScene('4 · Foco cenital', fixtures, { cenital: { color: '#ffffff', intensity: 95 } }, counters),
  ]
  return {
    schemaVersion: SCHEMA_VERSION,
    stage: { width: 16, depth: 12.5, height: 10 },
    fixtures,
    scenes,
    activeScene: 0,
    counters,
  }
}
