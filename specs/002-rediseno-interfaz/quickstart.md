# Quickstart y validación

## Comandos
```powershell
npm run dev      # http://localhost:5173/?ui=2 para la interfaz nueva durante la migración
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
