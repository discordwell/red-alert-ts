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

// Translated to TypeScript and changed: AADATA.CPP and its header.

import { HouseClass, ObjectClass, TechnoTypeClass, Untranslated, type Ref } from './all.ts'

export class AircraftTypeClass extends TechnoTypeClass {
  IsFixedWing: boolean = false
  IsLandable: boolean = false
  IsRotorEquipped: boolean = false
  IsRotorCustom: boolean = false
  Type: number = 0
  Mission: number = 0
  Building: number = 0
  LandingSpeed: number = 0

  static Init_Heap(): void {
    throw new Untranslated('AircraftTypeClass::Init_Heap')
  }

  static From_Name(_name: string): number {
    throw new Untranslated('AircraftTypeClass::From_Name')
  }

  static As_Reference(_a: number): AircraftTypeClass {
    throw new Untranslated('AircraftTypeClass::As_Reference')
  }

  static Init(_arg0: number): void {
    throw new Untranslated('AircraftTypeClass::Init')
  }

  static override One_Time(): void {
    throw new Untranslated('AircraftTypeClass::One_Time')
  }

  static Prep_For_Add(): void {
    throw new Untranslated('AircraftTypeClass::Prep_For_Add')
  }

  override Dimensions(_width: Ref<number>, _height: Ref<number>): void {
    throw new Untranslated('AircraftTypeClass::Dimensions')
  }

  override Create_And_Place(_arg0: number, _arg1: number): boolean {
    throw new Untranslated('AircraftTypeClass::Create_And_Place')
  }

  override Create_One_Of(_house: HouseClass | null): ObjectClass | null {
    throw new Untranslated('AircraftTypeClass::Create_One_Of')
  }

  override Occupy_List(_placement?: boolean): Int16Array | null {
    throw new Untranslated('AircraftTypeClass::Occupy_List')
  }

  override Overlap_List_Void(): Int16Array | null {
    throw new Untranslated('AircraftTypeClass::Overlap_List')
  }

  override Max_Pips(): number {
    throw new Untranslated('AircraftTypeClass::Max_Pips')
  }
}
