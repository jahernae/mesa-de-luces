# Quickstart y validación

## Comandos
```powershell
npm run dev      # http://localhost:5173/
npm test
npm run build
```

## Escenarios de validación
1. **Primer uso**: borrar `mesa-luces-ui` del almacenamiento y recargar → aparece la guía de 3 pasos; cerrarla; recargar → no vuelve. (US1)
2. **Ajustar un foco**: pulsar un foco → hoja Luz con encendido, intensidad y color; "Más ajustes" muestra el resto. (US2)
3. **Deshacer/rehacer**: hacer 20 cambios variados (arrastres, deslizadores, escenas, tamaño, restaurar copia), deshacer 20 veces → montaje inicial; rehacer 20 → final; recargar tras deshacer → se conserva lo deshecho. Test automático en `tests/unit/history.test.ts`. (US3)
4. **Galería**: Montar → Añadir foco → filtrar, buscar y colocar; con 30 focos avisa del límite. (US4)
5. **Escenas**: las miniaturas reflejan color y posición; editar una la actualiza; eliminar y deshacer la recupera. (US5)
6. **Buscador**: recorrer [contracts/commands.md](contracts/commands.md) y ejecutar cada comando solo desde Ctrl+K. Test: todo id del contrato existe en el registro. (US6)
7. **Diseño**: revisar contra [design-tokens.md](contracts/design-tokens.md) en oscuro, claro y móvil (375 px); contraste, foco visible y movimiento reducido. (US7)
8. **Presentar / Exportar**: exportar PDF, CSV y JSON desde la hoja y desde la barra; los archivos son idénticos a los de la spec 001. (US8)
9. **Compatibilidad**: abrir un montaje guardado con la versión anterior → idéntico; PWA y archivo único siguen funcionando.

## Resultados (2026-12-15)

| # | Resultado | Cómo se comprobó |
|---|-----------|------------------|
| 1 | ✅ | Guía mostrada con `tourSeen` a falso; recorrida y cerrada; no vuelve; se reabre desde ⋯ y Esc la cierra. |
| 2 | ✅ | Hoja Luz al elegir foco; «Más ajustes» con apertura, puntería, copiar y quitar. Además, el punto de mira se arrastra en el escenario (añadido tras pedirlo en la revisión). |
| 3 | ✅ | `tests/unit/history.test.ts` (20 cambios, agrupación, tope 100); en el navegador Ctrl+Z/Y, botones y deslizador agrupado en un paso; el guardado refleja lo deshecho. |
| 4 | ✅ | Filtro por categoría (21 → 4), búsqueda, colocación con un toque en una vara (15 → 16 focos) y contador «n de 30». |
| 5 | ✅ | Miniaturas por escena (`tests/unit/thumbnails.test.ts`); duplicar, eliminar con confirmación y deshacer recupera la escena. |
| 6 | ✅ | Test: todos los ids del contrato existen. En el navegador, 15 comandos ejecutados solo desde Ctrl+K; los que abren archivos o ventanas (exportar, restaurar, instalar, ayuda) se comprobaron desde su botón. |
| 7 | ✅ | `tests/unit/contrast.test.ts` (24 casos, ambos temas); auditoría sin controles sin nombre ni objetivos < 24 px (36 px en carril y barra) en escritorio y 375 px; movimiento reducido vía `--mv`. |
| 8 | ✅ | `src/export`, `src/storage` y el modelo no cambian respecto a `main` (`git diff` vacío): los archivos son los mismos que en la spec 001. |
| 9 | ✅ / ⏳ | Datos guardados se abren igual (mismo almacenamiento y migraciones). Build y archivo único generados; **pendiente de comprobar por la persona usuaria**: PWA instalada y sin conexión en Chrome, y una pasada con lector de pantalla. |

Cambio de alcance anotado: se quitó el volumen de la cabina de control del escenario 3D porque tapaba la escena desde la vista de sala.
