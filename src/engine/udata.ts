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

// Translated to TypeScript and changed: UDATA.CPP and its header.

import { CCINIClass, HouseClass, ObjectClass, TechnoTypeClass, Untranslated, UnitTypes, type Ref } from './all.ts'

export class UnitTypeClass extends TechnoTypeClass {
  IsCrateGoodie: boolean = false
  IsCrusher: boolean = false
  IsToHarvest: boolean = false
  IsRadarEquipped: boolean = false
  IsFireAnim: boolean = false
  IsLockTurret: boolean = false
  IsGigundo: boolean = false
  IsAnimating: boolean = false
  IsJammer: boolean = false
  IsGapper: boolean = false
  IsNoFireWhileMoving: boolean = false
  Type: number = 0
  TurretOffset: number = 0
  Mission: number = 0
  Explosion: number = 0
  MaxSize: number = 0

  static Init_Heap(): void {
    throw new Untranslated('UnitTypeClass::Init_Heap')
  }

  static From_Name(_name: string): number {
    throw new Untranslated('UnitTypeClass::From_Name')
  }

  static As_Reference(_type: number): UnitTypeClass {
    throw new Untranslated('UnitTypeClass::As_Reference')
  }

  static Init(_arg0: number): void {
    throw new Untranslated('UnitTypeClass::Init')
  }

  static override One_Time(): void {
    throw new Untranslated('UnitTypeClass::One_Time')
  }

  static Prep_For_Add(): void {
    throw new Untranslated('UnitTypeClass::Prep_For_Add')
  }

  override Read_INI(_ini: CCINIClass): boolean {
    throw new Untranslated('UnitTypeClass::Read_INI')
  }

  override Dimensions(_width: Ref<number>, _height: Ref<number>): void {
    throw new Untranslated('UnitTypeClass::Dimensions')
  }

  override Create_And_Place(_cell: number, _house: number): boolean {
    throw new Untranslated('UnitTypeClass::Create_And_Place')
  }

  override Create_One_Of(_house: HouseClass | null): ObjectClass | null {
    throw new Untranslated('UnitTypeClass::Create_One_Of')
  }

  override Max_Pips(): number {
    throw new Untranslated('UnitTypeClass::Max_Pips')
  }

  Turret_Adjust(_dir: number, _x: Ref<number>, _y: Ref<number>): void {
    throw new Untranslated('UnitTypeClass::Turret_Adjust')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks UnitTypes.Avail() first. */
  static New(type: number, name: number, ininame: string, exp: number, remap: number, verticaloffset: number, primaryoffset: number, primarylateral: number, secondaryoffset: number, secondarylateral: number, is_goodie: boolean, is_nominal: boolean, is_crusher: boolean, is_harvest: boolean, is_stealthy: boolean, is_insignificant: boolean, is_turret_equipped: boolean, is_radar_equipped: boolean, is_fire_anim: boolean, is_lock_turret: boolean, is_gigundo: boolean, is_animating: boolean, is_jammer: boolean, is_gapper: boolean, rotation: number, toffset: number, order: number): UnitTypeClass | null {
    const object = UnitTypes.Allocate()
    if (object === null) return null
    object.Construct_UnitType(type, name, ininame, exp, remap, verticaloffset, primaryoffset, primarylateral, secondaryoffset, secondarylateral, is_goodie, is_nominal, is_crusher, is_harvest, is_stealthy, is_insignificant, is_turret_equipped, is_radar_equipped, is_fire_anim, is_lock_turret, is_gigundo, is_animating, is_jammer, is_gapper, rotation, toffset, order)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_UnitType()
    UnitTypes.Free(this)
  }

  Construct_UnitType(_type: number, _name: number, _ininame: string, _exp: number, _remap: number, _verticaloffset: number, _primaryoffset: number, _primarylateral: number, _secondaryoffset: number, _secondarylateral: number, _is_goodie: boolean, _is_nominal: boolean, _is_crusher: boolean, _is_harvest: boolean, _is_stealthy: boolean, _is_insignificant: boolean, _is_turret_equipped: boolean, _is_radar_equipped: boolean, _is_fire_anim: boolean, _is_lock_turret: boolean, _is_gigundo: boolean, _is_animating: boolean, _is_jammer: boolean, _is_gapper: boolean, _rotation: number, _toffset: number, _order: number): void {
    throw new Untranslated('UnitTypeClass::UnitTypeClass')
  }

  Destruct_UnitType(): void {
    throw new Untranslated('UnitTypeClass::~UnitTypeClass')
  }
}
