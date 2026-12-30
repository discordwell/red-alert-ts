// Unpacks the films of the game and holds each picture, each palette and each sample against ffmpeg, which has to be on the PATH.
//
//   node tools/films.ts FOLDER                 all films in the folder: in MOVIES1.MIX, MOVIES2.MIX, MAIN.MIX, REDALERT.MIX, and loose ones
//   node tools/films.ts FOLDER --part 3/12     the third of twelve parts of about the same size
//   node tools/films.ts FOLDER --original build/original/film/film     against the original's own player, which tools/original/build.sh makes
//
// Nothing is written into the folder. The exit code is 1 when a film differs.

import { spawn } from 'node:child_process'
import { createReadStream } from 'node:fs'
import { mkdtemp, open, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { constants, setPriority, tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { buffer } from 'node:stream/consumers'
import { parseArgs } from 'node:util'
import { VQName } from '../src/engine/all.ts'
import { _steps } from '../src/formats/aud.ts'
import { Calculate_CRC } from '../src/formats/crc.ts'
import { FastKey, MixFileClass } from '../src/formats/mixfile.ts'
import { type FilmSource, VQAClass, type VQAHeader } from '../src/formats/vqa.ts'

/** So many bytes of films take about a minute on a slow machine that has other work too. */
const MINUTE = 100e6
const HEADER = 1 << 16

const Hex = (crc: number): string => (crc >>> 0).toString(16).padStart(8, '0')
const Names = new Map(
  [
    ...VQName.flatMap((name) => [`${name}.VQA`, `${name}.VQP`]),
    ...['MOVIES1', 'MOVIES2', 'NCHIRES', 'HIRES', 'LORES', 'LOCAL', 'SPEECH', 'CONQUER', 'GENERAL', 'ALLIES', 'RUSSIAN', 'SOUNDS', 'SCORES', 'TEMPERAT', 'SNOW', 'INTERIOR', 'EXPAND', 'EXPAND2'].map((name) => `${name}.MIX`),
  ].map((name) => [Calculate_CRC(name), name]),
)

/** A piece of a file on the disk. */
class Piece implements FilmSource {
  readonly Name: string
  readonly Path: string
  readonly Start: number
  readonly Size: number

  constructor(name: string, path: string, start: number, size: number) {
    this.Name = name
    this.Path = path
    this.Start = start
    this.Size = size
  }

  async Read(start: number, end: number): Promise<Uint8Array> {
    const file = await open(this.Path)
    const { buffer, bytesRead } = await file.read(new Uint8Array(end - start), 0, end - start, this.Start + start)
    await file.close()
    return buffer.subarray(0, bytesRead)
  }
}

/** Finds the films in a MIX file, and in those of films that lie in it. Says what else there is. */
async function Look_Into(mix: Piece): Promise<Piece[]> {
  const header = new MixFileClass(mix.Name, await mix.Read(0, Math.min(HEADER, mix.Size)), FastKey)
  header.Unlink()
  const films: Piece[] = []
  const reels: Piece[] = []
  let others = ''
  for (const { CRC, Offset, Size } of header.HeaderBuffer) {
    const piece = new Piece(Names.get(CRC) ?? Hex(CRC), mix.Path, mix.Start + header.DataStart + Offset, Size)
    if (/^FORM[^]{4}WVQA$/.test(Buffer.from(await piece.Read(0, Math.min(12, Size))).toString('latin1'))) films.push(piece)
    else others += `\n  ${Hex(CRC)} ${String(Size).padStart(10)}  ${Names.get(CRC) ?? '?'}`
    if (/^(MOVIES\d*|NCHIRES)\.MIX$/.test(piece.Name)) reels.push(piece) // The second is in REDALERT.MIX and has the title film.
  }
  if (part === 1) console.log(`${mix.Name}${mix.Start > 0 ? ` in ${basename(mix.Path)}` : ''} has ${films.length} films${others && ` and${others}`}`)
  for (const reel of reels) films.push(...(await Look_Into(reel)))
  return films
}

/** The pictures of a reference one by one, each with its colours if they are new. */
interface Reference {
  readonly Pictures: AsyncIterable<{ Image: Uint8Array; Palette: Uint8Array | null }>
  /** What the sound has to be. */
  readonly Sound: () => Promise<Int16Array>
  /** What it says when something is wrong. */
  readonly Complaint: () => string
  readonly End: () => Promise<void>
}

async function* Records(stream: NodeJS.ReadableStream, size: number): AsyncGenerator<Uint8Array> {
  const record = new Uint8Array(size)
  let filled = 0
  for await (const chunk of stream as AsyncIterable<Buffer>) {
    for (let at = 0; at < chunk.length; ) {
      const count = Math.min(size - filled, chunk.length - at)
      record.set(chunk.subarray(at, at + count), filled)
      at += count
      filled += count
      if (filled < size) continue
      yield record
      filled = 0
    }
  }
  if (filled > 0) throw new Error('its last picture is cut off')
}

const Samples = (bytes: Uint8Array): Int16Array => new Int16Array(bytes.slice().buffer, 0, bytes.length >> 1)

/**
 * ADPCM once more, apart from the port's. A step has parts. The original rounds each of them down, ffmpeg their sum, so its sound drifts away by up to some
 * hundred. From the same bytes this gives both.
 */
function Decode(packed: Uint8Array, isOriginal: boolean): Int16Array {
  const samples = new Int16Array(packed.length * 2)
  let index = 0
  let sample = 0
  for (let i = 0; i < samples.length; i++) {
    const code = i & 1 ? packed[i >> 1]! >> 4 : packed[i >> 1]! & 15
    const size = code & 7
    const step = _steps[index]!
    const parts = (size & 4 ? step : 0) + (size & 2 ? step >> 1 : 0) + (size & 1 ? step >> 2 : 0) + (step >> 3)
    const difference = isOriginal ? parts : ((size * 2 + 1) * step) >> 3
    sample = Math.max(-32768, Math.min(32767, code & 8 ? sample - difference : sample + difference))
    index = Math.max(0, Math.min(88, index + (size < 4 ? -1 : size * 2 - 6)))
    samples[i] = sample
  }
  return samples
}

const Equal = (one: Int16Array, other: Int16Array): boolean => Buffer.compare(new Uint8Array(one.buffer), new Uint8Array(other.buffer)) === 0

function FFmpeg(film: Piece, { ImageWidth, ImageHeight, SampleRate }: VQAHeader): Reference {
  const input = ['-nostdin', '-v', 'error', '-f', 'wsvqa', '-i', `subfile,,start,${film.Start},end,${film.Start + film.Size},,:${film.Path}`]
  const picture = ['-map', '0:v:0', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'pal8', 'pipe:1']
  const sound = ['-map', '0:a:0', '-c:a', 'copy', '-f', 'data', 'pipe:3', '-map', '0:a:0', '-f', 's16le', 'pipe:4']
  const child = spawn('ffmpeg', [...input, ...picture, ...(SampleRate > 0 ? sound : [])], { stdio: ['ignore', 'pipe', 'pipe', 'pipe', 'pipe'] })
  child.on('error', (error) => {
    console.error(`ffmpeg does not start: ${error.message}`)
    process.exit(2)
  })
  let complaint = ''
  child.stderr!.on('data', (text) => (complaint += text))
  // All pipes are emptied side by side, or ffmpeg waits for one of them.
  const [packed, plain] = [3, 4].map((pipe) => buffer(child.stdio[pipe] as NodeJS.ReadableStream).then((all) => new Uint8Array(all)))
  const pixels = ImageWidth * ImageHeight
  return {
    Pictures: (async function* () {
      for await (const record of Records(child.stdout!, pixels + 1024)) {
        // The colours lie behind the picture: blue, green, red and one more, with 8 bits.
        yield { Image: record.subarray(0, pixels), Palette: Uint8Array.from({ length: 768 }, (_, i) => record[pixels + Math.floor(i / 3) * 4 + 2 - (i % 3)]! >> 2) }
      }
    })(),
    async Sound() {
      const theirs = Samples(await plain!)
      const bytes = await packed!
      return Equal(theirs, Decode(bytes, false)) ? Decode(bytes, true) : theirs
    },
    Complaint: () => complaint.trim().split('\n')[0]!,
    End: async () => void child.kill('SIGKILL'),
  }
}

/** The original's own player wants a file, and writes two. */
async function Original(program: string, film: Piece, { ImageWidth, ImageHeight }: VQAHeader): Promise<Reference> {
  const folder = await mkdtemp(join(tmpdir(), 'film-'))
  const [input, pictures, sound] = ['film', 'pictures', 'sound'].map((name) => join(folder, name)) as [string, string, string]
  await writeFile(input, await film.Read(0, film.Size))
  const child = spawn(program, [input, pictures, sound])
  const said = await buffer(child.stdout)
  return {
    Pictures: (async function* () {
      for await (const record of Records(createReadStream(pictures), 769 + ImageWidth * ImageHeight)) yield { Image: record.subarray(769), Palette: record[0] === 1 ? record.subarray(1, 769) : null }
    })(),
    Sound: async () => Samples(await readFile(sound)),
    Complaint: () => said.toString().trim(),
    End: () => rm(folder, { recursive: true }),
  }
}

/** Null when they agree. */
async function Compare(film: VQAClass, reference: Reference): Promise<{ difference: string | null; frames: number; samples: number }> {
  let difference: string | null = null
  let frames = 0
  const Differs = (what: string) => (difference ??= what)
  const sound: Int16Array[] = []
  // Black until the first palette, so that a film whose palettes are all missed does not agree.
  let ours = new Uint8Array(768)
  let theirs = new Uint8Array(768)
  try {
    for await (const picture of reference.Pictures) {
      const frame = await film.Next()
      if (frame === null) Differs(`it has no picture ${frames}`)
      if (difference !== null || frame === null) break
      ours = frame.Palette ?? ours
      theirs = picture.Palette?.slice() ?? theirs
      if (Buffer.compare(frame.Image, picture.Image) !== 0) Differs(`picture ${frames}, pixel ${frame.Image.findIndex((colour, at) => colour !== picture.Image[at])}`)
      if (Buffer.compare(ours, theirs) !== 0) Differs(`palette of picture ${frames}`)
      sound.push(frame.Sound)
      frames++
    }
    if (difference === null && (await film.Next()) !== null) Differs(`picture ${frames} is not in the reference`)
  } catch (error) {
    Differs((error as Error).message)
  }
  if (frames !== film.Header.Frames) Differs(`${frames} pictures of ${film.Header.Frames}`)

  let samples = 0
  if (film.Header.SampleRate > 0 && difference === null) {
    const wanted = await reference.Sound()
    for (const piece of sound) {
      const wrong = piece.findIndex((sample, at) => sample !== wanted[samples + at])
      if (wrong !== -1) Differs(`sample ${samples + wrong}`)
      samples += piece.length
    }
    // The player stops at the last picture and does not read the sound behind it.
    if (wanted.length - samples > film.Header.SampleRate / film.Header.FPS) Differs(`${wanted.length} samples and not ${samples}`)
  }
  return { difference, frames, samples }
}

const { values, positionals } = parseArgs({ allowPositionals: true, options: { part: { type: 'string', default: '1/1' }, original: { type: 'string' } } })
const [part, parts] = values.part.split('/').map(Number) as [number, number]
if (positionals.length === 0 || !(part >= 1 && part <= parts)) throw new Error('node tools/films.ts FOLDER... [--part 3/12] [--original PROGRAM]')
setPriority(constants.priority.PRIORITY_LOW)

const found = new Map<string, Piece>()
for (const folder of positionals) {
  for (const name of (await readdir(folder)).sort()) {
    if (name.startsWith('.')) continue // What macOS puts beside a file on a disk of another kind is called ._NAME.
    const path = resolve(folder, name)
    const Whole = async () => new Piece(name.toUpperCase(), path, 0, (await stat(path)).size)
    const films = /^(MAIN|MOVIES\d*|REDALERT|NCHIRES)\.MIX$/i.test(name) ? await Look_Into(await Whole()) : /\.VQA$/i.test(name) ? [await Whole()] : []
    // Both discs have some films, and one may lie in two places.
    for (const film of films) found.set(`${film.Name} ${film.Size}`, film)
  }
}

// The largest go first, each to the part that has the least.
const shares = Array.from({ length: parts }, () => ({ Size: 0, Films: [] as Piece[] }))
for (const film of [...found.values()].sort((a, b) => b.Size - a.Size)) {
  const share = shares.reduce((least, other) => (other.Size < least.Size ? other : least))
  share.Size += film.Size
  share.Films.push(film)
}
if (found.size === 0) {
  console.log('There is no film: neither MAIN.MIX, MOVIES1.MIX, MOVIES2.MIX or REDALERT.MIX with films in it, nor a .VQA')
  process.exit(1)
}
const { Size, Films } = shares[part - 1]!
const all = [...found.values()].reduce((sum, film) => sum + film.Size, 0)
console.log(`${found.size} films with ${(all / 1e6).toFixed(0)} MB, to be split into --part 1/${Math.ceil(all / MINUTE)} and so on for about a minute each. This run has ${Films.length} with ${(Size / 1e6).toFixed(0)} MB.`)

let wrong = 0
for (const film of Films) {
  const start = performance.now()
  const vqa = await VQAClass.Open(film)
  let line = `${film.Name.padEnd(12)} ${(film.Size / 1e6).toFixed(1).padStart(5)} MB`
  let difference: string | null = 'it does not open'
  if (vqa !== null) {
    const { ImageWidth, ImageHeight, FPS, SampleRate } = vqa.Header
    const reference = values.original === undefined ? FFmpeg(film, vqa.Header) : await Original(values.original, film, vqa.Header)
    const result = await Compare(vqa, reference)
    await reference.End()
    difference = result.difference
    if (difference !== null && reference.Complaint()) difference += ` (${reference.Complaint()})`
    line += ` ${String(result.frames).padStart(5)} pictures of ${ImageWidth} x ${ImageHeight}, ${FPS} a second, `
    line += SampleRate === 0 ? 'no sound' : `${String(result.samples).padStart(8)} samples of ${SampleRate} Hz`
  }
  if (difference !== null) wrong++
  console.log(`${line}  ${difference === null ? 'agrees' : 'DIFFERS: ' + difference}  ${((performance.now() - start) / 1000).toFixed(1)} s`)
}
console.log(wrong === 0 ? `all ${Films.length} films agree` : `${wrong} of ${Films.length} films differ`)
process.exitCode = wrong === 0 && Films.length > 0 ? 0 : 1
