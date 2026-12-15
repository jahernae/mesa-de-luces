# Contrato: archivo de cues USITT ASCII

`montajeToUsitt(m: Montaje): string` — determinista, solo ASCII imprimible + CRLF.

```text
Ident 3:0
Manufacturer Mesa de luces
Console Mesa de luces
! Montaje: <nombre>  Focos: <n>  Escenas: <n>
Clear ALL
Cue 1 1
Text <nombre escena, sin tildes, ≤40>
Up 3
Down 3
Chan 1@70 2@0 3@100 ...
Cue 2 1
...
EndData
```

- Una entrada `Cue N 1` por escena, en orden (N = 1…).
- `Chan` incluye todos los canales del montaje ordenados; se parte en varias líneas `Chan` para no pasar de 80 caracteres.
- Nivel = intensidad entera si el foco está encendido, 0 si está apagado o sin estado.
- Textos: NFD sin diacríticos, caracteres fuera de 0x20–0x7E → espacio, recortados.
- Nombre de archivo: `<slug del montaje>-cues.asc`, tipo `text/plain`.
- Montaje sin focos o sin escenas: no se genera (error con mensaje).
