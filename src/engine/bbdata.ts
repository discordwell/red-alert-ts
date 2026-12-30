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

// Translated to TypeScript and changed: BBDATA.CPP and its header.

import { CCINIClass, HouseClass, ObjectClass, ObjectTypeClass, Untranslated, BulletTypes } from './all.ts'

export class BulletTypeClass extends ObjectTypeClass {
  IsHigh: boolean = false
  IsShadow: boolean = false
  IsArcing: boolean = false
  IsDropping: boolean = false
  IsInvisible: boolean = false
  IsProximityArmed: boolean = false
  IsFlameEquipped: boolean = false
  IsFueled: boolean = false
  IsFaceless: boolean = false
  IsInaccurate: boolean = false
  IsTranslucent: boolean = false
  IsAntiAircraft: boolean = false
  IsAntiGround: boolean = false
  IsAntiSub: boolean = false
  IsDegenerate: boolean = false
  IsSubSurface: boolean = false
  IsParachuted: boolean = false
  IsGigundo: boolean = false
  Type: number = 0
  ROT: number = 0
  Arming: number = 0
  Tumble: number = 0

  static Init_Heap(): void {
    throw new Untranslated('BulletTypeClass::Init_Heap')
  }

  static As_Reference(_type: number): BulletTypeClass {
    throw new Untranslated('BulletTypeClass::As_Reference')
  }

  static Init(_arg0: number): void {
    throw new Untranslated('BulletTypeClass::Init')
  }

  static override One_Time(): void {
    throw new Untranslated('BulletTypeClass::One_Time')
  }

  Read_INI(_ini: CCINIClass): boolean {
    throw new Untranslated('BulletTypeClass::Read_INI')
  }

  override Create_And_Place(_arg0: number, _arg1?: number): boolean {
    throw new Untranslated('BulletTypeClass::Create_And_Place')
  }

  override Create_One_Of(_arg0: HouseClass | null): ObjectClass | null {
    throw new Untranslated('BulletTypeClass::Create_One_Of')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks BulletTypes.Avail() first. */
  static New(name: string): BulletTypeClass | null {
    const object = BulletTypes.Allocate()
    if (object === null) return null
    object.Construct_BulletType(name)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_BulletType()
    BulletTypes.Free(this)
  }

  Construct_BulletType(_name: string): void {
    throw new Untranslated('BulletTypeClass::BulletTypeClass')
  }

  Destruct_BulletType(): void {
    throw new Untranslated('BulletTypeClass::~BulletTypeClass')
  }
}
