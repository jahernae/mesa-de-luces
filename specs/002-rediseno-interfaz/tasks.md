# Tasks: Rediseño de la interfaz

**Input**: `specs/002-rediseno-interfaz/` (spec.md, plan.md, research.md, data-model.md, contracts/)
**Tests**: se incluyen para la lógica nueva (constitución, principio IV): historial, comandos, miniaturas y preferencias.
**Regla de trabajo**: cada tarea o grupo pequeño es un commit que deja la app funcionando (`npm test && npm run build` en verde), con push a `002-rediseno-interfaz`. La interfaz nueva vive bajo `?ui=2` hasta la fase final.

## Formato: `[ID] [P?] [Story] Descripción — ruta`

---

## Phase 1: Setup

- [x] T001 Instalar `@fontsource-variable/inter` y añadirlo a las fuentes sin retirar aún las antiguas — package.json, src/styles/fonts.css
- [x] T002 [P] Preferencias de interfaz `UiPrefs` (clave `mesa-luces-ui`, valores por defecto, lectura de `mesa-luces-tema`) según data-model.md § Preferencias — src/ui/prefs.ts
- [x] T003 [P] Tests de preferencias: por defecto, valores inválidos, migración del tema antiguo — tests/unit/prefs.test.ts

---

## Phase 2: Foundational (bloquea las historias)

- [x] T004 Tests del historial: deshacer/rehacer, tope 100, agrupación por `group` < 600 ms, rehacer descartado tras cambio nuevo, conserva escena activa, `setActiveScene` no registra, `replaceMontaje` sí — tests/unit/history.test.ts
- [x] T005 Historial según data-model.md § Historial (`History.past`, `History.future`, `History.lastGroup`) — src/model/history.ts
- [x] T006 Integrar el historial en el store: `dispatch(action, { group?, record? })`, `undo()`, `redo()`, `canUndo()`, `canRedo()`; compatibilidad con llamadas actuales — src/model/store.ts
- [x] T007 Marcar navegación de escena como no registrable y agrupar gestos continuos (arrastres 3D, deslizadores) — src/render3d/interaction.ts, src/ui/panel-fixtures.ts, src/ui/panel-actors.ts, src/ui/scene-bar.ts
- [x] T008 Tests del registro de comandos: todo id de contracts/commands.md existe; filtro sin mayúsculas ni tildes; `enabled` respetado — tests/unit/commands.test.ts
- [x] T009 Registro de comandos `Command[]` según data-model.md § Comando y contracts/commands.md; el menú actual se genera desde el registro — src/ui/commands.ts, src/ui/menu.ts
- [x] T010 Atajos globales desde el registro (Ctrl/Cmd+Z, Ctrl+Mayús+Z, Ctrl+Y, Ctrl+K, flechas, Supr, 1–5), ignorados en campos de texto — src/ui/keyboard.ts
- [ ] T011 Nuevos tokens según contracts/design-tokens.md, aplicados a la interfaz actual sin romperla — src/styles/tokens.css, src/styles/base.css

**Checkpoint**: deshacer/rehacer y Ctrl+K funcionan en la interfaz actual; tests en verde.

---

## Phase 3: User Story 3 — Deshacer y rehacer (P1) 🎯

**Independent test**: quickstart § 3.

- [ ] T012 [US3] Botones Deshacer/Rehacer con estado desactivado en la interfaz actual — src/ui/layout.ts, src/main.ts
- [ ] T013 [US3] Limpiar la selección y cerrar inspectores si el foco o personaje seleccionado desaparece tras deshacer — src/ui/ui-state.ts, src/main.ts

---

## Phase 4: User Story 6 — Buscador de acciones (P2)

**Independent test**: quickstart § 6.

- [ ] T014 [US6] Diálogo del buscador: campo, lista filtrada, flechas, Enter, Esc, atajo mostrado, roles ARIA combobox/listbox, foco devuelto — src/ui/shell/palette.ts, src/styles/shell.css
- [ ] T015 [US6] Botón de búsqueda en la barra actual y comando `buscar` — src/ui/layout.ts, src/ui/commands.ts

---

## Phase 5: User Story 1 — Empezar sin aprender la interfaz (P1)

**Independent test**: quickstart § 1, con `?ui=2`.

- [ ] T016 [US1] Armazón nuevo bajo `?ui=2`: escenario a pantalla completa, barra flotante (nombre editable, deshacer/rehacer, buscar, Exportar, "más"), carril y hoja vacía — src/ui/shell/topbar.ts, src/ui/shell/rail.ts, src/ui/shell/sheet.ts, src/main.ts
- [ ] T017 [US1] Carril: 5 herramientas, `aria-current`, cerrar al pulsar la activa o Esc, recordar herramienta en `UiPrefs.tool`; carril inferior en ≤ 700 px — src/ui/shell/rail.ts, src/styles/shell.css
- [ ] T018 [US1] Menú "más" desde los comandos con `menu: true` — src/ui/shell/topbar.ts
- [ ] T019 [US1] Hoja Montar: añadir foco (abre galería), lista compacta de focos y personajes, añadir/quitar personaje — src/ui/shell/sheets/build.ts
- [ ] T020 [US1] Estados vacíos con botón de acción (sin focos, sin personajes, escena sin focos encendidos) — src/ui/shell/sheets/*.ts
- [ ] T021 [US1] Guía de primer uso de 3 pasos, saltable, `UiPrefs.tourSeen`, reabrible con `ayuda.guia` — src/ui/shell/tour.ts

---

## Phase 6: User Story 2 — Ajustar la luz de un foco (P1)

**Independent test**: quickstart § 2.

- [ ] T022 [US2] Hoja Luz: encendido, intensidad y color; "Más ajustes" con apertura, punto de mira, copiar a su tipo y quitar; selección múltiple con contador — src/ui/shell/sheets/light.ts
- [ ] T023 [US2] Seleccionar un foco en el 3D abre la hoja Luz; Esc o pulsar fuera cierra — src/main.ts, src/ui/shell/sheet.ts
- [ ] T024 [US2] En móvil la hoja no tapa el foco seleccionado (altura máxima y desplazamiento de cámara si hace falta) — src/ui/shell/sheet.ts, src/render3d/camera.ts

---

## Phase 7: User Story 5 — Escenas con miniaturas (P2)

**Independent test**: quickstart § 5.

- [ ] T025 [P] [US5] Tests de miniaturas: una mancha por foco encendido con su color, ninguna con focos apagados, personajes presentes, determinista — tests/unit/thumbnails.test.ts
- [ ] T026 [US5] `thumbnailSvg(montaje, i)` según research.md D3 — src/ui/thumbnails.ts
- [ ] T027 [US5] Hoja Escenas: tira de miniaturas con debounce, activa visible, nueva (vacía/copia), duplicar, renombrar, eliminar con confirmación — src/ui/shell/sheets/scenes.ts

---

## Phase 8: User Story 4 — Galería del catálogo (P2)

**Independent test**: quickstart § 4.

- [ ] T028 [US4] Galería: tarjetas grandes con icono, filtros por categoría, búsqueda, colocación por arrastre o toque en zona resaltada, aviso de límite de 30 — src/ui/shell/gallery.ts

---

## Phase 9: User Story 8 — Presentar y Exportar (P3)

**Independent test**: quickstart § 8.

- [ ] T029 [US8] Hoja Presentar: oculta barra y carril, cápsula con anterior/siguiente/pantalla completa/salir, flechas y Esc — src/ui/shell/sheets/present.ts
- [ ] T030 [US8] Hoja Exportar y menú del botón Exportar: PDF, CSV, JSON y restaurar copia — src/ui/shell/sheets/export.ts, src/ui/shell/topbar.ts

---

## Phase 10: User Story 7 — Aspecto actual (P2)

**Independent test**: quickstart § 7.

- [ ] T031 [US7] Iconos SVG de trazo para carril y barra (sin emojis) — src/ui/icons.ts
- [ ] T032 [US7] Pulido visual de hojas, controles (interruptor, deslizador, muestras de color) y movimiento reducido — src/styles/shell.css
- [ ] T033 [US7] Script de contraste de los tokens en ambos temas como test — tests/unit/contrast.test.ts

---

## Phase 11: Polish y retirada de la interfaz antigua

- [ ] T034 La interfaz nueva pasa a ser la predeterminada; se elimina `?ui=2` — src/main.ts
- [ ] T035 Retirar menú, panel con pestañas, barra de escenas antigua, estilos "Cabina" y fuentes Barlow/JetBrains — src/ui/menu.ts, src/ui/panel*.ts, src/ui/scene-bar.ts, src/styles/layout.css, src/styles/components.css, package.json
- [ ] T036 [P] Auditoría de accesibilidad (nombres, objetivos, foco, teclado) en oscuro, claro y móvil — src/ui/shell/
- [ ] T037 [P] Actualizar README y ayuda "Cómo se usa" — README.md, src/ui/dialogs.ts
- [ ] T038 Recorrer quickstart.md completo, comprobar compatibilidad de datos y exportaciones, anotar resultados — specs/002-rediseno-interfaz/quickstart.md

---

## Dependencies

- Setup → Foundational → historias. US3 y US6 se entregan sobre la interfaz actual (no dependen del armazón).
- US1 (T016–T018) es el armazón del que dependen US2, US5, US4, US8.
- US7 se aplica de forma transversal y se cierra antes de la fase final.
- Fase 11 depende de todas.

## Parallel opportunities

- T002/T003 con T004–T006. T025 antes de T026. T036/T037 en paralelo al final.

## Implementation strategy

1. MVP: Fases 1–4 (historial y buscador ya útiles en la interfaz actual).
2. Armazón nuevo (US1) y hoja Luz (US2) bajo `?ui=2` → primera demo de la estructura C.
3. Escenas, galería, presentar/exportar.
4. Pulido y retirada de la interfaz antigua; merge cuando todo el quickstart pase.
