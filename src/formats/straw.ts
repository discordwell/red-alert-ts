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

// Translated to TypeScript and changed: STRAW.CPP, XSTRAW.CPP and what LCWSTRAW.CPP and LZOSTRAW.CPP have in common.

/** A segment through which data is drawn on demand. Segments are chained, and the last one supplies the data. */
export class Straw {
  ChainTo: Straw | null = null
  ChainFrom: Straw | null = null

  Get_From(straw: Straw | null): void {
    if (this.ChainTo === straw) return
    if (straw !== null && straw.ChainFrom !== null) {
      straw.ChainFrom.Get_From(null)
      straw.ChainFrom = null
    }
    if (this.ChainTo !== null) this.ChainTo.ChainFrom = null
    this.ChainTo = straw
    if (straw !== null) straw.ChainFrom = this
  }

  /** Fills `dest` as far as there is data and returns the number of bytes. */
  Get(dest: Uint8Array): number {
    return this.ChainTo === null ? 0 : this.ChainTo.Get(dest)
  }
}

/** Supplies the bytes of a buffer. It also stands for the original's FileStraw, since a file is a buffer here. */
export class BufferStraw extends Straw {
  /** The number of bytes drawn so far. */
  Index = 0
  private readonly Buffer: Uint8Array

  constructor(buffer: Uint8Array) {
    super()
    this.Buffer = buffer
  }

  override Get(dest: Uint8Array): number {
    const len = Math.min(dest.length, this.Buffer.length - this.Index)
    dest.set(this.Buffer.subarray(this.Index, this.Index + len))
    this.Index += len
    return len
  }
}

/** Compresses or decompresses in blocks. Each block has a header of two 16-bit numbers: its compressed and its plain size. */
export abstract class BlockStraw extends Straw {
  static readonly COMPRESS = 0
  static readonly DECOMPRESS = 1
  private readonly Control: number
  private readonly BlockSize: number
  /** A processed block, of which the last `Counter` bytes before `End` are still to be passed on. */
  private readonly Buffer: Uint8Array
  private End = 0
  private Counter = 0

  constructor(control: number, blocksize = 1024 * 8) {
    super()
    this.Control = control
    this.BlockSize = blocksize
    this.Buffer = new Uint8Array(blocksize * 2 + 64)
  }

  protected abstract Comp(source: Uint8Array, dest: Uint8Array): number
  protected abstract Uncomp(source: Uint8Array, dest: Uint8Array): number

  override Get(dest: Uint8Array): number {
    let total = 0
    while (total < dest.length) {
      if (this.Counter > 0) {
        const len = Math.min(dest.length - total, this.Counter)
        const start = this.End - this.Counter
        dest.set(this.Buffer.subarray(start, start + len), total)
        this.Counter -= len
        total += len
      }
      if (total === dest.length) break

      if (this.Control === BlockStraw.DECOMPRESS) {
        const header = new Uint8Array(4)
        if (super.Get(header) !== header.length) break
        const block = new Uint8Array(header[0]! | (header[1]! << 8))
        if (super.Get(block) !== block.length) break
        this.Uncomp(block, this.Buffer)
        this.End = header[2]! | (header[3]! << 8)
      } else {
        const block = new Uint8Array(this.BlockSize)
        const uncomp = super.Get(block)
        if (uncomp === 0) break
        const comp = this.Comp(block.subarray(0, uncomp), this.Buffer.subarray(4))
        this.Buffer.set([comp, comp >> 8, uncomp, uncomp >> 8])
        this.End = comp + 4
      }
      this.Counter = this.End
    }
    return total
  }
}
