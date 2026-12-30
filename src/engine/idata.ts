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

import { CCINIClass, DoInfoStruct, HouseClass, ObjectClass, TechnoTypeClass, Untranslated, type Ref } from './all.ts'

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
  DoControls: DoInfoStruct | null = null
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

  override Occupy_List(_placement?: boolean): Int16Array | null {
    throw new Untranslated('InfantryTypeClass::Occupy_List')
  }

  override Full_Name(): number {
    throw new Untranslated('InfantryTypeClass::Full_Name')
  }
}
