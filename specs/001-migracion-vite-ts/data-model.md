# Modelo de datos

## Formato legacy (v1, clave `mesa-luces-v1`)

```text
{ rig: Fixture[], scenes: Scene[], active: number, uid: number, aid: number, dim: {w,d,h} }
Fixture   = { id:'f<n>', type, name, x, y, z, tx, ty, tz, ...campos opcionales }
Scene     = { name, st: { [fixtureId]: { on, c, i, a, tx, tz } }, actors?: Actor[] }
Actor     = { id:'a<n>', name, x, z, c }
```
Valores por defecto: `dim = {w:16, d:12.5, h:10}`; si falta `actors` se crean 3 personajes por defecto.

## Formato v2 (clave `mesa-luces`)

```ts
interface Montaje {
  schemaVersion: 2
  stage: { width: number; depth: number; height: number }   // metros, > 0
  fixtures: Fixture[]
  scenes: Scene[]          // ≥ 1
  activeScene: number      // índice válido
  counters: { fixture: number; actor: number }
}
interface Fixture {
  id: string; type: FixtureType; name: string
  position: Vec3; target: Vec3
  extra?: Record<string, unknown>   // campos legacy desconocidos, preservados
}
type FixtureType = 'frontal'|'contra'|'lateral'|'cenital'|'ciclorama'|'pie'|'seguidor'
interface FixtureState { on: boolean; color: string /*#rrggbb*/; intensity: number /*0–100*/; beam: number /*grados*/; target: {x:number; z:number} }
interface Scene { name: string; states: Record<string, FixtureState>; actors: Actor[] }
interface Actor { id: string; name: string; position: {x:number; z:number}; color: string }
```

## Reglas de validación
- Cada `scenes[i].states` contiene una entrada por cada fixture (se rellena con el estado por defecto del tipo si falta).
- `intensity` se limita a 0–100; `color` normalizado a `#rrggbb` minúsculas.
- Ids únicos; `counters` ≥ mayor id numérico existente.
- Fixtures y actores fuera del escenario se recolocan dentro al cambiar medidas (escalado proporcional).

## Migración v1 → v2
Renombrado de campos (`rig→fixtures`, `st→states`, `c→color`, `i→intensity`, `a→beam`, `dim→stage`, `uid/aid→counters`), agrupación de `x/y/z` y `tx/ty/tz` en vectores, actores por defecto si faltan, campos no reconocidos a `extra`.

## Transiciones de estado
Acciones puras del store: `addFixture`, `removeFixture`, `moveFixture`, `setFixtureState` (una o varias, escena activa), `allOff`, `addScene`, `renameScene`, `deleteScene`, `setActiveScene`, `addActor`, `moveActor`, `removeActor`, `resizeStage`, `importMontaje`.
