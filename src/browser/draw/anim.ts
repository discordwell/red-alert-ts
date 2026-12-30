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

// Translated to TypeScript and changed, December 2026: what RA/anim.cpp draws.

import { ANIM_ATOM_BLAST, AnimClass, AnimTypes } from '../../engine/all.ts'
import { CC_Draw_Shape, SHAPE_CENTER, SHAPE_GHOST, SHAPE_WIN_REL, TranslucentTable, UnitShadow, WhiteTranslucentTable } from './shared.ts'

AnimClass.prototype.Draw_It = function (this: AnimClass, x, y, window) {
  if (this.IsInvisible) return

  const Class = AnimTypes.Raw_Ptr(this.Class)
  const shapefile = this.Get_Image_Data()
  if (shapefile === null) return

  let transtable: Uint8Array | null = null
  if (Class.IsTranslucent) transtable = TranslucentTable
  if (Class.IsWhiteTrans) transtable = WhiteTranslucentTable
  if (Class.Type === ANIM_ATOM_BLAST) transtable = UnitShadow

  /*
  **	Set the shape flags to properly take into account any fading or ghosting
  **	table necessary.
  */
  const flags = SHAPE_CENTER | SHAPE_WIN_REL | (transtable !== null ? SHAPE_GHOST : 0)
  CC_Draw_Shape(shapefile, Class.Start + this.Stage.Fetch_Stage(), x, y, window, flags, null, transtable)
}
