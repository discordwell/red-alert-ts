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

// Translated to TypeScript and changed: ODATA.CPP and its header.

import { HouseClass, ObjectClass, ObjectTypeClass, Untranslated, OverlayTypes } from './all.ts'

export class OverlayTypeClass extends ObjectTypeClass {
  Type: number = 0
  Land: number = 0
  DamageLevels: number = 0
  DamagePoints: number = 0
  IsTheater: boolean = false
  IsWall: boolean = false
  IsHigh: boolean = false
  IsTiberium: boolean = false
  IsWooden: boolean = false
  IsCrate: boolean = false
  IsRadarVisible: boolean = false

  static Init_Heap(): void {
    throw new Untranslated('OverlayTypeClass::Init_Heap')
  }

  static From_Name(_name: string): number {
    throw new Untranslated('OverlayTypeClass::From_Name')
  }

  static As_Reference(_type: number): OverlayTypeClass {
    throw new Untranslated('OverlayTypeClass::As_Reference')
  }

  static Init(_arg0: number): void {
    throw new Untranslated('OverlayTypeClass::Init')
  }

  static override One_Time(): void {
    throw new Untranslated('OverlayTypeClass::One_Time')
  }

  static Prep_For_Add(): void {
    throw new Untranslated('OverlayTypeClass::Prep_For_Add')
  }

  override Coord_Fixup(_coord: number): number {
    throw new Untranslated('OverlayTypeClass::Coord_Fixup')
  }

  override Create_And_Place(_cell: number, _house?: number): boolean {
    throw new Untranslated('OverlayTypeClass::Create_And_Place')
  }

  override Create_One_Of(_arg0: HouseClass | null): ObjectClass | null {
    throw new Untranslated('OverlayTypeClass::Create_One_Of')
  }

  override Occupy_List(_placement?: boolean): readonly number[] {
    throw new Untranslated('OverlayTypeClass::Occupy_List')
  }

  Draw_It(_x: number, _y: number, _data: number): void {
    throw new Untranslated('OverlayTypeClass::Draw_It')
  }

  Radar_Icon(_data: number): unknown {
    throw new Untranslated('OverlayTypeClass::Radar_Icon')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks OverlayTypes.Avail() first. */
  static New(iconset: number, ininame: string, fullname: number, ground: number, damagelevels: number, damagepoints: number, isradarinvisible: boolean, iswooden: boolean, istarget: boolean, iscrushable: boolean, istiberium: boolean, high: boolean, theater: boolean, iswall: boolean, iscrate: boolean): OverlayTypeClass | null {
    const object = OverlayTypes.Allocate()
    if (object === null) return null
    object.Construct_OverlayType(iconset, ininame, fullname, ground, damagelevels, damagepoints, isradarinvisible, iswooden, istarget, iscrushable, istiberium, high, theater, iswall, iscrate)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_OverlayType()
    OverlayTypes.Free(this)
  }

  Construct_OverlayType(_iconset: number, _ininame: string, _fullname: number, _ground: number, _damagelevels: number, _damagepoints: number, _isradarinvisible: boolean, _iswooden: boolean, _istarget: boolean, _iscrushable: boolean, _istiberium: boolean, _high: boolean, _theater: boolean, _iswall: boolean, _iscrate: boolean): void {
    throw new Untranslated('OverlayTypeClass::OverlayTypeClass')
  }

  Destruct_OverlayType(): void {
    throw new Untranslated('OverlayTypeClass::~OverlayTypeClass')
  }
}
