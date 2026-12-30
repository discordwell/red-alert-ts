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

// Translated to TypeScript and changed, December 2026: what RA/vessel.cpp draws.

import {
  DIR_S, Dir_To_16, Dir_To_32, DriveClass, TechnoClass, TechnoTypeClass, VESSEL_CA, VESSEL_DD, VESSEL_PT, VISUAL_HIDDEN, VesselClass, VesselTypes,
} from '../../engine/all.ts'

VesselClass.prototype.Draw_It = function (this: VesselClass, x, y, window) {
  /*
  **	Verify the legality of the unit class.
  */
  let shapefile = this.Get_Image_Data()
  if (shapefile === null) return

  /*
  **	If drawing of this unit is not explicitly prohibited, then proceed
  **	with the render process.
  */
  if (this.Visual_Character() !== VISUAL_HIDDEN) {
    const Class = VesselTypes.Raw_Ptr(this.Class)

    /*
    **	Actually perform the draw. Overlay an optional shimmer effect as necessary.
    */
    this.Techno_Draw_Object(shapefile, this.Shape_Number(), x, y, window)

    /*
    **	If there is a turret, then it must be rendered as well. This may include
    **	firing animation if required.
    */
    if (Class.IsTurretEquipped) {
      const xx = { Value: x }
      const yy = { Value: y }
      const shapenum = TechnoClass.BodyShape[Dir_To_32(this.SecondaryFacing.Current())]!
      const body = this.PrimaryFacing.Current()
      let turdir = Dir_To_16(body) * 16

      switch (Class.Type) {
        // The cruiser has a second turret at the stern.
        case VESSEL_CA:
          shapefile = TechnoTypeClass.TurretShapes
          Class.Turret_Adjust(turdir, xx, yy)
          this.Techno_Draw_Object(shapefile, shapenum, xx.Value, yy.Value, window)
          xx.Value = x
          yy.Value = y
          turdir = Dir_To_16((body + DIR_S) & 0xFF) * 16
          break

        case VESSEL_DD:
          shapefile = TechnoTypeClass.SamShapes
          break

        case VESSEL_PT:
          shapefile = TechnoTypeClass.MGunShapes
          break

        default:
          break
      }
      Class.Turret_Adjust(turdir, xx, yy)

      /*
      **	Actually perform the draw. Overlay an optional shimmer effect as necessary.
      */
      this.Techno_Draw_Object(shapefile, shapenum, xx.Value, yy.Value, window)
    }
  }

  DriveClass.prototype.Draw_It.call(this, x, y, window)

  /*
  ** Patch so the transport will draw its passengers on top of itself.
  */
  if (!this.Door.Is_Door_Closed() && this.IsTethered && this.In_Radio_Contact() && !this.Contact_With_Whom()!.IsInLimbo) {
    this.Contact_With_Whom()!.Render(true)
  }
}
