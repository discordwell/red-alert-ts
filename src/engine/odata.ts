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

// Translated to TypeScript and changed: ODATA.CPP and its header.

import {
  Coord_Whole, G, HouseClass, LAND_CLEAR, LAND_ROCK, LAND_TIBERIUM, LAND_WALL, LAND_WATER, ObjectClass, ObjectTypeClass, OVERLAY_BARBWIRE_WALL,
  OVERLAY_BRICK_WALL, OVERLAY_COUNT, OVERLAY_CYCLONE_WALL, OVERLAY_FENCE, OVERLAY_FIRST, OVERLAY_FLAG_SPOT, OVERLAY_GEMS1, OVERLAY_GEMS2,
  OVERLAY_GEMS3, OVERLAY_GEMS4, OVERLAY_GOLD1, OVERLAY_GOLD2, OVERLAY_GOLD3, OVERLAY_GOLD4, OVERLAY_NONE, OVERLAY_SANDBAG_WALL, OVERLAY_STEEL_CRATE,
  OVERLAY_V12, OVERLAY_V13, OVERLAY_V14, OVERLAY_V15, OVERLAY_V16, OVERLAY_V17, OVERLAY_V18, OVERLAY_WATER_CRATE, OVERLAY_WOOD_CRATE,
  OVERLAY_WOOD_WALL, OverlayClass, OverlayTypes, REFRESH_EOL, Retrieve, RTTI_OVERLAYTYPE, Theaters, TXT_BARBWIRE_WALL, TXT_BRICK_WALL, TXT_CIV12,
  TXT_CIV13, TXT_CIV14, TXT_CIV15, TXT_CIV16, TXT_CIV17, TXT_CIV18, TXT_CYCLONE_WALL, TXT_FENCE, TXT_FLAG_SPOT, TXT_GEMS, TXT_GOLD, TXT_SANDBAG_WALL,
  TXT_STEEL_CRATE, TXT_WATER_CRATE, TXT_WOOD_CRATE, TXT_WOOD_WALL, Untranslated, type COORDINATE,
} from './all.ts'

/** The arguments of the constructor for each type, in the order of OverlayType, which is the order of Init_Heap. */
const Types: readonly Parameters<OverlayTypeClass['Construct_OverlayType']>[] = [
  // iconset, ininame, fullname, ground, damagelevels, damagepoints,
  // isradarvisible, iswooden, istarget, iscrushable, istiberium, high, theater, walltype, iscrate
  [OVERLAY_SANDBAG_WALL, 'SBAG', TXT_SANDBAG_WALL, LAND_WALL, 1, 20, true, false, true, true, false, false, false, true, false],
  [OVERLAY_CYCLONE_WALL, 'CYCL', TXT_CYCLONE_WALL, LAND_WALL, 2, 10, true, false, true, true, false, false, false, true, false],
  [OVERLAY_BRICK_WALL, 'BRIK', TXT_BRICK_WALL, LAND_WALL, 3, 70, true, false, true, false, false, true, false, true, false],
  [OVERLAY_BARBWIRE_WALL, 'BARB', TXT_BARBWIRE_WALL, LAND_WALL, 1, 2, true, false, true, true, false, false, false, true, false],
  [OVERLAY_WOOD_WALL, 'WOOD', TXT_WOOD_WALL, LAND_WALL, 1, 2, true, true, true, true, false, false, false, true, false],
  [OVERLAY_GOLD1, 'GOLD01', TXT_GOLD, LAND_TIBERIUM, 0, 0, true, false, false, false, true, false, true, false, false],
  [OVERLAY_GOLD2, 'GOLD02', TXT_GOLD, LAND_TIBERIUM, 0, 0, true, false, false, false, true, false, true, false, false],
  [OVERLAY_GOLD3, 'GOLD03', TXT_GOLD, LAND_TIBERIUM, 0, 0, true, false, false, false, true, false, true, false, false],
  [OVERLAY_GOLD4, 'GOLD04', TXT_GOLD, LAND_TIBERIUM, 0, 0, true, false, false, false, true, false, true, false, false],
  [OVERLAY_GEMS1, 'GEM01', TXT_GEMS, LAND_TIBERIUM, 0, 0, true, false, false, false, true, false, true, false, false],
  [OVERLAY_GEMS2, 'GEM02', TXT_GEMS, LAND_TIBERIUM, 0, 0, true, false, false, false, true, false, true, false, false],
  [OVERLAY_GEMS3, 'GEM03', TXT_GEMS, LAND_TIBERIUM, 0, 0, true, false, false, false, true, false, true, false, false],
  [OVERLAY_GEMS4, 'GEM04', TXT_GEMS, LAND_TIBERIUM, 0, 0, true, false, false, false, true, false, true, false, false],
  [OVERLAY_V12, 'V12', TXT_CIV12, LAND_ROCK, 0, 0, false, false, false, true, false, false, true, false, false],
  [OVERLAY_V13, 'V13', TXT_CIV13, LAND_ROCK, 0, 0, false, false, false, true, false, false, true, false, false],
  [OVERLAY_V14, 'V14', TXT_CIV14, LAND_ROCK, 0, 0, false, false, false, true, false, false, true, false, false],
  [OVERLAY_V15, 'V15', TXT_CIV15, LAND_ROCK, 0, 0, false, false, false, true, false, false, true, false, false],
  [OVERLAY_V16, 'V16', TXT_CIV16, LAND_ROCK, 0, 0, false, false, false, true, false, false, true, false, false],
  [OVERLAY_V17, 'V17', TXT_CIV17, LAND_ROCK, 0, 0, false, false, false, true, false, false, true, false, false],
  [OVERLAY_V18, 'V18', TXT_CIV18, LAND_ROCK, 0, 0, false, false, false, true, false, false, true, false, false],
  [OVERLAY_FLAG_SPOT, 'FPLS', TXT_FLAG_SPOT, LAND_CLEAR, 0, 0, true, false, false, false, false, false, false, false, false],
  [OVERLAY_WOOD_CRATE, 'WCRATE', TXT_WOOD_CRATE, LAND_CLEAR, 0, 0, false, false, false, false, false, false, false, false, true],
  [OVERLAY_STEEL_CRATE, 'SCRATE', TXT_STEEL_CRATE, LAND_CLEAR, 0, 0, false, false, false, false, false, false, false, false, true],
  [OVERLAY_FENCE, 'FENC', TXT_FENCE, LAND_WALL, 2, 10, true, false, true, true, false, false, false, true, false],
  [OVERLAY_WATER_CRATE, 'WWCRATE', TXT_WATER_CRATE, LAND_WATER, 0, 0, false, false, false, false, false, false, false, false, true],
]

const _simple = [0, REFRESH_EOL]

export class OverlayTypeClass extends ObjectTypeClass {
  Type: number = 0
  Land: number = 0
  DamageLevels: number = 0
  DamagePoints: number = 0
  IsTheater: boolean = false
  IsWall: boolean = false
  IsHigh: boolean = false
  IsTiberium: boolean = false
  IsWooden: boolean = false
  IsCrate: boolean = false
  IsRadarVisible: boolean = false

  Construct_OverlayType(
    iconset: number, ininame: string, fullname: number, ground: number, damagelevels: number, damagepoints: number,
    isradarvisible: boolean, iswooden: boolean, istarget: boolean, iscrushable: boolean, istiberium: boolean,
    high: boolean, theater: boolean, walltype: boolean, iscrate: boolean,
  ): void {
    this.Construct_ObjectType(RTTI_OVERLAYTYPE, iconset, false, true, false, istarget, true, false, false, fullname, ininame)
    this.Type = iconset
    this.Land = ground
    this.DamageLevels = damagelevels
    this.DamagePoints = damagepoints
    this.IsTheater = theater
    this.IsWall = walltype
    this.IsHigh = high
    this.IsTiberium = istiberium
    this.IsWooden = iswooden
    this.IsCrate = iscrate
    this.IsRadarVisible = isradarvisible
    this.IsCrushable = iscrushable
  }

  Destruct_OverlayType(): void {
    this.Destruct_ObjectType()
  }

  /** C++ new: null when the heap is full. */
  static New(...type: Parameters<OverlayTypeClass['Construct_OverlayType']>): OverlayTypeClass | null {
    const object = OverlayTypes.Allocate()
    if (object === null) return null
    object.Construct_OverlayType(...type)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_OverlayType()
    OverlayTypes.Free(this)
  }

  /** The place in the heap is also the number of the type. */
  static Init_Heap(): void {
    for (const type of Types) OverlayTypeClass.New(...type)
  }

  static override One_Time(): void {}

  static From_Name(name: string | null): number {
    if (name !== null) {
      for (let index: number = OVERLAY_FIRST; index < OVERLAY_COUNT; index++) {
        if (OverlayTypeClass.As_Reference(index).IniName.toUpperCase() === name.toUpperCase()) return index
      }
    }
    return OVERLAY_NONE
  }

  override Occupy_List(_placement?: boolean): readonly number[] {
    return _simple
  }

  /** The nine pixels of frame `data`, or null while RadarIcon is not filled. */
  Radar_Icon(data: number): Uint8Array | null {
    const icon = this.Get_Radar_Data() as Uint8Array | null
    return icon === null ? null : icon.subarray(data * 9 + 2)
  }

  override Create_And_Place(cell: number, _house?: number): boolean {
    return OverlayClass.New(this.Type, cell) !== null
  }

  override Create_One_Of(_house: HouseClass | null): ObjectClass | null {
    return OverlayClass.New(this.Type, -1)
  }

  Draw_It(_x: number, _y: number, _data: number): void {
    throw new Untranslated('OverlayTypeClass::Draw_It')
  }

  /** The C++ also fills RadarIcon here, with Get_Radar_Icon. Only the picture of the radar reads it, so that is left to whoever draws the radar. */
  static Init(theater: number): void {
    if (theater !== G.LastTheater) {
      for (let index: number = OVERLAY_FIRST; index < OVERLAY_COUNT; index++) {
        const overlay = OverlayTypeClass.As_Reference(index)
        overlay.ImageData = Retrieve(`${overlay.IniName}.${overlay.IsTheater ? Theaters[theater]!.Suffix : 'SHP'}`)
      }
    }
  }

  static As_Reference(type: number): OverlayTypeClass {
    return OverlayTypes.Ptr(type)
  }

  override Coord_Fixup(coord: COORDINATE): COORDINATE {
    return Coord_Whole(coord)
  }
}
