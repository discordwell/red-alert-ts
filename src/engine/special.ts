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

// Translated to TypeScript and changed: SPECIAL.CPP and its header.

import { Untranslated } from './all.ts'

export class SpecialClass {
  IsShadowGrow: boolean = false
  IsSpeedBuild: boolean = false
  IsFromInstall: boolean = false
  IsCaptureTheFlag: boolean = false
  IsInert: boolean = false
  IsThreePoint: boolean = false
  IsTGrowth: boolean = false
  IsTSpread: boolean = false
  IsFromWChat: boolean = false

  Init(): void {
    throw new Untranslated('SpecialClass::Init')
  }
}

export function Special_Dialog(_simple?: boolean): void {
  throw new Untranslated('Special_Dialog')
}

export function Fetch_Password(_caption: number, _message: number, _btext?: number): string {
  throw new Untranslated('Fetch_Password')
}
