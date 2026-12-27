import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'

// Minimal PNG encoder: solid background + simple centered "bar" glyph (dumbbell-ish).
function makePng(size, bg, fg) {
  const width = size
  const height = size
  const raw = Buffer.alloc((width * 4 + 1) * height)

  const barThickness = Math.round(size * 0.16)
  const barY0 = Math.round(size * 0.42)
  const barY1 = Math.round(size * 0.58)
  const plateW = Math.round(size * 0.14)
  const plateMarginX = Math.round(size * 0.14)

  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1)
    raw[rowStart] = 0 // filter type none
    for (let x = 0; x < width; x++) {
      const idx = rowStart + 1 + x * 4
      let [r, g, b] = bg
      const inBar = y >= barY0 && y <= barY1
      const inLeftPlate = x >= plateMarginX && x < plateMarginX + plateW
      const inRightPlate = x >= width - plateMarginX - plateW && x < width - plateMarginX
      const inHandle = x >= plateMarginX + plateW && x < width - plateMarginX - plateW

      if (inBar && (inLeftPlate || inRightPlate)) {
        ;[r, g, b] = fg
      } else if (inHandle && y >= Math.round(size * 0.46) && y <= Math.round(size * 0.54)) {
        ;[r, g, b] = fg
      }

      raw[idx] = r
      raw[idx + 1] = g
      raw[idx + 2] = b
      raw[idx + 3] = 255
    }
  }

  const idat = deflateSync(raw)

  function chunk(type, data) {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length, 0)
    const typeBuf = Buffer.from(type, 'ascii')
    const crcBuf = Buffer.alloc(4)
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
    return Buffer.concat([len, typeBuf, data, crcBuf])
  }

  const crcTable = []
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    crcTable[n] = c >>> 0
  }
  function crc32(buf) {
    let c = 0xffffffff
    for (let i = 0; i < buf.length; i++) {
      c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
    }
    return (c ^ 0xffffffff) >>> 0
  }

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type RGBA
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

mkdirSync(new URL('../public/icons', import.meta.url), { recursive: true })

const bg = [11, 15, 13] // near-black
const fg = [132, 204, 22] // lime-500

for (const size of [192, 512]) {
  const png = makePng(size, bg, fg)
  writeFileSync(new URL(`../public/icons/icon-${size}.png`, import.meta.url), png)
}

console.log('Icons written.')
