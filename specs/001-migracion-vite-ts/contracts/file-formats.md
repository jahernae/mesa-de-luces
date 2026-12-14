# Contrato: formatos de archivo

## JSON de montaje (exportar/importar)
- Nombre: `<nombre>-montaje.json`, UTF-8.
- Contenido: objeto `Montaje` v2 (ver [data-model.md](../data-model.md)) más `app: "mesa-de-luces"` y `exportedAt` ISO 8601.
- Importación acepta: v2, legacy v1 (copias de seguridad antiguas). Rechaza: `schemaVersion` > soportada, JSON inválido, estructura inválida (mensaje en español, sin modificar el montaje actual).

## CSV
- Codificación UTF-8 con BOM, separador `,`, todos los campos entre comillas.
- Columnas idénticas al legacy, en este orden:
  `escena, foco, tipo, x, y, z, encendido, intensidad_pct, nivel_0_255, color_hex, R, G, B, apertura_grados, apunta_x, apunta_z`
- Una fila por foco y escena.

## PDF
- A4 apaisado, una página por escena: título de escena, imagen de la vista 3D y tabla de focos encendidos (foco, tipo, nivel, color, apertura).

## Almacenamiento local
- Clave `mesa-luces` (v2). Lectura de respaldo de `mesa-luces-v1`, que nunca se borra.
