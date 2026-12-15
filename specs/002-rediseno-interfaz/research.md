# Investigación y decisiones

## D1. Historial de deshacer/rehacer
- **Decisión**: el store guarda una pila de instantáneas del `Montaje` (inmutables por construcción: las acciones devuelven un montaje nuevo). Tope 100. `dispatch(action, { group?: string })`: despachos consecutivos con la misma clave `group` y a menos de 600 ms entre sí se funden en un solo paso (arrastres, deslizadores). Al despachar tras deshacer se descarta la pila de rehacer.
- **No se registran**: cambios de escena activa ni selección. Al deshacer/rehacer se conserva la escena activa actual (acotada al rango válido). `replaceMontaje` (restaurar copia) sí se registra.
- **Alternativas**: guardar el inverso de cada acción (exige escribir 20+ inversos y es frágil); librería externa (dependencia innecesaria). Las instantáneas son simples y correctas; el montaje pesa decenas de KB, 100 pasos son unos pocos MB como máximo.
- **Guardado**: el autoguardado ya se suscribe al store, así que deshacer se persiste solo (FR-008 pide que el guardado refleje el estado actual, no que se persista el historial).

## D2. Registro de comandos y buscador
- **Decisión**: `Command { id, label, group, keywords?, shortcut?, enabled?(), run() }`. Un único array alimenta: buscador (filtrado sin mayúsculas ni tildes, con puntuación por prefijo y por palabra), menú "más" (los marcados `menu: true`) y atajos de teclado (los que tienen `shortcut`). Esto garantiza SC-003: no hay función fuera del registro.
- **Alternativas**: buscador sobre el menú existente (acopla la búsqueda al DOM); biblioteca de búsqueda difusa (innecesaria para ~40 comandos).

## D3. Miniaturas de escena
- **Decisión**: SVG 2D generado desde el modelo (`thumbnailSvg(montaje, i)`): suelo en perspectiva, una mancha luminosa por foco encendido en su punto de mira con su color e intensidad, y siluetas de los personajes. Se regenera con debounce de 250 ms solo para la escena modificada.
- **Motivo**: reutilizar la captura WebGL del PDF obliga a cambiar de escena activa y renderizar 4–50 veces tras cada edición (parpadeo, coste y contaminación del historial), y no funciona sin WebGL. El SVG es determinista, testable y barato. Se acepta que no sea una foto fiel (sin volumen de haces).
- **Alternativas**: captura WebGL con render target dedicado (más fiel, bastante más complejo); canvas 2D (equivalente, pero SVG escala y es accesible).

## D4. Sistema de diseño
- **Decisión**: Inter Variable autoalojada (solo subconjunto latino, ~50 KB), cifras tabulares para valores. Radios 10/14/999 px, superficies planas con una sola elevación sutil en elementos flotantes, un único acento por tema (ámbar en oscuro, azul en claro, como en la maqueta). Contrato en [contracts/design-tokens.md](contracts/design-tokens.md).
- **Alternativas**: fuente del sistema (variaría entre dispositivos y la maqueta ya muestra Segoe UI; se prefiere coherencia).

## D5. Estructura de la interfaz (maqueta C)
- **Decisión**: carril lateral de 5 herramientas (Montar, Luz, Escenas, Presentar, Exportar); en ≤ 700 px el carril pasa abajo y las hojas se apilan encima. La hoja se cierra pulsando la herramienta activa o Esc. La selección de un foco abre la hoja Luz automáticamente. La herramienta activa se recuerda en `mesa-luces-ui`.
- **Presentar**: oculta barra y carril salvo una cápsula mínima con flechas y salir; Esc sale.

## D6. Convivencia durante la migración
- **Decisión**: `?ui=2` activa el armazón nuevo; sin el parámetro se usa el antiguo. En el último paso la nueva pasa a ser la predeterminada y se borra la antigua. Así cada commit mantiene la app usable y el PR puede revisarse por partes.

## D7. Accesibilidad
- Carril como `nav` con `aria-current`; hoja como región con nombre; buscador como diálogo con `role="combobox"`/`listbox`; atajos documentados en el buscador; foco devuelto al elemento que abrió la hoja o el diálogo; `prefers-reduced-motion` respetado.
