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

// Translated to TypeScript and changed: WARHEAD.CPP and its header.

import { CCINIClass, Untranslated, Warheads, type fixed } from './all.ts'

export class WarheadTypeClass {
  ID: number = 0
  IniName: string = ''
  SpreadFactor: number = 0
  IsWallDestroyer: boolean = false
  IsWoodDestroyer: boolean = false
  IsTiberiumDestroyer: boolean = false
  IsOrganic: boolean = false
  Modifier: fixed[] = Array.from({ length: 5 }, () => 0)
  ExplosionSet: number = 0
  InfantryDeath: number = 0

  Name(): string {
    throw new Untranslated('WarheadTypeClass::Name')
  }

  Read_INI(_ini: CCINIClass): boolean {
    throw new Untranslated('WarheadTypeClass::Read_INI')
  }

  static As_Pointer(_weapon: number): WarheadTypeClass | null {
    throw new Untranslated('WarheadTypeClass::As_Pointer')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Warheads.Avail() first. */
  static New(name: string): WarheadTypeClass | null {
    const object = Warheads.Allocate()
    if (object === null) return null
    object.Construct_WarheadType(name)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_WarheadType()
    Warheads.Free(this)
  }

  Construct_WarheadType(_name: string): void {
    throw new Untranslated('WarheadTypeClass::WarheadTypeClass')
  }

  Destruct_WarheadType(): void {
    throw new Untranslated('WarheadTypeClass::~WarheadTypeClass')
  }
}
