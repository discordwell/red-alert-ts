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

// Translated to TypeScript and changed: REINF.CPP.

import {
  AIRCRAFT_MIG, AIRCRAFT_TRANSPORT, AIRCRAFT_YAK, DIR_MAX, DIR_N, MISSION_GUARD, MISSION_UNLOAD, RTTI_AIRCRAFT, RTTI_BUILDING, RTTI_INFANTRY, RTTI_UNIT, RTTI_VESSEL, SOURCE_NONE, SOURCE_NORTH, SOURCE_WEST, SPEED_WINGED, STRUCT_AIRSTRIP, TARGET_NONE, TEMPLATE_HILL01, TMISSION_ATT_WAYPT, TMISSION_UNLOAD, UNIT_ANT1, UNIT_ANT2, UNIT_ANT3, VOX_REINFORCEMENTS,
  Aircraft, AircraftClass, AircraftTypeClass, AircraftTypes, BuildingClass, Cell_Coord, Facing_Dir, FootClass, G, HouseClass, HouseTypes, Houses, Map, Random_Pick, Scen, Speak, TeamClass, TeamTypeClass, TechnoClass, UnitClass, UnitTypes,
  type AircraftType, type CELL, type MissionType,
} from './all.ts'

/** Lets the group that begins with `group` come out of a building or a transport. */
function _Pop_Group_Out_Of_Object(group: FootClass | null, object: TechnoClass): boolean {
  let quantity = 0

  /*
  **	Take every infantry member of this group and detach it from the group list
  **	and then make it pop out of the candidate source.
  */
  while (group !== null) {
    const todo: FootClass = group
    group = group.Next as FootClass | null
    todo.Next = null

    if (object.What_Am_I() === RTTI_BUILDING) {
      /*
      **	The infantry just walks out of a building.
      */
      if (object.Exit_Object(todo) !== 2) {
        todo.Delete()
      } else {
        ++quantity
      }
    } else {
      /*
      **	Infantry get attached to transport vehicles and then unload.
      */
      object.Cargo.Attach(todo)
      object.Assign_Mission(MISSION_UNLOAD)
      ++quantity
    }
  }

  return quantity !== 0
}

/** Whether the house has an airstrip to spare for this Yak or MiG, so that it keeps the aircraft instead of lending it. */
export function _Need_To_Take(air: AircraftClass): boolean {
  const type = AircraftTypes.Raw_Ptr(air.Class).Type
  if (type === AIRCRAFT_YAK || type === AIRCRAFT_MIG) {
    let deficit = Houses.Raw_Ptr(air.House).Get_Quantity_Structtype(STRUCT_AIRSTRIP)

    /*
    **	Loop through all aircraft and subtract all the ones that are NOT loaners.
    */
    for (let index = 0; index < Aircraft.Count(); index++) {
      const airptr = Aircraft.Ptr(index)
      const airtype = AircraftTypes.Raw_Ptr(airptr.Class).Type
      if ((airtype === AIRCRAFT_YAK || airtype === AIRCRAFT_MIG) && airptr.IsOwnedByPlayer && !airptr.IsALoaner && airptr !== air) {
        deficit -= 1
        if (deficit === 0) break
      }
    }

    if (deficit > 0) return true
  }
  return false
}

/** Creates all members of a team. Returns the first one, with the others behind it in `Next` or on board. */
function _Create_Group(teamtype: TeamTypeClass): FootClass | null {
  const team = TeamClass.New(teamtype)
  if (team !== null) {
    team.Force_Active()
  }

  let hasunload = false
  for (let tm = 0; tm < teamtype.MissionCount; tm++) {
    if (teamtype.MissionList[tm]!.Mission === TMISSION_UNLOAD) {
      hasunload = true
      break
    }
  }

  /*
  **	Now that the official source for the reinforcement has been determined, the
  **	objects themselves must be created.
  */
  let transport: FootClass | null = null
  let object: FootClass | null = null
  for (let index = 0; index < teamtype.ClassCount; index++) {
    const tclass = teamtype.Members[index]!.Class!

    for (let sub = 0; sub < teamtype.Members[index]!.Quantity; sub++) {
      G.ScenarioInit++
      const temp = tclass.Create_One_Of(HouseClass.As_Pointer(teamtype.House)) as FootClass | null
      G.ScenarioInit--

      if (temp !== null) {
        /*
        **	Add the member to the team.
        */
        if (team !== null) {
          G.ScenarioInit++
          team.Add(temp)
          G.ScenarioInit--
          temp.IsInitiated = true
        }

        if (temp.What_Am_I() === RTTI_AIRCRAFT && !_Need_To_Take(temp as AircraftClass)) {
          temp.IsALoaner = true
        }

        /*
        **	Build the list of transporters and passengers.
        */
        if (tclass.Max_Passengers() > 0) {
          /*
          **	Link to the list of transports.
          */
          temp.Next = transport
          transport = temp
        } else {
          /*
          **	Link to the list of normal objects.
          */
          temp.Next = object
          object = temp
        }
      }
    }
  }

  /*
  **	If the group consists of transports and normal objects, then assign the normal
  **	objects to be passengers on the transport.
  */
  if (transport !== null && object !== null) {
    transport.Cargo.Attach(object)

    /*
    **	HACK ALERT! If the this team has an unload mission, then flag the transport
    **	as a loaner so that it will exit from the map when the unload process is
    **	complete, but only if the transport is an aircraft type.
    */
    if (hasunload && (transport.What_Am_I() === RTTI_AIRCRAFT || transport.What_Am_I() === RTTI_VESSEL)) {
      transport.IsALoaner = true
    }
  }

  /*
  **	For JUST transport helicopters, consider the loaner a gift if there are
  **	no passengers.
  */
  if (transport !== null && object === null && transport.What_Am_I() === RTTI_AIRCRAFT && AircraftTypes.Raw_Ptr((transport as AircraftClass).Class).Type === AIRCRAFT_TRANSPORT) {
    transport.IsALoaner = false
  }

  if (transport === null && object === null) {
    if (team !== null) team.Delete()
    return null
  }

  /*
  **	If this group consists only of non-transport object, then just return with a pointer
  **	to the first member of the group.
  */
  if (transport === null) {
    return object
  }

  return transport
}

function _Consists_Only_Of_Infantry(first: FootClass | null): boolean {
  while (first !== null) {
    if (first.What_Am_I() !== RTTI_INFANTRY) {
      return false
    }
    first = first.Next as FootClass | null
  }
  return true
}

/** The first transport vehicle in the cell or beside it, else the last building there. */
function _Who_Can_Pop_Out_Of(origin: CELL): TechnoClass | null {
  const cellptr = Map.Array[origin]!
  let candidate: TechnoClass | null = null

  for (let f = -1; f < 8; f++) {
    let ptr = cellptr
    if (f !== -1) {
      ptr = ptr.Adjacent_Cell(f)
    }

    const building: BuildingClass | null = ptr.Cell_Building()
    if (building !== null && building.Strength > 0) {
      candidate = building
    }

    const unit: UnitClass | null = ptr.Cell_Unit()
    if (unit !== null && unit.Strength !== 0 && UnitTypes.Raw_Ptr(unit.Class).Max_Passengers() > 0) {
      return unit
    }
  }
  return candidate
}

/** Creates a team and brings it onto the map. Returns whether it could be created. */
export function Do_Reinforcements(teamtype: TeamTypeClass | null): boolean {
  /*
  **	perform some preliminary checks for validity.
  */
  if (teamtype === null || teamtype.ClassCount === 0) return false

  /*
  **	HACK ALERT!
  **	Give this team an attack waypoint mission that will attack the waypoint location of this
  **	team if there are no team missions previously assigned.
  */
  if (teamtype.MissionCount === 0) {
    teamtype.MissionCount = 1
    teamtype.MissionList[0]!.Mission = TMISSION_ATT_WAYPT
    teamtype.MissionList[0]!.Data = teamtype.Origin
  }

  let object = _Create_Group(teamtype)

  /*
  **	Bail on this reinforcement if no reinforcements could be created.
  **	This is probably because the object maximum was reached.
  */
  if (object === null) {
    return false
  }

  /*
  **	Special case code to handle infantry types that run from a building. This presumes
  **	that infantry are never a transport (which is safe to do).
  */
  if (teamtype.Origin !== -1 && _Consists_Only_Of_Infantry(object)) {
    /*
    **	Search for an object that these infantry can pop out of.
    */
    const candidate = _Who_Can_Pop_Out_Of(Scen.Waypoint[teamtype.Origin]!)

    if (candidate !== null) {
      return _Pop_Group_Out_Of_Object(object, candidate)
    }
  }

  /*
  **	The reinforcements must be delivered the old fashioned way -- by moving onto the
  **	map using their own power. First order of business is to determine where they
  **	should arrive from.
  */
  let source = HouseClass.As_Pointer(teamtype.House)!.Control.Edge
  if (source === SOURCE_NONE) {
    source = SOURCE_NORTH
  }

  /*
  **	Pick the location where the reinforcements appear and then place
  **	them there.
  */
  const eface = source << 1 // Facing to enter map.

  let cell = Map.Calculated_Cell(source, teamtype.Origin, -1, object.Techno_Type_Class()!.Speed)

  /*
  **	For the ants, they will pop out of the ant hill directly.
  */
  if (teamtype.Origin !== -1 && object.What_Am_I() === RTTI_UNIT) {
    const type = UnitTypes.Raw_Ptr((object as UnitClass).Class).Type
    if (type === UNIT_ANT1 || type === UNIT_ANT2 || type === UNIT_ANT3) {
      const newcell = Scen.Waypoint[teamtype.Origin]!
      if (newcell !== -1) {
        if (Map.Array[newcell]!.TType === TEMPLATE_HILL01) {
          cell = newcell
        }
      }
    }
  }

  let o = object.Next as FootClass | null
  object.Next = null
  let okvoice = false
  while (cell > 0 && object !== null) {
    let desiredfacing = Facing_Dir(eface)
    if (object.What_Am_I() === RTTI_AIRCRAFT) {
      desiredfacing = Random_Pick(DIR_N, DIR_MAX)
    }

    // With ScenarioInit everybody finds his place. (The C++ looks for another cell when somebody does not.)
    G.ScenarioInit++
    if (object.Unlimbo(Cell_Coord(cell), desiredfacing)) {
      okvoice = true

      /*
      **	If this object is part of a team, then the mission for this
      **	object will be guard. The team handler will assign the proper
      **	mission that it should follow.
      */
      if (object.What_Am_I() !== RTTI_AIRCRAFT) {
        object.Assign_Mission(MISSION_GUARD)
        object.Commence()
      }
    }
    G.ScenarioInit--

    object = o
    if (object !== null) {
      o = object.Next as FootClass | null
      object.Next = null
    }
  }

  /*
  **	If there are still objects that could not be placed, then delete them.
  */
  while (o !== null) {
    const old: FootClass = o
    o = o.Next as FootClass | null
    old.Next = null

    old.Delete()
  }

  /*
  **	Announce when the reinforcements have arrived.
  */
  if (okvoice && teamtype.House === HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House) {
    Speak(VOX_REINFORCEMENTS)
  }

  return true
}

/** Creates the aircraft of an air strike, puts them at the edge of the map and gives them their orders. (The C++ can also take passengers along. Nobody asks for that.) */
export function Create_Air_Reinforcement(house: HouseClass, air: AircraftType, number: number, mission: MissionType, tarcom: number, navcom: number): void {
  /*
  ** Loop through the number of objects we are supposed to create and
  ** 	create and place them on the map.
  */
  for (let sub = 0; sub < number; sub++) {
    /*
    ** Create one of the required objects.  If this fails we could have
    ** a real problem.
    */
    G.ScenarioInit++
    const obj = AircraftTypeClass.As_Reference(air).Create_One_Of(house) as AircraftClass | null
    G.ScenarioInit--
    if (obj === null) return

    /*
    ** Flying objects always have the IsALoaner bit set.
    */
    obj.IsALoaner = true

    /*
    ** Find a cell for the object to come in on.
    */
    const edge = house.Control.Edge
    const source = edge >= SOURCE_NORTH && edge <= SOURCE_WEST ? edge : SOURCE_NORTH
    const newcell = Map.Calculated_Cell(source, -1, -1, SPEED_WINGED)

    G.ScenarioInit++
    obj.Unlimbo(Cell_Coord(newcell), DIR_N)
    G.ScenarioInit--

    obj.Assign_Mission(mission)

    /*
    ** If a navcom was specified then set it.
    */
    if (navcom !== TARGET_NONE) {
      obj.Assign_Destination(navcom)
    }

    /*
    ** If a tarcom was specified then set it.
    */
    if (tarcom !== TARGET_NONE) {
      obj.Assign_Target(tarcom)
    }

    /*
    ** Start the object into action.
    */
    obj.Commence()
  }
}
