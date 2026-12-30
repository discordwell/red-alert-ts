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

// Translated to TypeScript and changed: PIPE.CPP and XPIPE.CPP.

/** A segment through which data is pushed. Segments are chained, and the last one keeps the data. */
export class Pipe {
  ChainTo: Pipe | null = null
  ChainFrom: Pipe | null = null

  Put_To(pipe: Pipe | null): void {
    if (this.ChainTo === pipe) return
    if (pipe !== null && pipe.ChainFrom !== null) {
      pipe.ChainFrom.Put_To(null)
      pipe.ChainFrom = null
    }
    if (this.ChainTo !== null) {
      this.ChainTo.ChainFrom = null
      this.ChainTo.Flush()
    }
    this.ChainTo = pipe
    if (pipe !== null) pipe.ChainFrom = this
  }

  /** Returns the number of bytes that came out at the end of the chain. */
  Put(source: Uint8Array): number {
    return this.ChainTo === null ? source.length : this.ChainTo.Put(source)
  }

  Flush(): number {
    return this.ChainTo === null ? 0 : this.ChainTo.Flush()
  }

  End(): number {
    return this.Flush()
  }
}

/** Keeps what fits into a buffer. */
export class BufferPipe extends Pipe {
  private readonly Buffer: Uint8Array
  private Index = 0

  constructor(buffer: Uint8Array) {
    super()
    this.Buffer = buffer
  }

  override Put(source: Uint8Array): number {
    const len = Math.min(source.length, this.Buffer.length - this.Index)
    this.Buffer.set(source.subarray(0, len), this.Index)
    this.Index += len
    return len
  }
}

/** Keeps everything. It stands where the original writes to a file. */
export class FilePipe extends Pipe {
  private Buffer = new Uint8Array(1024)
  private Index = 0

  override Put(source: Uint8Array): number {
    const need = this.Index + source.length
    if (need > this.Buffer.length) {
      const larger = new Uint8Array(need * 2)
      larger.set(this.Buffer)
      this.Buffer = larger
    }
    this.Buffer.set(source, this.Index)
    this.Index = need
    return source.length
  }

  /** The content of the file so far. */
  Result(): Uint8Array {
    return this.Buffer.slice(0, this.Index)
  }
}
