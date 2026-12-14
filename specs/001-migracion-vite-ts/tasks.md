# Tareas: Migración de Mesa de luces

**Entrada**: [plan.md](plan.md), [spec.md](spec.md), [data-model.md](data-model.md), [contracts/](contracts/), [research.md](research.md), [quickstart.md](quickstart.md)
**Tests**: sí (FR-009 y principio IV de la constitución): model, storage/migraciones y export.

Formato: `- [ ] Txxx [P] [USn] descripción — ruta`. `[P]` = paralelizable.

## Fase 1: Setup

- [x] T001 Inicializar proyecto Vite + TypeScript vanilla con `package.json` (scripts `dev`, `build`, `build:single`, `test`, `lint`, `preview`) — package.json, index.html, vite.config.ts
- [x] T002 [P] Configurar TypeScript estricto (`strict`, `noUncheckedIndexedAccess`) — tsconfig.json
- [x] T003 [P] Configurar ESLint + Prettier — eslint.config.js, .prettierrc
- [x] T004 [P] Configurar Vitest con entorno jsdom para tests de UI puntuales — vitest.config.ts
- [ ] T005 Instalar dependencias: three, @types/three, jspdf, vite-plugin-pwa, vite-plugin-singlefile, @fontsource/barlow-condensed, @fontsource/jetbrains-mono — package.json
- [x] T006 Crear estructura de carpetas del plan (`src/model`, `src/storage`, `src/catalog`, `src/render3d`, `src/ui`, `src/export`, `src/styles`, `tests/unit`, `tests/fixtures`) — src/, tests/
- [x] T007 Workflow de CI: `npm ci` → `npm test` → `npm run build` → deploy a GitHub Pages en push a `main`; `base: '/mesa-de-luces/'` — .github/workflows/deploy.yml, vite.config.ts

## Fase 2: Fundacional (bloquea todas las historias)

- [x] T008 Tipos del modelo v2: Montaje, Fixture, FixtureType, FixtureState, Scene, Actor, Vec3 según data-model.md (`Montaje.schemaVersion`, `Montaje.stage`, `Montaje.activeScene`, `FixtureState.intensity`, `FixtureState.color`, `FixtureState.beam`, `Fixture.extra`) — src/model/types.ts
- [x] T009 [P] Tabla de tipos de foco (nombre, apertura, intensidad, color por defecto, zonas válidas) portada del legacy `TYPES` y lista de geles `GELS` — src/model/fixture-types.ts
- [x] T010 [P] Catálogo de focos y búsqueda por texto (PAR, LED, perfil, suelo…) portado del legacy — src/catalog/catalog.ts
- [x] T011 Store mínimo: estado, `dispatch`, `subscribe`, selectores — src/model/store.ts
- [x] T012 Acciones puras de data-model.md § Transiciones (addFixture con posiciones por tipo como `addFx` legacy, removeFixture, moveFixture, setFixtureState multi, allOff, add/rename/delete/setActive scene, add/move/remove actor, resizeStage con escalado proporcional, importMontaje) — src/model/actions.ts
- [x] T013 Montaje por defecto equivalente a `seed()` legacy (15 focos, escenas iniciales, 3 personajes) — src/model/seed.ts
- [x] T014 Validador/normalizador de Montaje v2 según data-model.md § Reglas (Scene.states completos, `FixtureState.intensity` 0–100, `FixtureState.color` `#rrggbb`, ids únicos, `Montaje.counters`) — src/model/validate.ts
- [x] T015 [P] Tests de acciones, seed y validador — tests/unit/model.test.ts
- [x] T016 Tokens de diseño "Cabina" (color oscuro y claro, tipografía, espacio, radios, bisel) según contracts/design-tokens.md, fuentes autoalojadas — src/styles/tokens.css, src/styles/fonts.css, src/styles/base.css

**Checkpoint**: modelo y tokens listos; `npm test` en verde.

## Fase 3: US1 — Seguir trabajando igual (P1) 🎯 MVP

**Objetivo**: paridad funcional completa en una app modular.
**Prueba independiente**: quickstart.md escenario 1 frente a `legacy/mesa-de-luces.html`.

- [x] T017 [US1] Escena three.js: renderer, cámara, luces ambiente, suelo, escenario con medidas de `Montaje.stage`, ciclorama, rejilla; `SRGBColorSpace` — src/render3d/scene.ts
- [x] T018 [US1] Controles de cámara: girar, zoom (rueda/pellizco), desplazar (Mayús, clic derecho, dos dedos), vistas Sala/Cenital, botones +/− — src/render3d/camera.ts
- [x] T019 [US1] Focos 3D: cuerpo, SpotLight con intensidad recalibrada para three actual (research.md), cono volumétrico aditivo, etiqueta sprite; reconciliación por id con el store — src/render3d/fixtures.ts
- [x] T020 [P] [US1] Personajes 3D por escena con color y nombre, reconciliados con `Scene.actors` — src/render3d/actors.ts
- [x] T021 [US1] Picking y arrastre: seleccionar foco (Mayús/Ctrl multi), mover personajes, mover punto de mira, soltar desde catálogo sobre zonas resaltadas válidas — src/render3d/interaction.ts
- [x] T022 [US1] Mensaje cuando no hay WebGL — src/render3d/scene.ts
- [x] T023 [US1] Layout principal (barra de menú, vista, barra de escenas, panel lateral; responsive móvil como legacy) — index.html, src/ui/layout.ts, src/styles/layout.css
- [x] T024 [US1] Menú principal y diálogos (ayuda, tamaño de escenario) — src/ui/menu.ts, src/ui/dialogs.ts
- [x] T025 [US1] Barra de escenas: chips, ◀ ▶, flechas de teclado, renombrar, añadir/borrar escena — src/ui/scene-bar.ts
- [x] T026 [US1] Pestaña Focos: lista agrupada por tipo, selección múltiple/todos/ninguno, apagar todos, inspector (encendido, intensidad, color/gel, apertura) — src/ui/panel-fixtures.ts
- [x] T027 [P] [US1] Pestaña Catálogo con búsqueda, arrastrar o pulsar+colocar — src/ui/panel-catalog.ts
- [x] T028 [P] [US1] Pestaña Personajes: añadir, renombrar, color, borrar, posición — src/ui/panel-actors.ts
- [x] T029 [US1] Tema claro/oscuro/sistema, toast, Esc cierra menús y selección — src/ui/theme.ts, src/ui/toast.ts, src/ui/keyboard.ts
- [x] T030 [US1] Arranque: store + seed + render3d + ui cableados — src/main.ts

**Checkpoint**: la app funciona igual que el legacy (sin persistencia aún).

## Fase 4: US7 — Interfaz con oficio (P1)

**Objetivo**: sistema visual "Cabina" aplicado en todas las pantallas.
**Prueba independiente**: quickstart.md escenario 8.

- [x] T031 [US7] Dirección visual detallada con el plugin frontend-design a partir de contracts/design-tokens.md; ajustar tokens — src/styles/tokens.css
- [x] T032 [P] [US7] Componente fader vertical accesible (teclado, táctil, valor mono 0–100 y 0–255) — src/ui/components/fader.ts, src/styles/components/fader.css
- [x] T033 [P] [US7] Botón de mesa con LED y fila de geles — src/ui/components/console-button.ts, src/ui/components/gel-row.ts, src/styles/components/
- [x] T034 [P] [US7] Chips de escena estilo memoria de cue, pestañas serigrafía, toast LCD — src/styles/components/
- [x] T035 [US7] Aplicar componentes en paneles de US1 y revisar estados hover/pulsado/foco — src/ui/*.ts
- [x] T036 [US7] Iconos y favicon propios en SVG (sin emojis) — public/icons/
- [ ] T037 [US7] Revisión con UI Design Review en móvil y escritorio y corrección de hallazgos — src/styles/

## Fase 5: US2 — No perder montajes guardados (P1)

**Objetivo**: guardado automático y migración desde `mesa-luces-v1`.
**Prueba independiente**: quickstart.md escenario 2.

- [x] T038 [P] [US2] Fixtures de test: montajes legacy reales (por defecto, con escenas/personajes, sin `actors`, con campos extra, corrupto) — tests/fixtures/legacy-*.json
- [x] T039 [P] [US2] Tests de migración v1→v2 y de carga/guardado (incluye no borrar clave antigua, almacenamiento lleno, versión futura) — tests/unit/storage.test.ts
- [x] T040 [US2] Migración v1→v2 según data-model.md § Migración (`Fixture.extra` preserva campos desconocidos, actores por defecto si faltan, `Montaje.counters`) — src/storage/migrations.ts
- [x] T041 [US2] Persistencia: carga (clave `mesa-luces`, fallback `mesa-luces-v1`) → migrar → validar; guardado con debounce 300 ms; aviso si falla; nunca borrar `mesa-luces-v1` — src/storage/persistence.ts
- [x] T042 [US2] Integrar persistencia en el arranque y avisar de datos dañados sin perderlos — src/main.ts

## Fase 6: US3 — Exportar/importar JSON (P2)

**Prueba independiente**: quickstart.md escenario 3.

- [x] T043 [P] [US3] Tests de ida y vuelta, import legacy, versión futura y archivo inválido — tests/unit/json.test.ts
- [x] T044 [US3] Exportar/importar JSON según contracts/file-formats.md (reutiliza migrations y validate) — src/export/json.ts
- [x] T045 [US3] Menú: "Copia de seguridad (JSON)" y "Restaurar copia…" con selector de archivo y confirmación — src/ui/menu.ts

## Fase 7: US6 — Exportar hojas de trabajo (P2)

**Prueba independiente**: quickstart.md escenario 4.

- [x] T046 [P] [US6] Tests de CSV: columnas y valores idénticos al `expCSV` legacy para fixture conocido, BOM y comillas — tests/unit/csv.test.ts
- [x] T047 [US6] Exportación CSV según contracts/file-formats.md — src/export/csv.ts
- [x] T048 [US6] Captura de escena a imagen desde render3d (preserveDrawingBuffer temporal) — src/render3d/snapshot.ts
- [x] T049 [US6] Exportación PDF A4 apaisado, una página por escena con imagen y tabla — src/export/pdf.ts
- [ ] T050 [P] [US6] Test de estructura del PDF (nº de páginas = nº de escenas) — tests/unit/pdf.test.ts
- [ ] T051 [US6] Pestaña/menú Exportar conectado a CSV y PDF — src/ui/panel-export.ts

## Fase 8: US4 — Usar desde enlace o instalar (P2)

**Prueba independiente**: quickstart.md escenario 5.

- [x] T052 [US4] Configurar vite-plugin-pwa (manifest en español, iconos, precache completo, autoUpdate) — vite.config.ts, public/manifest
- [x] T053 [US4] Aviso discreto "Nueva versión disponible" y botón Instalar — src/ui/pwa.ts
- [x] T054 [US4] Verificar que no hay peticiones de red en ejecución (FR-011) — vite.config.ts, index.html
- [ ] T055 [US4] Activar GitHub Pages (origen: Actions) y verificar despliegue — .github/workflows/deploy.yml

## Fase 9: US5 — Único archivo (P3)

**Prueba independiente**: quickstart.md escenario 6.

- [x] T056 [US5] Modo de build `single` con vite-plugin-singlefile, sin service worker, fuentes inline — vite.config.ts
- [x] T057 [US5] Publicar `mesa-de-luces.html` como artefacto del workflow y enlazarlo desde la app — .github/workflows/deploy.yml, src/ui/menu.ts

## Fase 10: Pulido

- [x] T058 [P] Fixture de 150 focos/50 escenas y medición de cambio de escena (< 500 ms) — tests/fixtures/big.json, tests/unit/perf.test.ts
- [x] T059 [P] Revisión de accesibilidad (ARIA, foco visible, contraste) — src/ui/
- [x] T060 [P] README con capturas, uso, enlace a Pages y desarrollo — README.md
- [ ] T061 Recorrer quickstart.md completo y marcar paridad — specs/001-migracion-vite-ts/quickstart.md

## Dependencias

- Setup → Fundacional → US1 → (US7, US2, US3, US6 en paralelo) → US4 → US5 → Pulido.
- US3 depende de US2 (migraciones). US6 depende de US1 (snapshot del render).
- US7 puede empezar en cuanto existan los paneles de US1.

## Paralelismo

- Fase 1: T002, T003, T004.
- Fase 2: T009, T010, T015 junto a T011–T014.
- US1: T020, T027, T028 en paralelo tras T017/T023.
- US7: T032, T033, T034.
- US2/US3/US6: los tests (T038, T039, T043, T046) en paralelo antes de implementar.

## Estrategia

1. **MVP** = Fases 1–3 (US1): paridad funcional en la nueva base. Desplegable ya en Pages.
2. Añadir US7 (diseño) y US2 (no perder datos) antes de que nadie más la use.
3. US3, US6, US4, US5 de forma incremental, cada una con commit y despliegue propios.
