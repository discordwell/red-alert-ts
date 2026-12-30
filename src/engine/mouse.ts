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

// Translated to TypeScript and changed: MOUSE.CPP and its header.
// Left out: the pictures of the pointer and the clock that moves them. Whoever draws the pointer takes both from MouseControl.

import { MOUSE_NORMAL, ScrollClass } from './all.ts'

/** The frames of a pointer in MOUSE.SHP. FrameRate is in 60ths of a second. SmallFrame is -1 where there is no small version. X and Y are the hot spot. */
type MouseStruct = readonly [StartFrame: number, FrameCount: number, FrameRate: number, SmallFrame: number, X: number, Y: number]

/** By MouseType. */
export const MouseControl: readonly MouseStruct[] = [
  [0, 1, 0, 80, 0, 0], // MOUSE_NORMAL
  [1, 1, 0, -1, 14, 0], // MOUSE_N
  [2, 1, 0, -1, 29, 0], // MOUSE_NE
  [3, 1, 0, -1, 29, 11], // MOUSE_E
  [4, 1, 0, -1, 29, 23], // MOUSE_SE
  [5, 1, 0, -1, 14, 23], // MOUSE_S
  [6, 1, 0, -1, 0, 23], // MOUSE_SW
  [7, 1, 0, -1, 0, 11], // MOUSE_W
  [8, 1, 0, -1, 0, 0], // MOUSE_NW
  [124, 1, 0, -1, 14, 0], // MOUSE_NO_N
  [125, 1, 0, -1, 29, 0], // MOUSE_NO_NE
  [126, 1, 0, -1, 29, 11], // MOUSE_NO_E
  [127, 1, 0, -1, 29, 23], // MOUSE_NO_SE
  [128, 1, 0, -1, 14, 23], // MOUSE_NO_S
  [129, 1, 0, -1, 0, 23], // MOUSE_NO_SW
  [130, 1, 0, -1, 0, 11], // MOUSE_NO_W
  [131, 1, 0, -1, 0, 0], // MOUSE_NO_NW
  [14, 1, 0, 33, 14, 11], // MOUSE_NO_MOVE
  [10, 4, 4, 29, 14, 11], // MOUSE_CAN_MOVE
  [113, 3, 4, 142, 14, 11], // MOUSE_ENTER
  [59, 9, 4, -1, 14, 11], // MOUSE_DEPLOY
  [15, 6, 4, -1, 14, 11], // MOUSE_CAN_SELECT
  [21, 8, 4, 134, 14, 11], // MOUSE_CAN_ATTACK
  [68, 12, 2, -1, 14, 11], // MOUSE_SELL_BACK
  [148, 12, 2, -1, 14, 11], // MOUSE_SELL_UNIT
  [35, 24, 2, -1, 14, 11], // MOUSE_REPAIR
  [120, 1, 0, -1, 14, 11], // MOUSE_NO_REPAIR
  [119, 1, 0, -1, 14, 11], // MOUSE_NO_SELL_BACK
  [81, 1, 0, 145, 14, 11], // MOUSE_RADAR_CURSOR
  [90, 7, 4, -1, 14, 11], // MOUSE_NUCLEAR_BOMB
  [82, 8, 2, 213, 14, 11], // MOUSE_AIR_STRIKE
  [116, 3, 4, 121, 14, 11], // MOUSE_DEMOLITIONS
  [147, 1, 0, 146, 14, 11], // MOUSE_AREA_GUARD
  [160, 4, 4, 194, 14, 11], // MOUSE_HEAL
  [164, 3, 4, 167, 14, 11], // MOUSE_DAMAGE
  [170, 24, 2, -1, 14, 11], // MOUSE_GREPAIR
  [195, 8, 4, 203, 14, 11], // MOUSE_STAY_ATTACK
  [211, 1, 0, -1, 14, 11], // MOUSE_NO_DEPLOY
  [212, 1, 0, -1, 14, 11], // MOUSE_NO_ENTER
  [213, 1, 0, -1, 14, 11], // MOUSE_NO_REPAIR
  [97, 8, 3, -1, 14, 11], // MOUSE_CHRONO_SELECT
  [105, 8, 2, -1, 14, 11], // MOUSE_CHRONO_DEST
]

export class MouseClass extends ScrollClass {
  IsSmall: boolean = false
  /** The pointer that is shown, and the one that comes back when an override ends. */
  CurrentMouseShape: number = MOUSE_NORMAL
  NormalMouseShape: number = MOUSE_NORMAL

  override Init_Clear(): void {
    super.Init_Clear()
    this.IsSmall = false
    this.NormalMouseShape = MOUSE_NORMAL
  }

  override Set_Default_Mouse(mouse: number, size = false): void {
    this.NormalMouseShape = mouse
    this.Override_Mouse_Shape(mouse, size)
  }

  override Revert_Mouse_Shape(): void {
    this.Override_Mouse_Shape(this.NormalMouseShape, false)
  }

  /** A pointer without a small version is then shown as MOUSE_NORMAL, until the shape is set again. */
  override Mouse_Small(wsmall: boolean): void {
    this.IsSmall = wsmall
  }

  /** Returns whether the pointer changed. Its animation then starts anew. */
  override Override_Mouse_Shape(mouse: number, wsmall = false): boolean {
    /*
    **	Only certain mouse shapes have a small counterpart. If the requested mouse
    **	shape is not one of these, then force the small size override flag to false.
    */
    const [, , , SmallFrame] = MouseControl[mouse]!
    if (SmallFrame === -1) {
      wsmall = false
    }

    if (mouse !== this.CurrentMouseShape || wsmall !== this.IsSmall) {
      this.CurrentMouseShape = mouse
      this.IsSmall = wsmall
      return true
    }
    return false
  }

  override Get_Mouse_Shape(): number {
    return this.NormalMouseShape
  }
}
