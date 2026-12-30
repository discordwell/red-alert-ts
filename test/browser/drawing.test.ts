// The drawing against the assembly of Electronic Arts' first release. That assembly was built for 32 bits, and made these
// calls on these made-up frames, icons, letters and palette. Each number is a hash of the page after a call.

import assert from 'node:assert/strict'
import test from 'node:test'
import { Interpolate_2X_Scale } from '../../src/browser/blit.ts'
import { Buffer_Frame_To_Page } from '../../src/browser/blit-keyfbuf.ts'
import { Buffer_To_Page } from '../../src/browser/drawbuff.ts'
import { Font, Set_Font, Set_Font_Palette_Range } from '../../src/browser/drawbuff-font.ts'
import { Buffer_Draw_Stamp_Clip } from '../../src/browser/drawbuff-stamp.ts'
import { Build_Fading_Table } from '../../src/browser/remap.ts'
import { PaletteClass } from '../../src/browser/remap-palette.ts'
import { GraphicBufferClass, GraphicViewPortClass } from '../../src/browser/screen.ts'

function Noise(bytes: Uint8Array, seed: number): Uint8Array {
  for (let i = 0; i < bytes.length; i++) {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    bytes[i] = seed >>> 11
  }
  return bytes
}

function Hash(bytes: Uint8Array): string {
  let hash = 0x811c9dc5
  for (const byte of bytes) hash = Math.imul(hash ^ byte, 0x01000193)
  return (hash >>> 0).toString(16).padStart(8, '0')
}

/** Noise with holes: a third of it is 0. */
const Holes = (length: number, seed: number) => Noise(new Uint8Array(length), seed).map((v) => (v % 3 ? v : 0))

const Frames = [{ w: 24, h: 24, p: Holes(576, 11) }, { w: 37, h: 9, p: Holes(333, 12) }]
Frames[0].p.fill(0, 48, 96) // two empty lines
Frames[0].p.fill(7, 96, 144) // and two without a translucent color

const Palettes = [Noise(new Uint8Array(768), 13).map((v) => v & 63)]

// A table for fading, one with holes for icons, and one for translucency: every fourth color has one of two tables.
const Tables = [Noise(new Uint8Array(256), 14), Holes(256, 15), Noise(new Uint8Array(768), 16), Noise(new Uint8Array(768), 17)]
for (let color = 0; color < 256; color++) {
  Tables[2][color] = color % 4 ? 0xff : (color >> 2) & 1
  Tables[3][color] = color & 1
}

/** Four icons of 24 by 24 on a map of 3 by 2 cells, two of them empty. Icon 1 lets color 0 through. */
const Iconset = new Uint8Array(40 + 4 * 576 + 6 + 4 + 6)
const header = new DataView(Iconset.buffer)
;[24, 24, 4, 0, 3, 2].forEach((value, index) => header.setInt16(index * 2, value, true))
;[Iconset.length, 40, 0, 0, 40 + 2304 + 6, 40 + 2304 + 10, 40 + 2304].forEach((value, index) => header.setInt32(12 + index * 4, value, true))
Iconset.set(Holes(2304, 18), 40)
Iconset.set([0, 1, 255, 2, 3, 255, 0, 1, 0, 0], 40 + 2304)
const Iconsets = [Iconset]

/** Letters of 3 to 8 by up to 10 pixels, in a font 12 high. */
const Letters = new Uint8Array(20 + 512 + 256 + 512 + 128 * 40)
const font = new DataView(Letters.buffer)
;[Letters.length, 0x500, 14, 20, 532, 1300, 788].forEach((value, index) => font.setUint16(index * 2, value, true))
Letters[14 + 4] = 12
Letters[14 + 5] = 8
Noise(Letters.subarray(1300), 19)
for (let letter = 0; letter < 128; letter++) {
  font.setUint16(20 + letter * 2, 1300 + letter * 40, true)
  Letters[532 + letter] = 3 + (letter % 6)
  Letters[788 + letter * 2] = letter % 3
  Letters[788 + letter * 2 + 1] = 1 + (letter % 10)
}
const Fonts = [Letters]

const Cases = `
attach 0 0 0 0 640 400 | attach 1 0 -5 390 200 90 | attach 2 0 100 50 200 120 | attach 3 1 0 0 320 200 | attach 4 2 3 4 40 30
clear 1 9 | put 2 199 119 5 | put 2 200 3 5 | get 2 199 119 | get 2 -1 0
line 2 5 5 150 40 1 | line 2 150 90 5 7 2 | line 2 -50 -30 260 140 3 | line 2 -9 60 90 -40 4 | line 2 -20 100 70 300 5 | line 2 120 -7 260 90 6 | line 2 -32 153 42 66 6 | line 2 279 -42 146 11 6 | line 2 -61 133 263 -29 6 | line 2 30 119 30 -8 7 | line 2 250 8 -3 8 8 | line 2 9 9 9 9 9 | line 2 300 5 250 9 9
fill 2 180 100 260 90 10 | fill 2 -5 -5 3 2 11 | fill 2 65546 20 14 23 12 | fill 2 -9 5 -2 8 13
remap 2 -4 30 60 200 0 | noise 3 77 | tobuffer 2 -3 -2 50 40 2000 | tobuffer 2 170 100 50 40 999 | noise 3 78 | topage 2 -7 -9 60 50 | topage 2 170 90 60 50
blit 2 2 10 10 14 12 90 60 0 | blit 2 2 14 12 10 10 90 60 0 | blit 2 2 10 10 13 10 90 60 1 | blit 2 2 13 10 10 10 90 60 1 | blit 3 2 -8 -6 -20 -10 150 90 0 | blit 3 2 100 50 90 60 300 300 1
scale 3 2 0 0 5 5 24 24 72 72 0 -1 | scale 3 2 0 0 -9 -20 24 24 100 90 1 1 | scale 3 2 -4 -5 60 30 100 90 37 200 1 -1 | scale 3 2 200 100 150 60 100 100 77 33 0 0 | scale 3 0 0 0 0 0 320 200 640 400 0 -1
fontpal 0 15 0 40 41 42 43 0 45 46 47 48 49 50 51 52 53 54 | print 2 10 5 0 200 0 1 2 t 72 101 108 108 111 13 116 104 101 114 101 10 33 | print 2 150 70 0 201 90 0 0 t 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 | print 2 0 110 0 1 0 0 0 t 65 | print 2 0 100 0 1 0 0 0 t 65 13 66
stamp 2 0 0 20 20 -1 0 0 200 120 | stamp 2 0 1 50 20 -1 0 0 200 120 | stamp 2 0 2 80 20 -1 0 0 200 120 | stamp 2 0 3 -9 -8 -1 10 12 90 80 | stamp 2 0 1 75 65 -1 10 12 90 80 | stamp 2 0 4 75 -10 1 10 12 90 80 | stamp 2 0 0 90 5 -1 10 12 90 80
frame 2 0 40 30 4192 2 -1 0 0 1 | frame 2 0 60 30 4160 3 -1 0 0 1 | frame 2 0 20 60 64 -1 -1 0 0 1 | frame 2 0 190 110 4160 3 -1 0 0 1 | frame 2 1 60 60 4416 2 0 1 0 1 | frame 2 1 60 80 4416 3 0 1 0 1 | frame 2 1 -9 -2 320 -1 0 2 0 1 | frame 2 1 100 90 576 -1 -1 0 5 1 | frame 2 1 100 100 4096 3 -1 0 0 1
fadetable 0 12 130 | fadetable 0 200 300 | interp 4 0 0 | interp 4 0 1
`.trim().split(/ \| |\n/)

const Expected = `
fdbc0529 fdbc0529 fdbc0529 c771b0fe dffc71f5 db20bc6c d56cc007 d56cc007 000c5540 050c5d1f 31b137ae 57a8af5f 96ddca06 e16d5b48
e16d5b48 b8eb49b4 06156f2f 3587db32 29a91ce6 146cae66 bc3b6e76 2c1a5d1b 2c1a5d1b d1629de6 241ca76f 5bc52728 5bc52728 df5dd96f
811c9dc5 ac8d96ac d71f0085 811c9dc5 ed029654 853b844e fd279ee6 e83fb38e b682d39c 48693522 2d5d441c 7f848775 b202608f 694957c7
06b90344 e80cdaaa 9100e049 811c9dc5 6c623eba e152349c e152349c 5b1354dd 6a6eac0c 620ee629 620ee629 5a2b6475 220bf465 a2945e01
a2945e01 7fc60dc0 f28d26f2 04ef203e 33354772 177f7654 7c467159 00cc2b35 da3a12b1 ef1fee37 34b58fb1 7d941080 c47b14a7 aef6b05f
`.trim().split(/\s/)

/** What the assembly's caller does for a line of Cases. Returns the bytes to look at. */
const Pages = [new GraphicBufferClass(640, 400), new GraphicBufferClass(320, 200), new GraphicBufferClass(50, 40)]
const Views = Array.from({ length: 5 }, () => new GraphicViewPortClass())
const Scratch = new Uint8Array(70000)
const Table = (index: number) => (index < 0 ? null : Tables[index])

function Call(line: string): Uint8Array {
  const [numbers, text = ''] = line.split(' t ')
  const [name, ...a] = numbers.split(' ').map((word, index) => (index ? Number(word) : word)) as [string, ...number[]]
  const view = Views[a[0]]
  switch (name) {
    case 'attach': view.Attach(Pages[a[1]], a[2], a[3], a[4], a[5]); break
    case 'clear': view.Clear(a[1]); break
    case 'put': view.Put_Pixel(a[1], a[2], a[3]); break
    case 'get': return Uint8Array.of(view.Get_Pixel(a[1], a[2]))
    case 'line': view.Draw_Line(a[1], a[2], a[3], a[4], a[5]); break
    case 'fill': view.Fill_Rect(a[1], a[2], a[3], a[4], a[5]); break
    case 'remap': view.Remap(a[1], a[2], a[3], a[4], Table(a[5])); break
    case 'noise': Noise(Scratch, a[1]); return new Uint8Array(0)
    case 'tobuffer': Scratch.fill(0); view.To_Buffer(a[1], a[2], a[3], a[4], Scratch, a[5]); return Scratch
    case 'topage': Buffer_To_Page(a[1], a[2], a[3], a[4], Scratch, view); break
    case 'blit': view.Blit(Views[a[1]], a[2], a[3], a[4], a[5], a[6], a[7], a[8] === 1); return Views[a[1]].Buffer
    case 'scale': view.Scale(Views[a[1]], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10] === 1, Table(a[11])); return Views[a[1]].Buffer
    case 'fontpal': Set_Font_Palette_Range(a.slice(2), a[0], a[1]); return new Uint8Array(0)
    case 'print':
      Set_Font(Fonts[a[3]])
      Font.FontXSpacing = a[6]
      Font.FontYSpacing = a[7]
      view.Print(String.fromCharCode(...text.split(' ').map(Number)), a[1], a[2], a[4], a[5])
      break
    case 'stamp': Buffer_Draw_Stamp_Clip(view, Iconsets[a[1]], a[2], a[3], a[4], Table(a[5]), a[6], a[7], a[8], a[9]); break
    case 'frame': {
      const { w, h, p } = Frames[a[1]]
      Buffer_Frame_To_Page(a[2], a[3], w, h, p, view, a[4], Table(a[5]), Table(a[6]), a[7], a[8])
      break
    }
    case 'fadetable': {
      const table = new Uint8Array(256)
      Build_Fading_Table(new PaletteClass(Palettes[a[0]]), table, a[1], a[2])
      return table
    }
    case 'interp': Interpolate_2X_Scale(view, Views[a[1]], Noise(new Uint8Array(65536), 20), a[2] === 1); return Views[a[1]].Buffer
    default: throw new Error(name)
  }
  return view.Buffer
}

test('drawing gives the same pages as the assembly of 1996', () => {
  Pages.forEach((page, index) => Noise(page.Buffer, index + 1))
  Cases.forEach((line, index) => assert.equal(Hash(Call(line)), Expected[index], line))
})
