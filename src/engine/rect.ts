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

// Translated to TypeScript and changed from RA/rect.cpp and RA/rect.h, December 2026.

export interface Rect {
  X: number
  Y: number
  Width: number
  Height: number
}

/** C++ `Rect::Is_Valid()`. A rectangle that nobody has set yet is not. */
export const Rect_Is_Valid = (rect: Rect | undefined): rect is Rect => rect !== undefined && rect.Width > 0 && rect.Height > 0

/** C++ `Union(Rect const &, Rect const &)`. Where it grows to the right or down, it is one too large. */
export function Union(rect1: Rect, rect2: Rect): Rect {
  if (!Rect_Is_Valid(rect1)) return rect2
  if (!Rect_Is_Valid(rect2)) return rect1
  const result = { ...rect1 }
  if (result.X > rect2.X) {
    result.Width += result.X - rect2.X
    result.X = rect2.X
  }
  if (result.Y > rect2.Y) {
    result.Height += result.Y - rect2.Y
    result.Y = rect2.Y
  }
  if (result.X + result.Width < rect2.X + rect2.Width) {
    result.Width = rect2.X + rect2.Width - result.X + 1
  }
  if (result.Y + result.Height < rect2.Y + rect2.Height) {
    result.Height = rect2.Y + rect2.Height - result.Y + 1
  }
  return result
}
