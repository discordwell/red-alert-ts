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

// Translated to TypeScript and changed: MOUSE.CPP and its header.

import { ScrollClass, Untranslated, type Ref } from './all.ts'

export class MouseClass extends ScrollClass {
  IsSmall: boolean = false
  CurrentMouseShape: number = 0
  NormalMouseShape: number = 0
  Frame: number = 0

  override One_Time(): void {
    throw new Untranslated('MouseClass::One_Time')
  }

  override Init_Clear(): void {
    throw new Untranslated('MouseClass::Init_Clear')
  }

  override AI(_input: Ref<number>, _x: number, _y: number): void {
    throw new Untranslated('MouseClass::AI')
  }

  override Override_Mouse_Shape(_mouse: number, _wsmall?: boolean): boolean {
    throw new Untranslated('MouseClass::Override_Mouse_Shape')
  }

  override Revert_Mouse_Shape(): void {
    throw new Untranslated('MouseClass::Revert_Mouse_Shape')
  }

  override Get_Mouse_Shape(): number {
    throw new Untranslated('MouseClass::Get_Mouse_Shape')
  }

  override Mouse_Small(_wsmall: boolean): void {
    throw new Untranslated('MouseClass::Mouse_Small')
  }

  override Set_Default_Mouse(_mouse: number, _wsmall?: boolean): void {
    throw new Untranslated('MouseClass::Set_Default_Mouse')
  }
}
