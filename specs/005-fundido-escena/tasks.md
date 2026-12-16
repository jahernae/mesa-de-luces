# Tasks: Tiempo de fundido por escena

- [x] T001 [US1] Scene.fade (data-model.md Scene.fade) en src/model/types.ts, valores por defecto en src/model/seed.ts y src/model/validate.ts
- [x] T002 [US1] FADE_DEFAULT, FADE_MAX, parseFade, setSceneFade y addScene en src/model/actions.ts
- [x] T003 [US1] Tests de acción y normalización en tests/unit/fade.test.ts
- [x] T004 [US2] Up/Down por escena en src/export/usitt.ts (contracts/exports.md)
- [x] T005 [US2] Fundido en el PDF y columna fundido_s en el CSV en src/export/cuesheet.ts
- [x] T006 [US2] Tests de exportación en tests/unit/fade.test.ts y ajustes en tests/unit/cuesheet.test.ts
- [x] T007 [US1] Campo «Fundido (s)» en src/ui/shell/sheets/scenes.ts
- [x] T008 README y validación según quickstart.md

## US3 — Reproducir en Presentar (P2)

- [x] T009 [US3] Transición lineal con el fundido de destino (fadeScenes) en src/render3d/fixtures.ts y activarla solo en Presentar en src/main.ts
- [x] T010 [US3] Reproductor (espera + fundido, parada en la última, pausa si se cambia a mano) en src/ui/player.ts con tests en tests/unit/player.test.ts
- [x] T011 [US3] Botón Reproducir/Pausa, selector de espera y barra espaciadora en Presentar en src/ui/shell/sheets/simple.ts
