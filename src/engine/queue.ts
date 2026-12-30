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

// Translated to TypeScript and changed: QUEUE.CPP.

import { Untranslated } from './all.ts'

export function Queue_Mission_Target_Missiontype(_whom: unknown, _mission: number): boolean {
  throw new Untranslated('Queue_Mission')
}

export function Queue_Mission_Target_Missiontype_Target_Target(_whom: unknown, _mission: number, _target: number, _destination: number): boolean {
  throw new Untranslated('Queue_Mission')
}

export function Queue_Mission_Target_Missiontype_Target_Target_Speedtype_Mphtype(_whom: unknown, _mission: number, _target: number, _destination: number, _speed: number, _maxspeed: number): boolean {
  throw new Untranslated('Queue_Mission')
}

export function Queue_Options(): boolean {
  throw new Untranslated('Queue_Options')
}

export function Queue_Exit(): boolean {
  throw new Untranslated('Queue_Exit')
}

export function Queue_AI(): void {
  throw new Untranslated('Queue_AI')
}

export function Add_CRC(_crc: Uint32Array | null, _val: number): void {
  throw new Untranslated('Add_CRC')
}

/** QUEUE.H: a queue with room for `size` entries. */
export class QueueClass<T> {
  readonly Array: T[] = []
  readonly Size: number

  constructor(size: number) {
    this.Size = size
  }

  get Count(): number {
    return this.Array.length
  }

  /** False when the queue is full. The entry is then lost. */
  Add(entry: T): boolean {
    if (this.Array.length >= this.Size) return false
    this.Array.push(entry)
    return true
  }

  First(): T {
    return this.Array[0]!
  }

  /** Drops the first entry. */
  Next(): void {
    this.Array.shift()
  }

  Init(): void {
    this.Array.length = 0
  }

  At(index: number): T {
    return this.Array[index]!
  }
}
