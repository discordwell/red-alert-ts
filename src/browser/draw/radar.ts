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

// Translated to TypeScript and changed: RADAR.CPP, the picture of the radar.

import {
  BLACK, BOXSTYLE_RAISED, Cell_X, Cell_Y, Coord_Cell, Coord_XLepton, Coord_YLepton, DisplayClass, G, GAME_NORMAL, GREY, Get_Radar_Icon, HOUSE_BAD,
  HOUSE_COUNT, HOUSE_FIRST, HOUSE_MULTI1, HOUSE_UKRAINE, HOUSE_USSR, HouseClass, HouseTypeClass, HouseTypes, Houses, INFANTRY_SPY, InfantryTypes, LTGREEN,
  LTGREY, Lepton_To_Cell, MAP_CELL_TOTAL, Map, OVERLAY_NONE, OverlayTypeClass, OverlayTypes, PCOLOR_GREY, RESFACTOR, RTTI_AIRCRAFT, RTTI_INFANTRY,
  RTTI_TERRAIN, RTTI_UNIT, RTTI_VESSEL, RadarClass, Retrieve, Session, SidebarClass, TBLACK, TEMPLATE_CLEAR1, TEMPLATE_NONE, TPF_6PT_GRAD, TPF_CENTER,
  TPF_DROPSHADOW, TPF_NOSHADOW, TPF_RIGHT, TPF_TEXT, TPF_USE_GRAD_PAL, TXT_BUILDNGS, TXT_COMPUTER, TXT_INFANTRY, TXT_KILLS_COLON, TXT_NAME_COLON,
  TXT_SPY_INFO, TXT_UNITS, TemplateTypeClass, TerrainTypeClass, TerrainTypes, Text_String, WHITE, WINDOW_MAIN, XY_Cell, type InfantryClass,
  type TechnoClass, type TerrainClass,
} from '../../engine/all.ts'
import { Get_Stamp } from '../../formats/iconset.ts'
import {
  CC_Draw_Shape, ColorRemaps, Draw_Box, FadingBrighten, FadingYellow, Fancy_Text_Print, GraphicBufferClass, GraphicViewPortClass, GreyScheme, HidPage,
  LogicPage, SHAPE_NORMAL, Set_Logic_Page,
} from './shared.ts'

const MAX_RADAR_FRAMES = 41
const PIXELSTACK = 400
const DKGREY = GREY

// The art of the player's side.
let RadarAnim: Uint8Array | null = null
let RadarPulse: Uint8Array | null = null
let RadarFrame: Uint8Array | null = null
/** The house that it belongs to. */
let _house = -1

/** The buttons under the radar are drawn with it. */
function Draw_Buttons(): void {
  SidebarClass.Repair.Draw_Me(true)
  SidebarClass.Upgrade.Draw_Me(true)
  SidebarClass.Zoom.Draw_Me(true)
}

RadarClass.prototype.Draw_It = function (this: RadarClass, forced = false): void {
  DisplayClass.prototype.Draw_It.call(this, forced)

  /*
  **	Don't perform any rendering if none is requested.
  */
  if (!forced && !this.IsToRedraw_Radar && !RadarClass.FullRedraw) return

  const player = G.PlayerPtr!
  const { RadX, RadY, RadOffX, RadOffY } = this

  if (player.ActLike !== _house) {
    const soviet = player.ActLike === HOUSE_USSR || player.ActLike === HOUSE_UKRAINE || player.ActLike === HOUSE_BAD
    RadarAnim = Retrieve(soviet ? 'USSRRADR.SHP' : 'NATORADR.SHP')
    RadarPulse = Retrieve('PULSE.SHP')
    RadarFrame = Retrieve(soviet ? 'URADRFRM.SHP' : 'NRADRFRM.SHP')
    _house = player.ActLike
  }

  /*
  ** If in player name mode, just draw player names
  */
  if (this.IsPlayerNames) {
    this.Draw_Names()
    this.IsToRedraw_Radar = false
    return
  }

  /*
  ** If in spy-on-radar facility mode, draw the appropriate info.
  */
  if (this.IsHouseSpy) {
    this.IsToRedraw_Radar = false
    if (this.Draw_House_Info()) {
      return
    }
  }

  if (this.IsRadarActivating || this.IsRadarDeactivating || this.IsRadarJammed) {
    this.Radar_Anim()
    Draw_Buttons()
    this.IsToRedraw_Radar = false
    return
  }

  if (!Map.IsSidebarActive) return

  if (!this.IsRadarActive) {
    /*
    **	If the radar is not active, then only draw the cover plate if forced to do so.
    */
    CC_Draw_Shape(RadarAnim, this.DoesRadarExist ? MAX_RADAR_FRAMES : 0, RadX, RadY + RESFACTOR, WINDOW_MAIN, SHAPE_NORMAL)
    RadarClass.FullRedraw = false
    this.IsToRedraw_Radar = false

    /*
    **	Display the country name on the cover plate when in multi play only.
    */
    if (Session.Type !== GAME_NORMAL) {
      Fancy_Text_Print(
        HouseTypeClass.As_Reference(player.ActLike).Full_Name(), RadX + Math.trunc(this.RadWidth / 2), RadY + this.RadHeight - 10 * RESFACTOR,
        ColorRemaps[player.RemapColor]!, TBLACK, TPF_CENTER | TPF_TEXT | TPF_DROPSHADOW,
      )
    }

    Draw_Buttons()
    return
  }

  /*
  **	If only a few of the radar pixels need to be redrawn, then find and redraw
  **	only these.
  */
  if (!forced && this.IsToRedraw_Radar && !RadarClass.FullRedraw && !this.IsPulseActive) {
    this.IsToRedraw_Radar = false

    if (this.PixelPtr) {
      /*
      **	Render all pixels in the "to redraw" stack.
      */
      for (let index = 0; index < this.PixelPtr; index++) {
        const cell = this.PixelStack[index]!
        if (this.Cell_On_Radar(cell)) {
          this.Array[cell]!.IsPlot = false
          this.Plot_Radar_Pixel(cell)
          this.RadarCursorRedraw ||= this.Array[cell]!.IsRadarCursor
        }
      }

      /*
      **	Refill the stack if there is pending pixels yet to be plotted.
      **	This should only process in sections for speed reasons
      */
      const full = this.PixelPtr === PIXELSTACK
      this.PixelPtr = 0
      if (full) {
        for (let y = 0; y < this.MapCellHeight && this.PixelPtr < PIXELSTACK; y++) {
          for (let x = 0; x < this.MapCellWidth && this.PixelPtr < PIXELSTACK; x++) {
            const cell = XY_Cell(this.MapCellX + x, this.MapCellY + y)
            if (this.Cell_On_Radar(cell) && this.Array[cell]!.IsPlot) {
              this.PixelStack[this.PixelPtr++] = cell
              this.IsToRedraw_Radar = true
            }
          }
        }
      }
    }

    this.Radar_Cursor(Number(this.RadarCursorRedraw))
  } else {
    const oldpage = Set_Logic_Page(HidPage)

    CC_Draw_Shape(RadarFrame, 1, RadX, RadY + RESFACTOR, WINDOW_MAIN, SHAPE_NORMAL)
    const x = RadX + RadOffX
    const y = RadY + RadOffY
    const { BaseX, BaseY, RadarWidth, RadarHeight, RadIWidth, RadIHeight } = this
    if (BaseX || BaseY) {
      if (!this.IsZoomed && BaseX && BaseY && RadarWidth < RadIWidth - 1 && RadarHeight < RadIHeight - 1) {
        LogicPage.Draw_Rect(x + BaseX - 1, y + BaseY - 1, x + BaseX + RadarWidth, y + BaseY + RadarHeight, WHITE)
      }
    } else {
      LogicPage.Fill_Rect(x, y, x + RadIWidth - 1, y + RadIHeight - 1, BLACK)
    }

    /*
    ** Draw the entire radar map.
    */
    for (let index = 0; index < MAP_CELL_TOTAL; index++) {
      if (this.In_Radar(index) && this.Cell_On_Radar(index)) {
        this.Plot_Radar_Pixel(index)
      }
    }
    if (this.IsPulseActive) {
      CC_Draw_Shape(RadarPulse, this.RadarPulseFrame++, x, RadY + RESFACTOR, WINDOW_MAIN, SHAPE_NORMAL)
    }

    this.Radar_Cursor(1)
    RadarClass.FullRedraw = false
    this.IsToRedraw_Radar = false

    Draw_Buttons()

    Set_Logic_Page(oldpage)
  }
}

/** The trees and rocks on a cell, from back to front. */
RadarClass.prototype.Render_Terrain = function (this: RadarClass, cell: number, x: number, y: number, size: number): void {
  const list: TerrainClass[] = []
  for (const obj of [this.Array[cell]!.Cell_Occupier(), ...this.Array[cell]!.Overlapper]) {
    if (obj && obj.What_Am_I() === RTTI_TERRAIN) list.push(obj as TerrainClass)
  }

  if (!list.length) return

  /*
  **	If there is terrain in this cell then draw a dark pixel to
  ** represent it.
  */
  if (size === 1) {
    LogicPage.Put_Pixel(x, y, 21)
    return
  }

  /*
  ** Sort the list by its sort Y value so that we can render in the proper
  ** order.
  */
  for (let lp = 0; lp < list.length - 1; lp++) {
    for (let lp2 = lp + 1; lp2 < list.length; lp2++) {
      const terrain = list[lp]!
      if (terrain.Sort_Y() >>> 0 > list[lp2]!.Sort_Y() >>> 0) {
        list[lp] = list[lp2]!
        list[lp2] = terrain
      }
    }
  }

  for (const terrain of list) {
    const icon = terrain.Radar_Icon(cell) as Uint8Array | null
    if (!icon) continue
    new GraphicBufferClass(3, 3, icon).Scale(LogicPage, 0, 0, x, y, 3, 3, this.ZoomFactor, this.ZoomFactor, true, FadingBrighten)
  }
}

/** The soldiers, vehicles, ships and aircraft on a cell. */
RadarClass.prototype.Render_Infantry = function (this: RadarClass, cell: number, x: number, y: number, size: number): void {
  for (let obj = this.Array[cell]!.Cell_Occupier(); obj; obj = obj.Next) {
    if (!obj.Is_Techno() || !(obj as TechnoClass).Is_Visible_On_Radar()) continue

    let color = ColorRemaps[Houses.Raw_Ptr((obj as TechnoClass).House).RemapColor]!.Bar
    const subsize = Math.max(1, Math.trunc(size / 3))

    switch (obj.What_Am_I()) {
      case RTTI_INFANTRY: {
        const Offset = (leptons: number) => {
          const off = Math.trunc(leptons / Math.trunc(256 / (size + 1))) - Math.trunc(subsize / 2)
          return Math.min(Math.max(off, 0), size - subsize)
        }
        const xoff = Offset(Coord_XLepton(obj.Coord))
        const yoff = Offset(Coord_YLepton(obj.Coord))

        /*
        ** Draw the infantryman's pixel.  If he's a spy, draw in my house color
        */
        if (InfantryTypes.Raw_Ptr((obj as InfantryClass).Class).Type === INFANTRY_SPY) {
          color = ColorRemaps[G.PlayerPtr!.RemapColor]!.Bar
        }
        LogicPage.Fill_Rect(x + xoff, y + yoff, x + xoff + (subsize - 1), y + yoff + (subsize - 1), color)
        break
      }

      case RTTI_UNIT:
      case RTTI_VESSEL:
      case RTTI_AIRCRAFT:
        LogicPage.Fill_Rect(x, y, x + size - 1, y + size - 1, color)
        break
    }
  }
}

/** Of what lies on the ground, only ore and gems are drawn. */
RadarClass.prototype.Render_Overlay = function (this: RadarClass, cell: number, x: number, y: number, size: number): void {
  const { Overlay, OverlayData } = this.Array[cell]!
  if (Overlay === OVERLAY_NONE) return

  const otype = OverlayTypeClass.As_Reference(Overlay)
  if (!otype.IsRadarVisible) return

  const icon = otype.Radar_Icon(OverlayData)
  if (!icon || !otype.IsTiberium) return

  if (size === 1) {
    LogicPage.Put_Pixel(x, y, DKGREY)
  } else {
    new GraphicBufferClass(3, 3, icon).Scale(LogicPage, 0, 0, x, y, 3, 3, size, size, true, FadingYellow)
  }
}

RadarClass.prototype.Plot_Radar_Pixel = function (this: RadarClass, cell: number): void {
  if (cell === -1) cell = 1

  /*
  **	Perform any clipping on the cell coordinate.
  */
  if (!this.IsRadarActive || cell >>> 0 > MAP_CELL_TOTAL) {
    return
  }

  if (!this.In_Radar(cell) || !this.Cell_On_Radar(cell)) {
    return
  }

  /*
  ** If we are zoomed in then calculate the pixel based off of the portion
  ** of the map the radar is viewing.
  */
  let x = Cell_X(cell) - this.RadarX
  let y = Cell_Y(cell) - this.RadarY
  if (x >>> 0 >= this.RadarCellWidth || y >>> 0 >= this.RadarCellHeight) {
    return
  }

  const { ZoomFactor } = this
  const cellptr = this.Array[cell]!
  x = this.RadX + this.RadOffX + this.BaseX + x * ZoomFactor
  y = this.RadY + this.RadOffY + this.BaseY + y * ZoomFactor

  /*
  **	Determine what (if any) vehicle or unit should be rendered in this blip.
  */
  let color: number
  let usjamming = false
  const housebit = 1 << HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House
  const jammed = cellptr.Jammed & (0xFFFF - housebit)
  if (!jammed && (cellptr.IsMapped || G.Debug_Unshroud)) {
    color = cellptr.Cell_Color(true)
    if (cellptr.Jammed & housebit && color === TBLACK) {
      color = BLACK
      usjamming = true
    }
  } else {
    color = BLACK
  }

  /*
  **	If no color override occurs for this cell, then render the underlying
  **	terrain.
  */
  if (color === TBLACK) {
    if (ZoomFactor > 1) {
      let ptr: Uint8Array | null = null
      let icon = 0

      /*
      **	Fetch the template pointer and template icon number for the
      **	specified cell.
      */
      if (cellptr.TType !== TEMPLATE_NONE && cellptr.TType !== 255) {
        ptr = TemplateTypeClass.As_Reference(cellptr.TType).Get_Image_Data() as Uint8Array | null
        icon = cellptr.TIcon
      }

      /*
      **	If the template pointer is still NULL, then this means either a clear
      **	template or an illegal one. Setup for a clear template.
      */
      if (ptr === null) {
        ptr = TemplateTypeClass.As_Reference(TEMPLATE_CLEAR1).Get_Image_Data() as Uint8Array
        icon = cellptr.Clear_Icon()
      }

      // Without a stamp the original draws what lies behind the last one in the file.
      const stamp = Get_Stamp(ptr, icon & 0x00FF)
      if (stamp) {
        new GraphicBufferClass(24, 24, stamp.Pixels).Scale(LogicPage, 0, 0, x, y, 24, 24, ZoomFactor, ZoomFactor, true)
      }
    } else {
      LogicPage.Put_Pixel(x, y, cellptr.Cell_Color(false))
    }
  } else {
    LogicPage.Fill_Rect(x, y, x + ZoomFactor - 1, y + ZoomFactor - 1, color)
  }
  if (color !== BLACK) {
    this.Render_Overlay(cell, x, y, ZoomFactor)
    this.Render_Terrain(cell, x, y, ZoomFactor)
    this.Render_Infantry(cell, x, y, ZoomFactor)
  } else if (usjamming) {
    this.Render_Infantry(cell, x, y, ZoomFactor)
  }
}

/** Marks a cell as one under the frame that shows the view, or plots it anew when the frame has left it. */
RadarClass.prototype.Cursor_Cell = function (this: RadarClass, cell: number, value: number): void {
  if (!this.Cell_On_Radar(cell)) return

  const cellptr = this.Array[cell]!
  if (cellptr.IsRadarCursor !== Boolean(value)) {
    cellptr.IsRadarCursor = Boolean(value)
    if (!value) {
      this.Plot_Radar_Pixel(cell)
    }
  }
}

/** Marks the cells under the corners of the frame. The places are pixels, counted from the upper left cell of the radar. */
RadarClass.prototype.Mark_Radar = function (this: RadarClass, x1: number, y1: number, x2: number, y2: number, value: number, barlen: number): void {
  const { ZoomFactor } = this
  x1 = this.RadarX + Math.trunc(x1 / ZoomFactor)
  y1 = this.RadarY + Math.trunc(y1 / ZoomFactor)
  x2 = this.RadarX + Math.trunc(x2 / ZoomFactor)
  y2 = this.RadarY + Math.trunc(y2 / ZoomFactor)
  barlen = Math.trunc(barlen / ZoomFactor) + 1

  for (let lp = 0; lp <= barlen; lp++) {
    for (const x of [x1 + lp, x2 - lp]) {
      this.Cursor_Cell(XY_Cell(x, y1), value)
      this.Cursor_Cell(XY_Cell(x, y2), value)
    }
    for (const y of [y1 + lp, y2 - lp]) {
      this.Cursor_Cell(XY_Cell(x1, y), value)
      this.Cursor_Cell(XY_Cell(x2, y), value)
    }
  }
}

let _last_pos = -1
let _last_frame = -1

/** The corners of the frame that shows on the radar what the player sees. */
RadarClass.prototype.Radar_Cursor = function (this: RadarClass, forced = 0): void {
  const barlen = 6
  const tac_cell = Coord_Cell(this.TacticalCoord)

  /*
  ** If the current tactical cell is invalid or we haven't moved and we are not forced to redraw then
  ** just skip the redraw process.
  */
  if (tac_cell !== -1 && _last_pos === tac_cell && _last_frame === this.SpecialRadarFrame && !forced) return

  /** The corners for a view that begins at a cell. While the frame closes in on it, it is `frame` pixels larger on each side. */
  const Corners = (cell: number, frame: number): [x1: number, y1: number, x2: number, y2: number] => {
    const x1 = { Value: 0 }, y1 = { Value: 0 }, x2 = { Value: 0 }, y2 = { Value: 0 }
    this.Cell_XY_To_Radar_Pixel(Cell_X(cell), Cell_Y(cell), x1, y1)
    this.Cell_XY_To_Radar_Pixel(Cell_X(cell) + Lepton_To_Cell(this.TacLeptonWidth), Cell_Y(cell) + Lepton_To_Cell(this.TacLeptonHeight), x2, y2)
    return [x1.Value - frame, y1.Value - frame, x2.Value - 1 + frame, y2.Value - 1 + frame]
  }

  if (_last_pos !== -1) {
    this.Mark_Radar(...Corners(_last_pos, _last_frame), 0, barlen)
  }

  const [x1, y1, x2, y2] = Corners(tac_cell, this.SpecialRadarFrame)
  this.Mark_Radar(x1, y1, x2, y2, 1, barlen)

  const draw_window = new GraphicViewPortClass(
    HidPage.Get_Graphic_Buffer(), this.RadX + this.RadOffX + this.BaseX + HidPage.Get_XPos(), this.RadY + this.RadOffY + this.BaseY + HidPage.Get_YPos(),
    this.RadarWidth, this.RadarHeight,
  )

  draw_window.Draw_Line(x1, y1, x1 + barlen, y1, LTGREEN)
  draw_window.Draw_Line(x1, y1, x1, y1 + barlen, LTGREEN)

  // Draw upper right hand corner
  draw_window.Draw_Line(x2 - barlen, y1, x2, y1, LTGREEN)
  draw_window.Draw_Line(x2, y1, x2, y1 + barlen, LTGREEN)

  // Draw lower left hand corner
  draw_window.Draw_Line(x1, y2 - barlen, x1, y2, LTGREEN)
  draw_window.Draw_Line(x1, y2, x1 + barlen, y2, LTGREEN)

  // Draw lower right hand corner
  draw_window.Draw_Line(x2, y2 - barlen, x2, y2, LTGREEN)
  draw_window.Draw_Line(x2 - barlen, y2, x2, y2, LTGREEN)

  _last_pos = tac_cell
  _last_frame = this.SpecialRadarFrame
  this.RadarCursorRedraw = false
}

/** The radar while it opens, closes or is jammed. */
RadarClass.prototype.Radar_Anim = function (this: RadarClass): void {
  /*
  ** Do nothing if we're in player-name mode
  */
  if (this.IsPlayerNames) return

  if (!Map.IsSidebarActive) return

  const { RadX, RadY, RadOffX, RadOffY, RadIWidth, RadIHeight } = this
  const oldpage = Set_Logic_Page(HidPage)
  const draw_window = new GraphicViewPortClass(
    HidPage.Get_Graphic_Buffer(), RadX + RadOffX + HidPage.Get_XPos(), RadY + RadOffY + HidPage.Get_YPos(), RadIWidth, RadIHeight,
  )
  Draw_Box(RadX + RadOffX - 1, RadY + RadOffY - 1, RadIWidth + 2, RadIHeight + 2, BOXSTYLE_RAISED, true)
  draw_window.Clear()
  CC_Draw_Shape(RadarAnim, this.RadarAnimFrame, RadX, RadY + RESFACTOR, WINDOW_MAIN, SHAPE_NORMAL)
  this.Flag_To_Redraw(false)
  Set_Logic_Page(oldpage)
}

const Set_Radar_Position = RadarClass.prototype.Set_Radar_Position

/** Moves the part of the picture that stays visible. The engine marks the rest to be plotted. */
RadarClass.prototype.Set_Radar_Position = function (this: RadarClass, cell: number): void {
  const oldcell = this.RadarCell
  Set_Radar_Position.call(this, cell)
  if (this.RadarCell === oldcell || !Map.IsSidebarActive || !Map.IsRadarActive) return

  const radx = Cell_X(oldcell) - Cell_X(this.RadarCell)
  const rady = Cell_Y(oldcell) - Cell_Y(this.RadarCell)
  const radw = this.RadarCellWidth - Math.abs(radx)
  const radh = this.RadarCellHeight - Math.abs(rady)
  if (radw < 1 || radh < 1 || (radw === this.RadarWidth && radh === this.RadarHeight)) return

  const { ZoomFactor } = this
  const x = this.RadX + this.RadOffX + this.BaseX
  const y = this.RadY + this.RadOffY + this.BaseY
  HidPage.Blit(
    HidPage, Math.max(-radx, 0) * ZoomFactor + x, Math.max(-rady, 0) * ZoomFactor + y, Math.max(radx, 0) * ZoomFactor + x, Math.max(rady, 0) * ZoomFactor + y,
    radw * ZoomFactor, radh * ZoomFactor,
  )
}

const GREY_TEXT = TPF_6PT_GRAD | TPF_NOSHADOW
const HOUSE_TEXT = TPF_6PT_GRAD | TPF_USE_GRAD_PAL | TPF_NOSHADOW

/** What a spy in the radar dome of another house reports. False when there is none. */
RadarClass.prototype.Draw_House_Info = function (this: RadarClass): boolean {
  /*
  ** Do nothing if the sidebar isn't there
  */
  if (!Map.IsSidebarActive) {
    return false
  }
  CC_Draw_Shape(RadarFrame, 1, this.RadX, this.RadY + RESFACTOR, WINDOW_MAIN, SHAPE_NORMAL)
  const x = this.RadX + this.RadOffX + 6 * RESFACTOR
  let y = this.RadY + this.RadOffY + 2 * RESFACTOR

  Draw_Buttons()

  const grey = ColorRemaps[PCOLOR_GREY]!
  Fancy_Text_Print(TXT_SPY_INFO, x, y, grey, TBLACK, GREY_TEXT)
  y += 7 * RESFACTOR

  const ptr = HouseClass.As_Pointer(this.SpyingOn)
  if (!ptr || !(ptr.RadarSpied & (1 << HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House))) {
    return false
  }

  const color = ColorRemaps[ptr.RemapColor]!

  /*
  ** Print house's name below 'spy report'
  */
  if (ptr.IniName) {
    Fancy_Text_Print(Short_Name(ptr.IniName), x, y, color, BLACK, HOUSE_TEXT)
  }

  for (const [text, count] of [[TXT_BUILDNGS, ptr.CurBuildings], [TXT_UNITS, ptr.CurUnits], [TXT_INFANTRY, ptr.CurInfantry]] as const) {
    y += 6 * RESFACTOR + 1
    Fancy_Text_Print(text, x, y, grey, TBLACK, GREY_TEXT)
    y += 6 * RESFACTOR + 1
    Fancy_Text_Print(String(count), x, y, color, BLACK, HOUSE_TEXT)
  }
  return true
}

const Short_Name = (name: string): string => (name.length > 9 ? `${name.slice(0, 9)}.` : name)

/** The players of a skirmish, and how much each has destroyed. */
RadarClass.prototype.Draw_Names = function (this: RadarClass): void {
  /*
  ** Do nothing if the sidebar isn't there
  */
  if (!Map.IsSidebarActive) {
    return
  }

  CC_Draw_Shape(RadarFrame, 1, this.RadX, this.RadY + RESFACTOR, WINDOW_MAIN, SHAPE_NORMAL)

  const left = this.RadX + this.RadOffX
  const right = left + this.RadIWidth - 2
  let y = this.RadY + this.RadOffY + 2 * RESFACTOR

  const grey = ColorRemaps[PCOLOR_GREY]!
  Fancy_Text_Print(TXT_NAME_COLON, left, y, grey, TBLACK, GREY_TEXT)
  Fancy_Text_Print(TXT_KILLS_COLON, right, y, grey, TBLACK, TPF_RIGHT | GREY_TEXT)
  y += 6 * RESFACTOR + 1

  LogicPage.Draw_Line(left, y, left + this.RadIWidth - 1, y, LTGREY)
  y += 2 * RESFACTOR

  for (let house = HOUSE_MULTI1; house < HOUSE_MULTI1 + Session.MaxPlayers; house++) {
    const ptr = HouseClass.As_Pointer(house)
    if (!ptr) continue

    const color = ptr.IsDefeated ? GreyScheme : ColorRemaps[ptr.RemapColor]!
    const style = ptr.IsDefeated ? GREY_TEXT : HOUSE_TEXT

    /*
    **	Print the player name, and the # of kills
    */
    Fancy_Text_Print(Short_Name((ptr.IsHuman ? ptr.IniName : Text_String(TXT_COMPUTER)) || '________'), left, y, color, TBLACK, style)

    let kills = 0
    for (let h = HOUSE_FIRST; h < HOUSE_COUNT; h++) {
      kills += ptr.UnitsKilled[h]! + ptr.BuildingsKilled[h]!
    }
    Fancy_Text_Print('%2d', right, y, color, TBLACK, style | TPF_RIGHT, kills)

    y += 6 * RESFACTOR + 1
  }

  Draw_Buttons()
}

// The small pictures that a zoomed radar shows of trees and ore are made with those of the field, for each theater.

const Init_Overlays = OverlayTypeClass.Init
OverlayTypeClass.Init = function (theater: number): void {
  Init_Overlays(theater)
  if (theater === G.LastTheater) return
  for (let index = 0; index < OverlayTypes.Count(); index++) {
    const overlay = OverlayTypes.Ptr(index)
    overlay.RadarIcon = Get_Radar_Icon(overlay.Get_Image_Data(), 0, -1, 3)
  }
}

const Init_Terrains = TerrainTypeClass.Init
TerrainTypeClass.Init = function (theater?: number): void {
  Init_Terrains(theater)
  if (theater === G.LastTheater) return
  for (let index = 0; index < TerrainTypes.Count(); index++) {
    const terrain = TerrainTypes.Ptr(index)
    terrain.RadarIcon = Get_Radar_Icon(terrain.Get_Image_Data(), 0, 1, 3)
  }
}
