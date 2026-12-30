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

import { CDTimerClass, fixed, Int_Times_Fixed, Speak, VOX_NONE } from './all.ts'

const ANIMATION_STAGES = 54

/** A special weapon of a house: the nuclear bomb, the chronosphere and their like. */
export class SuperClass {
  IsPowered: boolean
  IsPresent = false
  IsOneTime = false
  IsReady = false
  Control = new CDTimerClass()
  OldStage = -1
  VoxRecharge: number
  VoxCharging: number
  VoxImpatient: number
  VoxSuspend: number
  RechargeTime: number

  constructor(recharge = 0, powered = false, charging: number = VOX_NONE, ready: number = VOX_NONE, impatient: number = VOX_NONE, suspend: number = VOX_NONE) {
    this.IsPowered = powered
    this.VoxRecharge = ready
    this.VoxCharging = charging
    this.VoxImpatient = impatient
    this.VoxSuspend = suspend
    this.RechargeTime = recharge
  }

  /** Puts the charging on hold or lets it go on. Returns whether that changed anything. */
  Suspend(on: boolean): boolean {
    if (this.IsPresent && !this.IsReady && !this.IsOneTime && on === this.Control.Is_Active()) {
      if (!on) {
        this.Control.Start()
      } else {
        this.Control.Stop()
      }
      return true
    }
    return false
  }

  Enable(onetime = false, player = false, quiet = false): boolean {
    if (!this.IsPresent) {
      this.IsPresent = true
      this.IsOneTime = onetime
      const retval = this.Recharge(player && !quiet)
      if (quiet) this.Suspend(true)
      return retval
    }
    return false
  }

  Remove(): boolean {
    if (this.IsPresent && !this.IsOneTime) {
      this.IsReady = false
      this.IsPresent = false
      return true
    }
    return false
  }

  Recharge(player = false): boolean {
    if (this.IsPresent && !this.IsReady) {
      this.OldStage = -1
      this.Control.Start()
      this.Control.Set(this.RechargeTime)

      if (player) {
        Speak(this.VoxCharging)
      }
      return true
    }
    return false
  }

  /** Returns whether the weapon is gone, so that the sidebar has to be built anew. */
  Discharged(player: boolean): boolean {
    if (this.Control.Is_Active() && this.IsPresent && this.IsReady) {
      this.IsReady = false
      if (this.IsOneTime) {
        this.IsOneTime = false
        return this.Remove()
      } else {
        this.Recharge(player)
      }
    }
    return false
  }

  /** Returns whether the picture on the sidebar changes. */
  AI(player = false): boolean {
    if (this.IsPresent && !this.IsReady) {
      if (!this.Control.Is_Active()) {
        if (this.OldStage !== -1) {
          this.OldStage = -1
          return true
        }
      } else {
        if (this.Control.Value() === 0) {
          this.IsReady = true
          if (player) {
            Speak(this.VoxRecharge)
          }
          return true
        } else {
          if (this.Anim_Stage() !== this.OldStage) {
            this.OldStage = this.Anim_Stage()
            return true
          }
        }
      }
    }
    return false
  }

  /** How far the weapon is charged, from 0 to ANIMATION_STAGES. */
  Anim_Stage(): number {
    if (this.IsPresent) {
      if (this.IsReady) {
        return ANIMATION_STAGES
      }
      const stage = Int_Times_Fixed(ANIMATION_STAGES, fixed((this.RechargeTime - this.Control.Value()) | 0, this.RechargeTime))
      return Math.min(stage, ANIMATION_STAGES - 1)
    }
    return 0
  }

  Impatient_Click(): void {
    if (!this.Control.Is_Active()) {
      Speak(this.VoxSuspend)
    } else {
      Speak(this.VoxImpatient)
    }
  }

  Forced_Charge(player = false): void {
    if (this.IsPresent) {
      this.IsReady = true
      this.Control.Start()
      this.Control.Set(0)
      if (player) {
        Speak(this.VoxRecharge)
      }
    }
  }

  Is_Ready(): boolean {
    return this.IsReady
  }

  Is_Present(): boolean {
    return this.IsPresent
  }

  Is_One_Time(): boolean {
    return this.IsOneTime && this.IsPresent
  }

  Is_Powered(): boolean {
    return this.IsPowered
  }
}
