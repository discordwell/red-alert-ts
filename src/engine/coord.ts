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

// Translated to TypeScript and changed from RA/coord.cpp, with the functions of RA/inline.h and the tables of RA/const.cpp
// that work on coordinates, December 2026.

import { HIGH_COORD_MASK, MAP_CELL_W, REFRESH_EOL, type FacingType } from './defines.ts'
import { Desired_Facing256, Desired_Facing8 } from './face.ts'
import { Random_Pick } from './random.ts'

/** A distance of which 256 make a cell. As a position it is 16 bits wide without a sign. */
export type LEPTON = number

/**
 * A position: Y in the upper 16 bits and X in the lower, both in leptons. The C++ type is unsigned. Here it is the signed
 * 32-bit integer with the same bits, as the bit operators of JavaScript give it, so two of them compare with `===`.
 */
export type COORDINATE = number

/** A cell of the map: Y in the bits 7 to 13, X in the bits 0 to 6. It is 16 bits wide with a sign. */
export type CELL = number

/** A direction, 0 to 255 clockwise from north. */
type DirType = number

// Of display.h.
export const ICON_PIXEL_W = 24
export const ICON_PIXEL_H = 24
export const ICON_LEPTON_W = 256
export const ICON_LEPTON_H = 256
export const CELL_PIXEL_W = ICON_PIXEL_W
export const CELL_PIXEL_H = ICON_PIXEL_H
export const CELL_LEPTON_W = ICON_LEPTON_W
export const CELL_LEPTON_H = ICON_LEPTON_H
export const PIXEL_LEPTON_W = 10

/***************************************************************************
**	Converts pixel values (cell relative) into the appropriate lepton (sub cell)
**	value.
*/
const Pixel2Lepton = [
  0x00, 0x0B, 0x15, 0x20, 0x2B, 0x35, 0x40, 0x4B,
  0x55, 0x60, 0x6B, 0x75, 0x80, 0x8B, 0x95, 0xA0,
  0xAB, 0xB5, 0xC0, 0xCB, 0xD5, 0xE0, 0xEB, 0xF5,
]

/** By FacingType: what to add to a cell for the one beside it. */
export const AdjacentCell: readonly number[] = [
  -MAP_CELL_W, // North
  -(MAP_CELL_W - 1), // North East
  1, // East
  MAP_CELL_W + 1, // South East
  MAP_CELL_W, // South
  MAP_CELL_W - 1, // South West
  -1, // West
  -(MAP_CELL_W + 1), // North West
]

/** By FacingType: what to add with `Coord_Add` to a coordinate for the same place in the cell beside it. */
export const AdjacentCoord: readonly COORDINATE[] = [
  0xFF000000 | 0,
  0xFF000100 | 0,
  0x00000100,
  0x01000100,
  0x01000000,
  0x0100FF00,
  0x0000FF00,
  0xFF00FF00 | 0,
]

export const Lepton_To_Pixel = (lepton: LEPTON): number =>
  ((((lepton << 16) >> 16) * ICON_PIXEL_W + ICON_LEPTON_W / 2) / ICON_LEPTON_W) | 0
export const Pixel_To_Lepton = (pixel: number): LEPTON => ((pixel * ICON_LEPTON_W + ICON_PIXEL_W / 2) / ICON_PIXEL_W) & 0xFFFF
export const Cell_To_Lepton = (cell_distance: number): LEPTON => (cell_distance & 0xFF) << 8
/** The nearest number of cells. */
export const Lepton_To_Cell = (lepton_distance: LEPTON): number => ((lepton_distance & 0xFFFF) + 0x80) >> 8

export const XY_Coord = (x: LEPTON, y: LEPTON): COORDINATE => (y << 16) | (x & 0xFFFF)
/** From pixels. Also the C++ `XYP_COORD`. */
export const XYP_Coord = (x: number, y: number): COORDINATE => XY_Coord(Pixel_To_Lepton(x), Pixel_To_Lepton(y))
export const Coord_X = (coord: COORDINATE): LEPTON => coord & 0xFFFF
export const Coord_Y = (coord: COORDINATE): LEPTON => coord >>> 16
export const Coord_XCell = (coord: COORDINATE): number => (coord >> 8) & 0xFF
export const Coord_YCell = (coord: COORDINATE): number => coord >>> 24
export const Coord_XLepton = (coord: COORDINATE): number => coord & 0xFF
export const Coord_YLepton = (coord: COORDINATE): number => (coord >> 16) & 0xFF

export const XY_Cell = (x: number, y: number): CELL => ((y & 0x7F) << 7) | (x & 0x7F)
export const Cell_X = (cell: CELL): number => cell & 0x7F
export const Cell_Y = (cell: CELL): number => (cell >> 7) & 0x7F
export const Coord_Cell = (coord: COORDINATE): CELL => ((coord >> 17) & 0x3F80) | ((coord >> 8) & 0x7F)
/** The center of the cell. */
export const Cell_Coord = (cell: CELL): COORDINATE => ((cell & 0x3F80) << 17) | ((cell & 0x7F) << 8) | 0x00800080

/** The center of the cell that the coordinate is in. */
export const Coord_Snap = (coord: COORDINATE): COORDINATE => (coord & 0xFF00FF00) | 0x00800080
/** The place within the cell. */
export const Coord_Fraction = (coord: COORDINATE): COORDINATE => coord & 0x00FF00FF
/** The upper left corner of the cell. */
export const Coord_Whole = (coord: COORDINATE): COORDINATE => coord & 0xFF00FF00

export const Coord_Add = (coord1: COORDINATE, coord2: COORDINATE): COORDINATE =>
  XY_Coord((coord1 & 0xFFFF) + (coord2 & 0xFFFF), (coord1 >> 16) + (coord2 >> 16))
export const Coord_Sub = (coord1: COORDINATE, coord2: COORDINATE): COORDINATE =>
  XY_Coord((coord1 & 0xFFFF) - (coord2 & 0xFFFF), (coord1 >> 16) - (coord2 >> 16))
export const Coord_Mid = (coord1: COORDINATE, coord2: COORDINATE): COORDINATE =>
  XY_Coord((Coord_X(coord1) + Coord_X(coord2)) >> 1, (Coord_Y(coord1) + Coord_Y(coord2)) >> 1)

/** C++ `Direction(COORDINATE, COORDINATE)` and `Direction256`. */
export const Direction = (coord1: COORDINATE, coord2: COORDINATE): DirType =>
  Desired_Facing256(Coord_X(coord1), Coord_Y(coord1), Coord_X(coord2), Coord_Y(coord2))
export const Direction8 = (coord1: COORDINATE, coord2: COORDINATE): DirType =>
  Desired_Facing8(Coord_X(coord1), Coord_Y(coord1), Coord_X(coord2), Coord_Y(coord2))
/** C++ `Direction(CELL, CELL)`: one of eight. */
export const Direction_Cell = (cell1: CELL, cell2: CELL): DirType =>
  Desired_Facing8(Cell_X(cell1), Cell_Y(cell1), Cell_X(cell2), Cell_Y(cell2))

/** C++ `Adjacent_Cell(CELL, FacingType)`. For a DirType, pass `Dir_Facing(dir)`. */
export const Adjacent_Cell = (cell: CELL, facing: FacingType): CELL => ((cell + AdjacentCell[facing]!) << 16) >> 16
/** C++ `Adjacent_Cell(COORDINATE, FacingType)`: the center of the cell beside. For a DirType, pass `Dir_Facing(dir)`. */
export const Adjacent_Coord = (coord: COORDINATE, facing: FacingType): COORDINATE =>
  Coord_Snap(Coord_Add(AdjacentCoord[facing & 0x07]!, coord))

/** C++ `Distance(int, int, int, int)`: the longer side and half of the shorter. */
export function Distance_XY(x1: number, y1: number, x2: number, y2: number): number {
  const diff1 = Math.abs(y1 - y2)
  const diff2 = Math.abs(x1 - x2)
  return diff1 > diff2 ? diff1 + (diff2 >> 1) : diff2 + (diff1 >> 1)
}

/** C++ `Distance(COORDINATE, COORDINATE)`, in leptons. */
export const Distance = (coord1: COORDINATE, coord2: COORDINATE): number =>
  Distance_XY(Coord_X(coord1), Coord_Y(coord1), Coord_X(coord2), Coord_Y(coord2))

/** By which one of eight ways a small object leaves its cell, and the last for not at all. */
const _MoveSpillage: readonly (readonly number[])[] = [
  [0, -MAP_CELL_W, REFRESH_EOL], // N
  [0, -MAP_CELL_W, 1, -(MAP_CELL_W - 1), REFRESH_EOL], // NE
  [0, 1, REFRESH_EOL], // E
  [0, 1, MAP_CELL_W, MAP_CELL_W + 1, REFRESH_EOL], // SE
  [0, MAP_CELL_W, REFRESH_EOL], // S
  [0, -1, MAP_CELL_W, MAP_CELL_W - 1, REFRESH_EOL], // SW
  [0, -1, REFRESH_EOL], // W
  [0, -1, -MAP_CELL_W, -(MAP_CELL_W + 1), REFRESH_EOL], // NW
  [0, REFRESH_EOL], // non-moving.
]
//	00 = on axis
//	01 = below axis
//	10 = above axis
//	11 = undefined
const _SpillTable = [8, 6, 2, -1, 0, 7, 1, -1, 4, 5, 3, -1, -1, -1, -1, -1]

const _gigundo: readonly number[] = [
  -(2 * MAP_CELL_W - 2), -(2 * MAP_CELL_W - 1), -(2 * MAP_CELL_W), -(2 * MAP_CELL_W + 1), -(2 * MAP_CELL_W + 2),
  -(MAP_CELL_W - 2), -(MAP_CELL_W - 1), -MAP_CELL_W, -(MAP_CELL_W + 1), -(MAP_CELL_W + 2),
  2, 1, 0, -1, -2,
  MAP_CELL_W - 2, MAP_CELL_W - 1, MAP_CELL_W, MAP_CELL_W + 1, MAP_CELL_W + 2,
  2 * MAP_CELL_W - 2, 2 * MAP_CELL_W - 1, 2 * MAP_CELL_W, 2 * MAP_CELL_W + 1, 2 * MAP_CELL_W + 2,
  REFRESH_EOL,
]

const _manual: number[] = new Array(10).fill(0)

/**
 * The cells that an object of `maxsize` pixels covers when it is at `coord`, as offsets from its cell. REFRESH_EOL ends the
 * list. As in C++, the next call can overwrite the list.
 */
export function Coord_Spillage_List(coord: COORDINATE, maxsize: number): readonly number[] {
  /*
  **	For mondo-enourmo-gigundo objects, use a prebuilt mammoth table
  **	that covers a 5x5 square region.
  */
  if (maxsize > ICON_PIXEL_W * 2) return _gigundo

  /*
  **	For very large objects, build the overlap list by hand. This is time consuming, but
  **	not nearly as time consuming as drawing even a single cell unnecessarily.
  */
  if (maxsize > ICON_PIXEL_W) {
    maxsize >>= 1

    const x = (ICON_PIXEL_W * Coord_XLepton(coord)) >> 8
    const y = (ICON_PIXEL_H * Coord_YLepton(coord)) >> 8
    const left = x - maxsize
    const right = x + maxsize
    const top = y - maxsize
    const bottom = y + maxsize

    let index = 0
    _manual[index++] = 0
    if (left < 0) _manual[index++] = -1
    if (right >= ICON_PIXEL_W) _manual[index++] = 1
    if (top < 0) _manual[index++] = -MAP_CELL_W
    if (bottom >= ICON_PIXEL_H) _manual[index++] = MAP_CELL_W
    if (left < 0 && top < 0) _manual[index++] = -(MAP_CELL_W + 1)
    if (right >= ICON_PIXEL_W && bottom >= ICON_PIXEL_H) _manual[index++] = MAP_CELL_W + 1
    if (left < 0 && bottom >= ICON_PIXEL_H) _manual[index++] = MAP_CELL_W - 1
    if (right >= ICON_PIXEL_H && top < 0) _manual[index++] = -(MAP_CELL_W - 1)
    _manual[index] = REFRESH_EOL
    return _manual
  }

  /*
  **	Determine the number of leptons "leeway" allowed this unit.
  */
  const posval = Pixel2Lepton[(ICON_PIXEL_W - maxsize) >> 1]!

  let index = 0
  const x = Coord_XLepton(coord) - 0x0080
  const y = Coord_YLepton(coord) - 0x0080
  if (y > posval) index |= 0x08 // Spilling South.
  if (y < -posval) index |= 0x04 // Spilling North.
  if (x > posval) index |= 0x02 // Spilling East.
  if (x < -posval) index |= 0x01 // Spilling West.

  return _MoveSpillage[_SpillTable[index]!]!
}

const _list: readonly number[] = [REFRESH_EOL]
const _spillagelist: number[] = new Array(128).fill(0)

/** C++ `Coord_Spillage_List(COORDINATE, Rect const &, bool)`. The rectangle is in pixels, relative to `coord`. */
export function Coord_Spillage_List_Rect(
  coord: COORDINATE,
  rect: { readonly X: number; readonly Y: number; readonly Width: number; readonly Height: number },
  nocenter = true,
): readonly number[] {
  if (rect.Width <= 0 || rect.Height <= 0) return _list

  const coordcell = Coord_Cell(coord)

  /*
  **	The corners of the rectangle, absolute in the real game world.
  */
  const startx = (Coord_X(coord) + Pixel_To_Lepton(rect.X)) & 0xFFFF
  const starty = (Coord_Y(coord) + Pixel_To_Lepton(rect.Y)) & 0xFFFF
  const cellx = startx >> 8
  const celly = starty >> 8
  const cellx2 = ((startx + Pixel_To_Lepton(rect.Width - 1)) & 0xFFFF) >> 8
  const celly2 = ((starty + Pixel_To_Lepton(rect.Height - 1)) & 0xFFFF) >> 8

  let count = 0
  for (let yy = celly; yy <= celly2 && count + 2 < _spillagelist.length; yy++) {
    for (let xx = cellx; xx <= cellx2 && count + 2 < _spillagelist.length; xx++) {
      const offset = XY_Cell(xx, yy) - coordcell
      if (!nocenter || offset !== 0) {
        _spillagelist[count++] = offset
      }
    }
  }

  _spillagelist[count] = REFRESH_EOL
  return _spillagelist
}

/** How far east a direction goes, in 127ths. How far north is the entry a quarter turn further on, so the C++ SinTable is not here. */
const CosTable = Int8Array.of(
  0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45,
  48, 51, 54, 57, 59, 62, 65, 67, 70, 73, 75, 78, 80, 82, 85, 87,
  89, 91, 94, 96, 98, 100, 101, 103, 105, 107, 108, 110, 111, 113, 114, 116,
  117, 118, 119, 120, 121, 122, 123, 123, 124, 125, 125, 126, 126, 126, 126, 126,
  127, 126, 126, 126, 126, 126, 125, 125, 124, 123, 123, 122, 121, 120, 119, 118,
  117, 116, 114, 113, 112, 110, 108, 107, 105, 103, 102, 100, 98, 96, 94, 91,
  89, 87, 85, 82, 80, 78, 75, 73, 70, 67, 65, 62, 59, 57, 54, 51,
  48, 45, 42, 39, 36, 33, 30, 27, 24, 21, 18, 15, 12, 9, 6, 3,
  0, -3, -6, -9, -12, -15, -18, -21, -24, -27, -30, -33, -36, -39, -42, -45,
  -48, -51, -54, -57, -59, -62, -65, -67, -70, -73, -75, -78, -80, -82, -85, -87,
  -89, -91, -94, -96, -98, -100, -102, -103, -105, -107, -108, -110, -111, -113, -114, -116,
  -117, -118, -119, -120, -121, -122, -123, -123, -124, -125, -125, -126, -126, -126, -126, -126,
  -126, -126, -126, -126, -126, -126, -125, -125, -124, -123, -123, -122, -121, -120, -119, -118,
  -117, -116, -114, -113, -112, -110, -108, -107, -105, -103, -102, -100, -98, -96, -94, -91,
  -89, -87, -85, -82, -80, -78, -75, -73, -70, -67, -65, -62, -59, -57, -54, -51,
  -48, -45, -42, -39, -36, -33, -30, -27, -24, -21, -18, -15, -12, -9, -6, -3,
)

/**
 * Moves a coordinate `distance` leptons in a direction. The distance is 16 bits wide, and from 32768 on it moves backward.
 *
 * It is also the C++ `Move_Point`, which works on an X and a Y of 16 bits: put them together with `XY_Coord`, and take them
 * out with `(coord << 16) >> 16` and `coord >> 16`.
 */
export function Coord_Move(start: COORDINATE, dir: DirType, distance: number): COORDINATE {
  distance = (distance << 16) >> 16
  const east = CosTable[dir & 0xFF]!
  const north = CosTable[(dir + 64) & 0xFF]!
  return XY_Coord(start + ((east * distance) >> 7), (start >> 16) - ((north * distance) >> 7))
}

/** C++ `Normal_Move_Point`: `Coord_Move` as it looks from the tilted view, with half the way up and down. */
export function Normal_Move_Point(point: COORDINATE, dir: DirType, distance: number): COORDINATE {
  distance = (distance << 16) >> 16
  const east = CosTable[dir & 0xFF]!
  const north = (CosTable[(dir + 64) & 0xFF]! / 2) | 0
  return XY_Coord(point + ((east * distance) >> 7), (point >> 16) - ((north * distance) >> 7))
}

/** A coordinate `distance` leptons away in a random direction, or the same one if that lies off the map. */
export function Coord_Scatter(coord: COORDINATE, distance: number, lock = false): COORDINATE {
  let newcoord = Coord_Move(coord, Random_Pick(0, 255), distance)
  if (newcoord & HIGH_COORD_MASK) newcoord = coord
  if (lock) newcoord = Coord_Snap(newcoord)
  return newcoord
}

/** 1/256ths of a base back into a number, at most 65535. */
export function Fixed_To_Cardinal(base: number, fixed: number): number {
  const ret = (Math.imul(base, fixed) + 0x80) | 0
  return ret & 0xFF000000 ? 0xFFFF : ret >> 8
}
