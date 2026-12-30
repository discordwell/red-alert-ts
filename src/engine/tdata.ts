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

// Translated to TypeScript and changed: TDATA.CPP and its header.

import {
  ARMOR_WOOD, Coord_Whole, G, HouseClass, MAP_CELL_W, ObjectClass, ObjectTypeClass, REFRESH_EOL, Retrieve, RTTI_TERRAINTYPE, TERRAIN_BOXES01,
  TERRAIN_BOXES02, TERRAIN_BOXES03, TERRAIN_BOXES04, TERRAIN_BOXES05, TERRAIN_BOXES06, TERRAIN_BOXES07, TERRAIN_BOXES08, TERRAIN_BOXES09,
  TERRAIN_CLUMP1, TERRAIN_CLUMP2, TERRAIN_CLUMP3, TERRAIN_CLUMP4, TERRAIN_CLUMP5, TERRAIN_COUNT, TERRAIN_FIRST, TERRAIN_ICE01, TERRAIN_ICE02,
  TERRAIN_ICE03, TERRAIN_ICE04, TERRAIN_ICE05, TERRAIN_MINE, TERRAIN_NONE, TERRAIN_TREE1, TERRAIN_TREE10, TERRAIN_TREE11, TERRAIN_TREE12,
  TERRAIN_TREE13, TERRAIN_TREE14, TERRAIN_TREE15, TERRAIN_TREE16, TERRAIN_TREE17, TERRAIN_TREE2, TERRAIN_TREE3, TERRAIN_TREE5, TERRAIN_TREE6,
  TERRAIN_TREE7, TERRAIN_TREE8, TerrainClass, TerrainTypes, THEATER_TEMPERATE, THEATERF_INTERIOR, THEATERF_SNOW, THEATERF_TEMPERATE, Theaters,
  TXT_CRATES, TXT_ICE, TXT_ORE_MINE, TXT_TREE, XYP_Coord, type COORDINATE,
} from './all.ts'

const _List000011101000 = [MAP_CELL_W, MAP_CELL_W + 1, MAP_CELL_W + 2, MAP_CELL_W * 2, REFRESH_EOL]
const _List000110 = [MAP_CELL_W, MAP_CELL_W + 1, REFRESH_EOL]
const _List001011100110 = [2, MAP_CELL_W, MAP_CELL_W + 1, MAP_CELL_W + 2, MAP_CELL_W * 2 + 1, MAP_CELL_W * 2 + 2, REFRESH_EOL]
const _List0010 = [MAP_CELL_W, REFRESH_EOL]
const _List0011 = [MAP_CELL_W, MAP_CELL_W + 1, REFRESH_EOL]
const _List001 = [2, REFRESH_EOL]
const _List010110 = [1, MAP_CELL_W, MAP_CELL_W + 1, REFRESH_EOL]
const _List01 = [1, REFRESH_EOL]
const _List11 = [0, 1, REFRESH_EOL]
const _List1001 = [0, MAP_CELL_W + 1, REFRESH_EOL]
const _List1010 = [0, MAP_CELL_W, REFRESH_EOL]
const _List101001 = [0, 2, MAP_CELL_W + 2, REFRESH_EOL]
const _List10 = [0, REFRESH_EOL]
const _List110000011001 = [0, 1, MAP_CELL_W + 3, MAP_CELL_W * 2, MAP_CELL_W * 2 + 3, REFRESH_EOL]
const _List110001 = [0, 1, MAP_CELL_W + 2, REFRESH_EOL]
const _List1100 = [0, 1, REFRESH_EOL]
const _List110110 = [0, 1, MAP_CELL_W, MAP_CELL_W + 1, REFRESH_EOL]
const _List1101 = [0, 1, MAP_CELL_W + 1, REFRESH_EOL]
const _List1111 = [0, 1, MAP_CELL_W, MAP_CELL_W + 1, REFRESH_EOL]
const _List111000010110 = [0, 1, 2, MAP_CELL_W + 3, MAP_CELL_W * 2 + 1, MAP_CELL_W * 2 + 2, REFRESH_EOL]

/** The arguments of the constructor for each type, in the order of TerrainType, which is the order of Init_Heap. */
const Types: readonly Parameters<TerrainTypeClass['Construct_TerrainType']>[] = [
  // terrain, theater, centerbase, is_immune, is_water, ininame, fullname, occupy, overlap
  [TERRAIN_TREE1, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(11, 41), false, false, 'T01', TXT_TREE, _List0010, _List1001],
  [TERRAIN_TREE2, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(11, 44), false, false, 'T02', TXT_TREE, _List0010, _List1001],
  [TERRAIN_TREE3, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(12, 45), false, false, 'T03', TXT_TREE, _List0010, _List1001],
  [TERRAIN_TREE5, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(15, 41), false, false, 'T05', TXT_TREE, _List0010, _List1001],
  [TERRAIN_TREE6, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(16, 37), false, false, 'T06', TXT_TREE, _List0010, _List1001],
  [TERRAIN_TREE7, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(15, 41), false, false, 'T07', TXT_TREE, _List0010, _List1001],
  [TERRAIN_TREE8, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(14, 22), false, false, 'T08', TXT_TREE, _List10, _List01],
  [TERRAIN_TREE10, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(25, 43), false, false, 'T10', TXT_TREE, _List0011, _List1100],
  [TERRAIN_TREE11, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(23, 44), false, false, 'T11', TXT_TREE, _List0011, _List1100],
  [TERRAIN_TREE12, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(14, 36), false, false, 'T12', TXT_TREE, _List0010, _List1001],
  [TERRAIN_TREE13, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(19, 40), false, false, 'T13', TXT_TREE, _List0010, _List1101],
  [TERRAIN_TREE14, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(19, 40), false, false, 'T14', TXT_TREE, _List0011, _List1100],
  [TERRAIN_TREE15, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(19, 40), false, false, 'T15', TXT_TREE, _List0011, _List1100],
  [TERRAIN_TREE16, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(13, 36), false, false, 'T16', TXT_TREE, _List0010, _List1001],
  [TERRAIN_TREE17, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(18, 44), false, false, 'T17', TXT_TREE, _List0010, _List1001],
  [TERRAIN_CLUMP1, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(28, 41), true, false, 'TC01', TXT_TREE, _List000110, _List110001],
  [TERRAIN_CLUMP2, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(38, 41), true, false, 'TC02', TXT_TREE, _List010110, _List101001],
  [TERRAIN_CLUMP3, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(33, 35), true, false, 'TC03', TXT_TREE, _List110110, _List001],
  [TERRAIN_CLUMP4, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(44, 49), true, false, 'TC04', TXT_TREE, _List000011101000, _List111000010110],
  [TERRAIN_CLUMP5, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(49, 58), true, false, 'TC05', TXT_TREE, _List001011100110, _List110000011001],
  [TERRAIN_ICE01, THEATERF_SNOW, XYP_Coord(24, 24), true, true, 'ICE01', TXT_ICE, _List1111, null],
  [TERRAIN_ICE02, THEATERF_SNOW, XYP_Coord(12, 24), true, true, 'ICE02', TXT_ICE, _List1010, null],
  [TERRAIN_ICE03, THEATERF_SNOW, XYP_Coord(24, 12), true, true, 'ICE03', TXT_ICE, _List11, null],
  [TERRAIN_ICE04, THEATERF_SNOW, XYP_Coord(12, 12), true, true, 'ICE04', TXT_ICE, _List10, null],
  [TERRAIN_ICE05, THEATERF_SNOW, XYP_Coord(12, 12), true, true, 'ICE05', TXT_ICE, _List10, null],
  [TERRAIN_BOXES01, THEATERF_INTERIOR, XYP_Coord(12, 24), true, false, 'BOXES01', TXT_CRATES, _List10, null],
  [TERRAIN_BOXES02, THEATERF_INTERIOR, XYP_Coord(12, 24), true, false, 'BOXES02', TXT_CRATES, _List10, null],
  [TERRAIN_BOXES03, THEATERF_INTERIOR, XYP_Coord(12, 24), true, false, 'BOXES03', TXT_CRATES, _List10, null],
  [TERRAIN_BOXES04, THEATERF_INTERIOR, XYP_Coord(12, 24), true, false, 'BOXES04', TXT_CRATES, _List10, null],
  [TERRAIN_BOXES05, THEATERF_INTERIOR, XYP_Coord(12, 24), true, false, 'BOXES05', TXT_CRATES, _List10, null],
  [TERRAIN_BOXES06, THEATERF_INTERIOR, XYP_Coord(12, 24), true, false, 'BOXES06', TXT_CRATES, _List10, null],
  [TERRAIN_BOXES07, THEATERF_INTERIOR, XYP_Coord(12, 24), true, false, 'BOXES07', TXT_CRATES, _List10, null],
  [TERRAIN_BOXES08, THEATERF_INTERIOR, XYP_Coord(12, 24), true, false, 'BOXES08', TXT_CRATES, _List10, null],
  [TERRAIN_BOXES09, THEATERF_INTERIOR, XYP_Coord(12, 24), true, false, 'BOXES09', TXT_CRATES, _List10, null],
  [TERRAIN_MINE, THEATERF_TEMPERATE | THEATERF_SNOW, XYP_Coord(12, 24), true, false, 'MINE', TXT_ORE_MINE, _List10, null],
]

const _simple = [REFRESH_EOL]

export class TerrainTypeClass extends ObjectTypeClass {
  Type: number = 0
  CenterBase: COORDINATE = 0
  Theater: number = 0
  IsWaterBased: boolean = false
  Occupy: readonly number[] | null = null
  Overlap: readonly number[] | null = null

  Construct_TerrainType(
    terrain: number, theater: number, centerbase: COORDINATE, is_immune: boolean, is_water: boolean, ininame: string, fullname: number,
    occupy: readonly number[] | null, overlap: readonly number[] | null,
  ): void {
    this.Construct_ObjectType(RTTI_TERRAINTYPE, terrain, true, true, false, false, true, is_immune, true, fullname, ininame)
    this.Type = terrain
    this.CenterBase = centerbase
    this.Theater = theater
    this.IsWaterBased = is_water
    this.Occupy = occupy
    this.Overlap = overlap
    this.MaxStrength = 800
    this.Armor = ARMOR_WOOD
  }

  Destruct_TerrainType(): void {
    this.Destruct_ObjectType()
  }

  /** C++ new: null when the heap is full. */
  static New(...type: Parameters<TerrainTypeClass['Construct_TerrainType']>): TerrainTypeClass | null {
    const object = TerrainTypes.Allocate()
    if (object === null) return null
    object.Construct_TerrainType(...type)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_TerrainType()
    TerrainTypes.Free(this)
  }

  /** The place in the heap is also the number of the type. */
  static Init_Heap(): void {
    for (const type of Types) TerrainTypeClass.New(...type)
  }

  static override One_Time(): void {}

  /** The C++ also fills RadarIcon here, with Get_Radar_Icon. Only the picture of the radar reads it, so that is left to whoever draws the radar. */
  static Init(theater: number = THEATER_TEMPERATE): void {
    if (theater !== G.LastTheater) {
      for (let index: number = TERRAIN_FIRST; index < TERRAIN_COUNT; index++) {
        const terrain = TerrainTypeClass.As_Reference(index)
        terrain.ImageData = null
        if ((terrain.Theater & (1 << theater)) !== 0) {
          terrain.ImageData = Retrieve(`${terrain.IniName}.${Theaters[theater]!.Suffix}`)
        }
      }
    }
  }

  static From_Name(name: string | null): number {
    if (name !== null) {
      for (let index: number = TERRAIN_FIRST; index < TERRAIN_COUNT; index++) {
        if (name.toUpperCase() === TerrainTypeClass.As_Reference(index).IniName.toUpperCase()) return index
      }
    }
    return TERRAIN_NONE
  }

  override Create_And_Place(cell: number, _house: number): boolean {
    return TerrainClass.New(this.Type, cell) !== null
  }

  override Create_One_Of(_house: HouseClass | null): ObjectClass | null {
    return TerrainClass.New(this.Type, -1)
  }

  override Occupy_List(_placement?: boolean): readonly number[] {
    return this.Occupy ?? _simple
  }

  override Overlap_List_Void(): readonly number[] {
    return this.Overlap ?? _simple
  }

  static As_Reference(type: number): TerrainTypeClass {
    return TerrainTypes.Ptr(type)
  }

  override Coord_Fixup(coord: COORDINATE): COORDINATE {
    return Coord_Whole(coord)
  }
}
