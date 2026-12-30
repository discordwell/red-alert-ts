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

// Translated to TypeScript and changed: MISSION.CPP and its header.

import {
  CDTimerClass, Fixed_From_ASCII, Int_Times_Fixed, MissionControl, Missions, ObjectClass,
  MISSION_AMBUSH, MISSION_ATTACK, MISSION_CAPTURE, MISSION_CONSTRUCTION, MISSION_COUNT, MISSION_DECONSTRUCTION, MISSION_ENTER, MISSION_FIRST, MISSION_GUARD, MISSION_GUARD_AREA, MISSION_HARMLESS, MISSION_HARVEST, MISSION_HUNT, MISSION_MISSILE, MISSION_MOVE, MISSION_NONE, MISSION_QMOVE, MISSION_REPAIR, MISSION_RESCUE, MISSION_RETREAT, MISSION_RETURN, MISSION_SABOTAGE, MISSION_SLEEP, MISSION_STICKY, MISSION_STOP, MISSION_UNLOAD,
  RTTI_INFANTRY, RTTI_UNIT, RTTI_VESSEL, TICKS_PER_MINUTE, TICKS_PER_SECOND,
  type CCINIClass, type fixed,
} from './all.ts'

/**
 * This handles order assignment and tracking. The order is used to guide overall AI processing.
 */
export class MissionClass extends ObjectClass {
  /** The order that the object follows now. */
  Mission: number = 0
  SuspendedMission: number = 0

  /** An order that takes effect when the object can change its order, such as in the center of a cell. */
  MissionQueue: number = 0
  Status: number = 0

  /** The mission is processed again when this has counted down to zero. */
  Timer: CDTimerClass = new CDTimerClass()

  MissionClass_Constructor(rtti: number, id: number): void {
    this.ObjectClass_Constructor(rtti, id)
    this.Mission = MISSION_NONE
    this.SuspendedMission = MISSION_NONE
    this.MissionQueue = MISSION_NONE
    this.Status = 0
    this.Timer.Set(0)
  }

  MissionClass_Destructor(): void {
    this.ObjectClass_Destructor()
  }

  Shorten_Mission_Timer(): void {
    this.Timer.Set(0)
  }

  /*
  **	These are the stub routines that handle the mission logic. They return the number of ticks to wait before the mission
  **	is processed again.
  */
  Mission_Sleep(): number { return TICKS_PER_SECOND * 30 }
  Mission_Ambush(): number { return TICKS_PER_SECOND * 30 }
  Mission_Attack(): number { return TICKS_PER_SECOND * 30 }
  Mission_Capture(): number { return TICKS_PER_SECOND * 30 }
  Mission_Guard(): number { return TICKS_PER_SECOND * 30 }
  Mission_Guard_Area(): number { return TICKS_PER_SECOND * 30 }
  Mission_Harvest(): number { return TICKS_PER_SECOND * 30 }
  Mission_Hunt(): number { return TICKS_PER_SECOND * 30 }
  Mission_Move(): number { return TICKS_PER_SECOND * 30 }
  Mission_Retreat(): number { return TICKS_PER_SECOND * 30 }
  Mission_Return(): number { return TICKS_PER_SECOND * 30 }
  Mission_Stop(): number { return TICKS_PER_SECOND * 30 }
  Mission_Unload(): number { return TICKS_PER_SECOND * 30 }
  Mission_Enter(): number { return TICKS_PER_SECOND * 30 }
  Mission_Construction(): number { return TICKS_PER_SECOND * 30 }
  Mission_Deconstruction(): number { return TICKS_PER_SECOND * 30 }
  Mission_Repair(): number { return TICKS_PER_SECOND * 30 }
  Mission_Missile(): number { return TICKS_PER_SECOND * 30 }

  /** Sets the current mission at once, past the queue. The timer and the status stay as they are. */
  Set_Mission(mission: number): void {
    this.Mission = mission
    this.MissionQueue = MISSION_NONE
  }

  override Get_Mission(): number {
    return this.Mission === MISSION_NONE ? this.MissionQueue : this.Mission
  }

  override AI(): void {
    super.AI()

    /*
    **	If this is the kind of object that is "paralyzed with fear" while it is above
    **	ground level (such as when be paradropped), it will perform no mission AI
    **	processing.
    */
    if ((this.What_Am_I() === RTTI_INFANTRY || this.What_Am_I() === RTTI_UNIT || this.What_Am_I() === RTTI_VESSEL) && this.Height > 0) {
      return
    }

    /*
    **	This is the script AI equivalent processing.
    */
    if (this.Timer.Value() === 0 && this.Strength > 0) {
      const delay = this.Process_Mission()

      // Not this.Timer.Set(this.Process_Mission()): JavaScript would take the timer before the call, and the call can give this place to a new object.
      this.Timer.Set(delay)
    }
  }

  /** The switch of the C++ MissionClass::AI. */
  private Process_Mission(): number {
    switch (this.Mission) {
      default:
        return this.Mission_Sleep()

      case MISSION_HARMLESS:
      case MISSION_SLEEP:
        return this.Mission_Sleep()

      case MISSION_STICKY:
      case MISSION_GUARD:
        return this.Mission_Guard()

      case MISSION_ENTER:
        return this.Mission_Enter()

      case MISSION_CONSTRUCTION:
        return this.Mission_Construction()

      case MISSION_DECONSTRUCTION:
        return this.Mission_Deconstruction()

      case MISSION_CAPTURE:
      case MISSION_SABOTAGE:
        return this.Mission_Capture()

      case MISSION_QMOVE:
      case MISSION_MOVE:
        return this.Mission_Move()

      case MISSION_ATTACK:
        return this.Mission_Attack()

      case MISSION_RETREAT:
        return this.Mission_Retreat()

      case MISSION_HARVEST:
        return this.Mission_Harvest()

      case MISSION_GUARD_AREA:
        return this.Mission_Guard_Area()

      case MISSION_RETURN:
        return this.Mission_Return()

      case MISSION_STOP:
        return this.Mission_Stop()

      case MISSION_AMBUSH:
        return this.Mission_Ambush()

      case MISSION_HUNT:
      case MISSION_RESCUE:
        return this.Mission_Hunt()

      case MISSION_UNLOAD:
        return this.Mission_Unload()

      case MISSION_REPAIR:
        return this.Mission_Repair()

      case MISSION_MISSILE:
        return this.Mission_Missile()
    }
  }

  /** Starts the queued mission. Returns whether there was one. */
  Commence(): boolean {
    if (this.MissionQueue !== MISSION_NONE) {
      this.Mission = this.MissionQueue
      this.MissionQueue = MISSION_NONE

      /*
      **	Force immediate state machine processing at the first state machine state value.
      */
      this.Timer.Set(0)
      this.Status = 0
      return true
    }
    return false
  }

  /** Queues a mission. The mission that the object already follows is not queued, and what is in the queue then stays there. */
  Assign_Mission(order: number): void {
    /*
    **	Ensure that a MISSION_QMOVE is translated into a MISSION_MOVE.
    */
    if (order === MISSION_QMOVE) order = MISSION_MOVE

    if (order !== MISSION_NONE && this.Mission !== order) {
      this.MissionQueue = order
    }
  }

  static Mission_From_Name(name: string | null): number {
    if (name !== null) {
      for (let order = MISSION_FIRST; order < MISSION_COUNT; order++) {
        if (Missions[order]!.toLowerCase() === name.toLowerCase()) {
          return order
        }
      }
    }
    return MISSION_NONE
  }

  static Mission_Name(mission: number): string {
    if (mission !== MISSION_NONE) {
      return Missions[mission]!
    }
    return 'None'
  }

  /** Assigns another mission, and remembers the queued or the current one for Restore_Mission. */
  Override_Mission(mission: number, _tarcom: number, _navcom: number): void {
    if (this.MissionQueue !== MISSION_NONE) {
      this.SuspendedMission = this.MissionQueue
    } else {
      this.SuspendedMission = this.Mission
    }

    this.Assign_Mission(mission)
  }

  /** Returns whether a mission had been overridden. */
  Restore_Mission(): boolean {
    if (this.SuspendedMission !== MISSION_NONE) {
      this.Assign_Mission(this.SuspendedMission)
      this.SuspendedMission = MISSION_NONE
      return true
    }
    return false
  }

  /** Whether an object with this mission can be recruited into a team. */
  static Is_Recruitable_Mission(mission: number): boolean {
    if (mission === MISSION_NONE) {
      return true
    }
    return MissionControl[mission]!.IsRecruitable
  }

  Construct_Mission(_rtti: number, _id: number): void {
    throw new Untranslated('MissionClass::MissionClass')
  }

  Destruct_Mission(): void {
    throw new Untranslated('MissionClass::~MissionClass')
  }
}

/**
 * This controls how each mission behaves when it comes to interacting with the game world. For example, some missions allow
 * the object to scatter from threats, while others require it to remain in place.
 */
export class MissionControlClass {
  Mission: number = MISSION_NONE

  /** An object with this mission is no threat to others that look for a target. */
  IsNoThreat: boolean = false

  /** It neither aims at the enemy nor answers him. */
  IsZombie: boolean = false

  /** It can be recruited into a team. */
  IsRecruitable: boolean = true

  /** It cannot move to another place. */
  IsParalyzed: boolean = false

  /** It may fire back when it is damaged. */
  IsRetaliate: boolean = true

  /** It may scatter from immediate threats. */
  IsScatter: boolean = true

  /** Minutes between two calls of the mission's function, where the timing is not critical. */
  Rate: fixed = Fixed_From_ASCII('.016')

  /** The same for what fires at aircraft, while on guard. */
  AARate: fixed = Fixed_From_ASCII('.016')

  Normal_Delay(): number {
    return Int_Times_Fixed(TICKS_PER_MINUTE, this.Rate)
  }

  AA_Delay(): number {
    return Int_Times_Fixed(TICKS_PER_MINUTE, this.AARate)
  }

  Name(): string {
    if (this.Mission === MISSION_NONE) {
      return '<none>'
    }
    return Missions[this.Mission]!
  }

  /** Returns whether the mission has a section in the rules. */
  Read_INI(ini: CCINIClass): boolean {
    if (ini.Is_Present(this.Name())) {
      this.IsNoThreat = ini.Get_Bool(this.Name(), 'NoThreat', this.IsNoThreat)
      this.IsZombie = ini.Get_Bool(this.Name(), 'Zombie', this.IsZombie)
      this.IsRecruitable = ini.Get_Bool(this.Name(), 'Recruitable', this.IsRecruitable)
      this.IsParalyzed = ini.Get_Bool(this.Name(), 'Paralyzed', this.IsParalyzed)
      this.IsRetaliate = ini.Get_Bool(this.Name(), 'Retaliate', this.IsRetaliate)
      this.IsScatter = ini.Get_Bool(this.Name(), 'Scatter', this.IsScatter)
      this.Rate = ini.Get_Fixed(this.Name(), 'Rate', this.Rate)
      this.AARate = ini.Get_Fixed(this.Name(), 'AARate', 0)
      if (this.AARate === 0) {
        this.AARate = this.Rate
      }
      return true
    }
    return false
  }
}
