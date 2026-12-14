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
