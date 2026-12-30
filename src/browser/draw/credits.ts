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

// Translated to TypeScript and changed: CREDITS.CPP, the money and the mission timer in the bar at the top.

import {
  CreditClass, G, RESFACTOR, Scen, TBLACK, TICKS_PER_SECOND, TPF_CENTER, TPF_METAL12, TPF_USE_GRAD_PAL, TXT_TIME_FORMAT_HOURS, TXT_TIME_FORMAT_NO_HOURS,
  TabClass,
} from '../../engine/all.ts'
import { Fancy_Text_Print, MetalScheme } from './shared.ts'

/** The sounds and the voice, which go with the drawing. */
const Sounds = CreditClass.prototype.Graphic_Logic

CreditClass.prototype.Graphic_Logic = function (this: CreditClass, forced = false): void {
  if (forced || this.IsToRedraw) {
    const xx = G.ScreenWidth - 120 * RESFACTOR + 80 * RESFACTOR
    const flags = TPF_METAL12 | TPF_CENTER | TPF_USE_GRAD_PAL

    /*
    **	Display the new current value.
    */
    TabClass.Draw_Credits_Tab()
    Fancy_Text_Print('%ld', xx, 0, MetalScheme, TBLACK, flags, this.Current)

    if (Scen.MissionTimer.Is_Active()) {
      let secs = Math.trunc(Scen.MissionTimer.Value() / TICKS_PER_SECOND)
      let mins = Math.trunc(secs / 60)
      const hours = Math.trunc(mins / 60)
      secs %= 60
      mins %= 60

      if (hours) {
        Fancy_Text_Print(TXT_TIME_FORMAT_HOURS, 200 * RESFACTOR, 0, MetalScheme, TBLACK, flags, hours, mins, secs)
      } else {
        Fancy_Text_Print(TXT_TIME_FORMAT_NO_HOURS, 200 * RESFACTOR, 0, MetalScheme, TBLACK, flags, mins, secs)
      }
    }
  }
  Sounds.call(this, forced)
}
