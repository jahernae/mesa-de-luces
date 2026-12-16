/** Iconos de línea propios (24×24, trazo 2). Sin emojis ni glifos de texto. */
const wrap = (d: string): string =>
  `<svg class="ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">${d}</svg>`

export const icon = {
  prev: wrap('<path d="M15 5l-7 7 7 7"/>'),
  next: wrap('<path d="M9 5l7 7-7 7"/>'),
  close: wrap('<path d="M6 6l12 12M18 6L6 18"/>'),
  grip: wrap('<path d="M9 5v14M15 5v14"/>'),
  plus: wrap('<path d="M12 5v14M5 12h14"/>'),
}

/** Iconos de trazo redondeado (interfaz nueva), 20 px. */
const line = (d: string): string =>
  `<svg class="ic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`

export const icon2 = {
  undo: line('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>'),
  redo: line('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>'),
  search: line('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  more: line('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'),
  build: line('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'),
  light: line('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'),
  scenes: line('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v14"/>'),
  play: line('<path d="M7 4l13 8-13 8z"/>'),
  pause: line('<path d="M8 5v14M16 5v14"/>'),
  export: line('<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 21h14"/>'),
  close: line('<path d="M6 6l12 12M18 6L6 18"/>'),
  plus: line('<path d="M12 5v14M5 12h14"/>'),
  chevronDown: line('<path d="M6 9l6 6 6-6"/>'),
  prev: line('<path d="M15 5l-7 7 7 7"/>'),
  next: line('<path d="M9 5l7 7-7 7"/>'),
}
