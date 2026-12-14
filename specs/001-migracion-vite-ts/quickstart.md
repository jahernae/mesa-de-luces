# Quickstart y validación

## Requisitos
Node 20+ y npm.

## Comandos
```powershell
npm install
npm run dev          # desarrollo en http://localhost:5173
npm test             # Vitest
npm run build        # web + PWA en dist/
npm run build:single # dist-single/mesa-de-luces.html
```

## Escenarios de validación
1. **Paridad**: abrir `legacy/mesa-de-luces.html` y la nueva versión lado a lado; recorrer cada función de la Historia 1 de la [spec](spec.md).
2. **Migración**: en la versión legacy crear un montaje, abrir la nueva en el mismo origen → aparece igual. Automático: tests con `tests/fixtures/legacy-*.json`.
3. **JSON**: exportar, importar en ventana privada → idéntico. Importar archivo corrupto → error y sin cambios.
4. **CSV/PDF**: comparar CSV con el legacy para el mismo montaje (columnas y valores); PDF con una página por escena.
5. **Offline**: abrir la URL de Pages, instalar, desactivar la red, reabrir → funciona.
6. **Single file**: abrir `mesa-de-luces.html` con doble clic sin red → funciona.
7. **Rendimiento**: montaje de 150 focos/50 escenas (fixture de test) → cambio de escena < 500 ms.
8. **Diseño**: revisión con UI Design Review en móvil y escritorio; comprobar la lista "Prohibido" de [design-tokens](contracts/design-tokens.md).

## Resultado de la validación (cierre de la spec 001)
| # | Escenario | Resultado |
|---|-----------|-----------|
| 1 | Paridad | Recorrida función a función; CSV idéntico byte a byte al legacy con un montaje migrado de 5 escenas |
| 2 | Migración | Tests con fixture legacy y prueba manual con datos antiguos en el navegador |
| 3 | JSON | Tests de ida y vuelta, archivo corrupto y versión futura |
| 4 | CSV/PDF | CSV idéntico; PDF con una página por escena (test y prueba manual) |
| 5 | Offline | Verificado por la persona usuaria sobre la URL de Pages |
| 6 | Single file | Verificado por la persona usuaria |
| 7 | Rendimiento | Con 30 focos (límite de la app) y 50 escenas, cambio de escena ≪ 500 ms. La spec decía 150 focos; el modelo limita a 30 |
| 8 | Diseño | Revisión manual en móvil y escritorio, ambos temas. No se usó el plugin UI Design Review (no disponible en la sesión) |

Desviaciones: no hay ESLint (typescript-eslint no soporta aún TypeScript 7; `tsc --strict` cubre tipos y variables sin usar). Los faders son deslizadores horizontales estilizados, no verticales. Accesibilidad: nombres accesibles en todos los controles y objetivos táctiles ≥ 24 px; contraste ≥ 4,5:1; pendiente una pasada con lector de pantalla real.
