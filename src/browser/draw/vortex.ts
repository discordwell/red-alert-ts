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

// Translated to TypeScript and changed: the drawing half of VORTEX.CPP. The tables of the shades are always computed. The original keeps them in
// files such as TEMP_VTX.PAL.

import {
  CELL_LEPTON_H, CELL_LEPTON_W, CELL_PIXEL_H, CELL_PIXEL_W, ChronalVortexClass, ChronalVortexClass_STATE_GROW as STATE_GROW, ChronalVortexClass_STATE_ROTATE as STATE_ROTATE,
  Coord_Fraction, Coord_X, Coord_XCell, Coord_Y, Coord_YCell, Lepton_To_Pixel, Map, Pixel_To_Lepton, RESFACTOR, Retrieve, WINDOW_MAIN, WINDOW_TACTICAL, XY_Cell,
} from '../../engine/all.ts'
import { Buffer_To_Page } from '../drawbuff.ts'
import { Draw_Ground } from './cell.ts'
import { GamePalette, GraphicBufferClass, GraphicViewPortClass, LogicPage, PaletteClass, Set_Logic_Page, WindowList } from './shared.ts'

/** Number of lookup tables required for vortex shading. */
const MAX_REMAP_SHADES = 16
/** Number of frames in one complete rotation of the vortex. */
const VORTEX_FRAMES = 16
/** Its width and height. */
const SIZE = 64

// The colours that move by themselves keep out of it.
const CYCLE_COLOR_START = 6 * 16
const CYCLE_COLOR_COUNT = 7
const CC_PULSE_COLOR = 255
const CC_EMBER_COLOR = CYCLE_COLOR_START + CYCLE_COLOR_COUNT
const Is_Fixed = (index: number) => index === 0 || (index >= CYCLE_COLOR_START && index <= CC_EMBER_COLOR) || index === CC_PULSE_COLOR

const VortexRemapTables = Array.from({ length: MAX_REMAP_SHADES }, () => new Uint8Array(256))

/** Where the vortex is made, together with the ground below it. */
const RenderBuffer = new GraphicBufferClass(CELL_PIXEL_W * 4, CELL_PIXEL_H * 4)

const Setup_Remap_Tables = ChronalVortexClass.prototype.Setup_Remap_Tables
ChronalVortexClass.prototype.Setup_Remap_Tables = function (this: ChronalVortexClass, theater: number): void {
  if (theater !== this.Theater) {
    VortexRemapTables.forEach((table, i) => Build_Fading_Table(GamePalette, table, 0, 240 - (i * 256) / MAX_REMAP_SHADES))
  }
  Setup_Remap_Tables.call(this, theater)
}

function Build_Fading_Table(palette: PaletteClass, dest: Uint8Array, color: number, frac: number): void {
  for (let index = 0; index < 256; index++) {
    dest[index] = index
    if (Is_Fixed(index)) continue

    /*
    **	Find the color that, ideally, the working color should be remapped
    **	to in the special remap range.
    */
    const trycolor = palette.Get_Color(index)
    trycolor.Adjust(frac, palette.Get_Color(color))

    let bvalue = Infinity
    for (let id = 0; id < 256; id++) {
      if (Is_Fixed(id)) continue
      const diff = palette.Get_Color(id).Difference(trycolor)
      if (diff < bvalue) {
        dest[index] = id
        bvalue = diff
      }
    }
  }
}

/** Draws the vortex: each of its pixels is another one of the buffer, given by its offset from x, y, in one of the shades. */
function Coordinate_Remap(buffer: GraphicBufferClass, x: number, y: number, remap_table: Uint8Array): void {
  const destbuf = new Uint8Array(SIZE * SIZE)
  for (let to = 0, from = 0; to < destbuf.length; from += 3) {
    destbuf[to++] = VortexRemapTables[remap_table[from + 2]!]![buffer.Buffer[(y + remap_table[from + 1]!) * buffer.Width + x + remap_table[from]!]!]!
  }
  Buffer_To_Page(x, y, SIZE, SIZE, destbuf, buffer)
}

ChronalVortexClass.prototype.Render = function (this: ChronalVortexClass): void {
  if (!this.Active || this.Hidden) return

  /*
  ** Calculate which coordinate lookup table we should be using for this frame.
  */
  const frame = this.AnimateFrame + VORTEX_FRAMES * (this.State === STATE_GROW ? 0 : this.State === STATE_ROTATE ? 1 : 2)
  const lut_ptr = Retrieve(`HOLE${String(frame).padStart(4, '0')}.LUT`)
  if (lut_ptr === null) return

  /*
  ** Build a representation of the area of the screen where the vortex will be
  ** in an off-screen buffer.
  ** This is necessary for clipping as we cant remap pixels from off screen if we build
  ** the image from the hidpage.
  */
  const xc = Coord_XCell(this.Position)
  const yc = Coord_YCell(this.Position)
  const oldpage = Set_Logic_Page(RenderBuffer)

  /*
  ** Temporarily modify the tactical window so it works with our offscreen buffer
  */
  const window = WindowList[WINDOW_TACTICAL]!
  WindowList[WINDOW_TACTICAL] = [0, 0, RenderBuffer.Width, RenderBuffer.Height]

  /*
  ** Loop through all the cells that the vortex overlaps and render the template, smudge
  ** and overlay for each cell.
  */
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      Draw_Ground(Map.Array[XY_Cell(xc + x, yc + y)]!, x * CELL_PIXEL_W, y * CELL_PIXEL_H, WINDOW_MAIN)
    }
  }

  Set_Logic_Page(oldpage)
  WindowList[WINDOW_TACTICAL] = window

  /*
  ** Render the vortex over the cells we just rendered to our buffer
  */
  const offset = Coord_Fraction(this.Position)
  Coordinate_Remap(RenderBuffer, Lepton_To_Pixel(Coord_X(offset)), Lepton_To_Pixel(Coord_Y(offset)), lut_ptr)

  /*
  ** Blit our freshly draw cells and vortex into their correct position on the hidpage
  */
  const Offset = (corner: number, tactical: number) => Lepton_To_Pixel(Pixel_To_Lepton(Lepton_To_Pixel(corner)) - Pixel_To_Lepton(Lepton_To_Pixel(tactical)))
  const xoff = Offset(xc * CELL_LEPTON_W, Coord_X(Map.TacticalCoord))
  const yoff = Offset(yc * CELL_LEPTON_H, Coord_Y(Map.TacticalCoord))
  const target = new GraphicViewPortClass(
    LogicPage.GraphicBuff, 0, 8 * RESFACTOR + LogicPage.YPos, Lepton_To_Pixel(Map.TacLeptonWidth), Lepton_To_Pixel(Map.TacLeptonHeight),
  )
  RenderBuffer.Blit(target, Math.max(-xoff, 0), Math.max(-yoff, 0), Math.max(xoff, 0), Math.max(yoff, 0))
}
