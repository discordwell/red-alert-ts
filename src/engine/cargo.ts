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

// Translated to TypeScript and changed: CARGO.CPP and its header.

import { FootClass, Untranslated } from './all.ts'

export class CargoClass {
  Quantity: number = 0
  CargoHold: FootClass | null = null

  AI(): void {
    throw new Untranslated('CargoClass::AI')
  }

  How_Many(): number {
    throw new Untranslated('CargoClass::How_Many')
  }

  Is_Something_Attached(): boolean {
    throw new Untranslated('CargoClass::Is_Something_Attached')
  }

  Attached_Object(): FootClass | null {
    throw new Untranslated('CargoClass::Attached_Object')
  }

  Detach_Object(): FootClass | null {
    throw new Untranslated('CargoClass::Detach_Object')
  }

  Attach(_object: FootClass | null): void {
    throw new Untranslated('CargoClass::Attach')
  }
}
