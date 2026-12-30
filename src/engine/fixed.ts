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

// Translated to TypeScript and changed from RA/fixed.cpp and RA/fixed.h, December 2026.

declare const opaque: unique symbol

/**
 * An 8.8 fixed point number. At run time it is a plain integer from 0 to 65535, the C++ `Data.Raw`.
 *
 * The type is opaque, so the compiler refuses `f * 2` and `f < 1`, where C++ picks an operator. Two of them compare with
 * `<` and `===` as they are. C++ `f < 1` becomes `f < fixed(1)`, and `if (f)` becomes `if (Fixed_To_Int(f))`. Zero alone
 * is the same number in both, so `f = 0` and `f === 0` stay as they are.
 *
 * Only the operators that the game uses are here. An operator that mixes `fixed` and `int` gives an `int`, rounded to the
 * nearest; only `fixed /= int` stays `fixed`.
 */
export type fixed = 0 | { readonly [opaque]: 'fixed' }

/** The integer behind a fixed point number, for saving and comparing. */
export const Raw = (value: fixed): number => value as unknown as number
export const From_Raw = (raw: number): fixed => (raw & 0xFFFF) as unknown as fixed

/** C++ `fixed(value)`, or `fixed(numerator, denominator)`. */
export function fixed(value: number, denominator?: number): fixed {
  if (denominator === undefined) return From_Raw((value & 0xFF) << 8)
  if (denominator === 0) return From_Raw(0)
  return From_Raw(((value << 8) >>> 0) / (denominator >>> 0))
}

export const _1_2 = fixed(1, 2)
export const _1_3 = fixed(1, 3)
export const _1_4 = fixed(1, 4)
export const _3_4 = fixed(3, 4)
export const _2_3 = fixed(2, 3)

function atoi(text: string): number {
  const [, sign, digits] = /^\s*([+-]?)(\d*)/.exec(text)!
  let value = 0
  for (const digit of digits!) value = (Math.imul(value, 10) + Number(digit)) | 0
  return sign === '-' ? -value | 0 : value
}

/** C++ `fixed(char const *)`: "1.5", ".25" or "25%". */
export function Fixed_From_ASCII(ascii: string): fixed {
  if (/^\s*\d*%/.test(ascii)) return From_Raw((atoi(ascii) << 8) / 100)

  const point = ascii.indexOf('.')
  const whole = point === 0 ? 0 : atoi(ascii) & 0xFF
  if (point < 0) return fixed(whole)

  const fracpart = ascii.slice(point + 1)
  let base = 1
  for (const _ of /^\d*/.exec(fracpart)![0]) base = Math.imul(base, 10)
  return From_Raw((whole << 8) | (((atoi(fracpart) << 8) / base) & 0xFF))
}

/** Writes up to three digits of the fraction and, like the original, does not pad them: 4/256 becomes "0.15", not "0.015". */
export function As_ASCII(value: fixed): string {
  const whole = Raw(value) >> 8
  const frac = ((Raw(value) & 0xFF) * 1000) >> 8
  if (frac === 0) return `${whole}`
  return `${whole}.${`${frac}`.padStart(2, '0').replace(/0+$/, '')}`
}

/** C++ `operator unsigned`, also where a `fixed` is assigned to an `int`. Rounds to the nearest. */
export const Fixed_To_Int = (value: fixed): number => (Raw(value) + 128) >> 8

/** C++ `int * fixed`, `fixed * int` and `int *= fixed`. A negative `int` wraps to a large positive result, as in the original. */
export const Int_Times_Fixed = (lvalue: number, rvalue: fixed): number => (Math.imul(Raw(rvalue), lvalue) + 128) >>> 8

/** C++ `int / fixed`. */
export function Int_Over_Fixed(lvalue: number, rvalue: fixed): number {
  const raw = Raw(rvalue)
  if (raw === 0 || raw === 256) return lvalue
  return ((((lvalue << 8) + 128) >>> 0) / raw) | 0
}

export const Fixed_Times = (lvalue: fixed, rvalue: fixed): fixed => From_Raw(Math.imul(Raw(lvalue), Raw(rvalue)) / 256)

/** Division by zero leaves the value as it is. */
export function Fixed_Over(lvalue: fixed, rvalue: fixed): fixed {
  const raw = Raw(rvalue)
  if (raw === 0 || raw === 256) return lvalue
  return From_Raw((Raw(lvalue) * 256) / raw)
}

/** C++ `fixed /= int`, for a positive `int`. */
export const Fixed_Over_Int = (lvalue: fixed, rvalue: number): fixed => From_Raw(Raw(lvalue) / rvalue)

export const Fixed_Plus = (lvalue: fixed, rvalue: fixed): fixed => From_Raw(Raw(lvalue) + Raw(rvalue))
export const Fixed_Minus = (lvalue: fixed, rvalue: fixed): fixed => From_Raw(Raw(lvalue) - Raw(rvalue))

export const Round_Up = (value: fixed): fixed => From_Raw((Raw(value) + 255) & 0xFF00)

/** At most `capvalue`. */
export const Saturate = (value: fixed, capvalue: fixed): fixed => (value > capvalue ? capvalue : value)

/** Less than `capvalue`. */
export const Sub_Saturate = (value: fixed, capvalue: fixed): fixed => (value >= capvalue ? From_Raw(Raw(capvalue) - 1) : value)

export const Inverse = (value: fixed): fixed => Fixed_Over(fixed(1), value)
