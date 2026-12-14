import { jsPDF } from 'jspdf'
import { typeDef } from '../model/fixture-types'
import type { Montaje } from '../model/types'

/** Una imagen JPEG (data URL) por escena, en el mismo orden que `m.scenes`. */
export function montajeToPdf(m: Montaje, images: string[], ratio: number): Blob {
  const P = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  m.scenes.forEach((sc, i) => {
    if (i) P.addPage()
    P.setFontSize(16)
    P.text(`${i + 1}. ${sc.name}`, 10, 14)
    P.setFontSize(9)
    P.text('Mesa de luces', 287, 14, { align: 'right' })
    const w = 150
    const h = Math.min(w * ratio, 150)
    const img = images[i]
    if (img) P.addImage(img, 'JPEG', 10, 20, w, h)
    P.setFontSize(10)
    P.text('Focos encendidos', 168, 24)
    P.setFontSize(8)
    let y = 30
    for (const f of m.fixtures) {
      const s = sc.states[f.id]
      if (!s?.on || y > 200) continue
      P.setFillColor(s.color)
      P.rect(168, y - 3, 3.5, 3.5, 'F')
      P.text(`${f.name}  ·  ${typeDef(f.type).name}  ·  ${s.color}  ·  ${Math.round(s.intensity)}%  ·  ${s.beam}°`, 174, y)
      y += 4.6
    }
    const y2 = 20 + h + 9
    P.setFontSize(10)
    P.text('Personajes', 10, y2)
    P.setFontSize(8)
    sc.actors.forEach((a, j) => {
      if (y2 + 6 + j * 4.6 < 205)
        P.text(`${a.name}  (x ${a.position.x.toFixed(1)}, fondo ${a.position.z.toFixed(1)})`, 10, y2 + 6 + j * 4.6)
    })
  })
  return P.output('blob')
}
