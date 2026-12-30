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

// Translated to TypeScript and changed: POWER.CPP, the picture of the power bar.

import { G, Map, PowerClass, RESFACTOR, RadarClass, Retrieve, WINDOW_MAIN } from '../../engine/all.ts'
import { CC_Draw_Shape, FadingRed, LogicPage, SHAPE_FADING, SHAPE_NORMAL, SHAPE_WIN_REL } from './shared.ts'

const POWER_X = 10 * 24
const POWER_Y = 7 + 70 + 13
const POWER_HEIGHT = 200 - (7 + 70 + 13)

/** How the ends of the bar and of the mark swing when they have arrived. */
const _modtable = [0, -1, 0, 1, 0, -1, -2, -1, 0, 1, 2, 1, 0]

const Bound = (value: number, low: number, high: number): number => Math.min(Math.max(value, low), high)

PowerClass.prototype.Draw_It = function (this: PowerClass, complete = false): void {
  if ((complete || this.IsToRedraw_Power) && Map.IsSidebarActive) {
    const page = LogicPage
    const player = G.PlayerPtr!
    const PowerShape = Retrieve('POWER.SHP')
    const PowerBarShape = Retrieve('POWERBAR.SHP')

    this.IsToRedraw_Power = false
    let flags = SHAPE_NORMAL
    let remap: Uint8Array | null = null

    const flash = this.FlashTimer.Value()
    if (flash > 1 && ((flash % 3) & 0x01) !== 0) {
      flags |= SHAPE_FADING
      remap = FadingRed
    }

    // The strip is too tall for one shape.
    CC_Draw_Shape(PowerBarShape, 0, 240 * RESFACTOR, 88 * RESFACTOR, WINDOW_MAIN, flags | SHAPE_WIN_REL, remap)
    CC_Draw_Shape(PowerBarShape, 1, 240 * RESFACTOR, 88 * RESFACTOR + 56 * RESFACTOR, WINDOW_MAIN, flags | SHAPE_WIN_REL, remap)

    /*
    **	Determine how much the power production exceeds or falls short
    **	of power demands.
    */
    let bottom = (POWER_Y + POWER_HEIGHT - 1) * RESFACTOR
    let power_height = this.PowerHeight === this.DesiredPowerHeight ? this.PowerHeight + _modtable[this.PowerBounce]! * this.PowerDir : this.PowerHeight
    let drain_height = this.DrainHeight === this.DesiredDrainHeight ? this.DrainHeight + _modtable[this.DrainBounce]! * this.DrainDir : this.DrainHeight
    power_height = Bound(power_height, 0, POWER_HEIGHT - 2)
    drain_height = Bound(drain_height, 0, POWER_HEIGHT - 2)

    /*
    **	Draw the power output graphic on top of the power bar framework.
    */
    if (power_height) {
      let color1 = 3
      let color2 = 4

      if (player.Drain > player.Power) {
        color1 = 214
        color2 = 211
      }
      if (player.Drain > player.Power * 2) {
        color1 = 235
        color2 = 230
      }

      // The mark, too, is only moved to the taller bar of this screen while there is power.
      power_height = Math.trunc((power_height * (76 * RESFACTOR + 1)) / (53 * RESFACTOR + 1))
      drain_height = Math.trunc((drain_height * (76 * RESFACTOR + 1)) / (53 * RESFACTOR + 1))
      bottom = 175 * RESFACTOR + 1

      page.Fill_Rect(245 * RESFACTOR, bottom - power_height, 245 * RESFACTOR + 1, bottom, color2)
      page.Fill_Rect(246 * RESFACTOR, bottom - power_height, 246 * RESFACTOR + 1, bottom, color1)
    }

    /*
    **	Draw the power drain threshold marker.
    */
    CC_Draw_Shape(PowerShape, 0, POWER_X * RESFACTOR + RESFACTOR, bottom - (drain_height + 2 * RESFACTOR), WINDOW_MAIN, flags, remap)
  }
  RadarClass.prototype.Draw_It.call(this, complete)
}
