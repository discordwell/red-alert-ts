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

// Translated to TypeScript and changed: TRIGGER.CPP and its header.

import { ObjectClass, TDEventClass, Untranslated, TriggerTypeClass, Triggers, type CCPtr } from './all.ts'

export class TriggerClass {
  RTTI: number = 0
  ID: number = 0
  Class: CCPtr = -1
  Event1: TDEventClass = new TDEventClass()
  Event2: TDEventClass = new TDEventClass()
  IsActive: boolean = false
  AttachCount: number = 0
  Cell: number = 0

  static Init(): void {
    throw new Untranslated('TriggerClass::Init')
  }

  Spring(_event?: number, _object?: ObjectClass | null, _cell?: number, _forced?: boolean): boolean {
    throw new Untranslated('TriggerClass::Spring')
  }

  Detach_Target_Bool(_target: number, _all?: boolean): void {
    throw new Untranslated('TriggerClass::Detach')
  }

  As_Target(): number {
    throw new Untranslated('TriggerClass::As_Target')
  }

  Description(): string {
    throw new Untranslated('TriggerClass::Description')
  }

  Draw_It(_arg0: number, _x: number, _y: number, _width: number, _height: number, _selected: boolean, _flags: number): void {
    throw new Untranslated('TriggerClass::Draw_It')
  }

  Name(): string {
    throw new Untranslated('TriggerClass::Name')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Triggers.Avail() first. */
  static New(trigtype?: TriggerTypeClass | null): TriggerClass | null {
    const object = Triggers.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Trigger(trigtype)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_Trigger()
    this.IsActive = false
    Triggers.Free(this)
  }

  Construct_Trigger(_trigtype?: TriggerTypeClass | null): void {
    throw new Untranslated('TriggerClass::TriggerClass')
  }

  Destruct_Trigger(): void {
    throw new Untranslated('TriggerClass::~TriggerClass')
  }
}

export function Find_Or_Make(_trigtype: TriggerTypeClass | null): TriggerClass | null {
  throw new Untranslated('Find_Or_Make')
}
