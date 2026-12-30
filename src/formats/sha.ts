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

// Translated to TypeScript and changed: SHA.CPP, SHA.H, SHAPIPE.CPP and SHASTRAW.CPP.

import { Pipe } from './pipe.ts'
import { Straw } from './straw.ts'

const SRC_BLOCK_SIZE = 64

function _rotl(x: number, n: number): number {
  return (x << n) | (x >>> (32 - n))
}

function Process_Block(source: Uint8Array, acc: Int32Array): void {
  const block = new Int32Array(80)
  for (let index = 0; index < 16; index++) {
    const at = index * 4
    block[index] = (source[at]! << 24) | (source[at + 1]! << 16) | (source[at + 2]! << 8) | source[at + 3]!
  }
  for (let index = 16; index < 80; index++) {
    block[index] = _rotl(block[index - 3]! ^ block[index - 8]! ^ block[index - 14]! ^ block[index - 16]!, 1)
  }

  let a = acc[0]!
  let b = acc[1]!
  let c = acc[2]!
  let d = acc[3]!
  let e = acc[4]!
  for (let index = 0; index < 80; index++) {
    let mixed: number
    if (index < 20) mixed = (d ^ (b & (c ^ d))) + 0x5a827999
    else if (index < 40) mixed = (b ^ c ^ d) + 0x6ed9eba1
    else if (index < 60) mixed = ((b & c) | (d & (b | c))) + 0x8f1bbcdc
    else mixed = (b ^ c ^ d) + 0xca62c1d6
    const temp = (_rotl(a, 5) + mixed + e + block[index]!) | 0
    e = d
    d = c
    c = _rotl(b, 30)
    b = a
    a = temp
  }
  acc[0]! += a
  acc[1]! += b
  acc[2]! += c
  acc[3]! += d
  acc[4]! += e
}

/** The Secure Hash Algorithm, SHA-1. */
export class SHAEngine {
  private readonly Acc = Int32Array.of(0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0)
  private Length = 0
  private readonly Partial = new Uint8Array(SRC_BLOCK_SIZE)
  private PartialCount = 0

  Hash(data: Uint8Array): void {
    this.Length += data.length
    if (this.PartialCount > 0) {
      const count = Math.min(data.length, SRC_BLOCK_SIZE - this.PartialCount)
      this.Partial.set(data.subarray(0, count), this.PartialCount)
      this.PartialCount += count
      data = data.subarray(count)
      if (this.PartialCount < SRC_BLOCK_SIZE) return
      Process_Block(this.Partial, this.Acc)
      this.PartialCount = 0
    }
    for (; data.length >= SRC_BLOCK_SIZE; data = data.subarray(SRC_BLOCK_SIZE)) Process_Block(data, this.Acc)
    this.Partial.set(data)
    this.PartialCount = data.length
  }

  /** The 20 bytes of the hash, as if the data ended here. */
  Result(): Uint8Array {
    const acc = this.Acc.slice()
    const partial = new Uint8Array(this.PartialCount + 9 > SRC_BLOCK_SIZE ? SRC_BLOCK_SIZE * 2 : SRC_BLOCK_SIZE)
    partial.set(this.Partial.subarray(0, this.PartialCount))
    partial[this.PartialCount] = 0x80
    new DataView(partial.buffer).setInt32(partial.length - 4, this.Length * 8)
    for (let at = 0; at < partial.length; at += SRC_BLOCK_SIZE) Process_Block(partial.subarray(at), acc)

    const result = new DataView(new ArrayBuffer(20))
    acc.forEach((long, index) => result.setInt32(index * 4, long))
    return new Uint8Array(result.buffer)
  }
}

export class SHAPipe extends Pipe {
  private readonly SHA = new SHAEngine()

  override Put(source: Uint8Array): number {
    this.SHA.Hash(source)
    return super.Put(source)
  }

  Result(): Uint8Array {
    return this.SHA.Result()
  }
}

export class SHAStraw extends Straw {
  private readonly SHA = new SHAEngine()

  override Get(dest: Uint8Array): number {
    const counter = super.Get(dest)
    this.SHA.Hash(dest.subarray(0, counter))
    return counter
  }

  Result(): Uint8Array {
    return this.SHA.Result()
  }
}
