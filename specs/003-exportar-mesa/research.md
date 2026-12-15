# Research: Exportar a mesa de luces

## 1. Formato del archivo de cues

- **Decision**: USITT ASCII (revisión 3, «ASCII Text Representation for Lighting Console Data», 1991), solo las palabras clave básicas: `Ident 3:0`, `Manufacturer`, `Console`, `Clear ALL`, `Cue`, `Text`, `Up`, `Down`, `Chan`, `EndData`. Extensión `.asc`.
- **Rationale**: Es el único formato de intercambio de cues no ligado a un fabricante; lo importan (con variaciones) ETC Eos/Ion/Element y otras mesas y programas. Usar solo el núcleo maximiza la compatibilidad; las extensiones propietarias (`$$...`) se ignoran por las mesas que no las conocen, así que no hacen falta.
- **Alternatives considered**: formatos propios de cada mesa (grandMA XML, ChamSys, Eos CSV) — requieren saber la mesa, que el usuario no conoce; MIDI Show Control/OSC — en directo, no deja cues grabados.

Reglas que se aplican:
- Líneas ≤ 80 caracteres, CRLF; los `Chan` se reparten en varias líneas si no caben.
- Niveles en porcentaje decimal `canal@nivel` (0–100).
- Solo ASCII imprimible: se quitan tildes (á→a, ñ→n) y se sustituyen caracteres de control; `Text` se recorta a 40 caracteres.
- Tiempos: `Up 3` / `Down 3` fijos (la app no guarda tiempos por escena); documentado en la exportación.
- `Clear ALL` al principio para que el técnico sepa que sustituye los cues (las mesas suelen preguntar al importar).

## 2. Canal en el modelo

- **Decision**: campo obligatorio `channel: number` en `Fixture`; `SCHEMA_VERSION` pasa de 2 a 3 con migración v2→v3 que asigna 1, 2, 3… en el orden de `fixtures`. `normalizeMontaje` repara canales repetidos o fuera de rango (los reasigna al menor libre) en lugar de rechazar el archivo.
- **Rationale**: la constitución (II, IV) pide formato versionado y migraciones probadas. Reparar en vez de rechazar evita perder un montaje por un archivo editado a mano.
- **Alternatives considered**: campo opcional sin cambiar versión — obligaría a comprobar `undefined` en toda la UI y exportaciones; guardar el patch fuera del montaje — se perdería al exportar/importar JSON.

## 3. Asignación y edición

- **Decision**: `addFixture` asigna el menor canal libre ≥ 1; acción nueva `setChannel(id, ch)` que devuelve el montaje sin cambios si el canal no es válido o está ocupado; la UI valida antes para mostrar el aviso con el nombre del foco que lo usa. Rango 1–512.
- **Rationale**: acciones puras = deshacer/rehacer gratis y fáciles de probar.

## 4. Hoja de cues (PDF y CSV)

- **Decision**: nuevas funciones puras: `cueSheetCsv(m)` (una fila por cue y canal: cue, nombre del cue, canal, foco, nivel, color) con BOM y separador `;` (Excel en español) y `cueSheetPdf(m)` con jsPDF reutilizando estilos de `pdf.ts`: sección por cue y tabla de patch y enfoque. La descripción de puntería en palabras se extrae de `aim-pad.ts` a `src/model/describe.ts` para compartirla.
- **Rationale**: el CSV actual usa `,` y está pensado para datos crudos; mantenerlo sin cambios (compatibilidad) y añadir uno nuevo orientado al técnico.
- **Alternatives considered**: ampliar el CSV existente — rompería a quien lo use; tabla HTML para imprimir — el PDF ya existe y funciona offline.

## 5. Color en la documentación

- **Decision**: nombre del color si coincide con un gel de la paleta (`GELS`) y siempre el `#hex`.
- **Rationale**: el técnico busca la gelatina por nombre; el hex queda para LED.
