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

// Translated to TypeScript and changed: ABSTRACT.CPP and its header.

import { Untranslated } from './all.ts'

export class AbstractClass {
  RTTI: number = 0
  ID: number = 0
  Coord: number = 0
  Height: number = 0
  IsActive: boolean = false

  Name(): string {
    throw new Untranslated('AbstractClass::Name')
  }

  Owner(): number {
    throw new Untranslated('AbstractClass::Owner')
  }

  As_Target(): number {
    throw new Untranslated('AbstractClass::As_Target')
  }

  What_Am_I(): number {
    throw new Untranslated('AbstractClass::What_Am_I')
  }

  Center_Coord(): number {
    throw new Untranslated('AbstractClass::Center_Coord')
  }

  Target_Coord(): number {
    throw new Untranslated('AbstractClass::Target_Coord')
  }

  Direction_Abstract(_object: AbstractClass | null): number {
    throw new Untranslated('AbstractClass::Direction')
  }

  Direction_Coordinate(_coord: number): number {
    throw new Untranslated('AbstractClass::Direction')
  }

  Direction_Target(_target: number): number {
    throw new Untranslated('AbstractClass::Direction')
  }

  Direction_Cell(_cell: number): number {
    throw new Untranslated('AbstractClass::Direction')
  }

  Distance_Target(_target: number): number {
    throw new Untranslated('AbstractClass::Distance')
  }

  Distance_Coordinate(_coord: number): number {
    throw new Untranslated('AbstractClass::Distance')
  }

  Distance_Abstract(_object: AbstractClass | null): number {
    throw new Untranslated('AbstractClass::Distance')
  }

  Can_Enter_Cell(_arg0: number, _arg1?: number): number {
    throw new Untranslated('AbstractClass::Can_Enter_Cell')
  }

  AI(): void {
    throw new Untranslated('AbstractClass::AI')
  }

  /** C++ delete, through a pointer to any class. */
  Delete(): void {
    throw new Untranslated('AbstractClass::operator delete')
  }

  Construct_Abstract(_rtti: number, _id: number): void {
    throw new Untranslated('AbstractClass::AbstractClass')
  }

  Destruct_Abstract(): void {
    throw new Untranslated('AbstractClass::~AbstractClass')
  }
}
