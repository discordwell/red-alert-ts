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

// Translated to TypeScript and changed: WARHEAD.CPP and WARHEAD.H.

import { CCINIClass, Fixed_From_ASCII, Warheads, fixed, ARMOR_COUNT, ARMOR_FIRST, ARMOR_STEEL, WARHEAD_NONE } from './all.ts'

export class WarheadTypeClass {
  ID: number = 0
  IniName: string = ''
  SpreadFactor: number = 0
  IsWallDestroyer: boolean = false
  IsWoodDestroyer: boolean = false
  IsTiberiumDestroyer: boolean = false
  IsOrganic: boolean = false
  Modifier: fixed[] = Array.from({ length: ARMOR_COUNT }, () => 0)
  ExplosionSet: number = 0
  InfantryDeath: number = 0

  static New(name: string): WarheadTypeClass | null {
    const object = Warheads.Allocate()
    if (object === null) return null
    object.Construct_WarheadType(name)
    return object
  }

  Delete(): void {
    this.Destruct_WarheadType()
    Warheads.Free(this)
  }

  Construct_WarheadType(name: string): void {
    this.ID = Warheads.ID(this)
    this.IniName = name
    this.SpreadFactor = 1
    this.IsWallDestroyer = false
    this.IsWoodDestroyer = false
    this.IsTiberiumDestroyer = false
    this.IsOrganic = false
    this.ExplosionSet = 0
    this.InfantryDeath = 0
    for (let armor = ARMOR_FIRST; armor < ARMOR_COUNT; armor++) {
      this.Modifier[armor] = fixed(1)
    }
  }

  Destruct_WarheadType(): void {}

  Name(): string {
    return this.IniName
  }

  Read_INI(ini: CCINIClass): boolean {
    if (ini.Is_Present(this.Name())) {
      this.SpreadFactor = ini.Get_Int(this.Name(), 'Spread', this.SpreadFactor)
      this.IsWallDestroyer = ini.Get_Bool(this.Name(), 'Wall', this.IsWallDestroyer)
      this.IsWoodDestroyer = ini.Get_Bool(this.Name(), 'Wood', this.IsWoodDestroyer)
      this.IsTiberiumDestroyer = ini.Get_Bool(this.Name(), 'Ore', this.IsTiberiumDestroyer)
      this.ExplosionSet = ini.Get_Int(this.Name(), 'Explosion', this.ExplosionSet)
      this.InfantryDeath = ini.Get_Int(this.Name(), 'InfDeath', this.InfantryDeath)

      // A section without Verses sets all five back to 100%.
      const buffer = ini.Get_String(this.Name(), 'Verses', '100%%,100%%,100%%,100%%,100%%', 128)
      if (buffer !== '') {
        // strtok: empty parts are skipped, and what is missing at the end is 0.
        const parts = buffer.split(',').filter((part) => part !== '')
        for (let armor = ARMOR_FIRST; armor < ARMOR_COUNT; armor++) {
          const aval = parts[armor]
          this.Modifier[armor] = aval === undefined ? 0 : Fixed_From_ASCII(aval)
        }
      }

      this.IsOrganic = this.Modifier[ARMOR_STEEL] === 0
      return true
    }
    return false
  }

  static As_Pointer(warhead: number): WarheadTypeClass | null {
    if (warhead !== WARHEAD_NONE) {
      return Warheads.Ptr(warhead)
    }
    return null
  }
}
