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

// Translated to TypeScript and changed: CDATA.CPP and its header.

import { HouseClass, ObjectClass, ObjectTypeClass, Untranslated, TemplateTypes } from './all.ts'

export class TemplateTypeClass extends ObjectTypeClass {
  Type: number = 0
  Theater: number = 0
  Width: number = 0
  Height: number = 0

  static Init_Heap(): void {
    throw new Untranslated('TemplateTypeClass::Init_Heap')
  }

  static From_Name(_name: string): number {
    throw new Untranslated('TemplateTypeClass::From_Name')
  }

  static As_Reference(_type: number): TemplateTypeClass {
    throw new Untranslated('TemplateTypeClass::As_Reference')
  }

  static Init(_theater: number): void {
    throw new Untranslated('TemplateTypeClass::Init')
  }

  static override One_Time(): void {
    throw new Untranslated('TemplateTypeClass::One_Time')
  }

  static Prep_For_Add(): void {
    throw new Untranslated('TemplateTypeClass::Prep_For_Add')
  }

  override Coord_Fixup(_coord: number): number {
    throw new Untranslated('TemplateTypeClass::Coord_Fixup')
  }

  override Create_And_Place(_cell: number, _house?: number): boolean {
    throw new Untranslated('TemplateTypeClass::Create_And_Place')
  }

  override Create_One_Of(_arg0: HouseClass | null): ObjectClass | null {
    throw new Untranslated('TemplateTypeClass::Create_One_Of')
  }

  override Occupy_List(_placement?: boolean): readonly number[] {
    throw new Untranslated('TemplateTypeClass::Occupy_List')
  }

  Land_Type(_icon: number): number {
    throw new Untranslated('TemplateTypeClass::Land_Type')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks TemplateTypes.Avail() first. */
  static New(iconset: number, theater: number, ininame: string, fullname: number): TemplateTypeClass | null {
    const object = TemplateTypes.Allocate()
    if (object === null) return null
    object.Construct_TemplateType(iconset, theater, ininame, fullname)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_TemplateType()
    TemplateTypes.Free(this)
  }

  Construct_TemplateType(_iconset: number, _theater: number, _ininame: string, _fullname: number): void {
    throw new Untranslated('TemplateTypeClass::TemplateTypeClass')
  }

  Destruct_TemplateType(): void {
    throw new Untranslated('TemplateTypeClass::~TemplateTypeClass')
  }
}
