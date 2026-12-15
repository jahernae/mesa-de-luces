# Tasks: Exportar a mesa de luces

**Input**: [plan.md](./plan.md), [spec.md](./spec.md), [data-model.md](./data-model.md), [contracts/](./contracts/)

## Phase 1: Setup

- [ ] T001 Comprobar que `npm test` y `npm run build` pasan en la rama `003-exportar-mesa` antes de cambiar nada

## Phase 2: Foundational (canal en el modelo — bloquea US1–US3)

- [ ] T002 Añadir `channel` a `Fixture` y subir `SCHEMA_VERSION` a 3 en src/model/types.ts (data-model.md `Fixture.channel`, `Montaje.schemaVersion`)
- [ ] T003 `nextChannel(m)` y `setChannel(id, ch)`; `addFixture` y `makeFixture`/seed asignan canal en src/model/actions.ts y src/model/seed.ts (data-model.md `Fixture.channel`)
- [ ] T004 `normalizeMontaje` acepta v2 y v3 y repara canales ausentes, fuera de rango o repetidos en src/model/validate.ts (data-model.md `Fixture.channel`); `legacyToV2` sigue funcionando en src/storage/migrations.ts
- [ ] T005 [P] Tests de asignación, edición, deshacer, migración v2→v3 y reparación en tests/unit/channel.test.ts; actualizar versión esperada en tests/unit/model.test.ts y tests/unit/storage.test.ts

## Phase 3: User Story 2 — Canal de mesa de cada foco (P1)

**Independent test**: añadir focos → canales 1..N; editar a 10; repetido rechazado con aviso; Ctrl+Z.

- [ ] T006 [US2] Campo «Canal» en Más ajustes y canal junto al nombre en la fila en src/ui/shell/sheets/light.ts, con aviso «El canal X ya es de <foco>»
- [ ] T007 [US2] Mostrar «canal N» en «Elegir foco» del buscador en src/ui/commands.ts

## Phase 4: User Story 1 — Archivo de cues (P1)

**Independent test**: exportar montaje de 3 escenas → 3 `Cue` con niveles correctos.

- [ ] T008 [P] [US1] `montajeToUsitt(m)` según contracts/usitt-ascii.md en src/export/usitt.ts
- [ ] T009 [P] [US1] Tests (orden, niveles, apagados, ASCII, líneas ≤ 80, vacío) en tests/unit/usitt.test.ts
- [ ] T010 [US1] Comando `exportar.mesa` en src/ui/commands.ts y opción en la hoja Exportar src/ui/shell/sheets/simple.ts

## Phase 5: User Story 3 — Hoja de cues (P2)

**Independent test**: PDF con patch y un apartado por cue; CSV abre bien en Excel.

- [ ] T011 [P] [US3] Extraer `aimText` y `colorName` a src/model/describe.ts y usarlos en src/ui/shell/aim-pad.ts
- [ ] T012 [US3] `cueSheetCsv(m)` y `cueSheetPdf(m)` según contracts/cuesheet.md en src/export/cuesheet.ts
- [ ] T013 [P] [US3] Tests en tests/unit/cuesheet.test.ts
- [ ] T014 [US3] Comandos `exportar.hoja-pdf` y `exportar.hoja-csv` en src/ui/commands.ts y hoja Exportar

## Phase 6: Polish

- [ ] T015 README y ayuda (src/ui/dialogs.ts)
- [ ] T016 Validación de quickstart.md en navegador (escritorio y móvil)

## Dependencies

Phase 2 → US2, US1, US3 (independientes entre sí). MVP: Phase 2 + US2 + US1.
