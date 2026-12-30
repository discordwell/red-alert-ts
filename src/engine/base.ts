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

// Translated to TypeScript and changed: BASE.CPP and its header.

import { BuildingClass, CCINIClass, Untranslated } from './all.ts'

export class BaseNodeClass {
  Type: number = 0
  Cell: number = 0
}

export class BaseClass {
  Nodes: unknown = null // DynamicVectorClass<BaseNodeClass>
  House: number = 0

  Init(): void {
    throw new Untranslated('BaseClass::Init')
  }

  Read_INI(_ini: CCINIClass): void {
    throw new Untranslated('BaseClass::Read_INI')
  }

  static INI_Name(): string {
    throw new Untranslated('BaseClass::INI_Name')
  }

  Is_Built(_index: number): boolean {
    throw new Untranslated('BaseClass::Is_Built')
  }

  Get_Building(_index: number): BuildingClass | null {
    throw new Untranslated('BaseClass::Get_Building')
  }

  Is_Node(_obj: BuildingClass | null): boolean {
    throw new Untranslated('BaseClass::Is_Node')
  }

  Get_Node_Building(_obj: BuildingClass | null): BaseNodeClass | null {
    throw new Untranslated('BaseClass::Get_Node')
  }

  Get_Node_Int(_index: number): BaseNodeClass | null {
    throw new Untranslated('BaseClass::Get_Node')
  }

  Get_Node_Cell(_cell: number): BaseNodeClass | null {
    throw new Untranslated('BaseClass::Get_Node')
  }

  Next_Buildable(_type?: number): BaseNodeClass | null {
    throw new Untranslated('BaseClass::Next_Buildable')
  }
}
