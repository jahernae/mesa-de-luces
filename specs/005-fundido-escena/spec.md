# Feature Specification: Tiempo de fundido por escena

**Feature Branch**: `005-fundido-escena`
**Created**: 2026-12-16
**Status**: Draft
**Input**: «Tiempo de fundido por escena: cada escena tiene su tiempo de fundido (por ejemplo 10 s para un amanecer, 0 s para un corte seco) que pasa al archivo de cues y a la hoja de cues, en lugar de los 3 s fijos.»

## User Scenarios & Testing

### User Story 1 - Elegir el fundido de cada escena (Priority: P1)

En la hoja Escenas, el diseñador indica cuántos segundos tarda en entrar la escena activa. Por defecto son 3 s. Un amanecer puede durar 10 s y un apagón, 0 s.

**Why this priority**: sin esto no hay nada que exportar. Es lo que se ajusta en cada ensayo.

**Independent Test**: cambiar el fundido de una escena, recargar la página y ver que se mantiene; deshacer y ver que vuelve al valor anterior.

**Acceptance Scenarios**:

1. **Given** una escena nueva, **When** se mira su fundido, **Then** es 3 s.
2. **Given** la escena activa, **When** se escribe 10 en «Fundido», **Then** se guarda 10 s y se puede deshacer.
3. **Given** un valor no válido (negativo, texto o más de 300 s), **When** se confirma, **Then** no se guarda y se avisa del rango admitido.
4. **Given** «Duplicar esta», **When** se crea la copia, **Then** tiene el mismo fundido.

---

### User Story 2 - El fundido llega a la mesa (Priority: P1)

El archivo de cues (USITT ASCII) y la hoja de cues (PDF y CSV) usan el fundido de cada escena.

**Why this priority**: es el motivo del cambio. Si el fundido no llega a la mesa, hay que reprogramarlo a mano en cada teatro.

**Independent Test**: poner 10 s en la escena 1 y 0 s en la 2, exportar e importar en Nomad. El cue 1 tiene 10 s y el cue 2, 0 s.

**Acceptance Scenarios**:

1. **Given** una escena con fundido de 2,5 s, **When** se exporta el archivo de cues, **Then** su cue tiene subida y bajada de 2,5 s.
2. **Given** una escena con 0 s, **When** se exporta, **Then** el cue es un corte seco (tiempo 0).
3. **Given** la hoja de cues, **When** se genera, **Then** cada cue muestra su fundido en el PDF y en una columna del CSV.

### Edge Cases

- Montajes guardados antes de este cambio: todas sus escenas cargan con 3 s, el valor que se exportaba hasta ahora.
- Valores decimales: se admiten décimas (2,5 s). La coma y el punto valen igual.

## Requirements

### Functional Requirements

- **FR-001**: Cada escena MUST tener un fundido en segundos, de 0 a 300, con una décima de precisión. Por defecto es 3.
- **FR-002**: La hoja Escenas MUST mostrar y permitir editar el fundido de la escena activa, con teclado, y el cambio MUST poder deshacerse.
- **FR-003**: Las escenas nuevas MUST empezar con 3 s y las duplicadas MUST copiar el fundido.
- **FR-004**: El archivo de cues MUST usar el fundido de cada escena como tiempo de subida y de bajada.
- **FR-005**: La hoja de cues MUST mostrar el fundido de cada cue (PDF) e incluirlo como columna (CSV).
- **FR-006**: Los montajes y copias de seguridad sin fundido MUST cargar con 3 s en cada escena.

### Key Entities

- **Escena**: añade «fundido» (segundos).

## Success Criteria

- **SC-001**: Cambiar el fundido de una escena lleva menos de 10 s.
- **SC-002**: En Nomad, el 100 % de los cues importados tienen el tiempo indicado en la app.
- **SC-003**: Las copias de seguridad anteriores se abren sin errores ni pérdida de datos.

## Assumptions

- Un único tiempo por cue: la subida y la bajada son iguales. Tiempos separados, esperas (delay) y follows quedan fuera.
- El fundido no cambia cómo se ve el paso entre escenas dentro de la app. Solo se exporta.
