import * as THREE from 'three'

/** Etiqueta de texto como sprite siempre de cara a la cámara. */
export function makeLabel(text: string, color = '#f2c46d'): THREE.Sprite {
  const c = document.createElement('canvas')
  c.width = 320
  c.height = 72
  const x = c.getContext('2d')
  if (x) {
    x.font = '600 32px "Inter Variable", system-ui, sans-serif'
    x.textAlign = 'center'
    x.fillStyle = 'rgba(10,9,16,.8)'
    x.fillRect(0, 8, 320, 56)
    x.fillStyle = color
    x.fillText(text, 160, 48, 300)
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }))
  s.scale.set(3.2, 0.72, 1)
  s.renderOrder = 9
  return s
}
