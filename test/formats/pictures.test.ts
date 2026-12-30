import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { Decompress_Frame, Uncompress_Pieces } from '../../src/formats/aud.ts'
import { Load_Uncompress, Read_PCX_File } from '../../src/formats/cps.ts'
import { Get_Char } from '../../src/formats/font.ts'
import { Get_IconSet_MapHeight, Get_IconSet_MapWidth, Get_Stamp } from '../../src/formats/iconset.ts'
import { Build_Frame, Get_Build_Frame_Count, Get_Build_Frame_Height, Get_Build_Frame_Width } from '../../src/formats/keyframe.ts'
import { FastKey, MixFileClass } from '../../src/formats/mixfile.ts'
import { Extract_Shape, Extract_Shape_Count, Uncompress_Shape } from '../../src/formats/shp.ts'
import { Animate_Frame, Get_Animation_Frame_Count, Open_Animation } from '../../src/formats/wsa.ts'

const folder = process.env.RA_DATA ?? 'data'

type Emit = (pixels: Uint8Array | Int16Array | null | undefined) => void

/** For each kind of file: how to know it, and all that is in it. */
const kinds: Record<string, [(file: DataView) => boolean, (file: Uint8Array, emit: Emit) => void]> = {
  sound: [
    (file) => file.getUint8(11) === 99 && file.getUint32(2, true) + 12 === file.byteLength,
    (file, emit) => {
      for (const piece of Uncompress_Pieces(file, 1 << 12)) emit(piece)
    },
  ],
  shape: [
    (file) => {
      const end = 14 + file.getUint16(0, true) * 8
      return end + 4 <= file.byteLength && (file.getUint32(end, true) & 0xffffff) === file.byteLength
    },
    (file, emit) => {
      const size = Get_Build_Frame_Width(file) * Get_Build_Frame_Height(file)
      for (let frame = 0; frame < Get_Build_Frame_Count(file); frame++) emit(Build_Frame(file, frame, new Uint8Array(size)))
    },
  ],
  animation: [
    (file) => {
      const end = 14 + (file.getUint16(0, true) + 1) * 4
      return file.getUint16(6, true) === 320 && end + 4 <= file.byteLength && file.getUint32(end, true) + 768 === file.byteLength
    },
    (file, emit) => {
      const page = new Uint8Array(320 * 200)
      const animation = Open_Animation(file)
      const count = Get_Animation_Frame_Count(animation)
      // Forwards, and then from the last frame round to the second and back to the first.
      for (const frame of [...Array(count).keys(), 1, 0]) {
        Animate_Frame(animation, page, 320, frame)
        emit(page)
      }
    },
  ],
  icons: [
    (file) => file.getUint32(0, true) === 0x180018 && file.getUint32(12, true) === file.byteLength,
    (file, emit) => {
      const cells = Get_IconSet_MapWidth(file) * Get_IconSet_MapHeight(file)
      for (let icon = 0; icon < cells; icon++) emit(Get_Stamp(file, icon)?.Pixels)
    },
  ],
  font: [
    (file) => file.getUint16(0, true) === file.byteLength && file.getUint16(2, true) === 0x500,
    (file, emit) => {
      for (let chr = 32; chr < 128; chr++) emit(Get_Char(file, chr).Pixels)
    },
  ],
  cps: [
    (file) => file.getUint16(0, true) === file.byteLength - 2 && file.getUint16(2, true) === 4,
    (file, emit) => emit(Load_Uncompress(file)),
  ],
  pcx: [(file) => file.getUint32(0, true) === 0x0801050a, (file, emit) => emit(Read_PCX_File(file)?.Pixels)],
  mouse: [
    (file) => {
      const end = 2 + file.getUint16(0, true) * 4
      return end + 4 <= file.byteLength && file.getUint32(end, true) === file.byteLength - 2
    },
    (file, emit) => {
      for (let shape = 0; shape < Extract_Shape_Count(file); shape++) emit(Uncompress_Shape(Extract_Shape(file, shape)!)?.Pixels)
    },
  ],
}

/**
 * Files, pictures or pieces of sounds in them, and a hash of all, taken when each was equal to what the original's own functions make. Sounds follow
 * EA's assembly, not the SDL port.
 */
const expected: Record<string, [number, number, string]> = {
  sound: [307, 3407, '487a8a09e247143d'],
  shape: [503, 12305, 'e4920ebddce7c3ce'],
  animation: [31, 2108, '03b52840670fd79a'],
  icons: [653, 3264, '066abd91e49c6c21'],
  font: [12, 1152, '6a8fd1913a3a1b2d'],
  cps: [23, 23, 'c559b7b8e6aa02aa'],
  pcx: [23, 23, 'ec74c6b1f2c2ebf7'],
  mouse: [1, 222, '5e0a2191c8bddb76'],
}

test('every picture and sound in the data is what the original makes of it', { skip: !existsSync(folder) && 'no data' }, () => {
  const found: typeof expected = {}
  const hashes = new Map(Object.keys(kinds).map((kind) => [kind, createHash('sha256')]))
  for (const name of readdirSync(folder).filter((name) => /\.mix$/i.test(name)).sort()) {
    const mix = new MixFileClass(name, readFileSync(join(folder, name)), FastKey)
    for (const block of mix.HeaderBuffer) {
      const file = mix.Content(block)
      if (file.length < 26) continue
      const view = new DataView(file.buffer, file.byteOffset, file.byteLength)
      const kind = Object.keys(kinds).find((kind) => kinds[kind]![0](view))
      if (!kind) continue
      const entry = (found[kind] ??= [0, 0, ''])
      entry[0]++
      kinds[kind]![1](file, (pixels) => {
        if (!pixels) return
        entry[1]++
        hashes.get(kind)!.update(pixels)
      })
    }
  }
  for (const [kind, hash] of hashes) if (found[kind]) found[kind][2] = hash.digest('hex').slice(0, 16)
  assert.deepEqual(found, expected)
})

test("Westwood's own compression, which no file of the data uses", () => {
  // A raw sample, a step of -16 that wraps, steps of 4 and of 2 bits that stop at 255 and 0, a step of 15 and a run.
  const source = [0x80, 0x05, 0xb0, 0x40, 0xff, 0x00, 0x00, 0x80, 0x01, 0x40, 0x00, 0xaf, 0xc2]
  const dest = new Uint8Array(15)
  Decompress_Frame(Uint8Array.from(source), dest, dest.length)
  // From EA's assembly.
  assert.deepEqual([...dest], [5, 245, 253, 255, 253, 251, 249, 247, 1, 0, 0, 15, 15, 15, 15])
})
