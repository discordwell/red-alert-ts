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

// Translated to TypeScript and changed: TAB.CPP and its header. The tabs are drawn on the browser's side, which clears IsToRedraw_Tab.

import { KN_LMOUSE, KN_NONE, MOUSE_NORMAL, CDTimerClass, CreditClass, G, Queue_Options, SidebarClass, Untranslated, type Ref } from './all.ts'

const EVA_WIDTH = 80
const TAB_HEIGHT = 8

/** The factor from the coordinates of 320 by 200 to those of 640 by 400. */
const RESFACTOR = 2

export class TabClass extends SidebarClass {
  Credits: CreditClass = new CreditClass()
  FlasherTimer: CDTimerClass = new CDTimerClass()
  IsToRedraw_Tab: boolean = false
  MoneyFlashTimer: CDTimerClass = new CDTimerClass()

  override Draw_It(_complete = false): void {
    throw new Untranslated('TabClass::Draw_It')
  }

  static Draw_Credits_Tab(): void {
    throw new Untranslated('TabClass::Draw_Credits_Tab')
  }

  static Hilite_Tab(_tab: number): void {
    throw new Untranslated('TabClass::Hilite_Tab')
  }

  override AI(input: Ref<number>, x: number, y: number): void {
    if (y >= 0 && y < TAB_HEIGHT * RESFACTOR && x < G.ScreenWidth - 1 && x > 0) {
      let ok = false

      // At the very edge the mouse scrolls the map.
      if (y > 0) {
        ok = true
      }

      if (ok) {
        if (input.Value === KN_LMOUSE) {
          if (x < EVA_WIDTH * RESFACTOR) {
            Queue_Options()
            input.Value = KN_NONE
          }
        }

        this.Override_Mouse_Shape(MOUSE_NORMAL, false)
      }
    }

    if (this.MoneyFlashTimer.Value() === 1) {
      this.IsToRedraw_Tab = true
      this.Flag_To_Redraw(false)
    }

    this.Credits.AI()

    super.AI(input, x, y)
  }

  override One_Time(): void {
    super.One_Time()
  }

  Flash_Money(): void {
    this.IsToRedraw_Tab = true
    this.Flag_To_Redraw(false)
    this.MoneyFlashTimer.Set(7)
  }

  Redraw_Tab(): void {
    this.IsToRedraw_Tab = true
    this.Flag_To_Redraw(false)
  }
}
