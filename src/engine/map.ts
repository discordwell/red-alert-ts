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

import { CellClass, CrateClass, GScreenClass, HouseClass, ObjectClass, Untranslated, type Ref } from './all.ts'

export class MapClass extends GScreenClass {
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
  TiberiumGrowth: Int16Array = new Int16Array(64)
  TiberiumGrowthCount: number = 0
  TiberiumGrowthExcess: number = 0
  TiberiumSpread: Int16Array = new Int16Array(64)
  TiberiumSpreadCount: number = 0
  TiberiumSpreadExcess: number = 0
  TiberiumScan: number = 0

  override One_Time(): void {
    throw new Untranslated('MapClass::One_Time')
  }

  override Init_Clear(): void {
    throw new Untranslated('MapClass::Init_Clear')
  }

  Alloc_Cells(): void {
    throw new Untranslated('MapClass::Alloc_Cells')
  }

  Free_Cells(): void {
    throw new Untranslated('MapClass::Free_Cells')
  }

  Init_Cells(): void {
    throw new Untranslated('MapClass::Init_Cells')
  }

  Pick_Random_Location(): number {
    throw new Untranslated('MapClass::Pick_Random_Location')
  }

  Intact_Bridge_Count(): number {
    throw new Untranslated('MapClass::Intact_Bridge_Count')
  }

  Base_Region(_cell: number, _house: Ref<number>, _zone: Ref<number>): boolean {
    throw new Untranslated('MapClass::Base_Region')
  }

  Nearby_Location(_cell: number, _speed: number, _zone?: number, _check?: number): number {
    throw new Untranslated('MapClass::Nearby_Location')
  }

  Close_Object(_coord: number): ObjectClass | null {
    throw new Untranslated('MapClass::Close_Object')
  }

  Detach_Object(_arg0: ObjectClass | null): void {
    throw new Untranslated('MapClass::Detach')
  }

  Cell_Region(_cell: number): number {
    throw new Untranslated('MapClass::Cell_Region')
  }

  Cell_Threat(_cell: number, _house: number): number {
    throw new Untranslated('MapClass::Cell_Threat')
  }

  In_Radar(_cell: number): boolean {
    throw new Untranslated('MapClass::In_Radar')
  }

  Sight_From(_cell: number, _sightrange: number, _house: HouseClass | null, _incremental?: boolean): void {
    throw new Untranslated('MapClass::Sight_From')
  }

  Jam_From(_cell: number, _jamrange: number, _house: HouseClass | null): void {
    throw new Untranslated('MapClass::Jam_From')
  }

  Shroud_From(_cell: number, _sightrange: number): void {
    throw new Untranslated('MapClass::Shroud_From')
  }

  UnJam_From(_cell: number, _jamrange: number, _house: HouseClass | null): void {
    throw new Untranslated('MapClass::UnJam_From')
  }

  Place_Down(_cell: number, _object: ObjectClass | null): void {
    throw new Untranslated('MapClass::Place_Down')
  }

  Pick_Up(_cell: number, _object: ObjectClass | null): void {
    throw new Untranslated('MapClass::Pick_Up')
  }

  Overlap_Down(_cell: number, _object: ObjectClass | null): void {
    throw new Untranslated('MapClass::Overlap_Down')
  }

  Overlap_Up(_cell: number, _object: ObjectClass | null): void {
    throw new Untranslated('MapClass::Overlap_Up')
  }

  Place_Random_Crate(): boolean {
    throw new Untranslated('MapClass::Place_Random_Crate')
  }

  Remove_Crate(_cell: number): boolean {
    throw new Untranslated('MapClass::Remove_Crate')
  }

  Zone_Reset(_method: number): boolean {
    throw new Untranslated('MapClass::Zone_Reset')
  }

  Zone_Cell(_cell: number, _zone: number): boolean {
    throw new Untranslated('MapClass::Zone_Cell')
  }

  Zone_Span(_cell: number, _zone: number, _check: number): number {
    throw new Untranslated('MapClass::Zone_Span')
  }

  Destroy_Bridge_At(_cell: number): boolean {
    throw new Untranslated('MapClass::Destroy_Bridge_At')
  }

  Detach_Target_Bool(_target: number, _all?: boolean): void {
    throw new Untranslated('MapClass::Detach')
  }

  Shroud_The_Map(): void {
    throw new Untranslated('MapClass::Shroud_The_Map')
  }

  Overpass(): number {
    throw new Untranslated('MapClass::Overpass')
  }

  Logic(): void {
    throw new Untranslated('MapClass::Logic')
  }

  Set_Map_Dimensions(_x: number, _y: number, _w: number, _h: number): void {
    throw new Untranslated('MapClass::Set_Map_Dimensions')
  }

  Validate(): number {
    throw new Untranslated('MapClass::Validate')
  }

  ID(_ptr: CellClass | null): number {
    throw new Untranslated('MapClass::ID')
  }
}
