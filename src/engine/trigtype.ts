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

// Translated to TypeScript and changed: TRIGTYPE.CPP and its header.

import { AbstractTypeClass, CCINIClass, TActionClass, TEventClass, TriggerClass, Untranslated, TriggerTypes } from './all.ts'

export class TriggerTypeClass extends AbstractTypeClass {
  IsActive: boolean = false
  IsPersistant: number = 0
  House: number = 0
  Event1: TEventClass = new TEventClass()
  Event2: TEventClass = new TEventClass()
  EventControl: number = 0
  Action1: TActionClass = new TActionClass()
  Action2: TActionClass = new TActionClass()
  ActionControl: number = 0

  static Init(): void {
    throw new Untranslated('TriggerTypeClass::Init')
  }

  static Read_INI(_ini: CCINIClass): void {
    throw new Untranslated('TriggerTypeClass::Read_INI')
  }

  Fill_In(_name: string, _entry: string): void {
    throw new Untranslated('TriggerTypeClass::Fill_In')
  }

  Build_INI_Entry(_buf: string): void {
    throw new Untranslated('TriggerTypeClass::Build_INI_Entry')
  }

  static INI_Name(): string {
    throw new Untranslated('TriggerTypeClass::INI_Name')
  }

  Create_One_Of(): TriggerClass | null {
    throw new Untranslated('TriggerTypeClass::Create_One_Of')
  }

  Destroy_All_Of(): void {
    throw new Untranslated('TriggerTypeClass::Destroy_All_Of')
  }

  Detach_Target_Bool(_target: number, _all?: boolean): void {
    throw new Untranslated('TriggerTypeClass::Detach')
  }

  Attaches_To(): number {
    throw new Untranslated('TriggerTypeClass::Attaches_To')
  }

  override As_Target(): number {
    throw new Untranslated('TriggerTypeClass::As_Target')
  }

  static From_Name(_name: string): TriggerTypeClass | null {
    throw new Untranslated('TriggerTypeClass::From_Name')
  }

  Draw_It(_index: number, _x: number, _y: number, _width: number, _height: number, _selected: boolean, _flags: number): void {
    throw new Untranslated('TriggerTypeClass::Draw_It')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks TriggerTypes.Avail() first. */
  static New(): TriggerTypeClass | null {
    const object = TriggerTypes.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_TriggerType()
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_TriggerType()
    this.IsActive = false
    TriggerTypes.Free(this)
  }

  Construct_TriggerType(): void {
    throw new Untranslated('TriggerTypeClass::TriggerTypeClass')
  }

  Destruct_TriggerType(): void {
    throw new Untranslated('TriggerTypeClass::~TriggerTypeClass')
  }
}
