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

import { HouseClass, ObjectClass, TechnoTypeClass, Untranslated, AircraftTypes, type Ref } from './all.ts'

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

  override Occupy_List(_placement?: boolean): readonly number[] {
    throw new Untranslated('AircraftTypeClass::Occupy_List')
  }

  override Overlap_List_Void(): readonly number[] {
    throw new Untranslated('AircraftTypeClass::Overlap_List')
  }

  override Max_Pips(): number {
    throw new Untranslated('AircraftTypeClass::Max_Pips')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks AircraftTypes.Avail() first. */
  static New(airtype: number, name: number, ininame: string, verticaloffset: number, primaryoffset: number, primarylateral: number, is_fixedwing: boolean, is_rotorequipped: boolean, is_rotorcustom: boolean, is_landable: boolean, is_stealthy: boolean, is_selectable: boolean, is_legal_target: boolean, is_insignificant: boolean, is_immune: boolean, building: number, landingspeed: number, rotation: number, deforder: number): AircraftTypeClass | null {
    const object = AircraftTypes.Allocate()
    if (object === null) return null
    object.Construct_AircraftType(airtype, name, ininame, verticaloffset, primaryoffset, primarylateral, is_fixedwing, is_rotorequipped, is_rotorcustom, is_landable, is_stealthy, is_selectable, is_legal_target, is_insignificant, is_immune, building, landingspeed, rotation, deforder)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_AircraftType()
    AircraftTypes.Free(this)
  }

  Construct_AircraftType(_airtype: number, _name: number, _ininame: string, _verticaloffset: number, _primaryoffset: number, _primarylateral: number, _is_fixedwing: boolean, _is_rotorequipped: boolean, _is_rotorcustom: boolean, _is_landable: boolean, _is_stealthy: boolean, _is_selectable: boolean, _is_legal_target: boolean, _is_insignificant: boolean, _is_immune: boolean, _building: number, _landingspeed: number, _rotation: number, _deforder: number): void {
    throw new Untranslated('AircraftTypeClass::AircraftTypeClass')
  }

  Destruct_AircraftType(): void {
    throw new Untranslated('AircraftTypeClass::~AircraftTypeClass')
  }
}
