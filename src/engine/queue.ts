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

// Translated to TypeScript and changed: QUEUE.H, and what a game of one person needs of QUEUE.CPP. The rest of it keeps several machines in step.

import {
  EventClass_EXIT, EventClass_Mission, EventClass_Mission_Speed, EventClass_OPTIONS, EventClass_Type,
  OutList,
} from './all.ts'

/** A line of entries, first in and first out, with room for `size` of them. */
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

  Init(): void {
    this.Array.length = 0
  }

  At(index: number): T {
    return this.Array[index]!
  }
}

/** These functions return false when the queue is full. The order is then lost. */
export function Queue_Mission_Target_Missiontype_Target_Target(whom: number, mission: number, target: number, destination: number): boolean {
  return OutList.Add(EventClass_Mission(whom, mission, target, destination))
}

export function Queue_Mission_Target_Missiontype_Target_Target_Speedtype_Mphtype(whom: number, mission: number, target: number, destination: number, speed: number, maxspeed: number): boolean {
  return OutList.Add(EventClass_Mission_Speed(whom, mission, target, destination, speed, maxspeed))
}

export function Queue_Options(): boolean {
  return OutList.Add(EventClass_Type(EventClass_OPTIONS))
}

export function Queue_Exit(): boolean {
  return OutList.Add(EventClass_Type(EventClass_EXIT))
}

/** Carries out the orders of the player. The C++ keeps them in another list until their tick comes, which for one player is this one. */
export function Queue_AI(): void {
  for (const event of OutList.Array.splice(0)) event.Execute()
}
