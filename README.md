# Mesa de luces

Planificador 3D de iluminación escénica: coloca focos de un catálogo de 21 tipos sobre un escenario, ajusta color, intensidad y apertura, guarda varias escenas con personajes y pásalas a la mesa de luces del teatro o expórtalas a PDF o CSV. Funciona sin conexión y sin cuenta: los datos se quedan en tu navegador.

**Pruébala:** https://jahernae.github.io/mesa-de-luces/ (también se instala como app y funciona sin conexión).

![Escenario 3D con los focos encendidos](docs/capturas/escenario.jpg)

| Ajustar un foco                                                        | Escenas con su fundido                                              |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------- |
| ![Hoja Luz con canal, apertura y punto de mira](docs/capturas/luz.jpg) | ![Hoja Escenas con miniaturas y fundido](docs/capturas/escenas.jpg) |
| **Presentar y reproducir la obra**                                     | **Exportar a la mesa de luces**                                     |
| ![Modo Presentar con reproducir](docs/capturas/presentar.jpg)          | ![Opciones de exportación](docs/capturas/exportar.jpg)              |

## Usar la aplicación

- **En línea:** https://jahernae.github.io/mesa-de-luces/.
- **Instalar:** desde Chrome o Edge, menú _Más › Instalar como aplicación_. Después funciona sin conexión.
- **Un solo archivo:** _Más › Descargar versión de un solo archivo_ da un `mesa-de-luces.html` autocontenido que se abre con doble clic.

Manejo básico: el escenario ocupa la pantalla y un carril a la izquierda (abajo en el móvil) abre cinco herramientas:

- **Montar**: «+ Foco» abre la galería del catálogo y «+ Personaje» añade uno. Al pulsar un personaje, la hoja muestra una fila con su nombre, su color y «Quitar»; arrástralo para moverlo.
- **Luz**: al pulsar un foco se abre la hoja Luz en una fila: encendido, intensidad, color y «Quitar»; «Más ajustes» muestra la apertura del haz con un dibujo y un plano visto desde arriba para elegir a dónde apunta. Arrastrando el círculo ámbar del suelo cambias a dónde apunta.
- **Escenas**: tira de miniaturas para crear, duplicar, renombrar y eliminar escenas.
- **Presentar**: pasar escenas a pantalla completa, a mano (← →) o con **Reproducir** (barra espaciadora): cada escena entra con su fundido, se mantiene el tiempo elegido (3–30 s) y pasa a la siguiente hasta la última.
- **Exportar**: archivo de cues para la mesa, hoja de cues (PDF y CSV), PDF con imagen de cada escena, CSV con todos los datos y copia de seguridad.

### Pasar las escenas a la mesa de luces

Cada foco tiene un **canal** (se numeran solos; se cambia en _Luz › Más ajustes › Canal en la mesa_). En _Exportar_:

- **Archivo de cues para la mesa** (`.asc`, estándar USITT ASCII): cada escena es un cue con el nivel de cada canal. Se importa en las mesas que admiten el estándar (por ejemplo ETC Eos/Ion/Element; se puede probar con ETC Nomad, gratuito). Cada cue usa el **fundido** de su escena (_Escenas › Fundido_, 3 s por defecto; 0 = corte seco).
- **Planta de focos para el visualizador** (`.mvr`, estándar My Virtual Rig): cada foco con su nombre, canal, dirección DMX (universo 1, dirección = canal), posición y orientación según la escena activa. En Eos: _File › Import › My Virtual Rig_, y con _Map Devices_ se asigna una vez el modelo real a cada tipo. Junto con el archivo de cues permite ver la obra en el visualizador (Augment3d). Reimportarlo actualiza los mismos focos.
- **Hoja de cues** (PDF para imprimir y CSV): patch y enfoque de cada foco (posición, a dónde apunta, apertura, color) y los niveles de cada cue, para programar a mano cualquier mesa.

El color y la puntería de focos convencionales no se envían a la mesa: van en la hoja.

Arrastra para girar la vista, rueda o pellizco para zoom, Mayús o clic derecho para desplazar. Con un foco o personaje elegido, las **flechas** lo mueven (Mayús: 1 m) y en **Ctrl+K** puedes elegirlo por su nombre. **Ctrl+K** busca cualquier acción, **Ctrl+Z** / **Ctrl+Mayús+Z** deshacen y rehacen, las teclas **1–5** abren las herramientas y **Esc** cierra lo abierto. La primera vez aparece una guía de tres pasos (se puede volver a ver desde _Más_).

### Tus datos

Se guardan solos en el navegador. _Exportar › Copia de seguridad (JSON)_ descarga una copia y _Más › Restaurar copia…_ la recupera, también las de la versión original. Si tenías datos de la versión anterior, se migran automáticamente y los originales no se borran.

## Desarrollo

Requiere Node 22 o superior.

```powershell
npm install
npm run dev            # servidor local en :5173
npm test               # tests (Vitest)
npm run build          # app + PWA en dist/
npm run build:single   # HTML único en dist-single/
```

Estructura: `src/model` (datos y acciones puras), `src/storage` (guardado y migraciones), `src/catalog`, `src/render3d` (three.js), `src/ui` (DOM), `src/export` (JSON, CSV, PDF). El diseño y las decisiones están en `specs/001-migracion-vite-ts/` (migración) `specs/002-rediseno-interfaz/` (interfaz actual) `specs/003-exportar-mesa/` (exportación a mesa) `specs/004-exportar-mvr/` (planta MVR) y `specs/005-fundido-escena/` (fundidos). La versión original se conserva en `legacy/`.

Cada push a `main` pasa tipos, tests y build, y se publica en GitHub Pages (Settings › Pages › origen _GitHub Actions_).

## Licencia

[GPL-3.0](LICENSE). Puedes usar, estudiar, modificar y compartir esta aplicación; si distribuyes una versión modificada, debe seguir siendo libre bajo la misma licencia.
