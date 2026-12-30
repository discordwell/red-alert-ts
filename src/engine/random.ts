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

// Translated to TypeScript and changed from RA/random.cpp and RA/random.h, with the functions of RA/inline.h that pick, December 2026.

const SIGNIFICANT_BITS = 15 // Random number bit significance.
const MULT_CONSTANT = 0x41C64E6D // K multiplier value.
const ADD_CONSTANT = 0x00003039 // K additive value.
const THROW_AWAY_BITS = 10 // Low bits to throw away.
const SIGNIFICANT_MASK = (1 << SIGNIFICANT_BITS) - 1

export class RandomClass {
  /** The C++ `unsigned long`, kept as a signed 32-bit integer. */
  Seed: number

  /** How often a number was drawn, and how often one within a range was asked for: the C++ RANDOM_COUNT. */
  Count1 = 0
  Count2 = 0

  constructor(seed = 0) {
    this.Seed = seed | 0
  }

  /** C++ `operator ()(void)` and `operator int`: 0 to 32767. */
  Next(): number {
    this.Count1++
    this.Seed = (Math.imul(this.Seed, MULT_CONSTANT) + ADD_CONSTANT) | 0
    return (this.Seed >>> THROW_AWAY_BITS) & SIGNIFICANT_MASK
  }

  /** C++ `operator ()(int minval, int maxval)`. Both ends can be picked, and they can be given in any order. */
  Range(minval: number, maxval: number): number {
    this.Count2++
    if (minval === maxval) return minval

    if (minval > maxval) {
      const temp = minval
      minval = maxval
      maxval = temp
    }

    /*
    **	A mask from the highest bit of the magnitude that a random number can have. It covers one bit at least.
    */
    const magnitude = (maxval - minval) | 0
    const mask = -1 >>> Math.clz32((magnitude & SIGNIFICANT_MASK) | 1)

    /*
    **	Keep picking random numbers until it fits within the magnitude desired.
    */
    let pick = (magnitude + 1) | 0
    while (pick > magnitude) {
      pick = this.Next() & mask
    }

    return (pick + minval) | 0
  }
}

/** The generator that the course of the game depends on. In C++ it is `Scen.RandomNumber`. There is one `Scen`, and it holds this one. */
export const RandomNumber = new RandomClass()

/** The generator for what does not matter to the course of the game, such as which voice answers. */
export const NonCriticalRandomNumber = new RandomClass()

export const Random_Pick = (a: number, b: number): number => RandomNumber.Range(a, b)
export const Percent_Chance = (percent: number): boolean => RandomNumber.Range(0, 99) < percent
export const Sim_Random_Pick = (a: number, b: number): number => NonCriticalRandomNumber.Range(a, b)
