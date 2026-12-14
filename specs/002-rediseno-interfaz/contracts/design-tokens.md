# Contrato de diseño (spec 002)

Sustituye a `specs/001-migracion-vite-ts/contracts/design-tokens.md` ("Cabina"), que queda como histórico.

## Principios
Claro, tranquilo y actual: el escenario es lo importante, la interfaz se aparta. Superficies planas, esquinas redondeadas, mucho aire, un único acento, movimiento sutil.

## Tokens
| Token | Oscuro | Claro |
|-------|--------|-------|
| `--bg` | `#0d0f13` | `#eef0f4` |
| `--s1` (superficie) | `#171a21` | `#ffffff` |
| `--s2` | `#20242d` | `#f3f4f7` |
| `--s3` | `#2a2f3a` | `#e5e8ee` |
| `--tx` | `#eceef2` | `#14171f` |
| `--mu` (secundario) | `#9097a5` | `#5d6574` |
| `--ac` (acento) | `#ffb23e` | `#2f5bff` |
| `--ac-ink` | `#231500` | `#ffffff` |
| `--ln` (línea) | `#ffffff14` | `#14171f14` |

- **Tipografía**: Inter Variable; 15 px de cuerpo, 13 px para etiquetas secundarias; cifras tabulares en valores; sin mayúsculas forzadas ni espaciado de letras.
- **Radios**: 10 px (controles), 14 px (tarjetas y hojas), 999 px (píldoras, interruptores).
- **Espacio**: escala 4/8/12/16/24 px; hojas con 16–18 px de relleno.
- **Elevación**: una sola sombra suave para elementos flotantes (barra, carril, hojas, diálogos). Ninguna en elementos dentro de ellos.
- **Movimiento**: 150–200 ms con curva `cubic-bezier(.2,0,0,1)`; desactivado con `prefers-reduced-motion`.
- **Objetivos táctiles**: ≥ 24 px (≥ 36 px en el carril y la barra).
- **Contraste**: texto ≥ 4,5:1, controles ≥ 3:1 en ambos temas (a verificar con el script del plan de pruebas).

## Prohibido
Relieves y biseles, bordes de 1 px como separador por defecto, etiquetas en mayúsculas condensadas, degradados decorativos, más de un color de acento, emojis como iconos (se usan SVG de trazo 2 px).
