# Research: Exportar planta de focos (MVR)

## 1. Formato y versión

- **Decision**: MVR 1.5 (`verMajor="1" verMinor="5"`), un único `GeneralSceneDescription.xml` en un zip. Una capa «Focos» con un `Fixture` por foco.
- **Rationale**: es la versión que importó bien Nomad 3.3.11 en la prueba con `focos-ejemplo.mvr`: reconoció los 15 canales con «Position & Orientation».
- **Alternatives considered**: CSV de posiciones de Augment3d (propio de ETC, rompe la independencia de marca); MVR 1.6 (sin ventaja para nosotros y menos soporte).

## 2. Empaquetado zip

- **Decision**: escritor propio en `src/export/zip.ts`, método STORED (sin compresión) con CRC32 por tabla. Nombres en ASCII.
- **Rationale**: no hay librería de zip en el proyecto. El archivo pesa pocos KB, así que comprimir no aporta nada. Son unas 60 líneas fáciles de probar.
- **Alternatives considered**: `fflate` o `jszip` (dependencia nueva para algo trivial); `CompressionStream` (no genera zip y no está en todos los navegadores).

## 3. Ejes y unidades

- **Decision**: app (m; x derecha, y arriba, z hacia el público) → MVR (mm; X derecha, Y hacia el fondo, Z arriba): `(x, y, z) ↦ (1000x, −1000z, 1000y)`.
- **Rationale**: comprobado en Augment3d: los frontales quedaron en sala y los contras al fondo.

## 4. Orientación

- **Decision**: el haz GDTF sale por −Z local. Con `beam` = dirección normalizada de la posición al punto de enfoque: `w = −beam`, `u = norm(ref × w)` con `ref = (0,0,1)` (o `(0,1,0)` si el haz es casi vertical), `v = w × u`. Matriz `{u}{v}{w}{o}`.
- **Punto de enfoque**: `x` y `z` de la escena activa (`states[id].target`); la altura, de `fixture.target.y`. Así los bañadores de ciclorama apuntan a la tela y no al suelo (fallo visto en la primera prueba).
- **Alternatives considered**: ángulos pan/tilt (MVR no los tiene para focos sin GDTF).

## 5. Identificador estable

- **Decision**: UUID v5 determinista a partir de `mesa-luces/<id del foco>` (SHA-1 propio, o `crypto.subtle` si está disponible; se usa la versión síncrona pura para poder probarla).
- **Rationale**: reimportar el MVR actualiza los mismos focos en vez de duplicarlos. Coincide con lo que generaba `mvr.py`.

## 6. Tipo de foco sin GDTF

- **Decision**: `GDTFSpec = Generic@<Nombre_del_tipo>.gdtf` y `GDTFMode = Dimmer`. El técnico asigna el modelo con «Map Devices» una vez por tipo.
- **Rationale**: Nomad agrupó por tipo y el mapeo a S4 Jr, Fresnel y PAR funcionó.

## 7. Escenario (P3)

- **Decision**: provisional. Un `SceneObject` con `Geometry3D fileName="escenario.glb"` que contiene el suelo (`w × d`, de z = −0,6d a 0,4d) y el ciclorama (`w × h` en z = −0,6d), igual que el 3D de la app. Se genera un glTF binario mínimo (dos quads).
- **Riesgo**: no sabemos si Augment3d carga glb desde un MVR. Se prueba en Nomad antes de darlo por terminado. Si no lo carga, P3 se cierra sin entregar y se documenta.
