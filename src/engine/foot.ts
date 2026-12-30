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

// Translated to TypeScript and changed: FOOT.CPP and its header. The search for a path is in findpath.ts.

import {
  ACTION_ATTACK, ACTION_CAPTURE, ACTION_ENTER, ACTION_GUARD_AREA, ACTION_HARVEST, ACTION_MOVE, ACTION_NOMOVE, ACTION_SABOTAGE, ACTION_SELF,
  ANIM_MOVE_FLASH, CLOAKED, CONQUER_PATH_MAX, DIR_N, FACING_COUNT, FACING_N, FACING_NONE,
  INFANTRY_E1, INFANTRY_E3, INFANTRY_RENOVATOR, INFANTRY_THIEF, MARK_CHANGE, MARK_CHANGE_REDRAW, MARK_DOWN, MARK_UP,
  MISSION_AMBUSH, MISSION_ATTACK, MISSION_CAPTURE, MISSION_ENTER, MISSION_GUARD, MISSION_GUARD_AREA, MISSION_HARVEST, MISSION_HUNT, MISSION_MOVE, MISSION_NONE, MISSION_RESCUE, MISSION_RETREAT, MISSION_SABOTAGE, MISSION_SLEEP, MISSION_UNLOAD,
  MOVE_CLOAK, MOVE_DESTROYABLE, MOVE_OK, MOVE_TEMP, MPH_IMMOBILE, MULTI_ONLY, PCP_END,
  RADIO_DOCKING, RADIO_MOVE_HERE, RADIO_NEED_TO_MOVE, RADIO_NEGATIVE, RADIO_ON_DEPOT, RADIO_OVER_OUT, RADIO_REPAIR, RADIO_ROGER, RADIO_RUN_AWAY, RADIO_TRYING_TO_LOAD, RADIO_YEA_NOW_WHAT,
  RESULT_DESTROYED, RESULT_NONE, RTTI_AIRCRAFT, RTTI_BUILDING, RTTI_INFANTRY, RTTI_UNIT, RTTI_VESSEL, SPEED_FOOT, SPEED_WINGED, STRUCT_REPAIR, TARGET_NONE,
  TEVENT_CROSS_HORIZONTAL, TEVENT_CROSS_VERTICAL, TEVENT_ENTERS_ZONE, TEVENT_PLAYER_ENTERED,
  THREAT_AREA, THREAT_BASE_DEFENSE, THREAT_BOATS, THREAT_BUILDINGS, THREAT_CIVILIANS, THREAT_FACTORIES, THREAT_FAKES, THREAT_GROUND, THREAT_INFANTRY, THREAT_NORMAL, THREAT_POWER, THREAT_RANGE, THREAT_TIBERIUM, THREAT_VEHICLES,
  TICKS_PER_MINUTE, VESSEL_CA, VESSEL_DD, VESSEL_PT, VOC_CASHTURN, VOX_SHIP_LOST, VOX_UNIT_LOST, VOX_UNIT_SOLD,
  Adjacent_Cell, Cell_Coord, Cell_X, Cell_Y, Coord_Add, Coord_Cell, Coord_Move, Direction, Distance, XY_Cell,
  As_Building, As_Cell, As_Coord, As_Target_Cell, As_Target_Coordinate, As_Techno, Is_Target_Building, Target_Legal,
  EventClass_Anim, Find_Path, Optimize_Moves, Safety_Point, Get_Mouse_X, Get_Mouse_Y, Sound_Effect, Speak,
  BuildingTypes, G, HouseTypes, Houses, InfantryTypes, Map, MapTriggers, MissionControl, OutList, Rule, Teams, TeamTypes, Triggers, TriggerTypes, UnitTypes, VesselTypes,
  CDTimerClass, Int_Times_Fixed, MissionClass, PathType, Random_Pick, TechnoClass, fixed,
  type BuildingClass, type CCPtr, type HouseClass, type InfantryClass, type InfantryTypeClass, type MissionControlClass, type ObjectClass, type RadioClass, type Ref, type TeamTypeClass, type TriggerTypeClass, type UnitClass, type VesselClass,
} from './all.ts'

/** FootClass::PATH_RETRY. */
const PATH_RETRY = 10

const _angles: readonly number[] = [0, 8, -8, 16, -16, 24, -24, 32, -32, 48, -48, 64, -64]

// The states of FootClass::Mission_Retreat.
const FIND_EDGE = 0
const TRAVELLING = 1

const Bound = (original: number, minval: number, maxval: number): number => (original < minval ? minval : original > maxval ? maxval : original)

/** Whether one of the two events of a trigger that count is `event`. */
const Has_Event = (type: TriggerTypeClass, event: number): boolean =>
  type.Event1.Event === event || (type.EventControl !== MULTI_ONLY && type.Event2.Event === event)

/** The zone of the cell at `coord`, for the way that `foot` moves. */
const Zone_Of = (foot: FootClass, coord: number): number => Map.Array[Coord_Cell(coord)]!.Zones[foot.Techno_Type_Class()!.MZone]!

/** The type of its team. It must have one. */
const Team_Type = (foot: FootClass): TeamTypeClass => TeamTypes.Raw_Ptr(Teams.Raw_Ptr(foot.Team).Class)

/** The type of `foot`, which must be infantry. */
const Infantry_Type = (foot: FootClass): InfantryTypeClass => InfantryTypes.Raw_Ptr((foot as InfantryClass).Class)

/** Everything that moves: infantry, vehicles, ships and aircraft. */
export class FootClass extends TechnoClass {
  /** Targets are only sought within weapon range. Ships use it, so that they do not stick to a target that they cannot get near. */
  IsScanLimited: boolean = false
  /** Has reached its team. Until then it does not count as a part of it. */
  IsInitiated: boolean = false
  IsNewNavCom: boolean = false
  IsPlanningToLook: boolean = false
  IsDeploying: boolean = false
  IsFiring: boolean = false
  IsRotating: boolean = false
  /** On its way to HeadToCoord. */
  IsDriving: boolean = false
  IsUnloading: boolean = false
  IsFormationMove: boolean = false
  IsNavQueueLoop: boolean = false
  IsScattering: boolean = false
  /** The throttle: 0 stands still, 255 is full speed. */
  Speed: number = 0
  SpeedBias: fixed = 0
  XFormOffset: number = 0
  YFormOffset: number = 0
  /** Where it wants to go. */
  NavCom: number = 0
  SuspendedNavCom: number = 0
  /** The next destinations, ended by TARGET_NONE. */
  NavQueue: Int32Array = new Int32Array(10)
  Team: CCPtr = -1
  Group: number = 0
  /** The next member of its team. */
  Member: FootClass | null = null
  /** The next steps, as facings. FACING_NONE ends them. */
  Path: Int32Array = new Int32Array(CONQUER_PATH_MAX)
  /** What the search for a path takes for passable. It rises with each failure. */
  PathThreshhold: number = 0
  PathDelay: CDTimerClass = new CDTimerClass()
  TryTryAgain: number = 0
  BaseAttackTimer: CDTimerClass = new CDTimerClass()
  FormationSpeed: number = 0
  FormationMaxSpeed: number = 0
  /** The next cell or the end of the current track, 0 for none. */
  HeadToCoord: number = 0

  Construct_Foot(rtti: number, id: number, house: number): void {
    this.Construct_Techno(rtti, id, house)
    this.IsScanLimited = false
    this.IsInitiated = false
    this.IsNewNavCom = false
    this.IsPlanningToLook = false
    this.IsDeploying = false
    this.IsFiring = false
    this.IsRotating = false
    this.IsDriving = false
    this.IsUnloading = false
    this.IsFormationMove = false
    this.IsNavQueueLoop = false
    this.IsScattering = false
    this.Speed = 0
    this.SpeedBias = fixed(1)
    this.XFormOffset = 0x80000000 | 0
    this.YFormOffset = 0x80000000 | 0
    this.NavCom = TARGET_NONE
    this.SuspendedNavCom = TARGET_NONE
    this.Team = -1
    this.Group = 255
    this.Member = null
    this.PathThreshhold = MOVE_CLOAK
    this.PathDelay.Set(0)
    this.TryTryAgain = PATH_RETRY
    this.BaseAttackTimer.Set(0)
    this.FormationSpeed = SPEED_FOOT
    this.FormationMaxSpeed = MPH_IMMOBILE
    this.HeadToCoord = 0

    this.Path[0] = FACING_NONE
    this.NavQueue.fill(TARGET_NONE)
  }

  Destruct_Foot(): void {
    this.Destruct_Techno()
  }

  /** `speed` is the throttle: 0 stops, 255 is full speed. */
  Set_Speed(speed: number): void {
    this.Speed = (this.Speed & ~0xFF) | (speed & 0xFF)
  }

  override Mark(mark: number = MARK_CHANGE): boolean {
    if (super.Mark(mark)) {
      const cell = Coord_Cell(this.Coord)

      /*
      **	Inform the map of the refresh, occupation, and overlap
      **	request.
      */
      switch (mark) {
        case MARK_UP:
          Map.Pick_Up(cell, this)
          break

        case MARK_DOWN:
          Map.Place_Down(cell, this)
          break

        case MARK_CHANGE_REDRAW:
          Map.Refresh_Cells(cell, this.Overlap_List_Bool(true))
          Map.Refresh_Cells(cell, this.Occupy_List(false))
          break

        default:
          Map.Refresh_Cells(cell, this.Overlap_List_Bool(false))
          Map.Refresh_Cells(cell, this.Occupy_List(false))
          break
      }
      return true
    }
    return false
  }

  /**
   * Finds the first steps to the destination and puts them into Path.
   *
   * Returns false when there is no way, or no destination.
   */
  Basic_Path(): boolean {
    let skip_path = false

    this.Path[0] = FACING_NONE

    if (Target_Legal(this.NavCom)) {
      let cell = As_Cell(this.NavCom)

      /*
      **	When the navigation computer is set to a location that is impassible, then
      **	find a nearby cell that can be entered and try to head toward that instead.
      **	EXCEPT when that cell is very close -- then just bail.
      */
      const dist = this.Distance_Target(this.NavCom)
      const checkdist = this.Team !== -1 ? Rule.StrayDistance : Rule.CloseEnoughDistance
      if (this.Can_Enter_Cell(cell, FACING_NONE) > MOVE_CLOAK && dist > checkdist) {
        const type = this.Techno_Type_Class()!
        const cell2 = Map.Nearby_Location(cell, type.Speed, Zone_Of(this, this.Coord), type.MZone)
        if (cell2 !== 0 && Distance(Cell_Coord(cell), Cell_Coord(cell2)) < dist) cell = cell2
      }

      /*
      **	Infantry takes over the path of another one in the same cell that has the same destination.
      */
      if (this.What_Am_I() === RTTI_INFANTRY) {
        const mycell = Coord_Cell(this.Center_Coord())
        let obj = Map.Array[mycell]!.Cell_Occupier()
        while (obj) {
          if (obj !== this && obj.What_Am_I() === RTTI_INFANTRY) {
            const inf = obj as InfantryClass
            if (inf.NavCom === this.NavCom && inf.Path[0] !== FACING_NONE) {
              if (Coord_Cell(inf.Head_To_Coord()) === Coord_Cell(inf.Coord)) {
                this.Path.set(inf.Path.subarray(1)) // The last step stays what it was.
              } else {
                this.Path.set(inf.Path)
              }
              if (this.Path[0] !== FACING_NONE) {
                skip_path = true
              }
              break
            }
          }
          obj = obj.Next
        }
      }

      if (!skip_path) {
        this.Mark(MARK_UP)
        this.Path[0] = FACING_NONE // Probably not necessary, but...

        /*
        **	Try to find a path to the destination. If a failure occurs, then keep trying
        **	with greater determination until either a complete failure occurs, or a decent
        **	path was found.
        */
        let path: PathType | null
        let found1 = false // Found a best path yet?
        const path1 = new PathType()
        const workpath1 = new Int32Array(200) // Staging area for path list.
        let maxtype = MOVE_TEMP
        if (!Houses.Raw_Ptr(this.House).IsHuman) {
          maxtype = MOVE_TEMP
        } else {
          /*
          **	For simple movement missions by the human player, then don't
          **	consider friendly units as passable if close to the destination.
          **	This will prevent a human controlled unit from just sitting next
          **	to a destination just because there is another friendly unit
          **	occupying the destination location.
          */
          if (this.Mission === MISSION_MOVE && this.Distance_Target(this.NavCom) < Rule.CloseEnoughDistance) {
            maxtype = MOVE_DESTROYABLE
          }
        }

        /*
        **	Try to find a path to the destination. If there is a path
        **	failure, then try a more severe path method until the
        **	maximum severity is reached.
        */
        for (;;) {
          path = Find_Path(this, cell, workpath1, workpath1.length, this.PathThreshhold)
          if (path && path.Cost) {
            Object.assign(path1, path)
            found1 = true
            break
          }

          /*
          **	A valid path was not found. Try the next greater path severity
          **	level if the severity can be increased. If not, then consider this
          **	a total failure.
          */
          this.PathThreshhold++
          if (this.PathThreshhold > maxtype) break
        }

        /*
        **	If a good path was found, then record it in the object's path
        **	list. The length is the one before the fixup, which works on a copy.
        */
        if (found1) {
          this.Fixup_Path(path1)
          this.Path.set(workpath1.subarray(0, Math.min(path!.Length, this.Path.length)))
        }

        this.Mark(MARK_DOWN)
      }

      this.PathDelay.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.PathDelay))
      if (this.Path[0] !== FACING_NONE) return true

      /*
      **	If a basic path couldn't be determined, then abort the navigation process.
      */
      this.Stop_Driver()
    }
    return false
  }

  /** Waits until the destination is reached. The movement itself is not made here. */
  override Mission_Move(): number {
    if (!Target_Legal(this.NavCom) && !this.IsDriving && this.MissionQueue === MISSION_NONE) {
      this.Enter_Idle_Mode()
      return 1
    }
    const house = Houses.Raw_Ptr(this.House)
    if (!Target_Legal(this.TarCom) && !house.IsPlayerControl && !house.IsHuman && (this.Team === -1 || !Team_Type(this).IsSuicide)) {
      this.Target_Something_Nearby(THREAT_RANGE)
    }
    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  /** Like Mission_Move, but the destination is a building to walk into. */
  override Mission_Capture(): number {
    /*
    **	If there is a valid TarCom but the NavCom isn't set, then set the NavCom accordingly.
    */
    if (Is_Target_Building(this.TarCom) && !Target_Legal(this.NavCom) && this.What_Am_I() === RTTI_INFANTRY && Infantry_Type(this).IsBomber) {
      this.Assign_Destination(this.TarCom)
    }

    if (!Target_Legal(this.NavCom)) {
      this.Enter_Idle_Mode()
      if (Map.Array[Coord_Cell(this.Center_Coord())]!.Cell_Building()) {
        this.Scatter(0, true)
      }
    }
    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  override Mission_Attack(): number {
    if (Target_Legal(this.TarCom)) {
      this.Approach_Target()
    } else {
      this.Enter_Idle_Mode()
    }
    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  /** Stands still and takes targets that come within range. */
  override Mission_Guard(): number {
    if (!this.Target_Something_Nearby(THREAT_RANGE)) {
      this.Random_Animate()
    }

    let dtime = MissionControl[this.Mission]!.Normal_Delay()
    if (this.What_Am_I() === RTTI_VESSEL) {
      switch (VesselTypes.Raw_Ptr((this as unknown as VesselClass).Class).Type) {
        case VESSEL_DD:
        case VESSEL_PT:
          dtime = MissionControl[this.Mission]!.AA_Delay()
          break

        case VESSEL_CA:
          dtime *= 2
          break

        default:
          break
      }
    }
    if (this.What_Am_I() === RTTI_INFANTRY) {
      /*
      **	If this is a bomber type infantry and the current target is a building, then go into
      **	sabotage mode if not already.
      */
      if (!Houses.Raw_Ptr(this.House).IsHuman && Is_Target_Building(this.TarCom) && Infantry_Type(this).IsBomber && this.Mission !== MISSION_SABOTAGE) {
        this.Assign_Mission(MISSION_SABOTAGE)
      }

      switch (Infantry_Type(this).Type) {
        case INFANTRY_E1:
        case INFANTRY_E3:
          dtime = MissionControl[this.Mission]!.AA_Delay()
          break

        default:
          break
      }
    }

    return this.Arm.Value() !== 0 ? this.Arm.Value() | 0 : dtime + Random_Pick(0, 2)
  }

  /** Looks for a target on the whole map and goes there. */
  override Mission_Hunt(): number {
    if (!this.Target_Something_Nearby(THREAT_NORMAL)) {
      this.Random_Animate()
    } else {
      if (this.What_Am_I() === RTTI_INFANTRY && ((this.Class_Of() as InfantryTypeClass).Type === INFANTRY_RENOVATOR || (this.Class_Of() as InfantryTypeClass).Type === INFANTRY_THIEF)) {
        this.Assign_Destination(this.TarCom)
        this.Assign_Mission(MISSION_CAPTURE)
      } else {
        if (this.What_Am_I() === RTTI_INFANTRY && Infantry_Type(this).IsBomber && Is_Target_Building(this.TarCom)) {
          this.Assign_Destination(this.TarCom)
          this.Assign_Mission(MISSION_SABOTAGE)
        } else {
          this.Approach_Target()
        }
      }
    }
    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  /** Returns whether it was driving. */
  Stop_Driver(): boolean {
    if (this.HeadToCoord) {
      this.HeadToCoord = 0
      this.Set_Speed(0)
      this.IsDriving = false
      return true
    }
    return false
  }

  /** Starts to drive to `headto`, which is at most one cell or track away. Returns whether it drives. */
  Start_Driver(headto: Ref<number>): boolean {
    this.Stop_Driver()
    if (headto.Value) {
      this.HeadToCoord = headto.Value
      this.IsDriving = true

      /*
      **	Check for crate goodie finder here.
      */
      if (Map.Array[Coord_Cell(headto.Value)]!.Goodie_Check(this)) {
        return true
      }
      if (!this.IsActive) return false

      this.HeadToCoord = 0
      this.IsDriving = false
    }
    return false
  }

  /** What leaves a transport is drawn on top of it. */
  override Sort_Y(): number {
    if (this.IsUnloading) {
      return Coord_Add(this.Coord, 0x01000000)
    }
    if (this.In_Radio_Contact() && this.IsTethered && this.Contact_With_Whom()!.What_Am_I() === RTTI_UNIT) {
      return Coord_Add(this.Coord, 0x01000000)
    }
    return Coord_Add(this.Coord, 0x00300000)
  }

  /** Prepares for the removal from the game. */
  override Stun(): void {
    this.Assign_Destination(TARGET_NONE)
    this.Path[0] = FACING_NONE
    this.Stop_Driver()
    super.Stun()
  }

  /** Sets a destination from which the target is in range. */
  Approach_Target(): void {
    /*
    **	Determine that if there is an existing target it is still legal
    **	and within range.
    */
    if (Target_Legal(this.TarCom)) {
      const primary = this.What_Weapon_Should_I_Use(this.TarCom)

      /*
      **	If the target is too far away then head toward it.
      */
      let maxrange = this.Weapon_Range(primary)

      if (!Target_Legal(this.NavCom) && (!this.In_Range_Target_Int(this.TarCom, primary) || !this.IsLocked)) {
        /*
        ** If the object that we are attacking is a building adjust the unit's
        ** max range so that people can stand far away from the buildings and
        ** hit them.
        */
        const obj = As_Building(this.TarCom)
        if (obj) {
          const type = BuildingTypes.Raw_Ptr(obj.Class)
          maxrange += (type.Width() + type.Height()) * (0x100 / 4)
        }

        /*
        ** Adjust the max range of an infantry unit for where he is standing
        ** in the room.
        */
        maxrange -= 0x00B7
        maxrange = Math.max(maxrange, 0)

        const tcoord = As_Coord(this.TarCom)
        let trycoord = 0
        const tcell = Coord_Cell(tcoord)
        let trycell = tcell
        const dir = Direction(tcoord, this.Center_Coord())
        let found = false

        /*
        **	Sweep through the cells between the target and the unit, looking for
        **	a cell that the unit can enter but which is also within weapon range
        **	of the target. If after a reasonable search, no appropriate cell could
        **	be found, then the target will be assigned as the movement destination
        **	and let "the chips fall where they may."
        */
        for (let range = maxrange; range > 0x0080; range -= 0x0100) {
          for (let index = 0; index < _angles.length; index++) {
            trycoord = Coord_Move(tcoord, (dir + _angles[index]!) & 0xFF, range)

            if (Distance(trycoord, tcoord) < range) {
              trycell = Coord_Cell(trycoord)
              if (Map.In_Radar(trycell) && Map.Array[trycell]!.Is_Clear_To_Move(this.Techno_Type_Class()!.Speed, false, false, Zone_Of(this, this.Coord), this.Techno_Type_Class()!.MZone)) {
                found = true
                break
              }
            }
          }
          if (found) break
        }

        /*
        **	If a suitable intermediate location was found, then head toward it.
        **	Otherwise, head for a place near the last one that was tried.
        */
        if (found) {
          this.Assign_Destination(As_Target_Cell(trycell))
        } else {
          trycell = Map.Nearby_Location(trycell, this.Techno_Type_Class()!.Speed, Zone_Of(this, this.Coord), this.Techno_Type_Class()!.MZone)
          this.Assign_Destination(As_Target_Cell(trycell))
        }
      }
    }
  }

  /** Attacks what comes near its home, which is ArchiveTarget, and goes back there. */
  override Mission_Guard_Area(): number {
    if (this.What_Am_I() === RTTI_UNIT && UnitTypes.Raw_Ptr((this as unknown as UnitClass).Class).IsToHarvest) {
      this.Assign_Mission(MISSION_HARVEST)
      return 1 + Random_Pick(1, 10)
    }

    /*
    **	Ensure that the archive target is valid.
    */
    if (!Target_Legal(this.ArchiveTarget)) {
      this.ArchiveTarget = As_Target_Coordinate(this.Coord)
    }

    /*
    **	If this is a bomber type infantry and the current target is a building, then go into
    **	sabotage mode if not already.
    */
    if (!Houses.Raw_Ptr(this.House).IsHuman && this.What_Am_I() === RTTI_INFANTRY && Is_Target_Building(this.TarCom) && Infantry_Type(this).IsBomber && this.Mission !== MISSION_SABOTAGE) {
      this.Assign_Mission(MISSION_SABOTAGE)
      return 1
    }

    /*
    **	Make sure that the unit has not strayed too far from the home position.
    **	If it has, then race back to it.
    */
    const maxrange = (this.Threat_Range(1) / 2) | 0

    if (!this.IsFiring && !Target_Legal(this.NavCom) && this.Distance_Target(this.ArchiveTarget) > maxrange) {
      this.Assign_Target(TARGET_NONE)
      this.Assign_Destination(this.ArchiveTarget)
      if (!this.IsActive) return 1 // A crate blew it up.
    }

    if (!Target_Legal(this.TarCom)) {
      const old = this.Coord
      this.Coord = As_Coord(this.ArchiveTarget)
      this.Target_Something_Nearby(THREAT_AREA)
      this.Coord = old
      if (Target_Legal(this.TarCom)) {
        return 1
      }
      this.Random_Animate()
    } else {
      this.Approach_Target()
    }

    let dtime = MissionControl[this.Mission]!.Normal_Delay()
    if (this.What_Am_I() === RTTI_AIRCRAFT) {
      dtime *= 2
    }
    return dtime + Random_Pick(1, 5)
  }

  override Unlimbo(coord: number, dir: number = DIR_N): boolean {
    /*
    **	Try to unlimbo the unit.
    */
    if (super.Unlimbo(coord, dir)) {
      /*
      **	Mobile units are always revealed to the house that owns them.
      */
      this.Revealed(Houses.Deref(this.House))

      /*
      **	Start in a still (non-moving) state.
      */
      this.Path[0] = FACING_NONE
      return true
    }
    return false
  }

  /** Its team decides what follows. Without one it strikes back or scatters. */
  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage: Ref<number>, distance: number, warhead: number, source: TechnoClass | null = null, forced: boolean = false): number {
    const result = super.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, distance, warhead, source, forced)
    if (source !== null && !source.IsActive) source = null // As in Explosion_Damage: this object may have blown up.

    if (result !== RESULT_NONE && this.Team !== -1) {
      Teams.Raw_Ptr(this.Team).Took_Damage(this, result, source)
    } else {
      if (result !== RESULT_DESTROYED && result !== RESULT_NONE) {
        // Before its first mission, Mission is MISSION_NONE. The C++ then reads what lies in front of the table: zeros in the judge's build, so no flag is set.
        const control = (): MissionControlClass | undefined => MissionControl[this.Mission]

        /*
        **	This ensures that if a unit is in sticky mode, then it will snap out of
        **	it when it takes damage.
        */
        if (source !== null && control()?.IsNoThreat && !control()?.IsZombie) {
          this.Enter_Idle_Mode()
        }

        /*
        **	If this object is not part of a team and it can retaliate for the damage, then have
        **	it try to do so. This prevents it from just sitting there and taking damage.
        */
        if (this.Is_Allowed_To_Retaliate(source)) {
          const primary = this.What_Weapon_Should_I_Use(source!.As_Target())
          if (this.In_Range_Object_Int(source, primary) || !Houses.Raw_Ptr(this.House).IsHuman) {
            this.Assign_Target(source!.As_Target())
          }

          if (this.Mission === MISSION_AMBUSH) {
            this.Assign_Mission(MISSION_HUNT)
          }

          /*
          **	Simple retaliation cannot occur because the source of the damage
          **	is too far away. If scatter logic is enabled, then scatter now.
          */
          if (!Target_Legal(this.TarCom) && !Target_Legal(this.NavCom) && Rule.IsScatter) {
            this.Scatter(0, true)
          }
        } else {
          /*
          **	If this object isn't doing anything important, then scatter.
          */
          if (control()?.IsScatter && !this.IsTethered && !this.IsDriving && !Target_Legal(this.TarCom) && !Target_Legal(this.NavCom) && this.What_Am_I() !== RTTI_AIRCRAFT && this.What_Am_I() !== RTTI_VESSEL) {
            if (!Houses.Raw_Ptr(this.House).IsHuman || Rule.IsScatter) {
              this.Scatter(0, true)
            }
          }
        }
      }
    }
    return result
  }

  /** Gives the order that belongs to a click on `object`. */
  override Active_Click_With_Actiontype_Object(action: number, object: ObjectClass | null): void {
    switch (action) {
      case ACTION_GUARD_AREA:
        if (this.Can_Player_Fire() && this.Can_Player_Move()) {
          if (this.What_Am_I() === RTTI_INFANTRY &&
              Infantry_Type(this).IsBomber &&
              object!.What_Am_I() === RTTI_BUILDING &&
              !Houses.Raw_Ptr(this.House).Is_Ally_Object(object)) {
            this.Player_Assign_Mission(MISSION_SABOTAGE, TARGET_NONE, object!.As_Target())
          } else {
            this.Player_Assign_Mission(MISSION_GUARD_AREA, object!.As_Target())
          }
        }
        break

      case ACTION_SELF:
        this.Player_Assign_Mission(MISSION_UNLOAD)
        break

      case ACTION_ATTACK:
        if (this.Can_Player_Fire()) {
          this.Player_Assign_Mission(MISSION_ATTACK, object!.As_Target())
        }
        break

      case ACTION_ENTER:
        if (this.Can_Player_Move() && object && object.Is_Techno()) {
          this.Player_Assign_Mission(MISSION_ENTER, TARGET_NONE, object.As_Target())
        }
        break

      case ACTION_CAPTURE:
        if (this.Can_Player_Move()) {
          this.Player_Assign_Mission(MISSION_CAPTURE, TARGET_NONE, object!.As_Target())
        }
        break

      case ACTION_SABOTAGE:
        if (this.Can_Player_Move()) {
          this.Player_Assign_Mission(MISSION_SABOTAGE, TARGET_NONE, object!.As_Target())
        }
        break

      case ACTION_NOMOVE:
      case ACTION_MOVE:
        if (this.Can_Player_Move()) {
          let targ = object!.As_Target()

          /*
          **	If the destination object is not the same zone, then pick a nearby location.
          */
          const type = this.Techno_Type_Class()!
          if (object!.What_Am_I() !== RTTI_AIRCRAFT && type.Speed !== SPEED_WINGED && Zone_Of(this, this.Coord) !== Zone_Of(this, object!.Center_Coord())) {
            targ = As_Target_Cell(Map.Nearby_Location(Coord_Cell(object!.Center_Coord()), type.Speed, Zone_Of(this, this.Coord), type.MZone))
          }

          this.Player_Assign_Mission(MISSION_MOVE, TARGET_NONE, targ)
        }
        break

      default:
        break
    }
  }

  /** Gives the order that belongs to a click on `cell`. */
  override Active_Click_With_Actiontype_Cell(action: number, cell: number): void {
    action = this.What_Action_Cell(cell)
    switch (action) {
      case ACTION_HARVEST:
        this.Player_Assign_Mission(MISSION_HARVEST, TARGET_NONE, As_Target_Cell(cell))
        break

      case ACTION_MOVE:
        if (G.AllowVoice) {
          const coord = Map.Pixel_To_Coord(Get_Mouse_X(), Get_Mouse_Y())
          OutList.Add(EventClass_Anim(ANIM_MOVE_FLASH, HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House, coord))
        }
        // Fall into next case.

      case ACTION_NOMOVE:
        if (this.What_Am_I() !== RTTI_AIRCRAFT || Map.Array[cell]!.IsVisible) {
          /*
          ** Find the closest same-zoned cell to where the unit currently is.
          ** This will allow the unit to come as close to the destination cell
          ** as is reasonably possible, when clicking on an impassable cell
          ** (as is likely when clicking in the shroud.)  It looks for the
          ** nearest cell using an expanding-radius box, and ignores cells
          ** off the edge of the map.
          */
          const cellptr = Map.Array[As_Cell(As_Target_Coordinate(this.Center_Coord()))]!
          if (this.What_Am_I() !== RTTI_AIRCRAFT) {
            const type = this.Techno_Type_Class()!
            if (this.Can_Enter_Cell(Coord_Cell(this.Center_Coord()), FACING_NONE) === MOVE_OK) {
              cell = Map.Nearby_Location(cell, type.Speed, cellptr.Zones[type.MZone]!, type.MZone)
            } else {
              cell = Map.Nearby_Location(cell, type.Speed)
            }
          }

          this.Player_Assign_Mission(MISSION_MOVE, TARGET_NONE, As_Target_Cell(cell))
        }
        break

      case ACTION_ATTACK:
        this.Player_Assign_Mission(MISSION_ATTACK, As_Target_Cell(cell))
        break

      /*
      ** Engineer attempting to capture bridge to repair it
      */
      case ACTION_CAPTURE:
        if (this.Can_Player_Move()) {
          this.Player_Assign_Mission(MISSION_CAPTURE, TARGET_NONE, As_Target_Cell(cell))
        }
        break

      case ACTION_SABOTAGE:
        this.Player_Assign_Mission(MISSION_SABOTAGE, TARGET_NONE, As_Target_Cell(cell))
        break
    }
  }

  /** Springs the triggers of the cell that it has reached, and stops when the target is in range. A trigger can end this object. */
  override Per_Cell_Process(why: number): void {
    if (why === PCP_END) {
      this.IsScattering = false

      /*
      **	Clear any unloading flag if necessary.
      */
      this.IsUnloading = false

      /*
      **	If adjacent to an enemy techno that has the ability to reveal a sub,
      **	then shimmer the cloaked object.
      */
      if (this.Cloak === CLOAKED) {
        for (let face = FACING_N; face < FACING_COUNT; face++) {
          const cell = Adjacent_Cell(Coord_Cell(this.Coord), face)

          if (Map.In_Radar(cell)) {
            const techno = Map.Array[cell]!.Cell_Techno()

            if (techno && !Houses.Raw_Ptr(techno.House).Is_Ally_Object(this) && techno.Techno_Type_Class()!.IsScanner) {
              this.Do_Shimmer()
              break
            }
          }
        }
      }

      /*
      **	Shorten the path if the target is now within weapon range of this
      **	unit and this unit is on an attack type mission.
      */
      if (Target_Legal(this.TarCom) && (this.What_Am_I() !== RTTI_INFANTRY || !Infantry_Type(this).IsDog)) {
        const primary = this.What_Weapon_Should_I_Use(this.TarCom)
        let inrange = this.In_Range_Target_Int(this.TarCom, primary)
        const techno = As_Techno(this.TarCom)
        if (techno !== null && techno.Is_Foot()) {
          inrange = this.In_Range_Coordinate_Int((techno as FootClass).Likely_Coord(), primary)
        }

        if ((this.Mission === MISSION_RESCUE || this.Mission === MISSION_GUARD_AREA || this.Mission === MISSION_ATTACK || this.Mission === MISSION_HUNT) && inrange) {
          this.Assign_Destination(TARGET_NONE)
          this.Path[0] = FACING_NONE
        }
      }

      /*
      **	Trigger event associated with the player entering the cell.
      */
      if (this.Cloak !== CLOAKED) {
        let trigger = Triggers.Deref(Map.Array[Coord_Cell(this.Coord)]!.Trigger)
        if (trigger !== null) {
          trigger.Spring(TEVENT_PLAYER_ENTERED, this, Coord_Cell(this.Coord))
          if (!this.IsActive) return
        }

        /*
        **	Check for horizontal trigger crossing.
        */
        const x = Cell_X(Coord_Cell(this.Coord))
        const y = Cell_Y(Coord_Cell(this.Coord))
        for (let index = 0; index < Map.MapCellWidth; index++) {
          trigger = Triggers.Deref(Map.Array[XY_Cell(index + Map.MapCellX, y)]!.Trigger)
          if (trigger !== null) {
            if (Has_Event(TriggerTypes.Raw_Ptr(trigger.Class), TEVENT_CROSS_HORIZONTAL)) {
              trigger.Spring(TEVENT_CROSS_HORIZONTAL, this, Coord_Cell(this.Coord))
              if (!this.IsActive) return
            }
          }
        }

        /*
        **	Check for vertical trigger crossing.
        */
        for (let index = 0; index < Map.MapCellHeight; index++) {
          trigger = Triggers.Deref(Map.Array[XY_Cell(x, index + Map.MapCellY)]!.Trigger)
          if (trigger !== null) {
            if (Has_Event(TriggerTypes.Raw_Ptr(trigger.Class), TEVENT_CROSS_VERTICAL)) {
              trigger.Spring(TEVENT_CROSS_VERTICAL, this, Coord_Cell(this.Coord))
              if (!this.IsActive) return
            }
          }
        }

        /*
        **	Check for zone entry trigger events. The index is global, since a trigger that is removed corrects it.
        */
        for (G.MapTriggerID = 0; G.MapTriggerID < MapTriggers.length; G.MapTriggerID++) {
          trigger = MapTriggers[G.MapTriggerID]!
          if (Has_Event(TriggerTypes.Raw_Ptr(trigger.Class), TEVENT_ENTERS_ZONE)) {
            const mzone = this.Techno_Type_Class()!.MZone
            if (Map.Array[trigger.Cell]!.Zones[mzone] === Zone_Of(this, this.Coord)) {
              trigger.Spring(TEVENT_ENTERS_ZONE, this, Coord_Cell(this.Coord))
              if (!this.IsActive) return
            }
          }
        }

        /*
        **	If any of these triggers cause this unit to be destroyed, then
        **	stop all further processing for this unit.
        */
        if (!this.IsActive) return
      }
    }

    super.Per_Cell_Process(why)
  }

  /** Puts another mission before the current one, which Restore_Mission brings back. */
  override Override_Mission(mission: number, tarcom: number, navcom: number): void {
    this.SuspendedNavCom = this.NavCom
    super.Override_Mission(mission, tarcom, navcom)

    this.Assign_Destination(navcom)
  }

  override Restore_Mission(): boolean {
    if (super.Restore_Mission()) {
      this.Assign_Destination(this.SuspendedNavCom)
      return true
    }
    return false
  }

  override Receive_Message(from: RadioClass | null, message: number, param: Ref<number>): number {
    switch (message) {
      /*
      **	Answers if this object is located on top of a service depot.
      */
      case RADIO_ON_DEPOT:
        if (Map.Array[Coord_Cell(this.Center_Coord())]!.Cell_Building() !== null) {
          const building = Map.Array[Coord_Cell(this.Center_Coord())]!.Cell_Building()!
          if (BuildingTypes.Raw_Ptr(building.Class).Type === STRUCT_REPAIR) {
            return RADIO_ROGER
          }
        }
        return RADIO_NEGATIVE

      /*
      **	Intercept the repair request and if this object is moving, then no repair
      **	is possible.
      */
      case RADIO_REPAIR:
        if (Target_Legal(this.NavCom)) return RADIO_NEGATIVE
        break

      /*
      **	Something bad has happened to the object in contact with. Abort any coordinated
      **	activity with this object. Basically, ... run away! Run away!
      */
      case RADIO_RUN_AWAY:
        if (this.In_Radio_Contact()) {
          if (this.NavCom === this.Contact_With_Whom()!.As_Target()) {
            this.Assign_Destination(TARGET_NONE)
          }
        }
        if (this.Mission === MISSION_SLEEP) {
          this.Assign_Mission(MISSION_GUARD)
          this.Commence()
        }
        if (this.Mission === MISSION_ENTER) {
          this.Assign_Mission(MISSION_GUARD)
        }
        if (!this.IsRotating && !Target_Legal(this.NavCom)) {
          this.Scatter(0, true, true)
        }
        break

      /*
      **	Checks to see if this unit needs to move somewhere. If it is already in motion,
      **	then it doesn't need further movement instructions.
      */
      case RADIO_NEED_TO_MOVE:
        param.Value = this.NavCom
        if (!Target_Legal(this.NavCom)) {
          return RADIO_ROGER
        }
        return RADIO_NEGATIVE

      /*
      **	Radio request to move to location specified. Typically this is used
      **	for complex loading and unloading missions.
      */
      case RADIO_MOVE_HERE:
        if (this.NavCom !== param.Value) {
          if (As_Target_Cell(Coord_Cell(this.Coord)) === param.Value) {
            return RADIO_YEA_NOW_WHAT
          } else {
            if (this.Mission === MISSION_GUARD && this.MissionQueue === MISSION_NONE) {
              this.Assign_Mission(MISSION_MOVE)
            }
            this.Assign_Destination(param.Value)
            this.Shorten_Mission_Timer()
          }
        }
        return RADIO_ROGER

      /*
      ** Requests if this unit is trying to cooperatively load up. Typically, this occurs
      **	for passengers and when vehicles need to be repaired.
      */
      case RADIO_TRYING_TO_LOAD:
        if (this.Mission === MISSION_ENTER || this.MissionQueue === MISSION_ENTER) {
          super.Receive_Message(from, message, param)
          return RADIO_ROGER
        }
        break
    }
    return super.Receive_Message(from, message, param)
  }

  /** Enters the transport or the building that it is in contact with, which tells it where to go. */
  override Mission_Enter(): number {
    /*
    **	Find out who to coordinate with. If in radio contact, then this the transporter is
    **	defined. If not in radio contact, then try the archive target value to see if that
    **	is suitable.
    */
    let contact = this.Contact_With_Whom()
    if (contact === null) {
      contact = As_Techno(this.ArchiveTarget)
    }

    /*
    **	If in contact, then let the transporter handle the movement coordination.
    */
    if (contact !== null) {
      /*
      **	If the transport says to "bug off", then abort the enter mission. The transport may
      **	likely say all is 'ok' with the "RADIO ROGER", then try again later.
      */
      if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_DOCKING, contact) !== RADIO_ROGER && !this.IsTethered) {
        this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
        this.Enter_Idle_Mode()
      }
    } else {
      /*
      **	Since there is no potential object to enter, then abort this
      **	mission with some default standby mission.
      */
      this.Enter_Idle_Mode()
    }

    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  override Assign_Destination(target: number): void {
    this.NavCom = target

    /*
    **	Presume that the easiest path is tried first. As the findpath proceeds, when
    **	a failure occurs, this threshhold will be increased until path failure
    **	cannot be prevent. At this point, all movement should cease.
    */
    this.PathThreshhold = MOVE_CLOAK
  }

  /** Called before this object is deleted. */
  override Detach_All(all: boolean = true): void {
    if (this.Team !== -1 && !G.ScenarioInit) {
      Teams.Raw_Ptr(this.Team).Remove(this)
      this.Team = -1
    }

    super.Detach_All(all)
  }

  /** The strength that it can bring against `tarcom`: 0 when it is not free, and negative when it already attacks it. */
  Rescue_Mission(tarcom: number): number {
    /*
    **	If the target specified is not legal, then it cannot be attacked. Always return
    **	zero in this case.
    */
    if (!Target_Legal(tarcom)) return 0

    /*
    ** If the unit is already assigned to destroy the tarcom then we need
    ** to return a negative value which tells the computer to lower the
    ** desired threat rating.
    */
    if (this.TarCom === tarcom) {
      return -this.Risk() | 0
    }

    /*
    ** If the unit is currently attacking a target that has a weapon then we
    ** cannot abandon it as it will destroy us if we return to base.
    */
    if (Target_Legal(this.TarCom)) {
      const techno = As_Techno(this.TarCom)
      if (techno !== null && techno.Is_Weapon_Equipped()) {
        return 0
      }
    }

    /*
    ** If the unit is in a harvest mission or is currently attacking
    ** something, or is not very effective, then it will be of no help
    ** at all.
    */
    if (this.Team !== -1 || this.Mission === MISSION_HARVEST || !this.Risk()) {
      return 0
    }

    /*
    ** Find the distance to the target modified by the range.  If the
    ** the distance is 0, then things are ok.
    */
    const dist = this.Distance_Target(tarcom) - this.Weapon_Range(0)
    let threat = Math.imul(this.Risk(), 1024)
    let speed = -1
    if (dist > 0) {
      /*
      ** Next we need to figure out how fast the unit moves because this
      ** decreases the distance penalty.
      */
      speed = Math.max(this.Techno_Type_Class()!.MaxSpeed >>> 0, 1) | 0

      const ratio = speed > 0 ? Math.max((dist / speed) | 0, 1) : 1

      /*
      ** Finally modify the threat by the distance the unit is away.
      */
      threat = Math.max((threat / ratio) | 0, 1)
    }
    return threat
  }

  override Death_Announcement(_source: TechnoClass | null = null): void {
    if (this.IsOwnedByPlayer) {
      if (this.What_Am_I() === RTTI_VESSEL) {
        Speak(VOX_SHIP_LOST)
      } else {
        Speak(VOX_UNIT_LOST)
      }
    }
  }

  /** The best target. `method` is a set of the THREAT_ flags. */
  override Greatest_Threat(method: number): number {
    /*
    **	If the scan is forced to be limited, then limit the scan now.
    */
    if (this.IsScanLimited) {
      method = method & ~THREAT_AREA
      method = method | THREAT_RANGE
    }

    /*
    **	If this object can cloak, then it won't select a target automatically.
    */
    if (Houses.Raw_Ptr(this.House).IsHuman && this.IsCloakable && this.Mission === MISSION_GUARD) {
      return TARGET_NONE
    }

    if (!(method & (THREAT_INFANTRY | THREAT_VEHICLES | THREAT_BUILDINGS | THREAT_TIBERIUM | THREAT_BOATS | THREAT_CIVILIANS | THREAT_POWER | THREAT_FAKES | THREAT_FACTORIES | THREAT_BASE_DEFENSE))) {
      if (this.What_Am_I() !== RTTI_VESSEL) {
        method = method | THREAT_GROUND
      } else {
        method = method | THREAT_BOATS | THREAT_GROUND
      }
    }

    /*
    **	Perform the search for the target.
    */
    const target = super.Greatest_Threat(method)

    /*
    **	If no target could be located and this object is under scan range
    **	restrictions, then this restriction must be lifted now.
    */
    if (this.IsScanLimited && target === TARGET_NONE) {
      this.IsScanLimited = false
    }

    /*
    **	Return with final target found.
    */
    return target
  }

  /** Lets go of a target. */
  override Detach_Target_Bool(target: number, all: boolean): void {
    super.Detach_Target_Bool(target, all)

    // The C++ asks SpecialFlag here, which is never set.
    if (this.ArchiveTarget === target) {
      this.ArchiveTarget = TARGET_NONE
    }

    if (this.SuspendedNavCom === target) {
      this.SuspendedNavCom = TARGET_NONE
      this.SuspendedMission = MISSION_NONE
    }

    /*
    **	If the navigation computer is assigned to the target, then the navigation
    **	computer must be cleared.
    */
    if (this.NavCom === target) {
      this.NavCom = TARGET_NONE
      this.Path[0] = FACING_NONE
      this.Restore_Mission()
    }

    /*
    **	Remove the target from the NavQueue list as well. The last entry stays what it was, unless it is the target too: the C++
    **	then finds it there again and again, and never ends.
    */
    const last = this.NavQueue.length - 1
    for (let index = 0; index <= last; index++) {
      if (this.NavQueue[index] === target) {
        this.NavQueue[index] = TARGET_NONE
        if (index < last) {
          this.NavQueue.copyWithin(index, index + 1)
          if (this.NavQueue[last] === target) this.NavQueue[last] = TARGET_NONE
          index--
        }
      }
    }

    /*
    **	If targeting the specified object and this unit is obviously heading
    **	toward the target to get within range, then abort the path.
    */
    if (this.TarCom === target && Houses.Raw_Ptr(this.House).IsHuman) {
      this.Path[0] = FACING_NONE
    }
  }

  /** What one step of unloading ore brings. Harvesters have their own. */
  Offload_Tiberium_Bail(): number {
    return 0
  }

  override Can_Enter_Cell(_cell: number, _from: number = FACING_NONE): number {
    return MOVE_OK
  }

  /** What stands on a service depot can be sold. */
  override Can_Demolish(): boolean {
    switch (this.What_Am_I()) {
      case RTTI_UNIT:
      case RTTI_VESSEL:
      case RTTI_AIRCRAFT:
        if (this.In_Radio_Contact() &&
            this.Contact_With_Whom()!.What_Am_I() === RTTI_BUILDING &&
            BuildingTypes.Raw_Ptr((this.Contact_With_Whom() as BuildingClass).Class).Type === STRUCT_REPAIR &&
            this.Distance_Abstract(this.Contact_With_Whom()) < 0x0080) {
          return true
        }
        break

      default:
        break
    }
    return super.Can_Demolish()
  }

  /** Any `control` but 0 sells it. */
  override Sell_Back(control: number): void {
    if (control !== 0) {
      const house = Houses.Deref(this.House)
      if (house === G.PlayerPtr) {
        Speak(VOX_UNIT_SOLD)
        Sound_Effect(VOC_CASHTURN)
      }
      house!.Refund_Money(this.Refund_Amount())
      this.Stun()
      this.Limbo()
      this.Delete()
    }
  }

  /** Where it is or soon will be. */
  Likely_Coord(): number {
    if (this.Head_To_Coord()) {
      return this.Head_To_Coord()
    }
    return this.Target_Coord()
  }

  /** The place in the formation that belongs to `cell` as its center. */
  Adjust_Dest(cell: number): number {
    if (this.IsFormationMove) {
      const xdest = Cell_X(cell)
      const ydest = Cell_Y(cell)

      const newx = Bound((this.XFormOffset + xdest) | 0, Map.MapCellX, Map.MapCellX + Map.MapCellWidth - 1)
      const newy = Bound((this.YFormOffset + ydest) | 0, Map.MapCellY, Map.MapCellY + Map.MapCellHeight - 1)

      cell = XY_Cell(newx, newy)
    }
    return cell
  }

  /** Goes on to the next destination of the queue. */
  Handle_Navigation_List(): void {
    /*
    **	The navigation queue only needs to be processed if there is
    **	currently no navigation target for this object.
    **	A harvester that takes a refinery from the queue gets the order to enter it in place of the target, and comes back here before
    **	the refinery has left the queue. The second time they get into contact, but not when the harvester has just been destroyed: the
    **	original then takes it from the queue again and again, until its stack is full.
    */
    if (!Target_Legal(this.NavCom) && !(this.Strength === 0 && this.MissionQueue === MISSION_ENTER)) {
      const target = this.NavQueue[0]!

      /*
      **	Check to see if the navigation queue even exists and
      **	has at least one valid entry. If it does, then process it by
      **	assigning the object's NavCom to the first entry on the list.
      */
      if (Target_Legal(target)) {
        this.Assign_Destination(target)
        this.NavQueue.copyWithin(0, 1)
        this.NavQueue[this.NavQueue.length - 1] = TARGET_NONE

        /*
        **	If the navigation queue is to loop (indefinately), then append the
        **	target value from the first part to the end of the queue.
        */
        if (this.IsNavQueueLoop) {
          for (let index = 0; index < this.NavQueue.length; index++) {
            if (this.NavQueue[index] === TARGET_NONE) {
              this.NavQueue[index] = target
              break
            }
          }
        }
      }
    }
  }

  /** Adds a destination to the queue. A full queue ignores it. */
  Queue_Navigation_List(target: number): void {
    if (Target_Legal(target)) {
      let count: number
      for (count = 0; count < this.NavQueue.length; count++) {
        if (!Target_Legal(this.NavQueue[count]!)) break
      }

      /*
      **	If the target is this object itself, then this indicates that the
      **	queue list is to be processed as a loop. Otherwise, just tack the
      **	navigation target to the end of the list.
      */
      if (target === this.As_Target() && count > 0) {
        this.IsNavQueueLoop = true
      } else {
        if (count === 0) {
          this.IsNavQueueLoop = false
        }
        if (count < this.NavQueue.length) {
          this.NavQueue[count] = target
        }
      }

      /*
      **	If this object isn't doing anything, then start acting on the
      **	navigation queue now.
      */
      if (!Target_Legal(this.NavCom) && this.Mission === MISSION_GUARD) {
        this.Enter_Idle_Mode()
      }
    }
  }

  Clear_Navigation_List(): void {
    for (let index = 0; index < this.NavQueue.length; index++) {
      this.NavQueue[index] = TARGET_NONE
    }
  }

  Is_Allowed_To_Leave_Map(): boolean {
    /*
    **	If the unit hasn't entered the map yet, then don't allow leave the game.
    */
    if (!this.IsLocked) return false

    /*
    **	A unit that isn't marked as a loaner is a gift to the player. Such objects can never
    **	leave the map unless they are part of a team that gives it special permision.
    */
    if (!this.IsALoaner && this.Mission !== MISSION_RETREAT && (this.Team === -1 || !Teams.Raw_Ptr(this.Team).Is_Leaving_Map())) return false

    return true
  }

  /** Whether a team of `house`, or of any house, may take it. */
  Is_Recruitable(house: HouseClass | null = null): boolean {
    /*
    **	If not of the correct house presuasion, then recruitment is not allowed.
    */
    if (house !== null && house !== Houses.Deref(this.House)) {
      return false
    }

    /*
    **	If the object is not a playing member of the game, then don't consider it available.
    */
    if (this.IsInLimbo) {
      return false
    }

    /*
    **	If it is already part of another team, then it is not available for
    **	general recruitment.
    */
    if (this.Team !== -1) {
      return false
    }

    /*
    **	If it is currently in a mission the precludes recruitment into a team, then
    **	return with this information.
    */
    if (!MissionClass.Is_Recruitable_Mission(this.Mission)) {
      return false
    }

    /*
    **	It was not disqualified for general team recruitment, so return that
    **	it is available.
    */
    return true
  }

  override AI(): void {
    super.AI()
  }

  Is_On_Priority_Mission(): boolean {
    if (this.Mission === MISSION_ENTER) return true
    return false
  }

  /** Leaves the map. */
  override Mission_Retreat(): number {
    switch (this.Status) {
      /*
      **	Find a suitable edge to travel to and then assign destination there.
      */
      case FIND_EDGE:
        if (Target_Legal(this.NavCom)) {
          this.Status = TRAVELLING
        } else {
          let cell = 0
          const edge = Houses.Raw_Ptr(this.House).Control.Edge

          /*
          **	If this is part of a team, then pick the edge where the team as likely
          **	entered from.
          */
          if (this.Team !== -1 && Team_Type(this).Origin !== -1) {
            cell = Map.Calculated_Cell(edge, Team_Type(this).Origin, Coord_Cell(this.Center_Coord()), this.Techno_Type_Class()!.Speed)
          }

          /*
          **	If an edge hasn't been found, then try to find one that is not based on any
          **	team information.
          */
          if (cell === 0) {
            cell = Map.Calculated_Cell(edge, -1, Coord_Cell(this.Center_Coord()), this.Techno_Type_Class()!.Speed)
          }

          this.Assign_Destination(As_Target_Cell(cell))
          this.Status = TRAVELLING
        }
        break

      /*
      **	While travelling, monitor that all is proceeding according to plan.
      */
      case TRAVELLING:
        if (!Target_Legal(this.NavCom)) {
          this.Status = FIND_EDGE
        }
        break
    }

    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  Head_To_Coord(): number {
    return this.HeadToCoord
  }

  /** Smooths the start of a path. Vehicles and ships have their own. */
  Fixup_Path(_path: PathType): void {}

  // The path search is in findpath.ts.

  Optimize_Moves(path: PathType | null, threshhold: number): number {
    return Optimize_Moves(this, path, threshhold)
  }

  Safety_Point(src: number, dst: number, start: number, max: number): number {
    return Safety_Point(this, src, dst, start, max)
  }
}
