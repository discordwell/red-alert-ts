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

// Translated to TypeScript and changed: LZW.CPP and LZW.H.

const BITS = 12
const MAX_CODE = (1 << BITS) - 1
const FIRST_CODE = 257
const END_OF_STREAM = 256
const TABLE_SIZE = 5021
const UNUSED = -1

class LZWEngine {
  private readonly CodeValue = new Int16Array(TABLE_SIZE).fill(UNUSED)
  private readonly ParentCode = new Int16Array(TABLE_SIZE)
  private readonly CharValue = new Uint8Array(TABLE_SIZE)

  private Set_Code(index: number, code: number, parent: number, character: number): void {
    this.CodeValue[index] = code
    this.ParentCode[index] = parent
    this.CharValue[index] = character
  }

  Compress(input: Uint8Array, output: Uint8Array): number {
    let outcount = 0
    const Put = (code: number) => {
      output[outcount++] = code
      output[outcount++] = code >> 8
    }

    let next_code = FIRST_CODE
    let string_code = input[0] ?? END_OF_STREAM
    for (let at = 1; at < input.length; at++) {
      const character = input[at]!
      const index = this.Find_Child_Node(string_code, character)
      if (index !== -1 && this.CodeValue[index] !== UNUSED) {
        string_code = this.CodeValue[index]!
      } else {
        if (index !== -1 && next_code <= MAX_CODE) this.Set_Code(index, next_code++, string_code, character)
        Put(string_code)
        string_code = character
      }
    }
    Put(string_code)
    if (string_code !== END_OF_STREAM) Put(END_OF_STREAM)
    return outcount
  }

  Uncompress(input: Uint8Array, output: Uint8Array): number {
    if (input.length === 0) return 0
    let old_code = input[0]! | (input[1]! << 8)
    let character = old_code & 0xff
    let outcount = 0
    output[outcount++] = character

    let next_code = FIRST_CODE
    for (let at = 2; at < input.length; at += 2) {
      const new_code = input[at]! | (input[at + 1]! << 8)
      if (new_code === END_OF_STREAM) break

      // A code that is not known yet stands for the last string with its first character added.
      const decoded = new_code >= next_code ? [character, ...this.Decode_String(old_code)] : this.Decode_String(new_code)
      character = decoded[decoded.length - 1]!
      for (let count = decoded.length; count > 0; ) output[outcount++] = decoded[--count]!

      if (next_code <= MAX_CODE) {
        this.Set_Code(next_code, next_code, old_code, character)
        next_code++
      }
      old_code = new_code
    }
    return outcount
  }

  /** The place in the table for this code and character, or -1 when it is not there and the table is full. */
  private Find_Child_Node(parent_code: number, child_character: number): number {
    let hash_index = (child_character << (BITS - 8)) ^ parent_code
    const offset = hash_index === 0 ? 1 : TABLE_SIZE - hash_index
    const initial = hash_index
    while (this.ParentCode[hash_index] !== parent_code || this.CharValue[hash_index] !== child_character) {
      if (this.CodeValue[hash_index] === UNUSED) break
      hash_index -= offset
      if (hash_index < 0) hash_index += TABLE_SIZE
      if (initial === hash_index) return -1
    }
    return hash_index
  }

  /** The characters of a string, the last one first. */
  private Decode_String(code: number): number[] {
    const string: number[] = []
    for (; code > 255; code = this.ParentCode[code]!) string.push(this.CharValue[code]!)
    string.push(code)
    return string
  }
}

/** Returns the size of the decompressed data. */
export function LZW_Uncompress(inbuff: Uint8Array, outbuff: Uint8Array): number {
  return new LZWEngine().Uncompress(inbuff, outbuff)
}

/** Returns the size of the compressed data. */
export function LZW_Compress(inbuff: Uint8Array, outbuff: Uint8Array): number {
  return new LZWEngine().Compress(inbuff, outbuff)
}
