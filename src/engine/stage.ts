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


// Translated to TypeScript and changed from RA/stage.h, December 2026.

import { CDTimerClass } from './ftimer.ts'

/**
 * The animation stage of an object, such as smoke, walking, flapping, and rocket flames. In C++ it is a base class beside
 * others. Here an object holds one.
 */
export class StageClass {
  Stage = 0

  /** When this counts down to zero, the stage increments by one and the time cycle starts over again. */
  readonly Timer = new CDTimerClass()

  /** The value the timer is set to, so how many ticks a stage lasts. The stage stands still at zero. */
  Rate = 0

  Fetch_Stage(): number {
    return this.Stage
  }

  Fetch_Rate(): number {
    return this.Rate
  }

  Set_Stage(stage: number): void {
    this.Stage = stage
  }

  Set_Rate(rate: number): void {
    this.Timer.Set(rate)
    this.Rate = rate
  }

  About_To_Change(): boolean {
    return this.Rate !== 0 && this.Timer.Value() === 0
  }

  /** Returns whether the stage changed. */
  Graphic_Logic(): boolean {
    if (this.About_To_Change()) {
      this.Stage++
      this.Timer.Set(this.Rate)
      return true
    }
    return false
  }
}
