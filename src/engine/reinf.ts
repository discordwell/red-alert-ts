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
  AIRCRAFT_MIG, AIRCRAFT_TRANSPORT, AIRCRAFT_YAK, DIR_MAX, DIR_N, FACING_COUNT, FACING_N, INFANTRY_NONE, INFANTRY_TANYA, MISSION_GUARD, MISSION_UNLOAD, MOVE_OK, RTTI_AIRCRAFT, RTTI_BUILDING, RTTI_INFANTRY, RTTI_UNIT, RTTI_VESSEL, SOURCE_EAST, SOURCE_NONE, SOURCE_NORTH, SOURCE_SOUTH, SOURCE_WEST, SPEED_WINGED, STRUCT_AIRSTRIP, TARGET_NONE, TEMPLATE_HILL01, TMISSION_ATT_WAYPT, TMISSION_MOVECELL, TMISSION_NONE, TMISSION_UNLOAD, UNIT_ANT1, UNIT_ANT2, UNIT_ANT3, VOX_REINFORCEMENTS, WAYPT_REINF,
  Adjacent_Cell, Aircraft, AircraftClass, AircraftTypeClass, AircraftTypes, BuildingClass, Cell_Coord, Facing_Dir, FootClass, G, HouseClass, HouseTypes, Houses, Map, Random_Pick, Scen, Speak, TeamClass, TeamTypeClass, TechnoClass, TechnoTypeClass, UnitClass, UnitTypes,
  type AircraftType, type CELL, type InfantryType, type MissionType, type TeamMissionType,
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

    switch (object.What_Am_I()) {
      /*
      **	The infantry just walks out of a building.
      */
      case RTTI_BUILDING:
        if (object.Exit_Object(todo) !== 2) {
          todo.Delete()
        } else {
          ++quantity
        }
        break

      /*
      **	Infantry get attached to transport vehicles and then unload.
      */
      case RTTI_UNIT:
      case RTTI_VESSEL:
      case RTTI_AIRCRAFT:
        object.Cargo.Attach(todo)
        object.Assign_Mission(MISSION_UNLOAD)
        ++quantity
        break

      default:
        todo.Delete()
        break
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

  let newcell: CELL = cell

  let o = object.Next as FootClass | null
  object.Next = null
  let okvoice = false
  while (newcell > 0 && object !== null) {
    let desiredfacing = Facing_Dir(eface)
    if (object.What_Am_I() === RTTI_AIRCRAFT) {
      desiredfacing = Random_Pick(DIR_N, DIR_MAX)
    }

    G.ScenarioInit++
    if (object.Unlimbo(Cell_Coord(newcell), desiredfacing)) {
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
    } else {
      /*
      **	Could not unlimbo at location specified so find an adjacent location that it can
      **	be unlimboed at. If this fails, then abort the whole placement process.
      */
      let adj
      for (adj = FACING_N as number; adj < FACING_COUNT; adj++) {
        const trycell = Adjacent_Cell(newcell, adj)
        if (!Map.In_Radar(trycell) && object.Can_Enter_Cell(trycell, adj) === MOVE_OK) {
          newcell = trycell
          break
        }
      }
      // An error of the original: this leaves out ScenarioInit--, so ScenarioInit stays above zero from here on.
      if (adj < FACING_COUNT) continue
      newcell = -1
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
  **	(An error of the original: the one that found no place and the one after it are not deleted. They stay in limbo.)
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

/**
 * Brings on a reinforcement that no trigger of the mission has foreseen, such as another harvester. `another` is the transport if it
 * must be a certain one, and `argument` belongs to `mission`.
 */
export function Create_Special_Reinforcement(house: HouseClass | null, type: TechnoTypeClass | null, another: TechnoTypeClass | null, mission: TeamMissionType = TMISSION_NONE, argument = 0): boolean {
  if (house !== null && type !== null) {
    const team = TeamTypeClass.New()

    if (team !== null) {
      /*
      **	If there is no overridden mission assign to this special reinforcement, then
      **	we must assign something. If not, the reinforcement will just sit at the edge
      **	of the map.
      */
      if (another === null && mission === TMISSION_NONE) {
        mission = TMISSION_MOVECELL
        argument = Map.Calculated_Cell(house.Control.Edge)
      }

      /*
      **	Fill in the team characteristics.
      */
      team.IniName = 'TEMP'
      team.IsReinforcable = false
      team.IsTransient = true
      team.ClassCount = 1
      team.Members[0]!.Class = type
      team.Members[0]!.Quantity = 1
      team.MissionCount = 1
      if (mission === TMISSION_NONE) {
        team.MissionList[0]!.Mission = TMISSION_UNLOAD
        team.MissionList[0]!.Data = WAYPT_REINF
      } else {
        team.MissionList[0]!.Mission = mission
        team.MissionList[0]!.Data = argument
      }
      team.House = HouseTypes.Raw_Ptr(house.Class).House
      if (another !== null) {
        team.ClassCount++
        team.Members[1]!.Class = another
        team.Members[1]!.Quantity = 1
      }

      const ok = Do_Reinforcements(team)
      if (!ok) team.Delete()
      return ok
    }
  }
  return false
}

/** Creates the aircraft of an air strike, puts them at the edge of the map and gives them their orders. Returns how many there are. */
export function Create_Air_Reinforcement(house: HouseClass | null, air: AircraftType, number: number, mission: MissionType, tarcom: number, navcom: number, passenger: InfantryType = INFANTRY_NONE): number {
  /*
  ** Get a pointer to the class of the object that we are going to create.
  */
  const type: TechnoTypeClass = AircraftTypeClass.As_Reference(air)

  /*
  ** Abort the airstrike if Tanya is the passenger and she's dead.
  */
  if (passenger === INFANTRY_TANYA && G.IsTanyaDead) {
    number = 0
  }

  /*
  ** Loop through the number of objects we are supposed to create and
  ** 	create and place them on the map.
  */
  let sub
  for (sub = 0; sub < number; sub++) {
    /*
    ** Create one of the required objects.  If this fails we could have
    ** a real problem.
    */
    G.ScenarioInit++
    const obj = type.Create_One_Of(house) as TechnoClass | null
    G.ScenarioInit--
    if (obj === null) return sub

    /*
    ** Flying objects always have the IsALoaner bit set.
    */
    obj.IsALoaner = true

    /*
    ** Find a cell for the object to come in on.  This is stolen from the
    ** the code that handles a SOURCE_AIR in the normal logic.
    */
    let source = house!.Control.Edge
    switch (source) {
      case SOURCE_NORTH:
      case SOURCE_EAST:
      case SOURCE_SOUTH:
      case SOURCE_WEST:
        break

      default:
        source = SOURCE_NORTH
        break
    }
    const newcell = Map.Calculated_Cell(source, -1, -1, SPEED_WINGED)

    /*
    ** Try and place the object onto the map.
    */
    G.ScenarioInit++
    const placed = obj.Unlimbo(Cell_Coord(newcell), DIR_N)
    G.ScenarioInit--
    if (placed) {
      /*
      ** If we succeeded in placing the obj onto the map then
      ** now we need to give it a mission and destination.
      */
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
      **	Assign generic passenger value here. This value is used to determine
      **	if this aircraft should drop parachute reinforcements.
      */
      if (obj.What_Am_I() === RTTI_AIRCRAFT) {
        const aircraft = obj as AircraftClass
        if (passenger !== INFANTRY_NONE) {
          aircraft.Passenger = passenger !== 0 // A bool in the C++ too, so INFANTRY_E1 makes it false.
        }
      }

      /*
      ** Start the object into action.
      */
      obj.Commence()
    } else {
      obj.Delete()
      sub-- // An error of the original: one too few, and -1 if the first one found no place.
      return sub
    }
  }
  return sub
}
