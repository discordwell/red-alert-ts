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

// Translated to TypeScript and changed: VDATA.CPP and its header.

import { HouseClass, ObjectClass, TechnoTypeClass, Untranslated, VesselTypes, type Ref } from './all.ts'

export class VesselTypeClass extends TechnoTypeClass {
  IsPieceOfEight: boolean = false
  Type: number = 0
  TurretOffset: number = 0
  Mission: number = 0
  Explosion: number = 0
  MaxSize: number = 0

  static Init_Heap(): void {
    throw new Untranslated('VesselTypeClass::Init_Heap')
  }

  static From_Name(_name: string): number {
    throw new Untranslated('VesselTypeClass::From_Name')
  }

  static As_Reference(_type: number): VesselTypeClass {
    throw new Untranslated('VesselTypeClass::As_Reference')
  }

  static Init(_arg0: number): void {
    throw new Untranslated('VesselTypeClass::Init')
  }

  static override One_Time(): void {
    throw new Untranslated('VesselTypeClass::One_Time')
  }

  static Prep_For_Add(): void {
    throw new Untranslated('VesselTypeClass::Prep_For_Add')
  }

  override Dimensions(_width: Ref<number>, _height: Ref<number>): void {
    throw new Untranslated('VesselTypeClass::Dimensions')
  }

  override Create_And_Place(_cell: number, _house: number): boolean {
    throw new Untranslated('VesselTypeClass::Create_And_Place')
  }

  override Create_One_Of(_house: HouseClass | null): ObjectClass | null {
    throw new Untranslated('VesselTypeClass::Create_One_Of')
  }

  override Max_Pips(): number {
    throw new Untranslated('VesselTypeClass::Max_Pips')
  }

  override Overlap_List_Void(): readonly number[] {
    throw new Untranslated('VesselTypeClass::Overlap_List')
  }

  Turret_Adjust(_dir: number, _x: Ref<number>, _y: Ref<number>): void {
    throw new Untranslated('VesselTypeClass::Turret_Adjust')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks VesselTypes.Avail() first. */
  static New(type: number, name: number, ininame: string, exp: number, verticaloffset: number, primaryoffset: number, primarylateral: number, secondaryoffset: number, secondarylateral: number, is_eight: boolean, is_nominal: boolean, is_turret_equipped: boolean, rotation: number, toffset: number): VesselTypeClass | null {
    const object = VesselTypes.Allocate()
    if (object === null) return null
    object.Construct_VesselType(type, name, ininame, exp, verticaloffset, primaryoffset, primarylateral, secondaryoffset, secondarylateral, is_eight, is_nominal, is_turret_equipped, rotation, toffset)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_VesselType()
    VesselTypes.Free(this)
  }

  Construct_VesselType(_type: number, _name: number, _ininame: string, _exp: number, _verticaloffset: number, _primaryoffset: number, _primarylateral: number, _secondaryoffset: number, _secondarylateral: number, _is_eight: boolean, _is_nominal: boolean, _is_turret_equipped: boolean, _rotation: number, _toffset: number): void {
    throw new Untranslated('VesselTypeClass::VesselTypeClass')
  }

  Destruct_VesselType(): void {
    throw new Untranslated('VesselTypeClass::~VesselTypeClass')
  }
}
