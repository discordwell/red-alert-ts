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

// Translated to TypeScript and changed: RADAR.CPP and its header. The picture of the radar is drawn on the browser's side, which reads and
// clears what is marked for redrawing here.

import {
  ACTION_ATTACK, ACTION_CAPTURE, ACTION_ENTER, ACTION_MOVE, ACTION_NOMOVE, ACTION_NONE, ACTION_SABOTAGE,
  GAME_NORMAL, HOUSE_COUNT, HOUSE_GOOD, HOUSE_MULTI1, HOUSE_SPAIN, MAP_CELL_TOTAL, MOUSE_NORMAL, MOUSE_RADAR_CURSOR, REFRESH_SIDEBAR, TXT_NONE, VOC_RADAR_OFF, VOC_RADAR_ON,
  GadgetClass_LEFTHELD, GadgetClass_LEFTPRESS, GadgetClass_LEFTRELEASE, GadgetClass_LEFTUP, GadgetClass_RIGHTPRESS, GadgetClass_RIGHTRELEASE,
  Cell_Coord, Cell_X, Cell_Y, Coord_Cell, CurrentObject, DisplayClass, G, GadgetClass, Get_Mouse_X, Get_Mouse_Y, HouseClass, HouseTypes, Keyboard, Lepton_To_Cell, Map,
  Session, SidebarClass, Sound_Effect, Untranslated, XY_Cell, type ObjectClass, type Ref,
} from './all.ts'

const RADAR_ACTIVATED_FRAME = 22
const MAX_RADAR_FRAMES = 41
const PIXELSTACK = 400

/** The factor from the coordinates of 320 by 200 to those of 640 by 400. */
const RESFACTOR = 2

/** The bit of a house in CellClass::Jammed and HouseClass::RadarSpied. */
const House_Bit = (house: HouseClass): number => 1 << HouseTypes.Raw_Ptr(house.Class).House

/**
 * Moves a rectangle into one that begins at 0, 0. This is CLIPRECT.ASM of the first release, not the C++ that stands in for it: a rectangle that
 * is larger than the space can end up below 0.
 */
function Confine_Rect(x: Ref<number>, y: Ref<number>, dw: number, dh: number, width: number, height: number): void {
  if (x.Value <= 0) x.Value = 0
  else if (x.Value + dw > width) x.Value = width - dw
  if (y.Value <= 0) y.Value = 0
  else if (y.Value + dh > height) y.Value = height - dh
}

/** Takes the mouse over the radar: the view, the zoom, and orders to what is selected. */
export class RTacticalClass extends GadgetClass {
  constructor() {
    super(0, 0, 0, 0, GadgetClass_LEFTPRESS | GadgetClass_LEFTRELEASE | GadgetClass_LEFTHELD | GadgetClass_LEFTUP | GadgetClass_RIGHTPRESS, true)
  }

  override Action(flags: number, key: Ref<number>): number {
    let object: ObjectClass | null = null
    let action = ACTION_NONE

    if (Map.IsSidebarActive) {
      Map.Help_Text(TXT_NONE)
    }

    if (!Map.IsRadarActive) {
      if (Map.IsSidebarActive) {
        Map.Override_Mouse_Shape(MOUSE_NORMAL)
      }
      return 0
    }

    if (Map.Is_Player_Names()) {
      super.Action(0, key)
      return 1
    }

    // A click has its own place, since the mouse may have moved on.
    let x: number, y: number
    if (flags & (GadgetClass_LEFTPRESS | GadgetClass_LEFTRELEASE | GadgetClass_RIGHTPRESS | GadgetClass_RIGHTRELEASE)) {
      x = Keyboard.MouseQX
      y = Keyboard.MouseQY
    } else {
      x = Get_Mouse_X()
      y = Get_Mouse_Y()
    }

    // The frame around the map.
    if (x < Map.RadX + Map.RadOffX || x >= Map.RadX + Map.RadIWidth || y < Map.RadY + Map.RadOffY || y >= Map.RadY + Map.RadIHeight) {
      Map.Override_Mouse_Shape(MOUSE_NORMAL)
      return 0
    }

    const result = Map.Click_In_Radar({ Value: x }, { Value: y }, false)

    if (result === 1) {
      let cell = Map.Click_Cell_Calc(x, y)
      if (cell !== -1 && Map.In_Radar(cell)) {
        const shadow = !Map.Array[cell]!.IsMapped && !G.Debug_Unshroud
        const cellx = 12
        const celly = 12

        if (!shadow) {
          object = Map.Cell_Object(cell, cellx, celly)
        }

        if (CurrentObject.length) {
          if (object) {
            action = CurrentObject[0]!.What_Action_Object(object)
          } else {
            action = CurrentObject[0]!.What_Action_Cell(cell)
          }

          switch (action) {
            case ACTION_MOVE:
            case ACTION_NOMOVE:
            case ACTION_ATTACK:
            case ACTION_ENTER:
            case ACTION_CAPTURE:
            case ACTION_SABOTAGE:
              break

            default:
              action = ACTION_NONE
              object = null
              break
          }

          if (action === ACTION_NONE) {
            if (object && object.IsSelected) {
              object = null
            } else {
              action = ACTION_NOMOVE
            }
          }

          if (flags & GadgetClass_RIGHTPRESS) {
            Map.Mouse_Right_Press()
          }

          if (flags & GadgetClass_LEFTUP) {
            Map.Mouse_Left_Up(-1, shadow, object, action, true)
          }

          // The order is given when the button goes down, although the function is named after its release.
          if (flags & GadgetClass_LEFTPRESS) {
            Map.Mouse_Left_Release(cell, cellx, celly, object, action, true)
          }
        } else {
          Map.Set_Default_Mouse(MOUSE_RADAR_CURSOR, !Map.IsZoomed)

          if (flags & GadgetClass_LEFTPRESS) {
            cell = Map.Click_Cell_Calc(x, y)
            if (cell !== -1) {
              let cellx = Cell_X(cell)
              let celly = Cell_Y(cell)
              cellx -= Lepton_To_Cell(Map.TacLeptonWidth) >> 1
              cellx = Math.max(cellx, Map.MapCellX)
              celly -= Lepton_To_Cell(Map.TacLeptonHeight) >> 1
              celly = Math.max(celly, Map.MapCellY)
              cell = XY_Cell(cellx, celly)
              Map.Set_Tactical_Position(Cell_Coord(cell))
              cell = Coord_Cell(Map.DesiredTacticalCoord)
              Map.IsToRedraw_Display = true
              Map.Flag_To_Redraw(true)
              Map.SpecialRadarFrame = 4
            }
          }

          if (flags & GadgetClass_RIGHTPRESS) {
            Map.Zoom_Mode(cell)
          }
        }
      }
    }
    if (result === -1) {
      Map.Override_Mouse_Shape(MOUSE_NORMAL, true)
    }
    super.Action(0, key)
    return 1
  }
}

export class RadarClass extends DisplayClass {
  RadX: number = 0
  RadOffX: number = 0
  RadY: number = 0
  RadOffY: number = 0
  RadWidth: number = 0
  RadHeight: number = 0
  RadIWidth: number = 0
  RadIHeight: number = 0
  RadPWidth: number = 0
  RadPHeight: number = 0
  IsToRedraw_Radar: boolean = false
  RadarCursorRedraw: boolean = false
  DoesRadarExist: boolean = false
  IsRadarActive: boolean = false
  IsRadarActivating: boolean = false
  IsRadarDeactivating: boolean = false
  IsRadarJammed: boolean = false
  /** The sonar pulse. Drawing it counts RadarPulseFrame up, and AI ends it at 8. */
  IsPulseActive: boolean = false
  RadarPulseFrame: number = 0
  SpecialRadarFrame: number = 0
  RadarAnimFrame: number = 0
  /** From here to RadarHeight the numbers are unsigned. */
  RadarX: number = 0
  RadarY: number = 0
  RadarCellWidth: number = 0
  RadarCellHeight: number = 0
  RadarCell: number = 0
  BaseX: number = 0
  BaseY: number = 0
  RadarWidth: number = 0
  RadarHeight: number = 0
  IsZoomed: boolean = true
  IsPlayerNames: boolean = false
  IsHouseSpy: boolean = false
  ZoomFactor: number = 0
  SpyingOn: number = HOUSE_SPAIN
  PixelPtr: number = 0
  PixelStack: Int16Array = new Int16Array(PIXELSTACK)

  static RadarButton: RTacticalClass = new RTacticalClass()
  /** The whole radar must be drawn. In C++ a variable of the file. */
  static FullRedraw: boolean = false

  override One_Time(): void {
    this.RadWidth = 80 * RESFACTOR
    this.RadHeight = 70 * RESFACTOR
    this.RadX = G.ScreenWidth - this.RadWidth
    this.RadY = 7 * RESFACTOR
    this.RadPWidth = 64 * RESFACTOR
    this.RadPHeight = 64 * RESFACTOR
    this.RadOffX = 6
    this.RadOffY = 7
    this.RadIWidth = 128 + 18
    this.RadIHeight = 128 + 2

    super.One_Time()
    RadarClass.RadarButton.X = this.RadX
    RadarClass.RadarButton.Y = this.RadY
    RadarClass.RadarButton.Width = this.RadWidth
    RadarClass.RadarButton.Height = this.RadHeight
  }

  override Init_Clear(): void {
    super.Init_Clear()
    this.IsRadarActive = false
    this.IsToRedraw_Radar = true
    this.RadarCursorRedraw = true
    this.IsRadarActivating = false
    this.IsRadarDeactivating = false
    this.DoesRadarExist = false
    this.PixelPtr = 0
    this.IsPlayerNames = false

    if (this.MapCellWidth || this.MapCellHeight) {
      this.IsZoomed = false
      this.Zoom_Mode(Coord_Cell(Map.TacticalCoord))
    }
  }

  /** 0 turns the radar off, 1 on, both with their animation. 2 and 3 do so at once, 4 takes it away, -1 changes to the other state. Returns whether it was on. */
  Radar_Activate(control: number): boolean {
    const old = this.IsRadarActive

    switch (control) {
      case -1:
        if (!this.IsRadarActive) {
          this.Radar_Activate(1)
        } else {
          this.Radar_Activate(0)
        }
        break

      case 0:
        if (Map.IsSidebarActive) {
          if (this.IsRadarActive && !this.IsRadarDeactivating) {
            Sound_Effect(VOC_RADAR_OFF)
            this.IsRadarDeactivating = true
            this.IsRadarActive = false
            if (this.IsRadarActivating) {
              this.IsRadarActivating = false
            } else {
              this.RadarAnimFrame = RADAR_ACTIVATED_FRAME
            }
          }
        } else {
          this.Radar_Activate(2)
        }
        return old

      case 1:
        if (Map.IsSidebarActive) {
          if (!this.IsRadarActivating && !this.IsRadarActive) {
            Sound_Effect(VOC_RADAR_ON)
            this.IsRadarActivating = true
            if (this.IsRadarDeactivating) {
              this.IsRadarDeactivating = false
            } else {
              if (this.DoesRadarExist) {
                this.RadarAnimFrame = MAX_RADAR_FRAMES
              } else {
                this.RadarAnimFrame = 0
              }
            }
          }
        } else {
          this.Radar_Activate(3)
        }
        return old

      case 2:
        if (Session.Type === GAME_NORMAL) {
          SidebarClass.Zoom.Disable()
        } else {
          SidebarClass.Zoom.Enable()
        }
        this.IsRadarActive = false
        this.IsRadarActivating = false
        this.IsRadarDeactivating = false
        break

      case 3:
        if (Session.Type === GAME_NORMAL && this.Is_Zoomable()) {
          SidebarClass.Zoom.Enable()
        }
        this.IsRadarActive = true
        this.IsRadarActivating = false
        this.IsRadarDeactivating = false
        break

      case 4:
        this.IsRadarActive = false
        this.IsRadarActivating = false
        this.IsRadarDeactivating = false
        this.DoesRadarExist = false
        this.Flag_To_Redraw(false)
        this.IsToRedraw_Radar = true
        break

      default:
        break
    }

    if (this.IsRadarActive !== old) {
      this.IsToRedraw_Radar = true
      this.Flag_To_Redraw(false)
    }
    RadarClass.FullRedraw = this.IsRadarActive
    return old
  }

  override Draw_It(_complete = false): void {
    throw new Untranslated('RadarClass::Draw_It')
  }

  Render_Terrain(_cell: number, _x: number, _y: number, _size: number): void {
    throw new Untranslated('RadarClass::Render_Terrain')
  }

  Render_Infantry(_cell: number, _x: number, _y: number, _size: number): void {
    throw new Untranslated('RadarClass::Render_Infantry')
  }

  Render_Overlay(_cell: number, _x: number, _y: number, _size: number): void {
    throw new Untranslated('RadarClass::Render_Overlay')
  }

  /** Changes between the whole map and three pixels for each cell, with the radar around `cell`. */
  Zoom_Mode(cell: number): void {
    if (this.Is_Zoomable()) {
      this.IsZoomed = !this.IsZoomed
    } else {
      this.IsZoomed = true
    }
    this.BaseX = 0
    this.BaseY = 0

    let map_c_width: number
    let map_c_height: number
    if (!this.IsZoomed) {
      const xfactor = (this.RadIWidth / this.MapCellWidth) | 0
      const yfactor = (this.RadIHeight / this.MapCellHeight) | 0
      this.ZoomFactor = Math.max(Math.min(xfactor, yfactor), 1)
      map_c_width = this.MapCellWidth
      map_c_height = this.MapCellHeight
    } else {
      this.ZoomFactor = 3
      map_c_width = (this.RadIWidth / this.ZoomFactor) | 0
      map_c_height = (this.RadIHeight / this.ZoomFactor) | 0
    }

    map_c_width = Math.min(map_c_width, this.RadIWidth)
    map_c_width = Math.min(map_c_width, this.MapCellWidth)
    map_c_height = Math.min(map_c_height, this.RadIHeight)
    map_c_height = Math.min(map_c_height, this.MapCellHeight)

    const rem_x = this.RadIWidth - map_c_width * this.ZoomFactor
    const rem_y = this.RadIHeight - map_c_height * this.ZoomFactor

    this.BaseX = ((rem_x / 2) | 0) >>> 0
    this.BaseY = ((rem_y / 2) | 0) >>> 0
    this.RadarCellWidth = map_c_width >>> 0
    this.RadarCellHeight = map_c_height >>> 0
    this.RadarWidth = (this.RadIWidth - rem_x) >>> 0
    this.RadarHeight = (this.RadIHeight - rem_y) >>> 0

    this.Set_Radar_Position(cell)

    this.IsToRedraw_Radar = true
    this.Flag_To_Redraw(false)
    RadarClass.FullRedraw = true
  }

  Is_Zoomable(): boolean {
    const xfactor = (this.RadIWidth / this.MapCellWidth) | 0
    const yfactor = (this.RadIHeight / this.MapCellHeight) | 0
    const factor = Math.max(Math.min(xfactor, yfactor), 1)
    if (factor === 3) {
      return false
    }
    return true
  }

  Plot_Radar_Pixel(_cell: number): void {
    throw new Untranslated('RadarClass::Plot_Radar_Pixel')
  }

  /** Marks a cell to be drawn anew on the radar. */
  Radar_Pixel(cell: number): void {
    if (this.IsRadarActive && Map.IsSidebarActive && this.Cell_On_Radar(cell)) {
      this.IsToRedraw_Radar = true
      this.Array[cell]!.IsPlot = true
      if (this.PixelPtr < PIXELSTACK) {
        this.PixelStack[this.PixelPtr++] = cell
      }
    }
  }

  /** 1 on the map of the radar, 0 outside of the radar, -1 between the two. With `change` the pixel becomes the X and Y of the cell. */
  Click_In_Radar(ptr_x: Ref<number>, ptr_y: Ref<number>, change = false): number {
    let x = ptr_x.Value
    let y = ptr_y.Value

    if (!this.IsRadarActive || !Map.IsSidebarActive) return 0

    x -= this.RadX + this.RadOffX
    y -= this.RadY + this.RadOffY
    if (x >>> 0 < this.RadIWidth && y >>> 0 < this.RadIHeight) {
      x -= this.BaseX
      y -= this.BaseY

      if (x >>> 0 < this.RadarWidth + (this.ZoomFactor - 1) && y >>> 0 < this.RadarHeight + (this.ZoomFactor - 1)) {
        x = this.RadarX + ((x / this.ZoomFactor) | 0)
        y = this.RadarY + ((y / this.ZoomFactor) | 0)
        if (change) {
          ptr_x.Value = x
          ptr_y.Value = y
        }
        return 1
      }
      return -1
    }
    return 0
  }

  override Click_Cell_Calc(x: number, y: number): number {
    const cellx = { Value: x }
    const celly = { Value: y }
    const result = this.Click_In_Radar(cellx, celly, true)
    switch (result) {
      case 1:
        return XY_Cell(cellx.Value, celly.Value)

      case -1:
        return -1

      default:
        break
    }
    return super.Click_Cell_Calc(x, y)
  }

  override Map_Cell(cell: number, house: HouseClass | null): boolean {
    if (super.Map_Cell(cell, house)) {
      this.Radar_Pixel(cell)
      return true
    }
    return false
  }

  Cursor_Cell(_cell: number, _value: number): void {
    throw new Untranslated('RadarClass::Cursor_Cell')
  }

  Mark_Radar(_x1: number, _y1: number, _x2: number, _y2: number, _value: number, _barlen: number): void {
    throw new Untranslated('RadarClass::Mark_Radar')
  }

  Cell_XY_To_Radar_Pixel(cellx: number, celly: number, x: Ref<number>, y: Ref<number>): void {
    x.Value = Math.imul(cellx - this.RadarX, this.ZoomFactor)
    y.Value = Math.imul(celly - this.RadarY, this.ZoomFactor)
  }

  /** Jammed has 16 bits, so the houses from HOUSE_MULTI5 on jam nothing, as in the original. */
  Jam_Cell(cell: number, house: HouseClass | null): boolean {
    const jam = House_Bit(house!) & 0xFFFF
    this.Array[cell]!.Jammed |= jam
    if (house !== G.PlayerPtr) this.Shroud_Cell(cell)
    this.Radar_Pixel(cell)
    return true
  }

  UnJam_Cell(cell: number, house: HouseClass | null): boolean {
    const jam = House_Bit(house!) & 0xFFFF
    this.Array[cell]!.Redraw_Objects()
    this.Array[cell]!.Jammed &= 0xFFFF - jam
    this.Radar_Pixel(cell)
    return true
  }

  Radar_Cursor(_forced = 0): void {
    throw new Untranslated('RadarClass::Radar_Cursor')
  }

  Radar_Anim(): void {
    throw new Untranslated('RadarClass::Radar_Anim')
  }

  override AI(input: Ref<number>, x: number, y: number): void {
    if (this.IsRadarActive && Map.IsSidebarActive && this.SpecialRadarFrame) {
      this.SpecialRadarFrame--
      this.RadarCursorRedraw = true
      this.IsToRedraw_Radar = true
      this.Flag_To_Redraw(false)
    }

    if (this.IsRadarActivating) {
      if (!this.DoesRadarExist) {
        this.RadarAnimFrame++
        if (this.RadarAnimFrame < RADAR_ACTIVATED_FRAME) {
          this.IsToRedraw_Radar = true
          this.Flag_To_Redraw(false)
        } else {
          this.DoesRadarExist = true
          this.Radar_Activate(3)
        }
      } else {
        this.RadarAnimFrame--
        if (this.RadarAnimFrame > RADAR_ACTIVATED_FRAME) {
          this.IsToRedraw_Radar = true
          this.Flag_To_Redraw(false)
        } else {
          this.Radar_Activate(3)
        }
      }
    }

    if (this.IsRadarDeactivating) {
      this.RadarAnimFrame++
      if (this.RadarAnimFrame === MAX_RADAR_FRAMES) {
        this.IsRadarDeactivating = false
      } else {
        this.IsToRedraw_Radar = true
        this.Flag_To_Redraw(false)
      }
    }

    // Snow while the radar is jammed.
    if (!this.IsRadarActivating && !this.IsRadarDeactivating && this.IsRadarJammed) {
      this.RadarAnimFrame++
      if (this.RadarAnimFrame < RADAR_ACTIVATED_FRAME) this.RadarAnimFrame = RADAR_ACTIVATED_FRAME
      if (this.RadarAnimFrame > 3 + RADAR_ACTIVATED_FRAME) this.RadarAnimFrame = RADAR_ACTIVATED_FRAME
      this.IsToRedraw_Radar = true
      this.Flag_To_Redraw(false)
    }

    if (this.IsPulseActive) {
      this.Flag_To_Redraw(true)
      this.IsToRedraw_Radar = true
      if (this.RadarPulseFrame >= 8) {
        this.RadarPulseFrame = 0
        this.IsPulseActive = false
      }
    }

    super.AI(input, x, y)
  }

  override Refresh_Cells(cell: number, list: readonly number[]): void {
    if (list[0] === REFRESH_SIDEBAR) {
      this.IsToRedraw_Radar = true
      this.Flag_To_Redraw(false)
    }
    super.Refresh_Cells(cell, list)
  }

  /** Puts `cell` into the upper left corner of the radar, as far as the edges of the map allow it. */
  Set_Radar_Position(cell: number): void {
    const oldx = { Value: 0 }
    const oldy = { Value: 0 }
    if (this.ZoomFactor !== 1) {
      oldx.Value = Cell_X(cell) - this.MapCellX
      oldy.Value = Cell_Y(cell) - this.MapCellY
    }

    Confine_Rect(oldx, oldy, this.RadarCellWidth, this.RadarCellHeight, this.MapCellWidth, this.MapCellHeight)

    const newx = oldx.Value + this.MapCellX
    const newy = oldy.Value + this.MapCellY
    const newcell = XY_Cell(newx, newy)

    if (this.RadarCell !== newcell) {
      let forced = false

      const radx = Cell_X(this.RadarCell) - newx
      const rady = Cell_Y(this.RadarCell) - newy

      this.RadarX = newx >>> 0
      this.RadarY = newy >>> 0
      this.RadarCell = newcell

      if (Map.IsSidebarActive && Map.IsRadarActive) {
        const radw = this.RadarCellWidth - Math.abs(radx)
        const radh = this.RadarCellHeight - Math.abs(rady)

        if (radw < 1) forced = true
        if (radh < 1) forced = true

        // The original compares cells with pixels here.
        if (!forced && (radw !== this.RadarWidth || radh !== this.RadarHeight)) {
          // Here it also moves the part of the picture that stays visible. Whoever draws has to do that when RadarX or RadarY has changed.
          if (radx !== 0) {
            const min = radx < 0 ? radw : 0
            const max = radx < 0 ? radw + Math.abs(radx) : radx
            for (let x = min; x < max; x++) {
              for (let y = 0; y < this.RadarCellHeight; y++) {
                this.Radar_Pixel(XY_Cell(newx + x, newy + y))
              }
            }
          }
          if (newy !== 0) { // The original's mistake for rady. The loop below is empty when rady is 0.
            const min = rady < 0 ? radh : 0
            const max = rady < 0 ? radh + Math.abs(rady) : rady
            for (let y = min; y < max; y++) {
              for (let x = 0; x < this.RadarCellWidth; x++) {
                this.Radar_Pixel(XY_Cell(newx + x, newy + y))
              }
            }
          }
        }
      }
      this.RadarCursorRedraw = this.IsRadarActive
      this.IsToRedraw_Radar = this.IsRadarActive
      this.Flag_To_Redraw(false)
      if (this.ZoomFactor > 4) {
        RadarClass.FullRedraw = forced
      }
    } else {
      this.RadarCursorRedraw = this.IsRadarActive
      this.IsToRedraw_Radar = this.IsRadarActive
      this.Flag_To_Redraw(false)
    }
  }

  Radar_Position(): number {
    return this.RadarCell
  }

  override Set_Map_Dimensions(x: number, y: number, w: number, h: number): void {
    this.Set_Radar_Position(XY_Cell(x, y))
    super.Set_Map_Dimensions(x, y, w, h)
  }

  override Set_Tactical_Position(coord: number): void {
    super.Set_Tactical_Position(coord)
    this.Set_Radar_Position(Coord_Cell(this.TacticalCoord))
  }

  Cell_On_Radar(cell: number): boolean {
    if (cell >>> 0 > MAP_CELL_TOTAL) return false

    if (!this.IsZoomed) {
      return true
    }
    return !((Cell_X(cell) - this.RadarX) >>> 0 > this.RadarCellWidth || (Cell_Y(cell) - this.RadarY) >>> 0 > this.RadarCellHeight)
  }

  Player_Names(on: boolean): void {
    this.IsPlayerNames = on
    this.IsToRedraw_Radar = true
    this.Flag_To_Redraw(true)
  }

  Is_Player_Names(): number {
    return Number(this.IsPlayerNames)
  }

  Spying_On_House(): boolean {
    return this.IsHouseSpy
  }

  Is_Zoomed(): number {
    return Number(this.IsZoomed)
  }

  Set_Jammed(jam: boolean): void {
    this.IsRadarJammed = jam
  }

  /** Goes on to the next house whose radar the player has spied on. Returns whether there is one. */
  Spy_Next_House(): boolean {
    let tospy = false
    const spiedby = House_Bit(G.PlayerPtr!)

    this.IsPlayerNames = false
    this.IsToRedraw_Radar = true

    let firsthouse: number
    let maxhouse: number
    if (Session.Type === GAME_NORMAL) {
      firsthouse = HOUSE_SPAIN
      maxhouse = HOUSE_GOOD
    } else {
      firsthouse = HOUSE_MULTI1
      maxhouse = HOUSE_COUNT
    }

    let house: number
    if (this.IsHouseSpy) {
      house = this.SpyingOn + 1
    } else {
      house = firsthouse
    }

    if (house < firsthouse) house = firsthouse

    while (house < maxhouse && !tospy) {
      const hptr = HouseClass.As_Pointer(house)
      if (hptr && hptr.IsActive && hptr !== G.PlayerPtr) {
        if (hptr.RadarSpied & spiedby) {
          tospy = true
          this.SpyingOn = house
          break
        }
      }
      house++
    }

    this.IsHouseSpy = tospy

    this.Flag_To_Redraw(true)
    return tospy
  }

  Draw_House_Info(): boolean {
    throw new Untranslated('RadarClass::Draw_House_Info')
  }

  Draw_Names(): void {
    throw new Untranslated('RadarClass::Draw_Names')
  }

  Activate_Pulse(): void {
    if (this.IsRadarActive || G.PlayerPtr!.IsGPSActive) {
      this.IsPulseActive = true
      this.RadarPulseFrame = 0
    }
  }

  Is_Radar_Active(): boolean {
    return this.IsRadarActive || G.PlayerPtr!.IsGPSActive
  }

  Is_Radar_Existing(): boolean {
    return this.DoesRadarExist || G.PlayerPtr!.IsGPSActive
  }

  Get_Jammed(): boolean {
    if (G.PlayerPtr!.IsGPSActive) return false
    return this.IsRadarJammed
  }

  override Flag_Cell(cell: number): void {
    super.Flag_Cell(cell)
  }
}
