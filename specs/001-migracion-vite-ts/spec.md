# Especificación: Migración de Mesa de luces a una app mantenible e instalable

**Rama**: `001-migracion-vite-ts`
**Creada**: 2026-12-14
**Estado**: Borrador
**Entrada**: Migrar la app "Mesa de luces" (`legacy/mesa-de-luces.html`) a una base de código modular y tipada, conservando toda la funcionalidad, con datos versionados y migrados, exportar/importar en JSON, instalable y offline, publicación automática, versión en un único archivo, tests e interfaz en español.

## Escenarios de usuario y pruebas *(obligatorio)*

### Historia 1 — Seguir trabajando igual que antes (Prioridad: P1)

Un iluminador abre la nueva versión y encuentra todo lo que usaba: vista 3D del escenario (girar, zoom, desplazar, vistas Sala/Cenital), focos por tipo (Frontal, Contra, Lateral, Cenital, Bañador y Pie de ciclorama, Seguidor), catálogo con búsqueda y arrastre a zonas válidas, ajuste de color/gel/intensidad/apertura, selección múltiple, personajes posicionables por escena, escenas con nombre y navegación ◀ ▶ y teclado, tamaño de escenario, tema claro/oscuro y uso táctil.

**Por qué esta prioridad**: sin paridad funcional la migración no aporta valor y rompe el trabajo actual.

**Prueba independiente**: recorrer la lista de funciones de la versión legacy y comprobar cada una en la nueva.

**Escenarios de aceptación**:
1. **Dado** un escenario vacío, **cuando** el usuario arrastra un foco del catálogo a una zona resaltada, **entonces** el foco aparece en esa zona y en la lista de focos.
2. **Dado** varios focos seleccionados, **cuando** cambia el color, **entonces** cambia en todos ellos y solo en la escena activa.
3. **Dada** una escena activa, **cuando** pulsa ▶ o la flecha derecha, **entonces** pasa a la siguiente escena con sus luces y personajes.
4. **Dado** un móvil o tablet, **cuando** usa gestos de uno y dos dedos, **entonces** gira, hace zoom y desplaza la vista.

---

### Historia 2 — No perder los montajes guardados (Prioridad: P1)

Quien ya usaba la versión anterior abre la nueva en el mismo navegador y su montaje aparece intacto, convertido automáticamente al nuevo formato.

**Por qué esta prioridad**: perder datos es inaceptable.

**Prueba independiente**: cargar datos guardados por la versión legacy y verificar que focos, escenas, personajes y tamaño se conservan.

**Escenarios de aceptación**:
1. **Dados** datos guardados por la versión anterior, **cuando** se abre la nueva, **entonces** se muestran todos los focos, escenas, personajes y medidas sin intervención del usuario.
2. **Dados** datos dañados o ilegibles, **cuando** se abre la app, **entonces** se avisa al usuario, no se borran los datos originales y se arranca con un montaje vacío.

---

### Historia 3 — Compartir y respaldar montajes como archivo (Prioridad: P2)

El usuario exporta su montaje completo a un archivo y lo importa en otro dispositivo o navegador.

**Prueba independiente**: exportar, importar en otro navegador y comparar.

**Escenarios de aceptación**:
1. **Dado** un montaje, **cuando** lo exporta e importa, **entonces** el resultado es idéntico.
2. **Dado** un archivo exportado por una versión anterior del formato, **cuando** se importa, **entonces** se convierte automáticamente.
3. **Dado** un archivo no válido, **cuando** se importa, **entonces** se muestra un error claro y el montaje actual no se modifica.

---

### Historia 4 — Usarla sin instalar nada o instalarla como app (Prioridad: P2)

Cualquiera abre la app desde un enlace web; quien quiera la instala desde el navegador y la usa sin conexión en el teatro.

**Escenarios de aceptación**:
1. **Dado** el enlace público, **cuando** se abre en un navegador actual, **entonces** la app funciona sin registro ni instalación.
2. **Dada** la app instalada y visitada una vez, **cuando** no hay conexión, **entonces** abre y funciona por completo, incluidas las exportaciones.
3. **Dado** un cambio publicado en la rama principal, **cuando** termina la publicación, **entonces** el enlace público sirve la nueva versión sin pasos manuales.

---

### Historia 5 — Llevarla en un único archivo (Prioridad: P3)

El usuario descarga un único archivo HTML que abre con doble clic, sin conexión, para pasarlo por email o USB.

**Escenarios de aceptación**:
1. **Dado** el archivo único, **cuando** se abre localmente sin internet, **entonces** funciona igual que la versión web (salvo instalación como app).

---

### Historia 6 — Exportar hojas de trabajo (Prioridad: P2)

El usuario exporta todas las escenas a PDF (una página por escena) y a CSV para la mesa o una hoja de cálculo, con el mismo contenido que la versión anterior.

**Escenarios de aceptación**:
1. **Dado** un montaje con N escenas, **cuando** exporta PDF, **entonces** obtiene N páginas con la vista y los datos de cada escena.
2. **Dado** un montaje, **cuando** exporta CSV, **entonces** obtiene las mismas columnas que la versión anterior, abribles en una hoja de cálculo con tildes correctas.

### Historia 7 — Una interfaz con oficio, propia del mundo del teatro (Prioridad: P1)

La app tiene una identidad visual propia, inspirada en las mesas de luces y la cabina técnica: fondo oscuro que no deslumbra en sala, acentos ámbar tipo gel, tipografía técnica legible, controles con aspecto de fader y botón de mesa. No debe parecer una plantilla genérica.

**Por qué esta prioridad**: el usuario la enseñará y usará en contexto profesional; la estética genérica resta credibilidad.

**Escenarios de aceptación**:
1. **Dada** la pantalla principal, **cuando** la ve un técnico de iluminación, **entonces** reconoce el lenguaje visual de una mesa o cabina, no el de un panel web genérico.
2. **Dado** el uso en sala a oscuras, **cuando** se usa el modo oscuro, **entonces** no hay zonas blancas grandes ni brillos que molesten.
3. **Dado** cualquier control, **cuando** se pasa por encima, se pulsa o tiene el foco, **entonces** responde visualmente de forma coherente en toda la app.

### Casos límite

- Almacenamiento del navegador lleno o bloqueado (modo privado): avisar y seguir funcionando sin guardar.
- Importar un archivo de una versión de formato más nueva que la app: rechazarlo con mensaje claro.
- Cambiar el tamaño del escenario con focos y personajes colocados: se reajustan en proporción.
- Montajes grandes (p. ej. 150 focos, 50 escenas): la app sigue siendo fluida.
- Navegador sin 3D acelerado: mensaje explicativo en lugar de pantalla en blanco.

## Requisitos *(obligatorio)*

### Requisitos funcionales

- **FR-001**: La app DEBE ofrecer todas las funciones de la versión legacy (Historia 1 y 6) con el mismo comportamiento.
- **FR-002**: Los datos del montaje DEBEN guardarse automáticamente en el dispositivo tras cada cambio.
- **FR-003**: El formato guardado DEBE incluir un número de versión, y la app DEBE convertir automáticamente cualquier versión anterior, incluida la de la versión legacy.
- **FR-004**: La conversión NO DEBE borrar los datos originales hasta haber guardado correctamente los convertidos.
- **FR-005**: El usuario DEBE poder exportar e importar el montaje completo como archivo, validando su contenido antes de aplicarlo.
- **FR-006**: La app DEBE poder instalarse desde el navegador y funcionar sin conexión tras la primera visita.
- **FR-007**: Cada cambio en la rama principal DEBE publicarse automáticamente en una dirección web pública.
- **FR-008**: DEBE generarse también una versión en un único archivo autocontenido que funcione sin conexión.
- **FR-009**: La lógica de datos, conversiones de formato y exportaciones DEBE estar cubierta por pruebas automáticas que se ejecuten antes de publicar.
- **FR-010**: La interfaz DEBE estar en español, ser usable con ratón, teclado y pantalla táctil, y respetar el tema claro/oscuro.
- **FR-012**: La interfaz DEBE seguir un sistema visual propio y documentado (colores, tipografía, espaciados, componentes), inspirado en el equipamiento de iluminación escénica, aplicado de forma coherente en todas las pantallas.
- **FR-013**: La interfaz NO DEBE usar recursos visuales genéricos de plantilla: degradados morados/azules decorativos, tarjetas con sombra suave por todas partes, emojis como iconos, ni textos de relleno.
- **FR-011**: La app NO DEBE depender de servicios externos en tiempo de ejecución (fuentes, librerías o servidores remotos).

### Entidades clave

- **Montaje**: conjunto completo guardado; tiene versión de formato, medidas del escenario, focos, personajes y escenas.
- **Escenario**: medidas en metros (ancho, fondo, altura) y zonas de colgado (frontal/sala, varas, laterales, ciclorama, cabina).
- **Foco**: identificador, tipo, zona, posición, grupo, color/gel por defecto.
- **Tipo de foco**: nombre, apertura, intensidad y color por defecto, zonas válidas.
- **Personaje**: identificador, nombre, color.
- **Escena**: nombre; por cada foco, estado (encendido, intensidad, color, apertura); por cada personaje, posición.

## Criterios de éxito *(obligatorio)*

- **SC-001**: El 100 % de las funciones listadas en la versión legacy funciona en la nueva (verificado con lista de comprobación).
- **SC-002**: El 100 % de los montajes guardados por la versión legacy se abren sin pérdida de datos.
- **SC-003**: Exportar e importar un montaje produce un resultado idéntico en el 100 % de las pruebas.
- **SC-004**: Un usuario nuevo empieza a usar la app en menos de 30 segundos desde que recibe el enlace, sin instalar nada.
- **SC-005**: Tras la primera visita, la app abre sin conexión en menos de 3 segundos.
- **SC-006**: Un cambio en la rama principal está publicado en menos de 10 minutos sin pasos manuales.
- **SC-008**: En una revisión con al menos 3 personas del mundo escénico, la mayoría valora la interfaz como "propia del oficio" y prefiere la nueva estética a la anterior.
- **SC-007**: Con 150 focos y 50 escenas, cambiar de escena tarda menos de medio segundo.

## Supuestos

- La exportación/importación JSON ya existe en la versión legacy; se mantiene y se le añade validación y versión.
- La publicación se hace en el alojamiento gratuito de páginas del propio repositorio de GitHub.
- Navegadores objetivo: versiones actuales de Chrome, Edge, Firefox y Safari (escritorio y móvil).
- Un solo usuario por dispositivo; no hay cuentas, servidor ni sincronización en la nube.
- La tipografía actual se incluye dentro de la app para no depender de internet.
- La versión legacy se conserva en el repositorio como referencia hasta completar la verificación.
