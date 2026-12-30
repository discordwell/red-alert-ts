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

// Translated to TypeScript and changed: DISPLAY.CPP and its header.
// The functions are in the order of DISPLAY.CPP. What only draws is not here: the icons of the ground, the shroud, the colour tables, the clipping window.

import {
  ACTION_AIR_STRIKE, ACTION_ATTACK, ACTION_CAPTURE, ACTION_CHRONO2, ACTION_CHRONOSPHERE, ACTION_DAMAGE, ACTION_ENTER, ACTION_GREPAIR, ACTION_GUARD_AREA, ACTION_HARVEST,
  ACTION_HEAL, ACTION_IRON_CURTAIN, ACTION_MOVE, ACTION_NOMOVE, ACTION_NONE, ACTION_NO_DEPLOY, ACTION_NO_ENTER, ACTION_NO_GREPAIR, ACTION_NO_REPAIR, ACTION_NO_SELL,
  ACTION_NUKE_BOMB, ACTION_PARA_BOMB, ACTION_PARA_INFANTRY, ACTION_REPAIR, ACTION_SABOTAGE, ACTION_SELECT, ACTION_SELF, ACTION_SELL, ACTION_SELL_UNIT, ACTION_SPY_MISSION,
  ACTION_TOGGLE_SELECT, CLOAKED, DIR_E, DIR_N, DIR_S, DIR_W, EventClass_PLACE, EventClass_REPAIR, EventClass_SELL, EventClass_SELLCELL, EventClass_SPECIAL_PLACE, FACING_COUNT,
  FACING_E, FACING_FIRST, FACING_N, FACING_NE, FACING_NW, FACING_S, FACING_SE, FACING_SW, FACING_W, GAME_NORMAL, GadgetClass_LEFTHELD, GadgetClass_LEFTPRESS,
  GadgetClass_LEFTRELEASE, GadgetClass_LEFTUP, GadgetClass_RIGHTPRESS, GadgetClass_RIGHTRELEASE, HIGH_COORD_MASK, HOUSE_NEUTRAL, HOUSE_NONE, LAND_TIBERIUM, LAYER_AIR,
  LAYER_COUNT, LAYER_FIRST, LAYER_GROUND, LAYER_TOP, MAP_CELL_H, MAP_CELL_TOTAL, MAP_CELL_W, MARK_CHANGE, MOUSE_AIR_STRIKE, MOUSE_AREA_GUARD, MOUSE_CAN_ATTACK,
  MOUSE_CAN_MOVE, MOUSE_CAN_SELECT, MOUSE_CHRONO_DEST, MOUSE_CHRONO_SELECT, MOUSE_DAMAGE, MOUSE_DEMOLITIONS, MOUSE_DEPLOY, MOUSE_ENTER, MOUSE_GREPAIR, MOUSE_HEAL,
  MOUSE_NORMAL, MOUSE_NO_DEPLOY, MOUSE_NO_ENTER, MOUSE_NO_GREPAIR, MOUSE_NO_MOVE, MOUSE_NO_REPAIR, MOUSE_NO_SELL_BACK, MOUSE_NUCLEAR_BOMB, MOUSE_REPAIR, MOUSE_SELL_BACK,
  MOUSE_SELL_UNIT, MOUSE_STAY_ATTACK, MPH_LIGHT_SPEED, MZONE_NORMAL, OVERLAY_NONE, REFRESH_EOL, REFRESH_SIDEBAR, RESFACTOR, RTTI_AIRCRAFT, RTTI_BUILDING,
  RTTI_BUILDINGTYPE, RTTI_INFANTRY, RTTI_TERRAIN, RTTI_UNIT, SMUDGE_NONE, SOURCE_EAST, SOURCE_NORTH, SOURCE_SOUTH, SOURCE_WEST, SPC_CHRONO2, SPC_CHRONOSPHERE, SPC_IRON_CURTAIN,
  SPC_NONE, SPC_NUCLEAR_BOMB, SPC_PARA_BOMB, SPC_PARA_INFANTRY, SPC_SPY_MISSION, SPEED_FOOT, SPEED_WHEEL, TARGET_NONE, THEATER_TEMPERATE, TXT_ENEMY_SOLDIER,
  TXT_ENEMY_STRUCTURE, TXT_ENEMY_VEHICLE, TXT_MINERALS, TXT_NONE, TXT_SHADOW, VOX_DEPLOY, WAYPT_COUNT, WAYPT_HOME,
  Adjacent_Cell, CELL_LEPTON_H, CELL_LEPTON_W, CELL_PIXEL_H, CELL_PIXEL_W, Cell_Coord, Cell_To_Lepton, Cell_X, Cell_Y, Coord_Add, Coord_Cell, Coord_Move, Coord_Whole, Coord_X,
  Coord_XCell, Coord_Y, Coord_YCell, Distance, Lepton_To_Cell, Lepton_To_Pixel, Pixel_To_Lepton, XYP_Coord, XY_Cell, XY_Coord,
  Aircraft, AircraftTypeClass, AircraftTypes, AnimTypeClass, As_Object, As_Target_Cell, BuildingClass, BuildingTypeClass, BuildingTypes, Buildings, BulletTypeClass, CCINIClass,
  CellClass, ChronalVortex, CurrentObject, Dir_Facing, EventClass_Cell, EventClass_Int_Cell, EventClass_Rtti_Cell, EventClass_Target, Find_Or_Make, FootClass, G, GadgetClass, Get_Mouse_X,
  Get_Mouse_Y, HouseClass, HouseTypes, Houses, Infantry, InfantryTypeClass, Keyboard, LayerClass, Logic, Map, MapClass, New_MFCD, ObjectClass, ObjectTypeClass, OutList, OverlayTypeClass,
  Random_Pick, Rule, Scen, Session, SmudgeTypeClass, Speak, Target_Legal, TechnoClass, TechnoTypeClass, TemplateTypeClass, TerrainTypeClass, Theaters, Triggers, UnitTypeClass, Units,
  Unselect_All, Untranslated, VesselTypeClass, Vessels, type Ref,
} from './all.ts'
import type { MixFileClass } from '../formats/mixfile.ts'
import { BufferStraw } from '../formats/straw.ts'

// Colours of ColorType, WWSTD.H.
const GREEN = 3
const PINK = 6
const LTGREY = 14

/** What an int becomes when it is stored in a CELL. */
const As_CELL = (value: number): number => (value << 16) >> 16

const Bound = (original: number, minval: number, maxval: number): number => (original < minval ? minval : original > maxval ? maxval : original)

const House_Of = (techno: TechnoClass): HouseClass => Houses.Raw_Ptr(techno.House)
/** C++ `house->Class->House`. */
const HousesType_Of = (house: HouseClass): number => HouseTypes.Raw_Ptr(house.Class).House

/**
 * Shifts a rectangle into one that starts at 0, 0. Returns whether it touched the left or upper edge or had to be shifted.
 *
 * This is CLIPRECT.ASM of the first release, not the C++ that stands in for it. When the rectangle is larger than the space, it can start below 0.
 */
function Confine_Rect(x: Ref<number>, y: Ref<number>, dw: number, dh: number, width: number, height: number): boolean {
  let shifted = false
  if (x.Value <= 0) {
    x.Value = 0
    shifted = true
  } else if (x.Value + dw > width) {
    x.Value = width - dw
    shifted = true
  }
  if (y.Value <= 0) {
    y.Value = 0
    shifted = true
  } else if (y.Value + dh > height) {
    y.Value = height - dh
    shifted = true
  }
  return shifted
}

/** By which of the eight cells around are shrouded, one bit for each from the north east on clockwise: the piece of shroud, -1 for none, -2 for all black. */
const _shadow = Int8Array.of(
  -1, 33, 2, 2, 34, 37, 2, 2, 4, 26, 6, 6, 4, 26, 6, 6,
  35, 45, 17, 17, 38, 41, 17, 17, 4, 26, 6, 6, 4, 26, 6, 6,
  8, 21, 10, 10, 27, 31, 10, 10, 12, 23, 14, 14, 12, 23, 14, 14,
  8, 21, 10, 10, 27, 31, 10, 10, 12, 23, 14, 14, 12, 23, 14, 14,
  32, 36, 25, 25, 44, 40, 25, 25, 19, 30, 20, 20, 19, 30, 20, 20,
  39, 43, 29, 29, 42, 46, 29, 29, 19, 30, 20, 20, 19, 30, 20, 20,
  8, 21, 10, 10, 27, 31, 10, 10, 12, 23, 14, 14, 12, 23, 14, 14,
  8, 21, 10, 10, 27, 31, 10, 10, 12, 23, 14, 14, 12, 23, 14, 14,
  1, 1, 3, 3, 16, 16, 3, 3, 5, 5, 7, 7, 5, 5, 7, 7,
  24, 24, 18, 18, 28, 28, 18, 18, 5, 5, 7, 7, 5, 5, 7, 7,
  9, 9, 11, 11, 22, 22, 11, 11, 13, 13, -2, -2, 13, 13, -2, -2,
  9, 9, 11, 11, 22, 22, 11, 11, 13, 13, -2, -2, 13, 13, -2, -2,
  1, 1, 3, 3, 16, 16, 3, 3, 5, 5, 7, 7, 5, 5, 7, 7,
  24, 24, 18, 18, 28, 28, 18, 18, 5, 5, 7, 7, 5, 5, 7, 7,
  9, 9, 11, 11, 22, 22, 11, 11, 13, 13, -2, -2, 13, 13, -2, -2,
  9, 9, 11, 11, 22, 22, 11, 11, 13, 13, -2, -2, 13, 13, -2, -2,
)

const EDGE_ZONE = CELL_LEPTON_W * 2

/** What FootClass::XFormOffset holds outside a formation: the C++ value 0x80000000, as a signed integer. */
const NO_FORMATION = 0x80000000 | 0

/** The MIX file of the theater that was read last. */
let TheaterData: MixFileClass | null = null

/** The pointer over a cell under the shroud. It must not tell what is there. */
function Mouse_Over_Shadow(action: number): number {
  switch (action) {
    case ACTION_NO_DEPLOY: return MOUSE_NO_DEPLOY
    case ACTION_NO_ENTER: return MOUSE_NO_ENTER
    case ACTION_NO_GREPAIR: return MOUSE_NO_GREPAIR
    case ACTION_DAMAGE: return MOUSE_NORMAL
    case ACTION_GREPAIR: return MOUSE_NORMAL
    case ACTION_GUARD_AREA: return MOUSE_AREA_GUARD
    case ACTION_NONE: return MOUSE_NORMAL
    case ACTION_NO_SELL:
    case ACTION_SELL:
    case ACTION_SELL_UNIT: return MOUSE_NO_SELL_BACK
    case ACTION_NO_REPAIR:
    case ACTION_REPAIR: return MOUSE_NO_REPAIR
    case ACTION_NUKE_BOMB: return MOUSE_NUCLEAR_BOMB
    case ACTION_AIR_STRIKE:
    case ACTION_PARA_BOMB:
    case ACTION_PARA_INFANTRY:
    case ACTION_SPY_MISSION:
    case ACTION_IRON_CURTAIN: return MOUSE_AIR_STRIKE
    case ACTION_CHRONOSPHERE: return MOUSE_CHRONO_SELECT
    case ACTION_CHRONO2: return MOUSE_CHRONO_DEST
    case ACTION_HEAL: return MOUSE_HEAL
    case ACTION_NOMOVE:
      if (CurrentObject.length && CurrentObject[0]!.What_Am_I() === RTTI_AIRCRAFT) return MOUSE_NO_MOVE
      return MOUSE_CAN_MOVE
    default: return MOUSE_CAN_MOVE
  }
}

/** The pointer for what a click would do. */
function Mouse_Over_Clear(action: number, target: number): number {
  switch (action) {
    case ACTION_NO_DEPLOY: return MOUSE_NO_DEPLOY
    case ACTION_NO_ENTER: return MOUSE_NO_ENTER
    case ACTION_NO_GREPAIR: return MOUSE_NO_GREPAIR
    case ACTION_DAMAGE: return MOUSE_DAMAGE
    case ACTION_GREPAIR: return MOUSE_GREPAIR
    case ACTION_TOGGLE_SELECT:
    case ACTION_SELECT: return MOUSE_CAN_SELECT
    case ACTION_MOVE: return MOUSE_CAN_MOVE
    case ACTION_GUARD_AREA: return MOUSE_AREA_GUARD
    case ACTION_ATTACK:
      if (Target_Legal(target) && CurrentObject.length === 1 && CurrentObject[0]!.Is_Techno() && (CurrentObject[0] as TechnoClass).In_Range_Target_Int(target, 0)) {
        return MOUSE_STAY_ATTACK
      }
      return MOUSE_CAN_ATTACK
    case ACTION_HARVEST: return MOUSE_CAN_ATTACK
    case ACTION_SABOTAGE: return MOUSE_DEMOLITIONS
    case ACTION_ENTER:
    case ACTION_CAPTURE: return MOUSE_ENTER
    case ACTION_NOMOVE: return MOUSE_NO_MOVE
    case ACTION_NO_SELL: return MOUSE_NO_SELL_BACK
    case ACTION_NO_REPAIR: return MOUSE_NO_REPAIR
    case ACTION_SELF: return MOUSE_DEPLOY
    case ACTION_REPAIR: return MOUSE_REPAIR
    case ACTION_SELL_UNIT: return MOUSE_SELL_UNIT
    case ACTION_SELL: return MOUSE_SELL_BACK
    case ACTION_NUKE_BOMB: return MOUSE_NUCLEAR_BOMB
    case ACTION_AIR_STRIKE:
    case ACTION_PARA_BOMB:
    case ACTION_PARA_INFANTRY:
    case ACTION_SPY_MISSION:
    case ACTION_IRON_CURTAIN: return MOUSE_AIR_STRIKE
    case ACTION_CHRONOSPHERE: return MOUSE_CHRONO_SELECT
    case ACTION_CHRONO2: return MOUSE_CHRONO_DEST
    case ACTION_HEAL: return MOUSE_HEAL
    default: return MOUSE_NORMAL
  }
}

/** Takes the mouse over the field. In C++ this class is a member of DisplayClass. */
export class TacticalClass extends GadgetClass {
  constructor() {
    super(0, 0, 0, 0, GadgetClass_LEFTPRESS | GadgetClass_LEFTRELEASE | GadgetClass_LEFTHELD | GadgetClass_LEFTUP | GadgetClass_RIGHTPRESS, true)
  }

  override Action(flags: number, key: Ref<number>): number {
    let x: number // Sub cell pixel coordinates.
    let y: number
    let object: ObjectClass | null = null
    let action = ACTION_NONE // Action possible with currently selected object.

    /*
    **	Set some working variables that depend on the mouse position. For the press
    **	or release event, special mouse queuing storage variables are used. Other
    **	events must use the current mouse position globals.
    */
    if (flags & (GadgetClass_LEFTPRESS | GadgetClass_LEFTRELEASE | GadgetClass_RIGHTPRESS | GadgetClass_RIGHTRELEASE)) {
      x = Keyboard.MouseQX
      y = Keyboard.MouseQY
    } else {
      x = Get_Mouse_X()
      y = Get_Mouse_Y()
    }
    const edge = y === 0 || x === 0 || x === G.ScreenWidth - 1 || y === G.ScreenHeight - 1
    const coord = Map.Pixel_To_Coord(x, y)
    const cell = Coord_Cell(coord)
    if (coord) {
      const player = G.PlayerPtr!
      const shadow = !Map.Array[cell]!.IsMapped && !G.Debug_Unshroud
      x -= Map.TacPixelX
      y -= Map.TacPixelY

      /*
      ** Cause any displayed cursor to move along with the mouse cursor.
      */
      if (cell !== Map.ZoneCell) {
        Map.Set_Cursor_Pos(cell)
      }

      /*
      **	Determine the object that the mouse is currently over.
      */
      if (!shadow) {
        object = Map.Close_Object(coord)

        /*
        **	Special case check to ignore cloaked object if not owned by the player.
        */
        if (object !== null && object.Is_Techno()) {
          const techno = object as TechnoClass
          if (!techno.IsOwnedByPlayer && (techno.Cloak === CLOAKED || techno.Techno_Type_Class()!.IsInvisible)) {
            object = null
          }
        }
      }

      /*
      **	If there is a currently selected object, then the action to perform if
      **	the left mouse button were clicked must be determined.
      */
      if (CurrentObject.length) {
        if (object !== null) {
          action = CurrentObject[0]!.What_Action_Object(object)
        } else {
          action = CurrentObject[0]!.What_Action_Cell(cell)
        }
      } else {
        if (object && object.Class_Of().IsSelectable) {
          action = ACTION_SELECT
        }

        if (Map.IsRepairMode) {
          if (object && object.Owner() === HousesType_Of(player) && object.Can_Repair()) {
            action = ACTION_REPAIR
          } else {
            action = ACTION_NO_REPAIR
          }
        }

        if (Map.IsSellMode) {
          if (object && object.Owner() === HousesType_Of(player) && object.Can_Demolish()) {
            if (object.What_Am_I() === RTTI_BUILDING) {
              action = ACTION_SELL
            } else {
              action = ACTION_SELL_UNIT
            }
          } else {
            /*
            **	Check to see if the cursor is over an owned wall.
            */
            const cellptr = Map.Array[cell]!
            if (cellptr.Overlay !== OVERLAY_NONE && OverlayTypeClass.As_Reference(cellptr.Overlay).IsWall && cellptr.Owner === HousesType_Of(player)) {
              action = ACTION_SELL
            } else {
              action = ACTION_NO_SELL
            }
          }
        }

        if (Map.IsTargettingMode === SPC_NUCLEAR_BOMB) {
          action = ACTION_NUKE_BOMB
        }

        if (Map.IsTargettingMode === SPC_PARA_BOMB) {
          action = ACTION_PARA_BOMB
        }

        if (Map.IsTargettingMode === SPC_PARA_INFANTRY) {
          action = ACTION_PARA_INFANTRY
        }

        if (Map.IsTargettingMode === SPC_SPY_MISSION) {
          action = ACTION_SPY_MISSION
        }

        if (Map.IsTargettingMode === SPC_IRON_CURTAIN) {
          action = ACTION_IRON_CURTAIN
        }

        if (Map.IsTargettingMode === SPC_CHRONOSPHERE) {
          action = ACTION_CHRONOSPHERE
        }

        if (Map.IsTargettingMode === SPC_CHRONO2) {
          action = ACTION_CHRONO2
          if (shadow) action = ACTION_NOMOVE
          const tobject = As_Object(player.UnitToTeleport)

          /*
          **	Determine if the object can be teleported to the destination cell.
          */
          if (tobject !== null && tobject.Is_Techno()) {
            if (!(tobject as TechnoClass).Can_Teleport_Here(cell)) {
              action = ACTION_NOMOVE
            }
          } else { // If the object is no longer valid, cancel targetting mode.
            action = ACTION_NOMOVE
            Map.IsTargettingMode = SPC_NONE
          }
        }

        if (Map.PendingObject) {
          action = ACTION_NONE
        }
      }

      /*
      **	Move any cursor displayed.
      */
      if (cell !== Map.ZoneCell) {
        Map.Set_Cursor_Pos(cell)
      }

      /*
      **	A right mouse button press cancels the current action or selection.
      */
      if (flags & GadgetClass_RIGHTPRESS) {
        Map.Mouse_Right_Press()
      }

      /*
      **	Make sure that if the mouse button has been released and the map doesn't know about it,
      **	then it must be informed. Do this by faking a mouse release event.
      */
      if (flags & GadgetClass_LEFTUP && Map.IsRubberBand) {
        flags |= GadgetClass_LEFTRELEASE
      }

      /*
      **	When the mouse buttons aren't pressed, only the mouse cursor shape is processed.
      **	The shape changes depending on what object the mouse is currently over and what
      **	object is currently selected.
      */
      if (!edge) {
        if (flags & GadgetClass_LEFTUP) {
          Map.Mouse_Left_Up(cell, shadow, object, action)
        }
      }

      /*
      **	Normal actions occur when the mouse button is released. The press event is
      **	intercepted and possible rubber-band mode is flagged.
      */
      if (flags & GadgetClass_LEFTRELEASE) {
        Map.Mouse_Left_Release(cell, x, y, object, action)
      }

      /*
      **	When the mouse is first pressed on the map, then record the mouse
      **	position so that a proper check before going into rubber band
      **	mode can be made. Rubber band mode starts when the mouse is
      **	held down and moved a certain minimum distance.
      */
      if (!edge && flags & GadgetClass_LEFTPRESS) {
        Map.Mouse_Left_Up(cell, shadow, object, action)
        Map.Mouse_Left_Press(x, y)
      }

      /*
      **	While the mouse is being held down, determine if rubber band mode should
      **	start. If rubber band mode is already active, then update the size
      **	and flag the map to redraw it.
      */
      if (flags & GadgetClass_LEFTHELD) {
        Map.Mouse_Left_Held(x, y)
      }
    }

    return super.Action(0, key)
  }
}

export class DisplayClass extends MapClass {
  /** By LayerType. The order of the objects in the ground layer is part of the game. */
  static readonly Layer: LayerClass<ObjectClass>[] = Array.from({ length: LAYER_COUNT }, () => new LayerClass<ObjectClass>())
  /** One for each cell that has to be drawn again. */
  static CellRedraw = new Uint8Array(0)
  static readonly TacButton = new TacticalClass()

  /*
  **	The C++ constructor ends with Set_View_Dimensions(0, 8, 320 / 24, 200 / 24) on a map of size 0. The values here are what it leaves.
  */
  TacticalCoord: number = 0
  TacLeptonWidth: number = 13 * CELL_LEPTON_W // A LEPTON: 16 bits without a sign.
  TacLeptonHeight: number = 8 * CELL_LEPTON_H
  ZoneCell: number = 0 // A CELL.
  ZoneOffset: number = 0 // A short.
  CursorSize: readonly number[] | null = null
  ProximityCheck: boolean = false
  PendingObjectPtr: ObjectClass | null = null
  PendingObject: ObjectTypeClass | null = null
  PendingHouse: number = HOUSE_NONE
  TacPixelX: number = 0
  TacPixelY: number = 8
  DesiredTacticalCoord: number = 0
  IsToRedraw_Display: boolean = true
  IsRepairMode: boolean = false
  IsSellMode: boolean = false
  IsTargettingMode: number = SPC_NONE
  IsRubberBand: boolean = false
  IsTentative: boolean = false
  IsShadowPresent: boolean = false
  BandX: number = 0
  BandY: number = 0
  NewX: number = 0
  NewY: number = 0

  /*
  **	The functions of DISPLAY.H.
  */
  Help_Text(_text: number, _x?: number, _y?: number, _color?: number, _quick?: boolean): void {}

  /** Has no body in C++. MouseClass has the only one. */
  Get_Mouse_Shape(): number {
    throw new Error('DisplayClass::Get_Mouse_Shape is pure virtual')
  }

  Put_Place_Back(_techno: TechnoClass | null): void {}

  Is_Cell_Flagged(cell: number): boolean {
    return DisplayClass.CellRedraw[cell] === 1
  }

  override One_Time(): void {
    super.One_Time()

    /*
    ** Init the CellRedraw bit array.
    */
    DisplayClass.CellRedraw = new Uint8Array(MAP_CELL_TOTAL)

    this.Set_View_Dimensions(0, 8 * RESFACTOR)
  }

  override Init_Clear(): void {
    super.Init_Clear()

    /*
    ** Clear any object being placed
    */
    this.PendingObjectPtr = null
    this.PendingObject = null
    this.PendingHouse = HOUSE_NONE
    this.CursorSize = null
    this.IsTargettingMode = SPC_NONE
    this.IsRepairMode = false
    this.IsRubberBand = false
    this.IsTentative = false
    this.IsSellMode = false

    /*
    ** Empty all the display's layers
    */
    for (let layer = LAYER_FIRST; layer < LAYER_COUNT; layer++) {
      DisplayClass.Layer[layer]!.Init()
    }
  }

  override Init_IO(): void {
    super.Init_IO()

    /*
    ** Re-attach our buttons to the main map button list.
    */
    DisplayClass.TacButton.Zap()
    this.Add_A_Button(DisplayClass.TacButton)
  }

  /** The C++ also makes the palette and all colour tables here, which only drawing uses. */
  override Init_Theater(theater: number): void {
    super.Init_Theater(theater)

    /*
    ** Save the new theater value
    */
    Scen.Theater = theater

    /*
    ** Unload old mixfiles, and cache the new ones
    */
    if (Scen.Theater !== G.LastTheater) {
      TheaterData?.Unlink()
      const mixfile = New_MFCD(`${Theaters[theater]!.Root}.MIX`)
      mixfile.Cache()
      TheaterData = mixfile
    }
  }

  /** Which cells a help text covers. Only drawing asks. */
  Text_Overlap_List(_text: string, _x: number, _y: number): readonly number[] {
    throw new Untranslated('DisplayClass::Text_Overlap_List')
  }

  /** `x` and `y` are pixels, `width` and `height` icons. Without the size the field reaches to the edge of the screen. */
  Set_View_Dimensions(x: number, y: number, width = -1, height = -1): void {
    if (width === -1) {
      this.TacLeptonWidth = Pixel_To_Lepton(G.ScreenWidth - x)
    } else {
      this.TacLeptonWidth = (width * CELL_LEPTON_W) & 0xFFFF
    }
    if (height === -1) {
      height = ((G.ScreenHeight - y) / CELL_PIXEL_H) | 0
    }
    this.TacLeptonHeight = (height * CELL_LEPTON_H) & 0xFFFF

    /*
    **	Adjust the tactical cell if it is now in an invalid position
    **	because of the changed dimensions.
    */
    const xx = { Value: Coord_X(this.TacticalCoord) - this.MapCellX * CELL_LEPTON_W }
    const yy = { Value: Coord_Y(this.TacticalCoord) - this.MapCellY * CELL_LEPTON_H }

    Confine_Rect(xx, yy, this.TacLeptonWidth, this.TacLeptonHeight, this.MapCellWidth * CELL_LEPTON_W, this.MapCellHeight * CELL_LEPTON_H)

    this.Set_Tactical_Position(XY_Coord(xx.Value + this.MapCellX * CELL_LEPTON_W, yy.Value + this.MapCellY * CELL_LEPTON_H))

    this.TacPixelX = x
    this.TacPixelY = y
    this.IsToRedraw_Display = true
    this.Flag_To_Redraw(false)

    DisplayClass.TacButton.X = this.TacPixelX
    DisplayClass.TacButton.Y = this.TacPixelY
    DisplayClass.TacButton.Width = Lepton_To_Pixel(this.TacLeptonWidth)
    DisplayClass.TacButton.Height = Lepton_To_Pixel(this.TacLeptonHeight)
  }

  Set_Cursor_Shape(list: readonly number[] | null): void {
    if (this.CursorSize) {
      this.Cursor_Mark(As_CELL(this.ZoneCell + this.ZoneOffset), false)
    }
    this.ZoneOffset = 0

    if (list) {
      const w = { Value: 0 }
      const h = { Value: 0 }

      this.CursorSize = list.slice(0, list.indexOf(REFRESH_EOL) + 1)
      this.Get_Occupy_Dimensions(w, h, this.CursorSize)
      this.ZoneOffset = As_CELL(-(((h.Value / 2) | 0) * MAP_CELL_W + ((w.Value / 2) | 0)))
      this.Cursor_Mark(As_CELL(this.ZoneCell + this.ZoneOffset), true)
    } else {
      this.CursorSize = null
    }
  }

  /** Whether a building may stand here because one of the same house is near. For anything but a building the answer is always yes. */
  Passes_Proximity_Check(object: ObjectTypeClass | null, house: number, list: readonly number[] | null, trycell: number): boolean {
    let retval = -1 // Not known yet, 0 or 1.
    let noradar = false

    if (house === HousesType_Of(G.PlayerPtr!)) {
      G.PassedProximity = false
    }

    if (list === null || trycell === 0) {
      return true
    }

    if (object === null || object.What_Am_I() !== RTTI_BUILDINGTYPE) {
      return true
    }

    const building = object as BuildingTypeClass

    /** Whether the cell is a wall or a bib that belongs to the house, or for a wall any cell that does. */
    const Is_Ours = (cellptr: CellClass): boolean =>
      (building.IsWall || (cellptr.Smudge !== SMUDGE_NONE && SmudgeTypeClass.As_Reference(cellptr.Smudge).IsBib)) && cellptr.Owner === house

    /** Whether a building of the house's base is on the cell. */
    const Is_Base_Here = (cellptr: CellClass): boolean => {
      const base = cellptr.Cell_Techno()
      return base !== null && base.What_Am_I() === RTTI_BUILDING && HousesType_Of(House_Of(base)) === house && BuildingTypes.Raw_Ptr((base as BuildingClass).Class).IsBase
    }

    /*
    **	Scan through all cells that the building foundation would cover. If any adjacent
    **	cells to these are of friendly persuasion, then consider the proximity check to
    **	have been a success.
    */
    let cell = trycell
    if (building.Adjacent === 1) {
      for (let index = 0; list[index] !== REFRESH_EOL && retval === -1; ) {
        cell = As_CELL(trycell + list[index++]!)

        if (!this.In_Radar(cell)) {
          retval = 0
          noradar = true
          break
        }

        for (let facing = FACING_FIRST; facing < FACING_COUNT; facing++) {
          const newcell = Adjacent_Cell(cell, facing)

          if (!this.In_Radar(newcell)) continue

          /*
          **	The special cell ownership flag allows building adjacent
          **	to friendly walls and bibs even though there is no official
          **	building located there.
          */
          if (Is_Ours(this.Array[newcell]!) || Is_Base_Here(this.Array[newcell]!)) {
            retval = 1
            break
          }

          /*
          ** Buildings may also be one cell away from other buildings. So each cell that
          ** fails the check has its own adjacent cells looked at.
          */
          for (let newface = FACING_N; newface < FACING_COUNT; newface++) {
            const newercell = Adjacent_Cell(newcell, newface)

            if (Is_Ours(this.Array[newercell]!) || Is_Base_Here(this.Array[newercell]!)) {
              retval = 1
              break
            }
          }
          if (retval !== -1) break
        }
      }
    }

    if (retval === -1) retval = 0

    if (house === HousesType_Of(G.PlayerPtr!)) {
      G.PassedProximity = retval !== 0
    }

    /*
    **	If this object has special dispensation to be placed further than one cell from
    **	other regular buildings, then check for this case now. Only bother to check if
    **	it hasn't already been given permission to be placed down.
    */
    if (!retval && !noradar && object.What_Am_I() === RTTI_BUILDINGTYPE) {
      if (building.Adjacent > 1) {
        for (let index = 0; index < Buildings.Count(); index++) {
          const obj = Buildings.Ptr(index)
          const objclass = BuildingTypes.Raw_Ptr(obj.Class)
          if (!obj.IsInLimbo && HousesType_Of(House_Of(obj)) === house && objclass.IsBase) {
            let centdist = Distance(obj.Center_Coord(), Cell_Coord(cell))
            centdist = (centdist / CELL_LEPTON_W) | 0
            centdist -= ((objclass.Width() + objclass.Height()) / 2) | 0
            if (centdist <= building.Adjacent) {
              retval = 1
              break
            }
          }
        }
      }
    }

    return retval !== 0
  }

  /** Moves the outline of the building that is being placed. Without a cell it follows the mouse. Returns where it was before. */
  Set_Cursor_Pos(pos = -1): number {
    let prevpos: number // Last position of cursor (for jump-back reasons).

    /*
    **	Follow the mouse position if no cell number is provided.
    */
    if (pos === -1) {
      pos = this.Click_Cell_Calc(Get_Mouse_X(), Get_Mouse_Y())
    }

    if (this.CursorSize === null) {
      prevpos = this.ZoneCell
      this.ZoneCell = pos
      return prevpos
    }

    /*
    **	Adjusts the position so that the placement cursor is never part way off the
    **	tactical map.
    */
    const w = { Value: 0 }
    const h = { Value: 0 }
    this.Get_Occupy_Dimensions(w, h, this.CursorSize)

    let x = Cell_X(As_CELL(pos + this.ZoneOffset))
    let y = Cell_Y(As_CELL(pos + this.ZoneOffset))

    const left = Coord_XCell(this.TacticalCoord)
    const top = Coord_YCell(this.TacticalCoord)
    if (x < left) x = left
    if (y < top) y = top
    if (x + w.Value >= left + Lepton_To_Cell(this.TacLeptonWidth)) x = left + Lepton_To_Cell(this.TacLeptonWidth) - w.Value
    if (y + h.Value >= top + Lepton_To_Cell(this.TacLeptonHeight)) y = top + Lepton_To_Cell(this.TacLeptonHeight) - h.Value
    pos = As_CELL(XY_Cell(x, y) - this.ZoneOffset)

    /*
    ** This checks to see if NO animation or drawing is to occur and, if so,
    **	exits.
    */
    if (pos === this.ZoneCell) return pos

    prevpos = this.ZoneCell

    /*
    ** Erase the old cursor (if it exists).
    */
    if (this.ZoneCell !== -1) {
      this.Cursor_Mark(As_CELL(this.ZoneCell + this.ZoneOffset), false)
    }

    /*
    ** Render the cursor (could just be animation).
    */
    if (pos !== -1) {
      this.Cursor_Mark(As_CELL(pos + this.ZoneOffset), true)
    }
    this.ZoneCell = pos
    this.ProximityCheck = this.Passes_Proximity_Check(this.PendingObject, this.PendingHouse, this.CursorSize, As_CELL(this.ZoneCell + this.ZoneOffset))

    return prevpos
  }

  /**
   * Gives 0 by 0 for every list. An error of the original: it measures only `if (!list)`, where it means the opposite. So the outline hangs at the mouse
   * by its upper left cell, and it can leave the field at the right and at the bottom.
   */
  Get_Occupy_Dimensions(w: Ref<number>, h: Ref<number>, _list: readonly number[] | null): void {
    w.Value = 0
    h.Value = 0
  }

  Cursor_Mark(pos: number, on: boolean): void {
    if (pos === -1) return

    /*
    **	For every cell in the CursorSize list, invoke its Redraw_Objects and
    **	toggle its IsCursorHere flag
    */
    for (let index = 0; this.CursorSize![index] !== REFRESH_EOL; index++) {
      const cell = As_CELL(pos + this.CursorSize![index]!)
      if (this.In_Radar(cell)) {
        const cellptr = this.Array[cell]!
        cellptr.Redraw_Objects()
        cellptr.IsCursorHere = on
      }
    }

    /*
    **	For every cell in the PendingObjectPtr's Overlap_List, invoke its
    **	Redraw_Objects routine.
    */
    if (this.PendingObjectPtr) {
      const list = this.PendingObjectPtr.Overlap_List_Bool()
      for (let index = 0; list[index] !== REFRESH_EOL; index++) {
        const cell = As_CELL(pos + list[index]!)
        if (this.In_Radar(cell)) {
          this.Array[cell]!.Redraw_Objects()
        }
      }
    }
  }

  override AI(input: Ref<number>, x: number, y: number): void {
    if (
      this.IsRubberBand &&
      (Get_Mouse_X() < this.TacPixelX ||
        Get_Mouse_Y() < this.TacPixelY ||
        Get_Mouse_X() >= this.TacPixelX + Lepton_To_Pixel(this.TacLeptonWidth) ||
        Get_Mouse_Y() >= this.TacPixelY + Lepton_To_Pixel(this.TacLeptonHeight))
    ) {
      this.Mouse_Left_Release(-1, Get_Mouse_X(), Get_Mouse_Y(), null, ACTION_NONE)
    }

    super.AI(input, x, y)
  }

  Submit(object: ObjectClass | null, layer: number): void {
    if (object) {
      DisplayClass.Layer[layer]!.Submit(object, layer === LAYER_GROUND)
    }
  }

  Remove(object: ObjectClass | null, layer: number): void {
    if (object) {
      DisplayClass.Layer[layer]!.Delete(object)
    }
  }

  /** The cell under a pixel of the screen, or -1 beside the field. */
  Click_Cell_Calc(x: number, y: number): number {
    x -= this.TacPixelX
    x = Pixel_To_Lepton(x)
    y -= this.TacPixelY
    y = Pixel_To_Lepton(y)

    if (x < this.TacLeptonWidth && y < this.TacLeptonHeight) {
      const tcoord = XY_Coord(Pixel_To_Lepton(Lepton_To_Pixel(Coord_X(this.TacticalCoord))), Pixel_To_Lepton(Lepton_To_Pixel(Coord_Y(this.TacticalCoord))))
      return Coord_Cell(Coord_Add(tcoord, XY_Coord(x, y)))
    }
    return -1
  }

  /** Whether the view can move `distance` leptons in a direction. With `really` it moves. `distance` becomes what the edge of the map leaves of it. */
  Scroll_Map(facing: number, distance: Ref<number>, really: boolean): boolean {
    /*
    **	If the distance is invalid then no further checking is required. Bail
    **	with a no-can-do flag.
    */
    if (distance.Value === 0) return false
    const crude = Dir_Facing(facing)

    if (Coord_X(this.TacticalCoord) === Cell_To_Lepton(this.MapCellX) && crude !== FACING_W) {
      if (crude === FACING_SW) facing = DIR_S
      if (crude === FACING_NW) facing = DIR_N
    }
    if (Coord_Y(this.TacticalCoord) === Cell_To_Lepton(this.MapCellY) && crude !== FACING_N) {
      if (crude === FACING_NW) facing = DIR_W
      if (crude === FACING_NE) facing = DIR_E
    }
    if (Coord_X(this.TacticalCoord) + this.TacLeptonWidth === Cell_To_Lepton(this.MapCellX + this.MapCellWidth) && crude !== FACING_E) {
      if (crude === FACING_NE) facing = DIR_N
      if (crude === FACING_SE) facing = DIR_S
    }
    if (Coord_Y(this.TacticalCoord) + this.TacLeptonHeight === Cell_To_Lepton(this.MapCellY + this.MapCellHeight) && crude !== FACING_S) {
      if (crude === FACING_SE) facing = DIR_E
      if (crude === FACING_SW) facing = DIR_W
    }

    /*
    **	Determine the coordinate that it wants to scroll to.
    */
    let coord = Coord_Move(this.TacticalCoord, facing, distance.Value)

    /*
    **	Clip the new coordinate to the edges of the game world.
    */
    const xx = { Value: As_CELL(Coord_X(coord)) - As_CELL(Cell_To_Lepton(this.MapCellX)) }
    const yy = { Value: As_CELL(Coord_Y(coord)) - As_CELL(Cell_To_Lepton(this.MapCellY)) }
    let shifted = Confine_Rect(xx, yy, this.TacLeptonWidth, this.TacLeptonHeight, Cell_To_Lepton(this.MapCellWidth), Cell_To_Lepton(this.MapCellHeight))
    if (xx.Value < 0) {
      xx.Value = 0
      shifted = true
    }
    if (yy.Value < 0) {
      yy.Value = 0
      shifted = true
    }
    coord = XY_Coord(xx.Value + Cell_To_Lepton(this.MapCellX), yy.Value + Cell_To_Lepton(this.MapCellY))

    /*
    **	If the desired scroll was bound by the edge of the map, then adjust the distance to more accurately
    **	reflect the actual distance moved.
    */
    if (shifted) {
      distance.Value = Distance(this.TacticalCoord, coord)
    }

    /*
    **	If the new coordinate is the same as the old, then no scrolling would occur.
    */
    if (!distance.Value || coord === this.TacticalCoord) return false

    /*
    **	Since the new coordinate is different than the old one, possibly adjust the real
    **	tactical map accordingly.
    */
    if (really) {
      this.Set_Tactical_Position(coord)
      this.IsToRedraw_Display = true
      this.Flag_To_Redraw(false)

      /*
      **	Scrolled map REQUIRES all top layer units to be redrawn.
      */
      Mark_Above_Ground()
    }
    return true
  }

  Refresh_Cells(cell: number, list: readonly number[]): void {
    const start = list[0] === REFRESH_SIDEBAR ? 1 : 0

    /*
    **	A copy, since drawing an object again can overwrite the list.
    */
    for (const offset of list.slice(start, list.indexOf(REFRESH_EOL, start))) {
      const newcell = As_CELL(cell + offset)
      if (this.In_Radar(newcell)) {
        this.Array[newcell]!.Redraw_Objects()
      }
    }
  }

  /** Which piece of shroud a cell shows: -1 for none, -2 for all black. */
  Cell_Shadow(cell: number): number {
    let index = 0
    let value = -1

    /*
    **	Don't map cells that are at the top or bottom edge. This solves
    **	problem of accessing cells off the top or bottom of the map and into
    **	who-knows-what memory.
    */
    if ((Cell_Y(cell) - 1) >>> 0 >= MAP_CELL_H - 2) return -1

    const cellptr = this.Array[cell]!

    /*
    **	Presume solid black if that is what is here already.
    */
    if (!cellptr.IsVisible && !cellptr.IsMapped) value = -2

    if (cellptr.IsMapped) {
      /*
      ** Build an index into the lookup table using all 8 surrounding cells.
      ** We're mapping a revealed cell and we only care about the existence
      ** of black cells.  Bit numbering starts at the upper-right corner and
      ** goes around the cell clockwise, so 0x80 = directly north.
      */
      if (!this.Array[cell - MAP_CELL_W - 1]?.IsMapped) index |= 0x40 // In the left upper corner the original looks before the first cell.
      if (!this.Array[cell - MAP_CELL_W]!.IsMapped) index |= 0x80
      if (!this.Array[cell - MAP_CELL_W + 1]!.IsMapped) index |= 0x01
      if (!this.Array[cell - 1]!.IsMapped) index |= 0x20
      if (!this.Array[cell + 1]!.IsMapped) index |= 0x02
      if (!this.Array[cell + MAP_CELL_W - 1]!.IsMapped) index |= 0x10
      if (!this.Array[cell + MAP_CELL_W]!.IsMapped) index |= 0x08
      if (!this.Array[cell + MAP_CELL_W + 1]!.IsMapped) index |= 0x04

      value = _shadow[index]!
    }
    return value
  }

  /** Lifts the shroud from a cell for the player. Returns whether it was there. */
  Map_Cell(cell: number, house: HouseClass | null): boolean {
    const player = G.PlayerPtr!

    /*
    ** First check for the condition where we're spying on a house's radar
    ** facility, to see if his mapping is applicable to us.
    */
    if (house && house !== player) {
      if (house.RadarSpied & (1 << HousesType_Of(player))) house = player
      if (Session.Type === GAME_NORMAL && house.Is_Ally_House(player)) house = player
    }

    if (house !== player || !this.In_Radar(cell)) return false

    const cellptr = this.Array[cell]!

    /*
    **	Don't bother remapping this cell if it is already mapped.
    */
    if (cellptr.IsMapped) {
      if (!cellptr.IsVisible) {
        cellptr.Redraw_Objects()
      }
      return false
    }

    /*
    ** Mark the cell as being mapped. This must be done first because
    **	if the IsVisible flag must be set, then it might affect the
    **	adjacent cell processing.
    */
    cellptr.IsMapped = true
    cellptr.Redraw_Objects()
    if (this.Cell_Shadow(cell) === -1) {
      cellptr.IsVisible = true
    }

    /*
    **	Check out all adjacent cells to see if they need
    **	to be mapped as well. This is necessary because of the
    **	"unique" method of showing shadowed cells. Many combinations
    **	are not allowed, and to fix this, just map the cells until
    **	all is ok.
    */
    for (let dir = FACING_FIRST; dir < FACING_COUNT; dir++) {
      const c = Adjacent_Cell(cell, dir)
      const cptr = this.Array[c]!
      cptr.Redraw_Objects()

      if (c !== cell && !cptr.IsVisible) {
        const shadow = this.Cell_Shadow(c)

        if (shadow === -1) {
          if (!cptr.IsMapped) {
            this.Map_Cell(c, house)
          } else {
            cptr.IsVisible = true
          }
        } else {
          if (shadow !== -2 && !cptr.IsMapped) {
            this.Map_Cell(c, house)
          }
        }
      }
    }

    const tech = this.Array[cell]!.Cell_Techno()
    if (tech) {
      tech.Revealed(house)
    }
    return true
  }

  /** The pixel in the field where a coordinate is drawn. Returns false, and leaves `x` and `y` alone, when it is more than two cells beside the field. */
  Coord_To_Pixel(coord: number, x: Ref<number>, y: Ref<number>): boolean {
    if (coord) {
      const xtac = Pixel_To_Lepton(Lepton_To_Pixel(Coord_X(this.TacticalCoord)))
      let xoff = Pixel_To_Lepton(Lepton_To_Pixel(Coord_X(coord)))

      xoff = xoff + EDGE_ZONE - xtac
      if (xoff >>> 0 <= this.TacLeptonWidth + EDGE_ZONE * 2) {
        const ytac = Pixel_To_Lepton(Lepton_To_Pixel(Coord_Y(this.TacticalCoord)))
        let yoff = Pixel_To_Lepton(Lepton_To_Pixel(Coord_Y(coord)))

        yoff = yoff + EDGE_ZONE - ytac
        if (yoff >>> 0 <= this.TacLeptonHeight + EDGE_ZONE * 2) {
          x.Value = Lepton_To_Pixel(xoff) - CELL_PIXEL_W * 2
          y.Value = Lepton_To_Pixel(yoff) - CELL_PIXEL_H * 2
          return true
        }
      }
    }
    return false
  }

  /** Moves the ends of a line to the edge of the field. Returns false when the line is beside it. */
  Push_Onto_TacMap(source: Ref<number>, dest: Ref<number>): boolean {
    if (!source.Value || !dest.Value) return false

    let x1 = Coord_X(source.Value)
    let y1 = Coord_Y(source.Value)
    let x2 = Coord_X(dest.Value)
    let y2 = Coord_Y(dest.Value)
    const left = Coord_X(this.TacticalCoord)
    const right = Coord_X(this.TacticalCoord) + this.TacLeptonWidth
    const top = Coord_Y(this.TacticalCoord)
    const bottom = Coord_Y(this.TacticalCoord) + this.TacLeptonHeight

    if (x1 < left && x2 < left) return false
    if (x1 > right && x2 > right) return false
    if (y1 < top && y2 < top) return false
    if (y1 > bottom && y2 > bottom) return false

    x1 = Bound(x1, left, right)
    x2 = Bound(x2, left, right)
    y1 = Bound(y1, top, bottom)
    y2 = Bound(y2, top, bottom)

    source.Value = XY_Coord(x1, y1)
    dest.Value = XY_Coord(x2, y2)
    return true
  }

  Cell_Object(cell: number, x = 0, y = 0): ObjectClass | null {
    return this.Array[cell]!.Cell_Object(x, y)
  }

  /**
   * What drawing the field changes in the game's state: the view moves to where it was sent, and the marks for drawing are cleared. The picture itself is the
   * browser's. A click counts from the view, so orders depend on this.
   */
  override Draw_It(forced = false): void {
    super.Draw_It(forced)

    if (this.IsToRedraw_Display || forced) {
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

      /*
      **	Check for a movement of the tactical map.
      */
      const oldx = Lepton_To_Pixel(Coord_X(this.TacticalCoord)) - Lepton_To_Pixel(Coord_X(this.DesiredTacticalCoord))
      const oldy = Lepton_To_Pixel(Coord_Y(this.TacticalCoord)) - Lepton_To_Pixel(Coord_Y(this.DesiredTacticalCoord))
      if (oldx !== 0 || oldy !== 0) {
        if (Lepton_To_Pixel(this.TacLeptonWidth) - Math.abs(oldx) < 1) forced = true
        if (Lepton_To_Pixel(this.TacLeptonHeight) - Math.abs(oldy) < 1) forced = true

        /*
        **	Part of the old picture can stay. The placement cursor must not be in it.
        */
        if (!forced) {
          this.Set_Cursor_Pos(-1)
        }

        /*
        ** Record new map position for future reference.
        */
        G.ScenarioInit++
        this.Set_Tactical_Position(this.DesiredTacticalCoord)
        G.ScenarioInit--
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
      **	The objects are drawn here, layer by layer. ObjectClass::Render takes the mark off each.
      */
      for (let layer = LAYER_FIRST; layer < LAYER_COUNT; layer++) {
        for (const object of DisplayClass.Layer[layer]!.Objects) {
          if ((forced || object.IsToDisplay) && object.IsDown && !object.IsInLimbo) {
            object.IsToDisplay = false
          }
        }
      }

      /*
      **	Clear the redraw flags so that normal redraw flag setting can resume.
      */
      DisplayClass.CellRedraw.fill(0)
    }
  }

  Redraw_Icons(): void {
    throw new Untranslated('DisplayClass::Redraw_Icons')
  }

  Redraw_Shadow(): void {
    throw new Untranslated('DisplayClass::Redraw_Shadow')
  }

  /** The player's object after this one in the ground layer, or the first of them. */
  Next_Object(object: ObjectClass | null): ObjectClass | null {
    let firstobj: ObjectClass | null = null
    let foundmatch = false

    if (object === null) {
      foundmatch = true
    }
    const ground = DisplayClass.Layer[LAYER_GROUND]!
    for (let uindex = 0; uindex < ground.Count(); uindex++) {
      const obj = ground.Objects[uindex]!

      /*
      **	Verify that the object can be selected by and is owned by the player.
      */
      if (obj.Is_Players_Army()) {
        if (firstobj === null) firstobj = obj
        if (foundmatch) return obj
        if (object === obj) foundmatch = true
      }
    }
    return firstobj
  }

  /** The player's object before this one in the ground layer, or the last of them. */
  Prev_Object(object: ObjectClass | null): ObjectClass | null {
    let firstobj: ObjectClass | null = null
    let foundmatch = false

    if (object === null) {
      foundmatch = true
    }
    const ground = DisplayClass.Layer[LAYER_GROUND]!
    for (let uindex = ground.Count() - 1; uindex >= 0; uindex--) {
      const obj = ground.Objects[uindex]!

      /*
      **	Verify that the object can be selected by and is owned by the player.
      */
      if (obj.Is_Players_Army()) {
        if (firstobj === null) firstobj = obj
        if (foundmatch) return obj
        if (object === obj) foundmatch = true
      }
    }

    return firstobj
  }

  /** The coordinate under a pixel of the screen, or 0 beside the field. */
  Pixel_To_Coord(x: number, y: number): number {
    /*
    **	Normalize the pixel coordinates to be relative to the upper left corner
    **	of the tactical map. The coordinates are expressed in leptons.
    */
    x -= this.TacPixelX
    x = Pixel_To_Lepton(x)
    y -= this.TacPixelY
    y = Pixel_To_Lepton(y)

    /*
    **	If pixel coordinate is over the tactical map, then translate it into a coordinate
    **	value. If not, then just return with NULL.
    */
    if (x < this.TacLeptonWidth && y < this.TacLeptonHeight) {
      return Coord_Add(this.TacticalCoord, XY_Coord(x, y))
    }
    return 0
  }

  /**
   * The cell beyond the edge of the map where reinforcements appear. It is on the edge nearest to the waypoint or else to the cell. With neither it is
   * a random one on the side `dir`. When no cell of that edge will do, the first one that was looked at is the answer all the same.
   */
  Calculated_Cell(dir: number, waypoint = -1, cell = -1, loco: number = SPEED_FOOT, zonecheck = true, mzone: number = MZONE_NORMAL): number {
    let vert = false
    let horz = false
    let x = 0
    let y = 0
    let zone = -1 // Tentative zone for legality checking.

    /*
    **	Waypoint edge detection for ground based reinforcements that have a waypoint origin are
    **	determined by finding the closest map edge to the waypoint. Reinforcement location
    **	scanning starts from that position.
    */
    let trycell = -1
    if (waypoint !== -1) {
      trycell = Scen.Waypoint[waypoint]!
    }
    if (trycell === -1) {
      trycell = cell
    }

    /*
    **	If zone checking is requested, then find the correct zone to use.
    */
    if (zonecheck && trycell !== -1) {
      zone = this.Array[trycell]!.Zones[mzone]!
    }

    /*
    **	If the cell or waypoint specified as been detected as legal, then set up the map edge
    **	scanning values accordingly.
    */
    if (trycell !== -1) {
      x = Cell_X(trycell) - this.MapCellX
      x = Math.min(x, -Cell_X(trycell) + (this.MapCellX + this.MapCellWidth))

      y = Cell_Y(trycell) - this.MapCellY
      y = Math.min(y, -Cell_Y(trycell) + (this.MapCellY + this.MapCellHeight))

      if (x < y) {
        vert = true
        horz = false
        if (Cell_X(trycell) - this.MapCellX < ((this.MapCellWidth / 2) | 0)) {
          x = -1
        } else {
          x = this.MapCellWidth
        }
        y = Cell_Y(trycell) - this.MapCellY
      } else {
        vert = false
        horz = true
        if (Cell_Y(trycell) - this.MapCellY < ((this.MapCellHeight / 2) | 0)) {
          y = -1
        } else {
          y = this.MapCellHeight
        }
        x = Cell_X(trycell) - this.MapCellX
      }
    }

    /*
    **	If no map edge can be inferred from the waypoint, then go with the
    **	map edge specified by the edge parameter.
    */
    if (!vert && !horz) {
      switch (dir) {
        default:
        case SOURCE_NORTH:
          horz = true
          y = -1
          x = Random_Pick(0, this.MapCellWidth - 1)
          break

        case SOURCE_SOUTH:
          horz = true
          y = this.MapCellHeight
          x = Random_Pick(0, this.MapCellWidth - 1)
          break

        case SOURCE_EAST:
          vert = true
          x = this.MapCellWidth
          y = Random_Pick(0, this.MapCellHeight - 1)
          break

        case SOURCE_WEST:
          vert = true
          x = -1
          y = Random_Pick(0, this.MapCellHeight - 1)
          break
      }
    }

    /*
    **	Determine the default reinforcement cell if all else fails.
    */
    const punt = XY_Cell(x + this.MapCellX, y + this.MapCellY)

    /*
    **	Scan through the vertical and horizontal edges of the map looking for
    **	a relatively clear cell for object placement. The cell scanned is
    **	from the edge position specified by the X and Y variables.
    **
    **	An error of the original: x and y count from the edge of the map, but are compared
    **	with its place in the world. On a map that is narrower than its distance from the left
    **	(or lower than that from the top), the cell taken for the inner one lies further out.
    */
    if (vert) {
      const modifier = x > this.MapCellX ? -1 : 1

      for (let index = 0; index < this.MapCellHeight; index++) {
        const trycell = XY_Cell(x + this.MapCellX, ((y + index) % this.MapCellHeight) + this.MapCellY)

        if (this.Good_Reinforcement_Cell(trycell, As_CELL(trycell + modifier), loco, zone, mzone)) {
          return trycell
        }
      }
    }

    if (horz) {
      const modifier = y > this.MapCellY ? -MAP_CELL_W : MAP_CELL_W

      for (let index = 0; index < this.MapCellWidth; index++) {
        const trycell = XY_Cell(((x + index) % this.MapCellWidth) + this.MapCellX, y + this.MapCellY)

        if (this.Good_Reinforcement_Cell(trycell, As_CELL(trycell + modifier), loco, zone, mzone)) {
          return trycell
        }
      }
    }

    /*
    **	If there was no success in finding a suitable reinforcement edge cell, then return
    **	with the default 'punt' cell location.
    */
    return punt
  }

  Good_Reinforcement_Cell(outcell: number, incell: number, loco: number, zone: number, mzone: number): boolean {
    /*
    **	If the map edge location is not clear for object placement, then this is not
    **	a good cell for reinforcement purposes.
    */
    if (!this.Array[outcell]!.Is_Clear_To_Move(loco, false, false)) {
      return false
    }

    /*
    **	If it looks like the on-map cell cannot be driven on to, then return with
    **	the failure code.
    */
    if (!this.Array[incell]!.Is_Clear_To_Move(loco, false, false, zone, mzone)) {
      return false
    }

    /*
    **	If the reinforcement cell is already occupied, then return a failure code.
    */
    if (this.Array[outcell]!.Cell_Techno() !== null) {
      return false
    }
    if (this.Array[incell]!.Cell_Techno() !== null) return false

    /*
    **	All tests have passed, return with success code.
    */
    return true
  }

  /** Selects what the player has in a rectangle. The corners count from the corner of the field. */
  Select_These(coord1: number, coord2: number): void {
    const tcoord = this.TacticalCoord

    coord1 = Coord_Add(tcoord, coord1)
    coord2 = Coord_Add(tcoord, coord2)

    /*
    **	Ensure that coordinate number one represents the upper left corner
    **	and coordinate number two represents the lower right corner.
    */
    const x1 = Math.min(Coord_X(coord1), Coord_X(coord2))
    const x2 = Math.max(Coord_X(coord1), Coord_X(coord2))
    const y1 = Math.min(Coord_Y(coord1), Coord_Y(coord2))
    const y2 = Math.max(Coord_Y(coord1), Coord_Y(coord2))

    /*
    **	Sweep through all ground layer objects and select the ones within the
    **	bounding box.
    */
    Unselect_All()
    G.AllowVoice = true
    const ground = DisplayClass.Layer[LAYER_GROUND]!
    for (let index = 0; index < ground.Count(); index++) {
      const obj = ground.Objects[index]!
      const ocoord = obj.Center_Coord()
      const x = Coord_X(ocoord)
      const y = Coord_Y(ocoord)

      /*
      **	Only try to select objects that are owned by the player, are allowed to be
      **	selected, and are within the bounding box.
      */
      const hptr = HouseClass.As_Pointer(obj.Owner())
      if (
        hptr !== null && hptr.IsPlayerControl &&
        obj.Class_Of().IsSelectable &&
        obj.What_Am_I() !== RTTI_BUILDING &&
        x >= x1 && x <= x2 && y >= y1 && y <= y2
      ) {
        if (obj.Select()) {
          G.AllowVoice = false
        }
      }
    }

    /*
    **	Select any aircraft with the bounding box.
    */
    for (let air_index = 0; air_index < Aircraft.Count(); air_index++) {
      const aircraft = Aircraft.Ptr(air_index)
      const ocoord = aircraft.Center_Coord()
      const x = Coord_X(ocoord)
      const y = Coord_Y(ocoord)

      /*
      **	Only try to select objects that are owned by the player, are allowed to be
      **	selected, and are within the bounding box.
      */
      if (
        House_Of(aircraft).IsPlayerControl &&
        AircraftTypes.Raw_Ptr(aircraft.Class).IsSelectable &&
        !aircraft.IsSelected &&
        x >= x1 && x <= x2 && y >= y1 && y <= y2
      ) {
        if (aircraft.Select()) {
          G.AllowVoice = false
        }
      }
    }

    G.AllowVoice = true
  }

  /** Marks what lies under the frame of a selection to be drawn again. */
  Refresh_Band(): void {
    if (this.IsRubberBand) {
      const x1 = Math.min(this.BandX, this.NewX) + this.TacPixelX
      const y1 = Math.min(this.BandY, this.NewY) + this.TacPixelY
      const x2 = Math.max(this.BandX, this.NewX) + this.TacPixelX
      const y2 = Math.max(this.BandY, this.NewY) + this.TacPixelY

      const Redraw = (x: number, y: number): void => {
        const cell = this.Click_Cell_Calc(x, y)
        if (cell !== -1) this.Array[cell]!.Redraw_Objects()
      }

      const bottom = this.TacPixelY + Lepton_To_Pixel(this.TacLeptonHeight)
      for (let y = y1; y <= y2 + CELL_PIXEL_H; y += CELL_PIXEL_H) {
        Redraw(x1, Bound(y, 0, bottom))
        Redraw(x2, Bound(y, 0, bottom))
      }

      const right = this.TacPixelX + Lepton_To_Pixel(this.TacLeptonWidth)
      for (let x = x1; x <= x2 + CELL_PIXEL_W; x += CELL_PIXEL_W) {
        Redraw(Bound(x, 0, right), y1)
        Redraw(Bound(x, 0, right), y2)
      }

      /*
      **	Stretching the rubber band requires all objects to be redrawn.
      */
      Mark_Above_Ground()
    }
  }

  Mouse_Right_Press(): void {
    if (this.PendingObjectPtr && this.PendingObjectPtr.Is_Techno()) {
      this.PendingObjectPtr = null
      this.PendingObject = null
      this.PendingHouse = HOUSE_NONE
      this.Set_Cursor_Shape(null)
    } else {
      if (this.IsRepairMode) {
        this.IsRepairMode = false
      } else {
        if (this.IsSellMode) {
          this.IsSellMode = false
        } else {
          if (this.IsTargettingMode !== SPC_NONE) {
            this.IsTargettingMode = SPC_NONE
          } else {
            Unselect_All()
          }
        }
      }
    }

    // If it breaks... call 228.
    this.Set_Default_Mouse(MOUSE_NORMAL, Map.IsSmall)
  }

  /** The mouse is over the field and no button is down: sets the pointer and the help text. */
  Mouse_Left_Up(cell: number, shadow: boolean, object: ObjectClass | null, action: number, wsmall = false): void {
    const player = G.PlayerPtr!

    this.IsTentative = false

    let target: number = TARGET_NONE
    if (object !== null) {
      target = object.As_Target()
    } else {
      if (cell !== -1) {
        target = As_Target_Cell(cell)
      }
    }

    /*
    **	Don't allow selection of an object that is located in shadowed terrain.
    **	In fact, just show the normal move cursor in order to keep the shadowed
    **	terrain a mystery.
    */
    this.Set_Default_Mouse(shadow ? Mouse_Over_Shadow(action) : Mouse_Over_Clear(action, target), wsmall)

    /*
    **	Never display help text if the mouse is held over the radar map.
    */
    if (wsmall) {
      return
    }

    /*
    **	Give a generic help message when over shadow terrain.
    */
    if (shadow) {
      this.Help_Text(TXT_SHADOW)
    } else {
      /*
      **	If the mouse is held over objects on the map, then help text may
      **	pop up that tells what the object is. This call informs the help
      **	system of the text name for the object under the mouse.
      */
      if (object !== null) {
        let color: number

        /*
        **	Fetch the appropriate background color for help text.
        */
        if (player.Is_Ally_Object(object)) {
          color = GREEN
        } else {
          if (object.Owner() === HOUSE_NONE || object.Owner() === HOUSE_NEUTRAL) {
            color = LTGREY
          } else {
            color = PINK
          }
        }

        /*
        **	Fetch the name of the object. If it is an enemy object, then
        **	the exact identity is glossed over with a generic text.
        */
        let text = object.Full_Name()
        if (object.Is_Techno() && !(object.Class_Of() as TechnoTypeClass).IsNominal) {
          if (!House_Of(object as TechnoClass).Is_Ally_House(player)) {
            switch (object.What_Am_I()) {
              case RTTI_INFANTRY:
                text = TXT_ENEMY_SOLDIER
                break

              case RTTI_UNIT:
                text = TXT_ENEMY_VEHICLE
                break

              case RTTI_BUILDING:
                text = TXT_ENEMY_STRUCTURE
                break
            }
          }
        }

        if (object.What_Am_I() !== RTTI_TERRAIN) {
          this.Help_Text(text, -1, -1, color)
        } else {
          this.Help_Text(TXT_NONE)
        }
      } else {
        if (this.Array[cell]!.Land_Type() === LAND_TIBERIUM) {
          this.Help_Text(TXT_MINERALS)
        } else {
          this.Help_Text(TXT_NONE)
        }
      }
    }
  }

  /** The left button was released over the field. Most orders of the player start here. */
  Mouse_Left_Release(cell: number, x: number, y: number, object: ObjectClass | null, action: number, wsmall = false): void {
    const player = G.PlayerPtr!

    if (this.PendingObjectPtr) {
      /*
      **	Try to place the pending object onto the map.
      */
      if (this.ProximityCheck) {
        OutList.Add(EventClass_Rtti_Cell(EventClass_PLACE, this.PendingObjectPtr.What_Am_I(), As_CELL(cell + this.ZoneOffset)))
      } else {
        Speak(VOX_DEPLOY)
      }
    } else {
      if (this.IsRubberBand) {
        this.Refresh_Band()
        this.Select_These(XYP_Coord(this.BandX, this.BandY), XYP_Coord(x, y))

        this.Set_Default_Mouse(MOUSE_NORMAL, wsmall)
        this.IsRubberBand = false
        this.IsTentative = false
        Map.IsToRedraw_Display = true
        Map.Flag_To_Redraw(false)
      } else {
        /*
        **	Toggle the select state of the object.
        */
        if (action === ACTION_TOGGLE_SELECT) {
          if (!object || !CurrentObject.length || CurrentObject[0]!.Owner() !== HousesType_Of(player)) {
            action = ACTION_SELECT
          } else {
            if (object.IsSelected) {
              object.Unselect()
            } else {
              object.Select()
            }
          }
        }

        /*
        **	Selection of other object action.
        */
        if (action === ACTION_SELECT || (action === ACTION_NONE && object && object.Class_Of().IsSelectable && !object.IsSelected)) {
          Unselect_All()
          object!.Select()
          this.Set_Default_Mouse(MOUSE_NORMAL, wsmall)
        }

        /*
        **	If an action was detected as possible, then pass this action event
        **	to all selected objects.
        */
        if (action !== ACTION_NONE && action !== ACTION_SELECT) {
          /*
          **	Pass the action to all the selected objects. But first, redetermine
          **	what action that object should perform. This, seemingly redundant
          **	process, is necessary since multiple objects could be selected and each
          **	might perform a different action when the click occurs.
          */
          G.AllowVoice = true
          G.FormMove = false
          G.FormSpeed = SPEED_WHEEL
          G.FormMaxSpeed = MPH_LIGHT_SPEED

          if ((action === ACTION_MOVE || action === ACTION_NOMOVE) && CurrentObject.length) {
            /*
            ** Scan all units.  If any are selected that shouldn't be, or aren't
            ** selected but should be, then this is not a formation move.
            */
            let group = 254 // init to invalid group #

            if (CurrentObject[0]!.Is_Foot()) {
              group = (CurrentObject[0] as FootClass).Group
            }

            /*
            **	Presume this is a formation move unless something is detected
            **	that will prevent it.
            */
            G.FormMove = true

            /*
            **	First scan through all the selected units to make sure that they
            **	are all of the same team and have been assigned a particular formation
            */
            for (let index = 0; index < CurrentObject.length; index++) {
              const tobject = CurrentObject[index]!

              /*
              **	Only moveable (i.e., FootClass) objects can ever be in a formation
              **	so if a selected object isn't of a FootClass type then it can't be
              **	a formation move.
              */
              if (!tobject.Is_Foot()) {
                G.FormMove = false
                break
              }

              /*
              **	If the object is not part of the same team as the rest of the
              **	selected group, or it just plain has never been assigned a
              **	formation offset, then it can't be a formation move.
              */
              const foot = tobject as FootClass
              if (foot.Group !== group || (foot.XFormOffset | 0) === NO_FORMATION) {
                G.FormMove = false
                break
              }

              /*
              **	Determine the formation speed on the presumption that this
              **	will turn out to be a formation move.
              */
              G.FormMaxSpeed = foot.Techno_Type_Class()!.MaxSpeed
              G.FormSpeed = foot.Techno_Type_Class()!.Speed
            }

            /*
            **	Loop through all objects (that can theoretically be part of a team) and
            **	if there are any that are part of the currently selected team, but
            **	are not currently selected themselves, then this will force this move
            **	to NOT be a formation move.
            */
            if (G.FormMove) {
              const logic = Logic as unknown as LayerClass<ObjectClass> // Plain Logic will do once LogicClass has its base on main.
              for (let index = 0; index < logic.Count(); index++) {
                const obj = logic.Objects[index]!

                /*
                **	If the object is selected, then it has already been scanned
                **	by the previous loop.
                */
                if (obj.IsSelected) continue

                /*
                **	Only consider footclass objects.
                */
                if (!obj.Is_Foot()) continue

                const foot = obj as FootClass

                /*
                **	Only consider objects that are owned by the player.
                */
                if (!foot.IsOwnedByPlayer) continue

                /*
                **	If another member of this team has been discovered and
                **	it isn't selected, then the formation move cannot take
                **	place.
                */
                if (foot.Group === group) {
                  G.FormMove = false
                  break
                }
              }
            }
          }

          for (let index = 0; index < CurrentObject.length; index++) {
            const tobject = CurrentObject[index]!

            if (object !== null) {
              tobject.Active_Click_With_Actiontype_Object(tobject.What_Action_Object(object), object)
            } else {
              /*
              ** Trap for formation moves: if this unit is part of a
              ** formation (being part of a team qualifies) and they're
              ** told to move, adjust the target destination so they stay
              ** in formation when they arrive.
              */
              let newmove = cell
              if (action === ACTION_MOVE && tobject.Is_Foot()) {
                const foot = tobject as FootClass
                const oldisform = foot.IsFormationMove
                foot.IsFormationMove = G.FormMove
                if (G.FormMove && foot.Group !== 255) {
                  newmove = foot.Adjust_Dest(cell)
                }
                foot.IsFormationMove = oldisform
              }
              tobject.Active_Click_With_Actiontype_Cell(tobject.What_Action_Cell(cell), newmove)
            }
            G.AllowVoice = false
          }
          G.AllowVoice = true
          G.FormMove = false

          if (action === ACTION_REPAIR && object!.What_Am_I() === RTTI_BUILDING) {
            OutList.Add(EventClass_Target(EventClass_REPAIR, object!.As_Target()))
          }
          if (action === ACTION_SELL_UNIT && object) {
            switch (object.What_Am_I()) {
              case RTTI_AIRCRAFT:
              case RTTI_UNIT:
                OutList.Add(EventClass_Target(EventClass_SELL, object.As_Target()))
                break

              default:
                break
            }
          }
          if (action === ACTION_SELL) {
            if (object) {
              OutList.Add(EventClass_Target(EventClass_SELL, object.As_Target()))
            } else {
              OutList.Add(EventClass_Cell(EventClass_SELLCELL, cell))
            }
          }

          if (action === ACTION_NUKE_BOMB) {
            OutList.Add(EventClass_Int_Cell(EventClass_SPECIAL_PLACE, SPC_NUCLEAR_BOMB, cell))
          }

          if (action === ACTION_PARA_BOMB) {
            OutList.Add(EventClass_Int_Cell(EventClass_SPECIAL_PLACE, SPC_PARA_BOMB, cell))
          }
          if (action === ACTION_PARA_INFANTRY) {
            OutList.Add(EventClass_Int_Cell(EventClass_SPECIAL_PLACE, SPC_PARA_INFANTRY, cell))
          }
          if (action === ACTION_SPY_MISSION) {
            OutList.Add(EventClass_Int_Cell(EventClass_SPECIAL_PLACE, SPC_SPY_MISSION, cell))
          }
          if (action === ACTION_IRON_CURTAIN) {
            OutList.Add(EventClass_Int_Cell(EventClass_SPECIAL_PLACE, SPC_IRON_CURTAIN, cell))
          }
          if (action === ACTION_CHRONOSPHERE) {
            OutList.Add(EventClass_Int_Cell(EventClass_SPECIAL_PLACE, SPC_CHRONOSPHERE, cell))
          }
          if (action === ACTION_CHRONO2) {
            OutList.Add(EventClass_Int_Cell(EventClass_SPECIAL_PLACE, SPC_CHRONO2, cell))
          }
        }

        this.IsTentative = false
      }
    }
  }

  /** The left button went down: from here a frame may be drawn around objects. */
  Mouse_Left_Press(x: number, y: number): void {
    if (!this.IsRepairMode && !this.IsSellMode && this.IsTargettingMode === SPC_NONE && !this.PendingObject) {
      this.IsTentative = true
      this.BandX = x
      this.BandY = y
      this.NewX = x
      this.NewY = y
    }
  }

  Mouse_Left_Held(x: number, y: number): void {
    if (this.IsRubberBand) {
      if (x !== this.NewX || y !== this.NewY) {
        x = Bound(x, 0, Lepton_To_Pixel(this.TacLeptonWidth) - 1)
        y = Bound(y, 0, Lepton_To_Pixel(this.TacLeptonHeight) - 1)
        this.Refresh_Band()
        this.NewX = x
        this.NewY = y
        this.IsToRedraw_Display = true
        this.Flag_To_Redraw(false)
      }
    } else {
      /*
      **	If the mouse is still held down while a tentative extended select is possible, then
      **	check to see if the mouse has moved a sufficient distance in order to activate
      **	extended select mode.
      */
      if (this.IsTentative) {
        /*
        **	The mouse must have moved a minimum distance before rubber band mode can be
        **	initiated.
        */
        if (Math.abs(x - this.BandX) > 4 || Math.abs(y - this.BandY) > 4) {
          this.IsRubberBand = true
          x = Bound(x, 0, Lepton_To_Pixel(this.TacLeptonWidth) - 1)
          y = Bound(y, 0, Lepton_To_Pixel(this.TacLeptonHeight) - 1)
          this.NewX = x
          this.NewY = y
          this.IsToRedraw_Display = true
          this.Flag_To_Redraw(false)

          /*
          **	Stretching the rubber band requires all objects to be redrawn.
          */
          Mark_Above_Ground()
        }
      }
    }
  }

  /** Moves the view: at once while a mission is being set up, else when the field is next drawn. */
  Set_Tactical_Position(coord: number): void {
    /*
    **	Bound the desired location to fit the legal map edges.
    */
    const xx = { Value: Coord_X(coord) - Cell_To_Lepton(this.MapCellX) }
    const yy = { Value: Coord_Y(coord) - Cell_To_Lepton(this.MapCellY) }

    Confine_Rect(xx, yy, this.TacLeptonWidth, this.TacLeptonHeight, Cell_To_Lepton(this.MapCellWidth), Cell_To_Lepton(this.MapCellHeight))
    coord = XY_Coord(xx.Value + Cell_To_Lepton(this.MapCellX), yy.Value + Cell_To_Lepton(this.MapCellY))

    if (G.ScenarioInit) {
      this.TacticalCoord = coord
    }
    this.DesiredTacticalCoord = coord

    this.IsToRedraw_Display = true
    this.Flag_To_Redraw(false)
  }

  /** Puts the first view of a skirmish and its home waypoint over the middle of what the player has. */
  Compute_Start_Pos(): void {
    /*
    **	Find the summation cell-x & cell-y for all the player's units, infantry,
    **	and buildings.  Buildings are weighted so that they count 16 times more
    **	than units or infantry.
    */
    let x = 0
    let y = 0
    let num = 0
    for (let i = 0; i < Infantry.Count(); i++) {
      const infp = Infantry.Ptr(i)
      if (!infp.IsInLimbo && infp.IsOwnedByPlayer) {
        x += Coord_XCell(infp.Coord)
        y += Coord_YCell(infp.Coord)
        num++
      }
    }

    for (let i = 0; i < Units.Count(); i++) {
      const unitp = Units.Ptr(i)
      if (!unitp.IsInLimbo && unitp.IsOwnedByPlayer) {
        x += Coord_XCell(unitp.Coord)
        y += Coord_YCell(unitp.Coord)
        num++
      }
    }

    for (let i = 0; i < Buildings.Count(); i++) {
      const bldgp = Buildings.Ptr(i)
      if (!bldgp.IsInLimbo && bldgp.IsOwnedByPlayer) {
        x += Coord_XCell(bldgp.Coord) * 16
        y += Coord_YCell(bldgp.Coord) * 16
        num += 16
      }
    }

    for (let i = 0; i < Vessels.Count(); i++) {
      const bldgp = Vessels.Ptr(i)
      if (!bldgp.IsInLimbo && bldgp.IsOwnedByPlayer) {
        x += Coord_XCell(bldgp.Coord)
        y += Coord_YCell(bldgp.Coord)
        num++
      }
    }

    /*
    **	Divide each coord by 'num' to compute the average value
    */
    if (num > 0) {
      x = (x / num) | 0
    } else {
      x = 0
    }

    if (num > 0) {
      y = (y / num) | 0
    } else {
      y = 0
    }

    /*
    **	Tactical position is based on the cell of the upper left corner. Make adjustments
    **	and bound the calculated location to the map dimensions.
    */
    if (x < this.MapCellX + 5 * RESFACTOR) x = this.MapCellX + 5 * RESFACTOR
    if (y < this.MapCellY + 4 * RESFACTOR) y = this.MapCellY + 4 * RESFACTOR
    if (x > this.MapCellX + this.MapCellWidth - 5 * RESFACTOR) x = this.MapCellX + this.MapCellWidth - 5 * RESFACTOR
    if (y > this.MapCellY + this.MapCellHeight - 4 * RESFACTOR) y = this.MapCellY + this.MapCellHeight - 4 * RESFACTOR

    Scen.Views.fill(XY_Cell(x, y))
    Scen.Waypoint[WAYPT_HOME] = Scen.Views[0]!

    Map.Set_Tactical_Position(Coord_Whole(Cell_Coord(As_CELL(Scen.Views[0]! - MAP_CELL_W * 4 * RESFACTOR - 5 * RESFACTOR))))
  }

  /** 0 turns the sale of buildings off, 1 on, -1 to the other. */
  Sell_Mode_Control(control: number): void {
    let mode = this.IsSellMode
    switch (control) {
      case 0:
        mode = false
        break

      case -1:
        mode = !this.IsSellMode
        break

      case 1:
        mode = true
        break
    }

    if (mode !== this.IsSellMode && !this.PendingObject) {
      this.IsRepairMode = false
      if (mode && G.PlayerPtr!.BScan) {
        this.IsSellMode = true
        Unselect_All()
      } else {
        this.IsSellMode = false
        this.Revert_Mouse_Shape()
      }
    }
  }

  /** 0 turns the repair of buildings off, 1 on, -1 to the other. */
  Repair_Mode_Control(control: number): void {
    let mode = this.IsRepairMode
    switch (control) {
      case 0:
        mode = false
        break

      case -1:
        mode = !this.IsRepairMode
        break

      case 1:
        mode = true
        break
    }

    if (mode !== this.IsRepairMode && !this.PendingObject) {
      this.IsSellMode = false
      if (mode && G.PlayerPtr!.BScan) {
        this.IsRepairMode = true
        Unselect_All()
      } else {
        this.IsRepairMode = false
        this.Revert_Mouse_Shape()
      }
    }
  }

  /** Whether a cell can be seen in the field. */
  In_View(cell: number): boolean {
    if (cell & 0xC000) return false

    const coord = Coord_Whole(Cell_Coord(cell))
    const tcoord = Coord_Whole(this.TacticalCoord)

    if ((Coord_X(coord) - Coord_X(tcoord)) >>> 0 > this.TacLeptonWidth + CELL_LEPTON_W - 1) return false
    if ((Coord_Y(coord) - Coord_Y(tcoord)) >>> 0 > this.TacLeptonHeight + CELL_LEPTON_H - 1) return false
    return true
  }

  /** The nearest of the five places of a cell that is free, or with `any` the nearest of them. */
  Closest_Free_Spot(coord: number, any = false): number {
    if (coord & HIGH_COORD_MASK) {
      return 0x00800080
    }
    return Map.Array[Coord_Cell(coord)]!.Closest_Free_Spot(coord, any)
  }

  Is_Spot_Free(coord: number): boolean {
    if (coord & HIGH_COORD_MASK) {
      return true
    }
    return Map.Array[Coord_Cell(coord)]!.Is_Spot_Free(CellClass.Spot_Index(coord))
  }

  /** Centers the view on a coordinate, or without one on the middle of what is selected. */
  Center_Map(center = 0): void {
    let x = 0
    let y = 0
    let centerit = false

    if (CurrentObject.length) {
      for (let index = 0; index < CurrentObject.length; index++) {
        const coord = CurrentObject[index]!.Center_Coord()

        x += Coord_X(coord)
        y += Coord_Y(coord)
      }

      x = (x / CurrentObject.length) | 0
      y = (y / CurrentObject.length) | 0
      centerit = true
    }

    if (center !== 0) {
      x = Coord_X(center)
      y = Coord_Y(center)
      centerit = true
    }

    if (centerit) {
      x = x - ((this.TacLeptonWidth / 2) | 0)
      if (x < Cell_To_Lepton(this.MapCellX)) x = Cell_To_Lepton(this.MapCellX)

      y = y - ((this.TacLeptonHeight / 2) | 0)
      if (y < Cell_To_Lepton(this.MapCellY)) y = Cell_To_Lepton(this.MapCellY)

      this.Set_Tactical_Position(XY_Coord(x, y))
    }
  }

  /** The shroud creeps back by one cell, except where the player looks. */
  Encroach_Shadow(): void {
    for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
      if (!this.In_Radar(cell)) continue

      const cellptr = this.Array[cell]!
      if (cellptr.IsVisible || !cellptr.IsMapped) continue

      cellptr.IsToShroud = true
    }

    /*
    **	Mark all shadow edge cells to be fully shrouded. All adjacent mapped
    **	cell should become partially shrouded.
    */
    for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
      if (!this.In_Radar(cell)) continue

      if (this.Array[cell]!.IsToShroud) {
        this.Array[cell]!.IsToShroud = false
        this.Shroud_Cell(cell)
      }
    }

    this.All_To_Look()

    this.Flag_To_Redraw(true)
  }

  Shroud_Cell(cell: number): void {
    const player = G.PlayerPtr!
    if (player.IsGPSActive) {
      /*
      **	The cell can be off the map here. The C++ then reads what lies beside the cells, and returns either way.
      */
      if ((this.Array[cell]?.Jammed ?? 0) & (1 << HousesType_Of(player))) {
        return
      }
    }
    if (!this.In_Radar(cell)) return

    const cellptr = this.Array[cell]!
    if (cellptr.IsMapped) {
      cellptr.IsMapped = false
      cellptr.IsVisible = false
      cellptr.Redraw_Objects()

      /*
      **	Check adjacent cells. There might be some weird combination of
      **	shrouded cells such that more cells must be shrouded in order for
      **	this to work.
      */
      for (let dir = FACING_FIRST; dir < FACING_COUNT; dir++) {
        const c = Adjacent_Cell(cell, dir)
        const cptr = this.Array[c]!

        /*
        **	If this adjacent cell must be completely shrouded as a result
        **	of the map change, yet it isn't already shrouded, then recursively
        **	shroud that cell.
        */
        if (c !== cell) {
          cptr.IsVisible = false
        }

        /*
        **	Always redraw the cell because, more than likely, the shroud
        **	edge will change shape because of the map change.
        */
        cptr.Redraw_Objects()
      }
    }
  }

  /** Reads the map of a mission. The triggers must have been read before. */
  Read_INI(ini: CCINIClass): void {
    /*
    **	Read the map dimensions.
    */
    const name = 'Map'
    const x = ini.Get_Int(name, 'X', 1)
    const y = ini.Get_Int(name, 'Y', 1)
    const w = ini.Get_Int(name, 'Width', MAP_CELL_W - 2)
    const h = ini.Get_Int(name, 'Height', MAP_CELL_H - 2)

    this.Set_Map_Dimensions(x, y, w, h)

    /*
    **	The theater is determined at this point. There is specific data that
    **	is custom to this data. Load the custom data (as it related to terrain)
    **	at this point.
    */
    Scen.Theater = ini.Get_TheaterType(name, 'Theater', THEATER_TEMPERATE)

    /*
    **	For another theater than the last, the C++ also empties the memory for drawn shapes here (Reset_Theater_Shapes).
    */

    /*
    **	Now that the theater is known, init the entire map hierarchy
    */
    this.Init(Scen.Theater)

    /*
    **	Special initializations occur when the theater is known.
    */
    TerrainTypeClass.Init(Scen.Theater)
    TemplateTypeClass.Init(Scen.Theater)
    OverlayTypeClass.Init(Scen.Theater)
    UnitTypeClass.Init(Scen.Theater)
    InfantryTypeClass.Init(Scen.Theater)
    BuildingTypeClass.Init(Scen.Theater)
    BulletTypeClass.Init(Scen.Theater)
    AnimTypeClass.Init(Scen.Theater)
    AircraftTypeClass.Init(Scen.Theater)
    VesselTypeClass.Init(Scen.Theater)
    SmudgeTypeClass.Init(Scen.Theater)

    /*
    **	Read the Waypoint entries.
    */
    for (let i = 0; i < WAYPT_COUNT; i++) {
      Scen.Waypoint[i] = ini.Get_Int('Waypoints', `${i}`, -1)

      if (Scen.Waypoint[i] !== -1) {
        this.Array[Scen.Waypoint[i]!]!.IsWaypoint = true
      }
    }

    /*
    **	Set the starting position (do this after Init(), which clears the cells'
    **	IsWaypoint flags).
    */
    if (Scen.Waypoint[WAYPT_HOME] === -1) {
      Scen.Waypoint[WAYPT_HOME] = XY_Cell(this.MapCellX + 5 * RESFACTOR, this.MapCellY + 4 * RESFACTOR)
    }

    Scen.Views.fill(Scen.Waypoint[WAYPT_HOME]!)
    this.Set_Tactical_Position(Cell_Coord(As_CELL(Scen.Waypoint[WAYPT_HOME]! - MAP_CELL_W * 4 * RESFACTOR - 5 * RESFACTOR)))

    /*
    **	Loop through all CellTrigger entries.
    */
    const len = ini.Entry_Count('CellTriggers')
    for (let index = 0; index < len; index++) {
      /*
      **	Get a cell trigger and cell assignment.
      */
      const cellentry = ini.Get_Entry('CellTriggers', index)!
      const tp = ini.Get_TriggerType('CellTriggers', cellentry)
      const cell = As_CELL(Number.parseInt(cellentry, 10) || 0)

      if (tp !== null && this.Array[cell]!.Trigger === -1) {
        const tt = Find_Or_Make(tp)
        if (tt) {
          tt.AttachCount++
          tt.Cell = cell
          this.Array[cell]!.Trigger = Triggers.ID(tt)
        }
      }
    }

    /*
    **	Read the map template data.
    */
    const staging_buffer = new Uint8Array(32000)
    const size = ini.Get_UUBlock('MapPack', staging_buffer)
    const map = Map as unknown as { Read_Binary(straw: BufferStraw): boolean } // Plain Map will do once map.ts is on main.
    map.Read_Binary(new BufferStraw(staging_buffer.subarray(0, size)))

    G.LastTheater = Scen.Theater
  }

  /** Every object of the player looks around again, and with IsAllyReveal every building of an ally. */
  All_To_Look(units_only = false): void {
    const ground = DisplayClass.Layer[LAYER_GROUND]!
    for (let index = 0; index < ground.Count(); index++) {
      const object = ground.Objects[index]!
      if (object.Is_Techno()) {
        const tech = object as TechnoClass

        if (tech.What_Am_I() === RTTI_BUILDING && units_only) continue

        const house = House_Of(tech)
        if (house.IsPlayerControl) {
          if (tech.IsDiscoveredByPlayer) {
            object.Look()
          }
        } else {
          if (tech.What_Am_I() === RTTI_BUILDING && Rule.IsAllyReveal && house.Is_Ally_House(G.PlayerPtr)) {
            tech.Look()
          }
        }
      }
    }
  }

  /** All_To_Look for what can see something within `distance` leptons around `center`. */
  Constrained_Look(center: number, distance: number): void {
    const ground = DisplayClass.Layer[LAYER_GROUND]!
    for (let index = 0; index < ground.Count(); index++) {
      const object = ground.Objects[index]!
      if (object.Is_Techno()) {
        const tech = object as TechnoClass
        const Is_Near = (): boolean => Distance(tech.Center_Coord(), center) <= tech.Techno_Type_Class()!.SightRange * CELL_LEPTON_W + distance

        const house = House_Of(tech)
        if (house.IsPlayerControl) {
          if (tech.IsDiscoveredByPlayer && Is_Near()) {
            object.Look()
          }
        } else {
          if (tech.What_Am_I() === RTTI_BUILDING && Rule.IsAllyReveal && house.Is_Ally_House(G.PlayerPtr) && Is_Near()) {
            tech.Look()
          }
        }
      }
    }
  }

  Flag_Cell(cell: number): void {
    this.Flag_To_Redraw(false)
    this.IsToRedraw_Display = true
    DisplayClass.CellRedraw[cell] = 1
  }
}

/** Everything that flies has to be drawn again. */
function Mark_Above_Ground(): void {
  for (const layer of [LAYER_TOP, LAYER_AIR]) {
    const { Objects } = DisplayClass.Layer[layer]!
    for (let index = 0; index < Objects.length; index++) {
      Objects[index]!.Mark(MARK_CHANGE)
    }
  }
}
