# Research: Migración de Mesa de luces

## Bundler y lenguaje
- **Decisión**: Vite + TypeScript estricto.
- **Razón**: arranque instantáneo, build estático, ecosistema de plugins (PWA, single file).
- **Alternativas**: HTML sin build (inmantenible), Webpack (más configuración), Parcel (menos plugins).

## Framework de UI
- **Decisión**: ninguno; DOM + CSS propios con pequeñas funciones de render por panel.
- **Razón**: la UI es acotada y el peso está en el 3D; evita dependencias y estética genérica de librerías de componentes.
- **Alternativas**: Lit (válido si la UI crece), React/Vue (sobredimensionado), Tailwind/shadcn (empuja hacia el aspecto genérico).

## three.js r128 → actual
- **Decisión**: última versión por npm con import por módulos.
- **Impactos a cubrir**: luces físicamente correctas por defecto (reajustar intensidades de SpotLight: `intensity` en candelas, `decay=2`), gestión de color `SRGBColorSpace`, `OrbitControls` desde `three/addons` en vez de controles propios si se mantiene el mismo gesto.
- **Alternativas**: quedarse en r128 (sin soporte, sin tipos actuales).

## PDF
- **Decisión**: jspdf por npm, render de cada escena a imagen desde el canvas WebGL (`preserveDrawingBuffer` solo al exportar).

## PWA y single file
- **Decisión**: vite-plugin-pwa (Workbox, `registerType: 'autoUpdate'`, precache de todo) y vite-plugin-singlefile en un modo de build separado sin service worker.
- **Nota**: en `file://` el service worker no aplica; el single file funciona porque todo está inline.

## Tipografía
- **Decisión**: @fontsource, solo pesos usados, `woff2` subset latín. Propuesta: *Barlow Condensed* (etiquetas) + *JetBrains Mono* (valores). Final a validar en la fase de diseño.

## Despliegue
- **Decisión**: GitHub Actions `actions/deploy-pages` en push a `main`, tras `npm test` y `npm run build`. El single file se adjunta como artefacto descargable.

## Migración de datos
- **Decisión**: formato v2 con `schemaVersion`; el legacy (`mesa-luces-v1`, sin versión) se trata como v1. Migraciones encadenadas puras `vN → vN+1`. La clave antigua no se borra.
- **Validación**: validador propio pequeño (sin zod) para mantener el bundle reducido; rechazar versiones futuras.
