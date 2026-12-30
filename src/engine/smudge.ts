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

// Translated to TypeScript and changed: SMUDGE.CPP and its header.

import { CCINIClass, ObjectClass, ObjectTypeClass, Untranslated, type CCPtr } from './all.ts'

export class SmudgeClass extends ObjectClass {
  Class: CCPtr = -1

  static override Init(): void {
    throw new Untranslated('SmudgeClass::Init')
  }

  static Read_INI(_ini: CCINIClass): void {
    throw new Untranslated('SmudgeClass::Read_INI')
  }

  static INI_Name(): string {
    throw new Untranslated('SmudgeClass::INI_Name')
  }

  override Class_Of(): ObjectTypeClass {
    throw new Untranslated('SmudgeClass::Class_Of')
  }

  override Mark(_arg0: number): boolean {
    throw new Untranslated('SmudgeClass::Mark')
  }

  override Draw_It(_arg0: number, _arg1: number, _arg2: number): void {
    throw new Untranslated('SmudgeClass::Draw_It')
  }

  Disown(_cell: number): void {
    throw new Untranslated('SmudgeClass::Disown')
  }
}
