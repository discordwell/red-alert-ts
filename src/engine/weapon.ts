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

// Translated to TypeScript and changed: WEAPON.CPP and its header.

import { BulletTypeClass, CCINIClass, Untranslated, WarheadTypeClass, Weapons } from './all.ts'

export class WeaponTypeClass {
  ID: number = 0
  IniName: string = ''
  IsTurboBoosted: boolean = false
  IsSupressed: boolean = false
  IsCamera: boolean = false
  IsElectric: boolean = false
  Burst: number = 0
  Bullet: BulletTypeClass | null = null
  Attack: number = 0
  MaxSpeed: number = 0
  WarheadPtr: WarheadTypeClass | null = null
  ROF: number = 0
  Range: number = 0
  Sound: number = 0
  Anim: number = 0

  Name(): string {
    throw new Untranslated('WeaponTypeClass::Name')
  }

  Read_INI(_ini: CCINIClass): boolean {
    throw new Untranslated('WeaponTypeClass::Read_INI')
  }

  static As_Pointer(_weapon: number): WeaponTypeClass | null {
    throw new Untranslated('WeaponTypeClass::As_Pointer')
  }

  Allowed_Threats(): number {
    throw new Untranslated('WeaponTypeClass::Allowed_Threats')
  }

  Is_Wall_Destroyer(): boolean {
    throw new Untranslated('WeaponTypeClass::Is_Wall_Destroyer')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Weapons.Avail() first. */
  static New(name: string): WeaponTypeClass | null {
    const object = Weapons.Allocate()
    if (object === null) return null
    object.Construct_WeaponType(name)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_WeaponType()
    Weapons.Free(this)
  }

  Construct_WeaponType(_name: string): void {
    throw new Untranslated('WeaponTypeClass::WeaponTypeClass')
  }

  Destruct_WeaponType(): void {
    throw new Untranslated('WeaponTypeClass::~WeaponTypeClass')
  }
}

export function Weapon_From_Name(_name: string): number {
  throw new Untranslated('Weapon_From_Name')
}

export function Armor_From_Name(_name: string): number {
  throw new Untranslated('Armor_From_Name')
}
