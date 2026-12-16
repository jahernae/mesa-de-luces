# Quickstart: validar la exportación MVR

## Automático

```powershell
npm test
npm run build
```

Se espera que `zip.test.ts` y `mvr.test.ts` pasen. Comprueban:
- que el zip se puede leer;
- la conversión de ejes;
- que las matrices son ortonormales y el haz apunta al objetivo;
- que los uuid son estables.

## Manual en la app

1. `npm run dev` y abre el montaje de ejemplo.
2. Activa la escena 1 y ve a Exportar › «Planta de focos (MVR)».
3. Se descarga `planta-de-focos.mvr` y aparece un aviso con el nombre de la escena usada.

## Manual en ETC Nomad (Eos 3.2+)

1. File › Import › My Virtual Rig. Mapea cada tipo con «Map Devices» (por ejemplo S4 Jr, Fresnel, PAR).
2. Se esperan los 15 canales con «Position & Orientation».
3. Importa también `cues-mesa.asc` (spec 003).
4. En Augment3d, GoTo Cue 1: los frontales iluminan el centro y los bañadores de ciclorama apuntan a la tela.
5. Exporta otra vez y vuelve a importar: los focos se actualizan, no se duplican.
6. (P3) Comprueba que aparecen el suelo y el ciclorama.
