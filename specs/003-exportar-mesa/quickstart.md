# Quickstart: validar «Exportar a mesa de luces»

## Requisitos

`npm install`, `npm run dev` (http://localhost:5173).

## Automático

```powershell
npm test
```

Deben pasar `channel.test.ts`, `usitt.test.ts`, `cuesheet.test.ts` y los existentes (migración v2→v3 incluida).

## Manual

1. **Canales** — Montaje inicial: en Luz → Más ajustes, cada foco muestra su canal (1…N). Cambiar uno a 20: se guarda; Ctrl+Z lo devuelve. Poner el canal de otro foco: aviso «El canal X ya es de <foco>».
2. **Montaje antiguo** — Importar un JSON v2 de `tests/fixtures`: abre con canales 1…N.
3. **Archivo de cues** — Exportar → «Archivo de cues para mesa». Abrir el `.asc` en un editor: un `Cue` por escena con sus `Chan`; comprobar un nivel contra la app. Opcional: importarlo en ETC Nomad (gratuito) y ver los cues.
4. **Hoja de cues** — Exportar PDF y CSV; el CSV se abre en Excel/LibreOffice con acentos y columnas correctas; el PDF tiene patch y un apartado por cue.
5. **Móvil** — Repetir 1 y 3 a 375 px.
