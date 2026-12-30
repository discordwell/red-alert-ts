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

// Translated to TypeScript and changed: STRAW.CPP and XSTRAW.CPP.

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
