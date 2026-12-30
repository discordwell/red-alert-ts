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

// Translated to TypeScript and changed: SHAPEBTN.CPP, the picture of a button.

import { ControlClass, GadgetClass, ShapeButtonClass, WINDOW_MAIN } from '../../engine/all.ts'
import { CC_Draw_Shape, HidPage, SHAPE_NORMAL, Set_Logic_Page } from './shared.ts'

const UP_SHAPE = 0
const DOWN_SHAPE = 1
const DISABLED_SHAPE = 2

ShapeButtonClass.prototype.Draw_Me = function (this: ShapeButtonClass, forced = false): boolean {
  if (!ControlClass.prototype.Draw_Me.call(this, forced) || !this.ShapeData) return false

  let shapenum: number
  if (this.IsDisabled) {
    shapenum = DISABLED_SHAPE
  } else if (!this.ReflectButtonState) {
    shapenum = this.IsPressed ? DOWN_SHAPE : UP_SHAPE
  } else {
    shapenum = Number(this.IsOn)
  }
  CC_Draw_Shape(this.ShapeData, shapenum, this.X, this.Y, WINDOW_MAIN, SHAPE_NORMAL)
  return true
}

const Input = GadgetClass.prototype.Input

/** Buttons that change are drawn at once. GScreenClass::Input of the original sets the page for that. */
GadgetClass.prototype.Input = function (this: GadgetClass): number {
  const oldpage = Set_Logic_Page(HidPage)
  const key = Input.call(this)
  Set_Logic_Page(oldpage)
  return key
}
