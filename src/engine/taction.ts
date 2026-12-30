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

// Translated to TypeScript and changed: TACTION.CPP and its header.

import { Untranslated, type CCPtr } from './all.ts'

export class TActionClass {
  Action: number = 0
  Team: CCPtr = -1
  Trigger: CCPtr = -1
  Data: number = 0

  Detach_Target(_target: number): void {
    throw new Untranslated('TActionClass::Detach')
  }

  Read_INI(): void {
    throw new Untranslated('TActionClass::Read_INI')
  }

  Build_INI_Entry(_buffer: string): void {
    throw new Untranslated('TActionClass::Build_INI_Entry')
  }
}

export function Action_From_Name(_name: string): number {
  throw new Untranslated('Action_From_Name')
}

export function Name_From_Action(_action: number): string {
  throw new Untranslated('Name_From_Action')
}

export function Action_Needs(_action: number): number {
  throw new Untranslated('Action_Needs')
}
