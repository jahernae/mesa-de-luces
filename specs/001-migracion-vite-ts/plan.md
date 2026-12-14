# Plan de implementación: Migración de Mesa de luces

**Rama**: `001-migracion-vite-ts` | **Fecha**: 2026-12-14 | **Spec**: [spec.md](spec.md)

## Resumen

Reescribir `legacy/mesa-de-luces.html` como app web estática modular en TypeScript, empaquetada con Vite, con paridad funcional completa, un modelo de datos versionado con migración desde el formato `mesa-luces-v1`, PWA offline, build en un único HTML, despliegue en GitHub Pages y un sistema visual propio inspirado en mesas de luces y cabina técnica.

## Contexto técnico

- **Lenguaje**: TypeScript 5.x, `strict: true`
- **Dependencias principales**: three (última), jspdf, vite, vite-plugin-pwa, vite-plugin-singlefile, @fontsource (tipografías autoalojadas)
- **Almacenamiento**: `localStorage` (clave nueva `mesa-luces`, lee la antigua `mesa-luces-v1`)
- **Tests**: Vitest (+ jsdom donde haga falta), Playwright opcional para humo E2E
- **Plataforma**: navegadores actuales escritorio y móvil
- **Tipo de proyecto**: aplicación web estática de una sola página
- **Rendimiento**: 60 fps en vista 3D con 150 focos; cambio de escena < 500 ms
- **Restricciones**: sin peticiones de red en ejecución; bundle inicial < 1 MB gzip
- **Escala**: hasta ~150 focos, ~50 escenas, ~20 personajes

## Constitution Check

| Principio | Cumplimiento |
|-----------|--------------|
| I. Local-first | ✅ Estática, PWA offline, export/import JSON |
| II. Modelo separado de la vista | ✅ `model/` puro, sin three ni DOM; `render3d/` y `ui/` se suscriben al store |
| III. TypeScript y módulos | ✅ Estricto, todo por npm, sin CDN |
| IV. Pruebas de la lógica | ✅ Vitest para model, storage/migraciones y export; CI bloquea publicación si fallan |
| V. Usable en escenario | ✅ Español, táctil y teclado, oscuro por defecto, ARIA |

Sin violaciones. Re-evaluado tras el diseño: sin cambios.

## Estructura del proyecto

```text
index.html
public/                 iconos PWA, manifest
src/
  main.ts               arranque y cableado
  model/                tipos, store (estado + suscripción), acciones puras, tipos de foco
  storage/              persistencia localStorage, esquema, migraciones (v0 legacy → v2)
  catalog/              catálogo de focos y búsqueda
  render3d/             escena three.js, cámara/controles, focos, personajes, picking, drag&drop
  ui/                   menú, panel (Focos/Catálogo/Personajes/Exportar), barra de escenas, diálogos, toast
  export/               csv.ts, pdf.ts, json.ts (puros, reciben el modelo)
  styles/               tokens.css (diseño), base.css, componentes
tests/                  unit/ (model, storage, export), fixtures/ (montajes legacy reales)
.github/workflows/      deploy.yml (test → build → Pages), release singlefile como artefacto
legacy/                 versión original como referencia
```

**Decisión**: proyecto único; la frontera clave es `model/` (puro, testeable) frente a `render3d/` y `ui/` (efectos).

## Arquitectura

- **Store mínimo propio** (`model/store.ts`): estado inmutable + `dispatch(acción)` + `subscribe`. Sin librería: el estado es pequeño. Facilita deshacer/rehacer más adelante.
- **Render 3D reactivo**: `render3d` reconcilia la escena three con el estado (crea/actualiza/borra objetos por id) en lugar de reconstruir todo.
- **Persistencia**: guardado con debounce (300 ms) tras cada cambio; carga → detectar versión → migrar → validar → hidratar.
- **Builds**: `npm run build` (web+PWA, `base: '/mesa-de-luces/'`) y `npm run build:single` (modo `single`, sin service worker, todo inline).

## Diseño visual (FR-012/013)

Dirección: **"cabina técnica"**. Detalle en [contracts/design-tokens.md](contracts/design-tokens.md).
- Fondo grafito casi negro, superficies como paneles de mesa con separaciones finas y tornillería sutil, no tarjetas flotantes.
- Acento ámbar (gel 2700 K) para selección y activos; LEDs verdes/rojos solo como estado.
- Tipografía: una grotesca condensada para etiquetas en mayúsculas pequeñas (estilo serigrafía de mesa) y una monoespaciada para valores numéricos (niveles, grados, DMX).
- Intensidad con **faders verticales** y valores 0–100 / 0–255 tabulares; selector de color como fila de geles.
- Movimiento contenido: transiciones de 120–180 ms, sin rebotes.
- Se aplicará con el plugin frontend-design y se revisará con UI Design Review antes de cerrar.

## Fases

1. **Esqueleto**: Vite + TS + Vitest + ESLint, CI y Pages con página vacía.
2. **Modelo y migraciones** con tests sobre fixtures del formato legacy.
3. **Render 3D** portado a three actual.
4. **UI** con el sistema visual nuevo, pestaña a pestaña.
5. **Export** CSV/PDF/JSON con tests de paridad frente al legacy.
6. **PWA + single file**, verificación offline.
7. **Revisión de diseño y paridad** con la lista de [quickstart.md](quickstart.md).

## Seguimiento de complejidad

Ninguna desviación que justificar.
