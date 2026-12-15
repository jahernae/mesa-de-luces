# Contrato: hoja de cues

## CSV — `cueSheetCsv(m: Montaje): string`

UTF-8 con BOM, separador `;`, CRLF, campos entre comillas dobles (se duplican las internas).

Cabecera: `cue;nombre_cue;canal;foco;nivel_pct;encendido;color;color_hex`

Una fila por cue y canal, ordenadas por cue y luego canal. `color` = nombre de gel o vacío.

Archivo: `<slug>-hoja-cues.csv`.

## PDF — `cueSheetPdf(m: Montaje): Blob`

1. Portada breve: nombre del montaje, fecha, nº de focos y escenas, nota de tiempos.
2. **Patch y enfoque**: tabla ordenada por canal (canal, foco, tipo, posición, a dónde apunta, apertura, color).
3. **Cues**: por cada escena, título «Cue N · nombre» y tabla canal / foco / nivel / color; los apagados en gris.

Archivo: `<slug>-hoja-cues.pdf`.

## Interfaz

| Comando (id) | Texto en Exportar | Descripción |
|---|---|---|
| `exportar.mesa` | Archivo de cues para mesa | Para importar en la mesa del teatro (USITT ASCII) |
| `exportar.hoja-pdf` | Hoja de cues (PDF) | Para imprimir o programar a mano |
| `exportar.hoja-csv` | Hoja de cues (CSV) | Para abrir en una hoja de cálculo |
