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

// Translated to TypeScript and changed, December 2026: what RA/infantry.cpp draws.

import { FootClass, InfantryClass } from '../../engine/all.ts'

InfantryClass.prototype.Draw_It = function (this: InfantryClass, x, y, window) {
  /*
  **	Verify the legality of the unit class by seeing if there is shape imagery for it. If
  **	there is no shape image, then it certainly can't be drawn -- bail.
  */
  const shapefile = this.Get_Image_Data()
  if (shapefile === null) return

  y += 4
  x -= 2

  /*
  **	Actually draw the root body of the unit.
  */
  this.Techno_Draw_Object(shapefile, this.Shape_Number(), x, y, window)

  FootClass.prototype.Draw_It.call(this, x, y, window)
}
