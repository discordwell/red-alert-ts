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

import { HouseClass, ObjectClass, ObjectTypeClass, Untranslated } from './all.ts'

export class TerrainTypeClass extends ObjectTypeClass {
  Type: number = 0
  CenterBase: number = 0
  Theater: number = 0
  IsWaterBased: boolean = false
  Occupy: Int16Array | null = null
  Overlap: Int16Array | null = null

  static Init_Heap(): void {
    throw new Untranslated('TerrainTypeClass::Init_Heap')
  }

  static From_Name(_name: string): number {
    throw new Untranslated('TerrainTypeClass::From_Name')
  }

  static As_Reference(_type: number): TerrainTypeClass {
    throw new Untranslated('TerrainTypeClass::As_Reference')
  }

  static Init(_theater?: number): void {
    throw new Untranslated('TerrainTypeClass::Init')
  }

  static override One_Time(): void {
    throw new Untranslated('TerrainTypeClass::One_Time')
  }

  static Prep_For_Add(): void {
    throw new Untranslated('TerrainTypeClass::Prep_For_Add')
  }

  override Coord_Fixup(_coord: number): number {
    throw new Untranslated('TerrainTypeClass::Coord_Fixup')
  }

  override Create_And_Place(_cell: number, _house: number): boolean {
    throw new Untranslated('TerrainTypeClass::Create_And_Place')
  }

  override Create_One_Of(_arg0: HouseClass | null): ObjectClass | null {
    throw new Untranslated('TerrainTypeClass::Create_One_Of')
  }

  override Occupy_List(_placement?: boolean): Int16Array | null {
    throw new Untranslated('TerrainTypeClass::Occupy_List')
  }

  override Overlap_List_Void(): Int16Array | null {
    throw new Untranslated('TerrainTypeClass::Overlap_List')
  }
}
