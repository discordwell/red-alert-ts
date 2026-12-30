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

// Translated to TypeScript and changed: DRIVE.CPP and its header.

import {
  Adjacent_Cell, Adjacent_Coord, As_Building, As_Cell, As_Target_Cell, BuildingTypes, CDTimerClass, CONQUER_PATH_MAX, Cell_Coord, Coord_Cell, Coord_X, Coord_Y,
  DIR_E, DIR_N, DIR_NE, DIR_NW, DIR_S, DIR_SE, DIR_SW, DIR_SW_X1, DIR_SW_X2, DIR_W, Dir_Facing, Direction8, FACING_COUNT, FACING_N, FACING_NE, FACING_NONE,
  Facing_Dir, FootClass, G, Ground, HOUSE_NONE, HouseClass, Houses, Int_Times_Fixed, Is_Target_Infantry, Is_Target_Unit, Is_Target_Vessel, Lepton_To_Cell,
  MARK_CHANGE_REDRAW, MARK_DOWN, MARK_UP, MISSION_ATTACK, MISSION_ENTER, MISSION_GUARD, MISSION_GUARD_AREA, MISSION_HARVEST, MISSION_MOVE, MISSION_NONE,
  MISSION_UNLOAD, MOVE_CLOAK, MOVE_DESTROYABLE, MOVE_MOVING_BLOCK, MOVE_NO, MOVE_OK, MOVE_TEMP, MPH_LIGHT_SPEED, Map, MissionControl, OVERLAY_NONE,
  OverlayTypeClass, PCP_DURING, PCP_END, PCP_ROTATION, PIXEL_LEPTON_W, RADIO_HELLO, RADIO_OVER_OUT, RADIO_ROGER, RTTI_UNIT, RTTI_VESSEL, Random_Pick, Rule,
  STRUCT_REFINERY, Sim_Random_Pick, Sound_Effect, TARGET_NONE, Target_Legal, Teams, UNIT_CHRONOTANK, UnitTypes, VOC_ACKNOWL, VOC_AFFIRM, VOC_AWAIT,
  VOC_REPORT, VOC_SCOLD, VOC_VEHIC, VOC_YESSIR, XYP_Coord, XY_Coord, fixed,
  type COORDINATE, type PathType, type Ref, type UnitClass, type UnitTypeClass,
} from './all.ts'

export const DriveClass_BACKUP_INTO_REFINERY = 64 // Track to backup into refinery.
export const DriveClass_OUT_OF_REFINERY = 65 // Track to leave refinery.
export const DriveClass_OUT_OF_WEAPON_FACTORY = 66 // Track to leave weapons factory.

/** 0 to 255, clockwise from north. */
type DirType = number

/*
**	Smooth turning tracks are controlled by this structure and these
**	processing bits.
*/
const F_ = 0x00 // No translation necessary?
const F_T = 0x01 // Transpose X and Y components?
const F_X = 0x02 // Reverse X component sign?
const F_Y = 0x04 // Reverse Y component sign?
const F_D = 0x08 // Two cell consumption?

interface TurnTrackType {
  readonly Track: number // Which track to use.
  readonly StartTrack: number // Track when starting from stand-still.
  readonly Facing: DirType // Facing when track has been completed.
  readonly Flag: number // List processing flag bits.
}

type TrackType = readonly [
  Offset: COORDINATE, // Offset to origin coordinate.
  Facing: DirType, // Facing (primary track).
]

interface RawTrackType {
  readonly Track: readonly TrackType[] // Track list.
  readonly Jump: number // Index where track jumping is allowed.
  readonly Entry: number // Entry point if jumping to this track.
  readonly Cell: number // Per cell process should occur at this index.
}

/** FootClass::PATH_RETRY: how often a path is looked for before the object gives up. */
const PATH_RETRY = 10

/** CellClass::Flag.Occupy.Vehicle: reserved for vehicle occupation. */
const OCCUPY_VEHICLE = 0x20

/** How vehicles and ships move. UnitClass and VesselClass are its only heirs. */
export class DriveClass extends FootClass {
  IsHarvesting: boolean = false
  IsMoebius: boolean = false
  MoebiusCountDown: CDTimerClass = new CDTimerClass()
  MoebiusCell: number = 0
  IsTurretLockedDown: boolean = false
  IsOnShortTrack: boolean = false
  SpeedAccum: number = 0
  TrackNumber: number = 0
  TrackIndex: number = 0

  override Response_Select(): void {
    const _response = [VOC_VEHIC, VOC_REPORT, VOC_YESSIR, VOC_YESSIR, VOC_YESSIR, VOC_AWAIT]
    const response = _response[Sim_Random_Pick(0, _response.length - 1)]!
    if (G.AllowVoice) {
      Sound_Effect(response, fixed(1), -(this.ID + 1))
    }
  }

  override Response_Move(): void {
    const _response = [VOC_ACKNOWL, VOC_AFFIRM]
    const response = _response[Sim_Random_Pick(0, _response.length - 1)]!
    if (G.AllowVoice) {
      Sound_Effect(response, fixed(1), -(this.ID + 1))
    }
  }

  override Response_Attack(): void {
    const _response = [VOC_AFFIRM, VOC_ACKNOWL]
    const response = _response[Sim_Random_Pick(0, _response.length - 1)]!
    if (G.AllowVoice) {
      Sound_Effect(response, fixed(1), -(this.ID + 1))
    }
  }

  /** Travels to a nearby cell, roughly away from the threat. */
  override Scatter(threat: number, forced = false, nokidding = false): void {
    /*
    **	Certain missions prevent scattering regardless of whether it would be
    **	a good idea or not. For an object without a mission yet (-1) the C++ reads
    **	what lies before the table, and that is 0.
    */
    if (MissionControl[this.Mission]?.IsParalyzed) return

    if (
      (this.What_Am_I() !== RTTI_UNIT || !(this as DriveClass as UnitClass).IsDumping) &&
      (!Target_Legal(this.NavCom) || (nokidding && !this.IsRotating))
    ) {
      if (!Target_Legal(this.TarCom) || forced || Random_Pick(1, 4) === 1) {
        let toface: number
        if (threat !== 0) {
          toface = Dir_Facing(Direction8(threat, this.Coord))
          toface = (toface + Random_Pick(0, 2) - 1) & 0x07
        } else {
          toface = Dir_Facing(this.PrimaryFacing.Current())
          toface = (toface + Random_Pick(0, 2) - 1) & 0x07
        }

        for (let face = FACING_N; face < FACING_COUNT; face++) {
          const newface = (toface + face) & 0x07
          const newcell = Adjacent_Cell(Coord_Cell(this.Coord), newface)

          if (Map.In_Radar(newcell) && this.Can_Enter_Cell(newcell) === MOVE_OK) {
            this.Assign_Destination(As_Target_Cell(newcell))
            // It sets out at once, and dies if there is a crate that blows up. The original crashes in all these places, since a deleted object has no virtual functions.
            if (!this.IsActive) return
          }
        }
      }
    }
  }

  override Limbo(): boolean {
    if (!this.IsInLimbo) {
      this.Stop_Driver()
      this.TrackNumber = -1
    }
    return super.Limbo()
  }

  /** Removes the reservation of the cells ahead. */
  override Stop_Driver(): boolean {
    /*
    ** We only need to do something if the vehicle is actually going
    ** somewhere.
    */
    if (this.Head_To_Coord()) {
      /*
      ** Safe off whether the vehicle is down or not so we know whether
      ** we have to put it back down.
      */
      const temp = this.IsDown

      /*
      ** If the vehicle is down, pick it up so it doesn't interfere with
      ** our flags.
      */
      if (temp) {
        this.Mark(MARK_UP)
      }

      /*
      ** Call the drive class function which will let us release the
      ** reserved track.
      */
      this.Mark_Track(this.Head_To_Coord(), MARK_UP)

      /*
      ** If it was down it should be down when we are done.
      */
      if (temp) {
        this.Mark(MARK_DOWN)
      }
    }
    return super.Stop_Driver()
  }

  Do_Turn(dir: DirType): void {
    if (dir !== this.PrimaryFacing.Current()) {
      this.PrimaryFacing.Set_Desired(dir)
    }
  }

  /** Puts the object into the cell, or as close to it as possible if that is blocked. */
  Teleport_To(cell: number): boolean {
    /*
    **	All cargo gets destroyed.
    */
    if (Rule.IsChronoKill) {
      this.Kill_Cargo(null)
    }

    this.Stop_Driver()
    this.Force_Track(-1, 0)
    this.PrimaryFacing.Set_Current(this.PrimaryFacing.Desired())
    this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
    this.Assign_Destination(TARGET_NONE)
    this.Assign_Target(TARGET_NONE)
    this.Assign_Mission(MISSION_NONE)
    this.Commence()
    this.Mark(MARK_UP)

    /*
    **	A teleported unit will drop the flag right where it's at.
    */
    if (this.What_Am_I() === RTTI_UNIT && (this as DriveClass as UnitClass).Flagged !== HOUSE_NONE) {
      HouseClass.As_Pointer((this as DriveClass as UnitClass).Flagged)!.Flag_Attach_Cell_Bool(Coord_Cell(this.Coord))
    }

    if (this.Can_Enter_Cell(cell) !== MOVE_OK) {
      cell = Map.Nearby_Location(cell, this.Techno_Type_Class()!.Speed)
    }
    this.Coord = Cell_Coord(cell)
    this.Mark(MARK_DOWN)
    return true
  }

  /** Starts on a track outside the normal movement system, such as a vehicle that leaves the factory. */
  Force_Track(track: number, coord: COORDINATE): void {
    this.TrackNumber = track
    this.TrackIndex = 0
    if (coord !== 0) {
      this.Start_Driver({ Value: coord })
    }
  }

  Construct_Drive(rtti: number, id: number, house: number): void {
    this.Construct_Foot(rtti, id, house)
    this.IsMoebius = false
    this.IsHarvesting = false
    this.IsTurretLockedDown = false
    this.IsOnShortTrack = false
    this.SpeedAccum = 0
    this.MoebiusCountDown.Set(0)
    this.MoebiusCell = 0
    this.TrackNumber = -1
    this.TrackIndex = 0
  }

  Destruct_Drive(): void {
    this.Destruct_Foot()
  }

  /** The coordinate for an offset of the current track. Turns `dir` as the track is turned. */
  Smooth_Turn(adj: COORDINATE, dir: Ref<DirType>): COORDINATE {
    let workdir = dir.Value
    const flags = TrackControl[this.TrackNumber]!.Flag

    let x = Coord_X(adj)
    let y = Coord_Y(adj)

    if (flags & F_T) {
      const temp = x
      x = y
      y = temp
      workdir = (DIR_W - workdir) & 0xFF
    }

    if (flags & F_X) {
      x = -x
      workdir = -workdir & 0xFF
    }

    if (flags & F_Y) {
      y = -y
      workdir = (DIR_S - workdir) & 0xFF
    }

    dir.Value = workdir

    return XY_Coord(Coord_X(this.Head_To_Coord()) + x, Coord_Y(this.Head_To_Coord()) + y)
  }

  override Assign_Destination(target: number): void {
    /*
    **	Abort early if there is anything wrong with the parameters
    **	or the unit already is assigned the specified destination.
    */
    if (target === this.NavCom) return

    /*
    **	For harvesting type vehicles, it might go into a dock and unload procedure
    **	when the harvester is full and an empty refinery is selected as a target.
    */
    const b = As_Building(target)

    /*
    **	If the player clicked on refinery but it is not busy, then assign
    **	it to unload at the refinery.
    */
    if (
      b !== null && BuildingTypes.Raw_Ptr(b.Class).Type === STRUCT_REFINERY && this.What_Am_I() === RTTI_UNIT &&
      (this.Techno_Type_Class() as UnitTypeClass).IsToHarvest
    ) {
      if (this.Contact_With_Whom() !== b && !b.In_Radio_Contact()) {
        /*
        **	Establish radio contact protocol. If the facility responds correctly,
        **	then remain in radio contact and proceed toward the desired destination.
        */
        if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, b) === RADIO_ROGER) {
          if (this.Mission !== MISSION_ENTER && this.Mission !== MISSION_HARVEST) {
            this.Assign_Mission(MISSION_ENTER)
            target = TARGET_NONE
          }
        }
      }
    }

    /*
    **	Set the unit's navigation computer.
    */
    super.Assign_Destination(target)

    this.Path[0] = FACING_NONE // Force recalculation of path.
    if (!this.IsDriving && this.Mission !== MISSION_UNLOAD) {
      this.Start_Of_Move()
    }
  }

  /** Moves along the track. Returns whether it should be called again. */
  While_Moving(): boolean {
    /*
    **	Perform quick legality checks.
    */
    if (!this.IsDriving || this.TrackNumber === -1 || (this.IsRotating && !this.Techno_Type_Class()!.IsTurretEquipped)) {
      this.SpeedAccum = 0 // Kludge?  No speed should accumulate if movement is on hold.
      return false
    }

    /*
    **	If enough movement has accumulated so that the unit can
    **	visibly move on the map, then process accordingly.
    ** Slow the unit down if he's carrying a flag.
    */
    let maxspeed = Math.min(
      Int_Times_Fixed(Int_Times_Fixed(this.Techno_Type_Class()!.MaxSpeed, this.SpeedBias), Houses.Raw_Ptr(this.House).GroundspeedBias),
      MPH_LIGHT_SPEED,
    )
    if (this.IsFormationMove) maxspeed = this.FormationMaxSpeed

    /*
    **	The C++ takes every object for a vehicle here. In a ship, the byte of Flagged holds
    **	IsToSelfRepair and IsSelfRepairing and is never HOUSE_NONE, so all ships go at half speed.
    */
    let actual: number // Working movement addition value.
    if (this.What_Am_I() !== RTTI_UNIT || (this as DriveClass as UnitClass).Flagged !== HOUSE_NONE) {
      actual = this.SpeedAccum + Int_Times_Fixed((maxspeed / 2) | 0, fixed(this.Speed, 256))
    } else {
      actual = this.SpeedAccum + Int_Times_Fixed(maxspeed, fixed(this.Speed, 256))
    }

    if (actual > PIXEL_LEPTON_W) {
      let track = TrackControl[this.TrackNumber]!
      let tracknum = this.IsOnShortTrack ? track.StartTrack : track.Track // The track number being processed.
      let ptr = RawTracks[tracknum - 1]!.Track
      const nextface = this.Path[0]! // Next facing queued in path.

      /*
      **	Determine if there is a turn coming up. If there is
      **	a turn, then track jumping might occur.
      */
      let adj = false
      if (nextface !== FACING_NONE && Dir_Facing(track.Facing) !== nextface) {
        adj = true
      }

      /*
      **	Skip ahead the number of track steps required (limited only
      **	by track length). Set the unit to the new position and
      **	flag the unit accordingly.
      */
      this.Mark(MARK_UP)
      while (actual > PIXEL_LEPTON_W) {
        actual -= PIXEL_LEPTON_W

        const [offset, facing] = ptr[this.TrackIndex]!
        if (offset || !this.TrackIndex) {
          const dir = { Value: facing }
          this.Coord = this.Smooth_Turn(offset, dir)

          this.PrimaryFacing.Set(dir.Value)

          /*
          **	See if "per cell" processing is necessary.
          */
          if (this.TrackIndex && RawTracks[tracknum - 1]!.Cell === this.TrackIndex) {
            this.Mark(MARK_DOWN)
            this.Per_Cell_Process(PCP_DURING)
            if (!this.IsActive) {
              return false
            }
            this.Mark(MARK_UP)
          }

          /*
          **	The unit could "jump tracks". Check to see if the unit should
          **	do so.
          */
          if (nextface !== FACING_NONE && adj && RawTracks[tracknum - 1]!.Jump === this.TrackIndex && this.TrackIndex) {
            const tnum = Dir_Facing(track.Facing) * FACING_COUNT + nextface
            const newtrack = TrackControl[tnum]! // Proposed jump-to track.
            if (newtrack.Track && RawTracks[newtrack.Track - 1]!.Entry) {
              let c = this.Head_To_Coord()
              const oldspeed = this.Speed

              c = Adjacent_Coord(c, nextface)

              switch (this.Can_Enter_Cell(Coord_Cell(c), nextface)) {
                case MOVE_OK:
                  this.IsOnShortTrack = false // Shouldn't be necessary, but...
                  this.TrackNumber = tnum
                  track = newtrack

                  tracknum = track.Track
                  this.TrackIndex = RawTracks[tracknum - 1]!.Entry - 1 // Anticipate increment.
                  ptr = RawTracks[tracknum - 1]!.Track
                  adj = false

                  this.Stop_Driver()
                  this.IsDriving = true
                  this.Per_Cell_Process(PCP_END)
                  this.IsDriving = false
                  if (!this.IsActive) return false
                  if (this.Start_Driver({ Value: c })) {
                    this.Set_Speed(oldspeed)
                    this.Path.copyWithin(0, 1)
                    this.Path[CONQUER_PATH_MAX - 1] = FACING_NONE
                  } else {
                    this.Path[0] = FACING_NONE
                    this.TrackNumber = -1
                    actual = 0
                  }
                  break

                case MOVE_CLOAK:
                  Map.Array[Coord_Cell(c)]!.Shimmer()
                  break

                case MOVE_TEMP:
                  if (!Houses.Raw_Ptr(this.House).IsHuman) {
                    Map.Array[Coord_Cell(c)]!.Incoming(0, true, true)
                  }
                  break
              }
            }
          }
          this.TrackIndex++
        } else {
          actual = 0
          this.Coord = this.Head_To_Coord()
          this.Stop_Driver()
          this.TrackNumber = -1
          this.TrackIndex = 0

          /*
          **	Perform "per cell" activities.
          */
          this.Mark(MARK_DOWN)
          this.Per_Cell_Process(PCP_END)
          if (!this.IsActive) return false
          this.Mark(MARK_UP)

          break
        }
      }
      if (this.IsActive) {
        this.Mark(MARK_DOWN)
      }
    }

    /*
    **	Replace any remainder back into the unit's movement
    **	accumulator to be processed next pass.
    */
    this.SpeedAccum = actual
    return true
  }

  /** Called when the object has mostly or completely entered a cell. */
  override Per_Cell_Process(why: number): void {
    if (why === PCP_END) {
      const cell = Coord_Cell(this.Coord)

      /*
      **	Check to see if it has reached its destination. If so, then clear the NavCom
      **	regardless of the remaining path list.
      */
      if (As_Cell(this.NavCom) === cell) {
        this.IsTurretLockedDown = false
        this.NavCom = TARGET_NONE
        this.Path[0] = FACING_NONE
      }

      this.Lay_Track()
    }

    super.Per_Cell_Process(why)
  }

  /** Tries to start toward the next cell of the path. Returns whether it should be called again because the start is delayed. */
  Start_Of_Move(): boolean {
    let facing = this.Path[0]! // Direction movement will commence.

    if (!Target_Legal(this.NavCom) && facing === FACING_NONE) {
      this.IsTurretLockedDown = false
      this.Stop_Driver()
      if (this.Mission === MISSION_MOVE) {
        this.Enter_Idle_Mode()
      }
      return false // Why is it calling this routine!?!
    }

    /*
    **	Reduce the path length if the target is a unit and the
    **	range to the unit is less than the precalculated path steps.
    */
    if (facing !== FACING_NONE) {
      if (Is_Target_Vessel(this.NavCom) || Is_Target_Unit(this.NavCom) || Is_Target_Infantry(this.NavCom)) {
        const dist = Lepton_To_Cell(this.Distance_Target(this.NavCom))

        if (dist < this.Path.length) {
          this.Path[dist] = FACING_NONE
          facing = this.Path[0]! // Maybe needed.
        }
      }
    }

    /*
    **	If the path is invalid at this point, then generate one. If
    **	generating a new path fails, then abort NavCom.
    */
    if (facing === FACING_NONE) {
      /*
      **	If after a path search, there is still no valid path, then set the
      **	NavCom to null and let the script take care of assigning a new
      **	navigation target.
      */
      if (this.PathDelay.Value() !== 0) {
        return false
      }

      if (!this.Basic_Path()) {
        /*
        **	If the unit is close enough to the target then just stop
        **	driving now. This prevents the fidgeting that would occur
        **	if they mindlessly kept trying to get to the exact location
        **	desired. This is quite necessary since it is typical to move
        **	several units with the same mouse click.
        */
        if (
          !this.Is_On_Priority_Mission() && this.Distance_Target(this.NavCom) < Rule.CloseEnoughDistance &&
          (this.Mission === MISSION_MOVE || this.Mission === MISSION_GUARD_AREA)
        ) {
          this.Assign_Destination(TARGET_NONE)
          if (!this.IsActive) return false
        } else {
          /*
          **	If a basic path could not be found, but the immediate move destination is
          **	blocked by a friendly temporary blockage, then cause that blockage
          **	to scatter.
          */
          const cell = Adjacent_Cell(Coord_Cell(this.Center_Coord()), Dir_Facing(this.PrimaryFacing.Current()))
          if (Map.In_Radar(cell)) {
            const ok = this.Can_Enter_Cell(cell)
            if (ok === MOVE_TEMP) {
              const cellptr = Map.Array[cell]!
              const blockage = cellptr.Cell_Techno()
              if (blockage && Houses.Raw_Ptr(this.House).Is_Ally_Object(blockage)) {
                /*
                **	If the target can be told to get out of the way, only bother
                **	to do so if we aren't very close to the target and this
                **	object can just say "good enough" and stop here.
                */
                if (this.Distance_Target(this.NavCom) < Rule.CloseEnoughDistance && !this.In_Radio_Contact()) {
                  this.Assign_Destination(TARGET_NONE)
                  return false
                } else {
                  cellptr.Incoming(0, true, false)
                }
              }
            }
          }

          if (this.TryTryAgain > 0) {
            this.TryTryAgain--
          } else {
            this.Assign_Destination(TARGET_NONE)
            if (!this.IsActive) return false
            if (this.IsNewNavCom) Sound_Effect(VOC_SCOLD)
            this.IsNewNavCom = false
          }
        }

        /*
        **	Since the path was blocked, check to make sure that it was completely
        **	blocked. If so and it has a valid TarCom and it is out of range of the
        **	TarCom, then give this unit a range limit so that it might not pick
        **	a "can't reach" target again.
        */
        if (!Target_Legal(this.NavCom) && Target_Legal(this.TarCom) && !this.In_Range_Target_Int(this.TarCom)) {
          this.IsScanLimited = true
          if (this.Team !== -1) Teams.Raw_Ptr(this.Team).Scan_Limit()
          this.Assign_Target(TARGET_NONE)
        }

        /*
        **	Stop the movement, for now, and let the subsequent logic in later game
        **	frames resume movement as appropriate.
        */
        this.Stop_Driver()
        this.TrackNumber = -1
        this.IsTurretLockedDown = false
        return false
      }

      /*
      **	If a basic path could be found, but the immediate move destination is
      **	blocked by a friendly temporary blockage, then cause that blockage
      **	to scatter.
      */
      const cell = Adjacent_Cell(Coord_Cell(this.Center_Coord()), this.Path[0]!)
      if (Map.In_Radar(cell)) {
        const ok = this.Can_Enter_Cell(cell)
        if (ok === MOVE_TEMP) {
          const cellptr = Map.Array[cell]!
          const blockage = cellptr.Cell_Techno()
          if (blockage && Houses.Raw_Ptr(this.House).Is_Ally_Object(blockage)) {
            /*
            **	If the target can be told to get out of the way, only bother
            **	to do so if we aren't very close to the target and this
            **	object can just say "good enough" and stop here.
            */
            if (this.Distance_Target(this.NavCom) < Rule.CloseEnoughDistance && !this.In_Radio_Contact()) {
              this.Assign_Destination(TARGET_NONE)
              return false
            } else {
              cellptr.Incoming(0, true, false)
            }
          }
        }
      }

      this.TryTryAgain = PATH_RETRY
      facing = this.Path[0]!
    }

    /*
    **	Determine the coordinate of the next cell to move into.
    */
    let dest = Adjacent_Coord(this.Coord, facing)
    const dir = Facing_Dir(facing) // Desired actual facing toward destination.

    /*
    **	Set the facing correctly if it isn't already correct. This
    **	means starting a rotation track if necessary.
    */
    const facediff = this.PrimaryFacing.Difference(dir)
    if (facediff) {
      /*
      **	Request a change of facing.
      */
      this.Do_Turn(dir)
      return true
    } else {
      /* NOTE:  Beyond this point, actual track assignment can begin.
      **
      **	If the cell to move into is impassable (probably for some unexpected
      **	reason), then abort the path list and set the speed to zero. The
      ** next time this routine is called, a new path will be generated.
      */
      let destcell = Coord_Cell(dest)
      this.Mark(MARK_UP)
      let cando = this.Can_Enter_Cell(destcell, facing)
      this.Mark(MARK_DOWN)

      if (cando !== MOVE_OK) {
        if (this.Mission === MISSION_MOVE && this.Distance_Target(this.NavCom) < Rule.CloseEnoughDistance) {
          this.Assign_Destination(TARGET_NONE)
          if (!this.IsActive) return false
        }

        /*
        **	If a temporary friendly object is blocking the path, then cause it to
        **	get out of the way.
        */
        if (cando === MOVE_TEMP) {
          Map.Array[destcell]!.Incoming(0, true, true)
        }

        /*
        **	If a cloaked object is blocking, then shimmer the cell.
        */
        if (cando === MOVE_CLOAK) {
          Map.Array[destcell]!.Shimmer()
        }

        this.Stop_Driver()
        if (cando !== MOVE_MOVING_BLOCK) {
          this.Path[0] = FACING_NONE // Path is blocked!
        }

        /*
        ** If blocked by a moving block then just exit start of move and
        ** try again next tick.
        */
        if (cando === MOVE_DESTROYABLE) {
          if (Map.Array[destcell]!.Cell_Object()) {
            if (!Houses.Raw_Ptr(this.House).Is_Ally_Object(Map.Array[destcell]!.Cell_Object())) {
              this.Override_Mission(MISSION_ATTACK, Map.Array[destcell]!.Cell_Object()!.As_Target(), TARGET_NONE)
            }
          } else {
            if (Map.Array[destcell]!.Overlay !== OVERLAY_NONE && OverlayTypeClass.As_Reference(Map.Array[destcell]!.Overlay).IsWall) {
              this.Override_Mission(MISSION_ATTACK, As_Target_Cell(destcell), TARGET_NONE)
            }
          }
        } else {
          if (this.IsNewNavCom) Sound_Effect(VOC_SCOLD)
        }
        this.IsNewNavCom = false
        this.TrackNumber = -1
        return true
      }

      /*
      **	Determine the speed that the unit can travel to the desired square.
      */
      const ground = Map.Array[destcell]!.Land_Type() // Ground unit is entering.
      let speed = Int_Times_Fixed(256, Ground[ground]!.Cost[this.Techno_Type_Class()!.Speed]!)

      /* change speed if it's related to a team move */
      if (this.IsFormationMove) speed = Int_Times_Fixed(256, Ground[ground]!.Cost[this.FormationSpeed]!)
      if (!speed) speed = 128

      /*
      **	A damaged unit has a reduced speed.
      */
      if (this.Health_Ratio() <= Rule.ConditionYellow) {
        speed -= (speed / 4) | 0 // Three quarters speed.
      }
      if (speed !== this.Speed) {
        this.Set_Speed(speed) // Full speed.
      }

      /*
      **	Reserve the destination cell so that it won't become
      **	occupied AS this unit is moving into it. The C++ tests for MOVE_OK
      **	once more here, but nothing else comes this far.
      */
      this.Overrun_Square(Coord_Cell(dest), true)

      /*
      **	Determine which track to use (based on recorded path).
      */
      let nextface = this.Path[1]!
      if (nextface === FACING_NONE) nextface = facing

      this.IsOnShortTrack = false
      this.TrackNumber = facing * FACING_COUNT + nextface
      if (TrackControl[this.TrackNumber]!.Track === 0) {
        this.Path[0] = FACING_NONE
        this.TrackNumber = -1
        return true
      } else {
        if (TrackControl[this.TrackNumber]!.Flag & F_D) {
          /*
          **	If the middle cell of a two cell track contains a crate,
          **	the check for goodies before movement starts.
          */
          if (!Map.Array[destcell]!.Goodie_Check(this)) {
            cando = MOVE_NO
            if (!this.IsActive) return false
          } else {
            if (!this.IsActive) return false
            dest = Adjacent_Coord(dest, nextface)
            destcell = Coord_Cell(dest)
            cando = this.Can_Enter_Cell(destcell)
          }
          if (!this.IsActive) return false

          if (cando !== MOVE_OK) {
            /*
            **	If a temporary friendly object is blocking the path, then cause it to
            **	get out of the way.
            */
            if (cando === MOVE_TEMP) {
              Map.Array[destcell]!.Incoming(0, true, true)
            }

            /*
            **	If a cloaked object is blocking, then shimmer the cell.
            */
            if (cando === MOVE_CLOAK) {
              Map.Array[destcell]!.Shimmer()
            }

            this.Path[0] = FACING_NONE // Path is blocked!
            this.TrackNumber = -1
            dest = 0
            if (cando === MOVE_DESTROYABLE) {
              if (Map.Array[destcell]!.Cell_Object()) {
                if (!Houses.Raw_Ptr(this.House).Is_Ally_Object(Map.Array[destcell]!.Cell_Object())) {
                  this.Override_Mission(MISSION_ATTACK, Map.Array[destcell]!.Cell_Object()!.As_Target(), TARGET_NONE)
                }
              } else {
                if (Map.Array[destcell]!.Overlay !== OVERLAY_NONE && OverlayTypeClass.As_Reference(Map.Array[destcell]!.Overlay).IsWall) {
                  this.Override_Mission(MISSION_ATTACK, As_Target_Cell(destcell), TARGET_NONE)
                }
              }
              this.IsNewNavCom = false
              this.TrackIndex = 0
              return true
            }
          } else {
            this.Path.copyWithin(0, 2)
            this.Path[CONQUER_PATH_MAX - 2] = FACING_NONE
            this.IsPlanningToLook = true
          }
        } else {
          this.Path.copyWithin(0, 1)
        }
        this.Path[CONQUER_PATH_MAX - 1] = FACING_NONE
      }

      this.IsNewNavCom = false
      this.TrackIndex = 0
      if (!this.Start_Driver({ Value: dest })) {
        this.TrackNumber = -1
        this.Path[0] = FACING_NONE
        this.Set_Speed(0)
      }
    }
    return false
  }

  override AI(): void {
    super.AI()
    if (!this.IsActive || this.Height > 0) return

    /*
    ** Is this a unit that's been teleported using the chronosphere, and if so,
    ** has his timer expired such that he needs to teleport back?
    */
    if (this.IsMoebius) {
      if (this.What_Am_I() !== RTTI_UNIT || UnitTypes.Raw_Ptr((this as DriveClass as UnitClass).Class).Type !== UNIT_CHRONOTANK) {
        if (this.MoebiusCountDown.Value() === 0) {
          this.IsMoebius = false
          this.Teleport_To(this.MoebiusCell)
          this.MoebiusCell = 0
        }
      }
    }

    /*
    **	If the unit is following a track, then continue
    **	to do so -- mindlessly.
    */
    if (this.TrackNumber !== -1) {
      /*
      **	Perform the movement accumulation.
      */
      this.While_Moving()
      if (!this.IsActive) return
      if (
        this.TrackNumber === -1 && (Target_Legal(this.NavCom) || this.Path[0] !== FACING_NONE) &&
        (this.What_Am_I() !== RTTI_UNIT || !(this as DriveClass as UnitClass).IsDumping)
      ) {
        this.Start_Of_Move()
        if (!this.IsActive) return
        this.While_Moving()
        if (!this.IsActive) return
      }
    } else {
      /*
      **	For tracked units that are rotating in place, perform the rotation now.
      */
      if (this.PrimaryFacing.Is_Rotating()) {
        this.Mark(MARK_CHANGE_REDRAW)
        if (this.PrimaryFacing.Rotation_Adjust(Int_Times_Fixed(this.Techno_Type_Class()!.ROT, Houses.Raw_Ptr(this.House).GroundspeedBias))) {
          this.Mark(MARK_CHANGE_REDRAW)
        }
        if (!this.IsRotating) {
          this.Per_Cell_Process(PCP_ROTATION)
          if (!this.IsActive) return
        }
      } else {
        /*
        **	The unit has no track to follow, but if there
        **	is a navigation target or a remaining path,
        **	then start on a new track.
        */
        if ((this.Mission !== MISSION_GUARD || Target_Legal(this.NavCom)) && this.Mission !== MISSION_UNLOAD) {
          if (Target_Legal(this.NavCom) || this.Path[0] !== FACING_NONE) {
            /*
            **	Double check to make sure that the movement destination is
            **	in a zone that this unit can travel to. If not, then abort
            **	the navigation target.
            */
            if (this.IsLocked && this.Mission !== MISSION_ENTER && Target_Legal(this.NavCom) && !this.Is_In_Same_Zone(As_Cell(this.NavCom))) {
              this.Stop_Driver()
              this.Assign_Destination(TARGET_NONE)
            } else {
              this.Start_Of_Move()
              if (!this.IsActive) return
              this.While_Moving()
              if (!this.IsActive) return
            }
          } else {
            this.Stop_Driver()
          }
        }
      }
    }
  }

  /** Was to let wheeled vehicles start without turning in place. It returns early for vehicles and ships, so its rest never runs. */
  override Fixup_Path(path: PathType | null): void {
    const stage = [FACING_N, FACING_N, FACING_N, FACING_N, FACING_N, FACING_N] // Prefix path elements.
    // The number of path adjusts, then the adjusts.
    const _path = [
      [2, 0, 2, 0, 0, 0],
      [3, 0, 2, 2, 0, 0],
      [4, 0, 2, 2, 0, 0],
      [4, 0, 2, 2, 1, 0],
    ]
    const _dpath = [
      [0, 0, 0, 0, 0, 0],
      [3, 0, 2, 2, 0, 0],
      [4, 0, 2, 2, 1, 0],
      [5, 0, 2, 2, 1, 0],
    ]

    /*
    **	Verify that the unit is valid and there is a path problem to resolve.
    */
    if (!path || path.Command![0] === FACING_NONE) {
      return
    }

    /*
    **	Only wheeled vehicles need a path fixup -- to avoid 3 point turns.
    */
    if (this.What_Am_I() === RTTI_UNIT || this.What_Am_I() === RTTI_VESSEL) {
      return
    }

    /*
    **	If the original path starts in the same direction as the unit, then
    **	there is no problem to resolve -- abort.
    */
    const command = path.Command!
    let facediff = this.PrimaryFacing.Difference(Facing_Dir(command[0]!)) >> 5 // The facing difference value (0..4 | 0..-4).

    if (!facediff) return

    const list = (Dir_Facing(this.PrimaryFacing.Current()) & FACING_NE ? _dpath : _path)[Math.abs(facediff) - FACING_NE]!
    let counter = list[0]!

    let ok = true // Presume adjustment is all ok.
    let cell = Coord_Cell(this.Coord) // Starting cell.
    let nextpath = Dir_Facing(this.PrimaryFacing.Current()) // Starting path.
    for (let index = 0; index < counter; index++) {
      /*
      **	Determine next path element and add it to the
      **	working path list.
      */
      if (facediff > 0) {
        nextpath = (nextpath + list[1 + index]!) & 0x07
      } else {
        nextpath = (nextpath - list[1 + index]!) & 0x07
      }
      stage[index] = nextpath
      cell = Adjacent_Cell(cell, nextpath)

      /*
      **	If it can't enter this cell, then abort the path
      **	building operation without adjusting the unit's
      **	path.
      */
      if (this.Can_Enter_Cell(cell, nextpath) !== MOVE_OK) {
        ok = false
        break
      }
    }

    /*
    **	If veering to the left was not successful, then try veering
    **	to the right. This only makes sense if the vehicle is trying
    **	to turn 180 degrees.
    */
    if (!ok && Math.abs(facediff) === 4) {
      facediff = -facediff
      ok = true // Presume adjustment is all ok.
      cell = Coord_Cell(this.Coord) // Starting cell.
      nextpath = Dir_Facing(this.PrimaryFacing.Current()) // Starting path.
      for (let index = 0; index < counter; index++) {
        /*
        **	Determine next path element and add it to the
        **	working path list.
        */
        if (facediff > 0) {
          nextpath = (nextpath + list[1 + index]!) & 0x07
        } else {
          nextpath = (nextpath - list[1 + index]!) & 0x07
        }
        stage[index] = nextpath
        cell = Coord_Cell(Adjacent_Coord(Cell_Coord(cell), nextpath))

        /*
        **	If it can't enter this cell, then abort the path
        **	building operation without adjusting the unit's
        **	path.
        */
        if (this.Can_Enter_Cell(cell, nextpath) !== MOVE_OK) {
          ok = false
          break
        }
      }
    }

    /*
    **	If a legal path addition was created, then install it in place
    **	of the first path value. The initial path entry is to be replaced
    **	with a sequence of path entries that create smooth turning.
    */
    if (ok) {
      if (path.Length <= 1) {
        // The C++ copies from the path to the prefix, the wrong way round. So the prefix is lost here and below.
        path.Length = counter
      } else {
        /*
        **	Optimize the transition path step from the smooth turn
        **	first part as it joins with the rest of the normal
        **	path. The normal prefix path steps are NOT to be optimized.
        */
        if (counter) {
          counter--
          command[0] = stage[counter]!
          this.Optimize_Moves(path, MOVE_OK)
        }

        /*
        **	If there is more than one prefix path element, then
        **	insert the rest now.
        */
        if (counter) {
          command.copyWithin(0, counter, 40)
          path.Length += counter
        }
      }
      command[path.Length] = FACING_NONE
    }
  }

  /** Was to leave tracks on the ground. Empty in the original too. */
  Lay_Track(): void {}

  /** Reserves the cells ahead, or gives them free with MARK_UP. */
  Mark_Track(headto: COORDINATE, type: number): void {
    const value = type !== MARK_UP

    if (headto) {
      if (!this.IsOnShortTrack && this.TrackNumber !== -1) {
        /*
        ** If we have not passed the per cell process point we need
        ** to deal with it.
        */
        const tracknum = TrackControl[this.TrackNumber]!.Track
        if (tracknum) {
          const ptr = RawTracks[tracknum - 1]!.Track
          const cellidx = RawTracks[tracknum - 1]!.Cell
          if (cellidx > -1) {
            const [Offset, Facing] = ptr[cellidx]!

            if (this.TrackIndex < cellidx && cellidx !== -1) {
              const offset = this.Smooth_Turn(Offset, { Value: Facing })
              Occupy_Vehicle(offset, value)
            }
          }
        }
      }
      Occupy_Vehicle(headto, value)
    }
  }

  Ok_To_Move(_dir: DirType): boolean {
    return true
  }

  Overrun_Square(_cell: number, _threaten = true): void {}
}

/** C++ `Map[coord].Flag.Occupy.Vehicle = value`. */
function Occupy_Vehicle(coord: COORDINATE, value: boolean): void {
  const cell = Map.Array[Coord_Cell(coord)]!
  if (value) cell.Flag |= OCCUPY_VEHICLE
  else cell.Flag &= ~OCCUPY_VEHICLE
}

/***************************************************************************
**	Smooth turn track tables. These are coordinate offsets from the center
**	of the destination cell. These are the raw tracks that are modified
**	by negating the X and Y portions as necessary. Also for reverse travelling
**	direction, the track list can be processed backward.
**
**	Track 1 = N
**	Track 2 = NE
**	Track 3 = N->NE 45 deg (double path consumption)
**	Track 4 = N->E 90 deg (double path consumption)
**	Track 5 = NE->SE 90 deg (double path consumption)
** Track 6 = NE->N 45 deg (double path consumption)
**	Track 7 = N->NE (facing change only)
**	Track 8 = NE->E (facing change only)
**	Track 9 = N->E (facing change only)
**	Track 10= NE->SE (facing change only)
**	Track 11= back up into refinery
**	Track 12= drive out of refinery
*/
const Track1: readonly TrackType[] = [
  [0x00F50000, 0], [0x00EA0000, 0], [0x00DF0000, 0], [0x00D40000, 0],
  [0x00C90000, 0], [0x00BE0000, 0], [0x00B30000, 0], [0x00A80000, 0],
  [0x009D0000, 0], [0x00920000, 0], [0x00870000, 0], [0x007C0000, 0],
  [0x00710000, 0], [0x00660000, 0], [0x005B0000, 0], [0x00500000, 0],
  [0x00450000, 0], [0x003A0000, 0], [0x002F0000, 0], [0x00240000, 0],
  [0x00190000, 0], [0x000E0000, 0], [0x00030000, 0], [0x00000000, 0],
]

const Track2: readonly TrackType[] = [
  [0x00F8FF08, 32], [0x00F0FF10, 32], [0x00E8FF18, 32], [0x00E0FF20, 32],
  [0x00D8FF28, 32], [0x00D0FF30, 32], [0x00C8FF38, 32], [0x00C0FF40, 32],
  [0x00B8FF48, 32], [0x00B0FF50, 32], [0x00A8FF58, 32], [0x00A0FF60, 32],
  [0x0098FF68, 32], [0x0090FF70, 32], [0x0088FF78, 32], [0x0080FF80, 32],
  [0x0078FF88, 32], [0x0070FF90, 32], [0x0068FF98, 32], [0x0060FFA0, 32],
  [0x0058FFA8, 32], [0x0050FFB0, 32], [0x0048FFB8, 32], [0x0040FFC0, 32],
  [0x0038FFC8, 32], [0x0030FFD0, 32], [0x0028FFD8, 32], [0x0020FFE0, 32],
  [0x0018FFE8, 32], [0x0010FFF0, 32], [0x0008FFF8, 32], [0x00000000, 32],
]

const Track3: readonly TrackType[] = [
  [0x01F5FF00, 0], [0x01EAFF00, 0], [0x01DFFF00, 0], [0x01D4FF00, 0],
  [0x01C9FF00, 0], [0x01BEFF00, 0], [0x01B3FF00, 0], [0x01A8FF00, 0],
  [0x019DFF00, 0], [0x0192FF00, 0], [0x0187FF00, 0], [0x0180FF00, 0],
  [0x0175FF00, 0], [0x016BFF00, 0], [0x0160FF02, 1], [0x0155FF04, 3],
  [0x014CFF06, 4], [0x0141FF08, 5], [0x0137FF0B, 7], [0x012EFF0F, 8],
  [0x0124FF13, 9], [0x011AFF17, 11], [0x0110FF1B, 12], [0x0107FF1F, 13],
  [0x00FCFF24, 15], [0x00F3FF28, 16], [0x00ECFF2C, 17], [0x00E0FF32, 19],
  [0x00D7FF36, 20], [0x00CFFF3D, 21], [0x00C6FF42, 23], [0x00BAFF49, 24],
  [0x00B0FF4D, 25], [0x00A8FF58, 27], [0x00A0FF60, 28], [0x0098FF68, 29],
  [0x0090FF70, 31], [0x0088FF78, 32], [0x0080FF80, 32], [0x0078FF88, 32],
  [0x0070FF90, 32], [0x0068FF98, 32], [0x0060FFA0, 32], [0x0058FFA8, 32],
  [0x0050FFB0, 32], [0x0048FFB8, 32], [0x0040FFC0, 32], [0x0038FFC8, 32],
  [0x0030FFD0, 32], [0x0028FFD8, 32], [0x0020FFE0, 32], [0x0018FFE8, 32],
  [0x0010FFF0, 32], [0x0008FFF8, 32], [0x00000000, 32],
]

const Track4: readonly TrackType[] = [
  [0x00F5FF00, 0], [0x00EBFF00, 0], [0x00E0FF00, 0], [0x00D5FF00, 0],
  [0x00CBFF01, 0], [0x00C0FF03, 0], [0x00B5FF05, 1], [0x00ABFF07, 1],
  [0x00A0FF0A, 2], [0x0095FF0D, 3], [0x008BFF10, 4], [0x0080FF14, 5],
  [0x0075FF18, 8], [0x006DFF1C, 12], [0x0063FF22, 16], [0x005AFF25, 20],
  [0x0052FF2B, 23], [0x0048FF32, 27], [0x0040FF37, 32], [0x0038FF3D, 36],
  [0x0030FF46, 39], [0x002BFF4F, 43], [0x0024FF58, 47], [0x0020FF60, 51],
  [0x001BFF6D, 54], [0x0017FF79, 57], [0x0014FF82, 60], [0x0011FF8F, 62],
  [0x000DFF98, 63], [0x0009FFA2, 64], [0x0006FFAC, 64], [0x0004FFB5, 66],
  [0x0003FFC0, 64], [0x0002FFCB, 64], [0x0001FFD5, 64], [0x0000FFE0, 64],
  [0x0000FFEB, 64], [0x0000FFF5, 64], [0x00000000, 64],
]

const Track5: readonly TrackType[] = [
  [0xFFF8FE08 | 0, 32], [0xFFF0FE10 | 0, 32], [0xFFE8FE18 | 0, 32], [0xFFE0FE20 | 0, 32],
  [0xFFD8FE28 | 0, 32], [0xFFD0FE30 | 0, 32], [0xFFC8FE38 | 0, 32], [0xFFC0FE40 | 0, 32],
  [0xFFB8FE48 | 0, 32], [0xFFB0FE50 | 0, 32], [0xFFA8FE58 | 0, 32], [0xFFA0FE60 | 0, 32],
  [0xFF98FE68 | 0, 32], [0xFF90FE70 | 0, 32], [0xFF88FE78 | 0, 32], [0xFF80FE80 | 0, 32],
  [0xFF78FE88 | 0, 32], [0xFF71FE90 | 0, 32], [0xFF6AFE97 | 0, 32], [0xFF62FE9F | 0, 32],
  [0xFF5AFEA8 | 0, 32], [0xFF53FEB0 | 0, 35], [0xFF4BFEB7 | 0, 38], [0xFF44FEBE | 0, 41],
  [0xFF3EFEC4 | 0, 44], [0xFF39FECE | 0, 47], [0xFF34FED8 | 0, 50], [0xFF30FEE0 | 0, 53],
  [0xFF2DFEEB | 0, 56], [0xFF2CFEF5 | 0, 59], [0xFF2BFF00 | 0, 62], [0xFF2CFF0B | 0, 66],
  [0xFF2DFF15 | 0, 69], [0xFF30FF1F | 0, 72], [0xFF34FF28 | 0, 75], [0xFF39FF30 | 0, 78],
  [0xFF3EFF3A | 0, 81], [0xFF44FF44 | 0, 84], [0xFF4BFF4B | 0, 87], [0xFF53FF50 | 0, 90],
  [0xFF5AFF58 | 0, 93], [0xFF62FF60 | 0, 96], [0xFF6AFF68 | 0, 96], [0xFF71FF70 | 0, 96],
  [0xFF78FF78 | 0, 96], [0xFF80FF80 | 0, 96], [0xFF88FF88 | 0, 96], [0xFF90FF90 | 0, 96],
  [0xFF98FF98 | 0, 96], [0xFFA0FFA0 | 0, 96], [0xFFA8FFA8 | 0, 96], [0xFFB0FFB0 | 0, 96],
  [0xFFB8FFB8 | 0, 96], [0xFFC0FFC0 | 0, 96], [0xFFC8FFC8 | 0, 96], [0xFFD0FFD0 | 0, 96],
  [0xFFD8FFD8 | 0, 96], [0xFFE0FFE0 | 0, 96], [0xFFE8FFE8 | 0, 96], [0xFFF0FFF0 | 0, 96],
  [0xFFF8FFF8 | 0, 96], [0x00000000, 96],
]

const Track6: readonly TrackType[] = [
  [0x0100FE00, 32], [0x00F8FE08, 32], [0x00F0FE10, 32], [0x00E8FE18, 32],
  [0x00E0FE20, 32], [0x00D8FE28, 32], [0x00D0FE30, 32], [0x00C8FE38, 32],
  [0x00C0FE40, 32], [0x00B8FE48, 32], [0x00B0FE50, 32], [0x00A8FE58, 32],
  [0x00A0FE60, 32], [0x0098FE68, 32], [0x0090FE70, 32], [0x0088FE78, 32],
  [0x0080FE80, 32], [0x0078FE88, 32], [0x0070FE90, 32], [0x0068FE98, 32],
  [0x0060FEA0, 32], [0x0058FEA8, 32], [0x0055FEAE, 32], [0x004EFEB8, 35],
  [0x0048FEC0, 37], [0x0042FEC9, 40], [0x003BFED2, 43], [0x0037FEDA, 45],
  [0x0032FEE3, 48], [0x002BFEEB, 51], [0x0026FEF5, 53], [0x0022FEFE, 56],
  [0x001CFF08, 59], [0x0019FF12, 61], [0x0015FF1B, 64], [0x0011FF26, 64],
  [0x000EFF30, 64], [0x000BFF39, 64], [0x0009FF43, 64], [0x0007FF4E, 64],
  [0x0005FF57, 64], [0x0003FF62, 64], [0x0001FF6D, 64], [0x0000FF77, 64],
  [0x0000FF80, 64], [0x0000FF8B, 64], [0x0000FF95, 64], [0x0000FFA0, 64],
  [0x0000FFAB, 64], [0x0000FFB5, 64], [0x0000FFC0, 64], [0x0000FFCB, 64],
  [0x0000FFD5, 64], [0x0000FFE0, 64], [0x0000FFEB, 64], [0x0000FFF5, 64],
  [0x00000000, 64],
]

const Track7: readonly TrackType[] = [
  [0x0006FFFF, 0], [0x000CFFFE, 4], [0x0011FFFC, 8], [0x0018FFFA, 12],
  [0x001FFFF6, 16], [0x0024FFF3, 19], [0x002BFFF0, 22], [0x0030FFFD, 23],
  [0x0035FFEB, 24], [0x0038FFE8, 25], [0x003CFFE6, 26], [0x0040FFE3, 27],
  [0x0043FFE0, 28], [0x0046FFDD, 29], [0x0043FFDF, 30], [0x0040FFE1, 30],
  [0x003CFFE3, 30], [0x0038FFE5, 30], [0x0035FFE7, 31], [0x0030FFE9, 31],
  [0x002BFFEB, 31], [0x0024FFED, 31], [0x001FFFF1, 31], [0x0018FFF4, 32],
  [0x0011FFF7, 32], [0x000CFFFA, 32], [0x0006FFFD, 32], [0x00000000, 32],
]

const Track8: readonly TrackType[] = [
  [0x0003FFFC, 32], [0x0006FFF7, 36], [0x000AFFF1, 40], [0x000CFFEB, 44],
  [0x000DFFE4, 46], [0x000EFFDC, 48], [0x000FFFD5, 50], [0x0010FFD0, 52],
  [0x0011FFC9, 54], [0x0012FFC2, 56], [0x0011FFC0, 58], [0x0010FFC2, 60],
  [0x000EFFC9, 62], [0x000CFFCF, 64], [0x000AFFD5, 64], [0x0008FFDA, 64],
  [0x0006FFE2, 64], [0x0004FFE9, 64], [0x0002FFEF, 64], [0x0001FFF5, 64],
  [0x0000FFF9, 64], [0x00000000, 64],
]

const Track9: readonly TrackType[] = [
  [0xFFF50002 | 0, 0], [0xFFEB0004 | 0, 2], [0xFFE00006 | 0, 4], [0xFFD50009 | 0, 6],
  [0xFFCE000C | 0, 9], [0xFFC8000F | 0, 11], [0xFFC00012 | 0, 13], [0xFFB80015 | 0, 16],
  [0xFFC00012 | 0, 18], [0xFFC8000E | 0, 20], [0xFFCE000A | 0, 22], [0xFFD50004 | 0, 24],
  [0xFFDE0000 | 0, 26], [0xFFE9FFF8 | 0, 28], [0xFFEEFFF2 | 0, 30], [0xFFF5FFEB | 0, 32],
  [0xFFFDFFE1 | 0, 34], [0x0002FFD8, 36], [0x0007FFD2, 39], [0x000BFFCB, 41],
  [0x0010FFC5, 43], [0x0013FFBE, 45], [0x0015FFB7, 48], [0x0013FFBE, 50],
  [0x0011FFC5, 52], [0x000BFFCC, 54], [0x0008FFD4, 56], [0x0005FFDF, 58],
  [0x0003FFEB, 62], [0x0001FFF5, 64], [0x00000000, 64],
]

const Track10: readonly TrackType[] = [
  [0xFFF6000B | 0, 32], [0xFFF00015 | 0, 37], [0xFFEB0020 | 0, 42], [0xFFE9002B | 0, 47],
  [0xFFE50032 | 0, 52], [0xFFE30038 | 0, 57], [0xFFE00040 | 0, 60], [0xFFE20038 | 0, 62],
  [0xFFE40032 | 0, 64], [0xFFE5002A | 0, 68], [0xFFE6001E | 0, 70], [0xFFE70015 | 0, 72],
  [0xFFE8000B | 0, 74], [0xFFE90000 | 0, 76], [0xFFE8FFF5 | 0, 78], [0xFFE7FFEB | 0, 80],
  [0xFFE6FFE0 | 0, 82], [0xFFE5FFD5 | 0, 84], [0xFFE4FFCE | 0, 86], [0xFFE2FFC5 | 0, 88],
  [0xFFE0FFC0 | 0, 90], [0xFFE3FFC5 | 0, 92], [0xFFE5FFCE | 0, 94], [0xFFE9FFD5 | 0, 95],
  [0xFFEBFFE0 | 0, 96], [0xFFF0FFEB | 0, 96], [0xFFF6FFF5 | 0, 96], [0x00000000, 96],
]

const Track11: readonly TrackType[] = [
  [0x01000000, DIR_SW], [0x00F30008, DIR_SW], [0x00E50010, DIR_SW_X1], [0x00D60018, DIR_SW_X1],
  [0x00C80020, DIR_SW_X1], [0x00B90028, DIR_SW_X1], [0x00AB0030, DIR_SW_X2], [0x009C0038, DIR_SW_X2],
  [0x008D0040, DIR_SW_X2], [0x007F0048, DIR_SW_X2], [0x00710050, DIR_SW_X2], [0x00640058, DIR_SW_X2],
  [0x00550060, DIR_SW_X2], [0x00000000, DIR_SW_X2],
]

const Track12: readonly TrackType[] = [
  [0xFF550060 | 0, DIR_SW_X2], [0xFF640058 | 0, DIR_SW_X2], [0xFF710050 | 0, DIR_SW_X2], [0xFF7F0048 | 0, DIR_SW_X2],
  [0xFF8D0040 | 0, DIR_SW_X2], [0xFF9C0038 | 0, DIR_SW_X2], [0xFFAB0030 | 0, DIR_SW_X2], [0xFFB90028 | 0, DIR_SW_X1],
  [0xFFC80020 | 0, DIR_SW_X1], [0xFFD60018 | 0, DIR_SW_X1], [0xFFE50010 | 0, DIR_SW_X1], [0xFFF30008 | 0, DIR_SW],
  [0x00000000, DIR_SW],
]

const Track13: readonly TrackType[] = [
  [XYP_Coord(0, -35), DIR_S], [XYP_Coord(0, -34), DIR_S], [XYP_Coord(0, -33), DIR_S], [XYP_Coord(0, -32), DIR_S],
  [XYP_Coord(0, -31), DIR_S], [XYP_Coord(0, -30), DIR_S], [XYP_Coord(0, -29), DIR_S], [XYP_Coord(0, -28), DIR_S],
  [XYP_Coord(0, -27), DIR_S], [XYP_Coord(0, -26), DIR_S], [XYP_Coord(0, -25), DIR_S], [XYP_Coord(0, -24), DIR_S],
  [XYP_Coord(0, -23), DIR_S], [XYP_Coord(0, -22), DIR_S], [XYP_Coord(0, -21), DIR_S], [XYP_Coord(0, -20), DIR_S],
  [XYP_Coord(0, -19), DIR_S], [XYP_Coord(0, -18), DIR_S], [XYP_Coord(0, -17), DIR_S], [XYP_Coord(0, -16), DIR_S],
  [XYP_Coord(0, -15), DIR_S], [XYP_Coord(0, -14), DIR_S], [XYP_Coord(0, -13), DIR_S], [XYP_Coord(0, -12), DIR_S],
  [XYP_Coord(0, -11), DIR_S], [XYP_Coord(0, -10), DIR_S], [XYP_Coord(0, -9), DIR_S], [XYP_Coord(0, -8), DIR_S],
  [XYP_Coord(0, -7), DIR_S], [XYP_Coord(0, -6), DIR_S], [XYP_Coord(0, -5), DIR_S], [XYP_Coord(0, -4), DIR_S],
  [XYP_Coord(0, -3), DIR_S], [XYP_Coord(0, -2), DIR_S], [XYP_Coord(0, -1), DIR_S], [0x00000000, DIR_S],
]

const RawTracks: readonly RawTrackType[] = [
  { Track: Track1, Jump: -1, Entry: 0, Cell: -1 },
  { Track: Track2, Jump: -1, Entry: 0, Cell: -1 },
  { Track: Track3, Jump: 37, Entry: 12, Cell: 22 },
  { Track: Track4, Jump: 26, Entry: 11, Cell: 19 },
  { Track: Track5, Jump: 45, Entry: 15, Cell: 31 },
  { Track: Track6, Jump: 44, Entry: 16, Cell: 27 },
  { Track: Track7, Jump: -1, Entry: 0, Cell: -1 },
  { Track: Track8, Jump: -1, Entry: 0, Cell: -1 },
  { Track: Track9, Jump: -1, Entry: 0, Cell: -1 },
  { Track: Track10, Jump: -1, Entry: 0, Cell: -1 },
  { Track: Track11, Jump: -1, Entry: 0, Cell: -1 },
  { Track: Track12, Jump: -1, Entry: 0, Cell: -1 },
  { Track: Track13, Jump: -1, Entry: 0, Cell: -1 },
]

const TrackControl: readonly TurnTrackType[] = [
  { Track: 1, StartTrack: 0, Facing: DIR_N, Flag: F_ }, // 0-0
  { Track: 3, StartTrack: 7, Facing: DIR_NE, Flag: F_D }, // 0-1 (raw chart)
  { Track: 4, StartTrack: 9, Facing: DIR_E, Flag: F_D }, // 0-2 (raw chart)
  { Track: 0, StartTrack: 0, Facing: DIR_SE, Flag: F_ }, // 0-3 !
  { Track: 0, StartTrack: 0, Facing: DIR_S, Flag: F_ }, // 0-4 !
  { Track: 0, StartTrack: 0, Facing: DIR_SW, Flag: F_ }, // 0-5 !
  { Track: 4, StartTrack: 9, Facing: DIR_W, Flag: F_X | F_D }, // 0-6
  { Track: 3, StartTrack: 7, Facing: DIR_NW, Flag: F_X | F_D }, // 0-7
  { Track: 6, StartTrack: 8, Facing: DIR_N, Flag: F_T | F_X | F_Y | F_D }, // 1-0
  { Track: 2, StartTrack: 0, Facing: DIR_NE, Flag: F_ }, // 1-1 (raw chart)
  { Track: 6, StartTrack: 8, Facing: DIR_E, Flag: F_D }, // 1-2 (raw chart)
  { Track: 5, StartTrack: 10, Facing: DIR_SE, Flag: F_D }, // 1-3 (raw chart)
  { Track: 0, StartTrack: 0, Facing: DIR_S, Flag: F_ }, // 1-4 !
  { Track: 0, StartTrack: 0, Facing: DIR_SW, Flag: F_ }, // 1-5 !
  { Track: 0, StartTrack: 0, Facing: DIR_W, Flag: F_ }, // 1-6 !
  { Track: 5, StartTrack: 10, Facing: DIR_NW, Flag: F_T | F_X | F_Y | F_D }, // 1-7
  { Track: 4, StartTrack: 9, Facing: DIR_N, Flag: F_T | F_X | F_Y | F_D }, // 2-0
  { Track: 3, StartTrack: 7, Facing: DIR_NE, Flag: F_T | F_X | F_Y | F_D }, // 2-1
  { Track: 1, StartTrack: 0, Facing: DIR_E, Flag: F_T | F_X }, // 2-2
  { Track: 3, StartTrack: 7, Facing: DIR_SE, Flag: F_T | F_X | F_D }, // 2-3
  { Track: 4, StartTrack: 9, Facing: DIR_S, Flag: F_T | F_X | F_D }, // 2-4
  { Track: 0, StartTrack: 0, Facing: DIR_SW, Flag: F_ }, // 2-5 !
  { Track: 0, StartTrack: 0, Facing: DIR_W, Flag: F_ }, // 2-6 !
  { Track: 0, StartTrack: 0, Facing: DIR_NW, Flag: F_ }, // 2-7 !
  { Track: 0, StartTrack: 0, Facing: DIR_N, Flag: F_ }, // 3-0 !
  { Track: 5, StartTrack: 10, Facing: DIR_NE, Flag: F_Y | F_D }, // 3-1
  { Track: 6, StartTrack: 8, Facing: DIR_E, Flag: F_Y | F_D }, // 3-2
  { Track: 2, StartTrack: 0, Facing: DIR_SE, Flag: F_Y }, // 3-3
  { Track: 6, StartTrack: 8, Facing: DIR_S, Flag: F_T | F_X | F_D }, // 3-4
  { Track: 5, StartTrack: 10, Facing: DIR_SW, Flag: F_T | F_X | F_D }, // 3-5
  { Track: 0, StartTrack: 0, Facing: DIR_W, Flag: F_ }, // 3-6 !
  { Track: 0, StartTrack: 0, Facing: DIR_NW, Flag: F_ }, // 3-7 !
  { Track: 0, StartTrack: 0, Facing: DIR_N, Flag: F_ }, // 4-0 !
  { Track: 0, StartTrack: 0, Facing: DIR_NE, Flag: F_ }, // 4-1 !
  { Track: 4, StartTrack: 9, Facing: DIR_E, Flag: F_Y | F_D }, // 4-2
  { Track: 3, StartTrack: 7, Facing: DIR_SE, Flag: F_Y | F_D }, // 4-3
  { Track: 1, StartTrack: 0, Facing: DIR_S, Flag: F_Y }, // 4-4
  { Track: 3, StartTrack: 7, Facing: DIR_SW, Flag: F_X | F_Y | F_D }, // 4-5
  { Track: 4, StartTrack: 9, Facing: DIR_W, Flag: F_X | F_Y | F_D }, // 4-6
  { Track: 0, StartTrack: 0, Facing: DIR_NW, Flag: F_ }, // 4-7 !
  { Track: 0, StartTrack: 0, Facing: DIR_N, Flag: F_ }, // 5-0 !
  { Track: 0, StartTrack: 0, Facing: DIR_NE, Flag: F_ }, // 5-1 !
  { Track: 0, StartTrack: 0, Facing: DIR_E, Flag: F_ }, // 5-2 !
  { Track: 5, StartTrack: 10, Facing: DIR_SE, Flag: F_T | F_D }, // 5-3
  { Track: 6, StartTrack: 8, Facing: DIR_S, Flag: F_T | F_D }, // 5-4
  { Track: 2, StartTrack: 0, Facing: DIR_SW, Flag: F_T }, // 5-5
  { Track: 6, StartTrack: 8, Facing: DIR_W, Flag: F_X | F_Y | F_D }, // 5-6
  { Track: 5, StartTrack: 10, Facing: DIR_NW, Flag: F_X | F_Y | F_D }, // 5-7
  { Track: 4, StartTrack: 9, Facing: DIR_N, Flag: F_T | F_Y | F_D }, // 6-0
  { Track: 0, StartTrack: 0, Facing: DIR_NE, Flag: F_ }, // 6-1 !
  { Track: 0, StartTrack: 0, Facing: DIR_E, Flag: F_ }, // 6-2 !
  { Track: 0, StartTrack: 0, Facing: DIR_SE, Flag: F_ }, // 6-3 !
  { Track: 4, StartTrack: 9, Facing: DIR_S, Flag: F_T | F_D }, // 6-4
  { Track: 3, StartTrack: 7, Facing: DIR_SW, Flag: F_T | F_D }, // 6-5
  { Track: 1, StartTrack: 0, Facing: DIR_W, Flag: F_T }, // 6-6
  { Track: 3, StartTrack: 7, Facing: DIR_NW, Flag: F_T | F_Y | F_D }, // 6-7
  { Track: 6, StartTrack: 8, Facing: DIR_N, Flag: F_T | F_Y | F_D }, // 7-0
  { Track: 5, StartTrack: 10, Facing: DIR_NE, Flag: F_T | F_Y | F_D }, // 7-1
  { Track: 0, StartTrack: 0, Facing: DIR_E, Flag: F_ }, // 7-2 !
  { Track: 0, StartTrack: 0, Facing: DIR_SE, Flag: F_ }, // 7-3 !
  { Track: 0, StartTrack: 0, Facing: DIR_S, Flag: F_ }, // 7-4 !
  { Track: 5, StartTrack: 10, Facing: DIR_SW, Flag: F_X | F_D }, // 7-5
  { Track: 6, StartTrack: 8, Facing: DIR_W, Flag: F_X | F_D }, // 7-6
  { Track: 2, StartTrack: 0, Facing: DIR_NW, Flag: F_X }, // 7-7
  { Track: 11, StartTrack: 11, Facing: DIR_SW, Flag: F_ }, // Backup harvester into refinery.
  { Track: 12, StartTrack: 12, Facing: DIR_SW_X2, Flag: F_ }, // Drive back into refinery.
  { Track: 13, StartTrack: 13, Facing: DIR_SW, Flag: F_ }, // Drive out of weapons factory.
]
