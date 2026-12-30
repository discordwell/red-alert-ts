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

// Translated to TypeScript and changed: SPECIAL.CPP and its header. PWEditClass, an edit box, is not here.

import { Untranslated } from './all.ts'

export class SpecialClass {
  /** If the shroud should regenerated, then this flag will be true. */
  IsShadowGrow = false

  /** Controls the speedy build option -- used for testing. */
  IsSpeedBuild = false

  /** If from install, then play the special installation movie and skip asking them what type of game they want to play. */
  IsFromInstall = false

  /** With this flag enabled, the flag is initially placed at the start of the scenario. */
  IsCaptureTheFlag = false

  /** An inert weapon doesn't do any damage. Effectively, if this is true, then the units never die. */
  IsInert = false

  /** If wheeled vehicles should do a 3-point turn when rotating in place, then this flag is true. */
  IsThreePoint = false

  /** If Tiberium is allowed to spread and grow. Duplicated from the rules.ini file and also controlled by the multiplayer dialog box. */
  IsTGrowth = false
  IsTSpread = false

  /** Flag that we were spawned from WChat. */
  IsFromWChat = false

  Init(): void {
    this.IsShadowGrow = false
    this.IsSpeedBuild = false
    this.IsFromInstall = false
    this.IsCaptureTheFlag = false
    this.IsInert = false
    this.IsThreePoint = false
    this.IsTGrowth = true
    this.IsTSpread = true
  }
}

export function Special_Dialog(_simple = false): void {
  throw new Untranslated('Special_Dialog')
}

export function Fetch_Password(_caption: number, _message: number, _btext?: number): string {
  throw new Untranslated('Fetch_Password')
}

export function Fetch_Difficulty(_amath = false): number {
  throw new Untranslated('Fetch_Difficulty')
}
