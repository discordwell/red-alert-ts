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

// Translated to TypeScript and changed: the drawing half of TERRAIN.CPP.

import { Cell_X, Cell_Y, Coord_Cell, TerrainClass } from '../../engine/all.ts'
import { CC_Draw_Shape, FadingLight, SHAPE_GHOST, SHAPE_WIN_REL, UnitShadow } from './shared.ts'

TerrainClass.prototype.Draw_It = function (this: TerrainClass, x: number, y: number, window: number): void {
  let shapenum = 0

  /*
  **	Determine the animation stage to render the terrain object. If it is crumbling, then
  **	it will display the crumbling animation.
  */
  if (this.IsCrumbling) {
    shapenum = this.Stage.Fetch_Stage() + 1
  } else if (this.Strength < 2) {
    shapenum++
  }
  CC_Draw_Shape(this.Get_Image_Data(), shapenum, x, y, window, SHAPE_WIN_REL | SHAPE_GHOST, FadingLight, UnitShadow)
}

/** The nine pixels that show a cell of this object on the radar, or null if it does not reach that cell. */
TerrainClass.prototype.Radar_Icon = function (this: TerrainClass, cell: number): Uint8Array | null {
  const icon = this.Class_Of().Get_Radar_Data() as Uint8Array
  const width = icon[0]!
  const height = icon[1]!

  /*
  ** Icon number that we need can be found by converting the cell and base
  ** cell to and x and y offset from the upper left of the cell, and then
  ** multiplying it by the width of the terrain in icons, which we
  ** conveniently stored out as the first byte of every icon we made.
  */
  const basecell = Coord_Cell(this.Coord)
  const ydiff = Cell_Y(cell) - Cell_Y(basecell)
  const xdiff = Cell_X(cell) - Cell_X(basecell)
  if (xdiff < width && ydiff < height) {
    const iconnum = ydiff * width + xdiff
    return icon.subarray(2 + iconnum * 9)
  }
  return null
}
