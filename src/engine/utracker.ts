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

// Translated to TypeScript and changed: UTRACKER.CPP and its header.

import { Untranslated } from './all.ts'

export class UnitTrackerClass {
  UnitTotals: Int32Array | null = null
  UnitCount: number = 0
  InNetworkFormat: number = 0

  Increment_Unit_Total(_unit_type: number): void {
    throw new Untranslated('UnitTrackerClass::Increment_Unit_Total')
  }

  Decrement_Unit_Total(_unit_type: number): void {
    throw new Untranslated('UnitTrackerClass::Decrement_Unit_Total')
  }

  Clear_Unit_Total(): void {
    throw new Untranslated('UnitTrackerClass::Clear_Unit_Total')
  }

  Get_Unit_Total(_unit_type: number): number {
    throw new Untranslated('UnitTrackerClass::Get_Unit_Total')
  }

  Get_All_Totals(): Int32Array | null {
    throw new Untranslated('UnitTrackerClass::Get_All_Totals')
  }

  Get_Unit_Count(): number {
    throw new Untranslated('UnitTrackerClass::Get_Unit_Count')
  }

  To_Network_Format(): void {
    throw new Untranslated('UnitTrackerClass::To_Network_Format')
  }

  To_PC_Format(): void {
    throw new Untranslated('UnitTrackerClass::To_PC_Format')
  }
}
