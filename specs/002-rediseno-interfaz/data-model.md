# Modelo de datos

**El modelo guardado (`Montaje` v2) no cambia.** Esta spec solo añade estado de interfaz y de sesión.

## Historial (solo en memoria)
```ts
interface History {
  past: Montaje[]      // más antiguo → más reciente, máx. 100
  future: Montaje[]    // rehacer
  lastGroup?: { key: string; at: number }  // para fundir gestos continuos
}
```
- `dispatch(action, { group? })` empuja el estado previo a `past` salvo que funda con el paso anterior (misma `key`, < 600 ms) y vacía `future`.
- `undo()`/`redo()` mueven instantáneas y conservan `activeScene` (acotada a `[0, scenes.length-1]`).
- No se serializa. Se vacía al recargar.

## Preferencias de interfaz (`localStorage`, clave `mesa-luces-ui`)
```ts
interface UiPrefs {
  version: 1
  tool: 'montar' | 'luz' | 'escenas' | 'presentar' | 'exportar' | null  // null = hoja cerrada
  tourSeen: boolean
  theme: 'dark' | 'light' | 'system'
}
```
- Valores ausentes o inválidos → por defecto (`tool: 'luz'`, `tourSeen: false`, `theme: 'dark'`).
- Migración: si no existe y sí `mesa-luces-tema`, se toma el tema de ahí.

## Comando
```ts
interface Command {
  id: string               // 'exportar.pdf'
  label: string            // texto en español
  group: string            // 'Exportar' | 'Escena' | 'Focos' | 'Personajes' | 'Ver' | 'Ayuda'
  keywords?: string[]
  shortcut?: string        // 'Ctrl+K'
  menu?: boolean           // aparece en el menú "más"
  enabled?(): boolean
  run(): void
}
```

## Miniatura
Función pura `thumbnailSvg(m: Montaje, sceneIndex: number): string`. No se guarda.
