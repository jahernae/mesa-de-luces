# Feature Specification: Rediseño de la interfaz

**Feature Branch**: `002-rediseno-interfaz`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Rediseñar la interfaz de Mesa de luces para que sea intuitiva y de aspecto actual, sin perder ninguna función existente: barra superior mínima, tres modos orientados a tareas, tarjeta contextual al seleccionar un foco, catálogo como galería, escenas como tira de miniaturas, deshacer/rehacer, buscador de acciones, guía de primer uso y estilo visual actual."

## Contexto

La spec 001 migró la aplicación sin perder funciones, pero su interfaz conserva el patrón de programa de escritorio: seis menús desplegables, un panel lateral con tres pestañas, listas largas y un inspector con todos los controles a la vez, con un estilo retro. Esta spec rediseña **solo la capa de interfaz**. No cambia el modelo de datos, el guardado, las migraciones ni las exportaciones.

## Decisión de diseño

Tras comparar tres maquetas (`mockup/`), se elige la **opción C: carril de herramientas y hojas inferiores**. El escenario ocupa toda la pantalla; un carril lateral lleva las herramientas (Montar, Luz, Escenas, Presentar, Exportar) y cada una abre una hoja desde la parte inferior. En móvil el carril pasa a la parte inferior. Los temas claro y oscuro se mantienen. Lo descrito en las historias como "tarjeta contextual", "tira de miniaturas" o "modos" se materializa como hojas del carril; las funciones no cambian.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Empezar a trabajar sin aprender la interfaz (Priority: P1)

Una persona que abre la aplicación por primera vez entiende qué puede hacer y por dónde empezar, sin leer ayuda. Ve tres modos con nombre de tarea y una guía breve; el escenario es el protagonista y solo hay a la vista lo necesario para el modo actual.

**Why this priority**: es la queja principal ("no lo veo nada intuitivo"). Sin esto el resto del rediseño no resuelve el problema.

**Independent Test**: dar la aplicación a alguien que no la conoce y pedirle que coloque un foco, lo encienda con un color y pase a otra escena, sin explicaciones. Se mide el tiempo y los bloqueos.

**Acceptance Scenarios**:

1. **Given** una primera visita, **When** se abre la aplicación, **Then** aparece una guía de 3 pasos que se puede saltar y no vuelve a salir una vez cerrada, y puede reabrirse desde el menú "más".
2. **Given** cualquier momento de uso, **When** se mira la pantalla, **Then** hay tres modos visibles (Montar, Iluminar, Presentar) y el modo activo está claramente marcado.
3. **Given** un montaje sin focos o una escena sin personajes, **When** se muestra el modo correspondiente, **Then** se ve un mensaje que indica el siguiente paso con un botón de acción.
4. **Given** el modo Montar, **When** se observa la pantalla, **Then** no se muestran controles de color, intensidad ni exportación.

---

### User Story 2 - Ajustar la luz de un foco con lo básico a mano (Priority: P1)

Al tocar un foco en el escenario aparece junto a él una tarjeta con lo más usado: encendido, intensidad y color. Los ajustes avanzados (apertura del haz, hacia dónde apunta, copiar a todos los de su tipo, quitar) están tras "Más ajustes".

**Why this priority**: es la acción más repetida de la aplicación; hoy exige recorrer un inspector largo.

**Independent Test**: seleccionar un foco, cambiar color e intensidad sin abrir "Más ajustes", y comprobar que el escenario responde al instante.

**Acceptance Scenarios**:

1. **Given** un foco sin seleccionar, **When** se pulsa en el escenario, **Then** se selecciona y aparece su tarjeta con encendido, intensidad y color.
2. **Given** la tarjeta abierta, **When** se pulsa "Más ajustes", **Then** aparecen apertura, punto de mira, "copiar a todos los de su tipo" y "quitar foco".
3. **Given** varios focos seleccionados, **When** se cambia un valor, **Then** se aplica a todos y la tarjeta indica cuántos hay.
4. **Given** un móvil, **When** se selecciona un foco, **Then** los mismos controles aparecen en un panel que se desliza desde abajo sin tapar el foco seleccionado.
5. **Given** la tarjeta abierta, **When** se pulsa Esc o fuera de ella, **Then** se cierra.

---

### User Story 3 - Deshacer y rehacer (Priority: P1)

Cualquier cambio en el montaje (colocar, mover o quitar focos y personajes, cambiar luz, escenas, tamaño del escenario, restaurar una copia) se puede deshacer y rehacer, para probar sin miedo.

**Why this priority**: hoy no existe y es el mayor freno a experimentar; también hace seguro todo el rediseño.

**Independent Test**: realizar 10 cambios variados, deshacerlos todos y comprobar que el montaje vuelve al inicial; rehacerlos y comprobar que vuelve al final.

**Acceptance Scenarios**:

1. **Given** un cambio reciente, **When** se pulsa Ctrl+Z o el botón Deshacer, **Then** el montaje vuelve al estado anterior.
2. **Given** un cambio deshecho, **When** se pulsa Ctrl+Mayús+Z, Ctrl+Y o el botón Rehacer, **Then** se reaplica.
3. **Given** un cambio deshecho, **When** se hace un cambio nuevo, **Then** el historial de rehacer se descarta.
4. **Given** el arrastre de un foco o un deslizador, **When** termina el gesto, **Then** cuenta como un único paso, no uno por movimiento.
5. **Given** que no hay nada que deshacer o rehacer, **When** se mira la barra, **Then** el botón correspondiente aparece desactivado.
6. **Given** un cambio deshecho, **When** se recarga la página, **Then** el montaje guardado es el del estado deshecho.

---

### User Story 4 - Elegir un foco de una galería visual (Priority: P2)

Un botón "Añadir foco" abre una galería de tarjetas grandes con la imagen, nombre y descripción de cada foco, con filtros por categoría y búsqueda. Desde ahí se coloca arrastrando al escenario o pulsando una zona resaltada.

**Why this priority**: sustituye una lista larga por algo reconocible a golpe de vista, pero el montaje ya es posible con el catálogo actual.

**Independent Test**: abrir la galería, filtrar por una categoría, elegir un foco y colocarlo en una zona válida.

**Acceptance Scenarios**:

1. **Given** el modo Montar, **When** se pulsa "Añadir foco", **Then** se abre la galería con todos los tipos agrupados o filtrables por categoría.
2. **Given** la galería, **When** se escribe en el buscador, **Then** solo quedan los focos que coinciden.
3. **Given** un foco elegido, **When** se suelta sobre una zona resaltada válida, **Then** se coloca y la galería se cierra.
4. **Given** un foco elegido, **When** se suelta en una zona no válida, **Then** no se coloca y se explica por qué.
5. **Given** que se ha alcanzado el máximo de focos, **When** se pulsa "Añadir foco", **Then** se informa del límite en lugar de abrir la galería.

---

### User Story 5 - Moverse entre escenas con miniaturas (Priority: P2)

Las escenas se muestran como una tira de miniaturas con la captura de cada una, su número y su nombre. Se cambia, añade, duplica, renombra y elimina desde ahí. En el modo Presentar se pasa de escena con flechas o con la tira.

**Why this priority**: reconocer una escena por su imagen es mucho más rápido que por su nombre.

**Independent Test**: con 4 escenas, identificar y abrir la tercera solo por su miniatura; modificarla y comprobar que su miniatura se actualiza.

**Acceptance Scenarios**:

1. **Given** el montaje, **When** se mira la tira, **Then** cada escena tiene una miniatura que refleja su iluminación y su disposición de personajes.
2. **Given** una escena modificada, **When** pasan unos instantes sin cambios, **Then** su miniatura se actualiza.
3. **Given** la tira, **When** se pulsa "Nueva escena", **Then** se ofrece escena vacía o copia de la actual.
4. **Given** que se elimina una escena, **When** se confirma, **Then** desaparece, y la acción se puede deshacer. Nunca queda el montaje sin escenas.
5. **Given** un número alto de escenas, **When** no caben, **Then** la tira se desplaza y la escena activa siempre queda visible.

---

### User Story 6 - Encontrar cualquier opción sin buscarla (Priority: P2)

Con Ctrl+K (o un botón de búsqueda) se abre un buscador de acciones: escribir "exportar", "tema" o "tamaño" lista las acciones coincidentes, con su atajo si lo tienen, y Enter ejecuta la elegida. Todas las funciones que antes estaban en los menús siguen alcanzables.

**Why this priority**: permite quitar los menús sin perder ninguna opción.

**Independent Test**: recorrer la lista de funciones de la aplicación original (menús de la spec 001) y ejecutar cada una solo desde el buscador.

**Acceptance Scenarios**:

1. **Given** cualquier pantalla, **When** se pulsa Ctrl+K, **Then** se abre el buscador con el foco en el campo.
2. **Given** el buscador abierto, **When** se escribe parte del nombre de una acción, **Then** se filtra sin distinguir mayúsculas ni tildes.
3. **Given** una acción elegida con flechas y Enter, **When** se ejecuta, **Then** el buscador se cierra y la acción se realiza.
4. **Given** el buscador, **When** se pulsa Esc, **Then** se cierra sin hacer nada.
5. **Given** una acción que no aplica ahora (p. ej. "quitar foco" sin selección), **When** se lista, **Then** aparece desactivada o se omite.

---

### User Story 7 - Aspecto actual y coherente (Priority: P2)

La interfaz usa tipografía sans moderna, esquinas redondeadas, superficies suaves sin relieve, más espacio entre elementos, un único color de acento y animaciones sutiles, en tema claro y oscuro. Sustituye la identidad "Cabina" de la spec 001.

**Why this priority**: es la segunda queja ("parece de los 90"), pero depende de la estructura nueva.

**Independent Test**: comparar capturas antes y después con la lista de elementos prohibidos del nuevo contrato de diseño, y revisar contraste, foco visible y movimiento reducido.

**Acceptance Scenarios**:

1. **Given** cualquier pantalla, **When** se revisa contra el contrato de diseño, **Then** no hay relieves, bordes de 1 px por defecto ni etiquetas en mayúsculas condensadas.
2. **Given** los temas claro, oscuro y del sistema, **When** se usa la aplicación, **Then** el texto cumple contraste 4,5:1 y los controles 3:1.
3. **Given** un sistema con "reducir movimiento", **When** se usa la aplicación, **Then** no hay animaciones que no sean imprescindibles.
4. **Given** una navegación solo con teclado, **When** se recorre la interfaz, **Then** todo es alcanzable y el foco siempre es visible.

---

### User Story 8 - Barra superior mínima y modo Presentar (Priority: P3)

La barra superior solo tiene el nombre del montaje (editable), Deshacer, Rehacer, Exportar (PDF, CSV, copia JSON) y un menú "más" (restaurar copia, tamaño del escenario, tema, instalar, versión de un archivo, ayuda y guía). El modo Presentar oculta las herramientas de edición para pasar escenas a pantalla casi completa.

**Why this priority**: completa el orden de la pantalla, pero se apoya en las historias anteriores.

**Independent Test**: exportar PDF y CSV desde un solo clic en Exportar, y pasar las escenas en modo Presentar sin ver controles de edición.

**Acceptance Scenarios**:

1. **Given** cualquier modo, **When** se pulsa Exportar, **Then** aparecen PDF, CSV y copia JSON, con los mismos resultados que antes.
2. **Given** el modo Presentar, **When** se pulsa una flecha del teclado, **Then** cambia de escena sin controles de edición visibles.
3. **Given** el menú "más", **When** se abre, **Then** contiene todas las acciones del antiguo menú que no están en la barra.

---

### Edge Cases

- ¿Qué pasa con un foco seleccionado que se elimina desde el buscador o con deshacer? La tarjeta se cierra y la selección se limpia.
- ¿Y si se deshace tras restaurar una copia de seguridad? Vuelve al montaje anterior completo.
- ¿Qué ocurre con pantallas muy estrechas o muy bajas? La tarjeta y los paneles no tapan el escenario ni salen de la pantalla; si no cabe, se desplazan.
- ¿Qué pasa al arrastrar sobre una zona del escenario con la tarjeta abierta? La tarjeta no interfiere con el gesto y se aparta o cierra.
- ¿Qué pasa con las miniaturas si el navegador no puede mostrar 3D? Se muestra un marcador con el número de la escena y todo lo demás sigue funcionando.
- ¿Qué pasa si hay cientos de pasos en el historial? Se conserva un máximo razonable, descartando los más antiguos sin avisar de errores.
- ¿Qué ocurre con datos y exportaciones existentes? No cambian: un montaje guardado antes del rediseño se abre igual.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La aplicación MUST mantener todas las funciones existentes de la spec 001; cada una MUST seguir alcanzable desde la interfaz nueva.
- **FR-002**: La barra de menús actual MUST sustituirse por una barra superior con nombre del montaje editable, Deshacer, Rehacer, buscar y un menú "más". (Exportar se quitó de la barra tras la revisión: ya está en el carril y aparecía duplicado.)
- **FR-003**: La interfaz MUST ofrecer un carril de herramientas (Montar, Luz, Escenas, Presentar, Exportar) cuyas hojas inferiores muestran solo los controles de la herramienta activa; la herramienta activa MUST recordarse al recargar y la hoja MUST poder cerrarse para ver el escenario completo.
- **FR-004**: Al seleccionar uno o varios focos MUST aparecer una tarjeta contextual con encendido, intensidad y color, y una opción "Más ajustes" con el resto de controles; en pantallas estrechas MUST ser un panel inferior deslizante.
- **FR-005**: Añadir un foco MUST hacerse desde una galería con tarjetas visuales, filtros por categoría y búsqueda, con colocación por arrastre o por toque en una zona resaltada, respetando el límite de focos.
- **FR-006**: Las escenas MUST mostrarse como tira de miniaturas actualizadas tras los cambios, con acciones de nueva, duplicar, renombrar y eliminar (con confirmación).
- **FR-007**: Todas las acciones que modifican el montaje MUST poder deshacerse y rehacerse, con atajos de teclado y botones; un gesto continuo MUST contar como un solo paso.
- **FR-008**: El historial de deshacer MUST no persistirse entre sesiones; el montaje guardado MUST reflejar siempre el estado actual.
- **FR-009**: Un buscador de acciones (Ctrl+K) MUST listar todas las acciones de la aplicación con búsqueda insensible a mayúsculas y tildes, y ejecutarlas con teclado.
- **FR-010**: En la primera visita MUST mostrarse una guía de 3 pasos saltable, recordando que ya se vio, reabrible desde "más".
- **FR-011**: Los estados vacíos (sin focos, sin personajes, escena sin focos encendidos) MUST explicar el siguiente paso con un botón de acción.
- **FR-012**: El estilo visual MUST seguir un nuevo contrato de diseño (tipografía sans, esquinas redondeadas, superficies sin relieve, un único acento, animaciones sutiles) que sustituye al de la spec 001, con temas claro, oscuro y del sistema.
- **FR-013**: La interfaz MUST ser usable en móvil y táctil, accesible por teclado, con nombres accesibles en todos los controles, objetivos táctiles de al menos 24 px, contraste adecuado y respeto de "reducir movimiento".
- **FR-014**: El rediseño MUST NOT alterar el modelo de datos, el guardado, las migraciones ni el formato de las exportaciones; los montajes guardados antes MUST abrirse sin cambios.
- **FR-015**: Antes de implementar la interfaz nueva MUST existir una maqueta visual aprobada por la persona usuaria.
- **FR-016**: Todos los textos MUST estar en español.

### Key Entities

- **Modo de trabajo**: Montar, Iluminar o Presentar; determina qué controles se ven. Es preferencia de interfaz, no parte del montaje.
- **Historial de cambios**: secuencia de estados anteriores y posteriores del montaje durante la sesión, con tope máximo; no se guarda.
- **Miniatura de escena**: imagen derivada de una escena; se genera a partir del montaje y no forma parte de los datos guardados.
- **Acción del buscador**: nombre, palabras clave, atajo opcional y condición de disponibilidad; reúne todas las funciones de la aplicación.
- **Preferencias de interfaz**: modo actual, tema y guía vista; se guardan aparte del montaje.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Una persona que no conoce la aplicación coloca un foco, lo enciende con un color y cambia de escena en menos de 3 minutos sin ayuda externa.
- **SC-002**: Ajustar color e intensidad de un foco ya colocado requiere como máximo 3 interacciones desde que se pulsa el foco.
- **SC-003**: El 100 % de las funciones de la versión actual se pueden ejecutar desde la interfaz nueva, comprobado contra la lista de funciones de la spec 001.
- **SC-004**: Tras 20 cambios de tipos variados, deshacer 20 veces devuelve exactamente el montaje inicial y rehacer 20 veces el final.
- **SC-005**: Los controles visibles a la vez en cada modo se reducen al menos a la mitad respecto a la interfaz actual.
- **SC-006**: Ninguna comprobación automática de accesibilidad (nombres, contraste, tamaño de objetivos) falla en los tres temas ni en móvil.
- **SC-007**: Los montajes guardados antes del rediseño se abren con idéntico contenido y las exportaciones producen los mismos archivos que antes.
- **SC-008**: Al menos 4 de cada 5 personas de una prueba informal con 5 personas describen la interfaz como "clara" o "fácil" en una pregunta de valoración.

## Assumptions

- La interfaz sigue siendo una aplicación web sin framework de UI; el cambio es de diseño y estructura, no de plataforma.
- Las miniaturas se generan en el propio dispositivo a partir de la vista 3D; no se guardan en el montaje.
- El historial de deshacer vive solo en memoria y se pierde al recargar; el límite razonable es del orden de 100 pasos.
- Los atajos de teclado existentes (Esc, flechas de escena) se conservan; se añaden Ctrl+Z, Ctrl+Mayús+Z (y Ctrl+Y) y Ctrl+K, con Cmd en macOS.
- La maqueta se entrega como página visual navegable (no código de producción) y la persona usuaria elige dirección antes de implementar.
- El nuevo contrato de diseño sustituye a `specs/001-migracion-vite-ts/contracts/design-tokens.md`, que queda como histórico.
- La guía de primer uso y las preferencias de interfaz se guardan en el almacenamiento local, separadas del montaje.
- Se mantiene el límite de 30 focos y todas las reglas de colocación existentes.
