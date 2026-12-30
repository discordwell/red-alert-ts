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

// Translated to TypeScript and changed: SDATA.CPP and its header.

import { HouseClass, ObjectClass, ObjectTypeClass, Untranslated, SmudgeTypes } from './all.ts'

export class SmudgeTypeClass extends ObjectTypeClass {
  Type: number = 0
  Width: number = 0
  Height: number = 0
  IsCrater: boolean = false
  IsBib: boolean = false

  static Init_Heap(): void {
    throw new Untranslated('SmudgeTypeClass::Init_Heap')
  }

  static From_Name(_name: string): number {
    throw new Untranslated('SmudgeTypeClass::From_Name')
  }

  static As_Reference(_type: number): SmudgeTypeClass {
    throw new Untranslated('SmudgeTypeClass::As_Reference')
  }

  static Init(_arg0: number): void {
    throw new Untranslated('SmudgeTypeClass::Init')
  }

  static override One_Time(): void {
    throw new Untranslated('SmudgeTypeClass::One_Time')
  }

  static Prep_For_Add(): void {
    throw new Untranslated('SmudgeTypeClass::Prep_For_Add')
  }

  override Create_And_Place(_cell: number, _house?: number): boolean {
    throw new Untranslated('SmudgeTypeClass::Create_And_Place')
  }

  override Create_One_Of(_arg0: HouseClass | null): ObjectClass | null {
    throw new Untranslated('SmudgeTypeClass::Create_One_Of')
  }

  override Occupy_List(_placement?: boolean): readonly number[] {
    throw new Untranslated('SmudgeTypeClass::Occupy_List')
  }

  override Overlap_List_Void(): readonly number[] {
    throw new Untranslated('SmudgeTypeClass::Overlap_List')
  }

  Draw_It(_x: number, _y: number, _data: number): void {
    throw new Untranslated('SmudgeTypeClass::Draw_It')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks SmudgeTypes.Avail() first. */
  static New(smudge: number, ininame: string, fullname: number, width: number, height: number, isbib: boolean, iscrater: boolean): SmudgeTypeClass | null {
    const object = SmudgeTypes.Allocate()
    if (object === null) return null
    object.Construct_SmudgeType(smudge, ininame, fullname, width, height, isbib, iscrater)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_SmudgeType()
    SmudgeTypes.Free(this)
  }

  Construct_SmudgeType(_smudge: number, _ininame: string, _fullname: number, _width: number, _height: number, _isbib: boolean, _iscrater: boolean): void {
    throw new Untranslated('SmudgeTypeClass::SmudgeTypeClass')
  }

  Destruct_SmudgeType(): void {
    throw new Untranslated('SmudgeTypeClass::~SmudgeTypeClass')
  }
}
