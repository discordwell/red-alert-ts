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

// Translated to TypeScript and changed: LCWCOMP.ASM, LCW.CPP, LCWUNCMP.CPP, LCWPIPE.CPP and LCWSTRAW.CPP.

import { Pipe } from './pipe.ts'
import { Straw } from './straw.ts'

/*
**	The codes of the compressed data (b = byte, w = word):
**	  0xxxyyyy,yyyyyyyy     copy x+3 bytes from y bytes back
**	  10xxxxxx,b1,...,bx    the next x bytes as they are
**	  11xxxxxx,w1           copy x+3 bytes from offset w1
**	  11111111,w1,w2        copy w1 bytes from offset w2
**	  11111110,w1,b1        byte b1, w1 times
**	  10000000              end of the data
*/

/** Returns the size of the compressed data. */
export function LCW_Comp(source: Uint8Array, dest: Uint8Array): number {
  const end_of_data = source.length
  let out = 0
  let esi = 0

  // The first byte always goes out as it is. `lenoff` is the place of the code that counts such bytes, while `inlen` is set.
  let inlen = true
  let lenoff = out
  dest[out++] = 0x81
  dest[out++] = source[esi++]!

  do {
    while (source[esi] === source[esi + 64]) {
      let run = esi + 1
      while (run < end_of_data && source[run] === source[esi]) run++
      if (run === end_of_data) run-- // A run up to the end leaves its last byte over.
      const length = run - esi
      if (length < 65) break
      inlen = false
      dest[out++] = 0xfe
      dest[out++] = length
      dest[out++] = length >> 8
      dest[out++] = source[esi]!
      esi = run
    }

    // Look for the longest match before this place, and of equally long ones for the last.
    let count = 1
    let matchoff = 0
    for (let edi = 0; edi < esi; edi++) {
      if (source[edi] !== source[esi] || source[edi + count - 1] !== source[esi + count - 1]) continue
      let length = 1
      while (esi + length < end_of_data && source[edi + length] === source[esi + length]) length++
      if (length >= count) {
        count = length
        matchoff = edi
      }
    }

    if (count <= 2) {
      if (!inlen || dest[lenoff] === 0xbf) {
        lenoff = out
        dest[out++] = 0x80
      }
      dest[lenoff]!++
      dest[out++] = source[esi++]!
      inlen = true
      continue
    }
    const back = esi - matchoff
    if (count <= 10 && back <= 0xfff) {
      dest[out++] = ((count - 3) << 4) | (back >> 8)
      dest[out++] = back
    } else {
      if (count <= 64) {
        dest[out++] = (count - 3) | 0xc0
      } else {
        dest[out++] = 0xff
        dest[out++] = count
        dest[out++] = count >> 8
      }
      dest[out++] = matchoff
      dest[out++] = matchoff >> 8
    }
    esi += count
    inlen = false
  } while (esi < end_of_data)

  dest[out++] = 0x80
  return out
}

/** Decompresses until `length` bytes are written or the data ends. Returns the number of bytes written. */
export function LCW_Uncompress(source: Uint8Array, dest: Uint8Array, length: number): number {
  const word = (at: number) => source[at]! | (source[at + 1]! << 8)
  let from = 0
  let to = 0
  while (to < length && from < source.length) {
    const op_code = source[from++]!
    let count: number
    let copy: number
    if (op_code < 0x80) {
      count = Math.min((op_code >> 4) + 3, length - to)
      copy = to - (((op_code & 0x0f) << 8) | source[from++]!)
    } else if (op_code === 0x80) {
      break
    } else if (op_code < 0xc0) {
      for (count = op_code & 0x3f; count > 0; count--) dest[to++] = source[from++]!
      continue
    } else if (op_code === 0xfe) {
      count = Math.min(word(from), length - to)
      dest.fill(source[from + 2]!, to, to + count)
      from += 3
      to += count
      continue
    } else if (op_code === 0xff) {
      count = word(from)
      copy = word(from + 2)
      from += 4
    } else {
      count = (op_code & 0x3f) + 3
      copy = word(from)
      from += 2
    }
    while (count-- > 0) dest[to++] = dest[copy++]!
  }
  return to
}

/** Decompresses until the data ends. Returns the number of bytes written. */
export function LCW_Uncomp(source: Uint8Array, dest: Uint8Array): number {
  return LCW_Uncompress(source, dest, Infinity)
}

const BLOCK_SIZE = 1024 * 8

/** Compresses in blocks. Each has a header of two 16-bit numbers: its compressed and its plain size. */
export class LCWPipe extends Pipe {
  /** Gathers a block until it is whole. */
  private readonly Buffer = new Uint8Array(BLOCK_SIZE)
  private readonly Buffer2 = new Uint8Array(BLOCK_SIZE * 2 + 64)
  private Counter = 0

  private Put_Block(block: Uint8Array): number {
    const comp = LCW_Comp(block, this.Buffer2)
    return super.Put(Uint8Array.of(comp, comp >> 8, block.length, block.length >> 8)) + super.Put(this.Buffer2.subarray(0, comp))
  }

  override Put(source: Uint8Array): number {
    let total = 0
    while (source.length > 0) {
      const part = source.subarray(0, BLOCK_SIZE - this.Counter)
      this.Buffer.set(part, this.Counter)
      this.Counter += part.length
      source = source.subarray(part.length)
      if (this.Counter === BLOCK_SIZE) {
        total += this.Put_Block(this.Buffer)
        this.Counter = 0
      }
    }
    return total
  }

  override Flush(): number {
    let total = 0
    if (this.Counter > 0) total += this.Put_Block(this.Buffer.subarray(0, this.Counter))
    this.Counter = 0
    return total + super.Flush()
  }
}

/** Decompresses what LCWPipe wrote. */
export class LCWStraw extends Straw {
  /** A plain block, of which the last `Counter` bytes before `End` are still to be passed on. */
  private readonly Buffer = new Uint8Array(BLOCK_SIZE * 2 + 64)
  private End = 0
  private Counter = 0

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

      const header = new Uint8Array(4)
      if (super.Get(header) !== header.length) break
      const block = new Uint8Array(header[0]! | (header[1]! << 8))
      if (super.Get(block) !== block.length) break
      LCW_Uncomp(block, this.Buffer)
      this.End = this.Counter = header[2]! | (header[3]! << 8)
    }
    return total
  }
}
