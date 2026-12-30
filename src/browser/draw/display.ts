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

// Translated to TypeScript and changed: the drawing half of DISPLAY.CPP, and what OPTIONS.CPP does with the palette.

import {
  BLACK, CELL_LEPTON_H, CELL_LEPTON_W, CELL_PIXEL_H, CELL_PIXEL_W, Cell_Coord, Cell_X, Cell_Y, ChronalVortex, Coord_Add, Coord_Cell, Coord_Whole,
  Coord_X, Coord_XLepton, Coord_Y, Coord_YLepton, DisplayClass, Fixed_Times, G, GRAYFADETIME, Int_Times_Fixed, LAYER_COUNT, LAYER_FIRST, Lepton_To_Cell, Lepton_To_Pixel,
  MAP_CELL_W, Map, MapClass, Options, OptionsClass, PCOLOR_GOLD, REFRESH_EOL, REFRESH_SIDEBAR, Retrieve, ScenarioClass, Session, Theaters, WHITE, WINDOW_TACTICAL,
  XY_Cell, XY_Coord, fixed,
} from '../../engine/all.ts'
import {
  CCPalette, CC_Draw_Shape, Clip_Rect, ColorRemaps, GamePalette, HSVClass, HidPage, Init_Theater_Tables, LogicPage, OriginalPalette, PaletteClass,
  SHAPE_GHOST, Set_Window, ShadowTrans, String_Pixel_Width,
} from './shared.ts'

/** The pointer keeps its colour. */
const CC_MOUSE_COLOR = 16

/** The marks under the cursor of a building to place: one for a cell where it can stand, one for a cell where it cannot. */
export let TransIconset: Uint8Array | null = null
/** The edges of the shroud. */
let ShadowShapes: Uint8Array | null = null

const Bound = (original: number, minval: number, maxval: number): number => (original < minval ? minval : original > maxval ? maxval : original)

const One_Time = DisplayClass.prototype.One_Time
DisplayClass.prototype.One_Time = function (this: DisplayClass): void {
  One_Time.call(this)
  TransIconset = Retrieve('TRANS.ICN')
  ShadowShapes = Retrieve('SHADOW.SHP')
}

const Set_View_Dimensions = DisplayClass.prototype.Set_View_Dimensions
DisplayClass.prototype.Set_View_Dimensions = function (this: DisplayClass, x: number, y: number, width?: number, height?: number): void {
  Set_View_Dimensions.call(this, x, y, width, height)
  Set_Window(WINDOW_TACTICAL, x, y, Lepton_To_Pixel(this.TacLeptonWidth), Lepton_To_Pixel(this.TacLeptonHeight))
}

const Init_Theater = DisplayClass.prototype.Init_Theater
DisplayClass.prototype.Init_Theater = function (this: DisplayClass, theater: number): void {
  Init_Theater.call(this, theater)

  /*
  **	Load the custom palette associated with this theater.
  **	The fading palettes will have to be generated as well.
  */
  GamePalette.Assign(Retrieve(`${Theaters[theater]!.Root}.PAL`)!)
  OriginalPalette.Assign(GamePalette)

  Init_Theater_Tables(GamePalette, theater, ColorRemaps[PCOLOR_GOLD]!.RemapTable)

  /*
  **	Adjust the palette according to the visual control option settings.
  */
  Options.Fixup_Palette()
}

OptionsClass.prototype.Adjust_Palette = function (
  this: OptionsClass, oldpal: unknown, newpal: unknown, brightness: fixed, color: fixed, tint: fixed, contrast: fixed,
): void {
  const from = oldpal as PaletteClass
  const to = newpal as PaletteClass
  const Percent = (value: number, setting: fixed) => Bound(Math.trunc((value * Int_Times_Fixed(256, setting)) / 0x80), 0, 0xFF)

  for (let index = 0; index < 256; index++) {
    if (index === CC_MOUSE_COLOR) {
      to.Set_Color(index, from.Get_Color(index))
      continue
    }

    /*
    **	Convert the working palette entry into an HSV format for
    **	manipulation.
    */
    const hsv = from.Get_Color(index).To_HSV()

    /*
    **	Adjust contrast by moving the value toward the center according to the
    **	percentage indicated.
    */
    let v = Percent(hsv.Value, brightness)
    v = Bound(Math.trunc(((v - 0x80) * Int_Times_Fixed(256, contrast)) / 0x80) + 0x80, 0, 0xFF)
    const s = Percent(hsv.Saturation, color)
    const h = Percent(hsv.Hue, tint)

    /*
    **	Replace the working palette entry according to the newly calculated
    **	hue, saturation, and value.
    */
    to.Set_Color(index, new HSVClass(h, s, v).To_RGB())
  }
}

OptionsClass.prototype.Fixup_Palette = function (this: OptionsClass): void {
  this.Adjust_Palette(OriginalPalette, GamePalette, this.Brightness, this.Saturation, this.Tint, this.Contrast)
  CCPalette.Assign(GamePalette)
}

for (const name of ['Set_Brightness', 'Set_Saturation', 'Set_Contrast', 'Set_Tint'] as const) {
  const Set = OptionsClass.prototype[name]
  OptionsClass.prototype[name] = function (this: OptionsClass, value: fixed): void {
    Set.call(this, value)
    this.Adjust_Palette(OriginalPalette, GamePalette, this.Brightness, this.Saturation, this.Tint, this.Contrast)
    GamePalette.Set()
  }
}

const Do_Fade_AI = ScenarioClass.prototype.Do_Fade_AI
/** The chronosphere takes the colour out of the screen and brings it back. The original measures the settings of the player in another way here than elsewhere. */
ScenarioClass.prototype.Do_Fade_AI = function (this: ScenarioClass): void {
  if (this.IsFadingColor || this.IsFadingBW) {
    const left = this.FadeTimer.Value()
    const newsat = Fixed_Times(Options.Get_Saturation(), fixed(this.IsFadingColor ? GRAYFADETIME - left : left, GRAYFADETIME))
    Options.Adjust_Palette(OriginalPalette, GamePalette, Options.Get_Brightness(), newsat, Options.Get_Tint(), Options.Get_Contrast())
    GamePalette.Set()
  }
  Do_Fade_AI.call(this)
}

/** Which cells a help text covers, as offsets from the cell at the upper left corner of the field. */
DisplayClass.prototype.Text_Overlap_List = function (this: DisplayClass, text: string, x: number, y: number): readonly number[] {
  const list: number[] = []
  let count = 60

  let len = String_Pixel_Width(text) + CELL_PIXEL_W
  const right = this.TacPixelX + Lepton_To_Pixel(this.TacLeptonWidth)

  /*
  **	If the help text would spill into the sidebar, then flag this fact, but
  **	shorten the apparent length so that the icon list calculation will
  **	function correctly.
  */
  if (x + len >= right) {
    len = right - x
    list.push(REFRESH_SIDEBAR)
    count--
  }

  /*
  **	Build the list of overlap cell offset values according to the text
  **	coordinate and the length.
  */
  if (x <= right) {
    let ul = this.Click_Cell_Calc(x, y - 1)
    const lr = this.Click_Cell_Calc(x + len - 1, Bound(y + 24, this.TacPixelY, this.TacPixelY + Lepton_To_Pixel(this.TacLeptonHeight) - 1))

    if (ul === -1) ul = this.Click_Cell_Calc(x, y)

    if (ul !== -1 && lr !== -1) {
      for (let yy = Cell_Y(ul); yy <= Cell_Y(lr); yy++) {
        for (let xx = Cell_X(ul); xx <= Cell_X(lr); xx++) {
          list.push(XY_Cell(xx, yy) - Coord_Cell(this.TacticalCoord))
          count--
          if (count < 2) break
        }
        if (count < 2) break
      }
    }
  }

  list.push(REFRESH_EOL)
  return list
}

DisplayClass.prototype.Draw_It = function (this: DisplayClass, forced = false): void {
  MapClass.prototype.Draw_It.call(this, forced)

  if (!this.IsToRedraw_Display && !forced) return
  this.IsToRedraw_Display = false

  /*
  **	In rubber band mode, mark all cells under the "rubber band" to be
  **	redrawn.
  */
  this.Refresh_Band()

  /*
  ** Mark all cells under the vortex to be redrawn
  */
  ChronalVortex.Set_Redraw()

  const width = Lepton_To_Pixel(this.TacLeptonWidth)
  const height = Lepton_To_Pixel(this.TacLeptonHeight)
  // The window is the drawing's own, and a loaded game brings only the numbers that it follows from.
  if (forced) Set_Window(WINDOW_TACTICAL, this.TacPixelX, this.TacPixelY, width, height)

  /*
  **	If the multiplayer message system is displaying one or more messages,
  **	flag all cells covered by the messages to redraw.  This will prevent
  **	messages from smearing the map if it scrolls.
  */
  const num = Session.Messages.Num_Messages()
  if (num > 0) {
    const rows = Math.min(num, 4) + 1
    for (let row = 0; row < rows; row++) {
      const first = Coord_Cell(this.TacticalCoord) + MAP_CELL_W * row
      for (let cell = first; cell < first + Lepton_To_Cell(this.TacLeptonWidth) + 1; cell++) {
        this.Array[cell]!.Redraw_Objects()
      }
    }
  }

  /*
  **	Check for a movement of the tactical map. If there has been some
  **	movement, then part (or all) of the icons must be redrawn.
  */
  let oldx = Lepton_To_Pixel(Coord_X(this.TacticalCoord)) - Lepton_To_Pixel(Coord_X(this.DesiredTacticalCoord)) // Old relative offset.
  let oldy = Lepton_To_Pixel(Coord_Y(this.TacticalCoord)) - Lepton_To_Pixel(Coord_Y(this.DesiredTacticalCoord))
  if (oldx !== 0 || oldy !== 0) {
    let oldw = width - Math.abs(oldx) // Replicable width.
    let oldh = height - Math.abs(oldy) // Replicable height.

    if (oldw < 1) forced = true
    if (oldh < 1) forced = true

    /*
    ** Work out which map edges need to be redrawn
    */
    const redraw_right = oldx < 0
    const redraw_left = oldx > 0
    const redraw_bottom = oldy < 0
    const redraw_top = oldy > 0

    /*
    **	Blit any replicable block to avoid having to drawstamp.
    */
    if (!forced) {
      this.Set_Cursor_Pos(-1)
      HidPage.Blit(
        HidPage,
        (oldx < 0 ? -oldx : 0) + this.TacPixelX, (oldy < 0 ? -oldy : 0) + this.TacPixelY,
        (oldx < 0 ? 0 : oldx) + this.TacPixelX, (oldy < 0 ? 0 : oldy) + this.TacPixelY,
        oldw, oldh,
      )
    }

    if (oldx < 0) oldx = 0
    if (oldy < 0) oldy = 0

    /*
    ** Record new map position for future reference.
    */
    G.ScenarioInit++
    this.Set_Tactical_Position(this.DesiredTacticalCoord)
    G.ScenarioInit--

    if (!forced) {
      /*
      **	Set the 'redraw stamp' bit for any cells that could not be copied.
      */
      const startx = -Lepton_To_Pixel(Coord_XLepton(this.TacticalCoord))
      const starty = -Lepton_To_Pixel(Coord_YLepton(this.TacticalCoord))
      const endx = width + CELL_PIXEL_W * 2
      const endy = height + CELL_PIXEL_H * 2
      const Redraw = (x: number, y: number) => {
        const c = this.Click_Cell_Calc(Bound(x, 0, width - 1) + this.TacPixelX, Bound(y, 0, height - 1) + this.TacPixelY)
        if (c > 0) this.Array[c]!.Redraw_Objects(true)
      }

      if (oldx < 0x25 && oldy < 0x25) {
        /*
        ** The width of the area we redraw depends on the scroll speed
        */
        const extra_x = oldx >= 16 ? 2 : 1
        const extra_y = oldy >= 16 ? 2 : 1

        /*
        ** Flag the cells across the top of the visible area if required
        */
        if (redraw_top) {
          for (let y = starty; y <= starty + CELL_PIXEL_H * extra_y; y += CELL_PIXEL_H) {
            for (let x = startx; x <= endx; x += CELL_PIXEL_W) Redraw(x, y)
          }
        }

        /*
        ** Flag the cells across the bottom of the visible area if required
        */
        if (redraw_bottom) {
          for (let y = height - CELL_PIXEL_H * (1 + extra_y); y <= height + CELL_PIXEL_H * 3; y += CELL_PIXEL_H) {
            for (let x = startx; x <= endx; x += CELL_PIXEL_W) Redraw(x, y)
          }
        }

        /*
        ** Flag the cells down the left of the visible area if required
        */
        if (redraw_left) {
          for (let x = startx; x <= startx + CELL_PIXEL_W * extra_x; x += CELL_PIXEL_W) {
            for (let y = starty; y <= endy; y += CELL_PIXEL_H) Redraw(x, y)
          }
        }

        /*
        ** Flag the cells down the right of the visible area if required
        */
        if (redraw_right) {
          for (let x = width - CELL_PIXEL_W * (extra_x + 1); x <= width + CELL_PIXEL_W * 3; x += CELL_PIXEL_W) {
            for (let y = starty; y <= endy; y += CELL_PIXEL_H) Redraw(x, y)
          }
        }
      } else {
        oldw -= 48
        oldh -= 48
        for (let y = starty; y <= endy; y += CELL_PIXEL_H) {
          for (let x = startx; x <= endx; x += CELL_PIXEL_W) {
            if (x <= oldx || x >= oldx + oldw || y <= oldy || y >= oldy + oldh) Redraw(x, y)
          }
        }
      }
    }
  } else {
    /*
    **	Set the tactical coordinate just in case the desired tactical has changed but
    **	not enough to result in any visible map change. This is likely to occur with very
    **	slow scroll rates.
    */
    G.ScenarioInit++
    if (this.DesiredTacticalCoord !== this.TacticalCoord) {
      this.Set_Tactical_Position(this.DesiredTacticalCoord)
    }
    G.ScenarioInit--
  }

  /*
  **	If the entire tactical map is forced to be redrawn, then set all the redraw flags
  **	and let the normal processing take care of the rest.
  */
  if (forced) {
    DisplayClass.CellRedraw.fill(1)
  }

  /*
  **	The first order of business is to redraw all the underlying icons that are
  **	flagged to be redrawn.
  */
  this.Redraw_Icons()

  /*
  ** Draw the vortex effect over the terrain
  */
  ChronalVortex.Render()

  /*
  **	Redraw the game objects layer by layer. The layer drawing occurs on the ground layer
  **	first and then followed by all the layers in increasing altitude.
  */
  for (let layer = LAYER_FIRST; layer < LAYER_COUNT; layer++) {
    for (const object of DisplayClass.Layer[layer]!.Objects) {
      object.Render(forced)
    }
  }

  /*
  **	Finally, redraw the shadow overlay as necessary.
  */
  this.Redraw_Shadow()

  /*
  **	Draw the rubber band over the top of it all.
  */
  if (this.IsRubberBand) {
    LogicPage.Draw_Rect(this.BandX + this.TacPixelX, this.BandY + this.TacPixelY, this.NewX + this.TacPixelX, this.NewY + this.TacPixelY, WHITE)
  }

  /*
  **	Clear the redraw flags so that normal redraw flag setting can resume.
  */
  DisplayClass.CellRedraw.fill(0)
}

/** Calls draw for each cell in view that is flagged to be redrawn, with the pixel of its corner, counted from that of the field. */
function Each_Flagged_Cell(map: DisplayClass, draw: (cell: number, xpixel: number, ypixel: number) => void): void {
  const xpixel = { Value: 0 }
  const ypixel = { Value: 0 }
  for (let y = -Coord_YLepton(map.TacticalCoord); y <= map.TacLeptonHeight; y += CELL_LEPTON_H) {
    for (let x = -Coord_XLepton(map.TacticalCoord); x <= map.TacLeptonWidth; x += CELL_LEPTON_W) {
      const cell = Coord_Cell(Coord_Add(map.TacticalCoord, XY_Coord(x, y)))
      if (map.In_View(cell) && map.Is_Cell_Flagged(cell) && map.Coord_To_Pixel(Coord_Whole(Cell_Coord(cell)), xpixel, ypixel)) {
        draw(cell, xpixel.Value, ypixel.Value)
      }
    }
  }
}

DisplayClass.prototype.Redraw_Icons = function (this: DisplayClass): void {
  this.IsShadowPresent = false
  Each_Flagged_Cell(this, (cell, xpixel, ypixel) => {
    const cellptr = this.Array[cell]!

    /*
    **	If there is a portion of the underlying icon that could be visible,
    **	then draw it.  Also draw the cell if the shroud is off.
    */
    if (cellptr.IsMapped || G.Debug_Unshroud) {
      cellptr.Draw_It(xpixel, ypixel)
    }

    /*
    **	If any cell is not fully mapped, then flag it so that the shadow drawing
    **	process will occur.  Only draw the shadow if Debug_Unshroud is false.
    */
    if (!cellptr.IsVisible && !G.Debug_Unshroud) {
      this.IsShadowPresent = true
    }
  })
}

DisplayClass.prototype.Redraw_Shadow = function (this: DisplayClass): void {
  if (!this.IsShadowPresent) return
  Each_Flagged_Cell(this, (cell, xpixel, ypixel) => {
    const cellptr = this.Array[cell]!
    if (cellptr.IsVisible) return
    const shadow = cellptr.IsMapped ? this.Cell_Shadow(cell) : -2
    if (shadow >= 0) {
      CC_Draw_Shape(ShadowShapes, shadow, xpixel, ypixel, WINDOW_TACTICAL, SHAPE_GHOST, null, ShadowTrans)
    } else if (shadow !== -1) {
      const rect = { x: xpixel, y: ypixel, w: CELL_PIXEL_W, h: CELL_PIXEL_H }
      if (Clip_Rect(rect, Lepton_To_Pixel(this.TacLeptonWidth), Lepton_To_Pixel(this.TacLeptonHeight)) >= 0) {
        const x = this.TacPixelX + rect.x
        const y = this.TacPixelY + rect.y
        LogicPage.Fill_Rect(x, y, x + rect.w - 1, y + rect.h - 1, BLACK)
      }
    }
  })
}

// The map is there before this file is loaded.
Set_Window(WINDOW_TACTICAL, Map.TacPixelX, Map.TacPixelY, Lepton_To_Pixel(Map.TacLeptonWidth), Lepton_To_Pixel(Map.TacLeptonHeight))
