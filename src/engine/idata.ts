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

// Translated to TypeScript and changed: IDATA.CPP and its header.

import { CCINIClass, DoInfoStruct, HouseClass, ObjectClass, TechnoTypeClass, Untranslated, InfantryTypes, type Ref } from './all.ts'

export class InfantryTypeClass extends TechnoTypeClass {
  IsFemale: boolean = false
  IsCrawling: boolean = false
  IsCapture: boolean = false
  IsFraidyCat: boolean = false
  IsCivilian: boolean = false
  IsBomber: boolean = false
  IsDog: boolean = false
  IsRemapOverride: boolean = false
  Type: number = 0
  Pip: number = 0
  DoControls: readonly DoInfoStruct[] = []
  FireLaunch: number = 0
  ProneLaunch: number = 0
  OverrideRemap: unknown = null // const unsigned char *

  static Init_Heap(): void {
    throw new Untranslated('InfantryTypeClass::Init_Heap')
  }

  static From_Name(_name: string): number {
    throw new Untranslated('InfantryTypeClass::From_Name')
  }

  static As_Reference(_type: number): InfantryTypeClass {
    throw new Untranslated('InfantryTypeClass::As_Reference')
  }

  static Init(_arg0: number): void {
    throw new Untranslated('InfantryTypeClass::Init')
  }

  static override One_Time(): void {
    throw new Untranslated('InfantryTypeClass::One_Time')
  }

  static Prep_For_Add(): void {
    throw new Untranslated('InfantryTypeClass::Prep_For_Add')
  }

  override Read_INI(_ini: CCINIClass): boolean {
    throw new Untranslated('InfantryTypeClass::Read_INI')
  }

  override Dimensions(_width: Ref<number>, _height: Ref<number>): void {
    throw new Untranslated('InfantryTypeClass::Dimensions')
  }

  override Create_And_Place(_cell: number, _house: number): boolean {
    throw new Untranslated('InfantryTypeClass::Create_And_Place')
  }

  override Create_One_Of(_house: HouseClass | null): ObjectClass | null {
    throw new Untranslated('InfantryTypeClass::Create_One_Of')
  }

  override Occupy_List(_placement?: boolean): readonly number[] {
    throw new Untranslated('InfantryTypeClass::Occupy_List')
  }

  override Full_Name(): number {
    throw new Untranslated('InfantryTypeClass::Full_Name')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks InfantryTypes.Avail() first. */
  static New(type: number, name: number, ininame: string, verticaloffset: number, primaryoffset: number, is_female: boolean, is_crawling: boolean, is_civilian: boolean, is_remap_override: boolean, is_nominal: boolean, is_theater: boolean, pip: number, controls: DoInfoStruct | null, firelaunch: number, pronelaunch: number, override_remap: unknown): InfantryTypeClass | null {
    const object = InfantryTypes.Allocate()
    if (object === null) return null
    object.Construct_InfantryType(type, name, ininame, verticaloffset, primaryoffset, is_female, is_crawling, is_civilian, is_remap_override, is_nominal, is_theater, pip, controls, firelaunch, pronelaunch, override_remap)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_InfantryType()
    InfantryTypes.Free(this)
  }

  Construct_InfantryType(_type: number, _name: number, _ininame: string, _verticaloffset: number, _primaryoffset: number, _is_female: boolean, _is_crawling: boolean, _is_civilian: boolean, _is_remap_override: boolean, _is_nominal: boolean, _is_theater: boolean, _pip: number, _controls: DoInfoStruct | null, _firelaunch: number, _pronelaunch: number, _override_remap: unknown): void {
    throw new Untranslated('InfantryTypeClass::InfantryTypeClass')
  }

  Destruct_InfantryType(): void {
    throw new Untranslated('InfantryTypeClass::~InfantryTypeClass')
  }
}
