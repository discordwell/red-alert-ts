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

// Translated to TypeScript and changed: EVENT.CPP and its header.

import { Untranslated, SpecialClass } from './all.ts'

export class EventClass {
  Type: number = 0
  Frame: number = 0
  ID: number = 0
  IsExecuted: boolean = false
  Data: number = 0

  Execute(): void {
    throw new Untranslated('EventClass::Execute')
  }
}

export function EventClass_Type(_type: number): EventClass {
  throw new Untranslated('EventClass::EventClass')
}

export function EventClass_Target(_type: number, _target: number): EventClass {
  throw new Untranslated('EventClass::EventClass')
}

export function EventClass_Int(_type: number, _value: number): EventClass {
  throw new Untranslated('EventClass::EventClass')
}

export function EventClass_Cell(_type: number, _cell: number): EventClass {
  throw new Untranslated('EventClass::EventClass')
}

export function EventClass_Target_Target(_type: number, _src: number, _dest: number): EventClass {
  throw new Untranslated('EventClass::EventClass')
}

export function EventClass_Anim(_anim: number, _owner: number, _coord: number): EventClass {
  throw new Untranslated('EventClass::EventClass')
}

export function EventClass_Mission(_src: number, _mission: number, _target?: number, _destination?: number): EventClass {
  throw new Untranslated('EventClass::EventClass')
}

export function EventClass_Mission_Speed(_src: number, _mission: number, _target: number, _destination: number, _speed: number, _maxspeed: number): EventClass {
  throw new Untranslated('EventClass::EventClass')
}

export function EventClass_Rtti_Int(_type: number, _rtti: number, _id: number): EventClass {
  throw new Untranslated('EventClass::EventClass')
}

export function EventClass_Rtti_Cell(_type: number, _rtti: number, _cell: number): EventClass {
  throw new Untranslated('EventClass::EventClass')
}

export function EventClass_Int_Cell(_type: number, _id: number, _cell: number): EventClass {
  throw new Untranslated('EventClass::EventClass')
}

export function EventClass_Special(_special: SpecialClass): EventClass {
  throw new Untranslated('EventClass::EventClass')
}
