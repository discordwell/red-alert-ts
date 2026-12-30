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

// Translated to TypeScript and changed: TEVENT.CPP and its header.

import {
  CDTimerClass, HouseClass, ObjectClass, TeamTypeClass, G, Scen, Teams, TeamTypes, TICKS_PER_MINUTE, fixed, type CCPtr,
  ATTACH_CELL, ATTACH_GENERAL, ATTACH_HOUSE, ATTACH_MAP, ATTACH_NONE, ATTACH_OBJECT,
  NEED_AIRCRAFT, NEED_HOUSE, NEED_INFANTRY, NEED_NONE, NEED_NUMBER, NEED_STRUCTURE, NEED_TEAM, NEED_UNIT,
  STRUCTF_AIRSTRIP, STRUCTF_BARRACKS, STRUCTF_CONST, STRUCTF_FAKECONST, STRUCTF_FAKEWEAP, STRUCTF_TENT, STRUCTF_WEAP,
  TEVENT_ALL_BRIDGES_DESTROYED, TEVENT_ALL_DESTROYED, TEVENT_ANY, TEVENT_ATTACKED, TEVENT_BUILD, TEVENT_BUILDING_EXISTS, TEVENT_BUILDINGS_DESTROYED,
  TEVENT_BUILD_AIRCRAFT, TEVENT_BUILD_INFANTRY, TEVENT_BUILD_UNIT, TEVENT_CREDITS, TEVENT_CROSS_HORIZONTAL, TEVENT_CROSS_VERTICAL, TEVENT_DESTROYED,
  TEVENT_DISCOVERED, TEVENT_ENTERS_ZONE, TEVENT_EVAC_CIVILIAN, TEVENT_FAKES_DESTROYED, TEVENT_GLOBAL_CLEAR, TEVENT_GLOBAL_SET,
  TEVENT_HOUSE_DISCOVERED, TEVENT_LEAVES_MAP, TEVENT_LOW_POWER, TEVENT_MISSION_TIMER_EXPIRED, TEVENT_NBUILDINGS_DESTROYED, TEVENT_NOFACTORIES,
  TEVENT_NONE, TEVENT_NUNITS_DESTROYED, TEVENT_PLAYER_ENTERED, TEVENT_SPIED, TEVENT_THIEVED, TEVENT_TIME, TEVENT_UNITS_DESTROYED,
} from './all.ts'

/*
**	This is the text name for all of the trigger events. These are used by the scenario editor
*/
const EventText: readonly string[] = [
  '-No Event-',
  'Entered by...',
  'Spied by...',
  'Thieved by...',
  'Discovered by player',
  'House Discovered...',
  'Attacked by anybody',
  'Destroyed by anybody',
  'Any Event',
  'Destroyed, Units, All...',
  'Destroyed, Buildings, All...',
  'Destroyed, All...',
  'Credits exceed (x100)...',
  'Elapsed Time (1/10th min)...',
  'Mission Timer Expired',
  'Destroyed, Buildings, #...',
  'Destroyed, Units, #...',
  'No Factories left',
  'Civilians Evacuated',
  'Build Building Type...',
  'Build Unit Type...',
  'Build Infantry Type...',
  'Build Aircraft Type...',
  'Leaves map (team)...',
  'Zone Entry by...',
  'Crosses Horizontal Line...',
  'Crosses Vertical Line...',
  'Global is set...',
  'Global is clear...',
  'Destroyed, Fakes, All...',
  'Low Power...',
  'All bridges destroyed',
  'Building exists...',
]

/** What the original's `strtok(NULL, ",")` gives, one after the other: the values of a trigger's entry. As there, an empty one is passed over. */
export class TriggerTokens {
  private readonly Tokens: string[]

  constructor(entry: string) {
    this.Tokens = entry.split(',').filter((token) => token !== '')
  }

  Text(): string | null {
    return this.Tokens.shift() ?? null
  }

  /** `atoi(strtok(NULL, ","))`. */
  Int(): number {
    return parseInt(this.Text() ?? '', 10) | 0
  }
}

/*
**	This holds the changable data that is associated with an event as
**	it relates to a trigger.
*/
export class TDEventClass {
  /*
  **	If this event has been triggered by something that is temporal, then
  **	this flag will be set to true so that subsequent trigger examination
  **	will return a successful event trigger flag. Typical use of this is
  **	for when objects of a specific type are built.
  */
  IsTripped: boolean = false

  /*
  **	Timer based events require a special timer control handler.
  */
  Timer: CDTimerClass = new CDTimerClass()
}

/*
**	This elaborates the information necessary to trigger
**	an event.
*/
export class TEventClass {
  /*
  **	This is the event that will controls how this event gets triggered.
  */
  Event: number = TEVENT_NONE

  /*
  **	If this event needs to reference a team type, then this is the pointer
  **	to the team type object.
  */
  Team: CCPtr = -1

  /** The C++ union of the same name, as its `Value`. A structure, unit, infantry, aircraft or house is read with `Data_Enum`. */
  Data: number = 0

  /** The members of the union that are enums. The original's compiler gave them one signed byte, and the missions have rubbish above it. */
  Data_Enum(): number {
    return (this.Data << 24) >> 24
  }

  /** So that the event can spring its trigger again. */
  Reset(td: TDEventClass): void {
    td.IsTripped = false
    if (this.Event === TEVENT_TIME) {
      td.Timer.Set(Math.imul(this.Data, TICKS_PER_MINUTE / 10))
    }
  }

  /**
   * C++ `operator ()`: whether the event has happened. `event` is what the caller saw happen, TEVENT_ANY when it was nothing in particular.
   * For some events the call itself is proof enough. `house` owns the trigger, and `object` is who did it.
   */
  Is_Satisfied(td: TDEventClass, event: number, house: number, object: ObjectClass | null, forced: boolean): boolean {
    /*
    **	If this trigger event has been forced, then no further checks are required.
    **	Force the trigger to be tripped.
    */
    if (forced) {
      td.IsTripped = true
    }

    if (td.IsTripped) return true

    /*
    **	Triggers based on the game's global environment such as time or
    **	global flags are triggered only when the appropriate condition
    **	is true.
    */
    switch (this.Event) {
      case TEVENT_GLOBAL_SET:
        if (!Scen.GlobalFlags[this.Data]) return false
        return true

      case TEVENT_GLOBAL_CLEAR:
        if (Scen.GlobalFlags[this.Data]) return false
        return true

      case TEVENT_MISSION_TIMER_EXPIRED:
        if (!Scen.MissionTimer.Is_Active() || Scen.MissionTimer.Value() !== 0) return false
        return true

      case TEVENT_TIME:
        if (td.Timer.Value() !== 0) return false
        return true
    }

    /*
    **	Don't trigger this event if the parameters mean nothing. Typical of
    **	this would be for events related to time or other outside influences.
    */
    if (this.Event === TEVENT_NONE) {
      return false
    }

    /*
    **	If this is not the event for this trigger, just return. This is only
    **	necessary to check for those trigger events that are presumed to be
    **	true just by the fact that this routine is called with the appropriate
    **	event identifier.
    */
    if (this.Event === TEVENT_ATTACKED ||
      this.Event === TEVENT_DESTROYED ||
      this.Event === TEVENT_DISCOVERED ||
      this.Event === TEVENT_SPIED ||
      this.Event === TEVENT_NONE ||
      this.Event === TEVENT_CROSS_HORIZONTAL ||
      this.Event === TEVENT_CROSS_VERTICAL ||
      this.Event === TEVENT_ENTERS_ZONE ||
      this.Event === TEVENT_PLAYER_ENTERED) {

      if (event !== this.Event && event !== TEVENT_ANY) {
        return false
      }
    }

    /*
    **	The cell entry trigger event is only tripped when an object of the
    **	matching ownership has entered the cell in question. All other
    **	conditions will not trigger the event.
    */
    if (this.Event === TEVENT_PLAYER_ENTERED || this.Event === TEVENT_CROSS_HORIZONTAL || this.Event === TEVENT_CROSS_VERTICAL || this.Event === TEVENT_ENTERS_ZONE) {
      if (object === null || object.Owner() !== this.Data_Enum()) return false
      td.IsTripped = true
      return true
    }

    /*
    **	Check for all bridges destroyed condition.
    */
    if (this.Event === TEVENT_ALL_BRIDGES_DESTROYED) {
      if (Scen.BridgeCount !== 0) return false
      td.IsTripped = true
      return true
    }

    /*
    **	The following trigger events are not considered to have sprung
    **	merely by fact that this routine has been called. These trigger
    **	events must be verified manually by examining the house that
    **	they are assigned to.
    */
    let hptr = HouseClass.As_Pointer(house)
    if (hptr !== null) {
      switch (this.Event) {
        /*
        **	Check to see if a team of the appropriate type has left the map.
        */
        case TEVENT_LEAVES_MAP: {
          let index: number
          for (index = 0; index < Teams.Count(); index++) {
            const ptr = Teams.Ptr(index)
            if (ptr.Class === this.Team && ptr.Is_Empty() && ptr.IsLeaveMap) {
              td.IsTripped = true
              break
            }
          }
          if (index === Teams.Count()) return false
          break
        }

        /*
        **	Credits must be equal or greater to the value specified.
        */
        case TEVENT_CREDITS:
          if (hptr.Available_Money() < this.Data) return false
          break

        /*
        **	Ensure that there are no more factories left.
        */
        case TEVENT_NOFACTORIES:
          if (hptr.BScan & (STRUCTF_AIRSTRIP | STRUCTF_TENT | STRUCTF_WEAP | STRUCTF_BARRACKS | STRUCTF_CONST)) return false
          break

        /*
        **	Ensure that there are no fake structures left. Their numbers are above 31, so both
        **	constants are 0 in the original too, and the event always holds.
        */
        case TEVENT_FAKES_DESTROYED:
          if (hptr.BScan & (STRUCTF_FAKECONST | STRUCTF_FAKEWEAP)) return false
          break

        /*
        **	A civilian must have been evacuated.
        */
        case TEVENT_EVAC_CIVILIAN:
          if (!hptr.IsCivEvacuated) return false
          break

        /*
        **	Verify that the structure has been built.
        */
        case TEVENT_BUILDING_EXISTS:
          if ((hptr.ActiveBScan & (1 << this.Data_Enum())) === 0) return false
          break

        /*
        **	Verify that the structure has been built.
        */
        case TEVENT_BUILD:
          if (hptr.JustBuiltStructure !== this.Data_Enum()) return false
          td.IsTripped = true
          break

        /*
        **	Verify that the unit has been built.
        */
        case TEVENT_BUILD_UNIT:
          if (hptr.JustBuiltUnit !== this.Data_Enum()) return false
          td.IsTripped = true
          break

        /*
        **	Verify that the infantry has been built.
        */
        case TEVENT_BUILD_INFANTRY:
          if (hptr.JustBuiltInfantry !== this.Data_Enum()) return false
          td.IsTripped = true
          break

        /*
        **	Verify that the aircraft has been built.
        */
        case TEVENT_BUILD_AIRCRAFT:
          if (hptr.JustBuiltAircraft !== this.Data_Enum()) return false
          td.IsTripped = true
          break

        /*
        **	Verify that the specified number of buildings have been destroyed.
        */
        case TEVENT_NBUILDINGS_DESTROYED:
          if (hptr.BuildingsLost >>> 0 < this.Data >>> 0) return false
          break

        /*
        **	Verify that the specified number of units have been destroyed.
        */
        case TEVENT_NUNITS_DESTROYED:
          if (hptr.UnitsLost >>> 0 < this.Data >>> 0) return false
          break

        default:
          break
      }
    }

    hptr = HouseClass.As_Pointer(this.Data_Enum())
    if (hptr !== null) {
      switch (this.Event) {
        case TEVENT_LOW_POWER:
          if (hptr.Power_Fraction() >= fixed(1)) return false
          break

        case TEVENT_THIEVED:
          if (!hptr.IsThieved) return false
          break

        /*
        **	Verify that the house has been discovered.
        */
        case TEVENT_HOUSE_DISCOVERED:
          if (!hptr.IsDiscovered) return false
          break

        /*
        **	Verify that all buildings have been destroyed.
        */
        case TEVENT_BUILDINGS_DESTROYED:
          if (hptr.ActiveBScan !== 0) return false
          break

        /*
        **	Verify that all units have been destroyed -- with some
        **	exceptions.
        */
        case TEVENT_UNITS_DESTROYED:
          if (hptr.ActiveUScan | hptr.ActiveIScan) return false
          break

        /*
        **	Verify that all buildings and units have been destroyed.
        */
        case TEVENT_ALL_DESTROYED:
          if (hptr.ActiveBScan | hptr.ActiveUScan | hptr.ActiveIScan | hptr.ActiveVScan) return false
          break

        default:
          break
      }
    }

    return true
  }

  /** The text of this event for a trigger's entry in the INI file. The C++ writes it into a buffer. */
  Build_INI_Entry(): string {
    return `${this.Event},${TeamTypes.Logical_ID(TeamTypes.Deref(this.Team))},${this.Data}`
  }

  /** Takes its values from the entry. */
  Read_INI(tokens: TriggerTokens): void {
    switch (G.NewINIFormat) {
      default:
        this.Event = tokens.Int()
        this.Team = tokens.Int()
        this.Data = tokens.Int()
        break

      case 1: {
        let token = tokens.Text()
        this.Event = TEVENT_NONE
        if (token !== null) this.Event = parseInt(token, 10) | 0

        token = tokens.Text()
        this.Team = -1
        this.Data = -1
        if (token !== null) {
          if (Event_Needs(this.Event) === NEED_TEAM) {
            this.Team = TeamTypes.Raw_Ptr(parseInt(token, 10) | 0)?.ID ?? -1
          } else {
            this.Data = parseInt(token, 10) | 0
          }
        }
        break
      }

      case 0:
        this.Event = tokens.Int()

        tokens.Text()
        tokens.Text()

        this.Team = TeamTypeClass.From_Name(tokens.Text() ?? '')?.ID ?? -1
        this.Data = tokens.Int()
        tokens.Text()
        break
    }
  }
}

/** What kind of data an event has. */
export function Event_Needs(event: number): number {
  switch (event) {
    case TEVENT_THIEVED:
    case TEVENT_PLAYER_ENTERED:
    case TEVENT_CROSS_HORIZONTAL:
    case TEVENT_CROSS_VERTICAL:
    case TEVENT_ENTERS_ZONE:
    case TEVENT_HOUSE_DISCOVERED:
    case TEVENT_BUILDINGS_DESTROYED:
    case TEVENT_UNITS_DESTROYED:
    case TEVENT_ALL_DESTROYED:
    case TEVENT_LOW_POWER:
      return NEED_HOUSE

    case TEVENT_NUNITS_DESTROYED:
    case TEVENT_NBUILDINGS_DESTROYED:
    case TEVENT_CREDITS:
    case TEVENT_TIME:
    case TEVENT_GLOBAL_SET:
    case TEVENT_GLOBAL_CLEAR:
      return NEED_NUMBER

    case TEVENT_BUILDING_EXISTS:
    case TEVENT_BUILD:
      return NEED_STRUCTURE

    case TEVENT_BUILD_UNIT:
      return NEED_UNIT

    case TEVENT_BUILD_INFANTRY:
      return NEED_INFANTRY

    case TEVENT_BUILD_AIRCRAFT:
      return NEED_AIRCRAFT

    case TEVENT_LEAVES_MAP:
      return NEED_TEAM

    default:
      break
  }
  return NEED_NONE
}

export function Event_From_Name(name: string | null): number {
  if (name !== null) {
    for (let i = TEVENT_NONE; i < EventText.length; i++) {
      if (name.toLowerCase() === EventText[i]!.toLowerCase()) {
        return i
      }
    }
  }

  return TEVENT_NONE
}

export function Name_From_Event(event: number): string {
  return EventText[event]!
}

/** What an event can be attached to: ATTACH_ bits. */
export function Attaches_To(event: number): number {
  let attach = ATTACH_NONE

  switch (event) {
    case TEVENT_CROSS_HORIZONTAL:
    case TEVENT_CROSS_VERTICAL:
    case TEVENT_ENTERS_ZONE:
    case TEVENT_PLAYER_ENTERED:
    case TEVENT_ANY:
    case TEVENT_DISCOVERED:
    case TEVENT_NONE:
      attach = attach | ATTACH_CELL
      break

    default:
      break
  }

  switch (event) {
    case TEVENT_SPIED:
    case TEVENT_PLAYER_ENTERED:
    case TEVENT_DISCOVERED:
    case TEVENT_DESTROYED:
    case TEVENT_ATTACKED:
    case TEVENT_ANY:
    case TEVENT_NONE:
      attach = attach | ATTACH_OBJECT
      break

    default:
      break
  }

  switch (event) {
    case TEVENT_ENTERS_ZONE:
    case TEVENT_ANY:
      attach = attach | ATTACH_MAP
      break

    default:
      break
  }

  switch (event) {
    case TEVENT_LOW_POWER:
    case TEVENT_EVAC_CIVILIAN:
    case TEVENT_BUILDING_EXISTS:
    case TEVENT_BUILD:
    case TEVENT_BUILD_UNIT:
    case TEVENT_BUILD_INFANTRY:
    case TEVENT_BUILD_AIRCRAFT:
    case TEVENT_NOFACTORIES:
    case TEVENT_BUILDINGS_DESTROYED:
    case TEVENT_NBUILDINGS_DESTROYED:
    case TEVENT_UNITS_DESTROYED:
    case TEVENT_NUNITS_DESTROYED:
    case TEVENT_ALL_DESTROYED:
    case TEVENT_HOUSE_DISCOVERED:
    case TEVENT_CREDITS:
    case TEVENT_THIEVED:
    case TEVENT_ANY:
    case TEVENT_FAKES_DESTROYED:
      attach = attach | ATTACH_HOUSE
      break

    default:
      break
  }

  switch (event) {
    case TEVENT_TIME:
    case TEVENT_GLOBAL_SET:
    case TEVENT_GLOBAL_CLEAR:
    case TEVENT_MISSION_TIMER_EXPIRED:
    case TEVENT_ANY:
    case TEVENT_ALL_BRIDGES_DESTROYED:
    case TEVENT_LEAVES_MAP:
      attach = attach | ATTACH_GENERAL
      break

    default:
      break
  }

  return attach
}
