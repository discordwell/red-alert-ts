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

// Translated to TypeScript and changed: the tables that turn colors into others, from WIN32LIB/MISC/FADING.ASM and RA/jshell.cpp,
// and those of a theater, from DisplayClass::Init_Theater in RA/display.cpp.

import { THEATER_SNOW } from '../engine/defines.ts'
import { COLOR_COUNT, PaletteClass } from './remap-palette.ts'

const GREEN = 3
const LTGREEN = 4
const YELLOW = 5
const RED = 8
const BLACK = 12
const DKGREY = 13
const LTGREY = 14
const WHITE = 15

/**
 * Moves each color toward another one: frac 0 is not at all, 255 all the way. No color becomes itself, so that
 * the table can be used twice. Of two colors that are as near, the later one is taken.
 */
export function Build_Fading_Table(palette: PaletteClass, dest: Uint8Array, color: number, frac: number): void {
  const pal = palette.Data
  const fraction = Math.min(frac, 255) >> 1
  const Ideal = (index: number, gun: number) => (pal[index * 3 + gun] - (((pal[index * 3 + gun] - pal[color * 3 + gun]) * fraction) >> 7)) & 0xff

  dest[0] = 0
  for (let index = 1; index < COLOR_COUNT; index++) {
    const red = Ideal(index, 0)
    const green = Ideal(index, 1)
    const blue = Ideal(index, 2)
    let matchcolor = color
    let matchvalue = Infinity
    for (let other = 1; other < COLOR_COUNT && matchvalue > 0; other++) {
      if (other === index) continue
      const value = (pal[other * 3] - red) ** 2 + (pal[other * 3 + 1] - green) ** 2 + (pal[other * 3 + 2] - blue) ** 2
      if (value <= matchvalue) {
        matchvalue = value
        matchcolor = other
      }
    }
    dest[index] = matchcolor
  }
}

/** The same, but any color may be taken, also color 0 and the color itself. */
export function Make_Fading_Table(palette: PaletteClass, dest: Uint8Array, color: number, frac: number): void {
  for (let index = 0; index < COLOR_COUNT; index++) {
    const trycolor = palette.Get_Color(index)
    trycolor.Adjust(frac, palette.Get_Color(color))
    dest[index] = palette.Closest_Color(trycolor)
  }
}

/** Shadows and light on the map take only the colors 240 to 254. These are not changed again where two shadows meet. */
export function Conquer_Build_Fading_Table(palette: PaletteClass, dest: Uint8Array, color: number, frac: number): void {
  for (let index = 0; index < COLOR_COUNT; index++) {
    dest[index] = index
    if (index > COLOR_COUNT - 16 || index === 0) continue
    const trycolor = palette.Get_Color(index)
    trycolor.Adjust(frac, palette.Get_Color(color))
    let bvalue = Infinity
    for (let id = COLOR_COUNT - 16; id < COLOR_COUNT - 1; id++) {
      const diff = palette.Get_Color(id).Difference(trycolor)
      if (diff < bvalue) {
        dest[index] = id
        bvalue = diff
      }
    }
  }
}

/** A color that is to be translucent, the color it moves those behind it toward, and how far. */
export type TLucentType = readonly [SourceColor: number, DestColor: number, Fading: number]

/** First, for each color, 0xff or the number of its table. Then the tables. */
export const Translucent_Table_Size = (count: number) => COLOR_COUNT + COLOR_COUNT * count

export function Build_Translucent_Table(palette: PaletteClass, control: readonly TLucentType[], buffer: Uint8Array, build = Build_Fading_Table): void {
  buffer.fill(0xff, 0, COLOR_COUNT)
  control.forEach(([SourceColor, DestColor, Fading], index) => {
    buffer[SourceColor] = index
    build(palette, buffer.subarray(COLOR_COUNT * (index + 1)), DestColor, Fading)
  })
}

export function Conquer_Build_Translucent_Table(palette: PaletteClass, control: readonly TLucentType[], buffer: Uint8Array): void {
  Build_Translucent_Table(palette, control, buffer, Conquer_Build_Fading_Table)
}

const MouseCols: TLucentType[] = [[BLACK, BLACK, 110], [WHITE, WHITE, 110], [LTGREY, LTGREY, 110], [DKGREY, DKGREY, 110]]
const MagicCols: TLucentType[] = [
  [32, 32, 110], [33, 33, 110], [34, 34, 110], [35, 35, 110], [36, 36, 110], [37, 37, 110], [38, 38, 110], [39, 39, 110],
  [BLACK, BLACK, 200], [WHITE, BLACK, 40], [LTGREY, BLACK, 80], [DKGREY, BLACK, 140], [LTGREEN, BLACK, 130],
]
const WhiteCols: TLucentType[] = [[1, WHITE, 80]]
const ShadowCols: TLucentType[] = [[WHITE + 1, BLACK, 130], [WHITE, BLACK, 170], [LTGREY, BLACK, 250], [DKGREY, BLACK, 250]]
const UShadowCols: TLucentType[] = [[LTGREEN, BLACK, 130]]
const UShadowColsAir: TLucentType[] = [[LTGREEN, WHITE, 0]]
const UShadowColsSnow: TLucentType[] = [[LTGREEN, BLACK, 75]]

// The static tables of DisplayClass.
export const FadingBrighten = new Uint8Array(256)
export const FadingShade = new Uint8Array(256)
export const FadingWayDark = new Uint8Array(256)
export const FadingLight = new Uint8Array(256)
export const FadingGreen = new Uint8Array(256)
export const FadingYellow = new Uint8Array(256)
export const FadingRed = new Uint8Array(256)
export const TranslucentTable = new Uint8Array(Translucent_Table_Size(MagicCols.length))
export const WhiteTranslucentTable = new Uint8Array(Translucent_Table_Size(WhiteCols.length))
export const MouseTranslucentTable = new Uint8Array(Translucent_Table_Size(MouseCols.length))
export const ShadowTrans = new Uint8Array(Translucent_Table_Size(ShadowCols.length))
export const UnitShadow = new Uint8Array(Translucent_Table_Size(UShadowCols.length))
export const UnitShadowAir = new Uint8Array(Translucent_Table_Size(UShadowColsAir.length))
export const SpecialGhost = new Uint8Array(Translucent_Table_Size(1))

/** Builds the tables for the palette of a theater. gold is ColorRemaps[PCOLOR_GOLD].RemapTable. */
export function Init_Theater_Tables(GamePalette: PaletteClass, theater: number, gold: Uint8Array): void {
  Build_Fading_Table(GamePalette, FadingGreen, GREEN, 110)
  Build_Fading_Table(GamePalette, FadingYellow, YELLOW, 140)
  Build_Fading_Table(GamePalette, FadingRed, RED, 140)
  Build_Translucent_Table(GamePalette, MouseCols, MouseTranslucentTable)
  Build_Translucent_Table(GamePalette, MagicCols, TranslucentTable)
  Build_Translucent_Table(GamePalette, WhiteCols, WhiteTranslucentTable)
  Build_Translucent_Table(GamePalette, ShadowCols, ShadowTrans)
  Conquer_Build_Translucent_Table(GamePalette, UShadowColsAir, UnitShadowAir)
  UnitShadowAir.set(gold, 256)
  Conquer_Build_Translucent_Table(GamePalette, theater === THEATER_SNOW ? UShadowColsSnow : UShadowCols, UnitShadow)
  Conquer_Build_Fading_Table(GamePalette, FadingShade, BLACK, theater === THEATER_SNOW ? 75 : 130)
  Conquer_Build_Fading_Table(GamePalette, FadingLight, WHITE, 85)

  // The shadow of aircraft. Every color of the frame makes one.
  Conquer_Build_Fading_Table(GamePalette, SpecialGhost.subarray(256), BLACK, 100)
  SpecialGhost.fill(0, 0, 256)

  Make_Fading_Table(GamePalette, FadingBrighten, WHITE, 25)
  Make_Fading_Table(GamePalette, FadingWayDark, DKGREY, 192)
}
