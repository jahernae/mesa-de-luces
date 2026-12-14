import type { Viewport } from './scene'

/** Gestos de cámara: arrastrar = girar; Mayús, botón derecho/central o dos dedos = desplazar; rueda o pellizco = zoom. */
export class Interaction {
  private readonly pointers = new Map<number, { x: number; y: number }>()
  private drag: { pan: boolean; x: number; y: number } | null = null
  private pinch = 0
  private pinchCenter: { x: number; y: number } | null = null

  constructor(private readonly vp: Viewport) {
    const cv = vp.canvas
    cv.style.touchAction = 'none'
    cv.style.cursor = 'grab'
    cv.addEventListener('pointerdown', this.down)
    cv.addEventListener('pointermove', this.move)
    cv.addEventListener('pointerup', this.up)
    cv.addEventListener('pointercancel', this.up)
    cv.addEventListener('contextmenu', (e) => e.preventDefault())
    cv.addEventListener('wheel', this.wheel, { passive: false })
  }

  private down = (e: PointerEvent): void => {
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    this.drag = { pan: e.button === 2 || e.button === 1 || e.shiftKey, x: e.clientX, y: e.clientY }
    this.vp.canvas.setPointerCapture(e.pointerId)
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()] as [{ x: number; y: number }, { x: number; y: number }]
      this.drag = null
      this.pinch = Math.hypot(a.x - b.x, a.y - b.y)
      this.pinchCenter = null
    }
  }

  private move = (e: PointerEvent): void => {
    if (this.pointers.has(e.pointerId)) this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()] as [{ x: number; y: number }, { x: number; y: number }]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      if (this.pinch) this.vp.rig.zoom(this.pinch / d)
      this.pinch = d
      if (this.pinchCenter) this.vp.rig.pan(c.x - this.pinchCenter.x, c.y - this.pinchCenter.y)
      this.pinchCenter = c
      return
    }
    if (!this.drag) return
    const dx = e.clientX - this.drag.x
    const dy = e.clientY - this.drag.y
    this.drag.x = e.clientX
    this.drag.y = e.clientY
    if (this.drag.pan) this.vp.rig.pan(dx, dy)
    else this.vp.rig.orbit(dx, dy)
  }

  private up = (e: PointerEvent): void => {
    this.pointers.delete(e.pointerId)
    this.pinch = 0
    this.pinchCenter = null
    this.drag = null
  }

  private wheel = (e: WheelEvent): void => {
    e.preventDefault()
    this.vp.rig.zoom(1 + e.deltaY * 0.001)
  }
}
