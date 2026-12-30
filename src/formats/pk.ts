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

// Translated to TypeScript and changed: PK.CPP, PKSTRAW.CPP and what they need of MP.CPP and INT.H. The game only decrypts.

import { BlowfishEngine, BlowStraw } from './blowfish.ts'
import { Straw } from './straw.ts'

const MAX_BIT_PRECISION = 2048

/** XMP_DER_Decode: a signed number, highest byte first, behind a tag and its length. */
function DERDecode(input: Uint8Array): bigint {
  let at = 0
  if (input[at++] !== 0x02) return 0n
  let byte_count = input[at++]!
  if (byte_count & 0x80) {
    const length = byte_count & 0x7f
    if (length > 2) return 0n
    byte_count = input[at++]!
    if (length > 1) byte_count = (byte_count << 8) | input[at++]!
  }
  let result = input[at]! & 0x80 ? -1n : 0n
  for (const end = at + byte_count; at < end; at++) result = (result << 8n) | BigInt(input[at]!)
  return BigInt.asUintN(MAX_BIT_PRECISION, result)
}

/** A key for public key cryptography (RSA). Its numbers lie in memory with the lowest byte first. */
export class PKey {
  static readonly Fast_Exponent = 65537n
  private Modulus = 0n
  private Exponent = 0n
  private BitPrecision = 0

  Decode_Modulus(buffer: Uint8Array): void {
    this.Modulus = DERDecode(buffer)
    this.BitPrecision = this.Modulus.toString(2).length - 1
  }

  Decode_Exponent(buffer: Uint8Array): void {
    this.Exponent = DERDecode(buffer)
  }

  Set_Fast_Exponent(): void {
    this.Exponent = PKey.Fast_Exponent
  }

  Plain_Block_Size(): number {
    return Math.trunc((this.BitPrecision - 1) / 8)
  }

  Crypt_Block_Size(): number {
    return this.Plain_Block_Size() + 1
  }

  Block_Count(plaintext_length: number): number {
    return Math.trunc((plaintext_length - 1) / this.Plain_Block_Size()) + 1
  }

  /** Decrypts whole blocks and returns the number of bytes written. */
  Decrypt(source: Uint8Array, dest: Uint8Array): number {
    const crypt = this.Crypt_Block_Size()
    const plain = this.Plain_Block_Size()
    let total = 0
    for (let at = 0; at + crypt <= source.length; at += crypt) {
      let number = 0n
      for (let byte = crypt - 1; byte >= 0; byte--) number = (number << 8n) | BigInt(source[at + byte]!)
      number = this.exp_b_mod_c(number)
      for (let byte = 0; byte < plain; byte++, number >>= 8n) dest[total++] = Number(number & 0xffn)
    }
    return total
  }

  /** `base` to the power of the exponent, modulo the modulus. A base that is not below the modulus gives 1, as in the original. */
  private exp_b_mod_c(base: bigint): bigint {
    let result = 1n
    if (base >= this.Modulus) return result
    for (let exponent = this.Exponent; exponent > 0n; exponent >>= 1n) {
      if (exponent & 1n) result = (result * base) % this.Modulus
      base = (base * base) % this.Modulus
    }
    return result
  }

  /** The first bytes of this object in the original's memory: the modulus. A saved game is encrypted with them. */
  Image(length: number): Uint8Array {
    return Uint8Array.from({ length }, (_, byte) => Number((this.Modulus >> BigInt(byte * 8)) & 0xffn))
  }
}

/** Decrypts data that starts with an encrypted key for Blowfish and goes on encrypted with that key. */
export class PKStraw extends Straw {
  private IsGettingKey = true
  private readonly BF = new BlowStraw(BlowStraw.DECRYPT)
  private CipherKey: PKey | null = null

  constructor() {
    super()
    super.Get_From(this.BF)
  }

  override Get_From(straw: Straw | null): void {
    this.BF.Get_From(straw)
  }

  Key(key: PKey | null): void {
    this.CipherKey = key
    if (key !== null) this.IsGettingKey = true
  }

  override Get(dest: Uint8Array): number {
    if (dest.length === 0 || this.CipherKey === null) return super.Get(dest)
    if (this.IsGettingKey) {
      const key = this.CipherKey
      const cbuffer = new Uint8Array(key.Block_Count(BlowfishEngine.MAX_KEY_LENGTH) * key.Crypt_Block_Size())
      if (super.Get(cbuffer) !== cbuffer.length) return 0
      const buffer = new Uint8Array(cbuffer.length)
      key.Decrypt(cbuffer, buffer)
      this.BF.Key(buffer.subarray(0, BlowfishEngine.MAX_KEY_LENGTH))
      this.IsGettingKey = false
    }
    return super.Get(dest)
  }
}
