/*
**	Command & Conquer Red Alert(tm)
**	Copyright 2025 Electronic Arts Inc.
**
**	This program is free software: you can redistribute it and/or modify
**	it under the terms of the GNU General Public License as published by
**	the Free Software Foundation, either version 3 of the License, or
**	(at your option) any later version.
**
**	This program is distributed in the hope that it will be useful,
**	but WITHOUT ANY WARRANTY; without even the implied warranty of
**	MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
**	GNU General Public License for more details.
**
**	You should have received a copy of the GNU General Public License
**	along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

// Translated to TypeScript and changed: MIXFILE.CPP and MIXFILE.H, with the key of CONST.CPP and Init_Keys of INIT.CPP.

import { Calculate_CRC } from './crc.ts'
import { INIClass } from './ini.ts'
import { bsearch } from './inisearch.ts'
import { type PKey, PKStraw } from './pk.ts'
import { SHAStraw } from './sha.ts'
import { BufferStraw, type Straw } from './straw.ts'

const Keys = '[PublicKey]\n1=AihRvNoIbTn85FZRYNZRcT+i6KpU+maCsEqr3Q5q+LDB5tH7Tz2qQ38V\n\n'

function Init_Keys(): PKey {
  const ini = new INIClass()
  ini.Load(new TextEncoder().encode(Keys))
  return ini.Get_PKey(true)
}

/** The key that opens the headers of the game's MIX files. */
export const FastKey = Init_Keys()

export interface SubBlock {
  /** The checksum of the file's name in upper case. The blocks are sorted by it. */
  CRC: number
  /** From the start of the data section. */
  Offset: number
  Size: number
}

/** A file that holds many files. All that are open form a list, and a file is looked for in each of them in turn. */
export class MixFileClass {
  static readonly MixList: MixFileClass[] = []

  readonly Filename: string
  /** The data ends with a hash of itself, which Cache checks. */
  readonly IsDigest: boolean = false
  /** The header is encrypted. The files behind it never are. */
  readonly IsEncrypted: boolean = false
  readonly HeaderBuffer: SubBlock[] = []
  readonly DataSize: number = 0
  readonly DataStart: number = 0
  /** The data section while it is cached. The game may write into it. */
  Data: Uint8Array | null = null
  private readonly File: Uint8Array

  /** `file` is the content of the MIX file, or null when there is no such file. Then this holds nothing and is not listed. */
  constructor(filename: string, file: Uint8Array | null, key: PKey | null) {
    this.Filename = filename
    this.File = file ?? new Uint8Array(0)
    if (file === null) return

    const fstraw = new BufferStraw(file)
    let straw: Straw = fstraw
    const Read = (size: number) => {
      const buffer = new Uint8Array(size)
      straw.Get(buffer)
      return new DataView(buffer.buffer)
    }

    // A plain file starts with the number of files in it. The extended format has a zero there, and flags behind it.
    let header = Read(4)
    if (header.getInt16(0, true) === 0) {
      const second = header.getInt16(2, true)
      this.IsDigest = (second & 0x01) !== 0
      this.IsEncrypted = (second & 0x02) !== 0
      if (this.IsEncrypted) {
        const pstraw = new PKStraw()
        pstraw.Key(key)
        pstraw.Get_From(fstraw)
        straw = pstraw
      }
    } else {
      fstraw.Index = 0
    }
    header = Read(6)
    const count = header.getInt16(0, true)
    this.DataSize = header.getInt32(2, true)

    const blocks = Read(Math.max(count, 0) * 12)
    for (let at = 0; at < blocks.byteLength; at += 12) {
      this.HeaderBuffer.push({ CRC: blocks.getInt32(at, true), Offset: blocks.getInt32(at + 4, true), Size: blocks.getInt32(at + 8, true) })
    }
    // An encrypted header is filled up to whole blocks, so what was read ends where the data starts.
    this.DataStart = fstraw.Index
    MixFileClass.MixList.push(this)
  }

  /** Takes the file off the list, as the original's destructor does. */
  Unlink(): void {
    const index = MixFileClass.MixList.indexOf(this)
    if (index !== -1) MixFileClass.MixList.splice(index, 1)
  }

  private static Finder(filename: string): MixFileClass | null {
    const name = filename.toUpperCase()
    return MixFileClass.MixList.find((mixfile) => mixfile.Filename.replace(/^.*[/\\:]/, '').toUpperCase() === name) ?? null
  }

  static Free(filename: string): boolean {
    const mixfile = MixFileClass.Finder(filename)
    mixfile?.Free()
    return mixfile !== null
  }

  static Cache(filename: string): boolean {
    return MixFileClass.Finder(filename)?.Cache() ?? false
  }

  Free(): void {
    this.Data = null
  }

  /** Loads the data section. Fails when it is cut short or does not match its hash. */
  Cache(): boolean {
    if (this.Data !== null) return true
    const fstraw = new BufferStraw(this.File.subarray(this.DataStart))
    const sha = new SHAStraw()
    sha.Get_From(fstraw)
    const data = new Uint8Array(this.DataSize)
    if ((this.IsDigest ? sha : fstraw).Get(data) !== this.DataSize) return false
    if (this.IsDigest) {
      const digest = new Uint8Array(20)
      fstraw.Get(digest)
      const actual = sha.Result()
      if (digest.some((byte, index) => byte !== actual[index])) return false
    }
    this.Data = data
    return true
  }

  /** The bytes of a file in this one, from the cache if it is there. */
  Content(block: SubBlock): Uint8Array {
    const section = this.Data ?? this.File.subarray(this.DataStart)
    return section.subarray(block.Offset, block.Offset + block.Size)
  }

  /** Looks for a file in all MIX files, the oldest first. */
  static Offset(filename: string): { mixfile: MixFileClass; block: SubBlock } | null {
    const crc = Calculate_CRC(filename.toUpperCase())
    for (const mixfile of MixFileClass.MixList) {
      const blocks = mixfile.HeaderBuffer
      const index = bsearch(blocks.length, (at) => crc - blocks[at]!.CRC)
      if (index !== -1) return { mixfile, block: blocks[index]! }
    }
    return null
  }

  /** The bytes of a file, or null when it is not there or its MIX file is not cached. */
  static Retrieve(filename: string): Uint8Array | null {
    const found = MixFileClass.Offset(filename)
    return found === null || found.mixfile.Data === null ? null : found.mixfile.Content(found.block)
  }
}
