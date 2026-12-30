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

// Translated to TypeScript and changed: POWER.CPP and its header. The bar is drawn on the browser's side, which clears IsToRedraw_Power.

import {
  MOUSE_NORMAL, REFRESH_SIDEBAR, TICKS_PER_SECOND, GadgetClass_LEFTHELD, GadgetClass_LEFTPRESS, GadgetClass_LEFTRELEASE, GadgetClass_LEFTUP, GadgetClass_RIGHTPRESS,
  CDTimerClass, G, GadgetClass, Map, RadarClass, Untranslated, fixed, type Ref,
} from './all.ts'

const POWER_X = 10 * 24
const POWER_Y = 7 + 70 + 13
const POWER_HEIGHT = 200 - (7 + 70 + 13)
const POWER_WIDTH = 8
const POWER_STEP_LEVEL = 100
const POWER_STEP_FACTOR = 5

const TXT_POWER_OUTPUT = 332
const TXT_POWER_OUTPUT_LOW = 333

/** The factor from the coordinates of 320 by 200 to those of 640 by 400. */
const RESFACTOR = 2

/** Shows a help text while the mouse is over the power bar. */
export class PowerButtonClass extends GadgetClass {
  constructor() {
    super(0, 0, 0, 0, GadgetClass_LEFTPRESS | GadgetClass_LEFTRELEASE | GadgetClass_LEFTHELD | GadgetClass_LEFTUP | GadgetClass_RIGHTPRESS, true)
  }

  override Action(flags: number, key: Ref<number>): boolean {
    if (!Map.IsSidebarActive) {
      return false
    }

    // The original also passes a colour, which Help_Text ignores.
    Map.Override_Mouse_Shape(MOUSE_NORMAL)
    if (G.PlayerPtr!.Power_Fraction() < fixed(1) && G.PlayerPtr!.Power > 0) {
      Map.Help_Text(TXT_POWER_OUTPUT_LOW)
    } else {
      Map.Help_Text(TXT_POWER_OUTPUT)
    }
    super.Action(flags, key)
    return true
  }
}

export class PowerClass extends RadarClass {
  IsToRedraw_Power: boolean = false
  IsActive: boolean = false
  FlashTimer: CDTimerClass = new CDTimerClass()
  RecordedDrain: number = -1
  RecordedPower: number = -1
  DesiredDrainHeight: number = 0
  DesiredPowerHeight: number = 0
  DrainHeight: number = 0
  PowerHeight: number = 0
  DrainBounce: number = 0
  PowerBounce: number = 0
  PowerDir: number = 0
  DrainDir: number = 0

  static PowerButton: PowerButtonClass = new PowerButtonClass()

  override Init_Clear(): void {
    super.Init_Clear()
    this.RecordedDrain = -1
    this.RecordedPower = -1
    this.DesiredDrainHeight = 0
    this.DesiredPowerHeight = 0
    this.DrainHeight = 0
    this.PowerHeight = 0
    this.PowerBounce = 0
    this.DrainBounce = 0
    this.DrainDir = 0
    this.PowerDir = 0
    this.FlashTimer.Set(0)
  }

  override One_Time(): void {
    super.One_Time()
    PowerClass.PowerButton.X = POWER_X * RESFACTOR
    PowerClass.PowerButton.Y = POWER_Y * RESFACTOR
    PowerClass.PowerButton.Width = POWER_WIDTH * RESFACTOR - 1
    PowerClass.PowerButton.Height = POWER_HEIGHT * RESFACTOR
  }

  override Draw_It(_complete = false): void {
    throw new Untranslated('PowerClass::Draw_It')
  }

  /** Moves the bar and its mark one step towards where they belong. */
  override AI(input: Ref<number>, x: number, y: number): void {
    if (Map.IsSidebarActive) {
      const olddrain = this.DrainHeight
      const oldpower = this.PowerHeight

      if (G.PlayerPtr!.Power !== this.RecordedPower) {
        this.DesiredPowerHeight = this.Power_Height(G.PlayerPtr!.Power)
        this.RecordedPower = G.PlayerPtr!.Power
        this.PowerBounce = 12
        if (this.PowerHeight > this.DesiredPowerHeight) {
          this.PowerDir = -1
        } else if (this.PowerHeight < this.DesiredPowerHeight) {
          this.PowerDir = 1
        } else {
          this.PowerBounce = 0
        }
      }

      if (G.PlayerPtr!.Drain !== this.RecordedDrain) {
        this.DesiredDrainHeight = this.Power_Height(G.PlayerPtr!.Drain)
        this.RecordedDrain = G.PlayerPtr!.Drain
        this.DrainBounce = 12
        if (this.DrainHeight > this.DesiredDrainHeight) {
          this.DrainDir = -1
        } else if (this.DrainHeight < this.DesiredDrainHeight) {
          this.DrainDir = 1
        } else {
          this.DrainBounce = 0
        }
      }

      if (this.DrainBounce && this.DrainHeight === this.DesiredDrainHeight) {
        this.IsToRedraw_Power = true
        this.Flag_To_Redraw(false)
        this.DrainBounce--
      } else {
        if (this.DrainHeight !== this.DesiredDrainHeight) {
          this.DrainHeight += this.DrainDir
        }
      }

      if (this.PowerBounce && this.PowerHeight === this.DesiredPowerHeight) {
        this.IsToRedraw_Power = true
        this.Flag_To_Redraw(false)
        this.PowerBounce--
      } else {
        if (this.PowerHeight !== this.DesiredPowerHeight) {
          this.PowerHeight += this.PowerDir
        }
      }

      if (olddrain !== this.DrainHeight || oldpower !== this.PowerHeight) {
        this.IsToRedraw_Power = true
        this.Flag_To_Redraw(false)
      }

      if (this.FlashTimer.Value() > 0) {
        this.IsToRedraw_Power = true
        this.Flag_To_Redraw(false)
      }
    }
    super.AI(input, x, y)
  }

  override Refresh_Cells(cell: number, list: readonly number[]): void {
    if (list[0] === REFRESH_SIDEBAR) {
      this.IsToRedraw_Power = true
      this.Flag_To_Redraw(false)
    }
    super.Refresh_Cells(cell, list)
  }

  /** The height that stands for an amount of power. Each further hundred adds a fifth of what is left of the bar. */
  Power_Height(value: number): number {
    const num = (value / POWER_STEP_LEVEL) | 0
    let retval = 0

    for (let lp = 0; lp < num; lp++) {
      retval = retval + (((POWER_HEIGHT - 2 - retval) / POWER_STEP_FACTOR) | 0)
      value -= POWER_STEP_LEVEL
    }

    if (value) {
      retval = retval + ((Math.imul(((POWER_HEIGHT - 2 - retval) / POWER_STEP_FACTOR) | 0, value) / POWER_STEP_LEVEL) | 0)
    }

    return Math.min(Math.max(retval, 0), POWER_HEIGHT - 2)
  }

  Flash_Power(): void {
    this.FlashTimer.Set(TICKS_PER_SECOND)
    this.IsToRedraw_Power = true
    this.Flag_To_Redraw(false)
  }
}
