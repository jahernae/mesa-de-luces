# Mesa de luces — Constitución

## Principios

### I. Funciona sin servidor (local-first)
La app es una aplicación web estática que funciona offline (PWA). Los datos del usuario (escenarios, focos, escenas) viven en el navegador y se pueden exportar/importar como fichero JSON. Ninguna funcionalidad básica depende de un backend.

### II. Modelo de datos separado de la vista
El estado del montaje (escenario, focos, personajes, escenas) es un modelo tipado y serializable, independiente de three.js y del DOM. La escena 3D y la interfaz solo leen y modifican ese modelo. El formato guardado lleva número de versión y migraciones.

### III. TypeScript y módulos pequeños
Código en TypeScript estricto, organizado en módulos por responsabilidad (modelo, catálogo, render 3D, UI, exportación). Sin dependencias por CDN: todo se instala con npm y se empaqueta con Vite.

### IV. Pruebas de la lógica
Toda la lógica de modelo, migraciones y exportación (CSV/PDF) tiene tests unitarios (Vitest). Los cambios que rompan la compatibilidad con ficheros guardados no se aceptan sin migración probada.

### V. Usable en escenario
Interfaz en español, táctil y de teclado, legible en oscuro, utilizable en tablet y móvil. Accesible (etiquetas ARIA, foco visible).

## Flujo de trabajo
Cada cambio se hace con Spec Kit: `/speckit-specify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`, en una rama por funcionalidad y commits pequeños.

**Version**: 1.0.0 | **Ratified**: 2026-12-14 | **Last Amended**: 2026-12-14
