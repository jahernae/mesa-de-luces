# Mesa de luces

Planificador 3D de iluminación escénica: coloca focos de un catálogo de 21 tipos sobre un escenario, ajusta color, intensidad y apertura, guarda varias escenas con personajes y expórtalas a PDF o CSV. Funciona sin conexión y sin cuenta: los datos se quedan en tu navegador.

## Usar la aplicación

- **En línea:** https://jahernae.github.io/mesa-de-luces/ (disponible cuando GitHub Pages esté activado).
- **Instalar:** desde Chrome o Edge, menú *Ayuda › Instalar como aplicación*. Después funciona sin conexión.
- **Un solo archivo:** *Ayuda › Descargar versión de un solo archivo* da un `mesa-de-luces.html` autocontenido que se abre con doble clic.

Manejo básico: arrastra para girar la vista, rueda o pellizco para zoom, Mayús o clic derecho para desplazar. Pulsa un foco para ajustarlo. Catálogo: arrastra un foco a una zona resaltada. Esc cierra menús y selección.

### Tus datos

Se guardan solos en el navegador. *Archivo › Copia de seguridad (JSON)* descarga una copia y *Restaurar copia…* la recupera, también las de la versión original. Si tenías datos de la versión anterior, se migran automáticamente y los originales no se borran.

## Desarrollo

Requiere Node 22 o superior.

```powershell
npm install
npm run dev            # servidor local en :5173
npm test               # tests (Vitest)
npm run build          # app + PWA en dist/
npm run build:single   # HTML único en dist-single/
```

Estructura: `src/model` (datos y acciones puras), `src/storage` (guardado y migraciones), `src/catalog`, `src/render3d` (three.js), `src/ui` (DOM), `src/export` (JSON, CSV, PDF). El diseño y las decisiones están en `specs/001-migracion-vite-ts/`. La versión original se conserva en `legacy/`.

Cada push a `main` pasa tipos, tests y build, y se publica en GitHub Pages (Settings › Pages › origen *GitHub Actions*).
