# Implementation Plan: Tiempo de fundido por escena

**Branch**: `005-fundido-escena` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

`Scene.fade` (segundos, de 0 a 300, en décimas) entra en el modelo con valor por defecto 3. `normalizeMontaje` lo rellena si falta. La acción `setSceneFade` lo valida. Hay un campo «Fundido (s)» en la hoja Escenas. Los cues USITT y la hoja de cues usan el fundido de cada escena en lugar de `CUE_FADE_S`.

## Technical Context

TypeScript estricto, Vitest y jsPDF, sin dependencias nuevas. El almacenamiento sigue en `SCHEMA_VERSION` 3 (ver research).

## Constitution Check

| Principio | Cumple | Nota |
|---|---|---|
| I. Local-first | ✅ | Sin cambios |
| II. Modelo versionado | ✅ | El campo es aditivo: v3 sin `fade` carga con 3 s, así que no hace falta subir la versión (research §1) |
| III. Módulos pequeños | ✅ | Cambios en `types`, `validate`, `actions`, `usitt`, `cuesheet` y `scenes.ts` |
| IV. Pruebas | ✅ | Tests de acción, normalización y exportaciones |
| V. Usable en escenario | ✅ | Campo numérico con etiqueta, teclado, deshacer y aviso de rango |

## Source Code

```text
src/model/types.ts        # Scene.fade
src/model/actions.ts      # FADE_DEFAULT, FADE_MAX, parseFade, setSceneFade; addScene('blank') → 3
src/model/seed.ts         # fade en las escenas de ejemplo
src/model/validate.ts     # fade por defecto 3, recorte al rango
src/export/usitt.ts       # Up/Down por escena
src/export/cuesheet.ts    # fundido en el PDF y columna fundido_s en el CSV
src/ui/shell/sheets/scenes.ts  # campo «Fundido (s)»
tests/unit/fade.test.ts   # NUEVO
src/render3d/fixtures.ts  # fadeScenes: transición lineal con la duración del fundido de destino
src/ui/player.ts          # NUEVO: reproducción (espera, fundido, avance, parada) con temporizador inyectable
src/ui/shell/sheets/simple.ts  # Presentar: reproducir/pausa, espera, barra espaciadora
tests/unit/player.test.ts # NUEVO
```

## Commits

1. Modelo, acción y normalización con tests.
2. Exportaciones con tests.
3. Campo en la hoja Escenas y README.
