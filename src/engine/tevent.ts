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

// Translated to TypeScript and changed: TEVENT.CPP and its header.

import { CDTimerClass, Untranslated, type CCPtr } from './all.ts'

export class TDEventClass {
  IsTripped: boolean = false
  Timer: CDTimerClass = new CDTimerClass()
}

export class TEventClass {
  Event: number = 0
  Team: CCPtr = -1
  Data: number = 0

  Reset(_td: TDEventClass): void {
    throw new Untranslated('TEventClass::Reset')
  }

  Read_INI(): void {
    throw new Untranslated('TEventClass::Read_INI')
  }

  Build_INI_Entry(_buffer: string): void {
    throw new Untranslated('TEventClass::Build_INI_Entry')
  }
}

export function Event_From_Name(_name: string): number {
  throw new Untranslated('Event_From_Name')
}

export function Event_Needs(_event: number): number {
  throw new Untranslated('Event_Needs')
}

export function Name_From_Event(_event: number): string {
  throw new Untranslated('Name_From_Event')
}

export function Attaches_To(_event: number): number {
  throw new Untranslated('Attaches_To')
}
