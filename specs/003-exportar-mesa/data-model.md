# Data Model: Exportar a mesa de luces

## Fixture (cambia)

| Campo | Tipo | Regla |
|---|---|---|
| `channel` | entero | **Nuevo, obligatorio.** 1 ≤ channel ≤ 512; único entre los focos del montaje |

Resto de campos sin cambios (ver `src/model/types.ts`).

### Reglas

- **Alta** (`addFixture`): `channel = nextChannel(m)` = menor entero ≥ 1 que no use ningún foco.
- **Edición** (`setChannel(id, ch)`): si `ch` no es entero en rango o lo usa otro foco, la acción devuelve el montaje sin cambios. Es deshacible.
- **Baja**: el canal queda libre.
- **Normalización** (`normalizeMontaje`, al cargar/importar): canales ausentes, no enteros, fuera de rango o repetidos se reasignan en orden de `fixtures` al menor libre; los válidos se conservan.

## Montaje

| Campo | Cambio |
|---|---|
| `schemaVersion` | 2 → **3** |

### Migración v2 → v3

Para cada foco en orden: `channel = índice + 1`. Nada más cambia. Los archivos v3 abiertos en una versión antigua de la app muestran el aviso existente de «montaje más nuevo».

## Vistas derivadas (no se guardan)

- **Cue exportado**: `{ number: índice de escena + 1, label: nombre de escena, levels: Map<channel, 0–100> }`, nivel = `on ? intensity : 0` (0 si no hay estado).
- **Fila de patch y enfoque**: canal, nombre, tipo (`typeDef(type).name`), posición (x, y, z m), puntería en palabras (`aimText`), apertura (°), color (nombre de gel si coincide + `#hex`). Se toma el estado de la escena activa para puntería, apertura y color, indicando la escena.
