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

// Translated to TypeScript and changed: TAB.CPP and its header.

import { CDTimerClass, CreditClass, SidebarClass, Untranslated, type Ref } from './all.ts'

export class TabClass extends SidebarClass {
  Credits: CreditClass = new CreditClass()
  FlasherTimer: CDTimerClass = new CDTimerClass()
  IsToRedraw_Tab: boolean = false
  MoneyFlashTimer: CDTimerClass = new CDTimerClass()

  override AI(_input: Ref<number>, _x: number, _y: number): void {
    throw new Untranslated('TabClass::AI')
  }

  override Draw_It(_complete?: boolean): void {
    throw new Untranslated('TabClass::Draw_It')
  }

  static Draw_Credits_Tab(): void {
    throw new Untranslated('TabClass::Draw_Credits_Tab')
  }

  static Hilite_Tab(_tab: number): void {
    throw new Untranslated('TabClass::Hilite_Tab')
  }

  Flash_Money(): void {
    throw new Untranslated('TabClass::Flash_Money')
  }

  override One_Time(): void {
    throw new Untranslated('TabClass::One_Time')
  }

  Redraw_Tab(): void {
    throw new Untranslated('TabClass::Redraw_Tab')
  }

  Set_Active(_select: number): void {
    throw new Untranslated('TabClass::Set_Active')
  }
}
