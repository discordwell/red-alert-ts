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

// Translated to TypeScript and changed: GSCREEN.CPP and its header.

import { GadgetClass, Untranslated, type Ref } from './all.ts'

export class GScreenClass {
  static Buttons: GadgetClass | null = null
  IsToRedraw: boolean = false
  IsToUpdate: boolean = false

  One_Time(): void {
    throw new Untranslated('GScreenClass::One_Time')
  }

  Init(_arg0?: number): void {
    throw new Untranslated('GScreenClass::Init')
  }

  Init_Clear(): void {
    throw new Untranslated('GScreenClass::Init_Clear')
  }

  Init_IO(): void {
    throw new Untranslated('GScreenClass::Init_IO')
  }

  Init_Theater(_theater: number): void {
    throw new Untranslated('GScreenClass::Init_Theater')
  }

  Input(_key: Ref<number>, _x: Ref<number>, _y: Ref<number>): void {
    throw new Untranslated('GScreenClass::Input')
  }

  AI(_arg0: Ref<number>, _arg1: number, _arg2: number): void {
    throw new Untranslated('GScreenClass::AI')
  }

  Add_A_Button(_gadget: GadgetClass): void {
    throw new Untranslated('GScreenClass::Add_A_Button')
  }

  Remove_A_Button(_gadget: GadgetClass): void {
    throw new Untranslated('GScreenClass::Remove_A_Button')
  }

  Flag_To_Redraw(_complete?: boolean): void {
    throw new Untranslated('GScreenClass::Flag_To_Redraw')
  }

  Render(): void {
    throw new Untranslated('GScreenClass::Render')
  }

  Draw_It(_arg0?: boolean): void {
    throw new Untranslated('GScreenClass::Draw_It')
  }

  Blit_Display(): void {
    throw new Untranslated('GScreenClass::Blit_Display')
  }

  Set_Default_Mouse(_mouse: number, _wsmall: boolean): void {
    throw new Untranslated('GScreenClass::Set_Default_Mouse')
  }

  Override_Mouse_Shape(_mouse: number, _wsmall: boolean): boolean {
    throw new Untranslated('GScreenClass::Override_Mouse_Shape')
  }

  Revert_Mouse_Shape(): void {
    throw new Untranslated('GScreenClass::Revert_Mouse_Shape')
  }

  Mouse_Small(_wsmall: boolean): void {
    throw new Untranslated('GScreenClass::Mouse_Small')
  }

  Shadow_Address(): unknown {
    throw new Untranslated('GScreenClass::Shadow_Address')
  }
}
