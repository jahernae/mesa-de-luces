# Feature Specification: Exportar planta de focos (MVR)

**Feature Branch**: `004-exportar-mvr`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Exportar la planta de focos (posición, orientación, canal y tipo de cada foco) en formato MVR para que la mesa del teatro y su visualizador 3D (p. ej. Augment3d en ETC Eos/Nomad) muestren los focos colocados y, junto con el archivo de cues, simulen las escenas. Prueba previa con un MVR de ejemplo en ETC Nomad v3.3.11: importa canales, direcciones, posición y orientación correctamente."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Llevar la planta de focos a la mesa y a su visualizador (Priority: P1)

Antes de llegar a un teatro, la compañía exporta la planta de focos en MVR y se la pasa al técnico junto con el archivo de cues. El técnico la importa en la mesa: se crean los focos con su canal, su dirección y su posición y orientación en 3D, y en el visualizador de la mesa ve la obra simulada al lanzar los cues.

**Why this priority**: Es el objetivo de la funcionalidad y el único que aporta valor por sí solo.

**Independent Test**: Exportar el montaje inicial, importarlo en ETC Nomad («Offline w/viz») y comprobar en Augment3d que los 15 focos aparecen en su posición y apuntando donde en la app; importar además el archivo de cues y ver que el cue 1 enciende los focos correctos.

**Acceptance Scenarios**:

1. **Given** un montaje con focos, **When** el usuario elige «Planta de focos (MVR)» en Exportar, **Then** se descarga un archivo `.mvr` con un foco por cada foco del montaje, con su nombre y su canal.
2. **Given** un foco en (x, altura, fondo) de la app, **When** se importa el MVR, **Then** aparece en la misma posición relativa (izquierda/derecha, altura y hacia el público/fondo) y apuntando al mismo punto que en la escena elegida.
3. **Given** el MVR y el archivo de cues del mismo montaje importados en la mesa, **When** se lanza un cue, **Then** se encienden en el visualizador los focos que están encendidos en esa escena.
4. **Given** un montaje sin focos, **When** el usuario intenta exportar, **Then** se le avisa y no se descarga nada.

---

### User Story 2 - Elegir qué escena define la puntería (Priority: P2)

Como en la app cada escena puede apuntar los focos a sitios distintos y en el teatro se enfoca una sola vez, la puntería del MVR sale de la escena activa, y el aviso lo dice («enfoque según “1 · Apertura”»), igual que la hoja de cues.

**Why this priority**: Evita confusión cuando las escenas tienen punterías distintas; sin ello el MVR sigue siendo útil.

**Independent Test**: Cambiar la puntería de un foco en la escena 2, activar la escena 2, exportar y comprobar que la orientación del MVR corresponde a la escena 2 y el aviso lo indica.

**Acceptance Scenarios**:

1. **Given** la escena 2 activa, **When** se exporta, **Then** la orientación de cada foco es la de la escena 2 y el mensaje de confirmación nombra esa escena.

---

### User Story 3 - Ver el escenario en el visualizador (Priority: P3)

El MVR incluye además una geometría sencilla del escenario (suelo y ciclorama con las medidas del montaje), para que en el visualizador los haces tengan dónde caer.

**Why this priority**: Mejora la simulación, pero los focos y los cues ya funcionan sin ella; depende de que la mesa acepte geometría en el MVR (sin verificar).

**Independent Test**: Importar el MVR en Nomad con la opción de escenografía activada y ver el suelo y el ciclorama con las medidas del montaje.

**Acceptance Scenarios**:

1. **Given** un escenario de 16 × 12,5 m, **When** se importa el MVR con escenografía, **Then** el suelo y el ciclorama aparecen con esas medidas y los focos colocados respecto a ellos.

---

### Edge Cases

- Nombres con acentos o caracteres especiales: se conservan en el archivo (texto válido) y se leen bien en la mesa.
- Focos que apuntan justo hacia arriba o hacia abajo: la orientación sigue siendo válida (sin giros extraños).
- Escena activa sin estado para un foco: se usa su punto de mira por defecto.
- Archivos importados dos veces en la mesa: cada foco conserva un identificador estable, para que la mesa lo reconozca como el mismo foco.
- Tipos de foco de la app sin equivalente en la mesa: el técnico los asigna una vez a un perfil de su librería; el archivo usa un nombre de tipo claro por cada tipo de la app.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Exportar MUST ofrecer «Planta de focos (MVR)», que genere un archivo en formato MVR (My Virtual Rig) válido según el estándar abierto.
- **FR-002**: El archivo MUST contener un foco por cada foco del montaje, con: nombre, número de canal (como número de foco), dirección DMX (igual al canal, universo 1), tipo (nombre del tipo de la app) e identificador estable entre exportaciones.
- **FR-003**: Cada foco MUST tener la posición de la app convertida al sistema de coordenadas del formato (milímetros; ejes del estándar), de forma que izquierda/derecha, altura y público/fondo se conserven.
- **FR-004**: Cada foco MUST estar orientado de forma que su haz apunte al punto de mira de la escena activa (o al punto por defecto si no hay estado), a la altura definida para ese foco.
- **FR-005**: Tras exportar, la app MUST indicar qué escena define la puntería.
- **FR-006**: El archivo SHOULD incluir el suelo y el ciclorama del escenario con sus medidas (US3); si la mesa no los admite, el resto del archivo MUST seguir importándose.
- **FR-007**: La opción MUST estar en la herramienta Exportar y en el buscador de acciones, con una descripción que explique para qué sirve («para el visualizador 3D de la mesa»).
- **FR-008**: La exportación MUST funcionar sin conexión, desde escritorio y móvil, sin cambiar el modelo de datos ni las exportaciones existentes.

### Key Entities

- **Foco exportado**: vista derivada de un foco de la app (nombre, canal, tipo, posición, orientación, identificador estable); no se guarda.
- **Escenario exportado** (US3): suelo y ciclorama con las medidas del montaje.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El MVR del montaje inicial se importa sin errores en ETC Nomad y los 15 focos aparecen en Augment3d en su posición, con el canal correcto.
- **SC-002**: En el visualizador, cada foco apunta a su punto de mira con un error menor de 0,5 m sobre el suelo o el ciclorama (comprobado con 3 focos de tipos distintos).
- **SC-003**: Con el MVR y el archivo de cues importados, lanzar cada cue enciende exactamente los focos encendidos en esa escena.
- **SC-004**: Las pruebas automáticas verifican, para montajes de ejemplo, que posición y orientación del archivo corresponden a las de la app (tolerancia 1 mm / 0,5°).
- **SC-005**: El técnico puede dejar la simulación lista (importar 2 archivos y asignar perfiles por tipo) en menos de 10 minutos.

## Assumptions

- Un foco = un canal de intensidad (como en la spec 003); color, apertura y movimiento no se envían.
- El archivo no incluye definiciones GDTF de los focos: la mesa pide asignar cada tipo a un perfil de su librería una vez (comprobado en Nomad: «Map Devices»).
- Se toma como referencia ETC Eos/Nomad (probado); otras mesas y programas que admiten MVR (grandMA3, Capture, Vectorworks…) deberían leerlo, sin verificar.
- Ejes: el estándar MVR usa X a la derecha, Y hacia el fondo y Z hacia arriba, en milímetros; la app usa metros, Y arriba y Z hacia el público.
- Fuera de alcance: definiciones GDTF propias, color o parámetros de cabezas móviles, varas/estructuras como objetos, importar MVR en la app.
