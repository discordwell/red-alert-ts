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

// Translated to TypeScript and changed: AIRCRAFT.CPP and its header.

import {
  ACTION_ATTACK, ACTION_ENTER, ACTION_MOVE, ACTION_NOMOVE, ACTION_NONE, ACTION_SELECT, ACTION_SELF, AIRCRAFT_BADGER, AIRCRAFT_NONE, AIRCRAFT_TRANSPORT, ANIM_FBALL1,
  CELL_LEPTON_W, CHECK_CROSSWIND, CHECK_DOWNWIND, CHECK_STACK, CLOAKED, DIR_E, DIR_N, DIR_NE, FACING_COUNT, FACING_E, FACING_N, FACING_NE, FACING_NW, FACING_S, FACING_SE,
  FACING_SW, FACING_W, FIRE_AMMO, FIRE_CANT, FIRE_CLOAKED, FIRE_FACING, FIRE_ILLEGAL, FIRE_OK, FIRE_RANGE, FIRE_REARM, GAME_NORMAL, HOUSE_NONE, ICON_LEPTON_W,
  INFANTRY_CHAN, INFANTRY_DELPHI, INFANTRY_E1, INFANTRY_EINSTEIN, INFANTRY_GENERAL, INFANTRY_TANYA, LAYER_GROUND, LAYER_TOP, MAP_CELL_W, MARK_CHANGE_REDRAW, MARK_DOWN,
  MARK_UP, MISSION_ATTACK, MISSION_ENTER, MISSION_GUARD, MISSION_HUNT, MISSION_MOVE, MISSION_NONE, MISSION_RETREAT, MISSION_UNLOAD, MOVE_NO, MOVE_OK, MPH_LIGHT_SPEED,
  MPH_MEDIUM_SLOW, RADIO_ATTACH, RADIO_CAN_LOAD, RADIO_DOCKING, RADIO_HELLO, RADIO_IM_IN, RADIO_MOVE_HERE, RADIO_NEED_TO_MOVE, RADIO_NEGATIVE, RADIO_OVER_OUT,
  RADIO_PREPARED, RADIO_ROGER, RADIO_RUN_AWAY, RADIO_STATIC, RADIO_TETHER, RADIO_UNLOAD, RADIO_UNTETHER, RADIO_YEA_NOW_WHAT, REFRESH_EOL, RESULT_DESTROYED, RESULT_NONE,
  RTTI_AIRCRAFT, RTTI_BUILDING, RTTI_INFANTRY, RTTI_VESSEL, SPEED_FOOT, SPEED_TRACK, STATE_ATTACKED, STRUCT_HELIPAD, STRUCT_REPAIR, TARGET_NONE, THREAT_NORMAL,
  THREAT_TIBERIUM, TICKS_PER_SECOND, VESSEL_CARRIER, VOC_ACKNOWL, VOC_AFFIRM, VOC_AWAIT, VOC_CHUTE1, VOC_REPORT, VOC_VEHIC, VOC_YESSIR, WARHEAD_AP, WAYPT_REINF,
  Adjacent_Cell, Cell_Coord, Coord_Add, Coord_Cell, Coord_Move, Coord_Spillage_List_Rect, Dir_To_16, Dir_To_32, Dir_To_8, Direction, Distance, Facing_Dir, Int_Over_Fixed,
  Int_Times_Fixed, Lepton_To_Pixel, Percent_Chance, Pixel_To_Lepton, Random_Pick, Sim_Random_Pick, Union, fixed,
  As_Building, As_Cell, As_Coord, As_Object, As_Target_Cell, As_Target_Coordinate, As_Techno, As_Vessel, Is_Target_Building, Is_Target_Cell, Is_Target_Object, Is_Target_Vessel,
  Queue_Mission_Target_Missiontype_Target_Target, Sound_Effect_Coordinate, Sound_Effect, Target_Legal,
  AircraftTypeClass, AnimClass, BuildingClass, BulletClass, CCINIClass, CDTimerClass, FacingClass, FlyClass, FootClass, HouseTypeClass, InfantryClass, ObjectClass,
  ObjectTypeClass, RadioClass, TechnoClass, Untranslated, VesselClass,
  Aircraft, AircraftTypes, Buildings, BuildingTypes, BulletTypes, FLIGHT_LEVEL, G, Houses, HouseTypes, InfantryTypes, Map, MissionControl, Rule, Scen, Session, Teams, TeamTypes, Vessels,
  VesselTypes,
  type CCPtr, type Ref,
} from './all.ts'
import { Get_Build_Frame_Count } from '../formats/keyframe.ts'

/** C++ `to = from` for two facings: the current and the desired one. */
function Assign_Facing(to: FacingClass, from: FacingClass): void {
  to.Set_Current(from.Current())
  to.Set_Desired(from.Desired())
}

/** Whether the civilian evacuation of a mission counts this object. Other files of the C++ have a function of this name too. */
function _Counts_As_Civ_Evac(candidate: ObjectClass | null): boolean {
  if (candidate === null) return false

  // Only infantry objects can be considered for civilian evacuation action.
  if (candidate.What_Am_I() !== RTTI_INFANTRY) return false

  const inf = candidate as InfantryClass
  const Class = InfantryTypes.Raw_Ptr(inf.Class)

  // The special one-time infantry that appear in some missions.
  if (Class.Type === INFANTRY_EINSTEIN || Class.Type === INFANTRY_GENERAL || Class.Type === INFANTRY_DELPHI || Class.Type === INFANTRY_CHAN) return true

  // Tanya counts if the scenario is specially flagged for this.
  if (Scen.IsTanyaEvac && Class.Type === INFANTRY_TANYA) return true

  if (!Class.IsCivilian) return false

  // Technicians look like civilians, but are not considered a legal evacuation candidate.
  if (inf.IsTechnician) return false

  return true
}

// The cells that a flying aircraft overlaps, as offsets from its own.
const _list: readonly number[] = [
  -(MAP_CELL_W - 1), -MAP_CELL_W, -(MAP_CELL_W + 1),
  -1, 0, 1,
  MAP_CELL_W - 1, MAP_CELL_W, MAP_CELL_W + 1,
  -(MAP_CELL_W * 2 - 1), -(MAP_CELL_W * 2), -(MAP_CELL_W * 2 + 1),
  -(MAP_CELL_W * 3 - 1), -(MAP_CELL_W * 3), -(MAP_CELL_W * 3 + 1),
  REFRESH_EOL,
]

const _listbadger: readonly number[] = [
  -(MAP_CELL_W - 2), -(MAP_CELL_W - 1), -MAP_CELL_W, -(MAP_CELL_W + 1), -(MAP_CELL_W + 2),
  -2, -1, 0, 1, 2,
  MAP_CELL_W - 2, MAP_CELL_W - 1, MAP_CELL_W, MAP_CELL_W + 1, MAP_CELL_W + 2,
  -(MAP_CELL_W * 2 - 2), -(MAP_CELL_W * 2 - 1), -(MAP_CELL_W * 2), -(MAP_CELL_W * 2 + 1), -(MAP_CELL_W * 2 + 2),
  -(MAP_CELL_W * 3 - 2), -(MAP_CELL_W * 3 - 1), -(MAP_CELL_W * 3), -(MAP_CELL_W * 3 + 1), -(MAP_CELL_W * 3 + 2),
  REFRESH_EOL,
]

/**
 * In which order Exit_Object tries the cells around the aircraft. The C++ does not check whether one of the eight was free. If none was, it
 * reads the place behind the table. There lies the first voice of Response_Attack, and so the passenger faces west.
 */
const _toface: readonly number[] = [FACING_S, FACING_SW, FACING_SE, FACING_NW, FACING_NE, FACING_N, FACING_W, FACING_E, VOC_AFFIRM]

const _response_attack: readonly number[] = [VOC_AFFIRM, VOC_ACKNOWL]
const _response_move: readonly number[] = [VOC_ACKNOWL, VOC_AFFIRM]
const _response_select: readonly number[] = [VOC_VEHIC, VOC_REPORT, VOC_YESSIR, VOC_YESSIR, VOC_YESSIR, VOC_AWAIT]

export class AircraftClass extends FootClass {
  Fly = new FlyClass()
  Class: CCPtr = -1

  /** The facing of the body. It is the same as PrimaryFacing for fixed wing aircraft and can be another for helicopters. */
  SecondaryFacing: FacingClass = new FacingClass()

  /** It came with passengers. This stays set when they have left. */
  Passenger: boolean = false

  IsLanding: boolean = false
  IsTakingOff: boolean = false
  IsHoming: boolean = false
  IsHovering: boolean = false
  Jitter: number = 0

  /** When the aircraft next reveals the terrain around itself. */
  SightTimer: CDTimerClass = new CDTimerClass()

  /** How many attack runs are left. 8 bits with a sign. */
  AttacksRemaining: number = 0

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Aircraft.Avail() first. */
  static New(classid: number, house: number): AircraftClass | null {
    const object = Aircraft.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Aircraft(classid, house)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Aircraft()
    this.IsActive = false
    Aircraft.Free(this)
  }

  Construct_Aircraft(classid: number, house: number): void {
    this.Construct_Foot(RTTI_AIRCRAFT, Aircraft.ID(this), house)
    this.Class = AircraftTypes.Ptr(classid).ID
    Assign_Facing(this.SecondaryFacing, this.PrimaryFacing)
    this.Passenger = false
    this.IsLanding = false
    this.IsTakingOff = false
    this.IsHovering = false
    this.Jitter = 0
    this.SightTimer.Set(0)
    this.AttacksRemaining = 1

    const Class = AircraftTypes.Raw_Ptr(this.Class)

    // For two shooters, clear out the second shot flag -- it will be set the first time the object fires. For non two shooters, set the flag
    // since it will never be cleared and the second shot flag tells the system that normal rearm times apply.
    this.IsSecondShot = !Class.Is_Two_Shooter()
    Houses.Raw_Ptr(this.House).Tracking_Add(this)
    this.Ammo = Class.MaxAmmo
    this.Height = FLIGHT_LEVEL
    this.Strength = Class.MaxStrength
    this.NavCom = TARGET_NONE
  }

  Destruct_Aircraft(): void {
    if (G.GameActive && this.Class !== -1) {
      // Remove this member from any team it may be associated with. This must occur at the top most level of the inheritance hierarchy because
      // it may call virtual functions.
      if (this.Team !== -1) {
        Teams.Raw_Ptr(this.Team).Remove(this)
        this.Team = -1
      }

      Houses.Raw_Ptr(this.House).Tracking_Remove(this)

      // If there are any cargo members, delete them.
      while (this.Cargo.Is_Something_Attached()) {
        this.Cargo.Detach_Object()?.Delete()
      }

      this.Limbo()
      this.Class = -1
    }
    this.ID = -1
    this.Destruct_Foot()
  }

  static override Init(): void {
    Aircraft.Free_All()
  }

  override Unlimbo(coord: number, dir: number = DIR_N): boolean {
    if (super.Unlimbo(coord, dir)) {
      const Class = AircraftTypes.Raw_Ptr(this.Class)

      if (Class.Type === AIRCRAFT_BADGER || (Class.PrimaryWeapon !== null && Class.PrimaryWeapon.IsCamera)) {
        this.IsALoaner = true
      }

      // Ensure that the owning house knows about the new object.
      Houses.Raw_Ptr(this.House).AScan |= 1 << Class.Type
      Houses.Raw_Ptr(this.House).ActiveAScan |= 1 << Class.Type

      // Aircraft that are both passenger and cargo carrying will carry passengers at the expense of ammo.
      if (this.Cargo.Is_Something_Attached()) {
        this.Ammo = 0
        this.Passenger = true
      }

      // Forces the body of the helicopter to face the correct direction.
      this.SecondaryFacing.Set(dir)

      // Start rotor animation.
      if (!Class.IsFixedWing) {
        this.Stage.Set_Rate(1)
        this.Stage.Set_Stage(0)
      }

      // When starting at flight level, then give it speed. When landed then it must be stationary.
      if (this.Height === FLIGHT_LEVEL) {
        this.Set_Speed(0xFF)
      } else {
        this.Set_Speed(0)
      }
      return true
    }
    return false
  }

  /** The frame of the picture for the body. */
  Shape_Number(): number {
    const Class = AircraftTypes.Raw_Ptr(this.Class)
    const facing = this.SecondaryFacing.Current()
    let shapenum = 0

    switch (Class.Rotation) {
      case 32:
        shapenum = TechnoClass.BodyShape[Dir_To_32(facing)]!
        break

      case 16:
        shapenum = TechnoClass.BodyShape[Dir_To_16(facing) * 2]! >> 1
        break

      case 8:
        shapenum = TechnoClass.BodyShape[Dir_To_8(facing) * 4]! >> 2
        break

      default:
        break
    }

    /*
    **	If there is a door on this aircraft (Chinook), then adjust the
    **	shape number to match the door open state.
    */
    if (!this.Door.Is_Door_Closed()) {
      shapenum = Class.Rotation + this.Door.Door_Stage()
    }

    return shapenum
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('AircraftClass::Draw_It')
  }

  Draw_Rotors(_x: number, _y: number, _window: number): void {
    throw new Untranslated('AircraftClass::Draw_Rotors')
  }

  static INI_Name(): string {
    return 'AIRCRAFT'
  }

  /** Lines of the form `house,type,strength,cell,facing,mission`. */
  static Read_INI(ini: CCINIClass): void {
    const counter = ini.Entry_Count(this.INI_Name())
    for (let index = 0; index < counter; index++) {
      const entry = ini.Get_Entry(this.INI_Name(), index)

      // strtok: commas side by side count as one. A field that is missing is undefined.
      const token = ini.Get_String(this.INI_Name(), entry, null, 127).split(',').filter((part) => part !== '')
      const inhouse = HouseTypeClass.From_Name(token[0] ?? '')
      if (inhouse !== HOUSE_NONE) {
        const classid = AircraftTypeClass.From_Name(token[1] ?? '')

        if (classid !== AIRCRAFT_NONE) {
          const air = AircraftClass.New(classid, inhouse)
          if (air !== null) {
            const strength = token[2] !== undefined ? parseInt(token[2], 10) | 0 : 0
            const coord = token[3] !== undefined ? Cell_Coord((parseInt(token[3], 10) << 16) >> 16) : -1
            const dir = token[4] !== undefined ? parseInt(token[4], 10) & 0xFF : DIR_N

            if (!Map.In_Radar(Coord_Cell(coord))) {
              air.Delete()
            } else {
              air.Strength = (Int_Times_Fixed(AircraftTypes.Raw_Ptr(air.Class).MaxStrength, fixed(strength, 256)) << 16) >> 16
              if (air.Unlimbo(coord, dir)) {
                air.Assign_Mission(AircraftClass.Mission_From_Name(token[5] ?? ''))
              } else {
                air.Delete()
              }
            }
          }
        }
      }
    }
  }

  override Mission_Hunt(): number {
    const Class = AircraftTypes.Raw_Ptr(this.Class)

    if (Class.IsFixedWing) {
      if (this.TarCom !== this.NavCom) {
        this.Assign_Destination(this.TarCom)
      }

      const LOOK_FOR_TARGET = 0
      const TAKE_OFF = 1
      const FLY_TO_TARGET = 2
      const DROP_BOMBS = 3
      const REGROUP = 4
      switch (this.Status) {
        // Acquiring target stage.
        case LOOK_FOR_TARGET:
          if (Target_Legal(this.TarCom)) {
            this.Status = TAKE_OFF
            return 1
          } else {
            if (this.Team === -1) {
              if (Session.Type !== GAME_NORMAL) {
                this.Assign_Target(this.Greatest_Threat(THREAT_TIBERIUM))
              }
              if (!Target_Legal(this.TarCom)) {
                this.Assign_Target(this.Greatest_Threat(THREAT_NORMAL))
              }

              // If there is no target, then this aircraft should just do its normal thing.
              if (!Target_Legal(this.TarCom) && this.Team === -1) {
                this.Enter_Idle_Mode()
              }
            }
          }
          break

        // Make the aircraft take off from the airstrip.
        case TAKE_OFF:
          // If the aircraft is high enough to begin its mission, then do so.
          if (this.Process_Take_Off()) {
            this.IsTakingOff = false
            this.Set_Speed(0xFF)

            // After takeoff is complete, break radio contact.
            if (this.In_Radio_Contact()) {
              this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
            }

            this.Status = FLY_TO_TARGET
          }
          return 1

        // Homing in on target stage.
        case FLY_TO_TARGET:
          switch (this.Can_Fire(this.TarCom, 0)) {
            case FIRE_FACING:
              // Catch the case where it is tightly circling the target. In that case, increase the delay so that it has a chance to fly away
              // and break the circle cycle.
              if (this.In_Range_Target_Int(this.TarCom, 0) || this.Passenger) {
                return TICKS_PER_SECOND * 2
              }
              if (!this.PrimaryFacing.Is_Rotating() && Target_Legal(this.TarCom)) {
                this.PrimaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
              }
              break

            case FIRE_AMMO:
              this.Status = REGROUP
              break

            case FIRE_CANT:
            case FIRE_ILLEGAL:
              if (this.Mission === MISSION_ATTACK) {
                this.Status = REGROUP
              } else {
                this.Status = LOOK_FOR_TARGET
              }
              break

            case FIRE_OK:
              this.Status = DROP_BOMBS
              return 1

            default:
              if (!this.PrimaryFacing.Is_Rotating() && Target_Legal(this.TarCom)) {
                this.PrimaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
              }
              break
          }
          return (TICKS_PER_SECOND / 2) | 0

        // Dropping a stream of bombs phase.
        case DROP_BOMBS:
          switch (this.Can_Fire(this.TarCom, 0)) {
            case FIRE_OK: {
              let targ = As_Target_Coordinate(Coord_Move(this.Center_Coord(), this.SecondaryFacing.Current(), this.Weapon_Range(0) - 0x0200))
              if (Class.PrimaryWeapon !== null) {
                if (Class.PrimaryWeapon.IsCamera) {
                  this.Status = REGROUP
                } else {
                  Map.Array[As_Cell(this.TarCom)]!.Incoming(this.Coord, true)
                }

                // Force the target to be the actual target if this aircraft is equipped with homing projectile.
                if (Class.PrimaryWeapon.Bullet !== null && Class.PrimaryWeapon.Bullet.ROT > 0) {
                  targ = this.TarCom
                }
              }
              this.Fire_At(targ, 0)
              if (Class.Is_Two_Shooter()) {
                this.Fire_At(targ, 0)
              }
              return this.Arm.Value() | 0
            }

            case FIRE_RANGE:
            case FIRE_FACING:
              this.Status = FLY_TO_TARGET
              return TICKS_PER_SECOND * 4

            case FIRE_ILLEGAL:
              if (this.Mission === MISSION_ATTACK) {
                this.Status = REGROUP
              } else {
                this.Status = LOOK_FOR_TARGET
              }
              break

            case FIRE_CANT:
              this.Status = REGROUP
              break

            case FIRE_AMMO:
              this.AttacksRemaining = ((this.AttacksRemaining - 1) << 24) >> 24
              this.Status = REGROUP
              break

            default:
              break
          }
          return 1

        // Pull away to regroup for possibly another attack or a retreat.
        case REGROUP:
          if (this.Ammo === 0) {
            this.AttacksRemaining = 0
            if (this.Team !== -1) Teams.Raw_Ptr(this.Team).Remove(this)
            this.Enter_Idle_Mode()
          }

          if (
            this.Mission === MISSION_ATTACK ||
            (Class.PrimaryWeapon !== null && Class.PrimaryWeapon.IsCamera) ||
            (this.AttacksRemaining === 0 && !this.Cargo.Is_Something_Attached())
          ) {
            if (this.IsALoaner) {
              if (this.Team !== -1) Teams.Raw_Ptr(this.Team).Remove(this)
              this.Assign_Mission(MISSION_RETREAT)
              this.Commence()
            } else {
              if (this.Team === -1) this.Enter_Idle_Mode()
            }
            this.Commence()
          } else {
            this.Status = LOOK_FOR_TARGET
          }
          break

        default:
          break
      }
    } else {
      if (this.Ammo === 0) {
        if (this.Team !== -1) Teams.Raw_Ptr(this.Team).Remove(this)
        this.Enter_Idle_Mode()
      } else {
        if (!Target_Legal(this.TarCom)) {
          if (Session.Type !== GAME_NORMAL) {
            this.Assign_Target(this.Greatest_Threat(THREAT_TIBERIUM))
          }
          if (!Target_Legal(this.TarCom)) {
            this.Assign_Target(this.Greatest_Threat(THREAT_NORMAL))
          }
          if (!Target_Legal(this.TarCom)) {
            this.Enter_Idle_Mode()
            return 1
          }
        }

        this.Assign_Mission(MISSION_ATTACK)
        return 1
      }
    }
    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  override AI(): void {
    // A Mission change can always occur if the aircraft is landed or flying.
    if (!this.IsLanding && !this.IsTakingOff) {
      this.Commence()
    }

    // If during the base class AI the aircraft was destroyed, then bail from this AI routine early.
    super.AI()
    if (!this.IsActive) {
      return
    }

    // A Mission change can always occur if the aircraft is landed or flying.
    if (!this.IsLanding && !this.IsTakingOff) {
      this.Commence()
    }

    // Body rotation can occur even if the flying object is not actually moving.
    this.Rotation_AI()

    this.Movement_AI()

    // The cells under an aircraft do not know if there is an aircraft above it. As a consequence, all aircraft must redraw.
    if (this.In_Which_Layer() !== LAYER_GROUND) {
      this.Mark()
    }

    // Perform sighting every so often as controlled by the sight timer.
    if (this.IsOwnedByPlayer && AircraftTypes.Raw_Ptr(this.Class).SightRange !== 0 && this.SightTimer.Value() === 0) {
      this.Look()
      this.SightTimer.Set(TICKS_PER_SECOND)
    }

    if (this.Landing_Takeoff_AI()) {
      return
    }

    // Always flag the map draw process to occur if there is an aircraft in the view.
    if (Map.In_View(Coord_Cell(this.Coord))) {
      Map.Flag_To_Redraw(false)
      Map.IsToRedraw_Display = true
    }

    // When aircraft leave the edge of the map, they might get destroyed.
    this.Edge_Of_World_AI()
  }

  override Overlap_List_Bool(redraw = false): readonly number[] {
    const Class = AircraftTypes.Raw_Ptr(this.Class)

    if (redraw || this.Height !== 0) {
      if (!this.IsSelected && Class.DimensionData !== null && Class.IsFixedWing) {
        const image = Class.Get_Image_Data()
        const shape = Class.Frame_Dimensions(image, Math.min(this.Shape_Number(), Get_Build_Frame_Count(image as Uint8Array) - 1))

        /*
        **	Increase the rectangle for the aircraft since the aircraft could
        **	have its shape algorithmically rotated.
        */
        const rect = { X: shape.X - 5, Y: shape.Y - 5, Width: shape.Width + 10, Height: shape.Height + 10 }

        return Coord_Spillage_List_Rect(this.Coord, Union(rect, { ...rect, Y: rect.Y - Lepton_To_Pixel(this.Height) }), true)
      }

      if (Class.Type === AIRCRAFT_BADGER) {
        return _listbadger
      } else {
        return _list
      }
    }
    return Class.Overlap_List_Void()
  }

  override Mission_Unload(): number {
    if (AircraftTypes.Raw_Ptr(this.Class).IsFixedWing) {
      this.Assign_Target(this.NavCom)
      return this.Mission_Hunt()
    } else {
      const SEARCH_FOR_LZ = 0
      const FLY_TO_LZ = 1
      const LAND_ON_LZ = 2
      const UNLOAD_PASSENGERS = 3
      const TAKE_OFF = 4

      switch (this.Status) {
        // Search for an appropriate destination spot if one isn't already assigned.
        case SEARCH_FOR_LZ:
          if (this.Height === 0 && (Target_Legal(this.NavCom) || this.Coord === As_Coord(this.NavCom))) {
            this.Status = UNLOAD_PASSENGERS
          } else {
            if (!this.Is_LZ_Clear(this.NavCom)) {
              const foot = this.Cargo.Attached_Object()
              if (foot !== null && foot.Team !== -1 && TeamTypes.Raw_Ptr(Teams.Raw_Ptr(foot.Team).Class).Origin !== -1) {
                this.Assign_Destination(As_Target_Cell(Scen.Waypoint[TeamTypes.Raw_Ptr(Teams.Raw_Ptr(foot.Team).Class).Origin]!))
              } else {
                this.Assign_Destination(this.New_LZ(As_Target_Cell(Scen.Waypoint[WAYPT_REINF]!)))
                if (this.Team !== -1) {
                  Teams.Raw_Ptr(this.Team).Assign_Mission_Target(this.NavCom)
                }
              }
            } else {
              if (this.Height === FLIGHT_LEVEL) {
                this.Status = FLY_TO_LZ
              } else {
                this.Status = TAKE_OFF
              }
            }
          }
          break

        // Fly to destination.
        case FLY_TO_LZ:
          if (this.Is_LZ_Clear(this.NavCom)) {
            const distance = this.Process_Fly_To(true, this.NavCom)

            if (distance < 0x0100) {
              this.SecondaryFacing.Set_Desired(this.Pose_Dir())

              if (distance < 0x0010) {
                this.Status = LAND_ON_LZ
              }
              return 1
            } else {
              this.SecondaryFacing.Set_Desired(this.PrimaryFacing.Desired())
              return 5
            }
          } else {
            this.Status = SEARCH_FOR_LZ
          }
          break

        // Landing phase. Just delay until landing is complete. At that time, transition to the unloading phase.
        case LAND_ON_LZ:
          if (this.IsTakingOff) {
            this.Status = TAKE_OFF
          } else {
            if (this.Process_Landing()) {
              this.Status = UNLOAD_PASSENGERS
            }
          }
          return 1

        // Hold while unloading passengers. When passengers are unloaded the order for this transport gets changed to MISSION_RETREAT.
        case UNLOAD_PASSENGERS:
          if (!this.IsTethered) {
            if (this.Cargo.Is_Something_Attached()) {
              const unit = this.Cargo.Detach_Object()!

              // First thing is to lift the transport off of the map so that the unlimbo process for the passengers is more likely to succeed.
              Map.Pick_Up(Coord_Cell(this.Coord), this)

              if (!this.Exit_Object(unit)) {
                unit.Delete()
              }

              // Restore the transport back down on the map.
              Map.Place_Down(Coord_Cell(this.Coord), this)

              if (!this.Cargo.Is_Something_Attached()) {
                this.Enter_Idle_Mode()
              }
            } else {
              this.Enter_Idle_Mode()
            }
          }
          break

        // Aircraft is now taking off. Once the aircraft reaches flying altitude then it will either take off or look for another landing spot to
        // try again.
        case TAKE_OFF:
          if (this.Process_Take_Off()) {
            if (this.Cargo.Is_Something_Attached()) {
              this.Status = SEARCH_FOR_LZ

              // Break off radio contact with the helipad it is taking off from.
              if (this.In_Radio_Contact() && Map.Array[Coord_Cell(this.Coord)]!.Cell_Building() === this.Contact_With_Whom()) {
                this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
              }
            } else {
              this.Enter_Idle_Mode()
            }
          }
          return 1

        default:
          break
      }
    }
    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  /** Whether the landing zone is free to be landed upon. */
  Is_LZ_Clear(target: number): boolean {
    if (!Target_Legal(target)) return false
    const cell = As_Cell(target)
    if (!Map.In_Radar(cell)) return false

    // If the requested landing location is occupied, then only consider that location legal if the occupying object is in radio contact with
    // the aircraft. This presumes that the two objects know what they are doing.
    const object = Map.Array[cell]!.Cell_Object()
    if (object !== null) {
      if (object === this) return true

      if (this.In_Radio_Contact() && this.Contact_With_Whom() === object) {
        return true
      }
      return false
    }

    if (!Map.Array[cell]!.Is_Clear_To_Move(SPEED_TRACK, false, false)) return false

    return true
  }

  override Sort_Y(): number {
    return Coord_Add(this.Coord, 0x00800000)
  }

  override Mission_Retreat(): number {
    if (AircraftTypes.Raw_Ptr(this.Class).IsFixedWing) {
      if (this.Height < FLIGHT_LEVEL) {
        this.Height += 1
        return 3
      }
      return TICKS_PER_SECOND * 10
    }

    const TAKE_OFF = 0
    const FACE_MAP_EDGE = 1
    const KEEP_FLYING = 2
    switch (this.Status) {
      // Take off if landed.
      case TAKE_OFF:
        if (this.Process_Take_Off()) {
          this.Status = FACE_MAP_EDGE
        }
        return 1

      // Set facing and speed toward the friendly map edge.
      case FACE_MAP_EDGE:
        this.Set_Speed(0xFF)

        // The map edges are numbered clockwise from north, so the number of the house's edge is also a direction.
        this.PrimaryFacing.Set_Desired((Houses.Raw_Ptr(this.House).Control.Edge & 0x03) << 6)
        this.SecondaryFacing.Set_Desired(this.PrimaryFacing.Desired())
        this.Status = KEEP_FLYING
        break

      // Just do nothing since we are headed toward the map edge. When the edge is reached, the aircraft should be automatically eliminated.
      case KEEP_FLYING:
        break

      default:
        break
    }
    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  /** Starts to unload a passenger. Radio contact with it lasts until it is clear of the aircraft. */
  override Exit_Object(unit: TechnoClass | null): number {
    // Find a free cell to drop the unit off at.
    let cell = 0
    let face
    for (face = FACING_N; face < FACING_COUNT; face++) {
      cell = Adjacent_Cell(Coord_Cell(this.Coord), _toface[face]!)
      if (unit!.Can_Enter_Cell(cell) === MOVE_OK) break
    }

    // If the passenger can be placed on the map, then start it moving toward the destination cell and establish radio contact with the
    // transport. This is used to make sure that the transport waits until the passenger is clear before unloading the next passenger or
    // taking off.
    if (unit!.Unlimbo(this.Coord, Facing_Dir(_toface[face]!))) {
      unit!.Assign_Mission(MISSION_MOVE)
      unit!.Assign_Destination(As_Target_Cell(cell))
      if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, unit) === RADIO_ROGER) {
        this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_UNLOAD)
      }
      return 1
    }
    return 0
  }

  /** Drops one passenger by parachute. Returns the delay before the next. */
  Paradrop_Cargo(): number {
    const passenger = this.Cargo.Detach_Object()
    if (passenger !== null) {
      if (!passenger.Paradrop(this.Center_Coord())) {
        this.Cargo.Attach(passenger)
      } else {
        // Play a sound effect of the parachute opening.
        Sound_Effect_Coordinate(VOC_CHUTE1, this.Coord)

        if (this.Team !== -1) {
          Teams.Raw_Ptr(this.Team).Remove(passenger)
          if (Houses.Raw_Ptr(passenger.House).IsHuman) {
            this.Assign_Mission(MISSION_GUARD)
          } else {
            this.Assign_Mission(MISSION_HUNT)
          }
        }
        this.Arm.Set(0)
      }
    }
    return this.Arm.Value() | 0
  }

  override Fire_At(target: number, which = 0): BulletClass | null {
    // Passenger aircraft will actually paradrop their cargo instead of firing their weapon.
    if (this.Cargo.Is_Something_Attached()) {
      this.Paradrop_Cargo()
      return null
    }

    // If the weapon is actually a camera, then perform the "snapshot" of the ground instead of normal weapon fire.
    const Class = AircraftTypes.Raw_Ptr(this.Class)
    if (Class.PrimaryWeapon !== null && Class.PrimaryWeapon.IsCamera) {
      if (Houses.Raw_Ptr(this.House).Is_Ally_House(G.PlayerPtr)) {
        Map.Sight_From(Coord_Cell(this.Center_Coord()), 9, Houses.Raw_Ptr(this.House), false)
      }
      this.Ammo = 0
      this.Arm.Set(this.Rearm_Delay(this.IsSecondShot))
      return null
    }

    const bullet = super.Fire_At(target, which)

    if (bullet !== null) {
      // Falling bullets move at a speed proportionate to the delivery craft.
      if (BulletTypes.Raw_Ptr(bullet.Class).IsDropping) {
        bullet.Fly.Fly_Speed(40, MPH_MEDIUM_SLOW)
      }
    }
    return bullet
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage: Ref<number>, distance: number, warhead: number, source: TechnoClass | null = null, forced = false): number {
    // Flying aircraft take half damage.
    if (this.Height !== 0) {
      damage.Value = (damage.Value / 2) | 0
    }

    // Apply the damage to the aircraft.
    const res = super.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, distance, warhead, source, forced)

    // Special action is performed if the aircraft is killed -- the cargo is destroyed as well.
    switch (res) {
      case RESULT_DESTROYED:
        this.Kill_Cargo(source)
        this.Death_Announcement()
        AnimClass.New(ANIM_FBALL1, this.Target_Coord())

        // Parachute a survivor if possible.
        if (
          AircraftTypes.Raw_Ptr(this.Class).IsCrew &&
          Percent_Chance(90) &&
          Map.Array[Coord_Cell(this.Center_Coord())]!.Is_Clear_To_Move(SPEED_FOOT, true, false)
        ) {
          const infantry = InfantryClass.New(INFANTRY_E1, HouseTypes.Raw_Ptr(Houses.Raw_Ptr(this.House).Class).House)
          if (infantry !== null) {
            if (!infantry.Paradrop(this.Center_Coord())) {
              infantry.Delete()
            }
          }
        }

        this.Delete()
        break

      default:
        break
    }

    return res
  }

  /**
   * The nearest carrier of this house with room, for a helicopter, if it is nearer than `building`. The C++ has these lines in Mission_Move,
   * Enter_Idle_Mode and Mission_Guard.
   */
  Nearer_Carrier(building: TechnoClass | null): TechnoClass | null {
    if (!AircraftTypes.Raw_Ptr(this.Class).IsFixedWing) {
      let dist = 0x7FFFFFFF
      if (building !== null) dist = this.Distance_Abstract(building)
      for (let index = 0; index < Vessels.Count(); index++) {
        const ship = Vessels.Ptr(index)
        const Class = VesselTypes.Raw_Ptr(ship.Class)
        if (Class.Type === VESSEL_CARRIER && !ship.IsInLimbo && ship.IsActive && ship.House === this.House && ship.Cargo.How_Many() < Class.Max_Passengers()) {
          if (this.Distance_Abstract(ship) < dist || building === null) {
            building = ship
            dist = this.Distance_Abstract(ship)
          }
        }
      }
    }
    return building
  }

  override Mission_Move(): number {
    const Class = AircraftTypes.Raw_Ptr(this.Class)

    if (Class.IsFixedWing) {
      const TAKE_OFF = 0
      const FLY_TOWARD_TARGET = 1

      switch (this.Status) {
        case TAKE_OFF:
          // If the aircraft is high enough to begin its mission, then do so.
          if (this.Process_Take_Off()) {
            this.IsTakingOff = false
            this.Set_Speed(0xFF)

            // After takeoff is complete, break radio contact.
            if (this.In_Radio_Contact() && Map.Array[Coord_Cell(this.Coord)]!.Cell_Building() === this.Contact_With_Whom()) {
              this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
            }

            this.Status = FLY_TOWARD_TARGET
          }
          return 1

        case FLY_TOWARD_TARGET: {
          this.PrimaryFacing.Set_Desired(this.Direction_Target(this.NavCom))
          const distance = this.Distance_Target(this.NavCom)

          if (distance < 0x00C0) {
            let mission = MISSION_GUARD

            if (!this.IsALoaner) {
              // Normal aircraft try to find a good landing spot to rest.
              const building = this.Nearer_Carrier(this.Find_Docking_Bay(Class.Building, false))
              this.Assign_Destination(TARGET_NONE)
              if (
                building !== null &&
                (this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, building) === RADIO_ROGER || building.What_Am_I() === RTTI_VESSEL)
              ) {
                mission = MISSION_ENTER
                if (building.What_Am_I() === RTTI_VESSEL) {
                  this.Assign_Destination(building.As_Target())
                }
              } else {
                this.Assign_Destination(this.Good_LZ())

                // If this aircraft has nowhere else to go, meaning that there is no airfield available, then it has to crash.
                if (Is_Target_Cell(this.NavCom)) {
                  if (this.Process_Landing()) {
                    this.Strength = 1
                    this.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: this.Strength }, 0, WARHEAD_AP, null, true)
                    return 1
                  }
                  return 500
                }
                mission = MISSION_MOVE
              }
              this.Assign_Mission(mission)
              this.Commence()
            } else {
              if (this.Team === -1) {
                this.Enter_Idle_Mode()
              }
            }
            return 1
          }
          break
        }

        default:
          break
      }

      return 5
    }

    const VALIDATE_LZ = 0
    const TAKE_OFF = 1
    const FLY_TO_LZ = 2
    const LAND = 3
    switch (this.Status) {
      // Double check and change LZ if necessary.
      case VALIDATE_LZ:
        if (!Target_Legal(this.NavCom)) {
          this.Enter_Idle_Mode()
        } else {
          if (!this.Is_LZ_Clear(this.NavCom) || !this.Cell_Seems_Ok(As_Cell(this.NavCom))) {
            this.Assign_Destination(this.New_LZ(this.NavCom))
            if (this.Team !== -1) {
              Teams.Raw_Ptr(this.Team).Assign_Mission_Target(this.NavCom)
            }
          } else {
            this.Status = TAKE_OFF
          }
        }
        break

      // Take off if necessary.
      case TAKE_OFF:
        if (!Target_Legal(this.NavCom)) {
          this.Status = VALIDATE_LZ
        } else {
          if (this.Process_Take_Off()) {
            // After takeoff is complete, break radio contact with any helipad that this helicopter is taking off from.
            if (this.In_Radio_Contact() && Map.Array[Coord_Cell(this.Coord)]!.Cell_Building() === this.Contact_With_Whom()) {
              this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
            }

            this.Status = FLY_TO_LZ
          }
          return 1
        }
        break

      // Fly toward target.
      case FLY_TO_LZ:
        if (this.Is_LZ_Clear(this.NavCom)) {
          const distance = this.Process_Fly_To(true, this.NavCom)

          if (distance < 0x0080) {
            if (Target_Legal(this.TarCom)) {
              this.SecondaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
            } else {
              this.SecondaryFacing.Set_Desired(this.Pose_Dir())
            }

            if (distance < 0x0010) {
              this.Status = LAND
            }
            return 1
          }

          this.SecondaryFacing.Set_Desired(this.Direction_Target(this.NavCom))
        } else {
          this.Assign_Destination(this.New_LZ(this.NavCom))
          if (this.Team !== -1) {
            Teams.Raw_Ptr(this.Team).Assign_Mission_Target(this.NavCom)
          }
          if (!Target_Legal(this.NavCom)) {
            this.Status = LAND
          }
        }
        return 1

      // Land on target.
      case LAND:
        if (this.IsTakingOff) {
          this.Assign_Destination(this.New_LZ(this.NavCom))
          if (this.Team !== -1) {
            Teams.Raw_Ptr(this.Team).Assign_Mission_Target(this.NavCom)
          }
          this.Status = TAKE_OFF
        }
        if (this.Process_Landing()) {
          if (this.MissionQueue === MISSION_NONE) {
            this.Enter_Idle_Mode()
          }
        }
        return 1

      default:
        break
    }

    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  /** Finds an appropriate mission for an aircraft whose mission is in doubt, and dispatches it. */
  override Enter_Idle_Mode(_initial?: boolean): void {
    const Class = AircraftTypes.Raw_Ptr(this.Class)

    let mission = MISSION_GUARD
    if (Class.IsFixedWing) {
      if (this.In_Which_Layer() === LAYER_GROUND) {
        if (this.IsALoaner) {
          mission = MISSION_RETREAT
        } else {
          this.Assign_Destination(TARGET_NONE)
          this.Assign_Target(TARGET_NONE)
          mission = MISSION_GUARD
        }
      } else {
        // If this transport is a loaner and part of a team, then remove it from the team it is attached to.
        if ((this.IsALoaner && Houses.Raw_Ptr(this.House).IsHuman) || (!Houses.Raw_Ptr(this.House).IsHuman && this.Ammo === 0)) {
          if (this.Team !== -1 && Teams.Raw_Ptr(this.Team).Has_Entered_Map()) {
            Teams.Raw_Ptr(this.Team).Remove(this)
          }
        }
        if (this.Team !== -1) return

        // Weapon equipped helicopters that run out of ammo and were brought in as reinforcements will leave the map.
        if (this.Mission !== MISSION_ATTACK && this.IsALoaner && this.Ammo === 0 && Class.PrimaryWeapon !== null) {
          mission = MISSION_HUNT
        } else {
          if (!this.IsALoaner) {
            // Normal aircraft try to find a good landing spot to rest.
            const building = this.Find_Docking_Bay(Class.Building, false)
            this.Assign_Destination(TARGET_NONE)
            if (building !== null && this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, building) === RADIO_ROGER) {
              // Reset the mission status to avoid landing on the ground next to the airstrip.
              this.Status = 0
              if (this.IsLanding) {
                this.Process_Take_Off()
              }
              mission = MISSION_ENTER
            } else {
              mission = MISSION_RETREAT
            }
          }
        }
      }
    } else {
      if (this.In_Which_Layer() === LAYER_GROUND) {
        if (this.IsALoaner) {
          if (this.Cargo.Is_Something_Attached()) {
            // In the case of a computer controlled helicopter that hold passengers, don't unload when landing. Wait for specific instructions
            // from the controlling team.
            if (this.Team !== -1) {
              mission = MISSION_GUARD
            } else {
              mission = MISSION_UNLOAD
            }
          } else {
            mission = MISSION_RETREAT
          }
        } else {
          this.Assign_Destination(TARGET_NONE)
          this.Assign_Target(TARGET_NONE)
          mission = MISSION_GUARD
        }
      } else {
        if (this.Cargo.Is_Something_Attached()) {
          if (this.IsALoaner) {
            if (this.Team !== -1) {
              mission = MISSION_GUARD
            } else {
              mission = MISSION_UNLOAD
              this.Assign_Destination(this.Good_LZ())
            }
          } else {
            this.Assign_Destination(this.Good_LZ())
            mission = MISSION_MOVE
          }
        } else {
          // If this transport is a loaner and part of a team, then remove it from the team it is attached to.
          if ((this.IsALoaner && Houses.Raw_Ptr(this.House).IsHuman) || (!Houses.Raw_Ptr(this.House).IsHuman && this.Ammo === 0)) {
            if (this.Team !== -1 && Teams.Raw_Ptr(this.Team).Has_Entered_Map()) {
              Teams.Raw_Ptr(this.Team).Remove(this)
            }
          }

          if (Class.PrimaryWeapon !== null) {
            // Weapon equipped helicopters that run out of ammo and were brought in as reinforcements will leave the map.
            if (this.IsALoaner) {
              // If it has no ammo, then break off of the team and leave the map. If it can fight, then give it fighting orders.
              if (this.Ammo === 0) {
                if (this.Team !== -1) Teams.Raw_Ptr(this.Team).Remove(this)
                mission = MISSION_RETREAT
              } else {
                if (this.Team === -1) {
                  mission = MISSION_HUNT
                }
              }
            } else {
              // Normal aircraft try to find a good landing spot to rest.
              const building = this.Nearer_Carrier(this.Find_Docking_Bay(Class.Building, false))
              this.Assign_Destination(TARGET_NONE)
              if (
                building !== null &&
                (this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, building) === RADIO_ROGER || building.What_Am_I() === RTTI_VESSEL)
              ) {
                mission = MISSION_ENTER
                if (building.What_Am_I() === RTTI_VESSEL) {
                  this.Assign_Destination(building.As_Target())
                }
              } else {
                this.Assign_Destination(this.Good_LZ())
                mission = MISSION_MOVE
              }
            }
          } else {
            if (this.Team !== -1) return

            this.Assign_Destination(this.Good_LZ())
            mission = MISSION_MOVE
          }
        }
      }
    }
    this.Assign_Mission(mission)
    this.Commence()
  }

  /** Flies toward the destination, and slower close to it if so asked. Returns the distance that remains. */
  Process_Fly_To(slowdown: boolean, dest: number): number {
    if (AircraftTypes.Raw_Ptr(this.Class).IsFixedWing) slowdown = false

    let coord
    if (Is_Target_Building(dest)) {
      coord = As_Building(dest)!.Docking_Coord()
    } else {
      coord = As_Coord(dest)
    }
    let distance = this.Distance_Coordinate(coord)

    this.PrimaryFacing.Set_Desired(this.Direction_Coordinate(coord))

    if (slowdown) {
      let speed = Math.min(distance, 0x0300)
      speed = Math.min(Math.max((speed / 3) | 0, 0x0020), 0x00FF)
      if (this.Speed !== speed) {
        this.Set_Speed(speed)
      }
    }

    if (distance < 0x0010) {
      if (slowdown) {
        this.Set_Speed(0)
      }
      distance = 0
    }
    return distance
  }

  override Active_Click_With_Actiontype_Object(action: number, object: ObjectClass | null): void {
    action = this.What_Action_Object(object)

    switch (action) {
      case ACTION_NOMOVE:
        return

      case ACTION_ENTER:
        this.Player_Assign_Mission(MISSION_ENTER, TARGET_NONE, object!.As_Target())
        break

      case ACTION_SELF:
        this.Player_Assign_Mission(MISSION_UNLOAD, TARGET_NONE, TARGET_NONE)
        break

      default:
        break
    }
    super.Active_Click_With_Actiontype_Object(action, object)
  }

  override Active_Click_With_Actiontype_Cell(action: number, cell: number): void {
    super.Active_Click_With_Actiontype_Cell(action, cell)
  }

  override Player_Assign_Mission(mission: number, target: number = TARGET_NONE, destination: number = TARGET_NONE): void {
    if (G.AllowVoice) {
      if (mission === MISSION_ATTACK) {
        this.Response_Attack()
      } else {
        this.Response_Move()
      }
    }
    Queue_Mission_Target_Missiontype_Target_Target(this.As_Target(), mission, target, destination)
  }

  override What_Action_Object(target: ObjectClass | null): number {
    const Class = AircraftTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    let action = super.What_Action_Object(target)

    if (action === ACTION_SELF && this.Cargo.How_Many() === 0) {
      action = ACTION_NONE
    }

    if (action === ACTION_ATTACK && Class.PrimaryWeapon === null) {
      action = ACTION_NONE
    }

    if (
      House.IsPlayerControl &&
      House.Is_Ally_Object(target) &&
      target!.What_Am_I() === RTTI_BUILDING &&
      this.Transmit_Message_Radiomessagetype_Radio(RADIO_CAN_LOAD, target as BuildingClass) === RADIO_ROGER
    ) {
      action = ACTION_ENTER
    }
    if (
      !Class.IsFixedWing &&
      House.IsPlayerControl &&
      House.Is_Ally_Object(target) &&
      target!.What_Am_I() === RTTI_VESSEL &&
      VesselTypes.Raw_Ptr((target as VesselClass).Class).Type === VESSEL_CARRIER &&
      this.Transmit_Message_Radiomessagetype_Radio(RADIO_CAN_LOAD, target as VesselClass) === RADIO_ROGER
    ) {
      action = ACTION_ENTER
    }

    if (Class.IsFixedWing && action === ACTION_MOVE) {
      action = ACTION_NOMOVE
    }

    if (action === ACTION_NONE) {
      action = this.What_Action_Cell(Coord_Cell(target!.Center_Coord()))
    }

    // Special return to friendly repair factory action.
    if (House.IsPlayerControl && action === ACTION_SELECT && target!.What_Am_I() === RTTI_BUILDING) {
      const building = target as BuildingClass
      if (BuildingTypes.Raw_Ptr(building.Class).Type === STRUCT_REPAIR && !building.In_Radio_Contact() && !building.Cargo.Is_Something_Attached()) {
        action = ACTION_ENTER
      }
    }

    return action
  }

  override What_Action_Cell(cell: number): number {
    const Class = AircraftTypes.Raw_Ptr(this.Class)

    let action = super.What_Action_Cell(cell)

    if (action === ACTION_MOVE && Session.Type === GAME_NORMAL && !Map.Array[cell]!.IsVisible) {
      action = ACTION_NOMOVE
    }

    if (action === ACTION_ATTACK && Class.PrimaryWeapon === null) {
      action = ACTION_NONE
    }

    if (Class.IsFixedWing && action === ACTION_MOVE) {
      action = ACTION_NOMOVE
    }

    return action
  }

  /** The facing that the aircraft should assume when landing. Fixed wing aircraft always face down the runway. */
  Pose_Dir(): number {
    const Class = AircraftTypes.Raw_Ptr(this.Class)
    if (Class.Type === AIRCRAFT_TRANSPORT) {
      return DIR_N
    }
    if (Class.IsFixedWing) {
      return DIR_E
    }
    return DIR_NE
  }

  override Mission_Attack(): number {
    if (AircraftTypes.Raw_Ptr(this.Class).IsFixedWing) {
      return this.Mission_Hunt()
    }

    const VALIDATE_AZ = 0
    const PICK_ATTACK_LOCATION = 1
    const TAKE_OFF = 2
    const FLY_TO_POSITION = 3
    const FIRE_AT_TARGET = 4
    const FIRE_AT_TARGET2 = 5
    const RETURN_TO_BASE = 6
    switch (this.Status) {
      // Double check target and validate the attack zone.
      case VALIDATE_AZ:
        if (!Target_Legal(this.TarCom)) {
          this.Status = RETURN_TO_BASE
        } else {
          this.Status = PICK_ATTACK_LOCATION
        }
        break

      // Pick a good location to attack from.
      case PICK_ATTACK_LOCATION:
        if (!Target_Legal(this.TarCom)) {
          this.Status = RETURN_TO_BASE
        } else {
          this.Assign_Destination(this.Good_Fire_Location(this.TarCom))
          if (Target_Legal(this.NavCom)) {
            this.Status = TAKE_OFF
          } else {
            this.Status = RETURN_TO_BASE
          }
        }
        break

      // Take off (if necessary).
      case TAKE_OFF:
        if (!Target_Legal(this.TarCom)) {
          this.Status = RETURN_TO_BASE
        } else {
          if (this.Process_Take_Off()) {
            this.Status = FLY_TO_POSITION

            // Break off radio contact with the helipad it is taking off from.
            if (this.In_Radio_Contact() && Map.Array[Coord_Cell(this.Coord)]!.Cell_Building() === this.Contact_With_Whom()) {
              this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
            }

            // Start flying toward the destination by skewing at first. As the flight progresses, the body will rotate to face the direction of
            // travel. The C++ also limits the difference to -128 to 128, but it is 8 bits wide.
            const diff = this.SecondaryFacing.Difference(this.Direction_Target(this.NavCom))
            this.PrimaryFacing.Set(this.SecondaryFacing.Current() + diff)
          }
          return 1
        }
        break

      // Fly to attack location.
      case FLY_TO_POSITION:
        if (Target_Legal(this.TarCom)) {
          // If the navcom was cleared mysteriously, then try to pick a new attack location. This is a likely event if the player clicks on a new
          // target while in flight to an existing target.
          if (!Target_Legal(this.NavCom)) {
            this.Status = PICK_ATTACK_LOCATION
            return 1
          }

          const distance = this.Process_Fly_To(true, this.NavCom)

          if (distance < 0x0200) {
            this.SecondaryFacing.Set_Desired(this.Direction_Target(this.TarCom))

            if (distance < 0x0010) {
              this.Status = FIRE_AT_TARGET
              this.Assign_Destination(TARGET_NONE)
            }
          } else {
            this.SecondaryFacing.Set_Desired(Direction(this.Fire_Coord(0), As_Coord(this.NavCom)))
            return 1
          }
        } else {
          this.Status = RETURN_TO_BASE
        }
        return 1

      // Fire at the target.
      case FIRE_AT_TARGET:
        if (!Target_Legal(this.TarCom)) {
          this.Status = RETURN_TO_BASE
          return 1
        }

        this.PrimaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
        this.SecondaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
        switch (this.Can_Fire(this.TarCom, 0)) {
          case FIRE_CLOAKED:
            this.Do_Uncloak()
            break

          case FIRE_OK:
            this.Fire_At(this.TarCom, 0)
            Map.Array[As_Cell(this.TarCom)]!.Incoming(this.Coord, true)
            this.Status = FIRE_AT_TARGET2
            break

          case FIRE_REARM:
          case FIRE_FACING:
            break

          default:
            if (this.Ammo === 0) {
              this.Status = RETURN_TO_BASE
            } else {
              this.Status = FIRE_AT_TARGET2
            }
            break
        }
        return 1

      // Fire at the target.
      case FIRE_AT_TARGET2:
        if (!Target_Legal(this.TarCom)) {
          this.Status = RETURN_TO_BASE
          return 1
        }

        this.PrimaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
        this.SecondaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
        switch (this.Can_Fire(this.TarCom, 0)) {
          case FIRE_CLOAKED:
            this.Do_Uncloak()
            break

          case FIRE_REARM:
            break

          case FIRE_OK:
            this.Fire_At(this.TarCom, 0)
            Map.Array[As_Cell(this.TarCom)]!.Incoming(this.Coord, true)

            if (this.Ammo !== 0) {
              this.Status = Rule.IsCurleyShuffle ? PICK_ATTACK_LOCATION : FIRE_AT_TARGET
            } else {
              this.Status = RETURN_TO_BASE
            }
            break

          default:
            if (this.Ammo === 0) {
              this.Status = RETURN_TO_BASE
            } else {
              if (!this.In_Range_Target_Int(this.TarCom)) {
                this.Status = PICK_ATTACK_LOCATION
              } else {
                this.Status = Rule.IsCurleyShuffle ? PICK_ATTACK_LOCATION : FIRE_AT_TARGET
              }
            }
            break
        }
        break

      // Fly back to landing spot.
      case RETURN_TO_BASE:
        // Break off of firing at the target if there is no more point in attacking it this mission. The player will reassign a target for the
        // next mission.
        if (this.Ammo === 0 && (this.IsALoaner || Houses.Raw_Ptr(this.House).IsHuman)) {
          this.Assign_Target(TARGET_NONE)
        }
        this.Assign_Destination(TARGET_NONE)
        this.Enter_Idle_Mode()
        break

      default:
        break
    }

    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  /** The given landing zone if it is good, or else a good one nearby. So several aircraft can get the same one and land without conflict. */
  New_LZ(oldlz: number): number {
    if (Target_Legal(oldlz) && (!this.Is_LZ_Clear(oldlz) || !this.Cell_Seems_Ok(As_Cell(oldlz)))) {
      const coord = As_Coord(oldlz)

      // Scan outward in a series of concentric rings up to certain distance in cells.
      for (let radius = 0; radius < ((Rule.LZScanRadius / CELL_LEPTON_W) | 0); radius++) {
        const modifier = Random_Pick(FACING_N, FACING_NW)
        let lastcell = -1

        // Perform a radius scan out from the original center location. Try to find a cell that is allowed to be a legal LZ.
        for (let facing = FACING_N; facing < FACING_COUNT; facing++) {
          const newcell = Coord_Cell(Coord_Move(coord, Facing_Dir(facing + modifier), radius * ICON_LEPTON_W))
          if (Map.In_Radar(newcell)) {
            const newtarget = As_Target_Cell(newcell)

            if (newcell !== lastcell && this.Is_LZ_Clear(newtarget) && this.Cell_Seems_Ok(newcell)) {
              return newtarget
            }
            lastcell = newcell
          }
        }
      }
    }
    return oldlz
  }

  override Receive_Message(from: RadioClass | null, message: number, param: Ref<number>): number {
    const Class = AircraftTypes.Raw_Ptr(this.Class)

    switch (message) {
      case RADIO_PREPARED:
        if (Target_Legal(this.TarCom)) return RADIO_NEGATIVE
        if ((this.Height === 0 && this.Ammo === Class.MaxAmmo) || (this.Height > 0 && this.Ammo > 0)) return RADIO_ROGER
        return RADIO_NEGATIVE

      // Something disastrous has happened to the object in contact with. Fall back and regroup. This means that any landing process is
      // immediately aborted.
      case RADIO_RUN_AWAY:
        if (this.IsLanding) {
          this.IsLanding = false
          this.IsTakingOff = true
        }
        if (Class.IsFixedWing) {
          this.Assign_Destination(this.Good_LZ())
          if (!Target_Legal(this.NavCom)) {
            this.Assign_Mission(MISSION_RETREAT)
          } else {
            this.Assign_Mission(MISSION_MOVE)
          }
        } else {
          this.Scatter(0, true)
        }
        break

      // The ground control requests that this specified landing spot be used.
      case RADIO_MOVE_HERE:
        super.Receive_Message(from, message, param)
        if (Is_Target_Building(param.Value)) {
          if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_CAN_LOAD, As_Techno(param.Value)) !== RADIO_ROGER) {
            return RADIO_NEGATIVE
          }
          this.Assign_Mission(MISSION_ENTER)
          this.Assign_Destination(param.Value)
        } else {
          this.Assign_Mission(MISSION_MOVE)
          this.Assign_Destination(param.Value)
        }
        this.Commence()
        return RADIO_ROGER

      // Ground control is requesting if the aircraft requires navigation direction.
      case RADIO_NEED_TO_MOVE:
        super.Receive_Message(from, message, param)
        if (!Target_Legal(this.NavCom) && !this.IsTakingOff && !this.IsLanding) {
          return RADIO_ROGER
        }
        return RADIO_NEGATIVE

      // This message is sent by the passenger when it determines that it has entered the transport.
      case RADIO_IM_IN:
        if (this.Cargo.How_Many() === Class.Max_Passengers()) {
          this.Door.Close_Door(5, 4)
        }

        // If a civilian has entered the transport, then the transport will immediately fly off the map.
        if (_Counts_As_Civ_Evac(from)) {
          this.Assign_Mission(MISSION_RETREAT)
        }
        return RADIO_ATTACH

      // Docking maintenance message received. Check to see if new orders should be given to the impatient unit.
      case RADIO_DOCKING:
        if (Class.Max_Passengers() > 0 && this.Cargo.How_Many() < Class.Max_Passengers()) {
          super.Receive_Message(from, message, param)

          if (!this.IsTethered && !this.IsLanding && !this.IsTakingOff && this.Height === 0) {
            this.Door.Open_Door(5, 4)

            // If the potential passenger needs someplace to go, then figure out a good spot and tell it to go.
            if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_NEED_TO_MOVE, from) === RADIO_ROGER) {
              const cell = { Value: 0 }
              this.Desired_Load_Dir(from, cell)

              // If no adjacent free cells are detected, then passenger loading cannot occur. Break radio contact. (Desired_Load_Dir then
              // leaves the last cell that it tried, not 0, so the C++ sends the passenger there.)
              if (cell.Value === 0) {
                this.Transmit_Message_Radiomessagetype_Radio(RADIO_OVER_OUT, from)
              } else {
                param.Value = As_Target_Cell(cell.Value)

                // Tell the potential passenger where it should go. If the passenger is already at the staging location, then tell it to move onto
                // the transport directly.
                if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_MOVE_HERE, param, from) === RADIO_YEA_NOW_WHAT) {
                  param.Value = this.As_Target()
                  this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_TETHER)
                  if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_MOVE_HERE, param, from) !== RADIO_ROGER) {
                    this.Transmit_Message_Radiomessagetype_Radio(RADIO_OVER_OUT, from)
                  } else {
                    this.Contact_With_Whom()!.Unselect()
                  }
                }
              }
            }
          }
          return RADIO_ROGER
        }
        break

      // Asks if the passenger can load on this transport.
      case RADIO_CAN_LOAD:
        if (Class.Max_Passengers() === 0 || from === null || !Houses.Raw_Ptr(this.House).Is_Ally_Housestype(from.Owner())) return RADIO_STATIC
        if (this.Cargo.How_Many() < Class.Max_Passengers()) {
          return RADIO_ROGER
        }
        return RADIO_NEGATIVE

      default:
        break
    }

    // Let the base class take over processing this message.
    return super.Receive_Message(from, message, param)
  }

  /** Where passengers should line up: `moveto` gets the cell. Returns the direction that the helicopter should face. */
  override Desired_Load_Dir(object: ObjectClass | null, moveto: Ref<number>): number {
    const center = Coord_Cell(this.Center_Coord())
    for (let sweep = FACING_N; sweep < FACING_S; sweep++) {
      for (const facing of [FACING_S + sweep, FACING_S - sweep]) {
        moveto.Value = Adjacent_Cell(center, facing)
        if (
          Map.In_Radar(moveto.Value) &&
          (Coord_Cell(object!.Center_Coord()) === moveto.Value || Map.Array[moveto.Value]!.Is_Clear_To_Move(SPEED_FOOT, false, false))
        ) {
          return DIR_N
        }
      }
    }
    return DIR_N
  }

  /** Returns whether flight level is reached. */
  Process_Take_Off(): boolean {
    this.IsLanding = false
    this.IsTakingOff = true

    if (AircraftTypes.Raw_Ptr(this.Class).IsFixedWing) {
      this.Set_Speed(0xFF)
      if (this.Height === FLIGHT_LEVEL) {
        return true
      }
    } else {
      switch (this.Height) {
        case 0:
          this.Door.Close_Door(5, 4)
          Assign_Facing(this.PrimaryFacing, this.SecondaryFacing)
          break

        case FLIGHT_LEVEL / 2:
          this.PrimaryFacing.Set_Desired(this.Direction_Target(this.NavCom))
          break

        case FLIGHT_LEVEL - ((FLIGHT_LEVEL / 3) | 0):
          this.SecondaryFacing.Set_Desired(this.PrimaryFacing.Desired())
          this.Set_Speed(0x20)
          break

        case FLIGHT_LEVEL - ((FLIGHT_LEVEL / 5) | 0):
          this.Set_Speed(0x40)
          break

        case FLIGHT_LEVEL:
          this.Set_Speed(0xFF)
          this.IsTakingOff = false
          return true

        default:
          break
      }
    }
    return false
  }

  /** Returns whether the aircraft has completely landed. */
  Process_Landing(): boolean {
    this.IsTakingOff = false
    this.IsLanding = true

    const Class = AircraftTypes.Raw_Ptr(this.Class)
    if (Class.IsFixedWing) {
      const distance = this.Distance_Target(this.NavCom)

      if (distance > 0x0100) {
        this.SecondaryFacing.Set_Desired(Direction(this.Fire_Coord(0), As_Coord(this.NavCom)))
      }

      switch (this.Height) {
        case 0:
          this.Set_Speed(0)
          this.IsLanding = false
          return true

        default:
          this.Set_Speed(Int_Over_Fixed(Class.LandingSpeed, Houses.Raw_Ptr(this.House).AirspeedBias))
          break
      }
    } else {
      switch (this.Height) {
        case 0:
          this.IsLanding = false
          return true

        case FLIGHT_LEVEL / 2:
          this.Set_Speed(0)
          break

        case FLIGHT_LEVEL:
          break

        default:
          break
      }
    }
    return false
  }

  /** Whether the aircraft can land there. */
  override Can_Enter_Cell(cell: number, _facing?: number): number {
    if (!Map.In_Radar(cell)) return MOVE_NO

    const cellptr = Map.Array[cell]!

    const occupier = cellptr.Cell_Occupier()

    if (
      occupier === null ||
      !occupier.Is_Techno() ||
      Houses.Raw_Ptr((occupier as TechnoClass).House).Is_Ally_House(Houses.Raw_Ptr(this.House)) ||
      ((occupier as TechnoClass).Cloak !== CLOAKED &&
        G.ScenarioInit === 0 &&
        (occupier.What_Am_I() !== RTTI_BUILDING || !BuildingTypes.Raw_Ptr((occupier as BuildingClass).Class).IsInvisible))
    ) {
      if (!cellptr.Is_Clear_To_Move(SPEED_TRACK, false, false)) return MOVE_NO
    }

    if (Session.Type === GAME_NORMAL && this.IsOwnedByPlayer && !cellptr.IsMapped) {
      return MOVE_NO
    }

    return MOVE_OK
  }

  /** The place from where the target should be fired at, as a target. */
  Good_Fire_Location(target: number): number {
    if (Target_Legal(target)) {
      const range = this.Weapon_Range(0)
      const tcoord = As_Coord(target)
      let bestcell = 0
      let best2cell = 0
      let bestval = -1
      let best2val = -1

      // Try to get closer to a target that is moving.
      let altcoord = 0
      if (Is_Target_Object(target) && As_Object(target)!.Is_Foot()) {
        const alttarg = (As_Object(target) as FootClass).NavCom
        if (Target_Legal(alttarg)) {
          altcoord = As_Coord(alttarg)
        }
      }

      for (let r = range - 0x0100; r > 0x0100; r -= 0x0100) {
        for (let face = 0; face < 255; face += 16) {
          const newcoord = Coord_Move(tcoord, face, r)
          const newcell = Coord_Cell(newcoord)

          if (Map.In_Radar(newcell) && (Session.Type !== GAME_NORMAL || Map.Array[newcell]!.IsVisible) && this.Cell_Seems_Ok(newcell, true)) {
            let dist
            if (altcoord !== 0) {
              dist = Distance(newcoord, altcoord)
            } else {
              dist = this.Distance_Coordinate(newcoord)
            }
            if (bestval === -1 || dist < bestval) {
              best2val = bestval
              best2cell = bestcell
              bestval = dist
              bestcell = newcell
            }
          }
        }
        if (bestval !== -1) break
      }

      if (best2val === -1) {
        best2cell = bestcell
      }

      // If it found a good firing location, then return this location as a target value.
      if (bestval !== -1) {
        if (Percent_Chance(50)) {
          return As_Target_Cell(bestcell)
        } else {
          return As_Target_Cell(best2cell)
        }
      }
    }
    return TARGET_NONE
  }

  /** Whether no other aircraft is in the cell or heads for it. With `strict` this aircraft counts as well. */
  Cell_Seems_Ok(cell: number, strict = false): boolean {
    const astarget = As_Target_Cell(cell)
    for (let index = 0; index < Aircraft.Count(); index++) {
      const air = Aircraft.Ptr(index)
      if ((strict || air !== this) && !air.IsInLimbo) {
        if (Coord_Cell(air.Coord) === cell || air.NavCom === astarget) {
          return false
        }
      }
    }
    return true
  }

  /** The number of passengers of a transport, or how much ammunition is left. */
  override Pip_Count(): number {
    const Class = AircraftTypes.Raw_Ptr(this.Class)
    let retval = 0

    if (Class.Max_Passengers() > 0) {
      retval = this.Cargo.How_Many()
    } else {
      if (this.Ammo !== 0) {
        retval = Int_Times_Fixed(Class.Max_Pips(), fixed(this.Ammo, Class.MaxAmmo))
        if (retval === 0) retval = 1
      }
    }
    return retval
  }

  /** Flies to a building or a carrier for rearming or repair. Once contact is established, the ground controller commands the aircraft. */
  override Mission_Enter(): number {
    const Class = AircraftTypes.Raw_Ptr(this.Class)

    const INITIAL = 0
    const TAKEOFF = 1
    const ALTITUDE = 2
    const STACK = 3
    const DOWNWIND = 4
    const CROSSWIND = 5
    const TRAVEL = 6
    const LANDING = 7

    // Verify that it has a valid NavCom. If it doesn't then request one from the building this building is trying to land upon. If that fails,
    // then enter idle mode.
    if (!Target_Legal(this.NavCom) && this.In_Which_Layer() !== LAYER_GROUND) {
      if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_DOCKING) !== RADIO_ROGER) {
        this.Enter_Idle_Mode()
        return 1
      }
    }

    switch (this.Status) {
      case INITIAL:
        if (this.Height < FLIGHT_LEVEL || this.IsLanding) {
          this.Status = TAKEOFF
        } else {
          this.Status = ALTITUDE
        }
        break

      case TAKEOFF:
        if (this.Process_Take_Off()) {
          // After takeoff is complete, break radio contact with any helipad that this helicopter is taking off from.
          if (this.In_Radio_Contact() && Map.Array[Coord_Cell(this.Coord)]!.Cell_Building() === this.Contact_With_Whom()) {
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
          }
          this.Status = ALTITUDE
        }
        break

      case ALTITUDE:
        // Establish radio contact with the building this helicopter is trying to land at.
        if (this.In_Radio_Contact()) {
          if (!Target_Legal(this.NavCom)) {
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_DOCKING)
            if (!Target_Legal(this.NavCom)) {
              this.Enter_Idle_Mode()
              return 1
            }
          }
          this.Status = STACK
        } else {
          const tech = As_Techno(this.NavCom)
          if (tech !== null && this.Transmit_Message_Radiomessagetype_Radio(RADIO_CAN_LOAD, tech) === RADIO_ROGER) {
            this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, tech)
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_DOCKING)
            this.Status = STACK
          } else {
            // Sent back to its airfield and on again while it takes off, an aircraft has a cell in NavCom. The original then asks a missing object for its
            // kind, and dies.
            if (tech === null || tech.What_Am_I() !== RTTI_VESSEL) {
              this.Assign_Destination(TARGET_NONE)
              this.Enter_Idle_Mode()
            }
          }
        }
        break

      case STACK:
        if (Class.IsFixedWing) {
          if (this.Process_Fly_To(true, this.Landing_Point(CHECK_STACK)) < 0x0080) {
            this.Status = DOWNWIND
          }
        } else {
          this.Status = DOWNWIND
        }
        break

      case DOWNWIND:
        if (Class.IsFixedWing) {
          this.Set_Speed(200)
          if (this.Process_Fly_To(true, this.Landing_Point(CHECK_DOWNWIND)) < 0x0080) {
            this.Status = CROSSWIND
          }
        } else {
          this.Status = CROSSWIND
        }
        break

      case CROSSWIND:
        if (Class.IsFixedWing) {
          this.Set_Speed(140)
          if (this.Process_Fly_To(true, this.Landing_Point(CHECK_CROSSWIND)) < 0x0080) {
            this.Status = TRAVEL
          }
        } else {
          this.Status = TRAVEL
        }
        break

      case TRAVEL:
        this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_DOCKING)
        if (!this.In_Radio_Contact() && !Is_Target_Vessel(this.NavCom)) {
          this.Assign_Destination(TARGET_NONE)
          this.Enter_Idle_Mode()
        } else {
          const distance = this.Process_Fly_To(true, this.NavCom)

          if (Class.IsFixedWing) {
            if (distance < 0x0400) {
              this.Status = LANDING
            }
            return 1
          } else {
            if (distance < 0x0080) {
              if (Target_Legal(this.TarCom)) {
                this.SecondaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
              } else {
                this.SecondaryFacing.Set_Desired(this.Pose_Dir())
              }

              if (Is_Target_Vessel(this.NavCom) && !this.In_Radio_Contact()) {
                this.Enter_Idle_Mode()
                break
              }
              if (distance < 0x0010) {
                this.Status = LANDING
                if (Is_Target_Vessel(this.NavCom) && As_Vessel(this.NavCom)!.NavCom !== TARGET_NONE) {
                  this.Status = TRAVEL
                }
              }
              break
            } else {
              this.SecondaryFacing.Set_Desired(this.Direction_Target(this.NavCom))
            }
          }
          return 3
        }
        break

      case LANDING:
        if (this.IsTakingOff && !Class.IsFixedWing) {
          this.Assign_Destination(TARGET_NONE)
          this.Enter_Idle_Mode()
        }
        // If we were trying to land on a carrier and it moved, take off again.
        if (As_Vessel(this.NavCom) !== null && !this.In_Radio_Contact()) {
          this.Status = INITIAL
          break
        }
        if (this.Process_Landing()) {
          switch (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_IM_IN)) {
            case RADIO_ROGER:
              this.Assign_Mission(MISSION_GUARD)
              break

            case RADIO_ATTACH:
              if (this.Contact_With_Whom()!.What_Am_I() !== RTTI_VESSEL) this.Limbo()
              this.Contact_With_Whom()!.Cargo.Attach(this)
              break

            default:
              this.Enter_Idle_Mode()
          }
        }
        break

      default:
        break
    }
    return 1
  }

  /** For Mission_Enter: a point on the way around the airstrip that NavCom names, or NavCom itself if it is no building. */
  Landing_Point(cp: number): number {
    const building = As_Building(this.NavCom)
    if (building !== null) {
      return As_Target_Cell(building.Check_Point(cp))
    } else {
      return this.NavCom
    }
  }

  /** A place to land without a helipad: near the building of this house that is closest, or else right here. It may not be a clear cell. */
  Good_LZ(): number {
    const Class = AircraftTypes.Raw_Ptr(this.Class)

    // Scan through all of the buildings and try to land near the helipad (if there is one) or the nearest friendly building.
    let bestcell = 0
    let bestdist = -1
    for (let index = 0; index < Buildings.Count(); index++) {
      const building = Buildings.Ptr(index)

      if (!building.IsInLimbo && building.House === this.House) {
        let dist = this.Distance_Abstract(building)
        if (BuildingTypes.Raw_Ptr(building.Class).Type === Class.Building) {
          dist = (dist / 4) | 0
        }
        if (bestdist === -1 || dist < bestdist) {
          bestdist = dist
          bestcell = Coord_Cell(building.Center_Coord())
        }
      }
    }

    // Return with the suitable location if one was found.
    if (bestdist !== -1) {
      return As_Target_Cell(bestcell)
    }

    // No good location was found. Just try to land here.
    return As_Target_Cell(Coord_Cell(this.Coord))
  }

  /** `speed` is a fraction of full speed: 0x00 is stopped, 0xFF is full speed. */
  override Set_Speed(speed: number): void {
    super.Set_Speed(speed)

    const maxspeed = Int_Times_Fixed(AircraftTypes.Raw_Ptr(this.Class).MaxSpeed, this.SpeedBias)
    const sp = Math.min(Int_Times_Fixed(maxspeed, Houses.Raw_Ptr(this.House).AirspeedBias), MPH_LIGHT_SPEED)
    this.Fly.Fly_Speed(speed, sp)
  }

  override Fire_Direction(): number {
    return this.SecondaryFacing.Current()
  }

  override Turret_Facing(): number {
    return this.SecondaryFacing.Current()
  }

  override Class_Of(): ObjectTypeClass {
    return AircraftTypes.Raw_Ptr(this.Class)
  }

  override Scatter(_threat: number, _forced?: boolean, _nokidding?: boolean): void {
    // Certain missions prevent scattering regardless of whether it would be a good idea or not.
    if (!MissionControl[this.Mission]!.IsScatter) return

    // Fixed wing aircraft never scatter.
    if (AircraftTypes.Raw_Ptr(this.Class).IsFixedWing) return

    if (this.IsLanding || this.Height === 0) {
      this.IsLanding = false
      this.IsTakingOff = true
    }
    this.Enter_Idle_Mode()
  }

  override Mission_Guard(): number {
    if (this.Height === FLIGHT_LEVEL) {
      // If part of a team, then do nothing, since the team handler will take care of giving this aircraft a mission.
      if (this.Team !== -1) {
        if (Target_Legal(this.NavCom)) {
          this.Assign_Mission(MISSION_MOVE)
        }
        return MissionControl[this.Mission]!.Normal_Delay()
      }

      if (AircraftTypes.Raw_Ptr(this.Class).PrimaryWeapon === null) {
        this.Assign_Destination(As_Target_Cell(Coord_Cell(this.Coord)))
        this.Assign_Mission(MISSION_MOVE)
      } else {
        if (this.Team === -1) this.Enter_Idle_Mode()
      }
      return 1
    }
    const House = Houses.Raw_Ptr(this.House)
    if (House.IsHuman) return MissionControl[this.Mission]!.Normal_Delay()

    // If the aircraft is very badly damaged, then it will search for a repair bay first.
    if (House.Available_Money() >= 100 && this.Health_Ratio() <= Rule.ConditionYellow) {
      if (
        !this.In_Radio_Contact() ||
        (this.Height === 0 &&
          (this.Contact_With_Whom()!.What_Am_I() !== RTTI_BUILDING ||
            BuildingTypes.Raw_Ptr((this.Contact_With_Whom() as BuildingClass).Class).Type !== STRUCT_REPAIR))
      ) {
        const building = this.Find_Docking_Bay(STRUCT_REPAIR, true)
        if (building !== null) {
          this.Assign_Destination(building.As_Target())
          this.Assign_Target(TARGET_NONE)
          this.Assign_Mission(MISSION_ENTER)
          return 1
        }
      }
    }

    // If the aircraft cannot attack anything because of lack of ammo, abort any normal guard logic in order to look for a helipad to rearm.
    if (this.Ammo === 0 && this.Is_Weapon_Equipped()) {
      if (!this.In_Radio_Contact()) {
        const building = this.Nearer_Carrier(this.Find_Docking_Bay(STRUCT_HELIPAD, false))
        if (building !== null) {
          this.Assign_Destination(building.As_Target())
          this.Assign_Target(TARGET_NONE)
          this.Assign_Mission(MISSION_ENTER)
          return 1
        }
      }
    }

    // If the aircraft already has a target, then attack it if possible.
    if (Target_Legal(this.TarCom)) {
      this.Assign_Mission(MISSION_ATTACK)
      return 1
    }

    // Transport helicopters don't really do anything but just sit there.
    if (!this.Is_Weapon_Equipped()) {
      return TICKS_PER_SECOND * 3
    }

    // Computer controlled helicopters will defend themselves by bouncing around and looking for a free helipad.
    if (this.Height === 0 && !this.In_Radio_Contact()) {
      this.Scatter(0, true)
      return TICKS_PER_SECOND * 3
    }

    // Perform a special check to hunt for harvesters that are outside of the protective shield of their base.
    if (House.State !== STATE_ATTACKED) {
      const target = House.Find_Juicy_Target(this.Coord)

      if (Target_Legal(target)) {
        this.Assign_Target(target)
        this.Assign_Mission(MISSION_ATTACK)
      }
    }

    return super.Mission_Guard()
  }

  override Mission_Guard_Area(): number {
    if (this.Height === FLIGHT_LEVEL) {
      if (this.Team === -1) this.Enter_Idle_Mode()
      return 1
    }
    if (Houses.Raw_Ptr(this.House).IsHuman) return TICKS_PER_SECOND

    if (this.Height === 0 && !this.In_Radio_Contact()) {
      this.Scatter(0, true)
      return TICKS_PER_SECOND * 3
    }

    if (Target_Legal(this.TarCom)) {
      this.Assign_Mission(MISSION_ATTACK)
      return 1
    }
    return super.Mission_Guard_Area()
  }

  override Response_Attack(): void {
    const response = _response_attack[Sim_Random_Pick(0, _response_attack.length - 1)]!
    if (G.AllowVoice) {
      Sound_Effect(response, fixed(1), -(this.ID + 1))
    }
  }

  override Response_Move(): void {
    const response = _response_move[Sim_Random_Pick(0, _response_move.length - 1)]!
    if (G.AllowVoice) {
      Sound_Effect(response, fixed(1), -(this.ID + 1))
    }
  }

  override Response_Select(): void {
    const response = _response_select[Sim_Random_Pick(0, _response_select.length - 1)]!
    if (G.AllowVoice) {
      Sound_Effect(response, fixed(1), -(this.ID + 1))
    }
  }

  override Can_Fire(target: number, which = 0): number {
    if (this.Passenger && !this.Cargo.Is_Something_Attached()) {
      return FIRE_AMMO
    }

    const Class = AircraftTypes.Raw_Ptr(this.Class)
    const camera = Class.PrimaryWeapon !== null && Class.PrimaryWeapon.IsCamera
    const fudge = this.Passenger || (Class.PrimaryWeapon !== null && Class.PrimaryWeapon.Bullet !== null && Class.PrimaryWeapon.Bullet.IsParachuted)

    if (fudge && !camera && this.Ammo === 0 && !this.Passenger) {
      return FIRE_AMMO
    }

    // Passenger aircraft that wish to 'fire' actually are requesting to paradrop or 'throw out' the cargo. This is always allowed if the terrain
    // under the aircraft is generally clear.
    if (camera || (fudge && this.Passenger && this.Cargo.Is_Something_Attached())) {
      if (this.Arm.Value() !== 0) return FIRE_REARM

      if (this.Distance_Target(target) < (camera ? 0x0380 : 0x0200) && Map.In_Radar(Coord_Cell(this.Center_Coord()))) {
        return FIRE_OK
      }
      return FIRE_RANGE
    }

    const canfire = super.Can_Fire(target, which)

    if (canfire === FIRE_OK) {
      // Double check to make sure that the facing is roughly toward the target. If the difference is too great, then firing is temporarily
      // postponed.
      if (Class.IsFixedWing) {
        const diff = this.PrimaryFacing.Difference(this.Direction_Target(this.TarCom))
        if (Math.abs(diff) > (fudge ? 16 : 8)) {
          return FIRE_FACING
        }
      }
    }
    return canfire
  }

  /**
   * Gains or loses altitude, and moves the aircraft from one layer to the other. Landing is not entirely safe: returns whether the aircraft was
   * destroyed by it.
   */
  Landing_Takeoff_AI(): boolean {
    if (this.Door.Is_Door_Closed() && (this.IsLanding || this.IsTakingOff)) {
      const Class = AircraftTypes.Raw_Ptr(this.Class)
      const layer = this.In_Which_Layer()

      if (this.IsLanding) {
        this.Mark(MARK_UP)
        if (this.Height !== 0) this.Height -= Pixel_To_Lepton(1)
        if (this.Height <= 0) {
          this.Height = 0
          this.IsLanding = false
          this.Set_Speed(0)

          // If the NavCom now equals the destination, then clear out the NavCom.
          if (Coord_Cell(this.Center_Coord()) === As_Cell(this.NavCom)) {
            this.Assign_Destination(TARGET_NONE)
          }

          // If a fixed-wing aircraft just landed on the ground, blow him up.
          if (Class.IsFixedWing && this.Mission !== MISSION_ENTER) {
            this.Strength = 1

            const damage = { Value: this.Strength }
            Map.Remove(this, layer)
            this.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_AP, null, true)
            return true
          }

          if (Target_Legal(this.NavCom) && As_Techno(this.NavCom) === this.Contact_With_Whom()) {
            if (this.In_Radio_Contact() && this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_IM_IN) !== RADIO_ROGER) {
              this.Scatter(0, true)
            }
          }
        }
        this.Mark(MARK_DOWN)
      }
      if (this.IsTakingOff) {
        this.Mark(MARK_UP)
        this.Height += Pixel_To_Lepton(1)
        if (this.Height >= FLIGHT_LEVEL) {
          this.Height = FLIGHT_LEVEL
          this.IsTakingOff = false
        }
        this.Mark(MARK_DOWN)
      }

      // Make adjustments for altitude by moving from one layer to another as necessary.
      if (layer !== this.In_Which_Layer()) {
        // When the aircraft is about to enter the ground layer, perform on last check to see if it is legal to enter that location. If not, then
        // start the take off process. Let the normal logic handle this change of plans.
        let ok = true
        if (this.In_Which_Layer() === LAYER_GROUND && !this.IsTakingOff && !Class.IsFixedWing) {
          if (!this.Is_LZ_Clear(As_Target_Cell(Coord_Cell(this.Coord)))) {
            this.IsTakingOff = true
            this.Mark(MARK_UP)
            this.Height += Pixel_To_Lepton(1)
            this.Mark(MARK_DOWN)
            ok = false
          }
        }

        if (ok) {
          Map.Remove(this, layer)
          Map.Submit(this, this.In_Which_Layer())

          // When the aircraft is close to the ground, it should exist as a ground object. This aspect is controlled by the Place_Down and Pick_Up
          // functions.
          if (this.In_Which_Layer() === LAYER_GROUND) {
            this.Assign_Destination(TARGET_NONE)
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_TETHER)
            this.Look()
          } else {
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_UNTETHER)

            // If the navigation computer is not attached to the object this aircraft is in radio contact with, then assume that radio contact is
            // now superfluous. Break radio contact.
            if (this.In_Radio_Contact() && Target_Legal(this.NavCom) && this.NavCom !== this.Contact_With_Whom()!.As_Target()) {
              this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
            }
          }
        }
      }
    }
    return false
  }

  /** An aircraft that left the map after its mission is gone. Returns whether it is. */
  Edge_Of_World_AI(): boolean {
    if (!Map.In_Radar(Coord_Cell(this.Coord))) {
      if (this.Mission === MISSION_RETREAT) {
        // Check to see if there are any civilians aboard. If so, then flag the house that the civilian evacuation trigger event has been
        // fulfilled.
        while (this.Cargo.Is_Something_Attached()) {
          const obj = this.Cargo.Detach_Object()!

          // Flag the owning house that civ evacuation has occurred.
          if (_Counts_As_Civ_Evac(obj)) {
            Houses.Raw_Ptr(obj.House).IsCivEvacuated = true
          }

          if (obj.Team !== -1) Teams.Raw_Ptr(obj.Team).IsLeaveMap = true

          obj.Delete()
        }
        if (this.Team !== -1) {
          Teams.Raw_Ptr(this.Team).IsLeaveMap = true
        }
        this.Stun()
        this.Delete()
        return true
      }
    } else {
      this.IsLocked = true
    }
    return false
  }

  Movement_AI(): void {
    // If for some strange reason, there is a valid NavCom, but this aircraft is not in a movement order, then give it a movement order.
    if (Target_Legal(this.NavCom) && this.Mission === MISSION_GUARD && this.MissionQueue === MISSION_NONE) {
      this.Assign_Mission(MISSION_MOVE)
    }

    if (this.Speed !== 0) {
      if (this.In_Which_Layer() === LAYER_GROUND) {
        this.Mark(MARK_UP)
        this.Physics()
        this.Mark(MARK_DOWN)
      } else {
        this.Mark(MARK_CHANGE_REDRAW)
        if (this.Physics() !== RESULT_NONE) {
          this.Mark(MARK_CHANGE_REDRAW)
        }
      }
    }
  }

  /** C++ `Physics(Coord, PrimaryFacing)`, which moves Coord. */
  Physics(): number {
    const coord = { Value: this.Coord }
    const impact = this.Fly.Physics(coord, this.PrimaryFacing.Current())
    this.Coord = coord.Value
    return impact
  }

  Rotation_AI(): void {
    const Class = AircraftTypes.Raw_Ptr(this.Class)

    if (this.PrimaryFacing.Is_Rotating()) {
      this.Mark(MARK_CHANGE_REDRAW)
      if (this.PrimaryFacing.Rotation_Adjust(Class.ROT)) {
        this.Mark(MARK_CHANGE_REDRAW)
      }
    }
    if (Class.IsFixedWing) {
      Assign_Facing(this.SecondaryFacing, this.PrimaryFacing)
    }
    if (this.SecondaryFacing.Is_Rotating()) {
      this.Mark(MARK_CHANGE_REDRAW)
      if (this.SecondaryFacing.Rotation_Adjust(Class.ROT)) {
        this.Mark(MARK_CHANGE_REDRAW)
      }
    }
  }

  override Per_Cell_Process(why: number): void {
    super.Per_Cell_Process(why)
  }

  override Assign_Destination(dest: number): void {
    if (dest === this.NavCom) return

    // A fixed-wing plane trying to land will behave poorly if given a new destination while it's landing.
    if (Target_Legal(dest) && AircraftTypes.Raw_Ptr(this.Class).IsFixedWing && (this.IsLanding || (Target_Legal(this.NavCom) && dest !== this.NavCom))) {
      this.Process_Take_Off()
      this.Status = 0
    }
    super.Assign_Destination(dest)
  }

  override In_Which_Layer(): number {
    // Fixed wing aircraft must always be in the top layer if they are flying even though they may be low to the ground.
    if (AircraftTypes.Raw_Ptr(this.Class).IsFixedWing && this.Height > 0) {
      return LAYER_TOP
    }
    return super.In_Which_Layer()
  }

  override Look(incremental = false): void {
    let sight_range = this.Techno_Type_Class()!.SightRange

    // On the ground it looks a distance of one cell regardless of what its specified sight range is.
    if (this.Height === 0) {
      sight_range = 1
    }

    if (sight_range !== 0) {
      Map.Sight_From(Coord_Cell(this.Coord), sight_range, Houses.Raw_Ptr(this.House), incremental)
    }
  }
}
