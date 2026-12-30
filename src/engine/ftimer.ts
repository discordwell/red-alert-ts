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

// Translated to TypeScript and changed from RA/ftimer.h, and RA/jshell.h where FrameTimerClass is, December 2026.

/** The number of the current game tick. Other modules import it, and change it with `Set_Frame`. */
export let Frame = 0

export function Set_Frame(value: number): void {
  Frame = value | 0
}

/** What `Started` holds while a timer stands still: the C++ value 0xFFFFFFFF, as a signed integer. */
const STOPPED = -1

/** Counts up by one for each game tick: the C++ `TTimerClass<FrameTimerClass>`. The game never stops one. */
export class TTimerClass {
  Started: number

  constructor(set = 0) {
    this.Started = (Frame - set) | 0
  }

  /** C++ `timer = value`. */
  Set(value: number): void {
    this.Started = (Frame - value) | 0
  }

  /** Setting it to one more than Frame gives STOPPED by accident, in C++ too. */
  Value(): number {
    return this.Started === STOPPED ? 0 : (Frame - this.Started) >>> 0
  }
}

/**
 * Counts down to zero by one for each game tick: the C++ `CDTimerClass<FrameTimerClass>`.
 *
 * C++ reads one as if it were a number, here `Value()`, and assigns a number to it, here `Set(value)`. Timers of the system
 * clock are not here, since the engine reads no clock.
 */
export class CDTimerClass {
  Started: number // The tick it was started at, or STOPPED.
  DelayTime: number // Ticks remaining when it was started.

  constructor(set = 0) {
    this.Started = Frame
    this.DelayTime = set | 0
  }

  /** C++ `timer = value`. This also starts a stopped timer. */
  Set(value: number): void {
    this.Started = Frame
    this.DelayTime = value | 0
  }

  /** Both fields are unsigned in C++. So a timer set to -1 runs for 2^32 ticks. */
  Value(): number {
    const remain = this.DelayTime >>> 0
    if (this.Started === STOPPED) return remain
    const value = (Frame - this.Started) >>> 0
    return value < remain ? remain - value : 0
  }

  Stop(): void {
    if (this.Started !== STOPPED) {
      this.DelayTime = this.Value() | 0
      this.Started = STOPPED
    }
  }

  Start(): void {
    if (this.Started === STOPPED) {
      this.Started = Frame
    }
  }

  Is_Active(): boolean {
    return this.Started !== STOPPED
  }
}
