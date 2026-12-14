import * as THREE from 'three'
import { getActive } from '../model/actions'
import type { Store } from '../model/store'
import type { Montaje } from '../model/types'
import { makeLabel } from './label'
import type { Viewport } from './scene'

const key = (m: Montaje, selected: string | null): string =>
  `${m.activeScene}|${selected ?? ''}|` +
  getActive(m)
    .actors.map((a) => `${a.id},${a.name},${a.color},${a.position.x},${a.position.z}`)
    .join(';')

/** Capa 3D de los personajes de la escena activa (cilindro + cabeza + etiqueta). */
export class ActorLayer {
  private model: Montaje
  private k = ''
  private objs = new Map<string, THREE.Group>()

  constructor(
    private readonly vp: Viewport,
    store: Store,
    private readonly selected: () => string | null,
  ) {
    this.model = store.getState()
    this.rebuild()
    store.subscribe((m) => {
      this.model = m
      this.refresh()
    })
  }

  /** Recalcula si cambió algo visible, incluida la selección (que vive fuera del modelo). */
  refresh(): void {
    if (key(this.model, this.selected()) !== this.k) this.rebuild()
  }

  /** Objetos para el picking; todos los descendientes llevan `userData.aid`. */
  pickables(): THREE.Object3D[] {
    return this.vp.actorsGroup.children
  }

  /** Mueve el personaje en vivo mientras se arrastra. */
  previewPosition(id: string, x: number, z: number): void {
    this.objs.get(id)?.position.set(x, 0, z)
  }

  private rebuild(): void {
    const grp = this.vp.actorsGroup
    for (const child of [...grp.children]) {
      grp.remove(child)
      child.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
      })
    }
    this.objs = new Map()
    const sel = this.selected()
    this.k = key(this.model, sel)

    for (const a of getActive(this.model).actors) {
      const g = new THREE.Group()
      const mat = new THREE.MeshLambertMaterial({ color: a.color, emissive: a.id === sel ? 0x5a4310 : 0 })
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 1.3, 16), mat)
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12), mat)
      const label = makeLabel(a.name, '#ffffff')
      body.position.y = 0.65
      head.position.y = 1.5
      label.scale.set(2.4, 0.54, 1)
      label.position.y = 2.2
      g.add(body, head, label)
      g.children.forEach((o) => (o.userData.aid = a.id))
      g.position.set(a.position.x, 0, a.position.z)
      this.objs.set(a.id, g)
      grp.add(g)
    }
  }
}
