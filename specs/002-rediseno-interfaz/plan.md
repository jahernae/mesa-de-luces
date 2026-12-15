# Plan de implementación: Rediseño de la interfaz

**Rama**: `002-rediseno-interfaz` | **Fecha**: 2026-12-15 | **Spec**: [spec.md](spec.md)

## Resumen

Sustituir la capa de interfaz (menús + panel con pestañas) por la estructura elegida en la maqueta C: escenario a pantalla completa, carril de herramientas con hojas inferiores, barra flotante superior, buscador de acciones, deshacer/rehacer, miniaturas de escena, galería de catálogo y guía de primer uso, con un nuevo sistema de diseño. El modelo, el guardado, las migraciones y las exportaciones **no cambian**; solo se añade un historial en memoria al store.

## Contexto técnico

- **Lenguaje**: TypeScript estricto (sin cambios). DOM y CSS propios, sin framework de UI.
- **Dependencias nuevas**: `@fontsource-variable/inter` (tipografía autoalojada). Se retiran `@fontsource/barlow-condensed` y `@fontsource/jetbrains-mono` al final.
- **Almacenamiento**: el montaje sigue en `mesa-luces`. Nueva clave `mesa-luces-ui` con preferencias de interfaz (herramienta activa, guía vista, tema); lee la clave antigua `mesa-luces-tema`.
- **Tests**: Vitest (+ jsdom). Nuevos: historial, registro de comandos y buscador, miniaturas, preferencias.
- **Plataforma**: navegadores actuales; móvil y táctil (punto de corte ~700 px).
- **Rendimiento**: cambiar de escena < 500 ms (sin cambio); actualizar miniaturas sin bloquear la interacción (debounce, ≤ 4 por segundo).
- **Restricciones**: sin peticiones de red; el bundle no debe crecer más de ~60 KB gzip; PWA y archivo único siguen funcionando.
- **Escala**: hasta 30 focos y 50 escenas.

## Constitution Check

| Principio | Cumplimiento |
|-----------|--------------|
| I. Local-first | ✅ Sin red; preferencias en localStorage |
| II. Modelo separado de la vista | ✅ El historial vive en `model/` y es independiente del DOM; la UI solo despacha acciones y se suscribe |
| III. TypeScript y módulos | ✅ Módulos pequeños por herramienta; fuente por npm |
| IV. Pruebas de la lógica | ✅ Tests del historial, comandos, miniaturas y preferencias; los formatos guardados no cambian |
| V. Usable en escenario | ✅ Español, táctil, teclado, ambos temas, objetivos ≥ 24 px, ARIA |

Sin violaciones. Re-evaluado tras el diseño: sin cambios. Nota: el principio V dice "legible en oscuro"; se mantiene (oscuro por defecto, claro opcional).

## Decisiones principales (detalle en [research.md](research.md))

1. **Historial**: instantáneas del `Montaje` en el store, tope 100, con agrupación de gestos continuos. Navegar entre escenas no se registra y deshacer no cambia la escena activa.
2. **Comandos**: un registro único de comandos alimenta el buscador (Ctrl+K), el menú "más" y los atajos.
3. **Miniaturas**: dibujo vectorial 2D generado desde el modelo (zonas de luz coloreadas), no capturas WebGL. Evita parpadeos y cambios de escena activa, es testable y funciona sin 3D.
4. **Convivencia**: la interfaz nueva se activa con `?ui=2` mientras se construye; la antigua sigue siendo la predeterminada hasta el paso final.

## Estructura del proyecto

```text
src/
  model/
    history.ts          NUEVO: historial (instantáneas, agrupación, undo/redo)
    store.ts            cambia: dispatch(action, opts?), undo(), redo(), canUndo/canRedo
  ui/
    commands.ts         cambia: de menús a registro de comandos (Command[])
    shell/              NUEVO: carril, hojas, barra superior, buscador, guía
      topbar.ts  rail.ts  sheet.ts  palette.ts  tour.ts  gallery.ts
      sheets/ build.ts  light.ts  scenes.ts  present.ts  export.ts
    thumbnails.ts       NUEVO: miniatura SVG de una escena desde el modelo
    prefs.ts            NUEVO: preferencias de interfaz (herramienta, guía, tema)
    (menu.ts, panel*.ts, scene-bar.ts)   se retiran en el último paso
  styles/
    tokens.css          cambia: tokens nuevos (sustituye a "Cabina")
    shell.css           NUEVO: carril, hojas, barra, buscador
tests/unit/ history, commands, thumbnails, prefs
specs/002-rediseno-interfaz/mockup/   maquetas (referencia visual)
```

## Orden de migración (cada paso deja la app funcionando)

1. Historial deshacer/rehacer en el store (+ botones y atajos en la interfaz actual).
2. Registro de comandos y buscador Ctrl+K (la interfaz actual sigue; el menú se alimenta del registro).
3. Nuevos tokens y fuente.
4. Armazón nuevo (barra, carril, hoja vacía) bajo `?ui=2`.
5. Hojas Montar, Luz, Escenas, Presentar y Exportar.
6. Galería del catálogo.
7. Guía de primer uso y estados vacíos.
8. Hacer la interfaz nueva predeterminada, retirar la antigua y las fuentes viejas; revisión de accesibilidad y móvil.
