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

// Translated to TypeScript and changed: CRATE.CPP and its header.

import { CDTimerClass, Untranslated, type Ref } from './all.ts'

export class CrateClass {
  Timer: CDTimerClass = new CDTimerClass()
  Cell: number = 0

  Init(): void {
    throw new Untranslated('CrateClass::Init')
  }

  Create_Crate(_cell: number): boolean {
    throw new Untranslated('CrateClass::Create_Crate')
  }

  Is_Here(_cell: number): boolean {
    throw new Untranslated('CrateClass::Is_Here')
  }

  Remove_It(): boolean {
    throw new Untranslated('CrateClass::Remove_It')
  }

  Is_Expired(): boolean {
    throw new Untranslated('CrateClass::Is_Expired')
  }

  Is_Valid(): boolean {
    throw new Untranslated('CrateClass::Is_Valid')
  }

  static Put_Crate(_cell: Ref<number>): boolean {
    throw new Untranslated('CrateClass::Put_Crate')
  }

  static Get_Crate(_cell: number): boolean {
    throw new Untranslated('CrateClass::Get_Crate')
  }

  Make_Invalid(): void {
    throw new Untranslated('CrateClass::Make_Invalid')
  }
}
