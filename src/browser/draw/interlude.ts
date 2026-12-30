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

// Translated to TypeScript and changed: the waiting in Shake_The_Screen of CONQUER.CPP and in Do_Atom_Damage of ANIM.CPP.

import { Interludes, RESFACTOR, Sim_Random_Pick } from '../../engine/all.ts'
import { PaletteClass } from '../remap-palette.ts'
import { Fade_To, type Screen } from './score.ts'
import { GamePalette, HidPage, SeenBuff } from './shared.ts'

const WhitePalette = new PaletteClass(new Uint8Array(768).fill(63).fill(0, 0, 3))

/** What the last tick wants to show before the next one, a step in each sixtieth of a second. */
export function* Show_Interludes(): Screen {
  for (const { What, Time } of Interludes.splice(0)) {
    if (What === 'White') yield* Fade_To(WhitePalette, Time)
    else if (What === 'Back') yield* Fade_To(GamePalette, Time)
    else {
      for (let left = Time; left > 0; left--) {
        let newyoff: number
        do newyoff = Sim_Random_Pick(0, 2) - 1
        while (newyoff === 0)
        HidPage.Blit(SeenBuff, 0, newyoff < 0 ? RESFACTOR : 0, 0, newyoff < 0 ? 0 : RESFACTOR, HidPage.Width, HidPage.Height - RESFACTOR)
        yield
      }
      HidPage.Blit(SeenBuff)
    }
  }
}
