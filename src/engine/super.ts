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

// Translated to TypeScript and changed: SUPER.CPP and its header.

import { CDTimerClass, Untranslated } from './all.ts'

export class SuperClass {
  IsPowered: boolean = false
  IsPresent: boolean = false
  IsOneTime: boolean = false
  IsReady: boolean = false
  Control: CDTimerClass = new CDTimerClass()
  OldStage: number = 0
  VoxRecharge: number = 0
  VoxCharging: number = 0
  VoxImpatient: number = 0
  VoxSuspend: number = 0
  RechargeTime: number = 0

  Suspend(_on: boolean): boolean {
    throw new Untranslated('SuperClass::Suspend')
  }

  Enable(_onetime?: boolean, _player?: boolean, _quiet?: boolean): boolean {
    throw new Untranslated('SuperClass::Enable')
  }

  Forced_Charge(_player?: boolean): void {
    throw new Untranslated('SuperClass::Forced_Charge')
  }

  AI(_player?: boolean): boolean {
    throw new Untranslated('SuperClass::AI')
  }

  Remove(): boolean {
    throw new Untranslated('SuperClass::Remove')
  }

  Impatient_Click(): void {
    throw new Untranslated('SuperClass::Impatient_Click')
  }

  Anim_Stage(): number {
    throw new Untranslated('SuperClass::Anim_Stage')
  }

  Discharged(_player: boolean): boolean {
    throw new Untranslated('SuperClass::Discharged')
  }

  Is_Ready(): boolean {
    throw new Untranslated('SuperClass::Is_Ready')
  }

  Is_Present(): boolean {
    throw new Untranslated('SuperClass::Is_Present')
  }

  Is_One_Time(): boolean {
    throw new Untranslated('SuperClass::Is_One_Time')
  }

  Is_Powered(): boolean {
    throw new Untranslated('SuperClass::Is_Powered')
  }

  Recharge(_player?: boolean): boolean {
    throw new Untranslated('SuperClass::Recharge')
  }
}
