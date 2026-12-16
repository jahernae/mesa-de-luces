# Tasks: Exportar planta de focos (MVR)

**Input**: [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/mvr.md](./contracts/mvr.md)

## Phase 1: Foundational

- [x] T001 [P] Escritor zip STORED con CRC32 en src/export/zip.ts
- [x] T002 [P] Tests de zip (cabeceras, CRC, directorio central) en tests/unit/zip.test.ts

## Phase 2: US1 — Planta de focos en MVR (P1) 🎯 MVP

**Test independiente**: exportar, importar en Nomad y ver los focos con su canal y posición.

- [x] T003 [US1] UUID v5 (SHA-1 propio), conversión de ejes y XML (MvrFixture de data-model.md: name, uuid, fixtureId, address, gdtfSpec) en src/export/mvr.ts
- [x] T004 [US1] Tests de XML, ejes, uuid estable y zip legible en tests/unit/mvr.test.ts
- [x] T005 [US1] Comando exportar.mvr («Planta de focos (MVR)», planta-de-focos.mvr) en src/ui/commands.ts
- [x] T006 [US1] Botón en la hoja Exportar en src/ui/shell/sheets/simple.ts y actualizar tests/unit/commands.test.ts si cambia

## Phase 3: US2 — Puntería de la escena activa (P2)

- [x] T007 [US2] Matriz {u}{v}{w}{o} hacia el enfoque de la escena activa (MvrFixture.matrix de data-model.md) en src/export/mvr.ts
- [x] T008 [US2] Tests: ortonormalidad, −w apunta al objetivo, cambia con la escena en tests/unit/mvr.test.ts
- [x] T009 [US2] Aviso con el nombre de la escena usada en src/ui/commands.ts

## Phase 4: US3 — Escenario (P3, condicional)

- [ ] T010 [US3] Suelo y ciclorama en glb (src/export/glb.ts) y SceneObject en src/export/mvr.ts, solo si Augment3d lo muestra — aplazado: fuera de este PR

## Phase 5: Polish

- [x] T011 Sección MVR en README.md
- [x] T012 Validación manual según quickstart.md (app y Nomad)

## Dependencies

T001 → T003 → T005/T006; T007 depende de T003. US3 después de validar US1–US2 en Nomad.
