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

// Translated to TypeScript and changed: TEMPLATE.CPP and its header.

import { ObjectClass, ObjectTypeClass, Untranslated, Templates, type CCPtr } from './all.ts'

export class TemplateClass extends ObjectClass {
  Class: CCPtr = -1

  static override Init(): void {
    throw new Untranslated('TemplateClass::Init')
  }

  override Class_Of(): ObjectTypeClass {
    throw new Untranslated('TemplateClass::Class_Of')
  }

  Icon_Number(_cell: number): number {
    throw new Untranslated('TemplateClass::Icon_Number')
  }

  override Draw_It(_arg0: number, _arg1: number, _arg2: number): void {
    throw new Untranslated('TemplateClass::Draw_It')
  }

  override Mark(_mark: number): boolean {
    throw new Untranslated('TemplateClass::Mark')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Templates.Avail() first. */
  static New(type: number, pos?: number): TemplateClass | null {
    const object = Templates.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Template(type, pos)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Template()
    this.IsActive = false
    Templates.Free(this)
  }

  Construct_Template(_type: number, _pos?: number): void {
    throw new Untranslated('TemplateClass::TemplateClass')
  }

  Destruct_Template(): void {
    throw new Untranslated('TemplateClass::~TemplateClass')
  }
}
