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

// Translated to TypeScript and changed: TEAM.CPP and its header.

import {
  DO_GESTURE1, DO_GESTURE2, FORMATION_LINE_EW, FORMATION_LINE_NS, FORMATION_LOOSE, FORMATION_NONE, FORMATION_TIGHT, FORMATION_WEDGE_E,
  FORMATION_WEDGE_N, FORMATION_WEDGE_S, FORMATION_WEDGE_W, GAME_NORMAL, INFANTRY_SPY, MARK_CHANGE, MISSION_ATTACK, MISSION_CAPTURE,
  MISSION_ENTER, MISSION_GUARD, MISSION_GUARD_AREA, MISSION_MOVE, MISSION_NONE, MISSION_RETREAT, MISSION_UNLOAD, MOVE_OK, MPH_LIGHT_SPEED,
  MPH_SLOW_ISH, QUARRY_ANYTHING, QUARRY_BUILDINGS, QUARRY_DEFENSE, QUARRY_FACTORIES, QUARRY_FAKES, QUARRY_HARVESTERS, QUARRY_INFANTRY,
  QUARRY_POWER, QUARRY_THREAT, QUARRY_VEHICLES, RADIO_OVER_OUT, RESULT_NONE, RTTI_AIRCRAFT, RTTI_AIRCRAFTTYPE, RTTI_INFANTRY, RTTI_INFANTRYTYPE,
  RTTI_TEAM, RTTI_UNIT, RTTI_UNITTYPE, RTTI_VESSEL, RTTI_VESSELTYPE, SPEED_FOOT, SPEED_WHEEL, STRUCT_REPAIR, TARGET_NONE, TEMPLATE_BRIDGE1,
  TEMPLATE_BRIDGE1H, TEMPLATE_BRIDGE2, TEMPLATE_BRIDGE2H, TEMPLATE_BRIDGE_1A, TEMPLATE_BRIDGE_1B, TEMPLATE_BRIDGE_2A, TEMPLATE_BRIDGE_2B,
  TEMPLATE_BRIDGE_3A, TEMPLATE_BRIDGE_3B, TEVENT_LEAVES_MAP, THREAT_BASE_DEFENSE, THREAT_BUILDINGS, THREAT_FACTORIES, THREAT_FAKES,
  THREAT_INFANTRY, THREAT_NORMAL, THREAT_POWER, THREAT_RANGE, THREAT_TIBERIUM, THREAT_VEHICLES, TICKS_PER_MINUTE, TMISSION_ATTACK,
  TMISSION_ATTACKTARCOM, TMISSION_ATT_WAYPT, TMISSION_DEPLOY, TMISSION_DO, TMISSION_FORMATION, TMISSION_GUARD, TMISSION_HOUND_DOG,
  TMISSION_INVULNERABLE, TMISSION_LOAD, TMISSION_LOOP, TMISSION_MOVE, TMISSION_MOVECELL, TMISSION_NONE, TMISSION_PATROL, TMISSION_SET_GLOBAL,
  TMISSION_SPY, TMISSION_UNLOAD, UNIT_CHRONOTANK, UNIT_MAD, UNIT_MCV, UNIT_MINELAYER, VESSEL_TRANSPORT, VOC_CHRONOTANK1, WAYPT_COUNT,
  AbstractClass, Aircraft, AircraftTypes, As_Cell, As_Coord, As_Target_Cell, As_Target_Coordinate, As_Techno, BuildingTypes, Buildings,
  CDTimerClass, CELL_LEPTON_W, Cell_Coord, Coord_Cell, Coord_X, Coord_Y, Distance, DriveClass, Frame, G, HouseClass, HouseTypes, Houses,
  Infantry, InfantryTypes, Int_Times_Fixed, Is_Target_Cell, Is_Target_Object, LogicTriggers, Map, MissionClass, Percent_Chance, Rule, Scen,
  Session, Sound_Effect_Coordinate, Target_Legal, TeamSpeed, TeamTypes, Teams, TriggerClass, TriggerTypes, Triggers, UnitTypes, Units,
  VesselTypes, Vessels, XY_Coord,
  type AircraftClass, type CCPtr, type FootClass, type InfantryClass, type Ref, type TeamTypeClass, type TechnoClass, type TechnoTypeClass,
  type UnitClass, type VesselClass,
} from './all.ts'

/**
 * C++ `Class->MissionList[index].Mission`, where the index may lie outside the list. It is -1 before the first mission and after a jump back to
 * it, and 20 behind the last of a full list. The C++ then reads what lies beside the list: the field Number in front of it, ClassCount behind it.
 * Further on are pointers, which are no mission.
 */
function Mission_At(teamtype: TeamTypeClass, index: number): number {
  if (index === -1) return teamtype.Number
  if (index === teamtype.MissionList.length) return teamtype.ClassCount
  return teamtype.MissionList[index]?.Mission ?? TMISSION_NONE
}

/** C++ `object->What_Am_I() == RTTI_UNIT && *(UnitClass *)object == type`. */
function Is_Unit_Of_Type(object: FootClass, type: number): boolean {
  return object.What_Am_I() === RTTI_UNIT && UnitTypes.Raw_Ptr((object as UnitClass).Class).Type === type
}

/**
 * What the C++ overwrites with `TeamMaxSpeed[index] = value` when the index lies behind its ten places: TeamSpeed with its ten, then FormMove,
 * FormSpeed, FormMaxSpeed and a buffer for pictures. The arrays here have more places than that, so the effect is written out.
 */
function Write_Behind_TeamMaxSpeed(index: number, value: number): void {
  if (index < 20) TeamSpeed[index - 10] = value
  else if (index === 20) G.FormMove = (value & 0xFF) !== 0
  else if (index === 21) G.FormSpeed = value
  else if (index === 22) G.FormMaxSpeed = value
}

/**
 * Whether the unit can be given orders by its team: it is alive and on the map. While a mission is set up, it may also be in limbo,
 * since reinforcements get their orders there.
 */
function _Is_It_Breathing(object: FootClass | null): object is FootClass {
  /*
  **	If the object is not present or appears to be dead, then it
  **	certainly isn't an active member of the team.
  */
  if (object === null || !object.IsActive || object.Strength === 0) return false

  /*
  **	If the object is in limbo, then it isn't an active team member either. However, if the
  **	scenario init flag is on, then it is probably a reinforcement issue or scenario
  **	creation situation.
  */
  if (!G.ScenarioInit && object.IsInLimbo) return false

  return true
}

/** Whether the unit takes part in what the team does: it is alive, and has reached the team since it was recruited. */
function _Is_It_Playing(object: FootClass | null): object is FootClass {
  if (!_Is_It_Breathing(object)) return false

  /*
  **	Only members that have been "Initiated" are considered "playing" participants of the
  **	team. This results in the team members that are racing to regroup with the team (i.e.,
  **	not initiated), will continue to catch up to the team even while the initiated team members
  **	carry out their team specific orders.
  */
  if (!object.IsInitiated && object.What_Am_I() !== RTTI_AIRCRAFT) return false

  return true
}

export class TeamClass extends AbstractClass {
  Class: CCPtr = -1
  House: CCPtr = -1
  IsForcedActive: boolean = false
  IsHasBeen: boolean = false
  IsFullStrength: boolean = false
  IsUnderStrength: boolean = false
  IsReforming: boolean = false
  IsLagging: boolean = false
  IsAltered: boolean = false
  JustAltered: boolean = false
  IsMoving: boolean = false
  IsNextMission: boolean = false
  IsLeaveMap: boolean = false
  Suspended: boolean = false
  Zone: number = 0
  ClosestMember: number = 0
  MissionTarget: number = 0
  Target: number = 0
  Total: number = 0
  Risk: number = 0
  Formation: number = 0
  SuspendTimer: CDTimerClass = new CDTimerClass()
  Trigger: CCPtr = -1
  CurrentMission: number = 0
  TimeOut: CDTimerClass = new CDTimerClass()
  Member: FootClass | null = null
  Quantity: Uint8Array = new Uint8Array(5)

  static Init(): void {
    Teams.Free_All()
  }

  /** C++ new: null when the heap is full. */
  static New(team: TeamTypeClass | null = null, owner: HouseClass | null = null): TeamClass | null {
    const object = Teams.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Team(team, owner)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Team()
    this.IsActive = false
    Teams.Free(this)
  }

  Destruct_Team(): void {
    if (G.GameActive && this.Class !== -1) {
      while (this.Member !== null) {
        this.Remove(this.Member)
      }
      TeamTypes.Raw_Ptr(this.Class).Number--

      /*
      **	When the team dies, any trigger associated with it, dies as well. This will only occur
      **	if there are no other objects linked to this trigger. Only player reinforcement
      **	members that broke off of the team earlier will have this occur.
      */
      if (this.Trigger !== -1) {
        if (Triggers.Raw_Ptr(this.Trigger).AttachCount === 0) {
          Triggers.Raw_Ptr(this.Trigger).Delete()
        }
        this.Trigger = -1
      }
    }
    this.Destruct_Abstract()
  }

  Construct_Team(type: TeamTypeClass | null = null, owner: HouseClass | null = null): void {
    this.Construct_Abstract(RTTI_TEAM, Teams.ID(this))
    this.Class = type === null ? -1 : type.ID
    this.House = owner === null ? -1 : owner.ID
    this.IsForcedActive = false
    this.IsHasBeen = false
    this.IsFullStrength = false
    this.IsUnderStrength = true
    this.IsReforming = false
    this.IsLagging = false
    this.IsAltered = true
    this.JustAltered = false
    this.IsMoving = false
    this.IsNextMission = true
    this.IsLeaveMap = false
    this.Suspended = false
    this.Zone = TARGET_NONE
    this.ClosestMember = TARGET_NONE
    this.MissionTarget = TARGET_NONE
    this.Target = TARGET_NONE
    this.Total = 0
    this.Risk = 0
    this.Formation = FORMATION_NONE
    this.SuspendTimer.Set(0)
    this.Trigger = -1
    this.CurrentMission = -1
    this.TimeOut.Set(0)
    this.Member = null

    const teamtype = TeamTypes.Raw_Ptr(this.Class)
    if (owner === null) {
      this.House = HouseClass.As_Pointer(teamtype.House)?.ID ?? -1
    }

    this.Quantity.fill(0)
    if (teamtype.Origin !== -1) {
      this.Zone = As_Target_Cell(Scen.Waypoint[teamtype.Origin]!)
    }
    teamtype.Number++

    /*
    **	If there is a trigger tightly associated with this team, then
    **	create an instance of that trigger and attach it to the team.
    */
    if (teamtype.Trigger !== -1) {
      this.Trigger = TriggerClass.New(TriggerTypes.Raw_Ptr(teamtype.Trigger))?.ID ?? -1
    }
  }

  Is_Empty(): boolean {
    return this.Member === null
  }

  Force_Active(): void {
    this.IsForcedActive = true
    this.IsUnderStrength = false
  }

  /** Gives the team another target, and stops the members that are after the old one. */
  Assign_Mission_Target(new_target: number): void {
    /*
    ** First go through and find anyone who is currently targeting
    ** the old mission target and clear their Tarcom.
    */
    let unit = this.Member
    if (this.MissionTarget !== TARGET_NONE) {
      while (unit !== null) {
        const tar = unit.TarCom === this.MissionTarget
        const nav = unit.NavCom === this.MissionTarget
        if (tar || nav) {
          /*
          ** If the unit was doing something related to the team mission
          ** then we kick him into guard mode so that he is easy to change
          ** missions for.
          */
          unit.Assign_Mission(MISSION_GUARD)
          if (nav) {
            unit.Assign_Destination(TARGET_NONE)
          }
          if (tar) {
            unit.Assign_Target(TARGET_NONE)
          }
        }
        unit = unit.Member
      }
    }

    /*
    **	If there is not currently an override on the current mission target
    ** then assign both MissionTarget and Target to the new target.  If
    ** there is an override, allow the team to keep fighting the override but
    ** make sure they pick up on the new mission when they are ready.
    */
    if (this.Target === this.MissionTarget || !Target_Legal(this.Target)) {
      this.MissionTarget = this.Target = new_target
    } else {
      this.MissionTarget = new_target
    }
  }

  /** The team's turn in each tick: it recruits, gathers, and carries out its list of missions. */
  override AI(): void {
    const teamtype = TeamTypes.Raw_Ptr(this.Class)
    let desired = 0
    const old_under = this.IsUnderStrength

    /*
    ** If the team has been suspended then we need to check if it's time for
    ** us to reactivate the team.  If not, no team logic will be processed
    ** for this team.
    */
    if (this.Suspended) {
      if (this.SuspendTimer.Value() !== 0) {
        return
      }
      this.Suspended = false
    }

    /*
    **	If this team senses that its composition has been altered, then it should
    **	recalculate the under strength and full strength flags.
    */
    if (this.IsAltered) {
      /*
      **	Figure out the total number of objects that this team type requires.
      */
      for (let index = 0; index < teamtype.ClassCount; index++) {
        desired += teamtype.Members[index]!.Quantity
      }

      if (this.Total) {
        this.IsFullStrength = this.Total === desired
        if (this.IsFullStrength) {
          this.IsHasBeen = true
        }

        /*
        **	Reinforceable teams will revert (or snap out of) the under strength
        **	mode when the members transition the magic 1/3 strength threshold.
        */
        if (teamtype.IsReinforcable) {
          if (desired > 2) {
            this.IsUnderStrength = this.Total <= Math.trunc(desired / 3)
          } else {
            this.IsUnderStrength = this.Total < desired
          }
        } else {
          /*
          **	Teams that are not flagged as reinforceable are never considered under
          **	strength if the team has already started its main mission. This
          **	ensures that once the team has started, it won't dally to pick up
          **	new members.
          */
          this.IsUnderStrength = !this.IsHasBeen
        }

        this.IsAltered = this.JustAltered = false
      } else {
        this.IsUnderStrength = true
        this.IsFullStrength = false
        this.Zone = TARGET_NONE

        /*
        **	A team that exists on the player's side is automatically destroyed
        **	when there are no team members left. This team was created as a
        **	result of reinforcement logic and no longer needs to exist when there
        **	are no more team members.
        */
        if (this.IsHasBeen || Session.Type !== GAME_NORMAL) {
          this.Spring_Leaves_Map()
          this.Delete()
          return
        }
      }

      /*
      ** If the team has gone from under strength to no longer under
      ** strength than the team needs to reform.
      */
      if (old_under !== this.IsUnderStrength) {
        this.IsReforming = true
      }
    }

    /*
    **	If the team is under strength, then flag it to regroup.
    */
    if (this.IsMoving && this.IsUnderStrength) {
      this.IsMoving = false
      this.CurrentMission = -1
      if (this.Total) {
        this.Calc_Center()

        /*
        ** When a team is badly damaged and needs to regroup it should
        ** pick a friendly building to go and regroup at.  Its first preference
        ** should be somewhere near repair factory.  If it cannot find a repair
        ** factory then it should pick another structure that is friendly to
        ** its side.
        */
        let dest = As_Cell(this.Zone)
        let max = 0x7FFFFFFF

        for (let index = 0; index < Buildings.Count(); index++) {
          const b = Buildings.Ptr(index)

          if (b !== null && !b.IsInLimbo && b.House === this.House && BuildingTypes.Raw_Ptr(b.Class).PrimaryWeapon === null) {
            let cell = Coord_Cell(b.Center_Coord())
            const house = HouseTypes.Raw_Ptr(Houses.Raw_Ptr(this.House).Class).House
            let dist = Math.imul(Distance(b.Center_Coord(), As_Coord(this.Zone)), Map.Cell_Threat(cell, house) + 1)

            if (BuildingTypes.Raw_Ptr(b.Class).Type === STRUCT_REPAIR) {
              dist = Math.trunc(dist / 2)
            }
            if (dist < max) {
              cell = this.Fetch_A_Leader()!.Safety_Point(As_Cell(this.Zone), cell, 2, 4)
              if (cell !== -1) {
                max = dist
                dest = cell
              }
            }
          }
        }

        // Should calculate a regroup location.
        this.Target = As_Target_Cell(dest)
        this.Coordinate_Move()
        return
      } else {
        this.Zone = TARGET_NONE
      }
    }

    /*
    **	Flag this team into action when it gets to full strength. Human owned teams are only
    **	used for reinforcement purposes -- always consider them at full strength.
    */
    if (!this.IsMoving && (this.IsFullStrength || this.IsForcedActive)) {
      this.IsMoving = true
      this.IsHasBeen = true
      this.IsUnderStrength = false

      /*
      **	Infantry can do a gesture when they start their mission. Pick
      **	a gesture at random.
      */
      let techno = this.Member
      const doaction = Percent_Chance(50) ? DO_GESTURE1 : DO_GESTURE2
      while (techno !== null) {
        if (_Is_It_Breathing(techno) && techno.What_Am_I() === RTTI_INFANTRY) {
          (techno as InfantryClass).Do_Action(doaction)
        }

        if (this.IsReforming || this.IsForcedActive) {
          techno.IsInitiated = true
        }

        techno = techno.Member
      }
      this.CurrentMission = -1
      this.IsNextMission = true
    }

    /*
    **	If the team is moving or if there is no center position for
    **	the team, then the center position must be recalculated.
    */
    if (this.IsReforming || this.IsMoving || this.Zone === TARGET_NONE || this.ClosestMember === TARGET_NONE) {
      this.Calc_Center()
    }

    /*
    **	Try to recruit members if there is room to do so for this team.
    **	Only try to recruit members for a non player controlled team.
    */
    if (
      (!this.IsMoving || (!this.IsFullStrength && teamtype.IsReinforcable)) &&
      (!Houses.Raw_Ptr(this.House).IsHuman || !this.IsHasBeen) &&
      Session.Type === GAME_NORMAL
    ) {
      for (let index = 0; index < teamtype.ClassCount; index++) {
        if (this.Quantity[index]! < teamtype.Members[index]!.Quantity) {
          this.Recruit(index)
        }
      }
    }

    /*
    **	If there are no members of the team and the team has reached
    **	full strength at one time, then delete the team.
    */
    if (this.Member === null && this.IsHasBeen) {
      this.Spring_Leaves_Map()
      this.Delete()
      return
    }

    /*
    **	If the mission should be advanced to the next entry, then do so at
    **	this time. Various events may cause the mission to advance, but it
    **	all boils down to the following change-mission code.
    */
    if (this.IsMoving && !this.IsReforming && this.IsNextMission) {
      this.IsNextMission = false
      this.CurrentMission++
      if (this.CurrentMission < teamtype.MissionCount) {
        const mission = teamtype.MissionList[this.CurrentMission]!

        this.TimeOut.Set(Math.imul(mission.Data, TICKS_PER_MINUTE / 10))
        this.Target = TARGET_NONE
        switch (mission.Mission) {
          case TMISSION_MOVECELL:
            this.Assign_Mission_Target(As_Target_Cell((mission.Data << 16) >> 16))
            break

          case TMISSION_MOVE:
            if (mission.Data >>> 0 < WAYPT_COUNT && this.Member !== null) {
              const leader = this.Fetch_A_Leader()!
              let movecell = Scen.Waypoint[mission.Data]!
              if (!this.Is_Leaving_Map()) {
                if (leader.Can_Enter_Cell(movecell) !== MOVE_OK) {
                  movecell = Map.Nearby_Location(movecell, leader.Techno_Type_Class()!.Speed)
                }
              }
              this.Assign_Mission_Target(As_Target_Cell(movecell))
              this.Target = As_Target_Cell(movecell)
            }
            break

          case TMISSION_ATT_WAYPT:
          case TMISSION_PATROL:
          case TMISSION_SPY:
            if (mission.Data >>> 0 < WAYPT_COUNT) {
              this.Assign_Mission_Target(As_Target_Cell(Scen.Waypoint[mission.Data]!))
            }
            break

          case TMISSION_ATTACKTARCOM:
            this.Assign_Mission_Target(mission.Data)
            break

          case TMISSION_UNLOAD:
          default:
            this.Assign_Mission_Target(TARGET_NONE)
            break
        }
      } else {
        this.Delete()
        return
      }
    }

    /*
    **	Perform mission of the team. This depends on the mission list.
    */
    if (this.Member !== null && this.IsMoving && !this.IsReforming && !this.IsUnderStrength) {
      /*
      ** If the current Target has been dealt with but the mission target
      ** has not, then the current target needs to be reset to the mission
      ** target.
      */
      if (!Target_Legal(this.Target)) {
        this.Target = this.MissionTarget
      }

      /*
      **	If the current mission is one that times out, then check for
      **	this case. If it has timed out then advance to the next
      **	mission in the list or disband the team.
      */
      const mission = teamtype.MissionList[this.CurrentMission]!

      switch (mission.Mission) {
        case TMISSION_PATROL:
          this.TMission_Patrol()
          break

        case TMISSION_FORMATION:
          this.TMission_Formation()
          break

        case TMISSION_ATTACKTARCOM:
        case TMISSION_ATTACK:
          this.TMission_Attack()
          break

        case TMISSION_LOAD:
          this.TMission_Load()
          break

        case TMISSION_DEPLOY:
          this.TMission_Deploy()
          break

        case TMISSION_UNLOAD:
          this.TMission_Unload()
          break

        case TMISSION_MOVE:
        case TMISSION_MOVECELL:
          this.Coordinate_Move()
          break

        /*
        **	All members of this team become invulnerable as if by magic.
        */
        case TMISSION_INVULNERABLE:
          this.TMission_Invulnerable()
          break

        case TMISSION_GUARD:
          this.Coordinate_Regroup()
          break

        case TMISSION_DO:
          this.Coordinate_Do()
          break

        case TMISSION_SET_GLOBAL:
          this.TMission_Set_Global()
          break

        case TMISSION_ATT_WAYPT:
          if (!Target_Legal(this.MissionTarget)) {
            this.Assign_Mission_Target(TARGET_NONE)
            this.IsNextMission = true
          } else {
            this.Coordinate_Attack()
          }
          break

        case TMISSION_SPY:
          this.TMission_Spy()
          break

        case TMISSION_HOUND_DOG:
          this.TMission_Follow()
          break

        case TMISSION_LOOP:
          this.TMission_Loop()
          break
      }

      /*
      **	Check for mission time out condition. If the mission does in fact time out, then
      **	flag it so that the team mission list will advance.
      */
      switch (mission.Mission) {
        case TMISSION_GUARD:
          if (this.TimeOut.Value() === 0) {
            this.IsNextMission = true
          }
          break
      }
    } else {
      if (this.IsMoving) {
        this.IsReforming = !this.Coordinate_Regroup()
      } else {
        this.Coordinate_Move()
      }
    }
  }

  /**
   * Written out twice in the C++ `AI`: before a team ends because it has no members, the triggers that wait for it to leave the map
   * are sprung.
   */
  private Spring_Leaves_Map(): void {
    if (this.IsLeaveMap) {
      for (let index = 0; index < LogicTriggers.length; index++) {
        const trig = LogicTriggers[index]!
        if (trig.Spring(TEVENT_LEAVES_MAP)) {
          index--
          if (LogicTriggers.length === 0) break
        }
      }
    }
  }

  /** Returns whether the object was added. */
  Add(obj: FootClass | null): boolean {
    if (obj === null) return false

    const typeindex = { Value: 0 }
    if (!this.Can_Add(obj, typeindex)) return false

    /*
    **	All is ok to add the object to the team, but if the object is already part of
    **	another team, then it must be removed from that team first.
    */
    if (obj.Team !== -1) {
      Teams.Raw_Ptr(obj.Team).Remove(obj)
    }

    /*
    **	Actually add the object to the team.
    */
    this.Quantity[typeindex.Value]!++
    obj.IsInitiated = this.Member === null
    obj.Member = this.Member
    this.Member = obj
    obj.Team = this.ID

    /*
    **	If a common trigger is designated for this team type, then attach the
    **	trigger to this team member.
    */
    if (this.Trigger !== -1) {
      obj.Attach_Trigger(Triggers.Raw_Ptr(this.Trigger))
    }

    this.Total++
    this.Risk = (this.Risk + obj.Risk()) | 0
    if (this.Zone === TARGET_NONE) {
      this.Calc_Center()
    }

    /*
    **	Return with success, since the object was added to the team.
    */
    this.IsAltered = this.JustAltered = true
    return true
  }

  /** Returns whether the object may join, and in `typeindex` which of the team's member types it is. */
  Can_Add(obj: FootClass, typeindex: Ref<number>): boolean {
    const teamtype = TeamTypes.Raw_Ptr(this.Class)

    /*
    **	Trying to add the team member to itself is an error condition.
    */
    if (Teams.Deref(obj.Team) === this) {
      return false
    }

    /*
    **	The object must be active, a member of this house. A special dispensation is given to
    **	units that are in radio contact. It is presumed that they are very busy and should
    **	not be disturbed.
    */
    if (!_Is_It_Breathing(obj) || obj.In_Radio_Contact() || obj.House !== this.House) {
      return false
    }

    /*
    **	If the object is doing some mission that precludes it from joining
    **	a team then don't add it.
    */
    if (obj.Mission !== MISSION_NONE && !MissionClass.Is_Recruitable_Mission(obj.Mission)) {
      return false
    }

    /*
    **	If this object is part of another team, then check to make sure that it
    **	is permitted to leave the other team in order to join this one. If not,
    **	then no further processing is allowed -- bail.
    */
    if (obj.Team !== -1 && TeamTypes.Raw_Ptr(Teams.Raw_Ptr(obj.Team).Class).RecruitPriority >= teamtype.RecruitPriority) {
      return false
    }

    /*
    **	Aircraft that have no ammo for their weapons cannot be recruited into a team.
    */
    if (obj.What_Am_I() === RTTI_AIRCRAFT && obj.Techno_Type_Class()!.PrimaryWeapon !== null && !obj.Ammo) {
      return false
    }

    /*
    **	Search for the exact member index that the candidate object matches.
    **	If no match could be found, then adding the object to the team cannot
    **	occur.
    */
    for (typeindex.Value = 0; typeindex.Value < teamtype.ClassCount; typeindex.Value++) {
      if (teamtype.Members[typeindex.Value]!.Class === obj.Class_Of()) {
        break
      }
    }
    if (typeindex.Value === teamtype.ClassCount) {
      return false
    }

    /*
    **	If the team is already full of this type, then adding the object is not allowed.
    **	Return with a failure flag in this case.
    */
    if (this.Quantity[typeindex.Value]! >= teamtype.Members[typeindex.Value]!.Quantity) {
      return false
    }

    return true
  }

  Remove(obj: FootClass, typeindex = -1): boolean {
    const teamtype = TeamTypes.Raw_Ptr(this.Class)

    /*
    **	Make sure that the object is in fact a member of this team. If not, then it can't
    **	be removed. Return success because the end result is the same.
    */
    if (this !== Teams.Deref(obj.Team)) {
      return true
    }

    /*
    **	Detach the common trigger for this team type. Only current and active members of the
    **	team have that trigger attached. The exception is for player team members that
    **	get removed from a reinforcement team.
    */
    if (obj.Trigger === this.Trigger && !Houses.Raw_Ptr(obj.House).IsPlayerControl) {
      obj.Attach_Trigger(null)
    }

    /*
    **	If the proper team index was not provided, then find it in the type type class. The
    **	team type class will not be set if the appropriate type could not be found
    **	for this object. This indicates that the object was illegally added. Continue to
    **	process however, since removing this object from the team is a good idea.
    */
    if (typeindex === -1) {
      for (typeindex = 0; typeindex < teamtype.ClassCount; typeindex++) {
        if (teamtype.Members[typeindex]!.Class === obj.Class_Of()) {
          break
        }
      }
    }

    /*
    **	Decrement the counter for the team class. There is now one less of this object type.
    */
    if (typeindex >>> 0 < teamtype.ClassCount >>> 0) {
      this.Quantity[typeindex]!--
    }

    /*
    **	Actually remove the object from the team. Scan through the team members
    **	looking for the one that matches the one specified. If it is found, it
    **	is unlinked from the member chain. During this scan, a check is made to
    **	ensure that at least one remaining member is still initiated. If not, then
    **	a new team captain must be chosen.
    */
    let initiated = false
    let prev: FootClass | null = null
    let curr: FootClass | null = this.Member
    let found = false
    while (curr !== null && (!found || !initiated)) {
      if (curr === obj) {
        if (prev !== null) {
          prev.Member = curr.Member
        } else {
          this.Member = curr.Member
        }
        const temp: FootClass | null = curr.Member
        curr.Member = null
        curr.Team = -1
        curr.SuspendedMission = MISSION_NONE
        curr.SuspendedNavCom = TARGET_NONE
        curr.SuspendedTarCom = TARGET_NONE
        curr = temp
        this.Total--
        found = true
        this.Risk = (this.Risk - obj.Risk()) | 0
        continue
      }

      /*
      **	If this (remaining) member is initiated, then keep a record of this.
      */
      initiated ||= curr.IsInitiated

      prev = curr
      curr = curr.Member
    }

    /*
    **	A unit that breaks off of a team will enter idle mode.
    */
    obj.Enter_Idle_Mode()

    /*
    **	If, after removing the team member, there are no initiated members left
    **	in the team, then just make the first remaining member of the team the
    **	team captain. Mark the center location of the team as invalid so that
    **	it will be centered around the captain.
    */
    if (!initiated && this.Member !== null) {
      this.Member.IsInitiated = true
      this.Zone = TARGET_NONE
    }

    /*
    **	Must record that the team composition has changed. At the next opportunity,
    **	the team members will be counted and appropriate AI adjustments made.
    */
    this.IsAltered = this.JustAltered = true
    return true
  }

  /**
   * Looks for objects of the member type at `typeindex` to add. Returns how many were added, as the C++ counts them.
   */
  Recruit(typeindex: number): number {
    const teamtype = TeamTypes.Raw_Ptr(this.Class)
    let center = As_Coord(this.Zone)

    if (teamtype.Origin !== -1) {
      center = Cell_Coord(Scen.Waypoint[teamtype.Origin]!)
    }

    let added = 0 // Total number added to team.

    // Can_Add takes the parameter by reference, so each question to it may change the index for the next object.
    const type = { Value: typeindex }

    /*
    **	Quick check to see if recruiting is really allowed for this index or not.
    */
    if (teamtype.Members[typeindex]!.Quantity > this.Quantity[typeindex]!) {
      switch (teamtype.Members[typeindex]!.Class!.What_Am_I()) {
        /*
        **	For infantry objects, sweep through the infantry in the game looking for
        **	ones owned by the house that owns the team. When found, try to add.
        */
        case RTTI_INFANTRYTYPE:
        case RTTI_INFANTRY: {
          let best: InfantryClass | null = null
          let bestdist = -1

          for (let index = 0; index < Infantry.Count(); index++) {
            const infantry = Infantry.Ptr(index)
            const d = infantry.Distance_Coordinate(center)

            if ((d < bestdist || bestdist === -1) && this.Can_Add(infantry, type)) {
              best = infantry
              bestdist = d
            }
          }

          if (best !== null) {
            best.Assign_Target(TARGET_NONE)
            this.Add(best)
            added++
          }
          break
        }

        case RTTI_AIRCRAFTTYPE:
        case RTTI_AIRCRAFT: {
          let best: AircraftClass | null = null
          let bestdist = -1

          for (let index = 0; index < Aircraft.Count(); index++) {
            const aircraft = Aircraft.Ptr(index)
            const d = aircraft.Distance_Coordinate(center)

            if ((d < bestdist || bestdist === -1) && this.Can_Add(aircraft, type)) {
              best = aircraft
              bestdist = d
            }
          }

          if (best !== null) {
            best.Assign_Target(TARGET_NONE)
            this.Add(best)
            added++
          }
          break
        }

        // Vehicles and ships are added inside of the loop, unlike infantry and aircraft: the first that may join, then each nearer one while there
        // is room. For every other one behind it in the list the C++ takes the target of the last once more and offers its passengers again.
        case RTTI_UNITTYPE:
        case RTTI_UNIT: {
          let best: UnitClass | null = null
          let bestdist = -1

          for (let index = 0; index < Units.Count(); index++) {
            const unit = Units.Ptr(index)
            const d = unit.Distance_Coordinate(center)

            if (unit.House === this.House && UnitTypes.Raw_Ptr(unit.Class) === teamtype.Members[type.Value]!.Class) {
              if ((d < bestdist || bestdist === -1) && this.Can_Add(unit, type)) {
                best = unit
                bestdist = d
              }
            }

            if (best !== null) {
              best.Assign_Target(TARGET_NONE)
              this.Add(best)
              added++

              /*
              **	If a transport is added to the team, the occupants
              **	are added by default.
              */
              let f = best.Cargo.Attached_Object()
              while (f !== null) {
                this.Add(f)
                f = f.Next as FootClass | null
              }
            }
          }
          break
        }

        case RTTI_VESSELTYPE:
        case RTTI_VESSEL: {
          let best: VesselClass | null = null
          let bestdist = -1

          for (let index = 0; index < Vessels.Count(); index++) {
            const vessel = Vessels.Ptr(index)
            const d = vessel.Distance_Coordinate(center)

            if (vessel.House === this.House && VesselTypes.Raw_Ptr(vessel.Class) === teamtype.Members[type.Value]!.Class) {
              if ((d < bestdist || bestdist === -1) && this.Can_Add(vessel, type)) {
                best = vessel
                bestdist = d
              }
            }

            if (best !== null) {
              best.Assign_Target(TARGET_NONE)
              this.Add(best)
              added++

              /*
              **	If a transport is added to the team, the occupants
              **	are added by default.
              */
              let f = best.Cargo.Attached_Object()
              while (f !== null) {
                this.Add(f)
                f = f.Next as FootClass | null
              }
            }
          }
          break
        }
      }
    }
    return added
  }

  /** Forgets a target that is about to be removed from the game. */
  Detach_Target_Bool(target: number, _all: boolean): void {
    /*
    **	If the target to detach matches the target of this team, then remove
    **	the target from this team's Tar/Nav com and let the chips fall
    **	where they may.
    */
    if (this.Target === target) {
      this.Target = TARGET_NONE
    }
    if (this.MissionTarget === target) {
      this.MissionTarget = TARGET_NONE
    }
    if (this.Trigger !== -1 && Triggers.Raw_Ptr(this.Trigger).As_Target() === target) {
      this.Trigger = -1
    }
  }

  /**
   * Sets Zone to the middle of all members that take part, and ClosestMember to the one that is closest to the target. The C++ takes the two
   * by reference and is always called with these fields.
   */
  Calc_Center(): void {
    const teamtype = TeamTypes.Raw_Ptr(this.Class)

    /*
    **	Presume there is no center. This will be confirmed in the following scanning
    **	operation.
    */
    this.ClosestMember = TARGET_NONE
    this.Zone = TARGET_NONE

    let team_member = this.Member // Working team member pointer.

    /*
    **	If there are no members of the team, then there can be no center point of the team.
    */
    if (team_member === null) return

    /*
    **	If the team is supposed to follow a nearby friendly unit, then the
    **	team's "center" will actually be that unit. Otherwise, calculated the
    **	average center location for the team.
    */
    if (Mission_At(teamtype, this.CurrentMission) === TMISSION_HOUND_DOG) {
      /*
      **	First pick a member of the team. The closest friendly object to that member
      **	will be picked.
      */
      let closest: FootClass | null = null // Current closest friendly object.
      let distance = -1 // Record of last closest distance calc.
      const house = Houses.Raw_Ptr(this.House)

      /*
      **	Scan through all vehicles.
      */
      for (let unit_index = 0; unit_index < Units.Count(); unit_index++) {
        const trial_unit = Units.Ptr(unit_index)

        if (
          _Is_It_Breathing(trial_unit) && Houses.Raw_Ptr(trial_unit.House).Is_Ally_House(house) &&
          Teams.Deref(trial_unit.Team) !== this
        ) {
          const trial_distance = team_member.Distance_Abstract(trial_unit)

          if (distance === -1 || trial_distance < distance) {
            distance = trial_distance
            closest = trial_unit
          }
        }
      }

      /*
      **	Scan through all infantry.
      */
      for (let infantry_index = 0; infantry_index < Infantry.Count(); infantry_index++) {
        const trial_infantry = Infantry.Ptr(infantry_index)

        if (
          _Is_It_Breathing(trial_infantry) && Houses.Raw_Ptr(trial_infantry.House).Is_Ally_House(house) &&
          Teams.Deref(trial_infantry.Team) !== this
        ) {
          const trial_distance = team_member.Distance_Abstract(trial_infantry)

          if (distance === -1 || trial_distance < distance) {
            distance = trial_distance
            closest = trial_infantry
          }
        }
      }

      /*
      **	Scan through all vessels.
      */
      for (let vessel_index = 0; vessel_index < Vessels.Count(); vessel_index++) {
        const trial_vessel = Vessels.Ptr(vessel_index)

        if (
          _Is_It_Breathing(trial_vessel) && Houses.Raw_Ptr(trial_vessel.House).Is_Ally_House(house) &&
          Teams.Deref(trial_vessel.Team) !== this
        ) {
          const trial_distance = team_member.Distance_Abstract(trial_vessel)

          if (distance === -1 || trial_distance < distance) {
            distance = trial_distance
            closest = trial_vessel
          }
        }
      }

      /*
      **	Set the center location as actually the friendly object that is closest. If there
      **	is no friendly object, then don't set any center location at all.
      */
      if (closest !== null) {
        this.Zone = closest.As_Target()
        this.ClosestMember = this.Member!.As_Target()
      }
    } else {
      let x = 0 // Accumulated X coordinate.
      let y = 0 // Accumulated Y coordinate.
      let dist = 0 // Closest recorded distance to team target.
      let quantity = 0 // Number of team members counted.
      let closest: FootClass | null = null // Closest member to target.

      /*
      **	Scan through all team members and accumulate the X and Y component of their
      **	location. Only team members that are active will be considered. Also keep
      **	track of the team member that is closest to the team's target.
      */
      while (team_member !== null) {
        if (_Is_It_Playing(team_member)) {
          /*
          **	Accumulate X and Y components of qualified team members.
          */
          x += Coord_X(team_member.Coord)
          y += Coord_Y(team_member.Coord)
          quantity++

          /*
          **	Keep a record of the team member that is nearest to the team's
          **	target.
          */
          const try_dist = team_member.Distance_Target(this.Target)
          if (!dist || try_dist < dist) {
            dist = try_dist
            closest = team_member
          }
        }

        team_member = team_member.Member
      }

      /*
      **	If there were any qualifying members, then the team's center point can be
      **	determined.
      */
      if (quantity) {
        x = Math.trunc(x / quantity)
        y = Math.trunc(y / quantity)
        const coord = XY_Coord(x, y)
        this.Zone = As_Target_Coordinate(coord)

        /*
        **	If the center location is impassable, then just pick the location of
        ** one of the team members.
        */
        // The C++ has it the wrong way round: MOVE_OK is 0, so the member's place is taken when the center is passable.
        if (closest!.Can_Enter_Cell(As_Cell(this.Zone)) === MOVE_OK) {
          this.Zone = As_Target_Cell(Coord_Cell(closest!.Center_Coord()))
        }
      }

      /*
      **	Record the position of the closest member to the team's target and
      **	that will be used as the regroup point.
      */
      if (closest !== null) {
        this.ClosestMember = As_Target_Cell(Coord_Cell(closest.Center_Coord()))
      }
    }
  }

  /** Lets the team turn against whoever damaged one of its members. */
  Took_Damage(_obj: FootClass | null, result: number, source: TechnoClass | null): void {
    if (result !== RESULT_NONE && !TeamTypes.Raw_Ptr(this.Class).IsSuicide) {
      if (!this.IsMoving) {
        // Should run to a better hiding place or disband into a group of hunting units.
      } else {
        /*
        ** Respond to the attack, but not if we're an aircraft or a LST.
        */
        if (
          source !== null && !this.Is_A_Member(source) && this.Member !== null && this.Member.What_Am_I() !== RTTI_AIRCRAFT &&
          (this.Member.What_Am_I() !== RTTI_VESSEL || VesselTypes.Raw_Ptr((this.Member as VesselClass).Class).Type !== VESSEL_TRANSPORT)
        ) {
          if (this.Target !== source.As_Target()) {
            /*
            **	Don't change target if the team's target is one that can fire as well. There is
            **	no point in endlessly shuffling between targets that have firepower.
            */
            if (Target_Legal(this.Target)) {
              const techno = As_Techno(this.Target)

              if (techno !== null && (techno.Class_Of() as TechnoTypeClass).PrimaryWeapon !== null) {
                if (techno.In_Range_Coordinate_Int(As_Coord(this.Zone), 0)) {
                  return
                }
              }
            }

            /*
            **	Don't change target to aggressor if the aggressor cannot normally be attacked.
            */
            if (
              source.What_Am_I() === RTTI_AIRCRAFT ||
              (source.What_Am_I() === RTTI_VESSEL && (this.Member.What_Am_I() === RTTI_UNIT || this.Member.What_Am_I() === RTTI_INFANTRY))
            ) {
              return
            }

            this.Target = source.As_Target()
          }
        }
      }
    }
  }

  Coordinate_Attack(): void {
    const teamtype = TeamTypes.Raw_Ptr(this.Class)

    if (!Target_Legal(this.Target)) {
      this.Target = this.MissionTarget
    }

    /*
    ** Check if they're attacking a cell.  If the contents of the cell are
    ** a bridge or a building/unit/techno, then it's a valid target.  Otherwise,
    ** the target is invalid. This only applies to non-aircraft teams. An aircraft team
    **	can "attack" an empty cell and this is perfectly ok (paratrooper drop and parabombs
    **	are prime examples).
    */
    if (Is_Target_Cell(this.Target) && this.Member !== null && this.Fetch_A_Leader()!.What_Am_I() !== RTTI_AIRCRAFT) {
      const cellptr = Map.Array[As_Cell(this.Target)]!
      const tt = cellptr.TType
      const object = cellptr.Cell_Object()
      if (object !== null) {
        this.Target = object.As_Target()
      } else {
        if (
          tt !== TEMPLATE_BRIDGE1 && tt !== TEMPLATE_BRIDGE2 &&
          tt !== TEMPLATE_BRIDGE1H && tt !== TEMPLATE_BRIDGE2H &&
          tt !== TEMPLATE_BRIDGE_1A && tt !== TEMPLATE_BRIDGE_1B &&
          tt !== TEMPLATE_BRIDGE_2A && tt !== TEMPLATE_BRIDGE_2B &&
          tt !== TEMPLATE_BRIDGE_3A && tt !== TEMPLATE_BRIDGE_3B
        ) {
          const mission = teamtype.MissionList[this.CurrentMission]!
          if (!Is_Unit_Of_Type(this.Member, UNIT_CHRONOTANK) || mission.Mission !== TMISSION_SPY) {
            this.Target = 0 // invalidize the target so it'll go to next mission.
          }
        }
      }
    }

    if (!Target_Legal(this.Target)) {
      this.IsNextMission = true
    } else {
      const mission = teamtype.MissionList[this.CurrentMission]!

      let unit = this.Member
      while (unit !== null) {
        this.Coordinate_Conscript(unit)

        if (_Is_It_Playing(unit)) {
          if (
            mission.Mission === TMISSION_SPY && unit.What_Am_I() === RTTI_INFANTRY &&
            InfantryTypes.Raw_Ptr((unit as InfantryClass).Class).Type === INFANTRY_SPY
          ) {
            unit.Assign_Mission(MISSION_CAPTURE)
            unit.Assign_Target(this.Target)
          } else {
            if (mission.Mission === TMISSION_SPY && Is_Unit_Of_Type(unit, UNIT_CHRONOTANK)) {
              const tank = unit as UnitClass
              tank.Teleport_To(As_Cell(this.Target))
              tank.MoebiusCountDown.Set(Int_Times_Fixed(TICKS_PER_MINUTE, G.ChronoTankDuration))
              Scen.Do_BW_Fade()
              Sound_Effect_Coordinate(VOC_CHRONOTANK1, unit.Coord)
              tank.Assign_Target(TARGET_NONE)
              tank.Assign_Mission(MISSION_GUARD)
            } else {
              if (unit.Mission !== MISSION_ATTACK && unit.Mission !== MISSION_ENTER && unit.Mission !== MISSION_CAPTURE) {
                unit.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
                unit.Assign_Mission(MISSION_ATTACK)
                unit.Assign_Target(TARGET_NONE)
                unit.Assign_Destination(TARGET_NONE)
              }
            }
          }
          if (unit.TarCom !== this.Target) {
            unit.Assign_Target(this.Target)
          }
        }

        unit = unit.Member
      }
    }
  }

  /** Gathers the members and waits. Returns whether all are there. */
  Coordinate_Regroup(): boolean {
    let unit = this.Member
    let retval = true

    /*
    **	Regroup default logic.
    */
    while (unit !== null) {
      this.Coordinate_Conscript(unit)

      if (_Is_It_Playing(unit)) {
        if (unit.Distance_Target(this.Zone) > Rule.StrayDistance && (unit.Mission !== MISSION_GUARD_AREA || !Target_Legal(unit.TarCom))) {
          if (!Target_Legal(unit.NavCom)) {
            unit.Assign_Mission(MISSION_MOVE)
            unit.Assign_Destination(this.Zone)

            retval = false
            if (!unit.IsFormationMove) {
              unit.Assign_Mission(MISSION_MOVE)
              const dest = unit.Adjust_Dest(As_Cell(this.Zone))
              unit.Assign_Destination(As_Target_Cell(dest))
            } else {
              retval = true // formations are always considered regrouped.
            }
          }
        } else {
          /*
          **	The team is regrouping, so just sit here and wait.
          */
          if (unit.Mission !== MISSION_GUARD_AREA) {
            unit.Assign_Mission(MISSION_GUARD)
            unit.Assign_Destination(TARGET_NONE)
          }
        }
      }

      unit = unit.Member
    }
    return retval
  }

  /** Gives the members the mission that the list names, such as MISSION_HUNT, and calls back those that are too far away. */
  Coordinate_Do(): void {
    let unit = this.Member
    const do_mission = (TeamTypes.Raw_Ptr(this.Class).MissionList[this.CurrentMission]!.Data << 24) >> 24

    /*
    **	For each unit either head it back to the team center or give it the main
    **	team mission order as appropriate.
    */
    while (unit !== null) {
      this.Coordinate_Conscript(unit)

      if (_Is_It_Playing(unit)) {
        if (!Target_Legal(unit.TarCom) && !Target_Legal(unit.NavCom) && unit.Distance_Target(this.Zone) > Rule.StrayDistance * 2) {
          /*
          **	Only if the unit isn't already heading to regroup with the team, will it
          **	be given orders to do so.
          */
          unit.Assign_Mission(MISSION_MOVE)
          unit.Assign_Destination(this.Zone)
          unit.Assign_Mission(MISSION_MOVE)
          const dest = unit.Adjust_Dest(As_Cell(this.Zone))
          unit.Assign_Destination(As_Target_Cell(dest))
        } else {
          /*
          **	The team is regrouping, so just sit here and wait.
          */
          if (!Target_Legal(unit.TarCom) && !Target_Legal(unit.NavCom) && unit.Mission !== do_mission) {
            unit.ArchiveTarget = TARGET_NONE
            unit.Assign_Mission(do_mission)
            unit.Assign_Target(TARGET_NONE)
            unit.Assign_Destination(TARGET_NONE)
          }
        }
      }

      unit = unit.Member
    }
  }

  /** Moves the team to its target, and goes on to the next mission when all are there. */
  Coordinate_Move(): void {
    const teamtype = TeamTypes.Raw_Ptr(this.Class)
    let unit = this.Member
    let finished = true
    let found = false

    if (!Target_Legal(this.Target)) {
      this.Target = this.MissionTarget
    }

    if (Target_Legal(this.Target)) {
      if (!this.Lagging_Units()) {
        while (unit !== null) {
          /*
          **	Tell the unit, if necessary, that it should regroup
          **	with the main team location. If the unit is regrouping, then
          **	the team should continue NOT qualify as fully reaching the desired
          **	location.
          */
          if (this.Coordinate_Conscript(unit)) {
            finished = false
          }

          if (unit.Mission === MISSION_UNLOAD || unit.MissionQueue === MISSION_UNLOAD) {
            finished = false
          }

          if (_Is_It_Playing(unit) && unit.Mission !== MISSION_UNLOAD && unit.MissionQueue !== MISSION_UNLOAD) {
            let stray = Rule.StrayDistance
            if (unit.What_Am_I() === RTTI_AIRCRAFT) {
              stray *= 3
            }
            if (unit.What_Am_I() === RTTI_INFANTRY && InfantryTypes.Raw_Ptr((unit as InfantryClass).Class).IsDog) {
              if (Target_Legal(unit.TarCom)) stray = unit.Techno_Type_Class()!.ThreatRange
              if (Target_Legal(unit.TarCom) && unit.Distance_Target(unit.TarCom) > stray) {
                unit.Assign_Target(TARGET_NONE)
              }
            }
            found = true

            let dist = unit.Distance_Target(this.Target)
            if (unit.IsFormationMove) {
              if (As_Target_Cell(Coord_Cell(unit.Coord)) !== unit.NavCom) {
                dist = Rule.StrayDistance + 1 // formation moves must be exact.
              }
            }

            if (
              dist > stray ||
              (unit.What_Am_I() === RTTI_AIRCRAFT &&
                unit.Height > 0 &&
                Coord_Cell(unit.Center_Coord()) !== As_Cell(this.Target) &&
                !AircraftTypes.Raw_Ptr((unit as AircraftClass).Class).IsFixedWing &&
                Mission_At(teamtype, this.CurrentMission + 1) !== TMISSION_MOVE)
            ) {
              let wasform = false

              if (unit.Mission !== MISSION_MOVE) {
                unit.Assign_Mission(MISSION_MOVE)
              }

              if (unit.NavCom !== this.Target) {
                /*
                ** Check if this destination should be adjusted for
                ** a formation move
                */
                if (Is_Target_Cell(this.Target) && unit.IsFormationMove) {
                  const newcell = unit.Adjust_Dest(As_Cell(this.Target))
                  if (Coord_Cell(unit.Coord) !== newcell) {
                    unit.Assign_Destination(As_Target_Cell(newcell))
                  } else {
                    unit.Assign_Mission(MISSION_GUARD)
                    unit.Assign_Destination(TARGET_NONE)
                    wasform = true
                  }
                } else {
                  unit.Assign_Destination(this.Target)
                }
              }

              if (!wasform) {
                finished = false
              }
            } else {
              // The C++ asks for the team's own distance, not for the unit's, and a team stands nowhere: its Coord is always 0xFFFFFFFF.
              if (unit.Mission === MISSION_MOVE && (!Target_Legal(unit.NavCom) || this.Distance_Target(unit.NavCom) < CELL_LEPTON_W)) {
                unit.Assign_Destination(TARGET_NONE)
                unit.Enter_Idle_Mode()
              }
            }

            /*
            **	If any member still has a valid NavCom then consider this
            **	movement mission to still be in progress. This will ensure
            **	that the members come to a complete stop before the next
            **	mission commences. Without this, the team will prematurely
            **	start on the next mission even when all members aren't yet
            **	in their proper spot.
            */
            if (Target_Legal(unit.NavCom)) {
              finished = false
            }
          }

          unit = unit.Member
        }
      } else {
        finished = false
      }
    }

    /*
    **	If there are no initiated members to this team, then it certainly
    **	could not have managed to move to the target destination.
    */
    if (!found) {
      finished = false
    }

    /*
    **	If all the team members are close enough to the desired destination, then
    **	move to the next mission.
    */
    if (finished && this.IsMoving) {
      this.IsNextMission = true
    }
  }

  /** Orders members that fell behind to the one that is closest to the target, and the others to wait. Returns whether there are any. */
  Lagging_Units(): boolean {
    let unit = this.Member
    let lag = false

    // If it's in a formation move, then disable the check for
    // laggers, 'cause they're all moving simultaneously.
    if (unit !== null && unit.IsFormationMove) this.IsLagging = false

    /*
    ** If the IsLagging bit is not set, then obviously there are no lagging
    ** units.
    */
    if (!this.IsLagging) return false

    /*
    **	Scan through all of the units, searching for units who are having
    ** trouble keeping up with the pack.
    */
    while (unit !== null) {
      if (_Is_It_Playing(unit)) {
        let stray = Rule.StrayDistance
        if (unit.What_Am_I() === RTTI_AIRCRAFT) {
          stray *= 3
        }

        /*
        ** If we find a unit who has fallen too far away from the center of
        ** the pack, then we need to order that unit to catch up with the
        ** first unit.
        */
        if (unit.Distance_Target(this.ClosestMember) > stray) {
          if (!Target_Legal(unit.NavCom)) {
            unit.Assign_Mission(MISSION_MOVE)
            unit.Assign_Destination(this.ClosestMember)
          }
          lag = true
        } else {
          /*
          ** We need to order all of the other units to hold their
          ** position until all lagging units catch up.
          */
          if (unit.Mission !== MISSION_GUARD) {
            unit.Assign_Mission(MISSION_GUARD)
            unit.Assign_Destination(TARGET_NONE)
          }
        }
      }
      unit = unit.Member
    }

    /*
    ** Once we have handled the loop we know whether there are any lagging
    ** units or not.
    */
    this.IsLagging = lag
    return lag
  }

  TMission_Unload(): number {
    let unit = this.Member
    let finished = true

    while (unit !== null) {
      this.Coordinate_Conscript(unit)

      if (_Is_It_Playing(unit)) {
        /*
        ** Only assign the mission if the unit is carrying a passenger, OR
        ** if the unit is a minelayer, with mines in it, and the cell it's
        ** on doesn't have a building (read: mine) in it already.
        */
        /* Also, allow unload if it's a MAD Tank. */
        if (
          unit.Cargo.Is_Something_Attached() || (Is_Unit_Of_Type(unit, UNIT_MINELAYER) && unit.Ammo) || Is_Unit_Of_Type(unit, UNIT_MAD)
        ) {
          if (unit.Cargo.Is_Something_Attached()) {
            /*
            ** Passenger-carrying vehicles will always return false until
            ** they've unloaded all passengers.
            */
            finished = false
          }

          /*
          **	The check for a building is located here because the mine layer may have
          **	already unloaded the mine but is still in the process of retracting
          **	the mine layer. During this time, it should not be considered to have
          **	finished its unload mission.
          */
          if (Map.Array[Coord_Cell(unit.Center_Coord())]!.Cell_Building() === null && unit.Mission !== MISSION_UNLOAD) {
            unit.Assign_Destination(TARGET_NONE)
            unit.Assign_Target(TARGET_NONE)
            unit.Assign_Mission(MISSION_UNLOAD)
            finished = false
          }
        } else {
          /*
          **	A loaner transport should vacate the map when all transported objects
          **	have been offloaded.
          */
          if (unit.IsALoaner) {
            this.Remove(unit) // Clears unit.Member, so the loop ends here.
            unit.Assign_Mission(MISSION_RETREAT)
            unit.Commence()
          }
        }
      }

      unit = unit.Member
    }

    if (finished) {
      this.IsNextMission = true
    }
    return 1
  }

  TMission_Load(): number {
    let unit = this.Member
    let trans: FootClass | null = null

    /*
    ** First locate the transport in the team, if there is one.  There should
    ** only be one transport in the team.
    */
    while (unit !== null && trans === null) {
      if (unit.Techno_Type_Class()!.Max_Passengers() > 0) {
        trans = unit
        break
      }
      unit = unit.Member
    }

    /*
    **	In the case of no transport available, then consider the mission complete
    **	since it can never complete otherwise.
    */
    if (trans === null) {
      this.IsNextMission = true
      return 1
    }

    /*
    **	If the transport is already in radio contact, then this means that
    **	it is in the process of loading. During this time, don't bother to assign
    **	the enter mission to the other team members.
    */
    if (trans.In_Radio_Contact()) {
      return 1
    }

    /*
    **	Find a member to assign the entry logic for.
    */
    let finished = true
    unit = this.Member // re-point at the first member of the team again.
    while (unit !== null && this.Total > 1) {
      this.Coordinate_Conscript(unit)

      /*
      ** Only assign the mission if the unit is not the transport.
      */
      if (_Is_It_Playing(unit) && unit !== trans) {
        if (unit.Mission !== MISSION_ENTER) {
          unit.Assign_Mission(MISSION_ENTER)
          unit.Assign_Target(TARGET_NONE)
          unit.Assign_Destination(trans.As_Target())
          finished = false
          break
        }
        finished = false
      }

      unit = unit.Member
    }

    if (finished) {
      this.IsNextMission = true
    }
    return 1
  }

  /** Sends a new member to the team. Returns whether it is still on its way. */
  Coordinate_Conscript(unit: FootClass | null): boolean {
    if (_Is_It_Breathing(unit) && !unit.IsInitiated) {
      if (unit.Distance_Target(this.Zone) > Rule.StrayDistance) {
        if (!Target_Legal(unit.NavCom)) {
          unit.Assign_Mission(MISSION_MOVE)
          unit.Assign_Target(TARGET_NONE)
          unit.IsFormationMove = false
          unit.Assign_Destination(this.Zone)
        }
        return true
      } else {
        /*
        **	This unit has gotten close enough to the team center so that it is
        **	now considered initiated. An initiated unit is considered when calculating
        **	the center of the team.
        */
        unit.IsInitiated = true
      }
    }
    return false
  }

  Is_A_Member(who: unknown): boolean {
    let unit = this.Member
    while (unit !== null) {
      if (unit === who) {
        return true
      }
      unit = unit.Member
    }
    return false
  }

  /** Dissolves the teams of a house below a priority for a while, so that others can recruit their members. */
  static Suspend_Teams(priority: number, house: HouseClass | null): void {
    for (let index = 0; index < Teams.Count(); index++) {
      const team = Teams.Ptr(index)

      /*
      **	If a team is below the "survival priority level", then it gets
      **	destroyed. The team members are then free to be reassigned.
      */
      if (team !== null && Houses.Deref(team.House) === house && TeamTypes.Raw_Ptr(team.Class).RecruitPriority < priority) {
        while (team.Member !== null) {
          team.Remove(team.Member)
        }
        team.IsAltered = team.JustAltered = true
        team.SuspendTimer.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.SuspendDelay))
        team.Suspended = true
      }
    }
  }

  /** Whether the team is on its way off the map. Then its members may leave it. */
  Is_Leaving_Map(): boolean {
    if (this.IsMoving && this.CurrentMission >= 0) {
      const mission = TeamTypes.Raw_Ptr(this.Class).MissionList[this.CurrentMission]!

      if (mission.Mission === TMISSION_MOVE && !Map.In_Radar(Scen.Waypoint[mission.Data]!)) {
        return true
      }
    }
    return false
  }

  /** Whether all members are on the map. The C++ follows Next here, which links the passengers of a transport, and not Member. */
  Has_Entered_Map(): boolean {
    let ok = true
    let foot = this.Member
    while (foot !== null) {
      if (!foot.IsLocked) {
        ok = false
        break
      }
      foot = foot.Next as FootClass | null
    }
    return ok
  }

  /** Makes the team look for another target, close by, after a member could not get within range of the last one. */
  Scan_Limit(): void {
    this.Assign_Mission_Target(TARGET_NONE)
    let foot = this.Member
    while (foot !== null) {
      foot.Assign_Target(TARGET_NONE)
      foot.IsScanLimited = true
      foot = foot.Member
    }
  }

  /** Gives each member its place in the formation that the list names. They take it when they move next. */
  TMission_Formation(): number {
    let member = this.Member
    const mission = TeamTypes.Raw_Ptr(this.Class).MissionList[this.CurrentMission]!
    this.Formation = mission.Data & 0xFF
    const group = this.ID + 10
    const half = Math.trunc(this.Total / 2)
    let xdir = 0
    let ydir = 0
    let evenodd = true

    const Place = (object: FootClass): void => {
      object.Group = group & 0xFF
      object.XFormOffset = xdir
      object.YFormOffset = ydir
      object.IsFormationMove = true
    }

    /*
    **	Assign appropriate formation offsets for each of the members
    **	of this team.
    */
    switch (this.Formation) {
      case FORMATION_NONE:
        while (member !== null) {
          member.Group = 0xFF
          member.XFormOffset = 0x80000000 | 0
          member.YFormOffset = 0x80000000 | 0
          member.IsFormationMove = false
          member = member.Member
        }
        break
      case FORMATION_TIGHT:
        while (member !== null) {
          Place(member)
          member = member.Member
        }
        break
      case FORMATION_LOOSE:
        break
      case FORMATION_WEDGE_N:
        ydir = 0 - half
        xdir = 0
        while (member !== null) {
          Place(member)
          xdir = 0 - xdir
          evenodd = !evenodd
          if (!evenodd) {
            xdir -= 2
            ydir += 2
          }
          member = member.Member
        }
        break
      case FORMATION_WEDGE_E:
        xdir = half
        ydir = 0
        while (member !== null) {
          Place(member)
          ydir = 0 - ydir
          evenodd = !evenodd
          if (!evenodd) {
            xdir -= 2
            ydir -= 2
          }
          member = member.Member
        }
        break
      case FORMATION_WEDGE_S:
        ydir = half
        xdir = 0
        while (member !== null) {
          Place(member)
          xdir = 0 - xdir
          evenodd = !evenodd
          if (!evenodd) {
            xdir -= 2
            ydir -= 2
          }
          member = member.Member
        }
        break
      case FORMATION_WEDGE_W:
        xdir = 0 - half
        ydir = 0
        while (member !== null) {
          Place(member)
          ydir = 0 - ydir
          evenodd = !evenodd
          if (!evenodd) {
            xdir += 2
            ydir -= 2
          }
          member = member.Member
        }
        break
      case FORMATION_LINE_NS:
        ydir = 0 - half
        while (member !== null) {
          Place(member)
          member = member.Member
          ydir += 2
        }
        break
      case FORMATION_LINE_EW:
        xdir = 0 - half
        while (member !== null) {
          Place(member)
          member = member.Member
          xdir += 2
        }
        break
    }

    /*
    ** Now calculate the group's movement type and speed
    */
    if (this.Formation !== FORMATION_NONE) {
      // TeamSpeed[group] and TeamMaxSpeed[group] in the C++. The group is 10 or more, so both lie behind the ends of these arrays.
      let speed: number = SPEED_WHEEL
      let maxspeed: number = MPH_LIGHT_SPEED
      member = this.Member
      while (member !== null) {
        const mytype = member.What_Am_I()
        let memspeed = 0
        let memmax = 0
        let speedcheck = false

        if (mytype === RTTI_INFANTRY) {
          memspeed = SPEED_FOOT
          memmax = InfantryTypes.Raw_Ptr((member as InfantryClass).Class).MaxSpeed
          speedcheck = true
        }
        if (mytype === RTTI_UNIT) {
          memspeed = UnitTypes.Raw_Ptr((member as UnitClass).Class).Speed
          memmax = UnitTypes.Raw_Ptr((member as UnitClass).Class).MaxSpeed
          speedcheck = true
        }

        if (mytype === RTTI_VESSEL) {
          memspeed = VesselTypes.Raw_Ptr((member as VesselClass).Class).Speed
          memmax = VesselTypes.Raw_Ptr((member as VesselClass).Class).MaxSpeed
          speedcheck = true
        }

        if (speedcheck) {
          if (memmax < maxspeed) {
            maxspeed = memmax
            speed = memspeed
          }
        }
        member = member.Member
      }
      Write_Behind_TeamMaxSpeed(group + 10, speed) // TeamSpeed lies ten places behind TeamMaxSpeed.
      Write_Behind_TeamMaxSpeed(group, maxspeed)

      /*
      ** Now that it's all calculated, assign the movement type and
      ** speed to every member of the team.
      */
      member = this.Member
      while (member !== null) {
        member.FormationSpeed = speed
        member.FormationMaxSpeed = maxspeed
        if (member.What_Am_I() === RTTI_INFANTRY) {
          member.FormationSpeed = SPEED_FOOT
          member.FormationMaxSpeed = MPH_SLOW_ISH
        }
        member = member.Member
      }
    }

    // Advance past the formation-setting command.
    this.IsNextMission = true

    return 1
  }

  /** Attacks the target, or lets the leader pick one of the kind that the list names. */
  TMission_Attack(): number {
    if (!Target_Legal(this.MissionTarget) && this.Member !== null) {
      const mission = TeamTypes.Raw_Ptr(this.Class).MissionList[this.CurrentMission]!

      /*
      **	Pick a team leader that has a weapon. Only in the case of no
      **	team members having any weapons, will a member without a weapon
      **	be chosen.
      */
      const candidate = this.Fetch_A_Leader()!

      /*
      **	Have the team leader pick what the next team target will be.
      */
      switch (mission.Data & 0xFF) {
        case QUARRY_ANYTHING:
          this.Assign_Mission_Target(candidate.Greatest_Threat(THREAT_NORMAL))
          break

        case QUARRY_BUILDINGS:
          this.Assign_Mission_Target(candidate.Greatest_Threat(THREAT_BUILDINGS))
          break

        case QUARRY_HARVESTERS:
          this.Assign_Mission_Target(candidate.Greatest_Threat(THREAT_TIBERIUM))
          break

        case QUARRY_INFANTRY:
          this.Assign_Mission_Target(candidate.Greatest_Threat(THREAT_INFANTRY))
          break

        case QUARRY_VEHICLES:
          this.Assign_Mission_Target(candidate.Greatest_Threat(THREAT_VEHICLES))
          break

        case QUARRY_FACTORIES:
          this.Assign_Mission_Target(candidate.Greatest_Threat(THREAT_FACTORIES))
          break

        case QUARRY_DEFENSE:
          this.Assign_Mission_Target(candidate.Greatest_Threat(THREAT_BASE_DEFENSE))
          break

        case QUARRY_THREAT:
          this.Assign_Mission_Target(candidate.Greatest_Threat(THREAT_NORMAL))
          break

        case QUARRY_POWER:
          this.Assign_Mission_Target(candidate.Greatest_Threat(THREAT_POWER))
          break

        case QUARRY_FAKES:
          this.Assign_Mission_Target(candidate.Greatest_Threat(THREAT_FAKES))
          break

        default:
          break
      }
      if (!Target_Legal(this.MissionTarget)) this.IsNextMission = true
    }
    this.Coordinate_Attack()
    return 1
  }

  /** Sends spies into the building at the waypoint that the list names, or chrono tanks to the waypoint. */
  TMission_Spy(): number {
    if (Is_Target_Cell(this.MissionTarget)) {
      const cell = As_Cell(this.MissionTarget)
      const cellptr = Map.Array[cell]!
      const bldg = cellptr.Cell_Building()
      if (bldg !== null) {
        this.Assign_Mission_Target(bldg.As_Target())
        this.Coordinate_Attack()
      } else {
        let member = this.Member
        if (Is_Unit_Of_Type(member!, UNIT_CHRONOTANK)) {
          let finished = true
          while (member !== null) {
            // The C++ takes every member for a vehicle. In an infantryman the bytes of this timer always make 0.
            if (!(member instanceof DriveClass) || !member.MoebiusCountDown.Value()) finished = false
            member = member.Member
          }

          if (!finished) {
            this.Coordinate_Attack()
          } else {
            this.Assign_Mission_Target(TARGET_NONE)
            this.IsNextMission = true
          }
        }
      }
    } else {
      if (!Target_Legal(this.MissionTarget)) {
        this.Assign_Mission_Target(TARGET_NONE)
        this.IsNextMission = true
      } else {
        this.Coordinate_Attack()
      }
    }
    return 1
  }

  /** Follows the nearest friendly object, which Calc_Center finds. */
  TMission_Follow(): number {
    this.Calc_Center()
    this.Target = this.Zone
    this.Coordinate_Move()
    return 1
  }

  /** Jumps to another place in the list. */
  TMission_Loop(): number {
    const mission = TeamTypes.Raw_Ptr(this.Class).MissionList[this.CurrentMission]!
    this.CurrentMission = (mission.Data - 1) | 0
    this.IsNextMission = true
    return 1
  }

  TMission_Invulnerable(): number {
    let foot = this.Member
    while (foot !== null) {
      foot.IronCurtainCountDown.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.IronCurtainDuration))
      foot.Mark(MARK_CHANGE)
      foot = foot.Member
    }
    this.IsNextMission = true
    return 1
  }

  TMission_Set_Global(): number {
    const mission = TeamTypes.Raw_Ptr(this.Class).MissionList[this.CurrentMission]!
    Scen.Set_Global_To(mission.Data, true)
    this.IsNextMission = true
    return 1
  }

  /** Moves to the waypoint, and on the way attacks what comes near. */
  TMission_Patrol(): number {
    /*
    **	Reassign the movement destination if the target has been prematurely
    **	cleared (probably because the object has been destroyed).
    */
    if (!Target_Legal(this.Target)) {
      const mission = TeamTypes.Raw_Ptr(this.Class).MissionList[this.CurrentMission]!
      if (mission.Data >>> 0 < WAYPT_COUNT) {
        this.Assign_Mission_Target(As_Target_Cell(Scen.Waypoint[mission.Data]!))
      }
    }

    /*
    **	Every so often, scan for a nearby enemy.
    */
    if (Frame % Int_Times_Fixed(TICKS_PER_MINUTE, Rule.PatrolTime) === 0) {
      const leader = this.Fetch_A_Leader()
      if (leader !== null) {
        const target = leader.Greatest_Threat(THREAT_NORMAL | THREAT_RANGE)

        if (Target_Legal(target)) {
          this.Assign_Mission_Target(target)
        } else {
          this.Assign_Mission_Target(TARGET_NONE)
        }
      }
    }

    /*
    **	If the mission target looks like it should be attacked, then do so, otherwise
    **	treat it as a movement destination.
    */
    if (Is_Target_Object(this.Target)) {
      this.Coordinate_Attack()
    } else {
      this.Coordinate_Move()
    }
    return 1
  }

  /** Lets construction vehicles unfold and minelayers lay a mine. */
  TMission_Deploy(): number {
    let unit = this.Member
    let finished = true

    while (unit !== null) {
      this.Coordinate_Conscript(unit)

      if (_Is_It_Playing(unit)) {
        if (Is_Unit_Of_Type(unit, UNIT_MCV)) {
          if (unit.Mission !== MISSION_UNLOAD) {
            unit.Assign_Destination(TARGET_NONE)
            unit.Assign_Target(TARGET_NONE)
            unit.Assign_Mission(MISSION_UNLOAD)
            finished = false
          }
        }

        if (Is_Unit_Of_Type(unit, UNIT_MINELAYER) && unit.Ammo !== 0) {
          /*
          **	The check for a building is located here because the mine layer may have
          **	already unloaded the mine but is still in the process of retracting
          **	the mine layer. During this time, it should not be considered to have
          **	finished its unload mission.
          */
          if (Map.Array[Coord_Cell(unit.Center_Coord())]!.Cell_Building() === null && unit.Mission !== MISSION_UNLOAD) {
            unit.Assign_Destination(TARGET_NONE)
            unit.Assign_Target(TARGET_NONE)
            unit.Assign_Mission(MISSION_UNLOAD)
            finished = false
          }
        }
      }

      unit = unit.Member
    }

    if (finished) {
      this.IsNextMission = true
    }
    return 1
  }

  /** The first member that takes part and has a weapon, or the first of all. */
  Fetch_A_Leader(): FootClass | null {
    let leader = this.Member

    /*
    **	Scan through the team members trying to find one that is an active member and
    **	is equipped with a weapon.
    */
    while (leader !== null) {
      if (_Is_It_Playing(leader) && leader.Is_Weapon_Equipped()) break
      leader = leader.Member
    }

    /*
    **	If no suitable leader was found, then just return with the first conveniently
    **	accessable team member. This presumes that some member is better than no member
    **	at all.
    */
    if (leader === null) {
      leader = this.Member
    }

    return leader
  }
}
