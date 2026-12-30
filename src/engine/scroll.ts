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

// Translated to TypeScript and changed: SCROLL.CPP and its header.

import {
  Desired_Facing256, Dir_Facing, Facing_Dir, G, HelpClass, Keyboard, KN_LMOUSE, KN_RMOUSE, MOUSE_N, MOUSE_NO_N, Options, RESFACTOR, type Ref,
} from './all.ts'

/** How far one step goes, in leptons, from the fastest to the slowest. */
const _rate: readonly number[] = [0x00E0, 0x00C0, 0x00A0, 0x0080, 0x0060, 0x0040, 0x0020, 0x0010, 0x0008].map((rate) => rate * RESFACTOR)

export class ScrollClass extends HelpClass {
  /** Where the view was last scrolled to. It goes on for a while after the pointer has left the edge. */
  static Direction = 0

  /** The view scrolls as soon as the pointer is at the edge, without a button held down. */
  IsAutoScroll: boolean = true
  Inertia: number = 0

  /**
   * Scrolls the view while the pointer is at the edge of the screen.
   *
   * The original lets Inertia change once in each tick of the system clock, 60 times a second, and scrolls at every call. The engine reads no clock, so here
   * each call counts as such a tick. The view then scrolls as fast as in the original if this is called 60 times a second.
   */
  override AI(input: Ref<number>, x: number, y: number): void {
    let player_scrolled = false

    /*
    **	If rubber band mode is in progress, then don't allow scrolling of the tactical map.
    */
    if (!this.IsRubberBand) {
      const at_screen_edge = y <= 0 || x <= 0 || x >= G.ScreenWidth - 1 || y >= G.ScreenHeight - 1

      /*
      **	Verify that the mouse is over a scroll region.
      */
      if (this.Inertia !== 0 || at_screen_edge) {
        if (at_screen_edge) {
          player_scrolled = true

          /*
          **	Adjust the mouse coordinates to emphasize the
          **	cardinal directions over the diagonals.
          */
          let altx = x
          if (altx < 50 * RESFACTOR) altx -= 50 * RESFACTOR - altx
          altx = Math.max(altx, 0)
          if (altx > (320 - 50) * RESFACTOR) altx += altx - (320 - 50) * RESFACTOR
          altx = Math.min(altx, 320 * RESFACTOR)
          if (altx > 50 * RESFACTOR && altx < (320 - 50) * RESFACTOR) {
            altx += (((320 / 2) * RESFACTOR - altx) / 2) | 0
          }

          let alty = y
          if (alty < 50 * RESFACTOR) alty -= 50 * RESFACTOR - alty
          alty = Math.max(alty, 0)
          if (alty > 150 * RESFACTOR) alty += alty - 150 * RESFACTOR
          alty = Math.min(alty, 200 * RESFACTOR)

          ScrollClass.Direction = Desired_Facing256((320 / 2) * RESFACTOR, (200 / 2) * RESFACTOR, altx, alty) & 0xFF
        }

        const control = Dir_Facing(ScrollClass.Direction)

        /*
        **	The mouse is over a scroll region so set the mouse shape accordingly if the map
        **	can be scrolled in the direction indicated.
        */
        let rate = 8 - this.Inertia

        if (rate < Options.ScrollRate + 1) {
          rate = Options.ScrollRate + 1
          this.Inertia = 8 - rate
        }

        /*
        **	The right mouse button slows the scrolling down.
        */
        if (Keyboard.Down(KN_RMOUSE)) {
          rate = Math.min(Math.max(rate + 1, 4), _rate.length - 1)
        }

        /*
        **	If options indicate that scrolling should be forced to
        **	one of the 8 facings, then adjust the direction value
        **	accordingly.
        */
        ScrollClass.Direction = Facing_Dir(Dir_Facing(ScrollClass.Direction))

        if (!this.Scroll_Map(ScrollClass.Direction, { Value: (_rate[rate]! / 2) | 0 }, false)) {
          this.Override_Mouse_Shape(MOUSE_NO_N + control, false)
        } else {
          this.Override_Mouse_Shape(MOUSE_N + control, false)

          /*
          **	If the mouse button is pressed or auto scrolling is active, then scroll
          **	the map.
          */
          if (Keyboard.Down(KN_LMOUSE) || this.IsAutoScroll) {
            this.Scroll_Map(ScrollClass.Direction, { Value: _rate[rate]! }, true)

            if (player_scrolled) {
              this.Inertia++
            }
          }
        }
      }

      if (!player_scrolled) {
        this.Inertia--
        if (this.Inertia < 0) this.Inertia++
      }
    }

    super.AI(input, x, y)
  }

  /** Sets IsAutoScroll, or turns it over with -1. Returns what it was. */
  Set_Autoscroll(control: number): boolean {
    const old = this.IsAutoScroll

    switch (control) {
      case -1:
        this.IsAutoScroll = !this.IsAutoScroll
        break

      default:
        this.IsAutoScroll = (control & 1) !== 0
        break
    }
    return old
  }
}
