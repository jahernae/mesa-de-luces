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
