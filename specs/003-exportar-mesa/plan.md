# Implementation Plan: Exportar a mesa de luces

**Branch**: `003-exportar-mesa` | **Date**: 2026-12-15 | **Spec**: [spec.md](./spec.md)

## Summary

Cada foco gana un canal de mesa (1–512, único, automático y editable). Desde Exportar se generan tres salidas a partir del montaje, con funciones puras y probadas: archivo de cues USITT ASCII (`.asc`, un cue por escena), hoja de cues en PDF (cues + patch y enfoque) y hoja de cues en CSV. El formato guardado pasa a versión 3 con migración.

## Technical Context

**Language/Version**: TypeScript estricto (sin cambios)

**Primary Dependencies**: Vite, three.js, jsPDF (ya en el proyecto); ninguna nueva

**Storage**: localStorage + JSON exportable; `SCHEMA_VERSION` 2 → 3

**Testing**: Vitest (unitarios de modelo, migración y generadores)

**Target Platform**: navegador (PWA, offline), escritorio y móvil

**Project Type**: aplicación web estática

**Performance Goals**: cada exportación < 2 s con 30 focos y 200 escenas (límites actuales)

**Constraints**: offline; sin dependencia de marca de mesa; archivo USITT solo ASCII, líneas ≤ 80

**Scale/Scope**: máx. 30 focos (`MAX_FIXTURES`), 200 escenas (`IMPORT_LIMITS`)

## Constitution Check

| Principio | Cumple | Nota |
|---|---|---|
| I. Local-first | ✅ | Todo se genera en el navegador y se descarga |
| II. Modelo separado y versionado | ✅ | `channel` en el modelo; versión 3 con migración v2→v3 |
| III. TS estricto y módulos pequeños | ✅ | `src/export/usitt.ts`, `cuesheet.ts`, `src/model/describe.ts` |
| IV. Pruebas | ✅ | Tests de migración, acciones de canal y los tres generadores |
| V. Usable en escenario | ✅ | Campo numérico accesible; opciones con descripción en Exportar y Ctrl+K |

Sin violaciones. Re-evaluado tras el diseño: sin cambios.

## Project Structure

### Documentation (this feature)

```text
specs/003-exportar-mesa/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── usitt-ascii.md
│   └── cuesheet.md
└── tasks.md            # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── model/
│   ├── types.ts          # Fixture.channel, SCHEMA_VERSION = 3
│   ├── actions.ts        # nextChannel, setChannel; addFixture asigna canal
│   ├── validate.ts       # normalizeMontaje valida/repara canales
│   └── describe.ts       # NUEVO: aimText, colorName (compartidos UI/exportación)
├── storage/
│   └── migrations.ts     # v2 → v3
├── export/
│   ├── usitt.ts          # NUEVO: montajeToUsitt(m)
│   ├── cuesheet.ts       # NUEVO: cueSheetCsv(m), cueSheetPdf(m)
│   └── pdf.ts            # estilos compartidos
└── ui/
    ├── commands.ts       # exportar.mesa, exportar.hoja-pdf, exportar.hoja-csv
    └── shell/
        ├── aim-pad.ts    # usa describe.ts
        └── sheets/
            ├── light.ts  # campo «Canal» en Más ajustes; canal junto al nombre
            └── simple.ts # nuevas opciones en Exportar

tests/unit/
├── channel.test.ts       # NUEVO: asignación, edición, migración, reparación
├── usitt.test.ts         # NUEVO
└── cuesheet.test.ts      # NUEVO
```

**Structure Decision**: proyecto único existente; se añaden módulos puros en `model/` y `export/` y se tocan dos hojas de la UI.

## Orden de commits (cada uno deja la app funcionando)

1. Modelo: `channel`, versión 3, migración, acciones y tests.
2. UI: canal visible y editable en la hoja Luz y en el buscador.
3. `usitt.ts` + tests + opción «Archivo de cues para mesa».
4. `describe.ts` (extraído de aim-pad) + `cuesheet.ts` CSV + tests + opción.
5. Hoja de cues PDF + tests + opción.
6. README y ayuda.

## Complexity Tracking

Sin violaciones que justificar.
