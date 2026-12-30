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

// Translated to TypeScript and changed: LOGIC.CPP and its header.

import {
  ANIM_MINE_EXP1, AnimClass, As_Coord, As_Trigger, ChronalVortex, Distance, Factories, G, GAME_NORMAL, HOUSE_COUNT, HOUSE_FIRST, HOUSE_MULTI1, HouseClass, Int_Times_Fixed,
  Is_Target_Trigger, LayerClass, LogicTriggers, Map, ObjectClass, RTTI_BUILDING, RTTI_INFANTRY, Rule, Scen, Session, Shake_The_Screen, Sound_Effect_Voctype_Fixed_Int_Short_Housestype,
  Special, Teams, TEVENT_ALL_BRIDGES_DESTROYED, TEVENT_GLOBAL_CLEAR, TEVENT_GLOBAL_SET, TEVENT_MISSION_TIMER_EXPIRED, TEVENT_TIME, TICKS_PER_MINUTE, TICKS_PER_SECOND, VOC_KABOOM15,
  VOC_SONAR, WARHEAD_AP,
} from './all.ts'

/** All objects that think, in the order in which they were placed on the map. */
export class LogicClass extends LayerClass<ObjectClass> {
  /** What happens in a tick, in this order. */
  AI(): void {
    /*
    ** Fading to B&W or color due to the chronosphere is handled here.
    */
    Scen.Do_Fade_AI()

    /*
    **	Handle any general timer trigger events. A trigger that goes away corrects LogicTriggerID.
    */
    for (G.LogicTriggerID = 0; G.LogicTriggerID < LogicTriggers.length; G.LogicTriggerID++) {
      const trig = LogicTriggers[G.LogicTriggerID]!

      /*
      **	Global changed trigger event might be triggered.
      */
      if (Scen.IsGlobalChanged) {
        if (trig.Spring(TEVENT_GLOBAL_SET)) continue
        if (trig.Spring(TEVENT_GLOBAL_CLEAR)) continue
      }

      /*
      **	Bridge change event.
      */
      if (Scen.IsBridgeChanged) {
        if (trig.Spring(TEVENT_ALL_BRIDGES_DESTROYED)) continue
      }

      /*
      **	General time expire trigger events can be sprung without warning.
      */
      if (trig.Spring(TEVENT_TIME)) continue

      /*
      **	The mission timer expiration trigger event might spring if the timer is active
      **	but at a value of zero.
      */
      if (Scen.MissionTimer.Is_Active() && Scen.MissionTimer.Value() === 0) {
        if (trig.Spring(TEVENT_MISSION_TIMER_EXPIRED)) continue
      }
    }

    /*
    **	Clean up any status values that were maintained only for logic trigger
    **	purposes.
    */
    if (Scen.MissionTimer.Is_Active() && Scen.MissionTimer.Value() === 0) {
      Scen.MissionTimer.Stop()
      Map.Flag_To_Redraw(true) // Used only to cause tabs to redraw in new state.
    }
    Scen.IsGlobalChanged = false
    Scen.IsBridgeChanged = false

    /*
    **	Shadow creeping back over time is handled here.
    */
    if (Special.IsShadowGrow && Rule.ShroudRate !== 0 && Scen.ShroudTimer.Value() === 0) {
      Scen.ShroudTimer.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.ShroudRate))
      Map.Encroach_Shadow()
    }

    /*
    **	Team AI is processed. When a team ends itself here, the one behind it misses this tick.
    */
    for (let index = 0; index < Teams.Count(); index++) {
      Teams.Ptr(index).AI()
    }

    /*
    ** If there's a time quake, handle it here.
    */
    if (G.TimeQuake) {
      Sound_Effect_Voctype_Fixed_Int_Short_Housestype(VOC_KABOOM15)
      Shake_The_Screen(8)
    }

    ChronalVortex.AI()

    /*
    **	AI for all sentient objects is processed.
    */
    for (let index = 0; index < this.Count(); index++) {
      const obj = this.Objects[index]!

      obj.AI()

      if (G.TimeQuake && obj.IsActive && !obj.IsInLimbo && obj.Strength !== 0) {
        const damage = { Value: Int_Times_Fixed(obj.Class_Of().MaxStrength, Rule.QuakeDamagePercent) }
        if (G.TimeQuakeCenter !== 0) {
          if (((Distance(As_Coord(obj.As_Target()), As_Coord(G.TimeQuakeCenter)) / 256) | 0) < G.MTankDistance) {
            switch (obj.What_Am_I()) {
              case RTTI_INFANTRY:
                damage.Value = G.QuakeInfantryDamage
                break
              case RTTI_BUILDING:
                damage.Value = Int_Times_Fixed(obj.Class_Of().MaxStrength, G.QuakeBuildingDamage)
                break
              default:
                damage.Value = Int_Times_Fixed(obj.Class_Of().MaxStrength, G.QuakeUnitDamage)
                break
            }
            if (damage.Value !== 0) {
              obj.Clicked_As_Target()
              AnimClass.New(ANIM_MINE_EXP1, obj.Center_Coord())
            }
            obj.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_AP, null, true)
          }
        } else {
          obj.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_AP, null, true)
        }
      }

      /*
      **	If the object was destroyed in the process of performing its AI, then
      **	adjust the index so that no object gets skipped.
      */
      if (obj !== this.Objects[index]) {
        index--
      }
    }
    HouseClass.Recalc_Attributes()

    /*
    **	Map related logic is performed.
    */
    Map.Logic()

    /*
    **	Factory processing is performed.
    */
    for (let index = 0; index < Factories.Count(); index++) {
      Factories.Ptr(index).AI()
    }

    /*
    **	House processing is performed.
    */
    for (let house: number = Session.Type !== GAME_NORMAL ? HOUSE_MULTI1 : HOUSE_FIRST; house < HOUSE_COUNT; house++) {
      const hptr = HouseClass.As_Pointer(house)
      if (hptr !== null && hptr.IsActive) {
        hptr.AI()
      }
    }

    /*
    **	For endgame auto-sonar pulse.
    */
    if (Session.Type !== GAME_NORMAL && Scen.AutoSonarTimer.Value() === 0) {
      if (G.bAutoSonarPulse) {
        Map.Activate_Pulse()
        Sound_Effect_Voctype_Fixed_Int_Short_Housestype(VOC_SONAR)
        G.bAutoSonarPulse = false
      }
      Scen.AutoSonarTimer.Set(TICKS_PER_SECOND * 40)
    }
  }

  /** Takes a trigger that goes away out of the list of those that are asked in every tick. */
  Detach_Target_Bool(target: number, _all = true): void {
    if (Is_Target_Trigger(target)) {
      const trigger = As_Trigger(target)
      for (let index = 0; index < LogicTriggers.length; index++) {
        if (trigger === LogicTriggers[index]) {
          LogicTriggers.splice(index, 1)
          index--
        }
      }
    }
  }
}
