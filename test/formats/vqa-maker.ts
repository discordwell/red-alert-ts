// Writes films (.VQA) of made-up pictures and sound, for tests: the game's own films are not in the repository.

import { LCW_Comp } from '../../src/formats/lcw.ts'

export interface MadeFilm {
  /** The original plays none with less than 6. */
  Frames: number
  Width?: number
  Height?: number
  FPS?: number
  /** The codebook changes after so many frames. */
  Groupsize?: number
  /** The colour of a pixel. The codebook of a group has room for 3840 different blocks of 4 by 2. */
  Picture: (frame: number, x: number, y: number) => number
  /** 256 times red, green and blue from 0 to 63, when the frame brings a new palette. Without this the first frame brings shades of grey. */
  Palette?: (frame: number) => ArrayLike<number> | null
  /** The sample at this place, -32768 to 32767. Without this the film has no sound. As in the real films there is half a second more of it than of pictures. */
  Sound?: (sample: number) => number
  SampleRate?: number
}

export function Make_VQA(film: MadeFilm): Uint8Array {
  const { Frames, Width = 320, Height = 156, FPS = 15, Groupsize = 8, SampleRate = 22050 } = film
  const Palette = film.Palette ?? ((frame: number) => (frame === 0 ? Uint8Array.from({ length: 768 }, (_, i) => Math.floor(i / 12)) : null))
  const books: Uint8Array[] = []
  const pointers: Uint8Array[] = []
  for (let first = 0; first < Frames; first += Groupsize) {
    const book = new Map<string, number>()
    for (let frame = first; frame < Math.min(first + Groupsize, Frames); frame++) pointers.push(Make_Pointers(film.Picture, frame, Width, Height, book))
    books.push(Uint8Array.from([...book.keys()].flatMap((block) => block.split(',').map(Number))))
  }

  const parts: Uint8Array[] = []
  const compress = film.Sound && Compressor(film.Sound)
  if (compress) parts.push(Chunk('SND2', compress(Math.floor(SampleRate / 4))))
  for (let frame = 0; frame < Frames; frame++) {
    if (compress) parts.push(Chunk('SND2', compress(Math.floor(SampleRate / FPS / 2))))
    const inside: Uint8Array[] = []
    if (frame === 0) inside.push(Chunk('CBFZ', Compress(books[0]!)))
    // Each group brings the codebook of the next one, cut into pieces.
    const next = books[Math.floor(frame / Groupsize) + 1]
    if (next) {
      const packed = Compress(next)
      const size = Math.ceil(packed.length / Groupsize)
      inside.push(Chunk('CBPZ', packed.subarray((frame % Groupsize) * size, ((frame % Groupsize) + 1) * size)))
    }
    const palette = Palette(frame)
    if (palette) inside.push(Chunk('CPL0', Uint8Array.from(palette)))
    inside.push(Chunk('VPTZ', Compress(pointers[frame]!)))
    parts.push(Chunk('VQFR', ...inside))
  }
  const entries = Math.max(...books.map((book) => book.length / 8))
  return Make_File({ Frames, Width, Height, FPS, Groupsize, CBentries: entries, SampleRate: film.Sound ? SampleRate : 0 }, parts)
}

/** The numbers of a picture's blocks, the lower bytes first. A block that the codebook lacks is put into it. */
function Make_Pointers(Picture: MadeFilm['Picture'], frame: number, width: number, height: number, book: Map<string, number>): Uint8Array {
  const columns = width >> 2
  const entries = columns * (height >> 1)
  const pointers = new Uint8Array(entries * 2)
  for (let at = 0; at < entries; at++) {
    const x = (at % columns) * 4
    const y = Math.floor(at / columns) * 2
    const block = Array.from({ length: 8 }, (_, i) => Picture(frame, x + (i & 3), y + (i >> 2)) & 0xff)
    let index = 0x0f00 | block[0]!
    if (block.some((colour) => colour !== block[0])) {
      const key = block.join()
      if (!book.has(key)) book.set(key, book.size)
      index = book.get(key)!
      if (index >= 0x0f00) throw new Error('too many different blocks for one codebook')
    }
    pointers[at] = index
    pointers[entries + at] = index >> 8
  }
  return pointers
}

const _steps = [
  7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253,
  279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026,
  4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767,
]

/** ADPCM as VQA_sosCODECCompressData makes it: two samples in a byte. */
function Compressor(Sound: (sample: number) => number): (bytes: number) => Uint8Array {
  let at = 0
  let index = 0
  let predicted = 0
  const Code = () => {
    const step = _steps[index]!
    const wanted = Sound(at++) - predicted
    let left = Math.abs(wanted)
    let code = 0
    let difference = step >> 3
    for (let bit = 4, part = step; bit > 0; bit >>= 1, part >>= 1) {
      if (left < part) continue
      code |= bit
      left -= part
      difference += part
    }
    predicted = Math.max(-32768, Math.min(32767, predicted + (wanted < 0 ? -difference : difference)))
    index = Math.max(0, Math.min(88, index + (code < 4 ? -1 : (code - 3) * 2)))
    return wanted < 0 ? code | 8 : code
  }
  return (bytes) => Uint8Array.from({ length: bytes }, () => Code() | (Code() << 4))
}

export function Compress(data: Uint8Array): Uint8Array {
  if (data.length === 0) return Uint8Array.of(0x80)
  const packed = new Uint8Array(data.length * 2 + 16)
  return packed.slice(0, LCW_Comp(data, packed))
}

/** A name of 4 letters, the size and the data, filled up to an even size. */
export function Chunk(name: string, ...data: Uint8Array[]): Uint8Array {
  const size = data.reduce((sum, part) => sum + part.length, 0)
  const chunk = new Uint8Array(8 + size + (size & 1))
  chunk.set(new TextEncoder().encode(name))
  new DataView(chunk.buffer).setUint32(4, size)
  let at = 8
  for (const part of data) {
    chunk.set(part, at)
    at += part.length
  }
  return chunk
}

export interface MadeHeader {
  Frames: number
  Width: number
  Height: number
  FPS?: number
  Groupsize?: number
  CBentries: number
  /** 0 without sound. */
  SampleRate?: number
  Channels?: number
  Bits?: number
  Version?: number
}

/** A film out of chunks. */
export function Make_File(header: MadeHeader, parts: Uint8Array[]): Uint8Array {
  const { Frames, Width, Height, FPS = 15, Groupsize = 8, CBentries, SampleRate = 22050, Channels = 1, Bits = 16, Version = 2 } = header
  const data = new DataView(new ArrayBuffer(42))
  data.setUint16(0, Version, true)
  data.setUint16(2, SampleRate > 0 ? 1 : 0, true)
  data.setUint16(4, Frames, true)
  data.setUint16(6, Width, true)
  data.setUint16(8, Height, true)
  data.setUint8(10, 4) // blocks of 4 by 2
  data.setUint8(11, 2)
  data.setUint8(12, FPS)
  data.setUint8(13, Groupsize)
  data.setUint16(14, 256, true)
  data.setUint16(16, CBentries, true)
  data.setUint16(24, SampleRate, true)
  data.setUint8(26, Channels)
  data.setUint8(27, Bits)

  // FINF would say where each frame starts. No player looks at that, but the frames begin behind it.
  return Chunk('FORM', new TextEncoder().encode('WVQA'), Chunk('VQHD', new Uint8Array(data.buffer)), Chunk('FINF', new Uint8Array(Frames * 4)), ...parts)
}
