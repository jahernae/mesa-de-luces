/** Planta de focos en MVR (My Virtual Rig, GDTF/MVR 1.5) para visualizadores y mesas. */
import { typeDef } from '../model/fixture-types'
import type { Fixture, Montaje, Vec3 } from '../model/types'
import { zipStored } from './zip'

type V3 = [number, number, number]

/** App (m; x derecha, y arriba, z hacia el público) → MVR (mm; X derecha, Y fondo, Z arriba). */
export const toMvrPoint = (p: Vec3): V3 => [p.x * 1000, -p.z * 1000, p.y * 1000]

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}

/** Ejes locales u, v, w y origen o. El haz (GDTF) sale por −w, hacia el objetivo. */
export function fixtureMatrix(pos: Vec3, target: Vec3): { u: V3; v: V3; w: V3; o: V3 } {
  const o = toMvrPoint(pos)
  const beam = norm(sub(toMvrPoint(target), o))
  const w: V3 = [-beam[0], -beam[1], -beam[2]]
  const ref: V3 = Math.abs(w[2]) < 0.99 ? [0, 0, 1] : [0, 1, 0]
  const u = norm(cross(ref, w))
  return { u, v: cross(w, u), w, o }
}

/** Punto de enfoque del foco en la escena activa (x, z de la escena; altura del foco). */
export function aimPoint(m: Montaje, f: Fixture): Vec3 {
  const st = m.scenes[m.activeScene]?.states[f.id]
  return st ? { x: st.target.x, y: f.target.y, z: st.target.z } : f.target
}

// --- UUID v5 (SHA-1 síncrono) ---
function sha1(bytes: Uint8Array): Uint8Array {
  const ml = bytes.length
  const len = (((ml + 8) >> 6) + 1) * 64
  const b = new Uint8Array(len)
  b.set(bytes)
  b[ml] = 0x80
  const dv = new DataView(b.buffer)
  dv.setUint32(len - 4, (ml * 8) >>> 0)
  dv.setUint32(len - 8, Math.floor((ml * 8) / 2 ** 32))
  let h0 = 0x67452301,
    h1 = 0xefcdab89,
    h2 = 0x98badcfe,
    h3 = 0x10325476,
    h4 = 0xc3d2e1f0
  const w = new Uint32Array(80)
  const rol = (x: number, n: number) => (x << n) | (x >>> (32 - n))
  for (let i = 0; i < len; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = dv.getUint32(i + t * 4)
    for (let t = 16; t < 80; t++) w[t] = rol(w[t - 3]! ^ w[t - 8]! ^ w[t - 14]! ^ w[t - 16]!, 1)
    let a = h0,
      bb = h1,
      c = h2,
      d = h3,
      e = h4
    for (let t = 0; t < 80; t++) {
      const [f, k] =
        t < 20
          ? [(bb & c) | (~bb & d), 0x5a827999]
          : t < 40
            ? [bb ^ c ^ d, 0x6ed9eba1]
            : t < 60
              ? [(bb & c) | (bb & d) | (c & d), 0x8f1bbcdc]
              : [bb ^ c ^ d, 0xca62c1d6]
      const tmp = (rol(a, 5) + f + e + k + w[t]!) >>> 0
      e = d
      d = c
      c = rol(bb, 30) >>> 0
      bb = a
      a = tmp
    }
    h0 = (h0 + a) >>> 0
    h1 = (h1 + bb) >>> 0
    h2 = (h2 + c) >>> 0
    h3 = (h3 + d) >>> 0
    h4 = (h4 + e) >>> 0
  }
  const out = new Uint8Array(20)
  const ov = new DataView(out.buffer)
  ;[h0, h1, h2, h3, h4].forEach((h, i) => ov.setUint32(i * 4, h))
  return out
}

const NS_URL = '6ba7b8119dad11d180b400c04fd430c8'

/** UUID v5 (espacio URL) en mayúsculas: estable para el mismo nombre. */
export function stableUuid(name: string): string {
  const ns = Uint8Array.from(NS_URL.match(/../g)!.map((h) => parseInt(h, 16)))
  const nb = new TextEncoder().encode(name)
  const all = new Uint8Array(ns.length + nb.length)
  all.set(ns)
  all.set(nb, ns.length)
  const h = sha1(all).subarray(0, 16)
  h[6] = (h[6]! & 0x0f) | 0x50
  h[8] = (h[8]! & 0x3f) | 0x80
  const hex = [...h]
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const ascii = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_|_$/g, '') || 'Foco'
const f3 = (v: V3): string => `{${v.map((c) => (Object.is(c, -0) ? 0 : c).toFixed(6)).join(',')}}`

export function mvrXml(m: Montaje): string {
  const fixtures = [...m.fixtures].sort((a, b) => a.channel - b.channel)
  const items = fixtures.map((f) => {
    const { u, v, w, o } = fixtureMatrix(f.position, aimPoint(m, f))
    const ch = f.channel
    return `          <Fixture name="${esc(f.name)}" uuid="${stableUuid('mesa-luces/' + f.id)}">
            <Matrix>${f3(u)}${f3(v)}${f3(w)}${f3(o)}</Matrix>
            <GDTFSpec>Generic@${ascii(typeDef(f.type).name)}.gdtf</GDTFSpec>
            <GDTFMode>Dimmer</GDTFMode>
            <FixtureID>${ch}</FixtureID>
            <FixtureIDNumeric>${ch}</FixtureIDNumeric>
            <UnitNumber>${ch}</UnitNumber>
            <Addresses>
              <Address break="0">${ch}</Address>
            </Addresses>
          </Fixture>`
  })
  return `<?xml version="1.0" encoding="UTF-8" standalone="no" ?>
<GeneralSceneDescription verMajor="1" verMinor="5" provider="Mesa de luces" providerVersion="${__APP_VERSION__}">
  <UserData/>
  <Scene>
    <Layers>
      <Layer name="Focos" uuid="${stableUuid('mesa-luces/layer')}">
        <ChildList>
${items.join('\n')}
        </ChildList>
      </Layer>
    </Layers>
  </Scene>
</GeneralSceneDescription>
`
}

/** Archivo .mvr (zip) listo para descargar. */
export function montajeToMvr(m: Montaje): Uint8Array {
  return zipStored([{ name: 'GeneralSceneDescription.xml', data: mvrXml(m) }])
}
