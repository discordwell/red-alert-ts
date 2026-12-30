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

import { CCINIClass, HouseClass, ObjectClass, TechnoTypeClass, Untranslated, type Ref } from './all.ts'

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

  Turret_Adjust(_dir: unknown, _x: Ref<number>, _y: Ref<number>): void {
    throw new Untranslated('UnitTypeClass::Turret_Adjust')
  }
}
