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

// Translated to TypeScript and changed: HELP.CPP and its header. The text is drawn on the browser's side, which alone knows the fonts.

import { REFRESH_EOL, SystemTicks, TIMER_SECOND, TXT_NONE, Coord_Cell, Get_Mouse_X, Get_Mouse_Y, TabClass, Untranslated, type Ref } from './all.ts'

const LTGREY = 14
const HELP_TEXT_COLOR = 80

const HELP_DELAY = TIMER_SECOND

export class HelpClass extends TabClass {
  HelpX: number = 0
  HelpY: number = 0
  HelpWidth: number = 0
  IsRight: boolean = false
  Cost: number = 0
  X: number = 0
  Y: number = 0
  DrawX: number = 0
  DrawY: number = 0
  Width: number = 0
  Text: number = TXT_NONE
  Color: number = LTGREY
  /** The value of SystemTicks at which the text appears. The original counts down to it with a timer of its system clock, CountDownTimer. */
  CountDownEnd: number = 0

  /** The cells under the text, counted from the upper left cell of the view. Whoever draws the text fills it in. */
  static OverlapList: number[] = [REFRESH_EOL]

  /** C++ `CountDownTimer != 0`: the mouse has not rested for long enough. */
  Is_Waiting(): boolean {
    return SystemTicks < this.CountDownEnd
  }

  override Init_Clear(): void {
    super.Init_Clear()

    this.Set_Text(TXT_NONE)
  }

  Overlap_List_Void(): readonly number[] {
    if (this.Text === TXT_NONE || this.Is_Waiting()) {
      HelpClass.OverlapList[0] = REFRESH_EOL
    }
    return HelpClass.OverlapList
  }

  override AI(key: Ref<number>, x: number, y: number): void {
    if (!this.Is_Waiting() && !this.IsRight && (x !== this.X || y !== this.Y)) {
      this.Help_Text(TXT_NONE)
    }

    // The original also asks for !HelpText, a pointer that it never sets.
    if (this.Is_Waiting() && this.Text !== TXT_NONE) {
      if (!this.IsRight && (this.X !== x || this.Y !== y)) {
        this.X = x
        this.Y = y
        this.CountDownEnd = SystemTicks + HELP_DELAY
        this.Help_Text(TXT_NONE)
      } else {
        this.Set_Text(this.Text)
      }
    }

    super.AI(key, x, y)
  }

  /** Announces a text, which appears when the mouse has rested for a second, or at once with `quick`. The original ignores the colour too. */
  override Help_Text(text: number, x = -1, y = -1, _color: number = LTGREY, quick = false): void {
    if (text !== this.Text) {
      if (this.Text !== TXT_NONE) {
        this.Refresh_Cells(Coord_Cell(this.TacticalCoord), HelpClass.OverlapList)
      }

      this.X = x
      if (x === -1) this.X = Get_Mouse_X()
      this.Y = y
      if (y === -1) this.Y = Get_Mouse_Y()
      this.IsRight = y !== -1 || x !== -1

      if (quick) {
        this.CountDownEnd = SystemTicks + 1
      } else {
        this.CountDownEnd = SystemTicks + HELP_DELAY
      }

      this.Color = HELP_TEXT_COLOR
      this.Text = text
      this.Cost = 0
    }
  }

  override Draw_It(_forced = false): void {
    throw new Untranslated('HelpClass::Draw_It')
  }

  /** The original also measures the text here and finds its place on the screen: Width, DrawX, DrawY and OverlapList. That belongs to the drawing. */
  Set_Text(text: number): void {
    if (text !== TXT_NONE) {
      this.Text = text
    }
  }

  override Scroll_Map(facing: number, distance: Ref<number>, really: boolean): boolean {
    if (really) {
      this.Help_Text(TXT_NONE)
    }
    return super.Scroll_Map(facing, distance, really)
  }

  Set_Cost(cost: number): void {
    this.Cost = cost
  }

  override Set_Tactical_Position(coord: number): void {
    if (this.TacticalCoord !== coord) {
      this.Help_Text(TXT_NONE)
    }
    super.Set_Tactical_Position(coord)
  }
}
