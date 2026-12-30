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

// Translated to TypeScript and changed: POWER.CPP and its header.

import { CDTimerClass, RadarClass, Untranslated, type Ref } from './all.ts'

export class PowerClass extends RadarClass {
  IsToRedraw_Power: boolean = false
  IsActive: boolean = false
  FlashTimer: CDTimerClass = new CDTimerClass()
  RecordedDrain: number = 0
  RecordedPower: number = 0
  DesiredDrainHeight: number = 0
  DesiredPowerHeight: number = 0
  DrainHeight: number = 0
  PowerHeight: number = 0
  DrainBounce: number = 0
  PowerBounce: number = 0
  PowerDir: number = 0
  DrainDir: number = 0

  override One_Time(): void {
    throw new Untranslated('PowerClass::One_Time')
  }

  override Init_Clear(): void {
    throw new Untranslated('PowerClass::Init_Clear')
  }

  override Draw_It(_complete?: boolean): void {
    throw new Untranslated('PowerClass::Draw_It')
  }

  override AI(_input: Ref<number>, _x: number, _y: number): void {
    throw new Untranslated('PowerClass::AI')
  }

  override Refresh_Cells(_cell: number, _list: Int16Array | null): void {
    throw new Untranslated('PowerClass::Refresh_Cells')
  }

  Flash_Power(): void {
    throw new Untranslated('PowerClass::Flash_Power')
  }

  Power_Height(_value: number): number {
    throw new Untranslated('PowerClass::Power_Height')
  }
}
