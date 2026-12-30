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

// Translated to TypeScript and changed: LZO1X_C.CPP, LZO1X_D.CPP, LZOPIPE.CPP and LZOSTRAW.CPP.

/* LZO1X_C.CPP and LZO1X_D.CPP are part of the LZO real-time data compression library.

   Copyright (C) 1996 Markus Franz Xaver Johannes Oberhumer

   The LZO library is free software; you can redistribute it and/or
   modify it under the terms of the GNU Library General Public
   License as published by the Free Software Foundation; either
   version 2 of the License, or (at your option) any later version.

   The LZO library is distributed in the hope that it will be useful,
   but WITHOUT ANY WARRANTY; without even the implied warranty of
   MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU
   Library General Public License for more details.

   You should have received a copy of the GNU Library General Public
   License along with the LZO library; see the file COPYING.LIB.
   If not, write to the Free Software Foundation, Inc.,
   675 Mass Ave, Cambridge, MA 02139, USA.

   Markus F.X.J. Oberhumer
   markus.oberhumer@jk.uni-linz.ac.at
 */

import { BlockPipe } from './pipe.ts'
import { BlockStraw } from './straw.ts'

const M2_MAX_OFFSET = 0x0800
const M3_MAX_OFFSET = 0x4000
const M4_MAX_OFFSET = 0xbfff
const M3_MARKER = 32
const M4_MARKER = 16

/** Returns the size of the compressed data. */
export function lzo1x_1_compress(source: Uint8Array, dest: Uint8Array): number {
  const in_end = source.length
  const ip_end = in_end - 9 - 4
  let op = 0
  let ii = 0 // The start of the bytes that no match covers.

  /** A length beyond what the code itself holds. */
  const Put_Length = (length: number) => {
    for (; length > 255; length -= 255) dest[op++] = 0
    dest[op++] = length
  }
  const Put_Literals = (end: number) => {
    const t = end - ii
    if (t === 0) return
    if (op === 0 && end === in_end && t <= 238) dest[op++] = 17 + t
    else if (t <= 3) dest[op - 2]! |= t
    else if (t <= 18) dest[op++] = t - 3
    else {
      dest[op++] = 0
      Put_Length(t - 18)
    }
    while (ii < end) dest[op++] = source[ii++]!
  }

  // The original leaves its dictionary as `new` returns it, so old pointers in it can lead to other matches. Here it starts empty.
  const dict = new Int32Array(0x4000).fill(-1)
  let dv = 0
  const First = (ip: number) => (dv = (((source[ip + 2]! << 5) ^ source[ip + 1]!) << 5) ^ source[ip]!)
  const Next = (ip: number) => (dv = ((dv ^ source[ip - 1]!) >>> 5) ^ (source[ip + 2]! << 10))
  const Index = () => (Math.imul(40799, dv) >>> 5) & 0x3fff

  if (ip_end > 0) {
    // As in the original, `dv` still belongs to the fourth byte when the search starts at the fifth.
    let ip = 0
    First(ip)
    dict[Index()] = ip
    while (++ip < 4) {
      Next(ip)
      dict[Index()] = ip
    }

    for (;;) {
      const dindex = Index()
      let m_pos = dict[dindex]!
      let m_off = ip - m_pos
      dict[dindex] = ip
      if (
        m_pos < 0 ||
        m_off > M4_MAX_OFFSET ||
        source[m_pos] !== source[ip] ||
        source[m_pos + 1] !== source[ip + 1] ||
        source[m_pos + 2] !== source[ip + 2] ||
        (m_off > M2_MAX_OFFSET && ip - ii !== 3 && source[m_pos + 3] !== source[ip + 3])
      ) {
        if (++ip >= ip_end) break
        Next(ip)
        continue
      }

      Put_Literals(ip)
      for (m_pos += 3, ip += 3; ip < in_end && source[m_pos] === source[ip]; m_pos++) ip++
      const m_len = ip - ii
      if (m_len <= 8 && m_off <= M2_MAX_OFFSET) {
        m_off -= 1
        dest[op++] = ((m_len - 1) << 5) | ((m_off & 7) << 2)
        dest[op++] = m_off >> 3
      } else {
        let marker = M3_MARKER
        let longest = 33
        if (m_off <= M3_MAX_OFFSET) {
          m_off -= 1
        } else {
          m_off -= 0x4000
          marker = M4_MARKER | ((m_off & 0x4000) >> 11)
          longest = 9
        }
        if (m_len <= longest) {
          dest[op++] = marker | (m_len - 2)
        } else {
          dest[op++] = marker
          Put_Length(m_len - longest)
        }
        dest[op++] = (m_off & 63) << 2
        dest[op++] = m_off >> 6
      }
      ii = ip
      if (ip >= ip_end) break
      First(ip)
    }
  }

  Put_Literals(in_end)
  dest[op++] = M4_MARKER | 1
  dest[op++] = 0
  dest[op++] = 0
  return op
}

/** Returns the size of the decompressed data. */
export function lzo1x_decompress(source: Uint8Array, dest: Uint8Array): number {
  const ip_end = source.length
  let op = 0
  let ip = 0

  /** A length, of which 0 says that more bytes follow. */
  const Length = (t: number, base: number) => {
    if (t !== 0) return t
    for (; source[ip] === 0; ip++) base += 255
    return base + source[ip++]!
  }
  const Copy_Literals = (count: number) => {
    while (count-- > 0) dest[op++] = source[ip++]!
  }

  while (ip < ip_end) {
    let t = source[ip++]!
    let literals = 0
    if (ip === 1 && t > 17) literals = t - 17
    else if (t < 16) literals = Length(t, 15) + 3
    if (literals > 0) {
      Copy_Literals(literals)
      t = source[ip++]!
    }

    while (ip < ip_end) {
      let m_pos = op - 1
      let count: number
      if (t < 16) {
        m_pos -= (t >> 2) + (source[ip++]! << 2)
        count = 2
        if (literals > 0) {
          m_pos -= M2_MAX_OFFSET
          count = 3
        }
      } else if (t >= 64) {
        m_pos -= ((t >> 2) & 7) + (source[ip++]! << 3)
        count = (t >> 5) + 1
      } else if (t >= 32) {
        count = Length(t & 31, 31) + 2
        m_pos -= (source[ip++]! >> 2) + (source[ip++]! << 6)
      } else {
        count = Length(t & 7, 7) + 2
        const m_off = ((t & 8) << 11) + (source[ip++]! >> 2) + (source[ip++]! << 6)
        if (m_off === 0) return op
        m_pos = op - m_off - 0x4000
      }
      while (count-- > 0) dest[op++] = dest[m_pos++]!

      t = source[ip - 2]! & 3
      if (t === 0) break
      Copy_Literals(t)
      t = source[ip++]!
      literals = 0
    }
  }
  return op
}

export class LZOPipe extends BlockPipe {
  protected override Comp = lzo1x_1_compress
  protected override Uncomp = lzo1x_decompress
}

export class LZOStraw extends BlockStraw {
  protected override Comp = lzo1x_1_compress
  protected override Uncomp = lzo1x_decompress
}
