# Feature Specification: Exportar a mesa de luces

**Feature Branch**: `003-exportar-mesa`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Exportar las escenas de «Mesa de luces» para pasarlas a la mesa de luces de cualquier teatro sin programar los cues a mano. Canal de mesa por foco (automático y editable, sin repetidos); archivo de cues USITT ASCII (cada escena un cue con el nivel de cada canal); hoja de cues imprimible (PDF) y CSV como respaldo, más hoja de patch y enfoque. Sin depender de una marca de mesa. Color y puntería solo en la documentación. Fuera de alcance: patch por teatro, DMX en directo, cabezas móviles."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Llevar las escenas a la mesa del teatro en un archivo (Priority: P1)

La compañía llega a un teatro cuya mesa no conoce de antemano. Desde Exportar descarga un archivo de cues en el formato estándar de intercambio (USITT ASCII) y se lo da al técnico, que lo importa en la mesa: cada escena del montaje aparece como un cue con su número, su nombre y el nivel de cada canal, sin programarlos a mano.

**Why this priority**: Es el objetivo de la funcionalidad: ahorrar la programación manual de cues en cada teatro.

**Independent Test**: Con un montaje de 3 escenas y 6 focos, exportar el archivo y comprobar que contiene 3 cues en el orden de las escenas, con sus nombres, y para cada uno los 6 canales con el nivel correcto (intensidad si el foco está encendido, 0 si está apagado). Validarlo importándolo en un software de mesa que admita el estándar (o un visor del formato).

**Acceptance Scenarios**:

1. **Given** un montaje con escenas «Apertura», «Duelo» y «Final», **When** el usuario elige «Archivo de cues para mesa» en Exportar, **Then** se descarga un archivo con los cues 1, 2 y 3 con esos nombres.
2. **Given** un foco en el canal 4 encendido al 70 % en la escena 2, **When** se exporta, **Then** el cue 2 tiene el canal 4 a nivel 70.
3. **Given** un foco apagado en una escena, **When** se exporta, **Then** su canal aparece a 0 en ese cue.
4. **Given** un montaje sin focos, **When** el usuario intenta exportar, **Then** se le avisa de que no hay focos que exportar y no se descarga nada.

---

### User Story 2 - Canal de mesa de cada foco (Priority: P1)

Cada foco tiene un número de canal de mesa. Al añadir focos se numeran solos (1, 2, 3…); el usuario puede cambiar el número de cualquiera para que coincida con el patch del teatro. La app no deja dos focos con el mismo canal.

**Why this priority**: Sin canal no hay forma de relacionar los focos del montaje con los de la mesa; es requisito de las demás historias.

**Independent Test**: Añadir 3 focos y ver que tienen los canales 1, 2 y 3; cambiar el 3 al 10 y comprobar que se guarda, se ve en el foco y se exporta con ese número; intentar poner el 1 a un segundo foco y comprobar que no se permite con un aviso claro.

**Acceptance Scenarios**:

1. **Given** un montaje sin focos, **When** se añaden tres focos, **Then** reciben los canales 1, 2 y 3.
2. **Given** focos con canales 1, 2 y 10, **When** se añade otro, **Then** recibe el menor canal libre (3).
3. **Given** un foco con canal 2, **When** el usuario intenta ponerle el canal de otro foco, **Then** se rechaza con un aviso que nombra el foco que ya lo usa, y el valor no cambia.
4. **Given** un montaje guardado antes de esta funcionalidad, **When** se abre o se importa, **Then** sus focos reciben canales 1, 2, 3… en el orden en que están, sin perder nada más.
5. **Given** un cambio de canal, **When** el usuario deshace, **Then** vuelve el canal anterior.

---

### User Story 3 - Hoja de cues y de enfoque para cualquier mesa (Priority: P2)

Si la mesa del teatro no importa archivos, o el técnico prefiere papel, el usuario exporta una hoja de cues imprimible (PDF) y la misma información en CSV para hoja de cálculo. Incluye, por cue, el nivel de cada canal y el color del foco; y una hoja de patch y enfoque por foco: canal, nombre, tipo, posición, a dónde apunta (en palabras), apertura y color.

**Why this priority**: Es el respaldo universal: sirve con cualquier mesa y documenta lo que el archivo no transmite (color y enfoque de focos convencionales).

**Independent Test**: Exportar el PDF y el CSV de un montaje de 3 escenas y comprobar que cada cue lista sus canales con nivel y color, y que la hoja de enfoque tiene una fila por foco con todos sus datos; el CSV se abre en una hoja de cálculo con acentos y columnas correctas.

**Acceptance Scenarios**:

1. **Given** un montaje con escenas y focos, **When** el usuario exporta la hoja de cues en PDF, **Then** obtiene un documento con una sección por cue (número, nombre, canales con nivel y color, solo los focos encendidos destacados) y una hoja de patch y enfoque ordenada por canal.
2. **Given** el mismo montaje, **When** exporta la hoja de cues en CSV, **Then** obtiene un archivo con una fila por cue y canal (cue, nombre del cue, canal, foco, nivel, color) que se abre bien en una hoja de cálculo en español.
3. **Given** un foco que apunta 1,2 m a la izquierda y 1 m hacia el público, **When** se exporta la hoja de enfoque, **Then** la posición aparece en esas mismas palabras.

---

### Edge Cases

- Montaje sin escenas o sin focos: se avisa y no se genera un archivo vacío.
- Nombres de escena o de foco con acentos, comillas, punto y coma o saltos de línea: el archivo de cues y el CSV siguen siendo válidos (se escapan o se sustituyen caracteres que el formato no admite) y los textos se leen bien.
- Nombres de escena muy largos: se recortan en el archivo de cues si el formato limita la longitud; el PDF muestra el nombre completo.
- Canal fuera de rango (0, negativo, decimal o mayor que el máximo admitido): no se acepta.
- Varios focos seleccionados: el canal solo se edita de uno en uno.
- Focos borrados: dejan su canal libre para el siguiente que se añada.
- Escena de un foco sin estado guardado (p. ej. foco añadido después): se exporta a 0.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Cada foco MUST tener un número de canal de mesa, entero entre 1 y 512 (ambos incluidos).
- **FR-002**: Al añadir un foco, la app MUST asignarle el menor canal libre.
- **FR-003**: El usuario MUST poder cambiar el canal de un foco desde su hoja de ajustes; la app MUST rechazar canales repetidos o fuera de rango, explicando el motivo, sin cambiar el valor.
- **FR-004**: El cambio de canal MUST poder deshacerse y rehacerse como cualquier otra acción del montaje.
- **FR-005**: Los montajes guardados o exportados antes de esta funcionalidad MUST abrirse e importarse asignando canales 1, 2, 3… en el orden de los focos, sin perder otros datos.
- **FR-006**: El canal MUST guardarse con el montaje y conservarse al exportar e importar el montaje completo.
- **FR-007**: Exportar MUST ofrecer «Archivo de cues para mesa» que genere un archivo en formato USITT ASCII con un cue por escena, numerados 1, 2, 3… en el orden de las escenas, con el nombre de la escena como etiqueta del cue y el nivel (0–100) de cada canal.
- **FR-008**: El nivel de un canal en un cue MUST ser la intensidad del foco en esa escena si está encendido y 0 si está apagado o no tiene estado.
- **FR-009**: El archivo de cues MUST contener solo caracteres y longitudes que el formato admite; los textos que no lo cumplan se adaptan sin romper el archivo.
- **FR-010**: Exportar MUST ofrecer una hoja de cues en PDF con una sección por cue (número, nombre, canal, foco, nivel, color) y una hoja de patch y enfoque con una fila por foco ordenada por canal (canal, nombre, tipo, posición, a dónde apunta en palabras, apertura, color).
- **FR-011**: Exportar MUST ofrecer la hoja de cues en CSV con una fila por cue y canal (cue, nombre del cue, canal, foco, nivel, color), legible en hojas de cálculo en español (acentos y separador).
- **FR-012**: El canal MUST verse junto al nombre del foco allí donde se elige o ajusta un foco (hoja Luz y buscador de acciones).
- **FR-013**: Las nuevas opciones MUST estar en la herramienta Exportar y en el buscador de acciones, con texto que explique para qué sirve cada una («para importar en la mesa del teatro», «para imprimir o programar a mano»).
- **FR-014**: Todo MUST funcionar sin conexión y con teclado y pantalla táctil, en móvil y escritorio, en español.

### Key Entities

- **Foco**: gana el atributo *canal de mesa* (entero 1–512, único en el montaje).
- **Cue exportado**: corresponde a una escena; tiene número (posición de la escena), etiqueta (nombre de la escena) y un nivel por canal.
- **Hoja de patch y enfoque**: vista derivada por foco (canal, nombre, tipo, posición, puntería, apertura, color); no se guarda.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un montaje de 10 escenas y 20 focos se pasa a una mesa compatible con el estándar sin teclear ningún nivel a mano: el técnico solo importa un archivo.
- **SC-002**: El 100 % de los niveles del archivo coincide con lo que se ve en la app para cada escena y canal (verificado con pruebas automáticas sobre montajes de ejemplo).
- **SC-003**: El archivo de cues generado se importa sin errores en al menos un programa de mesa que admita el estándar.
- **SC-004**: Con la hoja de cues impresa, un técnico puede programar a mano un cue de 20 canales en menos de 2 minutos, sin preguntar nada.
- **SC-005**: Ningún montaje guardado antes de esta funcionalidad deja de abrirse; todos reciben canales válidos y sin repetir.
- **SC-006**: Cada exportación se genera en menos de 2 segundos con el máximo de focos y escenas permitido.

## Assumptions

- Todos los focos son convencionales o LED de un solo canal de intensidad: un foco = un canal. Color, puntería y apertura no se mandan a la mesa; van en la documentación.
- El nivel se expresa en porcentaje 0–100, como en la app; el formato estándar lo admite.
- Los tiempos de fundido de cada cue no existen en el modelo actual; el archivo usa los tiempos por defecto de la mesa (o un valor fijo documentado).
- El canal máximo es 512 (un universo DMX), suficiente para el límite actual de 30 focos.
- La hoja de patch y enfoque reutiliza la exportación a PDF existente y su estilo.
- Fuera de alcance: patch distinto por teatro, dimmers/direcciones DMX distintas del canal, envío DMX en directo, cabezas móviles y parámetros de color en la mesa.
