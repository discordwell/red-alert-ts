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

// Translated to TypeScript and changed, December 2026: what RA/unit.cpp draws.

import {
  DriveClass, Frame, HOUSE_NONE, HouseClass, Map, Recoil_Adjust, Retrieve, TechnoClass, UNIT_ARTY, UNIT_MGG, UNIT_PHASE, UNIT_TESLATANK, UnitClass, UnitTypes,
  VISUAL_HIDDEN, Dir_To_32,
} from '../../engine/all.ts'
import { CC_Draw_Shape, SHAPE_CENTER, SHAPE_FADING, SHAPE_GHOST, UnitShadow } from './shared.ts'

UnitClass.prototype.Draw_It = function (this: UnitClass, x, y, window) {
  const Class = UnitTypes.Raw_Ptr(this.Class)

  /*
  **	Verify the legality of the unit class.
  */
  const shapefile = this.Get_Image_Data()
  if (shapefile === null) return

  /*
  **	If drawing of this unit is not explicitly prohibited, then proceed
  **	with the render process.
  */
  if (this.Visual_Character() !== VISUAL_HIDDEN) {
    const body = this.PrimaryFacing.Current()
    const xx = { Value: x }
    const yy = { Value: y }

    /*
    **	The artillery unit should have its entire body recoil when it fires.
    */
    if (Class.Type === UNIT_ARTY && this.IsInRecoilState) {
      Recoil_Adjust(body, xx, yy)
      x = xx.Value
      y = yy.Value
    }

    /*
    **	Actually perform the draw. Overlay an optional shimmer effect as necessary.
    */
    this.Techno_Draw_Object(shapefile, this.Shape_Number(), x, y, window)

    /*
    **	If there is a rotating radar dish, draw it now.
    */
    if (Class.IsRadarEquipped) {
      if (Class.Type === UNIT_MGG) {
        Class.Turret_Adjust(body, xx, yy)
        this.Techno_Draw_Object(shapefile, 32 + (Frame & 7), xx.Value, yy.Value, window)
        xx.Value = x
        yy.Value = y
      } else {
        this.Techno_Draw_Object(shapefile, 32 + (Frame % 32), x, Class.Type === UNIT_TESLATANK ? y : y - 5, window)
      }
    }

    /*
    **	If there is a turret, then it must be rendered as well. This may include
    **	firing animation if required.
    */
    if (Class.IsTurretEquipped) {
      const turret = this.SecondaryFacing.Current()

      /*
      **	Determine which turret shape to use. This depends on if there
      **	is any firing animation in progress.
      */
      let shapenum = TechnoClass.BodyShape[Dir_To_32(turret)]! + 32
      if (Class.Type === UNIT_PHASE) {
        shapenum += 6
      }

      /*
      **	A recoiling turret moves "backward" one pixel.
      */
      if (this.IsInRecoilState) {
        Recoil_Adjust(turret, xx, yy)
      }

      Class.Turret_Adjust(body, xx, yy)

      /*
      **	Actually perform the draw. Overlay an optional shimmer effect as necessary.
      */
      this.Techno_Draw_Object(shapefile, shapenum, xx.Value, yy.Value, window)
    }
  }

  /*
  **	If this unit is carrying the flag, then draw that on top of everything else.
  */
  if (this.Flagged !== HOUSE_NONE) {
    const remap = HouseClass.As_Pointer(this.Flagged)!.Remap_Table(false, Class.Remap) as Uint8Array | null
    CC_Draw_Shape(Retrieve('FLAGFLY.SHP'), Frame % 14, x, y, window, SHAPE_CENTER | SHAPE_FADING | SHAPE_GHOST, remap, UnitShadow)
  }

  DriveClass.prototype.Draw_It.call(this, x, y, window)
}
