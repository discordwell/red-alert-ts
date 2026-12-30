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

// Translated to TypeScript and changed: CREDITS.CPP and its header.

import {
  TICKS_PER_MINUTE, VOC_MONEY_DOWN, VOC_MONEY_UP, VOX_NONE, VOX_TIME_1, VOX_TIME_10, VOX_TIME_2, VOX_TIME_20, VOX_TIME_3, VOX_TIME_30, VOX_TIME_4, VOX_TIME_40, VOX_TIME_5,
  Frame, G, Map, Scen, Sound_Effect, Speak, _1_2,
} from './all.ts'

/** The number of credits on the screen, which runs after the player's money. */
export class CreditClass {
  /** The frame in which AI last ran. */
  static Last = 0

  Credits: number = 0
  Current: number = 0
  IsToRedraw: boolean = false
  IsUp: boolean = false
  IsAudible: boolean = false
  Countdown: number = 0

  /**
   * What the original does besides drawing when it draws the credits and the mission timer: it makes the sounds. The browser's side calls this
   * each time it draws them. The text of the timer comes from Scen.MissionTimer.
   */
  Graphic_Logic(forced = false): void {
    if (forced || this.IsToRedraw) {
      if (this.IsAudible) {
        if (this.IsUp) {
          Sound_Effect(VOC_MONEY_UP, _1_2)
        } else {
          Sound_Effect(VOC_MONEY_DOWN, _1_2)
        }
      }

      if (Scen.MissionTimer.Is_Active()) {
        let vox: number = VOX_NONE
        const timer = Scen.MissionTimer.Value()
        if (timer === 1 * TICKS_PER_MINUTE) vox = VOX_TIME_1
        if (timer === 2 * TICKS_PER_MINUTE) vox = VOX_TIME_2
        if (timer === 3 * TICKS_PER_MINUTE) vox = VOX_TIME_3
        if (timer === 4 * TICKS_PER_MINUTE) vox = VOX_TIME_4
        if (timer === 5 * TICKS_PER_MINUTE) vox = VOX_TIME_5
        if (timer === 10 * TICKS_PER_MINUTE) vox = VOX_TIME_10
        if (timer === 20 * TICKS_PER_MINUTE) vox = VOX_TIME_20
        if (timer === 30 * TICKS_PER_MINUTE) vox = VOX_TIME_30
        if (timer === 40 * TICKS_PER_MINUTE) vox = VOX_TIME_40
        if (vox !== VOX_NONE) {
          Speak(vox)
          Map.FlasherTimer.Set(7)
        }
      }

      this.IsToRedraw = false
      this.IsAudible = false
    }
  }

  AI(forced = false): void {
    if (!forced && Frame === CreditClass.Last) return
    CreditClass.Last = Frame

    this.Credits = G.PlayerPtr!.Available_Money()

    this.Credits = Math.max(this.Credits, 0)

    if (Scen.MissionTimer.Is_Active() || Scen.MissionTimer.Value()) {
      this.IsToRedraw = true
      Map.Flag_To_Redraw(false)
    }

    if (this.Current === this.Credits) return

    if (forced) {
      this.IsAudible = false
      this.Current = this.Credits
    } else {
      if (this.Countdown) this.Countdown--
      if (this.Countdown) return

      let adder = (this.Credits - this.Current) | 0

      if (adder > 0) {
        this.Countdown = 1
      } else {
        this.Countdown = 3
      }

      adder = Math.abs(adder)
      adder >>= 3
      adder = Math.min(Math.max(adder, 1), 71 + 72)
      if (this.Current > this.Credits) adder = -adder
      this.Current += adder
      if (this.Current - adder !== this.Current) {
        this.IsAudible = true
        this.IsUp = adder > 0
      }
    }
    this.IsToRedraw = true
    Map.Flag_To_Redraw(false)
  }
}
