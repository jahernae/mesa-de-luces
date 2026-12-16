# Implementation Plan: Exportar planta de focos (MVR)

**Branch**: `004-exportar-mvr` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

Nueva opción «Planta de focos (MVR)» en Exportar y Ctrl+K. Una función pura convierte el montaje en un `GeneralSceneDescription.xml` (MVR 1.5) con un `Fixture` por foco: nombre, canal como FixtureID y dirección DMX (universo 1), tipo y un uuid estable. La posición y la orientación salen de la escena activa. Un escritor de zip mínimo (método STORED, CRC32 propio) empaqueta el `.mvr` sin dependencias nuevas. La geometría del escenario (P3) se añade como un `.glb` sencillo dentro del zip, solo si se confirma que Augment3d lo muestra. El modelo no cambia.

## Technical Context

**Language/Version**: TypeScript estricto (sin cambios)

**Primary Dependencies**: ninguna nueva (zip y uuid propios)

**Storage**: sin cambios; `SCHEMA_VERSION` sigue en 3

**Testing**: Vitest (XML, matrices, zip legible, uuid estable)

**Target Platform**: navegador (PWA, offline), escritorio y móvil

**Project Type**: aplicación web estática

**Performance Goals**: exportación < 1 s con 30 focos

**Constraints**: offline; MVR 1.5 importable en Eos 3.2+ (probado en Nomad 3.3.11); sin GDTF

**Scale/Scope**: máx. 30 focos (`MAX_FIXTURES`)

## Constitution Check

| Principio | Cumple | Nota |
|---|---|---|
| I. Local-first | ✅ | Se genera en el navegador y se descarga |
| II. Modelo separado y versionado | ✅ | Sin cambios en el modelo ni en el formato guardado |
| III. TS estricto y módulos pequeños | ✅ | `src/export/zip.ts`, `src/export/mvr.ts` (y `glb.ts` si P3 sale adelante) |
| IV. Pruebas | ✅ | Tests de zip, conversión de ejes, matrices, uuid y XML |
| V. Usable en escenario | ✅ | Una opción más en Exportar; aviso con el nombre de la escena usada |

Sin violaciones. Re-evaluado tras el diseño: sin cambios.

## Project Structure

### Documentation (this feature)

```text
specs/004-exportar-mvr/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── mvr.md
└── tasks.md            # /speckit-tasks
```

### Source Code (repository root)

```text
src/export/
├── zip.ts      # NUEVO: crc32, zipStored(files) → Uint8Array
├── mvr.ts      # NUEVO: toMvrPoint, fixtureMatrix, stableUuid, mvrXml(m), montajeToMvr(m)
└── glb.ts      # NUEVO (P3, condicional): suelo y ciclorama como glTF binario
src/ui/
├── commands.ts           # exportar.mvr → planta-de-focos.mvr + aviso con la escena
└── shell/sheets/simple.ts  # botón en Exportar

tests/unit/
├── zip.test.ts   # NUEVO
└── mvr.test.ts   # NUEVO
```

**Structure Decision**: proyecto único existente; módulos puros en `export/` y dos toques en la UI.

## Orden de commits (cada uno deja la app funcionando)

1. `zip.ts` + tests.
2. `mvr.ts` (XML, ejes, matrices, uuid) + tests.
3. Opción en Exportar y Ctrl+K con aviso de la escena usada.
4. Prueba en Nomad (manual) de la puntería; README.
5. (P3) `glb.ts` + escenario en el MVR, solo si Augment3d lo muestra.

## Complexity Tracking

Sin violaciones que justificar.
