# Contrato: comandos y atajos

Todas las funciones de la spec 001 deben existir como comando (SC-003). `menu` = aparece en el menú "más".

| id | Etiqueta | Grupo | Atajo | menu |
|----|----------|-------|-------|------|
| `historial.deshacer` | Deshacer | Edición | Ctrl+Z | no |
| `historial.rehacer` | Rehacer | Edición | Ctrl+Mayús+Z / Ctrl+Y | no |
| `buscar` | Buscar acción | Ayuda | Ctrl+K | no |
| `exportar.pdf` | Exportar PDF (una página por escena) | Exportar | | no |
| `exportar.csv` | Exportar CSV para mesa u hoja de cálculo | Exportar | | no |
| `exportar.json` | Copia de seguridad (JSON) | Exportar | | no |
| `copia.restaurar` | Restaurar copia… | Exportar | | sí |
| `escena.nueva` | Nueva escena vacía | Escena | | no |
| `escena.duplicar` | Duplicar escena | Escena | | no |
| `escena.eliminar` | Eliminar escena | Escena | | no |
| `escena.anterior` | Escena anterior | Escena | ← | no |
| `escena.siguiente` | Escena siguiente | Escena | → | no |
| `foco.anadir` | Añadir foco… | Focos | | no |
| `foco.seleccionarTodos` | Seleccionar todos | Focos | | no |
| `foco.deseleccionar` | Deseleccionar | Focos | Esc | no |
| `foco.multiple` | Selección múltiple | Focos | | no |
| `foco.apagarTodos` | Apagar todos los focos | Focos | | no |
| `foco.quitar` | Quitar focos seleccionados | Focos | Supr | no |
| `personaje.anadir` | Añadir personaje | Personajes | | no |
| `personaje.quitar` | Quitar personaje seleccionado | Personajes | | no |
| `ver.escenario` | Tamaño del escenario… | Ver | | sí |
| `ver.acercar` / `ver.alejar` | Acercar / Alejar | Ver | + / − | no |
| `ver.sala` / `ver.cenital` / `ver.lateral` | Vista desde sala / cenital / lateral | Ver | | no |
| `ver.luzSala` | Encender / apagar luz de sala | Ver | | no |
| `tema.oscuro` / `tema.claro` / `tema.sistema` | Tema … | Ver | | sí |
| `herramienta.montar` … `herramienta.exportar` | Ir a Montar / Luz / Escenas / Presentar / Exportar | Ir a | 1–5 | no |
| `app.instalar` | Instalar como aplicación | Ayuda | | sí |
| `app.unArchivo` | Descargar versión de un solo archivo | Ayuda | | sí |
| `ayuda.uso` | Cómo se usa | Ayuda | | sí |
| `ayuda.guia` | Ver la guía de primer uso | Ayuda | | sí |

Reglas: los atajos de una sola tecla no se activan con el foco en un campo de texto; en macOS `Ctrl` se interpreta como `Cmd`.
