import { jsPDF } from 'jspdf'
import { aimText, colorLabel, colorName } from '../model/describe'
import { typeDef } from '../model/fixture-types'
import type { Montaje } from '../model/types'

const byChannel = (m: Montaje): Montaje['fixtures'] => [...m.fixtures].sort((a, b) => a.channel - b.channel)
const q = (v: unknown): string => '"' + String(v).replace(/"/g, '""') + '"'

/** Hoja de cues en CSV para hojas de cálculo en español: `;`, BOM y CRLF. Una fila por cue y canal. */
export function cueSheetCsv(m: Montaje): string {
  const rows: unknown[][] = [['cue', 'nombre_cue', 'fundido_s', 'canal', 'foco', 'nivel_pct', 'encendido', 'color', 'color_hex']]
  const fixtures = byChannel(m)
  m.scenes.forEach((sc, i) => {
    for (const f of fixtures) {
      const s = sc.states[f.id]
      const on = !!s?.on
      rows.push([
        i + 1,
        sc.name,
        String(sc.fade).replace('.', ','),
        f.channel,
        f.name,
        on ? Math.round(s!.intensity) : 0,
        on ? 'sí' : 'no',
        s ? colorName(s.color) : '',
        s?.color ?? '',
      ])
    }
  })
  return '\ufeff' + rows.map((r) => r.map(q).join(';')).join('\r\n') + '\r\n'
}

/** Hoja de cues en PDF: patch y enfoque por canal y una tabla por cue. */
export function cueSheetPdf(m: Montaje, title = 'Hoja de cues'): Blob {
  const P = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const fixtures = byChannel(m)
  const active = m.scenes[m.activeScene] ?? m.scenes[0]!
  const L = 14
  const BOTTOM = 195
  const R = 283
  let y = 0

  const header = (text: string, sub?: string): void => {
    P.setFont('helvetica', 'bold')
    P.setFontSize(15)
    P.setTextColor(20)
    P.text(text, L, 18)
    P.setFont('helvetica', 'normal')
    P.setFontSize(8)
    P.setTextColor(110)
    P.text('Mesa de luces', R, 18, { align: 'right' })
    if (sub) P.text(sub, L, 24)
    y = sub ? 32 : 28
  }
  const table = (
    cols: { h: string; x: number; w: number }[],
    rows: { cells: string[]; dim?: boolean; swatch?: string }[],
    again: () => void,
  ): void => {
    const head = (): void => {
      P.setFont('helvetica', 'bold')
      P.setFontSize(8)
      P.setTextColor(90)
      cols.forEach((c) => P.text(c.h, c.x, y))
      P.setDrawColor(200)
      P.line(L, y + 1.8, R, y + 1.8)
      y += 6
      P.setFont('helvetica', 'normal')
    }
    head()
    for (const r of rows) {
      if (y > BOTTOM) {
        P.addPage()
        again()
        head()
      }
      P.setFontSize(9)
      P.setTextColor(r.dim ? 160 : 20)
      cols.forEach((c, i) => {
        const t = P.splitTextToSize(r.cells[i] ?? '', c.w) as string[]
        P.text(t[0] ?? '', c.x, y)
      })
      if (r.swatch) {
        P.setFillColor(r.swatch)
        P.setDrawColor(180)
        P.rect(cols.at(-1)!.x - 5, y - 3, 3.5, 3.5, 'FD')
      }
      y += 5.4
    }
  }

  // Portada + patch y enfoque
  header(title, `${fixtures.length} canales · ${m.scenes.length} cues · enfoque según «${active.name}»`)
  P.setFont('helvetica', 'bold')
  P.setFontSize(11)
  P.setTextColor(20)
  P.text('Patch y enfoque', L, y)
  y += 7
  const patchCols = [
    { h: 'Canal', x: L, w: 14 },
    { h: 'Foco', x: 30, w: 48 },
    { h: 'Tipo', x: 80, w: 40 },
    { h: 'Posición x, y, z (m)', x: 122, w: 32 },
    { h: 'A dónde apunta', x: 156, w: 68 },
    { h: 'Apertura', x: 226, w: 16 },
    { h: 'Color', x: 250, w: 34 },
  ]
  table(
    patchCols,
    fixtures.map((f) => {
      const s = active.states[f.id]
      return {
        cells: [
          String(f.channel),
          f.name,
          typeDef(f.type).name,
          `${f.position.x.toFixed(1)}, ${f.position.y.toFixed(1)}, ${f.position.z.toFixed(1)}`,
          s ? aimText(s) : '',
          s ? `${s.beam}°` : '',
          s ? colorName(s.color) || s.color : '',
        ],
        swatch: s?.color,
      }
    }),
    () => header(title, 'Patch y enfoque (continuación)'),
  )

  // Un apartado por cue
  const cueCols = [
    { h: 'Canal', x: L, w: 14 },
    { h: 'Foco', x: 30, w: 70 },
    { h: 'Nivel', x: 104, w: 20 },
    { h: 'Color', x: 136, w: 100 },
  ]
  m.scenes.forEach((sc, i) => {
    const title2 = `Cue ${i + 1} · ${sc.name}`
    P.addPage()
    const lit = fixtures.filter((f) => sc.states[f.id]?.on).length
    header(
      title2,
      `Fundido ${String(sc.fade).replace('.', ',')} s · ${lit} de ${fixtures.length} canales encendidos · los apagados (0 %) en gris`,
    )
    table(
      cueCols,
      fixtures.map((f) => {
        const s = sc.states[f.id]
        const on = !!s?.on
        return {
          cells: [String(f.channel), f.name, on ? `${Math.round(s!.intensity)} %` : '0 %', on && s ? colorLabel(s.color) : '—'],
          dim: !on,
          swatch: on ? s?.color : undefined,
        }
      }),
      () => header(`${title2} (continuación)`),
    )
  })
  return P.output('blob')
}
