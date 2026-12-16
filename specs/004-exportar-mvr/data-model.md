# Data Model: Exportar planta de focos (MVR)

El modelo guardado no cambia (`SCHEMA_VERSION` = 3). Solo se definen estructuras derivadas para la exportación.

## MvrFixture (derivado, no se guarda)

| Campo | Origen | Regla |
|---|---|---|
| name | `Fixture.name` | XML escapado |
| uuid | UUID v5 de `mesa-luces/<Fixture.id>` | estable; mayúsculas |
| fixtureId | `Fixture.channel` | 1–512 (ya validado en el modelo) |
| address | `Fixture.channel` | universo 1, `break="0"` |
| gdtfSpec | `typeDef(Fixture.type).name` | `Generic@<nombre con _>.gdtf`, solo ASCII |
| matrix | `Fixture.position` + enfoque de la escena activa | ver [contracts/mvr.md](./contracts/mvr.md) |

## Punto de enfoque

`(states[id].target.x, Fixture.target.y, states[id].target.z)` de `scenes[activeScene]`. Si el foco no tiene estado en esa escena, se usa `Fixture.target`.

## Escenario (P3)

Derivado de `Stage { width, depth, height }`: suelo y ciclorama con la misma geometría que `render3d/scene.ts`.
