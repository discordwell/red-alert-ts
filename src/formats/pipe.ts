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

// Translated to TypeScript and changed: PIPE.CPP, XPIPE.CPP and what LCWPIPE.CPP and LZOPIPE.CPP have in common.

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

/** Compresses or decompresses in blocks. Each block has a header of two 16-bit numbers: its compressed and its plain size. */
export abstract class BlockPipe extends Pipe {
  static readonly COMPRESS = 0
  static readonly DECOMPRESS = 1
  private readonly Control: number
  private readonly BlockSize: number
  /** Gathers a block, or a block's header, until it is whole. */
  private readonly Buffer: Uint8Array
  private readonly Buffer2: Uint8Array
  private Counter = 0
  /** The header of the block that is being gathered, or null while the header itself is. */
  private Header: Uint8Array | null = null

  constructor(control: number, blocksize = 1024 * 8) {
    super()
    this.Control = control
    this.BlockSize = blocksize
    this.Buffer = new Uint8Array(blocksize * 2 + 64)
    this.Buffer2 = new Uint8Array(blocksize * 2 + 64)
  }

  protected abstract Comp(source: Uint8Array, dest: Uint8Array): number
  protected abstract Uncomp(source: Uint8Array, dest: Uint8Array): number

  /** Moves the start of `source` into the buffer until that holds `size` bytes, and returns what is left of `source`. */
  private Gather(source: Uint8Array, size: number): Uint8Array {
    const len = Math.min(source.length, size - this.Counter)
    this.Buffer.set(source.subarray(0, len), this.Counter)
    this.Counter += len
    return source.subarray(len)
  }

  private Put_Block(block: Uint8Array): number {
    const comp = this.Comp(block, this.Buffer2)
    const header = Uint8Array.of(comp, comp >> 8, block.length, block.length >> 8)
    return super.Put(header) + super.Put(this.Buffer2.subarray(0, comp))
  }

  override Put(source: Uint8Array): number {
    if (source.length === 0) return super.Put(source)
    let total = 0

    if (this.Control === BlockPipe.DECOMPRESS) {
      while (source.length > 0) {
        if (this.Header === null) {
          source = this.Gather(source, 4)
          if (this.Counter < 4) break
          this.Header = this.Buffer.slice(0, 4)
          this.Counter = 0
        }
        if (source.length > 0) {
          const comp = this.Header[0]! | (this.Header[1]! << 8)
          source = this.Gather(source, comp)
          if (this.Counter === comp) {
            this.Uncomp(this.Buffer.subarray(0, comp), this.Buffer2)
            total += super.Put(this.Buffer2.subarray(0, this.Header[2]! | (this.Header[3]! << 8)))
            this.Counter = 0
            this.Header = null
          }
        }
      }
      return total
    }

    if (this.Counter > 0) {
      source = this.Gather(source, this.BlockSize)
      if (this.Counter === this.BlockSize) {
        total += this.Put_Block(this.Buffer.subarray(0, this.BlockSize))
        this.Counter = 0
      }
    }
    while (source.length >= this.BlockSize) {
      total += this.Put_Block(source.subarray(0, this.BlockSize))
      source = source.subarray(this.BlockSize)
    }
    if (source.length > 0) this.Gather(source, this.BlockSize)
    return total
  }

  override Flush(): number {
    let total = 0
    if (this.Counter > 0) {
      const rest = this.Buffer.subarray(0, this.Counter)
      if (this.Control === BlockPipe.DECOMPRESS) {
        // The data was cut short. What there is of the block goes out as it is.
        if (this.Header !== null) total += super.Put(this.Header)
        total += super.Put(rest)
        this.Header = null
      } else {
        total += this.Put_Block(rest)
      }
      this.Counter = 0
    }
    return total + super.Flush()
  }
}
