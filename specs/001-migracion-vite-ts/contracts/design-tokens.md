# Contrato: sistema visual "Cabina"

Tokens CSS en `src/styles/tokens.css`. Valores iniciales; se afinan en la fase de diseño.

## Color (oscuro, por defecto)
| Token | Uso | Valor |
|-------|-----|-------|
| `--c-bg` | fondo app | `#0e0f11` grafito |
| `--c-panel` | paneles de mesa | `#17191c` |
| `--c-panel-2` | zonas hundidas (faders, listas) | `#101113` |
| `--c-line` | separaciones finas | `#2a2d32` |
| `--c-text` | texto | `#e6e2d8` papel cálido |
| `--c-muted` | serigrafía/etiquetas | `#8b877d` |
| `--c-amber` | selección, activo, foco | `#f0a43a` gel ámbar |
| `--c-led-on` / `--c-led-off` | estados | `#5bd46a` / `#e2493b` |

Tema claro: "hoja de montaje" (papel `#f4f1ea`, tinta `#1c1b19`, mismo ámbar oscurecido `#b26a00`).

## Tipografía
- Etiquetas: grotesca condensada, mayúsculas, `letter-spacing: .08em`, 11–12 px.
- Valores: monoespaciada con cifras tabulares.
- Texto: grotesca condensada 14 px.

## Forma y espacio
- Radios 2–4 px (equipo técnico, no "píldoras").
- Escala de espacio 4/8/12/16/24.
- Sin sombras difusas; profundidad con bordes interiores de 1 px (bisel).

## Componentes
Fader vertical, botón de mesa (con LED), fila de geles, chip de escena (estilo memoria de cue), pestañas tipo serigrafía, toast tipo display LCD.

## Prohibido
Degradados decorativos, sombras grandes y suaves, emojis como iconos, glassmorphism, textos de relleno.
