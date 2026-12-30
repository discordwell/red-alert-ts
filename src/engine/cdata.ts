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

// Translated to TypeScript and changed: CDATA.CPP and its header.

import {
  Coord_Whole, HouseClass, ObjectClass, ObjectTypeClass, Retrieve, TemplateClass, TemplateTypes, Theaters,
  LAND_BEACH, LAND_CLEAR, LAND_RIVER, LAND_ROAD, LAND_ROCK, LAND_ROUGH, LAND_WATER, MAP_CELL_W, REFRESH_EOL, RTTI_TEMPLATETYPE,
  TEMPLATE_COUNT, TEMPLATE_FIRST, TEMPLATE_NONE, THEATERF_INTERIOR, THEATERF_SNOW, THEATERF_TEMPERATE,
  TXT_BRIDGE, TXT_CLEAR, TXT_INTERIOR, TXT_PATCH, TXT_RIVER, TXT_ROAD, TXT_ROCK, TXT_SHORE, TXT_SLOPE, TXT_WATER,
} from './all.ts'
import { Get_IconSet_ControlMap, Get_IconSet_MapHeight, Get_IconSet_MapWidth, Get_Icon_Set_Map } from '../formats/iconset.ts'

/**
 * The arguments of the constructor for every type, in the order in which Init_Heap allocates them. That is the order of the enum TemplateType,
 * so the place in this list is the type. Neighbours that differ only by their name share a row: theaters, full name, INI names.
 */
const Types: readonly (readonly [theater: number, fullname: number, ininames: string])[] = [
  [THEATERF_TEMPERATE | THEATERF_SNOW | THEATERF_INTERIOR, TXT_CLEAR, 'CLEAR1'],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_WATER, 'W1 W2'],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_SHORE, `
    SH01 SH02 SH03 SH04 SH05 SH06 SH07 SH08 SH09 SH10 SH11 SH12 SH13 SH14 SH15 SH16 SH17 SH18 SH19 SH20 SH21 SH22 SH23 SH24 SH25 SH26 SH27
    SH28 SH29 SH30 SH31 SH32 SH33 SH34 SH35 SH36 SH37 SH38 SH39 SH40 SH41 SH42 SH43 SH44 SH45 SH46 SH47 SH48 SH49 SH50 SH51 SH52 SH53 SH54
    SH55 SH56 WC01 WC02 WC03 WC04 WC05 WC06 WC07 WC08 WC09 WC10 WC11 WC12 WC13 WC14 WC15 WC16 WC17 WC18 WC19 WC20 WC21 WC22 WC23 WC24 WC25
    WC26 WC27 WC28 WC29 WC30 WC31 WC32 WC33 WC34 WC35 WC36 WC37 WC38`],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_SLOPE, 'B1 B2 B3 B4 B5 B6'],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_PATCH, 'P01 P02 P03 P04 P07 P08 P13 P14 P15'],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_RIVER, `
    RV01 RV02 RV03 RV04 RV05 RV06 RV07 RV08 RV09 RV10 RV11 RV12 RV13 FALLS1 FALLS1A FALLS2 FALLS2A FORD1 FORD2`],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_BRIDGE, 'BRIDGE1 BRIDGE1D BRIDGE2 BRIDGE2D'],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_SLOPE, `
    S01 S02 S03 S04 S05 S06 S07 S08 S09 S10 S11 S12 S13 S14 S15 S16 S17 S18 S19 S20 S21 S22 S23 S24 S25 S26 S27 S28 S29 S30 S31 S32 S33 S34
    S35 S36 S37 S38`],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_ROAD, `
    D01 D02 D03 D04 D05 D06 D07 D08 D09 D10 D11 D12 D13 D14 D15 D16 D17 D18 D19 D20 D21 D22 D23 D24 D25 D26 D27 D28 D29 D30 D31 D32 D33 D34
    D35 D36 D37 D38 D39 D40 D41 D42 D43`],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_ROCK, 'RF01 RF02 RF03 RF04 RF05 RF06 RF07 RF08 RF09 RF10 RF11'],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_ROAD, 'D44 D45'],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_RIVER, 'RV14 RV15 RC01 RC02 RC03 RC04'],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_BRIDGE, 'BR1A BR1B BR1C BR2A BR2B BR2C BR3A BR3B BR3C BR3D BR3E BR3F'],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_RIVER, 'F01 F02 F03 F04 F05 F06'],
  [THEATERF_INTERIOR, TXT_INTERIOR, `
    ARRO0001 ARRO0002 ARRO0003 ARRO0004 ARRO0005 ARRO0006 ARRO0007 ARRO0008 ARRO0009 ARRO0010 ARRO0011 ARRO0012 ARRO0013 ARRO0014 ARRO0015
    FLOR0001 FLOR0002 FLOR0003 FLOR0004 FLOR0005 FLOR0006 FLOR0007 GFLR0001 GFLR0002 GFLR0003 GFLR0004 GFLR0005 GSTR0001 GSTR0002 GSTR0003
    GSTR0004 GSTR0005 GSTR0006 GSTR0007 GSTR0008 GSTR0009 GSTR0010 GSTR0011 LWAL0001 LWAL0002 LWAL0003 LWAL0004 LWAL0005 LWAL0006 LWAL0007
    LWAL0008 LWAL0009 LWAL0010 LWAL0011 LWAL0012 LWAL0013 LWAL0014 LWAL0015 LWAL0016 LWAL0017 LWAL0018 LWAL0019 LWAL0020 LWAL0021 LWAL0022
    LWAL0023 LWAL0024 LWAL0025 LWAL0026 LWAL0027 STRP0001 STRP0002 STRP0003 STRP0004 STRP0005 STRP0006 STRP0007 STRP0008 STRP0009 STRP0010
    STRP0011 WALL0001 WALL0002 WALL0003 WALL0004 WALL0005 WALL0006 WALL0007 WALL0008 WALL0009 WALL0010 WALL0011 WALL0012 WALL0013 WALL0014
    WALL0015 WALL0016 WALL0017 WALL0018 WALL0019 WALL0020 WALL0021 WALL0022 WALL0023 WALL0024 WALL0025 WALL0026 WALL0027 WALL0028 WALL0029
    WALL0030 WALL0031 WALL0032 WALL0033 WALL0034 WALL0035 WALL0036 WALL0037 WALL0038 WALL0039 WALL0040 WALL0041 WALL0042 WALL0043 WALL0044
    WALL0045 WALL0046 WALL0047 WALL0048 WALL0049`],
  [THEATERF_TEMPERATE | THEATERF_SNOW, TXT_BRIDGE, 'BRIDGE1H BRIDGE2H BR1X BR2X BRIDGE1X BRIDGE2X'],
  [THEATERF_INTERIOR, TXT_INTERIOR, `
    XTRA0001 XTRA0002 XTRA0003 XTRA0004 XTRA0005 XTRA0006 XTRA0007 XTRA0008 XTRA0009 XTRA0010 XTRA0011 XTRA0012 XTRA0013 XTRA0014 XTRA0015
    XTRA0016`],
  [THEATERF_TEMPERATE, TXT_ROCK, 'HILL01'],
]

/** What a colour of the control map of an icon set stands for. */
const _land = [
  LAND_CLEAR,
  LAND_CLEAR,
  LAND_CLEAR,
  LAND_CLEAR, // Clear
  LAND_CLEAR,
  LAND_CLEAR,
  LAND_BEACH, // Beach
  LAND_CLEAR,
  LAND_ROCK, // Rock
  LAND_ROAD, // Road
  LAND_WATER, // Water
  LAND_RIVER, // River
  LAND_CLEAR,
  LAND_CLEAR,
  LAND_ROUGH, // Rough
  LAND_CLEAR,
]

const _occupy: number[] = new Array(13 * 8 + 5).fill(0)

export class TemplateTypeClass extends ObjectTypeClass {
  Type: number = 0
  /** Bit 1 << TheaterType is set for each theater that has this template. */
  Theater: number = 0
  /** In icons. Both are 8 bits wide. Init sets them for the types of its theater, and the others keep what they had. */
  Width: number = 0
  Height: number = 0

  /** C++ new: null when the heap is full. */
  static New(iconset: number, theater: number, ininame: string, fullname: number): TemplateTypeClass | null {
    const object = TemplateTypes.Allocate()
    if (object === null) return null
    object.Construct_TemplateType(iconset, theater, ininame, fullname)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    TemplateTypes.Free(this)
  }

  Construct_TemplateType(iconset: number, theater: number, ininame: string, fullname: number): void {
    this.Construct_ObjectType(RTTI_TEMPLATETYPE, iconset, false, true, false, false, true, true, false, fullname, ininame)
    this.Type = iconset
    this.Theater = theater
    this.Width = 0
    this.Height = 0
  }

  static Init_Heap(): void {
    /*
    **	These template type class objects must be allocated in the exact order that they
    **	are specified in the TemplateType enumeration. This is necessary because the heap
    **	allocation block index serves double duty as the type number index.
    */
    let type = TEMPLATE_FIRST
    for (const [theater, fullname, ininames] of Types) {
      for (const ininame of ininames.trim().split(/\s+/)) {
        TemplateTypeClass.New(type++, theater, ininame, fullname)
      }
    }
  }

  Land_Type(icon: number): number {
    const icontrol = this.Get_Image_Data() as Uint8Array | null

    if (icontrol !== null) {
      const map = Get_IconSet_ControlMap(icontrol)
      return _land[map[icon % (Get_IconSet_MapWidth(icontrol) * Get_IconSet_MapHeight(icontrol))]!]!
    }
    return LAND_CLEAR
  }

  static From_Name(name: string): number {
    for (let index = TEMPLATE_FIRST; index < TEMPLATE_COUNT; index++) {
      if (TemplateTypeClass.As_Reference(index).IniName.toLowerCase() === name.toLowerCase()) {
        return index
      }
    }
    return TEMPLATE_NONE
  }

  /** The cells that the template covers, as offsets from its first one. REFRESH_EOL ends the list. The next call overwrites it. */
  override Occupy_List(_placement = false): readonly number[] {
    const iconset = this.Get_Image_Data() as Uint8Array
    const map = Get_Icon_Set_Map(iconset)

    let ptr = 0
    for (let index = 0; index < this.Width * this.Height; index++) {
      if (map[index] !== 0xFF) {
        _occupy[ptr++] = (index % this.Width) + ((index / this.Width) | 0) * MAP_CELL_W
      }
    }
    _occupy[ptr] = REFRESH_EOL

    return _occupy
  }

  static Init(theater: number): void {
    for (let index = TEMPLATE_FIRST; index < TEMPLATE_COUNT; index++) {
      const tplate = TemplateTypeClass.As_Reference(index)

      tplate.ImageData = null
      if (tplate.Theater & (1 << theater)) {
        const ptr = Retrieve(`${tplate.IniName}.${Theaters[theater]!.Suffix}`)
        tplate.ImageData = ptr

        tplate.Width = ptr === null ? 0 : Get_IconSet_MapWidth(ptr) & 0xFF
        tplate.Height = ptr === null ? 0 : Get_IconSet_MapHeight(ptr) & 0xFF
      }
    }
  }

  override Create_And_Place(cell: number, _house?: number): boolean {
    if (TemplateClass.New(this.Type, cell) !== null) {
      return true
    }
    return false
  }

  override Create_One_Of(_house: HouseClass | null): ObjectClass | null {
    return TemplateClass.New(this.Type, -1)
  }

  static override One_Time(): void {}

  static As_Reference(type: number): TemplateTypeClass {
    return TemplateTypes.Ptr(type)
  }

  override Coord_Fixup(coord: number): number {
    return Coord_Whole(coord)
  }
}
