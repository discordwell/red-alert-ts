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

// Translated to TypeScript and changed, December 2026: what RA/bullet.cpp draws.

import { ANIM_PARA_BOMB, AnimTypeClass, BulletClass, BulletTypes, Lepton_To_Pixel } from '../../engine/all.ts'
import { CC_Draw_Shape, FadingShade, SHAPE_CENTER, SHAPE_FADING, SHAPE_GHOST, SHAPE_NORMAL, SHAPE_PREDATOR, SHAPE_WIN_REL, UnitShadow } from './shared.ts'

const SHADOW = SHAPE_PREDATOR | SHAPE_CENTER | SHAPE_WIN_REL | SHAPE_FADING

BulletClass.prototype.Draw_It = function (this: BulletClass, x, y, window) {
  const Class = BulletTypes.Raw_Ptr(this.Class)

  /*
  **	Certain projectiles aren't visible. This includes small bullets (which are actually
  **	invisible) and flame thrower flames (which are rendered as an animation instead of a projectile).
  */
  if (Class.IsInvisible) return

  /*
  **	If there is no shape loaded for this object, then
  **	it obviously can't be rendered -- just bail.
  */
  const shapeptr = this.Get_Image_Data()
  if (shapeptr === null) return

  /*
  **	Get the basic shape number for this projectile.
  */
  const shapenum = this.Shape_Number()

  /*
  **	For flying projectiles, draw the shadow and adjust the actual projectile body
  **	render position.
  */
  if (this.Height > 0 && Class.IsShadow) {
    if (Class.IsParachuted) {
      const parachute = AnimTypeClass.As_Reference(ANIM_PARA_BOMB).Get_Image_Data()
      CC_Draw_Shape(parachute, 1, x + Lepton_To_Pixel(this.Height >> 1), y + 10, window, SHADOW, null, UnitShadow)
    } else {
      CC_Draw_Shape(shapeptr, shapenum, x, y, window, SHADOW, null, UnitShadow)
    }
    y -= Lepton_To_Pixel(this.Height)
  }

  /*
  **	Draw the main body of the projectile.
  */
  const flags = Class.IsTranslucent ? SHAPE_GHOST : SHAPE_NORMAL
  if (Class.IsSubSurface) {
    CC_Draw_Shape(shapeptr, shapenum, x, y, window, flags | SHADOW, null, FadingShade)
  } else {
    CC_Draw_Shape(shapeptr, shapenum, x, y, window, flags | SHAPE_CENTER | SHAPE_WIN_REL, null, UnitShadow)
  }
}
