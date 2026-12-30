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

// Translated to TypeScript and changed: MAP.CPP and its header.
// Left out: Write_Binary, which only the editor needs, and Validate, which looked for damaged memory.

import { LCWStraw } from '../formats/lcw.ts'
import type { Straw } from '../formats/straw.ts'
import {
  ANIM_NAPALM3, AnimClass, Cell_Coord, CELL_LEPTON_W, Cell_X, Cell_Y, CellClass, CLOAKED, Coord_Cell, CrateClass, Detach_This_From_All, DisplayClass, Distance, Frame, G,
  GAME_NORMAL, GScreenClass, HOUSE_COUNT, HOUSE_FIRST, HouseClass, Houses, Int_Times_Fixed, Is_Target_Trigger, As_Target_Cell, As_Trigger, LAND_RIVER, LAND_WATER, LAYER_GROUND,
  Map, MAP_CELL_H, MAP_CELL_TOTAL, MAP_CELL_W, MAP_REGION_WIDTH, MapTriggers, MZONE_CRUSHER, MZONE_DESTROYER, MZONE_NORMAL, MZONE_WATER, MZONEF_ALL, MZONEF_CRUSHER,
  MZONEF_DESTROYER, MZONEF_NORMAL, MZONEF_WATER, ObjectClass, OVERLAY_NONE, OverlayTypeClass, Random_Pick, REFRESH_EOL, REGION_HEIGHT, REGION_WIDTH, RTTI_BUILDING, Rule, Scen,
  Session, Shake_The_Screen, Special, SPEED_FLOAT, SPEED_TRACK, TEMPLATE_BRIDGE1, TEMPLATE_BRIDGE1D, TEMPLATE_BRIDGE1H, TEMPLATE_BRIDGE2, TEMPLATE_BRIDGE2D, TEMPLATE_BRIDGE2H,
  TEMPLATE_BRIDGE_1A, TEMPLATE_BRIDGE_1B, TEMPLATE_BRIDGE_1C, TEMPLATE_BRIDGE_2A, TEMPLATE_BRIDGE_2B, TEMPLATE_BRIDGE_2C, TEMPLATE_BRIDGE_3A, TEMPLATE_BRIDGE_3B, TEMPLATE_BRIDGE_3C,
  TEMPLATE_BRIDGE_3D, TEMPLATE_BRIDGE_3E, TEMPLATE_BRIDGE_3F, TechnoClass, TemplateClass, TemplateTypeClass, TICKS_PER_MINUTE, Triggers, WARHEAD_HE, XY_Cell, ZONE_NONE, type Ref,
} from './all.ts'

/** Offsets of the cells around a cell, from the inside out. */
const RadiusOffset: readonly number[] = [
  /* 0 */ 0,
  /* 1 */ -129, -128, -127, -1, 1, 127, 128, 129,
  /* 2 */ -257, -256, -255, -130, -126, -2, 2, 126, 130, 255, 256, 257,
  /* 3 */ -385, -384, -383, -258, -254, -131, -125, -3, 3, 125, 131, 254, 258, 383, 384, 385,
  /* 4 */ -513, -512, -511, -387, -386, -382, -381, -259, -253, -132, -124, -4, 4, 124, 132, 253, 259, 381, 382, 386, 387, 511, 512, 513,
  /* 5 */ -641, -640, -639, -515, -514, -510, -509, -388, -380, -260, -252, -133, -123, -5, 5, 123, 133, 252, 260, 380, 388, 509, 510, 514, 515, 639,
    640, 641,
  /* 6 */ -769, -768, -767, -643, -642, -638, -637, -516, -508, -389, -379, -261, -251, -134, -122, -6, 6, 122, 134, 251, 261, 379, 389, 508, 516,
    637, 638, 642, 643, 767, 768, 769,
  /* 7 */ -897, -896, -895, -771, -770, -766, -765, -645, -644, -636, -635, -517, -507, -390, -378, -262, -250, -135, -121, -7, 7, 121, 135, 250,
    262, 378, 390, 507, 517, 635, 636, 644, 645, 765, 766, 770, 771, 895, 896, 897,
  /* 8 */ -1025, -1024, -1023, -899, -898, -894, -893, -773, -772, -764, -763, -646, -634, -518, -506, -391, -377, -263, -249, -136, -120, -8, 8,
    120, 136, 249, 263, 377, 391, 506, 518, 634, 646, 763, 764, 772, 773, 893, 894, 898, 899, 1023, 1024, 1025,
  /* 9 */ -1153, -1152, -1151, -1027, -1026, -1022, -1021, -901, -900, -892, -891, -774, -762, -647, -633, -519, -505, -392, -376, -264, -248, -137,
    -119, -9, 9, 119, 137, 248, 264, 376, 392, 505, 519, 633, 647, 762, 774, 891, 892, 900, 901, 1021, 1022, 1026, 1027, 1151, 1152, 1153,
  /* 10 */ -1281, -1280, -1279, -1155, -1154, -1150, -1149, -1029, -1028, -1020, -1019, -903, -902, -890, -889, -775, -761, -648, -632, -520, -504,
    -393, -375, -265, -247, -138, -118, -10, 10, 118, 138, 247, 265, 375, 393, 504, 520, 632, 648, 761, 775, 889, 890, 902, 903, 1019, 1020, 1028,
    1029, 1149, 1150, 1154, 1155, 1279, 1280, 1281,
]

/** By radius: how many entries of RadiusOffset lie within it. */
const RadiusCount: readonly number[] = [1, 9, 21, 37, 61, 89, 121, 161, 205, 253, 309]

/** Close_Object looks at the cell itself and the eight around it. */
const _offsets: readonly number[] = [
  0, -1, 1, -MAP_CELL_W, MAP_CELL_W, MAP_CELL_W - 1, MAP_CELL_W + 1, -(MAP_CELL_W - 1), -(MAP_CELL_W + 1),
]

/** The loop that Sight_From, Shroud_From, Jam_From and UnJam_From have in common. It starts at entry `first` of RadiusOffset. */
function Scan_Radius(cell: number, range: number, first: number, process: (newcell: number) => void): void {
  const xx = Cell_X(cell)
  const last = RadiusCount[range]!

  for (let index = first; index < last; index++) {
    const newcell = cell + RadiusOffset[index]!

    /*
    **	Determine if the map edge has been wrapped. If so,
    **	then don't process the cell.
    */
    if (newcell >>> 0 >= MAP_CELL_TOTAL) continue
    const xdiff = Math.abs(Cell_X(newcell) - xx)
    if (xdiff > range) continue
    if (Distance(Cell_Coord(newcell), Cell_Coord(cell)) > range * CELL_LEPTON_W) continue

    process(newcell)
  }
}

/** A cell as it is before anything lies in it. */
const New_Cell = (index: number): CellClass => Object.assign(new CellClass(), { ID: index })

/** A copy of an occupy or overlap list without its end mark. It has to be a copy, since what the loops call can overwrite the list. */
const Offsets = (list: readonly number[]): readonly number[] => list.slice(0, list.indexOf(REFRESH_EOL))

/** Kills whatever can be ordered about in a cell. Destroy_Bridge_At does this in two places. */
function Destroy_Occupiers(cellptr: CellClass): void {
  let obj = cellptr.Cell_Occupier()
  while (obj !== null) {
    const next: ObjectClass | null = obj.Next
    if (obj.Is_Techno()) {
      const damage = { Value: obj.Strength }
      obj.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_HE, null, true)
    }
    obj = next
  }
}

export class MapClass extends GScreenClass {
  /** The part of the map that can be played on. */
  MapCellX: number = 0
  MapCellY: number = 0
  MapCellWidth: number = 0
  MapCellHeight: number = 0
  TotalValue: number = 0
  /** The cells, by CELL. C++ `Map[cell]` is `Map.Array[cell]`, and `Map[coord]` is `Map.Array[Coord_Cell(coord)]`. */
  Array: CellClass[] = []
  XSize: number = 0
  YSize: number = 0
  Size: number = 0
  Crates: CrateClass[] = Array.from({ length: 256 }, () => new CrateClass())
  /** Cells where tiberium could grow, found since the scan last began at the top. */
  TiberiumGrowth: Int16Array = new Int16Array(MAP_CELL_W / 2)
  TiberiumGrowthCount: number = 0
  TiberiumGrowthExcess: number = 0
  /** The same for cells from which tiberium could spread. */
  TiberiumSpread: Int16Array = new Int16Array(MAP_CELL_W / 2)
  TiberiumSpreadCount: number = 0
  TiberiumSpreadExcess: number = 0
  TiberiumScan: number = 0

  override One_Time(): void {
    super.One_Time()

    this.XSize = MAP_CELL_W
    this.YSize = MAP_CELL_H
    this.Size = this.XSize * this.YSize

    /*
    **	Allocate the cell array.
    */
    this.Alloc_Cells()
  }

  override Init_Clear(): void {
    super.Init_Clear()
    this.Init_Cells()
    this.TiberiumScan = 0
    this.TiberiumGrowthCount = 0
    this.TiberiumGrowthExcess = 0
    this.TiberiumSpreadCount = 0
    this.TiberiumSpreadExcess = 0
    for (const crate of this.Crates) {
      crate.Init()
    }
  }

  Alloc_Cells(): void {
    this.Array = Array.from({ length: this.Size }, (_, index) => New_Cell(index))
  }

  Free_Cells(): void {
    this.Array = []
  }

  Init_Cells(): void {
    this.TotalValue = 0
    for (let index = 0; index < MAP_CELL_TOTAL; index++) {
      this.Array[index] = New_Cell(index)
    }
  }

  Set_Map_Dimensions(x: number, y: number, w: number, h: number): void {
    this.MapCellX = x
    this.MapCellY = y
    this.MapCellWidth = w
    this.MapCellHeight = h
  }

  Sight_From(cell: number, sightrange: number, house: HouseClass | null, incremental = false): void {
    /*
    **	Units that are off-map cannot sight.
    */
    if (!this.In_Radar(cell)) return
    if (sightrange === 0 || sightrange > 10) return

    /*
    **	Incremental scans only scan the outer rings. Full scans
    **	scan all internal cells as well.
    */
    const first = incremental && sightrange > 2 ? RadiusCount[sightrange - 3]! : 0

    Scan_Radius(cell, sightrange, first, (newcell) => {
      if (!this.Array[newcell]!.IsMapped) {
        Map.Map_Cell(newcell, house)
      }
    })
  }

  Shroud_From(cell: number, sightrange: number): void {
    /*
    **	Units that are off-map cannot sight.
    */
    if (!this.In_Radar(cell)) return
    if (sightrange === 0 || sightrange > Rule.GapShroudRadius) return

    Scan_Radius(cell, sightrange, 0, (newcell) => {
      Map.Shroud_Cell(newcell)
    })
  }

  Jam_From(cell: number, jamrange: number, house: HouseClass | null): void {
    if (jamrange === 0 || jamrange > Rule.GapShroudRadius) return

    Scan_Radius(cell, jamrange, 0, (newcell) => {
      Map.Jam_Cell(newcell, house)
    })

    if (!house!.IsPlayerControl) {
      Map.Constrained_Look(Cell_Coord(cell), Rule.GapShroudRadius * CELL_LEPTON_W)
    }
  }

  UnJam_From(cell: number, jamrange: number, house: HouseClass | null): void {
    if (jamrange === 0 || jamrange > Rule.GapShroudRadius) return

    Scan_Radius(cell, jamrange, 0, (newcell) => {
      Map.UnJam_Cell(newcell, house)
    })
  }

  In_Radar(cell: number): boolean {
    /*
    **	If the cell value is WAY out of range, then it obviously can't be part of the game
    **	playfield. The original lets the number behind the last cell through.
    */
    if (cell >>> 0 > MAP_CELL_TOTAL) return false

    /*
    **	If the cell is off the edge of the playfield, then return the "not in
    **	radar" flag.
    */
    if ((Cell_X(cell) - this.MapCellX) >>> 0 >= this.MapCellWidth >>> 0) return false
    if ((Cell_Y(cell) - this.MapCellY) >>> 0 >= this.MapCellHeight >>> 0) return false

    return true
  }

  Place_Down(cell: number, object: ObjectClass | null): void {
    if (object === null) return

    if (object.Class_Of().IsFootprint && object.In_Which_Layer() === LAYER_GROUND) {
      for (const offset of Offsets(object.Occupy_List())) {
        const newcell = cell + offset
        if (newcell >>> 0 < MAP_CELL_TOTAL) {
          this.Array[newcell]!.Occupy_Down(object)
          this.Array[newcell]!.Recalc_Attributes()
          this.Array[newcell]!.Redraw_Objects()
        }
      }

      for (const offset of Offsets(object.Overlap_List_Bool())) {
        const newcell = cell + offset
        if (newcell >>> 0 < MAP_CELL_TOTAL) {
          this.Array[newcell]!.Overlap_Down(object)
          this.Array[newcell]!.Redraw_Objects()
        }
      }
    }
  }

  Pick_Up(cell: number, object: ObjectClass | null): void {
    if (object === null) return

    if (object.Class_Of().IsFootprint && object.In_Which_Layer() === LAYER_GROUND) {
      for (const offset of Offsets(object.Occupy_List())) {
        const newcell = cell + offset
        if (newcell >>> 0 < MAP_CELL_TOTAL) {
          this.Array[newcell]!.Occupy_Up(object)
          this.Array[newcell]!.Recalc_Attributes()
          this.Array[newcell]!.Redraw_Objects()
        }
      }

      for (const offset of Offsets(object.Overlap_List_Bool())) {
        const newcell = cell + offset
        if (newcell >>> 0 < MAP_CELL_TOTAL) {
          this.Array[newcell]!.Overlap_Up(object)
          this.Array[newcell]!.Redraw_Objects()
        }
      }
    }
  }

  Overlap_Down(cell: number, object: ObjectClass | null): void {
    if (object === null) return

    if (object.Class_Of().IsFootprint && object.In_Which_Layer() === LAYER_GROUND) {
      for (const offset of Offsets(object.Overlap_List_Bool())) {
        const newcell = cell + offset
        if (newcell >>> 0 < MAP_CELL_TOTAL) {
          this.Array[newcell]!.Overlap_Down(object)
          this.Array[newcell]!.Redraw_Objects()
        }
      }
    }
  }

  Overlap_Up(cell: number, object: ObjectClass | null): void {
    if (object === null) return

    if (object.Class_Of().IsFootprint && object.In_Which_Layer() === LAYER_GROUND) {
      for (const offset of Offsets(object.Overlap_List_Bool())) {
        const newcell = cell + offset
        if (newcell >>> 0 < MAP_CELL_TOTAL) {
          this.Array[newcell]!.Overlap_Up(object)
          this.Array[newcell]!.Redraw_Objects()
        }
      }
    }
  }

  /** Cleans up a map that was just read, and returns what all its tiberium is worth. */
  Overpass(): number {
    let value = 0

    /*
    **	Smooth out Tiberium. Cells that are not surrounded by other tiberium
    **	will be reduced in density.
    */
    for (let y = 0; y < this.MapCellHeight; y++) {
      for (let x = 0; x < this.MapCellWidth; x++) {
        const cell = (this.MapCellY + y) * MAP_CELL_W + (this.MapCellX + x)
        value = (value + this.Array[cell]!.Tiberium_Adjust(true)) | 0
        this.Array[cell]!.Recalc_Attributes()
      }
    }
    return value
  }

  /** Reads the template and icon of every cell from the MapPack of a mission. */
  Read_Binary(straw: Straw): boolean {
    const decomp = new LCWStraw(LCWStraw.DECOMPRESS)
    decomp.Get_From(straw)

    const ttype = new Uint16Array(1)
    const ttypebytes = new Uint8Array(ttype.buffer)
    const ticon = new Uint8Array(1)

    /*
    **	Where the data ends early, a cell keeps what it had.
    */
    const Get_TType = (cellptr: CellClass): void => {
      ttype[0] = cellptr.TType
      decomp.Get(ttypebytes)
      cellptr.TType = ttype[0]
    }
    const Get_TIcon = (cellptr: CellClass): void => {
      ticon[0] = cellptr.TIcon
      decomp.Get(ticon)
      cellptr.TIcon = ticon[0]
    }

    switch (G.NewINIFormat) {
      default:
        for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
          Get_TType(this.Array[cell]!)
        }
        for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
          Get_TIcon(this.Array[cell]!)
          this.Array[cell]!.Recalc_Attributes()
        }
        break

      case 0:
      case 1:
      case 2:
        for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
          Get_TType(this.Array[cell]!)
          Get_TIcon(this.Array[cell]!)
          this.Array[cell]!.Recalc_Attributes()
        }
        break
    }
    return true
  }

  /** Brings back crates that nobody took, and lets tiberium (ore) grow and spread. */
  Logic(): void {
    /*
    **	Crate regeneration is handled here.
    */
    if (Session.Type !== GAME_NORMAL && Session.Options.Goodies) {
      /*
      **	Find any crate that has expired and then regenerate it at a new
      **	spot.
      */
      for (const crate of this.Crates) {
        if (crate.Is_Expired()) {
          crate.Remove_It()
          this.Place_Random_Crate()
        }
      }
    }

    /*
    **	Bail early if there is no allowed growth or spread of Tiberium.
    */
    if (!Rule.IsTGrowth && !Rule.IsTSpread) return

    /*
    **	Scan another block of the map in order to accumulate the potential
    **	Tiberium cells that can grow or spread. The next block begins with the
    **	last cell of this one, so the original looks at that cell twice.
    */
    let subcount = (MAP_CELL_TOTAL / Int_Times_Fixed(TICKS_PER_MINUTE, Rule.GrowthRate)) | 0
    subcount = Math.max(subcount, 1)
    let index: number
    for (index = this.TiberiumScan; index < MAP_CELL_TOTAL; index++) {
      const cell = index
      if (this.In_Radar(cell)) {
        const ptr = this.Array[cell]!

        /*
        **	Tiberium cells can grow.
        */
        if (ptr.Can_Tiberium_Grow()) {
          /*
          **	Either replace an existing recorded cell value or add the new cell value to
          **	the list.
          */
          if (Random_Pick(0, this.TiberiumGrowthExcess) <= this.TiberiumGrowthCount) {
            if (this.TiberiumGrowthCount < this.TiberiumGrowth.length) {
              this.TiberiumGrowth[this.TiberiumGrowthCount++] = cell
            } else {
              this.TiberiumGrowth[Random_Pick(0, this.TiberiumGrowthCount - 1)] = cell
            }
          }
          this.TiberiumGrowthExcess++
        }

        /*
        **	Heavy Tiberium growth can spread.
        */
        if (ptr.Can_Tiberium_Spread()) {
          /*
          **	Either replace an existing recorded cell value or add the new cell value to
          **	the list.
          */
          if (Random_Pick(0, this.TiberiumSpreadExcess) <= this.TiberiumSpreadCount) {
            if (this.TiberiumSpreadCount < this.TiberiumSpread.length) {
              this.TiberiumSpread[this.TiberiumSpreadCount++] = cell
            } else {
              this.TiberiumSpread[Random_Pick(0, this.TiberiumSpreadCount - 1)] = cell
            }
          }
          this.TiberiumSpreadExcess++
        }
      }

      subcount--
      if (subcount === 0) break
    }
    this.TiberiumScan = index

    /*
    **	When the entire map has been processed, proceed with tiberium (ore) growth
    **	and spread action.
    */
    if (this.TiberiumScan >= MAP_CELL_TOTAL) {
      this.TiberiumScan = 0

      /*
      **	Growth logic.
      */
      for (let i = 0; i < this.TiberiumGrowthCount; i++) {
        this.Array[this.TiberiumGrowth[i]!]!.Grow_Tiberium()
      }
      this.TiberiumGrowthCount = 0
      this.TiberiumGrowthExcess = 0

      /*
      **	Spread logic.
      */
      for (let i = 0; i < this.TiberiumSpreadCount; i++) {
        this.Array[this.TiberiumSpread[i]!]!.Spread_Tiberium()
      }
      this.TiberiumSpreadCount = 0
      this.TiberiumSpreadExcess = 0
    }
  }

  Cell_Region(cell: number): number {
    return ((Cell_X(cell) / REGION_WIDTH) | 0) + 1 + (((Cell_Y(cell) / REGION_HEIGHT) | 0) + 1) * MAP_REGION_WIDTH
  }

  Cell_Threat(cell: number, house: number): number {
    let threat = HouseClass.As_Pointer(house)!.Regions[Map.Cell_Region(Map.Array[cell]!.Cell_Number())]!.Threat_Value()
    if (threat === 0 && Map.Array[cell]!.IsVisible) {
      threat = 1
    }
    return threat
  }

  Place_Random_Crate(): boolean {
    /*
    **	Find a crate index that is free for assignment. If there are
    **	no free slots, then return with failure to place crate.
    */
    const crate = this.Crates.find((crate) => !crate.Is_Valid())
    if (crate === undefined) return false

    /*
    **	Give a good effort to scan for and place a crate down on the map.
    */
    for (let index = 0; index < 1000; index++) {
      const cell = Map.Pick_Random_Location()

      if (crate.Create_Crate(cell)) {
        return true
      }
    }
    return false
  }

  Remove_Crate(cell: number): boolean {
    if (Session.Type !== GAME_NORMAL) {
      for (const crate of this.Crates) {
        if (crate.Is_Here(cell)) {
          return crate.Remove_It()
        }
      }
    }

    const cellptr = this.Array[cell]!
    if (cellptr.Overlay !== OVERLAY_NONE && OverlayTypeClass.As_Reference(cellptr.Overlay).IsCrate) {
      cellptr.Overlay = OVERLAY_NONE
      cellptr.OverlayData = 0
      return true
    }
    return false
  }

  /** The object that a click at `coord` means, if one is near enough. */
  Close_Object(coord: number): ObjectClass | null {
    let object: ObjectClass | null = null
    let distance = 0
    const cell = Coord_Cell(coord)

    /*
    **	Scan through current and adjacent cells, looking for the
    **	closest object (within reason) to the specified coordinate.
    */
    for (const offset of _offsets) {
      /*
      **	Examine the cell for close object. Make sure that the cell actually is a
      **	legal one.
      */
      const newcell = cell + offset
      if (this.In_Radar(newcell)) {
        /*
        **	Search through all objects that occupy this cell and then
        **	find the closest object. Check against any previously found object
        **	to ensure that it is actually closer.
        */
        let o = this.Array[newcell]!.Cell_Occupier()
        while (o !== null) {
          /*
          **	Special case check to ignore cloaked object if not owned by the player.
          */
          if (!o.Is_Techno() || (o as TechnoClass).IsOwnedByPlayer || (o as TechnoClass).Cloak !== CLOAKED) {
            let d = -1
            if (o.What_Am_I() === RTTI_BUILDING) {
              d = Distance(coord, Cell_Coord(newcell))
              if (d > 0x00B5) d = -1
            } else {
              d = Distance(coord, o.Center_Coord())
            }
            if (d >= 0 && (object === null || d < distance)) {
              distance = d
              object = o
            }
          }
          o = o.Next
        }
      }
    }

    /*
    **	Only return the object if it is within 1/4 cell distance from the specified
    **	coordinate.
    */
    if (object !== null && distance > 0xB5) {
      object = null
    }
    return object
  }

  /** Gives all cells between which one can move the same zone number, for each kind of movement whose MZONEF_ flag is in `method`. */
  Zone_Reset(method: number): boolean {
    /*
    **	Zero out all zones to a null state.
    */
    for (let index = 0; index < MAP_CELL_TOTAL; index++) {
      const zones = this.Array[index]!.Zones
      if (method & MZONEF_NORMAL) zones[MZONE_NORMAL] = 0
      if (method & MZONEF_CRUSHER) zones[MZONE_CRUSHER] = 0
      if (method & MZONEF_DESTROYER) zones[MZONE_DESTROYER] = 0
      if (method & MZONEF_WATER) zones[MZONE_WATER] = 0
    }

    const Recalculate = (check: number): void => {
      let zone = 1 // Starting zone number.
      for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
        if (this.Zone_Span(cell, zone, check)) {
          zone++
        }
      }
    }
    if (method & MZONEF_NORMAL) Recalculate(MZONE_NORMAL)
    if (method & MZONEF_CRUSHER) Recalculate(MZONE_CRUSHER)
    if (method & MZONEF_DESTROYER) Recalculate(MZONE_DESTROYER)
    if (method & MZONEF_WATER) Recalculate(MZONE_WATER)

    return false
  }

  /** Fills the zone that begins at a cell, and returns the number of cells that it marked. */
  Zone_Span(cell: number, zone: number, check: number): number {
    let filled = 0
    let xbegin = Cell_X(cell)
    let xend = xbegin
    const y = Cell_Y(cell)

    /*
    **	Perform some preliminary legality checks. If the cell specified
    **	is illegal, then no further processing is necessary.
    */
    if (y < this.MapCellY || y >= this.MapCellY + this.MapCellHeight || xbegin < this.MapCellX || xbegin >= this.MapCellX + this.MapCellWidth) {
      return 0
    }

    /*
    **	Find the full extent of the current span by first scanning leftward
    **	until a boundary is reached.
    */
    for (; xbegin >= this.MapCellX; xbegin--) {
      const cellptr = this.Array[XY_Cell(xbegin, y)]!
      if (cellptr.Zones[check] !== 0 || !cellptr.Is_Clear_To_Move(check === MZONE_WATER ? SPEED_FLOAT : SPEED_TRACK, true, true, -1, check)) {
        /*
        **	Special short circuit code to bail from this entire routine if
        **	it was called for a cell that is not a legal candidate for
        **	zone marking. This eliminates redundant processing and allows this
        **	routine to be called for illegal cells without causing an error.
        */
        if (xbegin === Cell_X(cell)) return 0

        /*
        **	Otherwise break out of the left scan since a boundary was discovered.
        */
        xbegin++
        break
      }
    }
    xbegin = Math.max(xbegin, this.MapCellX)

    /*
    **	Scan rightward until a boundary is reached. This will then define the
    **	extent of the current span.
    */
    for (; xend < this.MapCellX + this.MapCellWidth; xend++) {
      const cellptr = this.Array[XY_Cell(xend, y)]!
      if (cellptr.Zones[check] !== 0 || !cellptr.Is_Clear_To_Move(check === MZONE_WATER ? SPEED_FLOAT : SPEED_TRACK, true, true, -1, check)) {
        xend--
        break
      }
    }
    xend = Math.min(xend, this.MapCellX + this.MapCellWidth - 1)

    /*
    **	At this point we know the bounds of the current span. Fill in the zone values
    **	for the entire span.
    */
    for (let x = xbegin; x <= xend; x++) {
      this.Array[XY_Cell(x, y)]!.Zones[check] = zone
      filled++
    }

    /*
    **	Now scan the upper and lower shadow rows. If any of these rows contain
    **	candidate cells, then recursively call the span process for them. Take
    **	note that the adjacent span scanning starts one cell wider on the left
    **	end of the scan. This is necessary because diagonals are considered
    **	adjacent. The original forgets the right end, so two areas that touch
    **	only there can get different zones.
    */
    for (let x = xbegin - 1; x <= xend; x++) {
      filled += this.Zone_Span(XY_Cell(x, y - 1), zone, check)
      filled += this.Zone_Span(XY_Cell(x, y + 1), zone, check)
    }
    return filled
  }

  /** A cell near `cell` that something with this kind of movement can enter, or 0. With a `zone` other than -1 it also has to be in that zone. */
  Nearby_Location(cell: number, speed: number, zone = -1, check: number = MZONE_NORMAL): number {
    const topten: number[] = []
    const xx = Cell_X(cell)
    const yy = Cell_Y(cell)

    /*
    **	Determine the limits of the scanning in the four directions so that
    **	it won't scan past the edge of the world.
    */
    const left = xx - this.MapCellX
    const right = this.MapCellWidth - left - 1
    const top = yy - this.MapCellY
    const bottom = this.MapCellHeight - top - 1

    const Examine = (newcell: number): void => {
      if (Map.In_Radar(newcell) && Map.Array[newcell]!.Is_Clear_To_Move(speed, false, false, zone, check)) {
        topten.push(newcell)
      }
    }

    /*
    **	Radiate outward from the specified location, looking for the closest
    **	location that is generally clear.
    */
    for (let radius = 0; radius < MAP_CELL_W / 2; radius++) {
      /*
      **	Scan the top and bottom rows of the "box".
      */
      for (let x = -radius; x <= radius; x++) {
        if (x >= -left && radius <= top) Examine(XY_Cell(xx + x, yy - radius))
        if (topten.length === 10) break

        if (x <= right && radius <= bottom) Examine(XY_Cell(xx + x, yy + radius))
        if (topten.length === 10) break
      }

      if (topten.length === 10) break

      /*
      **	Scan the left and right columns of the "box".
      */
      for (let y = -(radius - 1); y <= radius - 1; y++) {
        if (y >= -top && radius <= left) Examine(XY_Cell(xx - radius, yy + y))
        if (topten.length === 10) break

        if (y <= bottom && radius <= right) Examine(XY_Cell(xx + radius, yy + y))
        if (topten.length === 10) break
      }

      if (topten.length > 0) break
    }

    if (topten.length > 0) {
      return topten[Frame % topten.length]!
    }
    return 0
  }

  /** Whose base is near the cell, and in which part of the base the cell lies. */
  Base_Region(cell: number, house: Ref<number>, zone: Ref<number>): boolean {
    if (cell >>> 0 < MAP_CELL_TOTAL && this.In_Radar(cell)) {
      for (house.Value = HOUSE_FIRST; house.Value < HOUSE_COUNT; house.Value++) {
        const h = HouseClass.As_Pointer(house.Value)

        if (h !== null && h.IsActive && !h.IsDefeated && h.Center !== 0) {
          zone.Value = h.Which_Zone_Cell(cell)
          if (zone.Value !== ZONE_NONE) {
            return true
          }
        }
      }
    }
    return false
  }

  Destroy_Bridge_At(cell: number): boolean {
    if (this.In_Radar(cell) && !Special.IsCaptureTheFlag) {
      const cellptr = this.Array[cell]!
      let ttype = cellptr.TType

      if (ttype === TEMPLATE_BRIDGE1 || ttype === TEMPLATE_BRIDGE2) {
        const icon = cellptr.TIcon
        const w = TemplateTypeClass.As_Reference(ttype).Width
        const h = TemplateTypeClass.As_Reference(ttype).Height

        cell -= icon % w
        cell -= MAP_CELL_W * ((icon / w) | 0)

        if (ttype === TEMPLATE_BRIDGE1) {
          TemplateClass.New(TEMPLATE_BRIDGE1H, cell)
        } else {
          TemplateClass.New(TEMPLATE_BRIDGE2H, cell)
        }

        AnimClass.New(ANIM_NAPALM3, Cell_Coord(cell + (w >> 1) + (h >> 1) * MAP_CELL_W))
      }

      if (ttype === TEMPLATE_BRIDGE1H || ttype === TEMPLATE_BRIDGE2H) {
        const icon = cellptr.TIcon
        const bridge_w = TemplateTypeClass.As_Reference(ttype).Width
        const bridge_h = TemplateTypeClass.As_Reference(ttype).Height

        cell -= icon % bridge_w
        cell -= MAP_CELL_W * ((icon / bridge_w) | 0)

        if (ttype === TEMPLATE_BRIDGE1H) {
          TemplateClass.New(TEMPLATE_BRIDGE1D, cell)
        } else {
          TemplateClass.New(TEMPLATE_BRIDGE2D, cell)
        }

        Scen.BridgeCount--
        Scen.IsBridgeChanged = true
        AnimClass.New(ANIM_NAPALM3, Cell_Coord(cell + (bridge_w >> 1) + (bridge_h >> 1) * MAP_CELL_W))
        Map.Zone_Reset(MZONEF_ALL)

        /*
        ** Now, loop through all the bridge cells and find anyone standing
        ** on a destroyed part (which is now river), and nuke them.
        */
        for (let y = 0; y < bridge_h; y++) {
          for (let x = 0; x < bridge_w; x++) {
            const bridge_cell = this.Array[cell]!
            if (bridge_cell.TType === ttype) {
              /*
              **	Any unit that is firing on the bridge at this location, will stop
              **	firing because the bridge has been destroyed.
              */
              Detach_This_From_All(As_Target_Cell(cell), true)

              Destroy_Occupiers(bridge_cell)
            }
            cell++
          }
          cell += MAP_CELL_W - bridge_w
        }
        Shake_The_Screen(3)

        return true
      } else {
        /*
        ** All this code is for the multi-part bridges.
        */
        if (ttype >= TEMPLATE_BRIDGE_1A && ttype <= TEMPLATE_BRIDGE_3E) {
          const icon = cellptr.TIcon
          const w = TemplateTypeClass.As_Reference(ttype).Width
          const h = TemplateTypeClass.As_Reference(ttype).Height

          cell -= icon % w
          cell -= MAP_CELL_W * ((icon / w) | 0)
          switch (ttype) {
            case TEMPLATE_BRIDGE_1A:
            case TEMPLATE_BRIDGE_1B:
            case TEMPLATE_BRIDGE_2A:
            case TEMPLATE_BRIDGE_2B:
            case TEMPLATE_BRIDGE_3A:
            case TEMPLATE_BRIDGE_3B:
              ttype++
              TemplateClass.New(ttype, cell)
              break
          }

          /*
          ** If we were a middle piece that just got blown up, update the
          ** adjoining pieces to make sure they're shaped properly.
          */
          if (ttype === TEMPLATE_BRIDGE_3C) {
            // check the template below us, at x-1, y+1
            let cell2 = cell + (MAP_CELL_W - 1)
            let celptr = this.Array[cell2]!
            if (celptr.TType === TEMPLATE_BRIDGE_3C) {
              // It was also destroyed.  Update us and it.
              TemplateClass.New(TEMPLATE_BRIDGE_3D, cell)
              TemplateClass.New(TEMPLATE_BRIDGE_3E, cell2)
            }

            // Now check the template above us, at x+1, y-1.
            cell2 = cell - (MAP_CELL_W - 1)
            celptr = this.Array[cell2]!
            if (celptr.TType === TEMPLATE_BRIDGE_3C) {
              if (cellptr.TType === TEMPLATE_BRIDGE_3D) {
                // if we're already one-sided, turn us to all water
                TemplateClass.New(TEMPLATE_BRIDGE_3F, cell)
              } else {
                TemplateClass.New(TEMPLATE_BRIDGE_3E, cell)
              }
              TemplateClass.New(TEMPLATE_BRIDGE_3D, cell2)
            }
            Map.Zone_Reset(MZONEF_ALL)
          }

          /*
          ** If we're an end bridge piece, update the adjoining piece to
          ** be the proper shape.
          */
          if (cellptr.TType === TEMPLATE_BRIDGE_1C) {
            Scen.BridgeCount--
            Scen.IsBridgeChanged = true

            // Point to the template below us, x-1, y+2
            const cell2 = cell + MAP_CELL_W * 2 - 1
            switch (this.Array[cell2]!.TType) {
              case TEMPLATE_BRIDGE_3A:
              case TEMPLATE_BRIDGE_3B:
              case TEMPLATE_BRIDGE_3C:
                TemplateClass.New(TEMPLATE_BRIDGE_3E, cell2)
                break
              case TEMPLATE_BRIDGE_3D:
                TemplateClass.New(TEMPLATE_BRIDGE_3F, cell2)
                break
            }
          } else {
            if (cellptr.TType === TEMPLATE_BRIDGE_2C) {
              // Point to the template above us, x+2, y-1
              const cell2 = cell - (MAP_CELL_W - 2)
              switch (this.Array[cell2]!.TType) {
                case TEMPLATE_BRIDGE_3A:
                case TEMPLATE_BRIDGE_3B:
                case TEMPLATE_BRIDGE_3C:
                  TemplateClass.New(TEMPLATE_BRIDGE_3D, cell2)
                  break
                case TEMPLATE_BRIDGE_3E:
                  TemplateClass.New(TEMPLATE_BRIDGE_3F, cell2)
                  break
              }
            }
          }
          if (
            cellptr.TType === TEMPLATE_BRIDGE_1C ||
            cellptr.TType === TEMPLATE_BRIDGE_2C ||
            (cellptr.TType >= TEMPLATE_BRIDGE_3C && cellptr.TType <= TEMPLATE_BRIDGE_3E)
          ) {
            /*
            **	tdata counts on over the rows while cell moves down as well. So from the
            **	second row on, the original detaches other cells than the ones it clears.
            */
            let tdata = 0
            for (let y = 0; y < h; y++) {
              for (let x = 0; x < w; x++) {
                const ptr = this.Array[cell + x]!
                if (ptr.TType === cellptr.TType || ptr.Land_Type() === LAND_RIVER || ptr.Land_Type() === LAND_WATER) {
                  Detach_This_From_All(As_Target_Cell(cell + tdata), true)

                  Destroy_Occupiers(ptr)
                }
                tdata++
              }
              cell += MAP_CELL_W
            }
            Shake_The_Screen(3)
            Map.Zone_Reset(MZONEF_ALL)
            return true
          }
          Shake_The_Screen(3)
        }
      }
    }
    return false
  }

  /** C++ `Detach(ObjectClass *)`. It does nothing here either. */
  Detach_Object(_object: ObjectClass | null): void {}

  /** C++ `Detach(TARGET, bool)`: takes a trigger that goes away out of the map. */
  Detach_Target_Bool(target: number, _all = true): void {
    if (Is_Target_Trigger(target)) {
      const trigger = As_Trigger(target)!

      /*
      **	Remove this trigger from the map zone/line tracking list.
      */
      const index = MapTriggers.indexOf(trigger)
      if (index !== -1) MapTriggers.splice(index, 1)

      /*
      **	Loop through all cells; remove any reference to this trigger
      */
      const id = Triggers.ID(trigger)
      for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
        if (this.Array[cell]!.Trigger === id) {
          this.Array[cell]!.Trigger = -1
        }
      }
    }
  }

  Intact_Bridge_Count(): number {
    /*
    **	Count all non-destroyed bridges on the map.
    */
    let count = 0
    for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
      const cellptr = this.Array[cell]!
      switch (cellptr.TType) {
        case TEMPLATE_BRIDGE1:
        case TEMPLATE_BRIDGE1H:
        case TEMPLATE_BRIDGE2:
        case TEMPLATE_BRIDGE2H:
        case TEMPLATE_BRIDGE_1A:
        case TEMPLATE_BRIDGE_1B:
          if (cellptr.TIcon === 6) {
            count++
          }
          break
      }
    }

    return count
  }

  Pick_Random_Location(): number {
    const x = Map.MapCellX + Random_Pick(0, Map.MapCellWidth - 1)
    const y = Map.MapCellY + Random_Pick(0, Map.MapCellHeight - 1)

    return XY_Cell(x, y)
  }

  Shroud_The_Map(): void {
    for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
      const cellptr = Map.Array[cell]!
      if (cellptr.IsMapped || cellptr.IsVisible) {
        cellptr.Redraw_Objects()
        /*
        ** BG: remove "ring of darkness" around edge of map.
        */
        const x = Cell_X(cell)
        const y = Cell_Y(cell)
        if (x >= Map.MapCellX && x < Map.MapCellX + Map.MapCellWidth && y >= Map.MapCellY && y < Map.MapCellY + Map.MapCellHeight) {
          cellptr.IsMapped = false
          cellptr.IsVisible = false
        }
      }
    }
    const layer = DisplayClass.Layer[LAYER_GROUND]!
    for (let obj_index = 0; obj_index < layer.Count(); obj_index++) {
      const layer_object = layer.Objects[obj_index]!
      if (layer_object.Is_Techno() && Houses.Deref((layer_object as TechnoClass).House) === G.PlayerPtr) {
        layer_object.Look()
      }
    }
    this.Flag_To_Redraw(true)
  }

  ID(ptr: CellClass): number {
    return ptr.ID
  }
}
