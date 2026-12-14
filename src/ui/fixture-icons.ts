import { typeDef } from '../model/fixture-types'

/** Qué dibujo usa cada foco del catálogo. */
const SHAPE: Record<string, string> = {
  fresnel: 'fres',
  pc: 'fres',
  ledfres: 'fres',
  perfil: 'prof',
  ledprof: 'prof',
  gobo: 'prof',
  par64: 'par',
  ledpar: 'par',
  uv: 'par',
  asim: 'flood',
  pano: 'flood',
  ledcyc: 'flood',
  ledbar: 'bar',
  tira: 'strip',
  mhspot: 'mh',
  mhwash: 'mh',
  mhbeam: 'mh',
  estrobo: 'strobe',
  blinder: 'blinder',
  seg: 'spot',
  cand: 'trough',
}

/** Icono SVG esquemático de un foco del catálogo, con su color por defecto. */
export function fixtureIcon(key: string): string {
  const c = typeDef(key).color
  const B = `fill='#4a4a58' stroke='#9a9ab0' stroke-width='1.5'`
  const L = `fill='${c}' stroke='#9a9ab0'`
  const S = `fill='none' stroke='#9a9ab0' stroke-width='2' stroke-linecap='round'`
  const clamp = (x: number): string => `<path d='M${x} 15V8' ${S}/><circle cx='${x}' cy='6' r='3' ${B}/>`

  const shapes: Record<string, string> = {
    fres:
      clamp(27) +
      `<rect x='12' y='15' width='30' height='20' rx='3' ${B}/><rect x='42' y='12' width='6' height='26' rx='2' ${L}/><path d='M17 35l10 8 10-8' ${S}/>`,
    prof:
      clamp(26) +
      `<rect x='6' y='17' width='34' height='16' rx='3' ${B}/><rect x='40' y='15' width='14' height='20' rx='3' ${B}/><rect x='54' y='18' width='4' height='14' rx='1' ${L}/><path d='M14 33l10 9 10-9' ${S}/>`,
    par:
      clamp(26) +
      `<rect x='10' y='15' width='32' height='22' rx='9' ${B}/><ellipse cx='44' cy='26' rx='5' ry='11' ${L}/><path d='M16 37l10 7 10-7' ${S}/>`,
    flood: `<path d='M8 12h28l18-6v36l-18-6H8z' ${B}/><path d='M54 6v36' fill='none' stroke='${c}' stroke-width='3'/>`,
    bar:
      `<rect x='3' y='19' width='58' height='12' rx='3' ${B}/>` +
      [10, 19, 28, 37, 46, 55].map((x) => `<circle cx='${x}' cy='25' r='2.6' ${L}/>`).join(''),
    strip:
      `<rect x='3' y='22' width='58' height='6' rx='2' ${B}/>` +
      [8, 16, 24, 32, 40, 48, 56].map((x) => `<circle cx='${x}' cy='25' r='1.8' fill='${c}'/>`).join(''),
    mh: `<rect x='16' y='38' width='32' height='6' rx='2' ${B}/><path d='M20 38V20M44 38V20' ${S}/><rect x='24' y='8' width='16' height='26' rx='7' ${B}/><circle cx='32' cy='14' r='4' ${L}/>`,
    strobe:
      `<rect x='8' y='10' width='48' height='28' rx='3' ${B}/>` +
      [0, 1, 2, 3].map((i) => `<rect x='${13 + i * 11}' y='15' width='8' height='18' rx='1' fill='${c}'/>`).join(''),
    blinder:
      `<rect x='10' y='8' width='44' height='32' rx='3' ${B}/>` +
      (
        [
          [22, 18],
          [42, 18],
          [22, 30],
          [42, 30],
        ] as const
      )
        .map(([x, y]) => `<circle cx='${x}' cy='${y}' r='6' ${L}/>`)
        .join(''),
    spot: `<rect x='4' y='19' width='38' height='12' rx='3' ${B}/><rect x='42' y='16' width='12' height='18' rx='3' ${B}/><rect x='54' y='18' width='4' height='14' ${L}/><path d='M22 31v10M14 44h16M22 41l-8 3M22 41l8 3' ${S}/>`,
    trough: `<path d='M6 38l5-14h42l5 14z' ${B}/>` + [18, 32, 46].map((x) => `<circle cx='${x}' cy='21' r='4' ${L}/>`).join(''),
  }
  const body = shapes[SHAPE[key] ?? ''] ?? ''
  return `<svg viewBox='0 0 64 48' width='64' height='48' aria-hidden='true'>${body}</svg>`
}
