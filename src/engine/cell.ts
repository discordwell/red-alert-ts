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

// Translated to TypeScript and changed: CELL.CPP and its header.

import {
  AIRCRAFT_COUNT, ANIM_FBALL1, ANIM_NAPALM3, ANIM_NONE, AdjacentCell, AnimClass, As_Target_Cell, BuildingClass, BuildingTypeClass, BuildingTypes, Cell_Coord, Cell_X, Cell_Y,
  CRATE_ARMOR, CRATE_CLOAK, CRATE_COUNT, CRATE_DARKNESS, CRATE_EXPLOSION, CRATE_FIREPOWER, CRATE_FIRST, CRATE_HEAL_BASE, CRATE_ICBM, CRATE_INVULN, CRATE_MONEY,
  CRATE_NAPALM, CRATE_PARA_BOMB, CRATE_REVEAL, CRATE_SONAR, CRATE_SPEED, CRATE_SQUAD, CRATE_TIMEQUAKE, CRATE_UNIT, CRATE_VORTEX, ChronalVortex, Coord_Add,
  Coord_Fraction, Coord_Mid, Coord_Scatter, Coord_Whole, Coord_X, Coord_Y, CrateAnims, CrateData, CrateShares, Detach_This_From_All, DisplayClass, Distance, Explosion_Damage,
  FACING_COUNT, FACING_E, FACING_FIRST, FACING_N, FACING_NONE, FACING_NW, FACING_S, FACING_W, Fixed_Times, FootClass, G, GAME_INTERNET, GAME_NORMAL, Ground,
  HOUSE_COUNT, HOUSE_FIRST, HOUSE_MULTI1, HOUSE_NONE, HouseClass, HouseTypes, Houses, INFANTRY_COUNT, INFANTRY_E1, INFANTRY_E2, INFANTRY_E3, INFANTRY_RENOVATOR,
  InfantryClass, InfantryTypeClass, Int_Times_Fixed, Inverse, LAND_CLEAR, LAND_ROCK, LAND_TIBERIUM, LAYER_GROUND, Logic, MAP_CELL_TOTAL, MARK_CHANGE,
  MZONEF_CRUSHER, MZONEF_NORMAL, MZONE_COUNT, MZONE_CRUSHER, MZONE_DESTROYER, MZONE_NORMAL, Map, OVERLAY_BARBWIRE_WALL, OVERLAY_BRICK_WALL,
  OVERLAY_CYCLONE_WALL, OVERLAY_FENCE, OVERLAY_GEMS1, OVERLAY_GEMS2, OVERLAY_GEMS3, OVERLAY_GEMS4, OVERLAY_GOLD1, OVERLAY_GOLD2, OVERLAY_GOLD3, OVERLAY_GOLD4,
  OVERLAY_NONE, OVERLAY_SANDBAG_WALL, OVERLAY_STEEL_CRATE, OVERLAY_WATER_CRATE, OVERLAY_WOOD_CRATE, ObjectClass, OverlayClass, OverlayTypeClass, Overlays,
  Pixel_To_Lepton, RTTI_AIRCRAFT, RTTI_BUILDING, RTTI_CELL, RTTI_INFANTRY, RTTI_SPECIAL, RTTI_TERRAIN, RTTI_UNIT, RTTI_VESSEL, Random_Pick, Rule,
  SMUDGE_NONE, SPC_NUCLEAR_BOMB, SPC_PARA_BOMB, SPC_SONAR_PULSE, SPEED_NONE, SPEED_TRACK, SPEED_WINGED, STRUCTF_CONST, STRUCTF_REFINERY, STRUCT_COUNT,
  STRUCT_POWER, STRUCT_REFINERY, Score, Session, SmudgeTypeClass, Sound_Effect_Coordinate, Speak, StoppingCoordAbs, TEMPLATE_BRIDGE1, TEMPLATE_BRIDGE1D,
  TEMPLATE_BRIDGE1H, TEMPLATE_BRIDGE2, TEMPLATE_BRIDGE2D, TEMPLATE_BRIDGE2H, TEMPLATE_BRIDGE_1A, TEMPLATE_BRIDGE_1B, TEMPLATE_BRIDGE_2A, TEMPLATE_BRIDGE_2B,
  TEMPLATE_BRIDGE_3A, TEMPLATE_BRIDGE_3B, TEMPLATE_BRIDGE_3C, TEMPLATE_BRIDGE_3D, TEMPLATE_BRIDGE_3E, TEMPLATE_BRIDGE_3F, TEMPLATE_CLEAR1, TEMPLATE_NONE,
  THEATER_INTERIOR, TICKS_PER_MINUTE, TIMER_MINUTE, TechnoClass, TemplateTypeClass, TerrainClass, UNITF_HARVESTER, UNITF_MCV, UNIT_COUNT, UNIT_FIRST,
  UNIT_HARVESTER, UNIT_MCV, UNIT_NONE, UNIT_RA_COUNT, UnitClass, UnitTypeClass, UnitTypes, Untranslated, VESSEL_COUNT, VOC_HEAL, VOC_TESLA_ZAP,
  VOX_UPGRADE_ARMOR, VOX_UPGRADE_FIREPOWER, VOX_UPGRADE_SPEED, VesselClass, WARHEAD_FIRE, WARHEAD_HE, XY_Coord, fixed,
  type CCPtr, type LayerClass,
} from './all.ts'

// The bits of Flag, the C++ union with `Occupy`. Bits 0 to 4 are the five places for infantry: center, NW, NE, SW, SE.
const OCCUPY_VEHICLE = 0x20 // Reserved for vehicle occupation.
const OCCUPY_MONOLITH = 0x40 // Some immovable blockage is in cell.
const OCCUPY_BUILDING = 0x80 // A building of some type (usually blocks movement).

/** Beside the cell in the four directions of a wall, and the cell itself last. */
const _offsets: readonly number[] = [FACING_N, FACING_E, FACING_S, FACING_W, FACING_NONE]

/** By the place asked for: the other places, the closest first. For the center all are equally far, and _alternate mixes them up. */
const _sequence: readonly (readonly number[])[] = [[1, 2, 3, 4], [0, 2, 3, 4], [0, 1, 4, 3], [0, 1, 4, 2], [0, 2, 3, 1]]
const _alternate: readonly (readonly number[])[] = [[1, 2, 3, 4], [2, 3, 4, 1], [3, 4, 1, 2], [4, 1, 2, 3]]

/** How thick gold and gems lie, by the number of cells around with ore. */
const _adj: readonly number[] = [0, 1, 3, 4, 6, 7, 8, 10, 11]
const _adjgem: readonly number[] = [0, 0, 0, 1, 1, 1, 2, 2, 2]

/** Who is in a squad out of a crate. */
const _inf: readonly number[] = [INFANTRY_E1, INFANTRY_E1, INFANTRY_E1, INFANTRY_E1, INFANTRY_E1, INFANTRY_E1, INFANTRY_E2, INFANTRY_E3, INFANTRY_RENOVATOR]


/** One cell of the map. */
export class CellClass {
  ID: number
  IsPlot: boolean = false
  IsCursorHere: boolean = false
  IsMapped: boolean = false
  IsVisible: boolean = false
  IsWaypoint: boolean = false
  IsRadarCursor: boolean = false
  IsFlagged: boolean = false
  IsToShroud: boolean = false
  Zones: Uint8Array = new Uint8Array(MZONE_COUNT)
  Jammed: number = 0
  Trigger: CCPtr = -1
  TType: number = TEMPLATE_NONE
  TIcon: number = 0
  Overlay: number = OVERLAY_NONE
  OverlayData: number = 0 // 8 bits without a sign.
  Smudge: number = SMUDGE_NONE
  SmudgeData: number = 0
  Owner: number = HOUSE_NONE
  InfType: number = HOUSE_NONE
  OccupierPtr: ObjectClass | null = null
  Overlapper: (ObjectClass | null)[] = [null, null, null, null, null, null]
  /** The C++ `Flag.Composite`: 8 bits, one for each part of the cell that is taken or soon will be. */
  Flag: number = 0
  Land: number = LAND_CLEAR

  /** The C++ asks the map for the number of its place. Here whoever makes the cells gives it. */
  constructor(id: number = 0) {
    this.ID = id
  }

  What_Am_I(): number {
    return RTTI_CELL
  }

  Cell_Number(): number {
    return this.ID
  }

  Free_Spot(): number {
    return this.Closest_Free_Spot(this.Cell_Coord())
  }

  Land_Type(): number {
    return this.Land
  }

  Cell_Occupier(): ObjectClass | null {
    return this.OccupierPtr
  }

  As_Target(): number {
    return As_Target_Cell(this.Cell_Number())
  }

  Is_Spot_Free(spot_index: number): boolean {
    return !(this.Flag & (1 << spot_index))
  }

  Cell_Color(_override: boolean = false): number {
    throw new Untranslated('CellClass::Cell_Color')
  }

  /** The techno object in this cell that is closest to the pixel given, counted from the corner of the cell. */
  Cell_Techno(x: number = 0, y: number = 0): TechnoClass | null {
    let close: TechnoClass | null = null
    let distance = 0 // Recorded closest distance.

    /*
    **	Create a coordinate value that represent the pixel location within the cell. This is
    **	actually the lower significant bits (leptons) of a regular coordinate value.
    */
    const click = XY_Coord(Pixel_To_Lepton(x), Pixel_To_Lepton(y))

    let object = this.Cell_Occupier()
    while (object !== null) {
      if (object.Is_Techno()) {
        const coord = Coord_Fraction(object.Center_Coord())
        const dist = Distance(coord, click)
        if (close === null || dist < distance) {
          close = object as TechnoClass
          distance = dist
        }
      }
      object = object.Next
    }
    return close
  }

  Cell_Find_Object(rtti: number): ObjectClass | null {
    let object = this.Cell_Occupier()

    while (object !== null) {
      if (object.What_Am_I() === rtti) {
        return object
      }
      object = object.Next
    }
    return null
  }

  Cell_Building(): BuildingClass | null {
    return this.Cell_Find_Object(RTTI_BUILDING) as BuildingClass | null
  }

  Cell_Terrain(): TerrainClass | null {
    return this.Cell_Find_Object(RTTI_TERRAIN) as TerrainClass | null
  }

  Cell_Object(x: number = 0, y: number = 0): ObjectClass | null {
    /*
    **	Hack so that aircraft landed on helipads can still be selected if directly
    **	clicked on.
    */
    let ptr = this.Cell_Find_Object(RTTI_AIRCRAFT)
    if (ptr !== null) {
      return ptr
    }

    ptr = this.Cell_Techno(x, y)
    if (ptr !== null) {
      return ptr
    }
    return this.Cell_Terrain()
  }

  Redraw_Objects(forced: boolean = false): void {
    const cell = this.Cell_Number()

    if (Map.In_View(cell) && (forced || !Map.Is_Cell_Flagged(cell))) {
      /*
      **	Flag the icon to be redrawn.
      */
      Map.Flag_Cell(cell)

      /*
      **	Flag the main object in the cell to be redrawn.
      */
      let optr = this.Cell_Occupier()
      while (optr !== null && optr.IsActive) {
        optr.Mark(MARK_CHANGE)
        if (optr.Next !== null && !optr.Next.IsActive) {
          optr.Next = null
        }
        optr = optr.Next
      }

      /*
      **	Flag any overlapping object in this cell to be redrawn.
      */
      for (let index = 0; index < this.Overlapper.length; index++) {
        const overlapper = this.Overlapper[index]!
        if (overlapper !== null) {
          if (!overlapper.IsActive) {
            this.Overlapper[index] = null
          } else {
            overlapper.Mark(MARK_CHANGE)
          }
        }
      }
    }
  }

  Is_Clear_To_Build(loco: number = SPEED_TRACK): boolean {
    /*
    **	During scenario initialization, passability is always guaranteed.
    */
    if (G.ScenarioInit) return true

    /*
    **	If there is an object there, then don't allow building.
    */
    if (this.Cell_Object() !== null) {
      return false
    }

    /*
    **	Prevents a building from being placed over a flag object.
    */
    if (this.IsFlagged) {
      return false
    }

    /*
    **	Walls are always considered to block the terrain for general passability
    **	purposes. In normal game mode, all overlays are not buildable.
    */
    if (this.Overlay !== OVERLAY_NONE) {
      return false
    }

    /*
    **	Building over a bib is not allowed.
    */
    if (this.Smudge !== SMUDGE_NONE && SmudgeTypeClass.As_Reference(this.Smudge).IsBib) {
      return false
    }

    /*
    **	Building on certain kinds of terrain is prohibited -- bridges in particular.
    **	If the locomotion type is SPEED_NONE, then this check is presumed to be
    **	for the purposes of building.
    */
    if (loco === SPEED_NONE) {
      if (this.Is_Bridge_Here()) {
        return false
      }

      return Ground[this.Land_Type()]!.Build
    } else {
      if (Ground[this.Land_Type()]!.Cost[loco]! === 0) {
        return false
      }
      return true
    }
  }

  /** Determines the land type anew from the overlay and the template. */
  Recalc_Attributes(): void {
    /*
    **	Special override for interior terrain set so that a non-template or a clear template
    **	is equivalent to impassable rock.
    */
    if (G.LastTheater === THEATER_INTERIOR) {
      if (this.TType === TEMPLATE_NONE || this.TType === TEMPLATE_CLEAR1) {
        this.Land = LAND_ROCK
        return
      }
    }

    /*
    **	Check for wall effects.
    */
    if (this.Overlay !== OVERLAY_NONE) {
      this.Land = OverlayTypeClass.As_Reference(this.Overlay).Land
      if (this.Land !== LAND_CLEAR) return
    }

    /*
    **	If there is a template associated with this cell, then fetch the
    **	land type given the template type and icon number.
    */
    if (this.TType !== TEMPLATE_NONE && this.TType !== 255) {
      this.Land = TemplateTypeClass.As_Reference(this.TType).Land_Type(this.TIcon)
      return
    }

    /*
    **	No template is the same as clear terrain.
    */
    this.Land = LAND_CLEAR
  }

  Occupy_Down(object: ObjectClass | null): void {
    if (object === null) return

    /*
    **	Always add buildings to the end of the occupation chain. This is necessary because
    **	the occupation chain is a single list even though buildings occupy more than one
    **	cell. If more than one building is allowed to occupy the same cell, then this chain
    **	logic will fail.
    */
    if (object.What_Am_I() === RTTI_BUILDING && this.Cell_Occupier() !== null) {
      let optr = this.Cell_Occupier()!
      while (optr.Next !== null) {
        optr = optr.Next
      }
      optr.Next = object
      object.Next = null
    } else {
      object.Next = this.Cell_Occupier()
      this.OccupierPtr = object
    }
    Map.Radar_Pixel(this.Cell_Number())

    /*
    **	If being placed down on a visible square, then flag this
    **	techno object as being revealed to the player.
    */
    if (this.IsMapped || Session.Type !== GAME_NORMAL) {
      object.Revealed(G.PlayerPtr)
    }

    /*
    **	Special occupy bit set.
    */
    switch (object.What_Am_I()) {
      case RTTI_BUILDING:
        this.Flag |= OCCUPY_BUILDING
        break

      case RTTI_VESSEL:
      case RTTI_AIRCRAFT:
      case RTTI_UNIT:
        this.Flag |= OCCUPY_VEHICLE
        break

      case RTTI_TERRAIN:
        this.Flag |= OCCUPY_MONOLITH
        break

      default:
        break
    }
  }

  Occupy_Up(object: ObjectClass | null): void {
    if (object === null) return

    let optr = this.Cell_Occupier() // Working pointer to the objects in the chain.

    if (optr === object) {
      this.OccupierPtr = object.Next
      object.Next = null
    } else {
      while (optr !== null) {
        if (optr.Next === object) {
          optr.Next = object.Next
          object.Next = null
          break
        }
        optr = optr.Next
      }
    }
    Map.Radar_Pixel(this.Cell_Number())

    /*
    **	Special occupy bit clear.
    */
    switch (object.What_Am_I()) {
      case RTTI_BUILDING:
        this.Flag &= ~OCCUPY_BUILDING
        break

      case RTTI_VESSEL:
      case RTTI_AIRCRAFT:
      case RTTI_UNIT:
        this.Flag &= ~OCCUPY_VEHICLE
        break

      case RTTI_TERRAIN:
        this.Flag &= ~OCCUPY_MONOLITH
        break

      default:
        break
    }
  }

  Overlap_Down(object: ObjectClass | null): void {
    let ptr = -1

    if (object === null) return

    for (let index = 0; index < this.Overlapper.length; index++) {
      if (this.Overlapper[index] === object) return
      if (this.Overlapper[index] === null) ptr = index // The last free one is taken.
    }

    /*
    **	Buildings must ALWAYS succeed in marking the cell as overlapped. Bump somebody
    **	else out in this case.
    */
    if (ptr === -1 && object.What_Am_I() === RTTI_BUILDING) {
      for (let index = 0; index < this.Overlapper.length; index++) {
        const rtti = this.Overlapper[index]!.What_Am_I()
        if (rtti !== RTTI_BUILDING && rtti !== RTTI_TERRAIN) {
          this.Overlapper[index] = object
          break
        }
      }
    }
    if (ptr !== -1) this.Overlapper[ptr] = object

    /*
    **	If being placed down on a visible square, then flag this
    **	techno object as being revealed to the player.
    */
    if (this.IsMapped) {
      object.Revealed(G.PlayerPtr)
    }
  }

  Overlap_Up(object: ObjectClass | null): void {
    for (let index = 0; index < this.Overlapper.length; index++) {
      if (this.Overlapper[index] === object) {
        this.Overlapper[index] = null
        break
      }
    }
  }

  Cell_Unit(): UnitClass | null {
    return this.Cell_Find_Object(RTTI_UNIT) as UnitClass | null
  }

  Cell_Vessel(): VesselClass | null {
    return this.Cell_Find_Object(RTTI_VESSEL) as VesselClass | null
  }

  Cell_Infantry(): InfantryClass | null {
    return this.Cell_Find_Object(RTTI_INFANTRY) as InfantryClass | null
  }

  Draw_It(_x: number, _y: number, _objects: boolean = false): void {
    throw new Untranslated('CellClass::Draw_It')
  }

  /** The original's body is switched off: there is no concrete in this game. */
  Concrete_Calc(): void {}

  /** Joins the walls in this cell and the four beside it to their neighbours, and removes a wall stage that has no picture. */
  Wall_Update(): void {
    for (const offset of _offsets) {
      const newcell = this.Adjacent_Cell(offset)

      if (newcell.Overlay !== OVERLAY_NONE && OverlayTypeClass.As_Reference(newcell.Overlay).IsWall) {
        let icon = 0

        /*
        **	Build the icon number according to walls located in the adjacent
        **	cells.
        */
        for (let i = 0; i < 4; i++) {
          if (newcell.Adjacent_Cell(_offsets[i]!).Overlay === newcell.Overlay) {
            icon |= 1 << i
          }
        }
        newcell.OverlayData = (newcell.OverlayData & 0xF0) | icon

        /*
        **	Handle special cases for the incomplete damaged wall sets. If a damage stage
        **	is calculated, but there is no artwork for it, then consider the wall to be
        **	completely destroyed.
        */
        if (newcell.Overlay === OVERLAY_BRICK_WALL && newcell.OverlayData === 48) {
          newcell.Overlay = OVERLAY_NONE
          newcell.OverlayData = 0
          Detach_This_From_All(As_Target_Cell(newcell.Cell_Number()), true)
        }
        if (newcell.Overlay === OVERLAY_SANDBAG_WALL && newcell.OverlayData === 16) {
          newcell.Overlay = OVERLAY_NONE
          newcell.OverlayData = 0
          Detach_This_From_All(As_Target_Cell(newcell.Cell_Number()), true)
        }
        if (newcell.Overlay === OVERLAY_CYCLONE_WALL && newcell.OverlayData === 32) {
          newcell.Overlay = OVERLAY_NONE
          newcell.OverlayData = 0
          Detach_This_From_All(As_Target_Cell(newcell.Cell_Number()), true)
        }
        if (newcell.Overlay === OVERLAY_FENCE && (newcell.OverlayData === 16 || newcell.OverlayData === 32)) {
          newcell.Overlay = OVERLAY_NONE
          newcell.OverlayData = 0
          Detach_This_From_All(As_Target_Cell(newcell.Cell_Number()), true)
        }
        if (newcell.Overlay === OVERLAY_BARBWIRE_WALL && newcell.OverlayData === 16) {
          newcell.Overlay = OVERLAY_NONE
          newcell.OverlayData = 0
          Detach_This_From_All(As_Target_Cell(newcell.Cell_Number()), true)
        }

        newcell.Recalc_Attributes()
        newcell.Redraw_Objects()
      }
    }
  }

  Cell_Coord(): number {
    return Cell_Coord(this.Cell_Number())
  }

  /** Takes steps of ore away. Returns how many. */
  Reduce_Tiberium(levels: number): number {
    let reducer = 0

    if (levels > 0 && this.Land === LAND_TIBERIUM) {
      if (this.OverlayData + 1 > levels) {
        this.OverlayData = (this.OverlayData - levels) & 0xFF
        reducer = levels
      } else {
        this.Overlay = OVERLAY_NONE
        reducer = this.OverlayData // One less than there was, as in the original.
        this.OverlayData = 0
        this.Recalc_Attributes()
      }
    }
    return reducer
  }

  /** Damages the wall. A damage of -1 destroys it at once. Returns 1 if it is gone. */
  Reduce_Wall(damage: number): number {
    if (this.Overlay !== OVERLAY_NONE) {
      let destroyed = false
      const wall = OverlayTypeClass.As_Reference(this.Overlay)

      if (wall.IsWall) {
        /*
        **	If the damage was great enough to ensure wall destruction, reduce the wall by one
        **	level (no more). Otherwise determine wall reduction based on a percentage chance
        **	proportional to the damage received and the wall's strength.
        */
        if (damage === -1 || damage >= wall.DamagePoints) {
          destroyed = true
        } else {
          destroyed = Random_Pick(0, wall.DamagePoints) < damage
        }

        /*
        **	If the wall is destroyed, destroy it and check for any adjustments to
        **	adjacent walls.
        */
        if (destroyed) {
          this.OverlayData = (this.OverlayData + 16) & 0xFF
          if (
            damage === -1 ||
            this.OverlayData >> 4 >= wall.DamageLevels ||
            (this.OverlayData >> 4 === wall.DamageLevels - 1 && (this.OverlayData & 0xF) === 0)
          ) {
            this.Owner = HOUSE_NONE
            this.Overlay = OVERLAY_NONE
            this.OverlayData = 0
            this.Recalc_Attributes()
            this.Redraw_Objects()
            this.Adjacent_Cell(FACING_N).Wall_Update()
            this.Adjacent_Cell(FACING_W).Wall_Update()
            this.Adjacent_Cell(FACING_S).Wall_Update()
            this.Adjacent_Cell(FACING_E).Wall_Update()
            Detach_This_From_All(this.As_Target())

            /*
            **	The zone calculation changes now for non-crushable zone sensitive
            **	travellers.
            */
            if (wall.IsCrushable) {
              Map.Zone_Reset(MZONEF_NORMAL)
            } else {
              Map.Zone_Reset(MZONEF_CRUSHER | MZONEF_NORMAL)
            }
            return 1
          }
        }
      }
    }
    return 0
  }

  /** Which of the five places for infantry a coordinate is nearest to: 0 for the center, then NW, NE, SW, SE. */
  static Spot_Index(coord: number): number {
    const rel = Coord_Fraction(coord) // Sub coordinate value within cell.

    /*
    **	If the coordinate is close enough to the center of the cell, then return
    **	the center position index.
    */
    if (Distance(rel, 0x00800080) < 60) {
      return 0
    }

    /*
    **	Since the center cell position has been eliminated, a simple comparison
    **	as related to the center of the cell can be used to determine the sub
    **	position. Take advantage of the fact that the sub positions are organized
    **	from left to right, top to bottom.
    */
    let index = 0
    if (Coord_X(rel) > 0x80) index |= 0x01
    if (Coord_Y(rel) > 0x80) index |= 0x02
    return index + 1
  }

  /** The free place for infantry that is closest to the coordinate, or 0. With `any`, taken places count too. */
  Closest_Free_Spot(coord: number, any: boolean = false): number {
    const spot_index = CellClass.Spot_Index(coord)

    coord = Coord_Whole(coord)

    /*
    **	Cells occupied by buildings or vehicles don't have any free spots.
    */
    if (!any && this.Flag & (OCCUPY_VEHICLE | OCCUPY_MONOLITH)) {
      return 0
    }

    /*
    **	If just the nearest position is desired regardless of whether occupied or not,
    **	then just return with the stopping coordinate value.
    */
    if (any || this.Is_Spot_Free(spot_index)) {
      return Coord_Add(coord, StoppingCoordAbs[spot_index]!)
    }

    /*
    **	Scan through all available sub-locations in the cell in order to determine
    **	the closest one to the coordinate requested. Use precalculated table so that
    **	when the first free position is found, bail.
    */
    const sequence = spot_index === 0 ? _alternate[Random_Pick(0, 3)]! : _sequence[spot_index]!
    for (const pos of sequence) {
      if (this.Is_Spot_Free(pos)) {
        return Coord_Add(coord, StoppingCoordAbs[pos]!)
      }
    }

    /*
    **	No free spot could be found so return a NULL coordinate.
    */
    return 0
  }

  Clear_Icon(): number {
    const cell = this.Cell_Number()
    return (Cell_X(cell) & 0x03) | ((Cell_Y(cell) & 0x03) << 2)
  }

  Incoming(threat: number = 0, forced: boolean = false, nokidding: boolean = false): void {
    let object = this.Cell_Occupier()
    while (object !== null) {
      /*
      **	Special check to make sure that friendly units never scatter.
      */
      if (nokidding || Rule.IsScatter || (object.Is_Techno() && Houses.Raw_Ptr((object as TechnoClass).House).IQ >= Rule.IQScatter)) {
        object.Scatter(threat, forced, nokidding)
      }
      object = object.Next
    }
  }

  /** The cell beside this one, or this one itself if that lies off the map or `face` is FACING_NONE. */
  Adjacent_Cell(face: number): CellClass {
    if (face >>> 0 >= FACING_COUNT) {
      return this
    }

    const cell = (this.Cell_Number() + AdjacentCell[face]!) >>> 0
    if (cell >= MAP_CELL_TOTAL) return this
    return Map.Array[cell]!
  }

  Adjust_Threat(house: number, threat_value: number): void {
    const region = Map.Cell_Region(this.Cell_Number())

    for (let lp: number = HOUSE_FIRST; lp < HOUSE_COUNT; lp++) {
      if (lp === house) continue

      const house_ptr = HouseClass.As_Pointer(lp)
      if (house_ptr !== null && (!house_ptr.IsHuman || !house_ptr.Is_Ally_Housestype(house))) {
        house_ptr.Adjust_Threat(region, threat_value)
      }
    }
  }

  /** Sets how thick the ore lies by how much of it is around. Before the game starts it also mixes up the pictures and returns the value. */
  Tiberium_Adjust(pregame: boolean = false): number {
    if (this.Overlay !== OVERLAY_NONE) {
      if (OverlayTypeClass.As_Reference(this.Overlay).Land === LAND_TIBERIUM) {
        let count = 0

        /*
        **	Mixup the Tiberium overlays so that they don't look the same.
        **	Since the type of ore is known, also record the nominal
        **	value per step of that ore type.
        */
        let gems = false
        let value = 0
        if (pregame) {
          switch (this.Overlay) {
            case OVERLAY_GOLD1:
            case OVERLAY_GOLD2:
            case OVERLAY_GOLD3:
            case OVERLAY_GOLD4:
              value = Rule.GoldValue
              this.Overlay = Random_Pick(OVERLAY_GOLD1, OVERLAY_GOLD4)
              break

            case OVERLAY_GEMS1:
            case OVERLAY_GEMS2:
            case OVERLAY_GEMS3:
            case OVERLAY_GEMS4:
              gems = true
              value = Rule.GemValue * 4
              this.Overlay = Random_Pick(OVERLAY_GEMS1, OVERLAY_GEMS4)
              break

            default:
              break
          }
        }

        /*
        **	Add up all adjacent cells that contain tiberium.
        ** (Skip those cells which aren't on the map)
        */
        for (let face: number = FACING_FIRST; face < FACING_COUNT; face++) {
          const adj = this.Adjacent_Cell(face)

          if (adj.Overlay !== OVERLAY_NONE && OverlayTypeClass.As_Reference(adj.Overlay).Land === LAND_TIBERIUM) {
            count++
          }
        }

        if (gems) {
          this.OverlayData = _adjgem[count]!
          this.OverlayData = Math.min(this.OverlayData, 2)
        } else {
          this.OverlayData = _adj[count]!
        }
        return Math.imul(this.OverlayData + 1, value)
      }
    }
    return 0
  }

  /**
   * Gives the object what is in the crate of this cell, if there is one.
   *
   * Returns false if the object must not enter the cell, since what came out of the crate now stands there.
   */
  Goodie_Check(object: FootClass | null): boolean {
    if (object !== null && this.Overlay !== OVERLAY_NONE && OverlayTypeClass.As_Reference(this.Overlay).IsCrate) {
      const house = Houses.Raw_Ptr(object.House)
      let force_mcv = false
      let force_money = 0

      /*
      **	Determine the total number of shares for all the crate powerups. This is used as
      **	the base pool to determine the odds from.
      */
      let total_shares = 0
      for (let index: number = CRATE_FIRST; index < CRATE_COUNT; index++) {
        total_shares += CrateShares[index]!
      }

      /*
      **	Pick a random crate powerup according to the shares allotted to each powerup.
      **	In solo play, the bonus item is dependant upon the rules control.
      */
      let powerup: number = CRATE_MONEY
      if (Session.Type === GAME_NORMAL) {
        /*
        **	Solo play has money amount determined by rules.ini file.
        */
        force_money = Rule.SoloCrateMoney

        if (this.Overlay === OVERLAY_STEEL_CRATE) {
          powerup = Rule.SilverCrate
        }

        if (this.Overlay === OVERLAY_WOOD_CRATE) {
          powerup = Rule.WoodCrate
        }

        if (this.Overlay === OVERLAY_WATER_CRATE) {
          powerup = Rule.WaterCrate
        }
      } else {
        const pick = Random_Pick(1, total_shares)

        let share_count = 0
        for (powerup = CRATE_FIRST; powerup < CRATE_COUNT; powerup++) {
          share_count += CrateShares[powerup]!
          if (pick <= share_count) break
        }

        /*
        **	Depending on what was picked, there might be an alternate goodie if the selected
        **	goodie would have no effect.
        */
        switch (powerup) {
          case CRATE_UNIT:
            if (house.CurUnits >>> 0 > 50) powerup = CRATE_MONEY
            // Civilians may own no vehicle. For them the original searches below for one that they may, and never ends.
            if (!UnitTypes.ActivePointers.some((type) => type.IsCrateGoodie && type.Ownable & (1 << house.ActLike))) powerup = CRATE_MONEY
            break

          case CRATE_SQUAD:
            if (house.CurInfantry >>> 0 > 100) powerup = CRATE_MONEY
            break

          case CRATE_DARKNESS:
            if (house.IsGPSActive) powerup = CRATE_MONEY
            break

          case CRATE_ARMOR:
            if (object.ArmorBias !== fixed(1)) powerup = CRATE_MONEY
            break

          case CRATE_SPEED:
            if (object.SpeedBias !== fixed(1) || object.What_Am_I() === RTTI_AIRCRAFT) powerup = CRATE_MONEY
            break

          case CRATE_FIREPOWER:
            if (object.FirepowerBias !== fixed(1) || !object.Is_Weapon_Equipped()) powerup = CRATE_MONEY
            break

          case CRATE_REVEAL:
            if (house.IsVisionary) {
              if (house.IsGPSActive) {
                powerup = CRATE_MONEY
              } else {
                powerup = CRATE_DARKNESS
              }
            }
            break

          case CRATE_CLOAK:
            if (object.IsCloakable) powerup = CRATE_MONEY
            break

          case CRATE_MONEY:
            break

          case CRATE_TIMEQUAKE: {
            /*
            ** For the time quake crate, scan through and count up all the
            ** units (and infantry and ships and aircraft) and if either
            ** side has very few, allow the time quake.  Otherwise,
            ** change the crate to money or something.  Only do this for
            ** multiplay - for solo play, they get what they get.  First,
            ** check for time - the chance for getting a time quake crate
            ** should be very very low when they first start the mission,
            ** but as time goes on the chance goes up.
            */
            let minunits = 1000
            let found = false
            let minutes = Math.floor((Score.ElapsedTime >>> 0) / TIMER_MINUTE)
            if (minutes > 100) minutes = 100
            if (Random_Pick(0, 100 - minutes) === 0) {
              for (let i = 0; i < Session.Players.length + Session.Options.AIPlayers; i++) {
                let ucount = 0
                const hptr = Houses.Ptr(i + HOUSE_MULTI1)
                if (!hptr.IsDefeated) {
                  for (let j = 0; j < UNIT_COUNT; j++) {
                    ucount += hptr.QuantityU(j)
                  }
                  for (let j = 0; j < INFANTRY_COUNT; j++) {
                    ucount += hptr.QuantityI(j)
                  }
                  for (let j = 0; j < AIRCRAFT_COUNT; j++) {
                    ucount += hptr.QuantityA(j)
                  }
                  for (let j = 0; j < VESSEL_COUNT; j++) {
                    ucount += hptr.QuantityV(j)
                  }
                  let bcount = 0
                  for (let j = 0; j < STRUCT_COUNT; j++) {
                    bcount += hptr.QuantityB(j)
                  }
                  ucount += (bcount / 2) | 0 // weight buildings less
                  minunits = Math.min(minunits, ucount)
                }
              }
              if (Random_Pick(0, minunits) === minunits) {
                found = true
              }
            }

            if (!found) {
              powerup = CRATE_MONEY
            }
            break
          }
        }

        /*
        **	Possibly force it to be an MCV if there is
        **	sufficient money and no buildings left.
        */
        const refinery = BuildingTypeClass.As_Reference(STRUCT_REFINERY)
        if (
          house.BScan === 0 &&
          house.Available_Money() > Int_Times_Fixed(refinery.Cost + BuildingTypeClass.As_Reference(STRUCT_POWER).Cost, house.CostBias) &&
          Session.Options.Bases &&
          !(house.UScan & UNITF_MCV)
        ) {
          powerup = CRATE_UNIT
          force_mcv = true
        }

        /*
        **	If the powerup is money but there is insufficient money to build a refinery but there is a construction
        **	yard available, then force the money to be enough to rebuild the refinery.
        */
        if (
          powerup === CRATE_MONEY &&
          (house.BScan & (STRUCTF_CONST | STRUCTF_REFINERY)) === STRUCTF_CONST &&
          house.Available_Money() < Int_Times_Fixed(refinery.Cost, house.CostBias)
        ) {
          force_money = Int_Times_Fixed(refinery.Cost, house.CostBias)
        }

        /*
        **	Special override for water crates so that illegal goodies items
        **	won't appear.
        */
        if (this.Overlay === OVERLAY_WATER_CRATE) {
          switch (powerup) {
            case CRATE_UNIT:
            case CRATE_SQUAD:
              powerup = CRATE_MONEY
              break

            default:
              break
          }
        }
      }

      /*
      ** Keep track of the number of each type of crate found
      */
      if (Session.Type === GAME_INTERNET) {
        house.TotalCrates!.Increment_Unit_Total(powerup)
      }

      /*
      **	Remove the crate from the map.
      */
      Map.Remove_Crate(this.Cell_Number())

      if (Session.Type !== GAME_NORMAL && Rule.IsMPCrates) {
        Map.Place_Random_Crate()
      }

      /*
      **	Generate any corresponding animation associated with this crate powerup.
      */
      if (CrateAnims[powerup]! !== ANIM_NONE) {
        AnimClass.New(CrateAnims[powerup]!, this.Cell_Coord())
      }

      /*
      **	Give the player money. A unit or a squad that finds no room jumps here too, and then draws from its own entry of CrateData.
      */
      const crate_money = (): void => {
        if (force_money > 0) {
          house.Refund_Money(force_money)
        } else {
          house.Refund_Money(Random_Pick(CrateData[powerup]!, CrateData[powerup]! + 900))
        }
      }

      /*
      **	Create the effect requested.
      */
      const ground = DisplayClass.Layer[LAYER_GROUND]!
      const logic = Logic as unknown as LayerClass<ObjectClass> // Plain Logic will do once LogicClass has its base on main.
      let tospeak = false
      switch (powerup) {
        case CRATE_TIMEQUAKE:
          G.TimeQuake = true
          break

        case CRATE_MONEY:
          crate_money()
          break

        /*
        **	Shroud the world in blackness.
        */
        case CRATE_DARKNESS:
          if (house === G.PlayerPtr) {
            Map.Shroud_The_Map()
          }
          break

        /*
        **	Reveal the entire map.
        */
        case CRATE_REVEAL:
          house.IsVisionary = true
          if (house === G.PlayerPtr) {
            for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
              Map.Map_Cell(cell, G.PlayerPtr)
            }
            Map.Flag_To_Redraw(true)
          }
          break

        /*
        **	Try to create a unit where the crate was.
        */
        case CRATE_UNIT: {
          let utp: UnitTypeClass | null = null

          /*
          **	Give the player an MCV if he has no base left but does have more than enough
          **	money to rebuild a new base. Of course, if he already has an MCV, then don't
          **	give him another one.
          */
          if (force_mcv) {
            utp = UnitTypeClass.As_Reference(UNIT_MCV)
          }

          /*
          **	If the player has a base and a refinery, but no harvester, then give him
          **	a free one.
          */
          if (utp === null && house.BScan & STRUCTF_REFINERY && !(house.UScan & UNITF_HARVESTER)) {
            utp = UnitTypeClass.As_Reference(UNIT_HARVESTER)
          }

          /*
          **	Check for special unit type override value.
          */
          if (Rule.UnitCrateType !== UNIT_NONE) {
            utp = UnitTypeClass.As_Reference(Rule.UnitCrateType)
          }

          /*
          **	If no unit type has been determined, then pick one at random.
          */
          while (utp === null) {
            const utype = Random_Pick(UNIT_FIRST, UNIT_RA_COUNT - 1 - 3)
            if (utype !== UNIT_MCV || Session.Options.Bases) {
              utp = UnitTypeClass.As_Reference(utype)
              if (utp.IsCrateGoodie && utp.Ownable & (1 << HouseClass.As_Pointer(object.Owner())!.ActLike)) {
                break
              }
              utp = null
            }
          }

          const goodie_unit = utp.Create_One_Of(house) as UnitClass | null
          if (goodie_unit !== null) {
            if (goodie_unit.Unlimbo(this.Cell_Coord())) {
              return false
            }

            /*
            **	Try to place the object into a nearby cell if something is preventing
            **	placement at the crate location.
            */
            const cell = Map.Nearby_Location(this.Cell_Number(), UnitTypes.Raw_Ptr(goodie_unit.Class).Speed)
            if (goodie_unit.Unlimbo(Cell_Coord(cell))) {
              return false
            }
            goodie_unit.Delete()
            crate_money()
          }
          break
        }

        /*
        **	Create a squad of miscellaneous composition.
        */
        case CRATE_SQUAD:
          for (let index = 0; index < 5; index++) {
            if (!InfantryTypeClass.As_Reference(_inf[Random_Pick(0, _inf.length - 1)]!).Create_And_Place(this.Cell_Number(), object.Owner())) {
              if (index === 0) {
                crate_money()
                return true
              }
            }
          }
          return false

        /*
        **	A one para-bomb mission.
        */
        case CRATE_PARA_BOMB:
          if (house.SuperWeapon[SPC_PARA_BOMB]!.Enable(true)) {
            if (object.IsOwnedByPlayer) {
              Map.Add(RTTI_SPECIAL, SPC_PARA_BOMB)
              Map.Column[1]!.Flag_To_Redraw()
            }
          }
          break

        /*
        **	A one time sonar pulse
        */
        case CRATE_SONAR:
          if (house.SuperWeapon[SPC_SONAR_PULSE]!.Enable(true)) {
            if (object.IsOwnedByPlayer) {
              Map.Add(RTTI_SPECIAL, SPC_SONAR_PULSE)
              Map.Column[1]!.Flag_To_Redraw()
            }
          }
          break

        /*
        **	A group of explosions are triggered around the crate.
        */
        case CRATE_EXPLOSION:
          object.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: CrateData[powerup]! }, 0, WARHEAD_HE, null, true)
          for (let index = 0; index < 5; index++) {
            const frag_coord = Coord_Scatter(this.Cell_Coord(), Random_Pick(0, 0x0200))
            AnimClass.New(ANIM_FBALL1, frag_coord)
            Explosion_Damage(frag_coord, CrateData[powerup]!, null, WARHEAD_HE)
          }
          break

        /*
        **	A napalm blast is triggered.
        */
        case CRATE_NAPALM: {
          const coord = Coord_Mid(this.Cell_Coord(), object.Center_Coord())
          AnimClass.New(ANIM_NAPALM3, coord)
          object.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: CrateData[powerup]! }, 0, WARHEAD_FIRE, null, true)
          Explosion_Damage(coord, CrateData[powerup]!, null, WARHEAD_FIRE)
          break
        }

        /*
        **	All objects within a certain range will gain the ability to cloak.
        */
        case CRATE_CLOAK:
          for (let index = 0; index < ground.Count(); index++) {
            const obj = ground.Objects[index]!

            if (obj.Is_Techno() && Distance(this.Cell_Coord(), obj.Center_Coord()) < Rule.CrateRadius) {
              const techno = obj as TechnoClass
              techno.IsCloakable = true
            }
          }
          break

        /*
        **	All of the player's objects heal up.
        */
        case CRATE_HEAL_BASE:
          if (object.IsOwnedByPlayer) {
            Sound_Effect_Coordinate(VOC_HEAL, object.Center_Coord())
          }
          for (let index = 0; index < logic.Count(); index++) {
            const obj = logic.Objects[index]!

            if (object.Is_Techno() && HouseTypes.Raw_Ptr(house.Class).House === obj.Owner()) {
              obj.Strength = (obj.Class_Of().MaxStrength << 16) >> 16
            }
          }
          break

        case CRATE_ICBM:
          if (house.SuperWeapon[SPC_NUCLEAR_BOMB]!.Enable(true)) {
            if (object.IsOwnedByPlayer) {
              Map.Add(RTTI_SPECIAL, SPC_NUCLEAR_BOMB)
              Map.Column[1]!.Flag_To_Redraw()
            }
          }
          break

        case CRATE_ARMOR:
          for (let index = 0; index < ground.Count(); index++) {
            const obj = ground.Objects[index]!

            if (obj.Is_Techno() && Distance(this.Cell_Coord(), obj.Center_Coord()) < Rule.CrateRadius && (obj as TechnoClass).ArmorBias === fixed(1)) {
              const techno = obj as TechnoClass
              techno.ArmorBias = Fixed_Times(techno.ArmorBias, Inverse(fixed(CrateData[powerup]!, 256)))
              if (obj.Owner() === HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House) tospeak = true
            }
          }
          if (tospeak) Speak(VOX_UPGRADE_ARMOR)
          break

        case CRATE_SPEED:
          for (let index = 0; index < ground.Count(); index++) {
            const obj = ground.Objects[index]!

            if (
              obj.Is_Foot() &&
              Distance(this.Cell_Coord(), obj.Center_Coord()) < Rule.CrateRadius &&
              (obj as FootClass).SpeedBias === fixed(1) &&
              obj.What_Am_I() !== RTTI_AIRCRAFT
            ) {
              const foot = obj as FootClass

              foot.SpeedBias = Fixed_Times(foot.SpeedBias, fixed(CrateData[powerup]!, 256))
              if (foot.IsOwnedByPlayer) tospeak = true
            }
          }
          if (tospeak) Speak(VOX_UPGRADE_SPEED)
          break

        case CRATE_FIREPOWER:
          for (let index = 0; index < ground.Count(); index++) {
            const obj = ground.Objects[index]!

            if (obj.Is_Techno() && Distance(this.Cell_Coord(), obj.Center_Coord()) < Rule.CrateRadius && (obj as TechnoClass).FirepowerBias === fixed(1)) {
              const techno = obj as TechnoClass
              techno.FirepowerBias = Fixed_Times(techno.FirepowerBias, fixed(CrateData[powerup]!, 256))
              if (obj.Owner() === HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House) tospeak = true
            }
          }
          if (tospeak) Speak(VOX_UPGRADE_FIREPOWER)
          break

        case CRATE_INVULN:
          for (let index = 0; index < ground.Count(); index++) {
            const obj = ground.Objects[index]!

            if (obj.Is_Techno() && Distance(this.Cell_Coord(), obj.Center_Coord()) < Rule.CrateRadius) {
              const techno = obj as TechnoClass
              techno.IronCurtainCountDown.Set(Int_Times_Fixed(TICKS_PER_MINUTE, fixed(CrateData[powerup]!, 256)))
              obj.Mark(MARK_CHANGE)
            }
          }
          break

        /*
        ** A chronal vortex appears targetted at the triggering object.
        */
        case CRATE_VORTEX:
          if (!ChronalVortex.Is_Active()) {
            ChronalVortex.Appear(this.Cell_Coord())
            ChronalVortex.Set_Target(object)
            Sound_Effect_Coordinate(VOC_TESLA_ZAP, object.Center_Coord())
          }
          break

        default:
          break
      }
    }
    return true
  }

  Flag_Place(house: number): boolean {
    if (!this.IsFlagged && this.Is_Clear_To_Move(SPEED_TRACK, false, false)) {
      this.IsFlagged = true
      this.Owner = house
      this.Redraw_Objects()
      return true
    }
    return false
  }

  Flag_Remove(): boolean {
    if (this.IsFlagged) {
      this.IsFlagged = false
      this.Owner = HOUSE_NONE
      this.Redraw_Objects()
      return true
    }
    return false
  }

  Shimmer(): void {
    let object = this.Cell_Occupier()

    while (object !== null) {
      object.Do_Shimmer()
      object = object.Next
    }
  }

  Is_Clear_To_Move(loco: number, ignoreinfantry: boolean, ignorevehicles: boolean, zone: number = -1, check: number = MZONE_NORMAL): boolean {
    /*
    **	Flying objects always consider every cell passable since they can fly over everything.
    */
    if (loco === SPEED_WINGED) {
      return true
    }

    /*
    **	If a zone was specified, then see if the cell is in a legal
    **	zone to allow movement.
    */
    if (zone !== -1) {
      if (zone !== this.Zones[check]) {
        return false
      }
    }

    /*
    **	Check the occupy bits for passable legality. If ignore infantry is true, then
    **	don't consider infnatry.
    */
    let composite = this.Flag
    if (ignoreinfantry) {
      composite &= 0xE0 // Drop the infantry occupation bits.
    }
    if (ignorevehicles) {
      composite &= 0x5F // Drop the vehicle/building bit.
    }
    if (composite !== 0) {
      return false
    }

    /*
    **	Fetch the land type of the cell -- to be modified and used later.
    */
    let land = this.Land_Type()

    /*
    **	Walls are always considered to block the terrain for general passability
    **	purposes unless this is a wall crushing check or if the checking object
    **	can destroy walls.
    */
    let overlay: OverlayTypeClass | null = null
    if (this.Overlay !== OVERLAY_NONE) {
      overlay = OverlayTypeClass.As_Reference(this.Overlay)
    }
    if (overlay !== null && overlay.IsWall) {
      if (check !== MZONE_DESTROYER && (check !== MZONE_CRUSHER || !overlay.IsCrushable)) {
        return false
      }

      /*
      **	Crushing objects consider crushable walls as clear rather than the
      **	typical LAND_WALL setting.
      */
      land = LAND_CLEAR
    }

    /*
    **	See if the ground type is impassable to this locomotion type and if
    **	so, return the error condition.
    */
    if (Ground[land]!.Cost[loco]! === 0) {
      return false
    }

    /*
    **	All checks passed, so this cell must be passable.
    */
    return true
  }

  Is_Bridge_Here(): boolean {
    switch (this.TType) {
      case TEMPLATE_BRIDGE1:
      case TEMPLATE_BRIDGE1H:
      case TEMPLATE_BRIDGE1D:
      case TEMPLATE_BRIDGE2:
      case TEMPLATE_BRIDGE2H:
      case TEMPLATE_BRIDGE2D:
      case TEMPLATE_BRIDGE_1A:
      case TEMPLATE_BRIDGE_1B:
      case TEMPLATE_BRIDGE_2A:
      case TEMPLATE_BRIDGE_2B:
      case TEMPLATE_BRIDGE_3A:
      case TEMPLATE_BRIDGE_3B:
      case TEMPLATE_BRIDGE_3C:
      case TEMPLATE_BRIDGE_3D:
      case TEMPLATE_BRIDGE_3E:
      case TEMPLATE_BRIDGE_3F:
        return true
    }
    return false
  }

  Can_Tiberium_Grow(): boolean {
    if (!Rule.IsTGrowth) return false

    if (Session.Type !== GAME_NORMAL) {
      if (!Session.Options.Tiberium) return false
    }

    if (this.Land_Type() !== LAND_TIBERIUM) return false

    if (this.OverlayData >= 11) return false

    if (this.Overlay !== OVERLAY_GOLD1 && this.Overlay !== OVERLAY_GOLD2 && this.Overlay !== OVERLAY_GOLD3 && this.Overlay !== OVERLAY_GOLD4) return false

    return true
  }

  Can_Tiberium_Spread(): boolean {
    if (!Rule.IsTSpread) return false

    if (Session.Type !== GAME_NORMAL) {
      if (!Session.Options.Tiberium) return false
    }

    if (this.Land_Type() !== LAND_TIBERIUM) return false

    if (this.OverlayData <= 6) return false

    if (this.Overlay !== OVERLAY_GOLD1 && this.Overlay !== OVERLAY_GOLD2 && this.Overlay !== OVERLAY_GOLD3 && this.Overlay !== OVERLAY_GOLD4) return false

    return true
  }

  Grow_Tiberium(): boolean {
    if (this.Can_Tiberium_Grow()) {
      this.OverlayData++
      this.Redraw_Objects()
      return true
    }
    return false
  }

  Spread_Tiberium(forced: boolean = false): boolean {
    if (!forced) {
      if (!this.Can_Tiberium_Spread()) return false
    }
    const offset = Random_Pick(FACING_N, FACING_NW)
    for (let index: number = FACING_N; index < FACING_COUNT; index++) {
      const newcell = this.Adjacent_Cell((index + offset) & 0x07)

      if (newcell.Can_Tiberium_Germinate()) {
        if (Overlays.Avail() > 0) {
          OverlayClass.New(Random_Pick(OVERLAY_GOLD1, OVERLAY_GOLD4), newcell.Cell_Number())
        }
        newcell.OverlayData = 0
        return true
      }
    }
    return false
  }

  Can_Tiberium_Germinate(): boolean {
    if (!Map.In_Radar(this.Cell_Number())) return false

    if (this.Is_Bridge_Here()) return false

    /*
    **	Don't allow Tiberium to grow on a cell with a building unless that building is
    **	invisible. In such a case, the Tiberium must grow or else the location of the
    **	building will be revealed.
    */
    const building = this.Cell_Building()
    if (building !== null && !BuildingTypes.Raw_Ptr(building.Class).IsInvisible) return false

    if (!Ground[this.Land_Type()]!.Build) return false

    if (this.Overlay !== OVERLAY_NONE) return false

    return true
  }
}
