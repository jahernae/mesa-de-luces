# Research: Tiempo de fundido por escena

## 1. ¿Subir la versión del formato?

- **Decision**: no; se mantiene `SCHEMA_VERSION` 3. `fade` es aditivo y opcional al leer: si falta, vale 3.
- **Rationale**: los archivos v3 existentes cargan igual, y las versiones antiguas de la app ignoran el campo. Subir a v4 obligaría a rechazar copias nuevas en apps antiguas sin ganar nada.
- **Alternatives**: v4 con una migración trivial.

## 2. Formato del tiempo en USITT ASCII

- **Decision**: `Up <s>` y `Down <s>` en segundos, con decimal si hace falta (`2.5`) y sin ceros sobrantes (`3`, no `3.0`).
- **Rationale**: el estándar USITT ASCII admite segundos con decimales, y Eos los importa.

## 3. Rango

- **Decision**: de 0 a 300 s, redondeado a 0,1 s.
- **Rationale**: cubre desde un corte seco hasta un amanecer muy lento, y evita valores absurdos importados.
