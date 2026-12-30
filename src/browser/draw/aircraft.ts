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

// Translated to TypeScript and changed, December 2026: what RA/aircraft.cpp draws.

import {
  AIRCRAFT_TRANSPORT, AircraftClass, AircraftTypeClass, AircraftTypes, Coord_Move, DIR_N, DIR_S, Dir_Facing, FLIGHT_LEVEL, FootClass, Frame, Lepton_To_Pixel,
  Rotation16, VISUAL_DARKEN, XY_Coord,
} from '../../engine/all.ts'
import { CC_Draw_Shape, FadingShade, SHAPE_CENTER, SHAPE_FADING, SHAPE_GHOST, SHAPE_PREDATOR, SHAPE_WIN_REL, UnitShadow } from './shared.ts'

/** How helicopters bob up and down where they hover. */
const _jitter = [0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, -1, -1, -1, 0]

/** By facing: how far the rotors of the transport lie from its middle. */
const _stretch = [8, 9, 10, 9, 8, 9, 10, 9]

AircraftClass.prototype.Draw_It = function (this: AircraftClass, x, y, window) {
  const Class = AircraftTypes.Raw_Ptr(this.Class)

  /*
  **	Verify the legality of the unit class.
  */
  const shapefile = this.Get_Image_Data()
  if (!shapefile) return

  const shapenum = this.Shape_Number()

  /*
  **	Certain aircraft use algorithmic rotation for some stages. Set the
  **	rotation value accordingly. A rotation of DIR_N means no rotation at all.
  */
  let rotation = DIR_N
  if (Class.Rotation === 16) {
    rotation = Rotation16(this.SecondaryFacing.Current()) & 0xFF
  }

  /*
  **	Helicopters that are flying have a "bobbing" effect.
  */
  let jitter = 0
  if (this.Height === FLIGHT_LEVEL && this.Fly.Get_Speed() < 3) {
    jitter = _jitter[Frame % 16]!
  }

  /*
  **	Special manual shadow draw code.
  */
  if (this.Visual_Character() <= VISUAL_DARKEN) {
    CC_Draw_Shape(shapefile, shapenum, x + 1, y + 2, window, SHAPE_PREDATOR | SHAPE_CENTER | SHAPE_WIN_REL | SHAPE_FADING, FadingShade)
  }

  /*
  **	Actually draw the root body of the unit.
  */
  this.Techno_Draw_Object(shapefile, shapenum, x, y + jitter, window, rotation)

  /*
  **	If this aircraft is equipped with rotor blades, then draw them at this time.
  */
  if (Class.IsRotorEquipped) {
    this.Draw_Rotors(x, y + jitter, window)
  }

  /*
  **	This draws any overlay graphics on the aircraft.
  */
  FootClass.prototype.Draw_It.call(this, x, y - Lepton_To_Pixel(this.Height), window)
}

/** Over an aircraft that is drawn already. */
AircraftClass.prototype.Draw_Rotors = function (this: AircraftClass, x, y, window) {
  let flags = SHAPE_CENTER | SHAPE_WIN_REL
  let shapenum: number

  /*
  **	The rotor shape number depends on whether the helicopter is idling
  **	or not. A landed helicopter uses slow moving "idling" blades.
  */
  if (this.Height === 0) {
    shapenum = (this.Stage.Fetch_Stage() % 8) + 4
    flags |= SHAPE_GHOST
  } else {
    shapenum = this.Stage.Fetch_Stage() % 4
    flags |= SHAPE_FADING | SHAPE_PREDATOR
  }
  y -= Lepton_To_Pixel(this.Height)

  if (AircraftTypes.Raw_Ptr(this.Class).Type === AIRCRAFT_TRANSPORT) {
    /*
    **	Dual rotors offset along flight axis.
    */
    const facing = this.SecondaryFacing.Current()
    const stretch = _stretch[Dir_Facing(facing)]!
    const Draw_Rotor = (rotor: Uint8Array | null, at: number) =>
      CC_Draw_Shape(rotor, shapenum, (at << 16) >> 16, (at >> 16) - 2, window, flags, null, UnitShadow)

    const front = Coord_Move(XY_Coord(x, y), facing, stretch)
    Draw_Rotor(AircraftTypeClass.RRotorData, front)
    Draw_Rotor(AircraftTypeClass.LRotorData, Coord_Move(front, (facing + DIR_S) & 0xFF, stretch * 2))
  } else {
    /*
    **	Single rotor centered about shape.
    */
    CC_Draw_Shape(AircraftTypeClass.RRotorData, shapenum, x, y - 2, window, flags, null, UnitShadow)
  }
}
