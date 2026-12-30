// Files that are read piece by piece, wherever they lie: on the player's disk, at an address, or inside a MIX file.

import { Calculate_CRC } from '../../formats/crc.ts'
import { FastKey, MixFileClass } from '../../formats/mixfile.ts'
import type { FilmSource } from '../../formats/vqa.ts'

/** The header of a MIX file has 12 bytes for each file in it, and the largest has a hundred films. */
const HEADER = 1 << 16
/** So many milliseconds a server may need for a part of a file. Neither the game nor a film waits longer. */
const PATIENCE = 15000

export interface Source extends FilmSource {
  /** Set when it lies on the player's disk, or in what the browser keeps. No part of it is in memory. */
  readonly Blob?: Blob
}

export const Of_Blob = (Blob: Blob): Source => ({
  Size: Blob.size, Blob, Read: async (start, end) => new Uint8Array(await Blob.slice(start, end).arrayBuffer()),
})

export const Of_Bytes = (data: Uint8Array): Source => ({ Size: data.length, Read: async (start, end) => data.slice(start, end) })

const Part = (whole: Source, start: number, size: number): Source =>
  whole.Blob !== undefined ? Of_Blob(whole.Blob.slice(start, start + size)) : { Size: size, Read: (from, to) => whole.Read(start + from, start + Math.min(to, size)) }

export const Read_Whole = (source: Source): Promise<Uint8Array> => source.Read(0, source.Size)

export async function Get(url: URL, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(url, init)
  if (!response.ok) throw new Error(`${response.url} answers ${response.status}`)
  return response
}

/** A file at an address, of which nobody has to know the size. It comes as a whole, or in parts if the server hands them out. */
export const Of_Address = (url: URL): Source => ({
  Size: Infinity,
  async Read(start, end) {
    if (end === Infinity) return new Uint8Array(await (await Get(url)).arrayBuffer())
    const response = await Get(url, { headers: { range: `bytes=${start}-${end - 1}` }, signal: AbortSignal.timeout(PATIENCE) })
    if (response.status === 206) return new Uint8Array(await response.arrayBuffer())
    void response.body?.cancel()
    throw new Error(`${url} comes only as a whole`)
  },
})

/** What a MIX file holds. Only its header has been read. */
export interface MixSource {
  /** Tells it from others of the same name. */
  readonly Mark: string
  Find(name: string): Source | null
}

export async function Open_Mix(name: string, source: Source): Promise<MixSource> {
  const mix = new MixFileClass(name, await source.Read(0, Math.min(HEADER, source.Size)), FastKey)
  mix.Unlink()
  return {
    Mark: `${name} ${Calculate_CRC(JSON.stringify(mix.HeaderBuffer))}`,
    Find(name) {
      const crc = Calculate_CRC(name.toUpperCase())
      const block = mix.HeaderBuffer.find(({ CRC }) => CRC === crc)
      return block === undefined ? null : Part(source, mix.DataStart + block.Offset, block.Size)
    },
  }
}

/** Whether both hold the same bytes. */
export function Is_Same(one: Uint8Array, other: Uint8Array): boolean {
  if (one.length !== other.length) return false
  for (let index = 0; index < one.length; index++) if (one[index] !== other[index]) return false
  return true
}

/**
 * Two discs have MIX files of the same name, and each may hold what the other lacks, such as the missions of its side. Gives one with the files of both, and
 * where both have a file that of the first. `second` itself comes back when it lacks nothing.
 */
export function Merge_Mix(name: string, first: Uint8Array, second: Uint8Array): Uint8Array {
  const Files = (data: Uint8Array): Map<number, Uint8Array> => {
    const mix = new MixFileClass(name, data, FastKey)
    mix.Unlink()
    return new Map(mix.HeaderBuffer.map((block) => [block.CRC, mix.Content(block)]))
  }
  const before = Files(second)
  const files = new Map([...before, ...Files(first)])
  if (files.size === before.size && [...files].every(([crc, file]) => Is_Same(file, before.get(crc)!))) return second

  const sorted = [...files].sort(([a], [b]) => a - b)
  const size = sorted.reduce((sum, [, file]) => sum + file.length, 0)
  const start = 6 + 12 * sorted.length
  const merged = new Uint8Array(start + size)
  const view = new DataView(merged.buffer)
  view.setInt16(0, sorted.length, true)
  view.setInt32(2, size, true)
  let end = 0
  sorted.forEach(([crc, file], index) => {
    ;[crc, end, file.length].forEach((value, field) => view.setInt32(6 + 12 * index + 4 * field, value, true))
    merged.set(file, start + end)
    end += file.length
  })
  return merged
}
