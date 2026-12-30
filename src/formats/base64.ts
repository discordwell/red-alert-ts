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

// Translated to TypeScript and changed: BASE64.CPP, B64PIPE.CPP and B64STRAW.CPP.

import { Pipe } from './pipe.ts'
import { Straw } from './straw.ts'

const PAD = 0x3d // "="
const _encoder = new TextEncoder().encode('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/')

const BAD = 0xfe // Not a character of Base64: skipped.
const END = 0xff // The end of the data.
const _decoder = new Uint8Array(256).fill(BAD)
_encoder.forEach((char, code) => (_decoder[char] = code))
_decoder[PAD] = END

/** Writes as many whole packets of 4 characters as fit, and returns the number of characters. */
export function Base64_Encode(source: Uint8Array, dest: Uint8Array): number {
  let total = 0
  for (let at = 0; at < source.length && total + 4 <= dest.length; at += 3) {
    const left = source.length - at
    const raw = (source[at]! << 16) | ((source[at + 1] ?? 0) << 8) | (source[at + 2] ?? 0)
    dest[total++] = _encoder[raw >> 18]!
    dest[total++] = _encoder[(raw >> 12) & 0x3f]!
    dest[total++] = left > 1 ? _encoder[(raw >> 6) & 0x3f]! : PAD
    dest[total++] = left > 2 ? _encoder[raw & 0x3f]! : PAD
  }
  return total
}

/** Returns the number of decoded bytes. A packet gives at least one byte, even when it holds no character of Base64. */
export function Base64_Decode(source: Uint8Array, dest: Uint8Array): number {
  let total = 0
  let at = 0
  while (at < source.length && total < dest.length) {
    let raw = 0
    let pcount = 0
    while (pcount < 4 && at < source.length) {
      const code = _decoder[source[at++]!]!
      if (code === BAD) continue
      if (code === END) {
        at = source.length
        break
      }
      raw |= code << (18 - pcount * 6)
      pcount++
    }
    dest[total++] = raw >> 16
    if (total < dest.length && pcount > 2) dest[total++] = raw >> 8
    if (total < dest.length && pcount > 3) dest[total++] = raw
  }
  return total
}

const PLAIN_SIZE = 3
const CODED_SIZE = 4

export class Base64Pipe extends Pipe {
  static readonly ENCODE = 0
  static readonly DECODE = 1
  private readonly Code: typeof Base64_Encode
  private readonly From: Uint8Array
  private readonly To: Uint8Array
  private Counter = 0

  constructor(control: number) {
    super()
    const encode = control === Base64Pipe.ENCODE
    this.Code = encode ? Base64_Encode : Base64_Decode
    this.From = new Uint8Array(encode ? PLAIN_SIZE : CODED_SIZE)
    this.To = new Uint8Array(encode ? CODED_SIZE : PLAIN_SIZE)
  }

  private Put_Packet(packet: Uint8Array): number {
    return super.Put(this.To.subarray(0, this.Code(packet, this.To)))
  }

  override Put(source: Uint8Array): number {
    if (source.length === 0) return super.Put(source)
    const { From } = this
    let total = 0

    if (this.Counter > 0) {
      const len = Math.min(source.length, From.length - this.Counter)
      From.set(source.subarray(0, len), this.Counter)
      this.Counter += len
      source = source.subarray(len)
      if (this.Counter === From.length) {
        total += this.Put_Packet(From)
        this.Counter = 0
      }
    }
    for (; source.length >= From.length; source = source.subarray(From.length)) total += this.Put_Packet(source.subarray(0, From.length))
    if (source.length > 0) {
      From.set(source)
      this.Counter = source.length
    }
    return total
  }

  override Flush(): number {
    let len = 0
    if (this.Counter > 0) {
      len += this.Put_Packet(this.From.subarray(0, this.Counter))
      this.Counter = 0
    }
    return len + super.Flush()
  }
}

export class Base64Straw extends Straw {
  static readonly ENCODE = 0
  static readonly DECODE = 1
  private readonly Code: typeof Base64_Encode
  private readonly From: Uint8Array
  private readonly To: Uint8Array
  /** The number of bytes at the end of `To` that are still to be passed on. */
  private Counter = 0

  constructor(control: number) {
    super()
    const encode = control === Base64Straw.ENCODE
    this.Code = encode ? Base64_Encode : Base64_Decode
    this.From = new Uint8Array(encode ? PLAIN_SIZE : CODED_SIZE)
    this.To = new Uint8Array(encode ? CODED_SIZE : PLAIN_SIZE)
  }

  override Get(dest: Uint8Array): number {
    let total = 0
    while (total < dest.length) {
      if (this.Counter > 0) {
        const len = Math.min(dest.length - total, this.Counter)
        const start = this.To.length - this.Counter
        dest.set(this.To.subarray(start, start + len), total)
        this.Counter -= len
        total += len
      }
      if (total === dest.length) break
      const incount = super.Get(this.From)
      this.Counter = this.Code(this.From.subarray(0, incount), this.To)
      if (this.Counter === 0) break
    }
    return total
  }
}
