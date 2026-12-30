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

// Translated to TypeScript and changed: TRACKER.CPP.

import {
  Aircraft, Anims, As_TriggerType, Buildings, Bullets, ChronalVortex, Houses, Infantry, Logic, Map, Target_Legal, TeamTypes, Teams, Triggers,
  TriggerTypes, Units, Vessels,
} from './all.ts'

/** Lets go of an object everywhere. `all` is false when it only cloaks: then its friends still know it. */
export function Detach_This_From_All(target: number, all = true): void {
  if (Target_Legal(target)) {
    for (let index = 0; index < Houses.Count(); index++) {
      Houses.Ptr(index).Detach_Target_Bool(target, all)
    }
    for (let index = 0; index < Teams.Count(); index++) {
      Teams.Ptr(index).Detach_Target_Bool(target, all)
    }
    for (let index = 0; index < TeamTypes.Count(); index++) {
      TeamTypes.Ptr(index).Detach_Target_Bool(target, all)
    }
    for (let index = 0; index < Units.Count(); index++) {
      Units.Ptr(index).Detach_Target_Bool(target, all)
    }
    for (let index = 0; index < Vessels.Count(); index++) {
      Vessels.Ptr(index).Detach_Target_Bool(target, all)
    }
    for (let index = 0; index < Aircraft.Count(); index++) {
      Aircraft.Ptr(index).Detach_Target_Bool(target, all)
    }
    for (let index = 0; index < Buildings.Count(); index++) {
      Buildings.Ptr(index).Detach_Target_Bool(target, all)
    }
    for (let index = 0; index < Bullets.Count(); index++) {
      Bullets.Ptr(index).Detach_Target_Bool(target, all)
    }
    for (let index = 0; index < Infantry.Count(); index++) {
      Infantry.Ptr(index).Detach_Target_Bool(target, all)
    }
    for (let index = 0; index < Anims.Count(); index++) {
      Anims.Ptr(index).Detach_Target_Bool(target, all)
    }

    Map.Detach_Target_Bool(target, all)

    Logic.Detach_Target_Bool(target, all)

    ChronalVortex.Detach_Target(target)

    /*
    **	Removing a trigger type must also remove all triggers that are dependant
    **	upon that type.
    */
    if (As_TriggerType(target) !== null) {
      for (let index = 0; index < Triggers.Count(); index++) {
        const tp = Triggers.Ptr(index)

        if (TriggerTypes.Raw_Ptr(tp.Class).As_Target() === target) {
          Detach_This_From_All(tp.As_Target())
          tp.Delete()
          index--
        }
      }
    }

    for (let index = 0; index < Triggers.Count(); index++) {
      Triggers.Ptr(index).Detach_Target_Bool(target, all)
    }
    for (let index = 0; index < TriggerTypes.Count(); index++) {
      TriggerTypes.Ptr(index).Detach_Target_Bool(target, all)
    }
  }
}
