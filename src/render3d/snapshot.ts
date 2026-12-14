import { setActiveScene } from '../model/actions'
import type { Store } from '../model/store'
import type { FixtureLayer } from './fixtures'
import type { Viewport } from './scene'

/** Fotografía cada escena desde la vista de sala y deja la app como estaba. */
export async function captureScenes(vp: Viewport, store: Store, fixtures: FixtureLayer): Promise<{ images: string[]; ratio: number }> {
  const keepScene = store.getState().activeScene
  const keepHouse = fixtures.houseTarget
  const keepCam = vp.rig.save()
  fixtures.capture = true
  fixtures.houseTarget = 0.3
  vp.rig.setView('sala', vp.sx, vp.sy, vp.sz)
  const images: string[] = []
  try {
    for (let i = 0; i < store.getState().scenes.length; i++) {
      store.dispatch(setActiveScene(i))
      fixtures.snap()
      vp.render()
      images.push(vp.canvas.toDataURL('image/jpeg', 0.85))
      await new Promise((r) => setTimeout(r, 0))
    }
  } finally {
    fixtures.capture = false
    fixtures.houseTarget = keepHouse
    store.dispatch(setActiveScene(keepScene))
    fixtures.snap()
    vp.rig.restore(keepCam)
  }
  return { images, ratio: vp.canvas.height / vp.canvas.width }
}
