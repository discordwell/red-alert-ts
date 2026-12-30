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

// Translated to TypeScript and changed: BDATA.CPP and its header.

import { AnimControlType, CCINIClass, HouseClass, ObjectClass, TechnoTypeClass, Untranslated, type Ref } from './all.ts'

export class BuildingTypeClass extends TechnoTypeClass {
  IsBase: boolean = false
  IsFake: boolean = false
  IsBibbed: boolean = false
  IsWall: boolean = false
  IsSimpleDamage: boolean = false
  IsCaptureable: boolean = false
  IsRegulated: boolean = false
  IsPowered: boolean = false
  IsUnsellable: boolean = false
  FoundationFace: number = 0
  Adjacent: number = 0
  ToBuild: number = 0
  ExitCoordinate: number = 0
  ExitList: Int16Array | null = null
  Type: number = 0
  StartFace: unknown = null // DirType
  Capacity: number = 0
  Power: number = 0
  Drain: number = 0
  Size: number = 0
  Anims: AnimControlType[] = Array.from({ length: 6 }, () => new AnimControlType())
  OccupyList: Int16Array | null = null
  OverlapList: Int16Array | null = null
  BuildupData: unknown = null // const void *

  static Init_Heap(): void {
    throw new Untranslated('BuildingTypeClass::Init_Heap')
  }

  static As_Reference(_type: number): BuildingTypeClass {
    throw new Untranslated('BuildingTypeClass::As_Reference')
  }

  static From_Name(_name: string): number {
    throw new Untranslated('BuildingTypeClass::From_Name')
  }

  static Init(_theater: number): void {
    throw new Untranslated('BuildingTypeClass::Init')
  }

  static override One_Time(): void {
    throw new Untranslated('BuildingTypeClass::One_Time')
  }

  static Prep_For_Add(): void {
    throw new Untranslated('BuildingTypeClass::Prep_For_Add')
  }

  Width(): number {
    throw new Untranslated('BuildingTypeClass::Width')
  }

  Height(_bib?: boolean): number {
    throw new Untranslated('BuildingTypeClass::Height')
  }

  override Full_Name(): number {
    throw new Untranslated('BuildingTypeClass::Full_Name')
  }

  override Read_INI(_ini: CCINIClass): boolean {
    throw new Untranslated('BuildingTypeClass::Read_INI')
  }

  Flush_For_Placement(_cell: number, _house: HouseClass | null): boolean {
    throw new Untranslated('BuildingTypeClass::Flush_For_Placement')
  }

  override Cost_Of(): number {
    throw new Untranslated('BuildingTypeClass::Cost_Of')
  }

  override Coord_Fixup(_coord: number): number {
    throw new Untranslated('BuildingTypeClass::Coord_Fixup')
  }

  override Max_Pips(): number {
    throw new Untranslated('BuildingTypeClass::Max_Pips')
  }

  override Dimensions(_width: Ref<number>, _height: Ref<number>): void {
    throw new Untranslated('BuildingTypeClass::Dimensions')
  }

  override Create_And_Place(_cell: number, _house: number): boolean {
    throw new Untranslated('BuildingTypeClass::Create_And_Place')
  }

  override Create_One_Of(_house: HouseClass | null): ObjectClass | null {
    throw new Untranslated('BuildingTypeClass::Create_One_Of')
  }

  override Occupy_List(_placement?: boolean): Int16Array | null {
    throw new Untranslated('BuildingTypeClass::Occupy_List')
  }

  override Overlap_List_Void(): Int16Array | null {
    throw new Untranslated('BuildingTypeClass::Overlap_List')
  }

  Get_Buildup_Data(): unknown {
    throw new Untranslated('BuildingTypeClass::Get_Buildup_Data')
  }

  Is_Factory(): boolean {
    throw new Untranslated('BuildingTypeClass::Is_Factory')
  }

  override Raw_Cost(): number {
    throw new Untranslated('BuildingTypeClass::Raw_Cost')
  }

  Bib_And_Offset(_bib: Ref<number>, _cell: Ref<number>): boolean {
    throw new Untranslated('BuildingTypeClass::Bib_And_Offset')
  }

  Init_Anim(_state: number, _start: number, _count: number, _rate: number): void {
    throw new Untranslated('BuildingTypeClass::Init_Anim')
  }
}
