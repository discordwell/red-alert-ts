import assert from 'node:assert/strict'
import { test } from 'node:test'
import { type FilmSource, VQAClass, type VQAFrame } from '../../src/formats/vqa.ts'
import { Make_VQA } from './vqa-maker.ts'

const In_Memory = (film: Uint8Array): FilmSource => ({ Size: film.length, Read: async (start, end) => film.subarray(start, end) })

const width = 318 // Not made of whole blocks: the two columns that are left over stay black.
const height = 21
const Picture = (frame: number, x: number, y: number) => (y % 4 < 2 ? 40 + frame : ((x >> 1) + frame * 3) % 200)
const Palette = (frame: number) => (frame % 5 === 0 ? new Uint8Array(768).fill(frame) : null)
const Sound = (sample: number) => Math.round(Math.sin(sample * 0.05) * Math.min(sample, 9000))
const film = Make_VQA({ Frames: 21, Width: width, Height: height, Picture, Palette, Sound })

test('a film comes back as it was made: pictures, palettes and sound', async () => {
  const vqa = await VQAClass.Open(In_Memory(film))
  assert.ok(vqa)
  assert.deepEqual(vqa.Header, { Frames: 21, ImageWidth: width, ImageHeight: height, FPS: 15, SampleRate: 22050, Channels: 1 })
  let samples = 0
  let frame = 0
  for (let next: VQAFrame | null; (next = await vqa.Next()) !== null; frame++) {
    const wanted = Uint8Array.from({ length: width * height }, (_, i) => {
      const x = i % width
      const y = Math.floor(i / width)
      return x < 316 && y < 20 ? Picture(frame, x, y) : 0
    })
    assert.deepEqual(next.Image, wanted, `picture ${frame}`)
    assert.deepEqual(next.Palette, Palette(frame), `palette ${frame}`)
    for (const sample of next.Sound) assert.ok(Math.abs(sample - Sound(samples++)) < 700, `sample ${samples - 1}`)
  }
  assert.equal(frame, 21)
  assert.equal(samples, 11024 + 21 * 1470)
})

test('a film of 640 by 400 with blocks of 4 by 4 comes back as it was made: the title film is one', async () => {
  // On the left blocks of one colour, on the right 3900 different ones, more than a codebook for blocks of 4 by 2 can hold. LCW ends at 64 KB.
  const Title = (frame: number, x: number, y: number) => (x < 484 ? frame : [x >> 2, y >> 2, x & 3, 7][y & 3]!)
  const vqa = await VQAClass.Open(In_Memory(Make_VQA({ Frames: 9, Width: 640, Height: 400, BlockHeight: 4, Groupsize: 4, Picture: Title })))
  assert.ok(vqa)
  let frame = 0
  for (let next: VQAFrame | null; (next = await vqa.Next()) !== null; frame++) {
    assert.ok(next.Image.every((colour, i) => colour === Title(frame, i % 640, Math.floor(i / 640))), `picture ${frame}`)
  }
  assert.equal(frame, 9)
})

test('a film that is cut off, damaged or cannot be read further ends early', async () => {
  const Count = async (source: FilmSource) => {
    const vqa = await VQAClass.Open(source)
    let frames = 0
    while (vqa && (await vqa.Next())) frames++
    return frames
  }
  const cut: number[] = []
  for (let length = 0; length <= film.length; length += 97) cut.push(await Count(In_Memory(film.subarray(0, length))))
  assert.deepEqual(cut, cut.toSorted((a, b) => a - b))
  assert.ok(cut.includes(0) && cut.includes(10) && !cut.includes(5), 'the original plays no film of less than 6 frames')

  for (let seed = 1; seed <= 300; seed++) {
    const damaged = film.slice()
    for (let i = 0; i < 5; i++) damaged[(seed * 7919 + i * i * 104729) % damaged.length] = seed * (i + 3)
    assert.ok((await Count(In_Memory(damaged))) <= 0xffff)
  }

  // Each block has another colour, so that the film is longer than what is read at a time.
  const Noise = (frame: number, x: number, y: number) => ((((x >> 2) + 1) * 7919 * ((y >> 1) + frame + 3)) >> 3) & 255
  const long = Make_VQA({ Frames: 250, Width: 64, Height: 40, Picture: Noise })
  let reads = 0
  const frames = await Count({
    Size: long.length,
    Read: async (start, end) => {
      if (reads++ > 0) throw new Error('the disc is gone')
      return long.subarray(start, end)
    },
  })
  assert.ok(frames > 0 && frames < 250)
})
