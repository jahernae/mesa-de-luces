# Mesa de luces

Planificador 3D de iluminación escénica: coloca focos de un catálogo de 21 tipos sobre un escenario, ajusta color, intensidad y apertura, guarda varias escenas con personajes y expórtalas a PDF o CSV. Funciona sin conexión y sin cuenta: los datos se quedan en tu navegador.

## Usar la aplicación

- **En línea:** https://jahernae.github.io/mesa-de-luces/ (disponible cuando GitHub Pages esté activado).
- **Instalar:** desde Chrome o Edge, menú *Más › Instalar como aplicación*. Después funciona sin conexión.
- **Un solo archivo:** *Más › Descargar versión de un solo archivo* da un `mesa-de-luces.html` autocontenido que se abre con doble clic.

Manejo básico: el escenario ocupa la pantalla y un carril a la izquierda (abajo en el móvil) abre cinco herramientas:

- **Montar**: «+ Foco» abre la galería del catálogo y «+ Personaje» añade uno. Al pulsar un personaje, la hoja muestra una fila con su nombre, su color y «Quitar»; arrástralo para moverlo.
- **Luz**: al pulsar un foco se abre la hoja Luz en una fila: encendido, intensidad, color y «Quitar»; «Más ajustes» muestra la apertura del haz con un dibujo y un plano visto desde arriba para elegir a dónde apunta. Arrastrando el círculo ámbar del suelo cambias a dónde apunta.
- **Escenas**: tira de miniaturas para crear, duplicar, renombrar y eliminar escenas.
- **Presentar**: pasar escenas a pantalla completa.
- **Exportar**: PDF, CSV y copia de seguridad.

Arrastra para girar la vista, rueda o pellizco para zoom, Mayús o clic derecho para desplazar. Con un foco o personaje elegido, las **flechas** lo mueven (Mayús: 1 m) y en **Ctrl+K** puedes elegirlo por su nombre. **Ctrl+K** busca cualquier acción, **Ctrl+Z** / **Ctrl+Mayús+Z** deshacen y rehacen, las teclas **1–5** abren las herramientas y **Esc** cierra lo abierto. La primera vez aparece una guía de tres pasos (se puede volver a ver desde *Más*).

### Tus datos

Se guardan solos en el navegador. *Exportar › Copia de seguridad (JSON)* descarga una copia y *Más › Restaurar copia…* la recupera, también las de la versión original. Si tenías datos de la versión anterior, se migran automáticamente y los originales no se borran.

## Desarrollo

Requiere Node 22 o superior.

```powershell
npm install
npm run dev            # servidor local en :5173
npm test               # tests (Vitest)
npm run build          # app + PWA en dist/
npm run build:single   # HTML único en dist-single/
```

Estructura: `src/model` (datos y acciones puras), `src/storage` (guardado y migraciones), `src/catalog`, `src/render3d` (three.js), `src/ui` (DOM), `src/export` (JSON, CSV, PDF). El diseño y las decisiones están en `specs/001-migracion-vite-ts/` (migración) y `specs/002-rediseno-interfaz/` (interfaz actual). La versión original se conserva en `legacy/`.

Cada push a `main` pasa tipos, tests y build, y se publica en GitHub Pages (Settings › Pages › origen *GitHub Actions*).
