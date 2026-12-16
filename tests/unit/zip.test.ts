import { describe, expect, it } from 'vitest'
import { crc32, unzipStored, zipStored } from '../../src/export/zip'

describe('zip', () => {
  it('crc32 conocido', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })
  it('ida y vuelta con varios archivos', () => {
    const z = zipStored([
      { name: 'a.xml', data: '<a>ñ</a>' },
      { name: 'b.bin', data: new Uint8Array([0, 1, 2, 255]) },
    ])
    expect(new DataView(z.buffer).getUint32(0, true)).toBe(0x04034b50)
    const files = unzipStored(z)
    expect(new TextDecoder().decode(files['a.xml'])).toBe('<a>ñ</a>')
    expect([...files['b.bin']!]).toEqual([0, 1, 2, 255])
  })
  it('es reproducible', () => {
    expect(zipStored([{ name: 'x', data: 'y' }])).toEqual(zipStored([{ name: 'x', data: 'y' }]))
  })
})
