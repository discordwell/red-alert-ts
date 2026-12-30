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

// Translated to TypeScript and changed: the drawing half of CELL.CPP.

import {
  BuildingClass, BuildingTypes, CELL_PIXEL_H, CELL_PIXEL_W, CellClass, Frame, G, GroundColor, HouseClass, Houses, ICON_PIXEL_H, ICON_PIXEL_W, Map,
  OVERLAY_NONE, OverlayTypeClass, REMAP_NORMAL, RTTI_BUILDING, Retrieve, SMUDGE_NONE, SPEED_NONE, SmudgeTypeClass, SnowColor, TBLACK, TEMPLATE_CLEAR1,
  TEMPLATE_NONE, THEATER_SNOW, TemplateTypeClass, WINDOW_TACTICAL,
} from '../../engine/all.ts'
import { TransIconset } from './display.ts'
import { CC_Draw_Shape, ColorRemaps, LogicPage, SHAPE_CENTER, SHAPE_FADING, SHAPE_GHOST, SHAPE_WIN_REL, UnitShadow } from './shared.ts'

/** The colour of the cell on the radar. */
CellClass.prototype.Cell_Color = function (this: CellClass, override = false): number {
  const object = this.Cell_Building()
  if (object !== null && !BuildingTypes.Raw_Ptr(object.Class).IsInvisible) {
    return ColorRemaps[Houses.Raw_Ptr(object.House).RemapColor]!.Bar
  }

  if (override) {
    return TBLACK
  }
  return (G.LastTheater === THEATER_SNOW ? SnowColor : GroundColor)[this.Land_Type()]!
}

/** Draws the ground of a cell, its smudge and its overlay. x and y count from the corner of the window. */
export function Draw_Ground(cell: CellClass, x: number, y: number, window: number): void {
  /*
  **	Fetch a pointer to the template type associated with this cell.
  */
  let ttype: TemplateTypeClass
  let icon: number // The icon number to use from the template set.
  if (cell.TType !== TEMPLATE_NONE && cell.TType !== TEMPLATE_CLEAR1 && cell.TType !== 255) {
    ttype = TemplateTypeClass.As_Reference(cell.TType)
    icon = cell.TIcon
  } else {
    ttype = TemplateTypeClass.As_Reference(TEMPLATE_CLEAR1)
    icon = cell.Clear_Icon()
  }

  /*
  **	This is the underlying terrain icon.
  */
  const iconset = ttype.Get_Image_Data() as Uint8Array | null
  if (iconset !== null) {
    LogicPage.Draw_Stamp(iconset, icon, x, y, null, window)
  }

  /*
  **	Redraw any smudge.
  */
  if (cell.Smudge !== SMUDGE_NONE) {
    SmudgeTypeClass.As_Reference(cell.Smudge).Draw_It(x, y, cell.SmudgeData)
  }

  /*
  **	Draw the overlay object.
  */
  if (cell.Overlay !== OVERLAY_NONE) {
    CC_Draw_Shape(
      OverlayTypeClass.As_Reference(cell.Overlay).Get_Image_Data(), cell.OverlayData, x + (CELL_PIXEL_W >> 1), y + (CELL_PIXEL_H >> 1), WINDOW_TACTICAL,
      SHAPE_CENTER | SHAPE_WIN_REL | SHAPE_GHOST, null, UnitShadow,
    )
  }
}

CellClass.prototype.Draw_It = function (this: CellClass, x: number, y: number, objects = false): void {
  if (objects) return

  Draw_Ground(this, x, y, WINDOW_TACTICAL)

  /*
  **	Draw the placement cursor.
  */
  if (this.IsCursorHere) {
    let loco: number = SPEED_NONE
    if (Map.PendingObjectPtr !== null && Map.PendingObjectPtr.What_Am_I() === RTTI_BUILDING) {
      loco = BuildingTypes.Raw_Ptr((Map.PendingObjectPtr as BuildingClass).Class).Speed
    }

    /*
    **	Draw the hash-mark cursor:
    */
    LogicPage.Draw_Stamp(TransIconset!, Map.ProximityCheck && this.Is_Clear_To_Build(loco) ? 0 : 2, x, y, null, WINDOW_TACTICAL)
  }

  /*
  **	Draw the flag if there is one located at this cell.
  */
  if (this.IsFlagged) {
    const flag_remap = HouseClass.As_Pointer(this.Owner)!.Remap_Table(false, REMAP_NORMAL) as Uint8Array
    CC_Draw_Shape(
      Retrieve('FLAGFLY.SHP'), Frame % 14, x + ICON_PIXEL_W / 2, y + ICON_PIXEL_H / 2, WINDOW_TACTICAL, SHAPE_CENTER | SHAPE_GHOST | SHAPE_FADING,
      flag_remap, UnitShadow,
    )
  }
}
