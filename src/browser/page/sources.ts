// Files that are read piece by piece, wherever they lie: on the player's disk, at an address, or inside a MIX file.

import { Calculate_CRC } from '../../formats/crc.ts'
import { FastKey, MixFileClass } from '../../formats/mixfile.ts'
import type { FilmSource } from '../../formats/vqa.ts'

/** The header of a MIX file has 12 bytes for each file in it, and the largest has a hundred films. */
const HEADER = 1 << 16
/** So long a server may think about the size of a film before it counts as missing. */
const PATIENCE = 10000

export const Of_Bytes = (data: Uint8Array): FilmSource => ({ Size: data.length, Read: async (start, end) => data.slice(start, end) })

export const Of_Blob = (blob: Blob): FilmSource => ({
  Size: blob.size, Read: async (start, end) => new Uint8Array(await blob.slice(start, end).arrayBuffer()),
})

const Part = (whole: FilmSource, start: number, size: number): FilmSource => ({
  Size: size, Read: (from, to) => whole.Read(start + from, start + Math.min(to, size)),
})

export const Read_Whole = (source: FilmSource): Promise<Uint8Array> => source.Read(0, source.Size)

export async function Get(url: URL, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(url, init)
  if (!response.ok) throw new Error(`${response.url} answers ${response.status}`)
  return response
}

/** A film that lies open at an address, for each time that it plays. */
export async function Of_Address(url: URL): Promise<() => FilmSource> {
  // Asked for a part, a server does not name the size of the packed file.
  const { headers } = await Get(url, { method: 'HEAD', headers: { range: 'bytes=0-' }, signal: AbortSignal.timeout(PATIENCE) })
  const size = headers.get('content-length')
  if (size === null) throw new Error(`${url} does not say how large it is`)
  return () => {
    // A server that hands out no parts gives the whole film at the first request, and that answers the others.
    let whole: Promise<Blob> | null = null
    return {
      Size: Number(size),
      async Read(start, end) {
        if (whole === null) {
          const response = await Get_Part(url, start, end)
          if (response.status === 206) return new Uint8Array(await response.arrayBuffer())
          if (whole === null) whole = response.blob()
          else void response.body?.cancel()
        }
        return Of_Blob(await whole).Read(start, end)
      },
    }
  }
}

/** A MIX file at an address, of which only parts are wanted. Its size is not known. */
export const Of_Address_In_Parts = (url: URL): FilmSource => ({
  Size: Infinity,
  async Read(start, end) {
    const response = await Get_Part(url, start, end)
    if (response.status === 206) return new Uint8Array(await response.arrayBuffer())
    await response.body?.cancel()
    throw new Error(`${url} comes only as a whole`)
  },
})

const Get_Part = (url: URL, start: number, end: number): Promise<Response> => Get(url, { headers: { range: `bytes=${start}-${end - 1}` } })

/** What a MIX file holds. Only its header has been read. */
export interface MixSource {
  /** Tells it from others of the same name. */
  readonly Header: string
  Find(name: string): FilmSource | null
}

export async function Open_Mix(name: string, source: FilmSource): Promise<MixSource> {
  const mix = new MixFileClass(name, await source.Read(0, Math.min(HEADER, source.Size)), FastKey)
  mix.Unlink()
  return {
    Header: JSON.stringify(mix.HeaderBuffer),
    Find(name) {
      const crc = Calculate_CRC(name.toUpperCase())
      const block = mix.HeaderBuffer.find(({ CRC }) => CRC === crc)
      return block === undefined ? null : Part(source, mix.DataStart + block.Offset, block.Size)
    },
  }
}
