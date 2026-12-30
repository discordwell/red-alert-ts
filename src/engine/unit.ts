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

// Translated to TypeScript and changed: UNIT.CPP and its header.
// UnitClass::Write_INI is not here: only the scenario editor writes missions.

import {
  ACTION_ATTACK, ACTION_CAPTURE, ACTION_ENTER, ACTION_HARVEST, ACTION_MOVE, ACTION_NOMOVE, ACTION_NONE, ACTION_NO_DEPLOY, ACTION_NO_ENTER,
  ACTION_SABOTAGE, ACTION_SELECT, ACTION_SELF, ANIM_CORPSE1, ANIM_MINE_EXP1, ANIM_NAPALM3, ANIM_NONE, ANIM_SMOKE_M, CELL_LEPTON_W, CLOAKED, DIFF_HARD,
  DIR_E, DIR_N, DIR_NE, DIR_NW, DIR_S, DIR_SE, DIR_SW, DIR_W, FACING_COUNT, FACING_N, FACING_NONE, FACING_NW, FACING_S, FACING_SE, FACING_SW,
  FIRE_CLOAKED, FIRE_FACING, FIRE_MOVING, FIRE_OK, FIRE_ROTATING, GAME_NORMAL, GRAYFADETIME, HOUSE_BAD, HOUSE_NONE, HOUSE_UKRAINE, HOUSE_USSR,
  ICON_PIXEL_W, INFANTRY_C1, INFANTRY_C7, INFANTRY_E1, INFANTRY_SPY, LAND_RIVER, LAND_ROCK, LAND_TIBERIUM, LAND_WATER, MAP_CELL_TOTAL, MAP_CELL_W,
  MARK_CHANGE, MARK_CHANGE_REDRAW, MARK_DOWN, MARK_OVERLAP_DOWN, MARK_OVERLAP_UP, MARK_UP, MISSION_ENTER, MISSION_GUARD, MISSION_GUARD_AREA,
  MISSION_HARVEST, MISSION_HUNT, MISSION_MOVE, MISSION_NONE, MISSION_REPAIR, MISSION_RETURN, MISSION_SLEEP, MISSION_STICKY, MISSION_UNLOAD, MOVE_CLOAK,
  MOVE_DESTROYABLE, MOVE_MOVING_BLOCK, MOVE_NO, MOVE_OK, MOVE_TEMP, OVERLAY_GEMS1, OVERLAY_GEMS2, OVERLAY_GEMS3, OVERLAY_GEMS4, OVERLAY_GOLD1,
  OVERLAY_GOLD2, OVERLAY_GOLD3, OVERLAY_GOLD4, OVERLAY_NONE, OVERLAY_SANDBAG_WALL, OVERLAY_WOOD_CRATE, PCP_END, PCP_ROTATION, RADIO_ATTACH,
  RADIO_BACKUP_NOW, RADIO_CAN_LOAD, RADIO_DOCKING, RADIO_HELLO, RADIO_IM_IN, RADIO_MOVE_HERE, RADIO_NEED_REPAIR, RADIO_NEED_TO_MOVE, RADIO_NEGATIVE,
  RADIO_OVER_OUT, RADIO_ROGER, RADIO_RUN_AWAY, RADIO_STATIC, RADIO_TETHER, RADIO_TRYING_TO_LOAD, RADIO_UNLOADED, RADIO_YEA_NOW_WHAT, RESULT_DESTROYED,
  RESULT_NONE, RTTI_BUILDING, RTTI_INFANTRY, RTTI_TERRAIN, RTTI_UNIT, RTTI_VESSEL, SMUDGE_NONE, SPC_CHRONO2, SPEED_FOOT, SPEED_TRACK, STRUCTF_CONST,
  STRUCTF_REFINERY, STRUCTF_REPAIR, STRUCT_APMINE, STRUCT_AVMINE, STRUCT_CONST, STRUCT_REFINERY, STRUCT_REPAIR, TARGET_NONE, TICKS_PER_MINUTE,
  TICKS_PER_SECOND, UNIT_ANT1, UNIT_ANT2, UNIT_ANT3, UNIT_APC, UNIT_CHRONOTANK, UNIT_DEMOTRUCK, UNIT_HARVESTER, UNIT_MAD, UNIT_MCV, UNIT_MINELAYER,
  UNIT_NONE, UNIT_PHASE, UNIT_TRUCK, UNIT_V2_LAUNCHER, VESSEL_CARRIER, VOC_MAD_CHARGE, VOC_MAD_EXPLODE, VOC_MINELAY1, VOC_PLACE_BUILDING_DOWN,
  VOC_SANDBAG, VOC_SQUISH, VOC_WALLKILL2, VOX_DEPLOY, VOX_MADTANK_DEPLOYED, VOX_NEED_MO_CAPACITY, WARHEAD_AP, WARHEAD_HE, ZONE_NONE,
  Adjacent_Cell, Adjacent_Coord, AnimClass, As_Building, As_Target_Cell, As_Target_Coordinate, As_Techno, BuildingClass, BuildingTypeClass,
  BuildingTypes, BulletClass, CCINIClass, CDTimerClass, Cell_Coord, Cell_X, Cell_Y, Combat_Anim, Coord_Add, Coord_Cell, Coord_Move, Coord_Spillage_List, Coord_Spillage_List_Rect,
  Dir_Facing, Dir_To_32, DriveClass, FacingClass, Facing_Dir, Find_Or_Make, Fixed_To_Cardinal, FootClass, Frame, G, Ground, HouseClass, HouseTypeClass,
  HouseTypes, Houses, Infantry, InfantryClass, InfantryTypes, Int_Times_Fixed, Map, MissionClass, MissionControl, ObjectClass, Options, OverlayClass,
  OverlayTypeClass, Percent_Chance, RadioClass, Random_Pick, Rule, Scen, Session, Shake_The_Screen, SmudgeTypeClass, Sound_Effect_Coordinate, Speak,
  Target_Legal, Teams, TechnoClass, TriggerTypeClass, Triggers, Union, UnitTypeClass, UnitTypes, Units, Unselect_All, Untranslated, VesselClass, VesselTypes,
  Wide_Area_Damage, XYP_Coord, XY_Cell, fixed, type Ref, type CCPtr,
} from './all.ts'

const House_Of = (techno: TechnoClass): HouseClass => Houses.Raw_Ptr(techno.House)

const Struct_Of = (building: BuildingClass): number => BuildingTypes.Raw_Ptr(building.Class).Type

/** One pixel against each of the 32 facings, X and Y. */
const _adjust: readonly (readonly [number, number])[] = [
  [0, 1], [0, 1], [0, 1], [-1, 1], [-1, 1], [-1, 1], [-1, 0], [-1, 0],
  [-1, 0], [-1, 0], [-1, -1], [-1, -1], [-1, -1], [-1, -1], [-1, -1], [0, -1],
  [0, -1], [0, -1], [0, -1], [1, -1], [1, -1], [1, -1], [1, 0], [1, 0],
  [1, 0], [1, 0], [1, 1], [1, 1], [1, 1], [1, 1], [0, 1], [0, 1],
]

/** Moves a pixel position one pixel back, against the direction, for the recoil. */
export function Recoil_Adjust(dir: number, x: Ref<number>, y: Ref<number>): void {
  const index = Dir_To_32(dir)
  x.Value += _adjust[index]![0]
  y.Value += _adjust[index]![1]
}

/*
**	This scan table is skewed to north scanning only. This should
**	probably be converted to a more flexible method.
*/
const _offsets: readonly number[] = [
  -MAP_CELL_W * 1,
  -MAP_CELL_W * 2,
  -(MAP_CELL_W * 2) + 1,
  -(MAP_CELL_W * 2) - 1,
  -MAP_CELL_W * 3,
  -(MAP_CELL_W * 3) + 1,
  -(MAP_CELL_W * 3) - 1,
  -(MAP_CELL_W * 3) + 2,
  -(MAP_CELL_W * 3) - 2,
  -MAP_CELL_W * 4,
  -(MAP_CELL_W * 4) + 1,
  -(MAP_CELL_W * 4) - 1,
  -(MAP_CELL_W * 4) + 2,
  -(MAP_CELL_W * 4) - 2,
  //BG: Added south scanning
  MAP_CELL_W * 1,
  MAP_CELL_W * 2,
  (MAP_CELL_W * 2) + 1,
  (MAP_CELL_W * 2) - 1,
  MAP_CELL_W * 3,
  (MAP_CELL_W * 3) + 1,
  (MAP_CELL_W * 3) - 1,
  (MAP_CELL_W * 3) + 2,
  (MAP_CELL_W * 3) - 2,
  MAP_CELL_W * 4,
  (MAP_CELL_W * 4) + 1,
  (MAP_CELL_W * 4) - 1,
  (MAP_CELL_W * 4) + 2,
  (MAP_CELL_W * 4) - 2,
  //BG: Added some token east/west scanning
  -1, -2, -3, -4,
  1, 2, 3, 4,
]

/** By the facing that the unit has: the first cell to try when it leaves the repair bay. */
const ExitRepair: readonly number[] = [
  -2 * MAP_CELL_W + 0,
  -1 * MAP_CELL_W + 1,
  0 * MAP_CELL_W + 2,
  1 * MAP_CELL_W + 1,
  2 * MAP_CELL_W + 0,
  1 * MAP_CELL_W - 1,
  0 * MAP_CELL_W - 2,
  -1 * MAP_CELL_W - 1,
]

/** By the facing of the cell where the passengers wait: how the transport turns. */
const _desired_to_actual: readonly number[] = [DIR_S, DIR_SW, DIR_NW, DIR_NW, DIR_NE, DIR_NE, DIR_NE, DIR_SE]

/** The 31 cells around a mobile gap generator. */
const _xtab: readonly number[] = [
  -1, 0, 1,
  -2, -1, 0, 1, 2,
  -2, -1, 0, 1, 2,
  -2, -1, 0, 1, 2,
  -2, -1, 0, 1, 2,
  -2, -1, 0, 1, 2,
  -1, 0, 1,
]
const _ytab: readonly number[] = [
  -3, -3, -3,
  -2, -2, -2, -2, -2,
  -1, -1, -1, -1, -1,
  0, 0, 0, 0, 0,
  1, 1, 1, 1, 1,
  2, 2, 2, 2, 2,
  3, 3, 3,
]

// Bits of CellClass::Flag, beside the lowest five for the places of infantry.
const OCCUPY_VEHICLE = 0x20
const OCCUPY_MONOLITH = 0x40
const OCCUPY_BUILDING = 0x80

// Values of Status in Mission_Unload.
const INITIAL_CHECK = 0
const MANEUVERING = 1
const OPENING_DOOR = 2
const UNLOADING = 3
const CLOSING_DOOR = 4

// Values of Status in Mission_Harvest.
const LOOKING = 0
const HARVESTING = 1
const FINDHOME = 2
const HEADINGHOME = 3
const GOINGTOIDLE = 4

// Values of Status in Mission_Hunt.
const FIND_SPOT = 0
const WAITING = 1

export class UnitClass extends DriveClass {
  /** The place of the UnitTypeClass. Class_Of() gives the type itself. */
  Class: CCPtr = -1

  /** The house whose flag this unit carries. */
  Flagged: number = 0

  /** The harvester dumps its ore. The MAD tank uses it too, for its countdown. */
  IsDumping: boolean = false

  /** Loads of ore and of gems. 5 bits wide. The MAD tank counts its steps in them. */
  Gold: number = 0
  Gems: number = 0

  /** The unit scatters when it has reached its destination, to make room for others. */
  IsToScatter: boolean = false

  /** The number of loads that a harvester carries. */
  Tiberium: number = 0

  /** Of a mobile gap generator: which of the 31 cells around ShroudCenter it has covered. Unsigned, and all 32 bits set stands for none. */
  ShroudBits: number = 0
  ShroudCenter: number = 0

  Reload: CDTimerClass = new CDTimerClass()

  /** The facing of the turret. */
  SecondaryFacing: FacingClass = new FacingClass()

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Units.Avail() first. */
  static New(classid: number, house: number): UnitClass | null {
    const object = Units.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Unit(classid, house)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Unit()
    this.IsActive = false
    Units.Free(this)
  }

  Construct_Unit(classid: number, house: number): void {
    this.Construct_Drive(RTTI_UNIT, Units.ID(this), house)
    this.Class = UnitTypes.ID(UnitTypes.Ptr(classid))
    this.Flagged = HOUSE_NONE
    this.IsDumping = false
    this.Gems = 0
    this.Gold = 0
    this.Tiberium = 0
    this.IsToScatter = false
    this.ShroudBits = 0xFFFFFFFF
    this.ShroudCenter = 0
    this.SecondaryFacing.Set_Current(this.PrimaryFacing.Current())
    this.SecondaryFacing.Set_Desired(this.PrimaryFacing.Desired())

    const Class = this.Class_Of()
    this.Reload.Set(0)
    House_Of(this).Tracking_Add(this)
    this.Ammo = Class.MaxAmmo
    this.IsCloakable = Class.IsCloakable
    if (Class.IsAnimating) this.Stage.Set_Rate(Options.Normalize_Delay(3))

    /*
    **	For two shooters, clear out the second shot flag -- it will be set the first time
    **	the object fires. For non two shooters, set the flag since it will never be cleared
    **	and the second shot flag tells the system that normal rearm times apply -- this is
    **	what is desired for non two shooters.
    */
    this.IsSecondShot = !Class.Is_Two_Shooter()
    this.Strength = Class.MaxStrength
  }

  Destruct_Unit(): void {
    if (G.GameActive && this.Class !== -1) {
      /*
      **	Remove this member from any team it may be associated with. This must occur at the
      **	top most level of the inheritance hierarchy because it may call virtual functions.
      */
      if (this.Team !== -1) {
        Teams.Raw_Ptr(this.Team).Remove(this)
        this.Team = -1
      }

      House_Of(this).Tracking_Remove(this)

      /*
      **	If there are any cargo members, delete them.
      */
      while (this.Cargo.Is_Something_Attached()) {
        this.Cargo.Detach_Object()?.Delete()
      }

      this.Limbo()
    }
    this.ID = -1
    this.Destruct_Drive()
  }

  /** The place in the order from back to front. The logic goes through the ground layer in this order too. */
  override Sort_Y(): number {
    return Coord_Add(this.Coord, 0x00800000)
  }

  override AI(): void {
    /*
    **	Act on new orders if the unit is at a good position to do so.
    */
    if (this.Height === 0 && !this.IsDumping && !this.IsDriving && this.Door.Is_Door_Closed()) {
      this.Commence()
    }
    super.AI()
    if (!this.IsActive || this.Height > 0) {
      return
    }

    /*
    **	Hack check to ensure that a harvester won't harvest if it is not harvesting.
    */
    if (this.Mission !== MISSION_HARVEST) {
      this.IsHarvesting = false
    }

    /*
    **	Handle combat logic for this unit. It will determine if it has a target and
    **	if so, if conditions are favorable for firing. When conditions permit, the
    **	unit will fire upon its target.
    */
    this.Firing_AI()
    if (!this.IsActive) {
      return
    }

    /*
    **	Turret rotation processing. Handles rotating radar dish
    **	as well as conventional turrets if present. If no turret present, but
    **	it decides that the body should face its target, then body rotation
    **	would occur by this process as well.
    */
    this.Rotation_AI()

    /*
    **	Delete this unit if it finds itself off the edge of the map and it is in
    **	guard or other static mission mode.
    */
    if (this.Edge_Of_World_AI()) {
      return
    }

    /*
    **	Units will reload every so often if they are under the burden of
    **	being required to reload between shots.
    */
    this.Reload_AI()

    const Class = this.Class_Of()

    /*
    **	Transporters require special logic handled here since there isn't a MISSION_WAIT_FOR_PASSENGERS
    **	mission that they can follow. Passenger loading is merely a part of their normal operation.
    */
    if (Class.Max_Passengers() > 0) {
      /*
      **	Double check that there is a passenger that is trying to load or unload.
      **	If not, then close the door.
      */
      if (!this.Door.Is_Door_Closed() && this.Mission !== MISSION_UNLOAD && this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_TRYING_TO_LOAD) !== RADIO_ROGER) {
        this.APC_Close_Door()
      }
    }

    /*
    **	Don't start a new mission unless the vehicle is in the center of
    **	a cell (not driving) and the door (if any) is closed.
    */
    if (!this.IsDumping && !this.IsDriving && this.Door.Is_Door_Closed()) {
      this.Commence()
    }

    /*
    **	A cloaked object that is carrying the flag will always shimmer.
    */
    if (this.Cloak === CLOAKED && this.Flagged !== HOUSE_NONE) {
      this.Do_Shimmer()
    }

    /*
    **	Mobile gap generators regenerate their gap every so often (just in case).
    */
    if (Class.IsGapper && !this.IsDriving && Frame % TICKS_PER_SECOND === 0) {
      this.Shroud_Regen()
    }
  }

  /** Turns the turret, or the body of a tracked unit without one. */
  Rotation_AI(): void {
    const Class = this.Class_Of()

    if (Target_Legal(this.TarCom) && !this.IsRotating) {
      const dir = this.Direction_Target(this.TarCom)

      if (Class.IsTurretEquipped) {
        this.SecondaryFacing.Set_Desired(dir)
      } else {
        /*
        **	Non turret equipped vehicles will rotate their body to face the target only
        **	if the vehicle isn't currently moving or facing the correct direction. This
        **	applies only to tracked vehicles. Wheeled vehicles never rotate to face the
        **	target, since they aren't maneuverable enough.
        */
        if (Class.Speed === SPEED_TRACK && !Target_Legal(this.NavCom) && !this.IsDriving && this.PrimaryFacing.Difference(dir) !== 0) {
          this.PrimaryFacing.Set_Desired(dir)
        }
      }
    }

    if (Class.IsRadarEquipped) {
      this.Mark(MARK_CHANGE_REDRAW)
      this.SecondaryFacing.Set(this.SecondaryFacing.Current() + 8)
      this.Mark(MARK_CHANGE_REDRAW)
    } else {
      this.IsRotating = false
      if (Class.IsTurretEquipped) {
        if (this.IsTurretLockedDown) {
          this.SecondaryFacing.Set_Desired(this.PrimaryFacing.Current())
        }

        if (this.SecondaryFacing.Is_Rotating()) {
          this.Mark(MARK_CHANGE_REDRAW)
          if (this.SecondaryFacing.Rotation_Adjust(Class.ROT + 1)) {
            this.Mark(MARK_CHANGE_REDRAW)
          }

          /*
          **	If no further rotation is necessary, flag that the rotation
          **	has stopped.
          */
          if (!Class.IsRadarEquipped) {
            this.IsRotating = this.SecondaryFacing.Is_Rotating()
          }
        } else {
          if (!this.IsTurretLockedDown && !Target_Legal(this.TarCom)) {
            if (!Target_Legal(this.NavCom)) {
              this.SecondaryFacing.Set_Desired(this.PrimaryFacing.Current())
            } else {
              this.SecondaryFacing.Set_Desired(this.Direction_Target(this.NavCom))
            }
          }
        }
      }
    }
  }

  /** Removes a unit that has left the map. Returns whether it did. The unit is then gone. */
  Edge_Of_World_AI(): boolean {
    if (this.Mission === MISSION_GUARD && !Map.In_Radar(Coord_Cell(this.Coord)) && this.IsLocked) {
      if (this.Team !== -1) Teams.Raw_Ptr(this.Team).IsLeaveMap = true
      this.Stun()
      this.Delete()
      return true
    }
    return false
  }

  /** Loads the V2 launcher. It does not go on while the unit drives. */
  Reload_AI(): void {
    const Class = this.Class_Of()
    if (Class.Type === UNIT_V2_LAUNCHER && this.Ammo < Class.MaxAmmo) {
      if (this.IsDriving) {
        this.Reload.Set(this.Reload.Value() + 1)
      } else {
        if (this.Reload.Value() === 0) {
          this.Ammo++
          if (this.Ammo < Class.MaxAmmo) {
            this.Reload.Set(TICKS_PER_SECOND * 30)
          }
          this.Mark(MARK_CHANGE)
        }
      }
    }
  }

  Firing_AI(): void {
    const Class = this.Class_Of()
    if (Target_Legal(this.TarCom) && Class.PrimaryWeapon !== null) {
      /*
      **	Determine which weapon can fire. First check for the primary weapon. If that weapon
      **	cannot fire, then check any secondary weapon. If neither weapon can fire, then the
      **	failure code returned is that from the primary weapon.
      */
      const primary = this.What_Weapon_Should_I_Use(this.TarCom)
      const ok = this.Can_Fire(this.TarCom, primary)
      switch (ok) {
        case FIRE_OK:
          if (!Class.IsFireAnim) {
            this.Mark(MARK_OVERLAP_UP)
            this.IsFiring = false
            this.Mark(MARK_OVERLAP_DOWN)
          }

          this.Fire_At(this.TarCom, primary)
          break

        case FIRE_FACING:
          if (Class.IsLockTurret || Class.Type === UNIT_DEMOTRUCK) {
            if (!Target_Legal(this.NavCom) && !this.IsDriving) {
              this.PrimaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
              this.SecondaryFacing.Set_Desired(this.PrimaryFacing.Desired())
            }
          } else {
            this.SecondaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
          }
          break

        case FIRE_CLOAKED:
          this.Mark(MARK_OVERLAP_UP)
          this.IsFiring = false
          this.Mark(MARK_OVERLAP_DOWN)
          this.Do_Uncloak()
          break
      }
    }
  }

  override Receive_Message(from: RadioClass | null, message: number, param: Ref<number>): number {
    const Class = this.Class_Of()

    switch (message) {
      /*
      **	Checks to see if this object is in need of service depot processing.
      */
      case RADIO_NEED_REPAIR:
        if (!this.IsDriving && !Target_Legal(this.NavCom) && this.Health_Ratio() >= fixed(1) && (Class.Type !== UNIT_MINELAYER || this.Ammo >= Class.MaxAmmo)) return RADIO_NEGATIVE
        break

      /*
      **	Asks if the passenger can load on this transport.
      */
      case RADIO_CAN_LOAD:
        if (Class.Max_Passengers() === 0 || from === null || !House_Of(this).Is_Ally_Housestype(from.Owner())) return RADIO_STATIC
        if (this.Cargo.How_Many() < Class.Max_Passengers()) {
          return RADIO_ROGER
        }
        return RADIO_NEGATIVE

      /*
      **	The refinery has told this harvester that it should begin the backup procedure
      **	so that proper unloading may take place.
      */
      case RADIO_BACKUP_NOW:
        super.Receive_Message(from, message, param)
        if (!this.IsRotating && this.PrimaryFacing.Current() !== DIR_W) {
          this.Do_Turn(DIR_W)
        } else {
          if (!this.IsDriving) {
            const whom = this.Contact_With_Whom()
            if (this.IsTethered && whom !== null) {
              if (whom.What_Am_I() === RTTI_BUILDING && this.Mission === MISSION_ENTER) {
                if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_IM_IN, whom) === RADIO_ROGER) {
                  this.Transmit_Message_Radiomessagetype_Radio(RADIO_UNLOADED, whom)
                }
              }
            }
          }
        }
        return RADIO_ROGER

      /*
      **	This message is sent by the passenger when it determines that it has
      **	entered the transport.
      */
      case RADIO_IM_IN:
        if (this.Cargo.How_Many() === Class.Max_Passengers()) {
          this.APC_Close_Door()
        }
        return RADIO_ATTACH

      /*
      **	Docking maintenance message received. Check to see if new orders should be given
      **	to the impatient unit.
      */
      case RADIO_DOCKING:
        /*
        **	If this transport is moving, then always abort the docking request.
        */
        if (this.IsDriving || Target_Legal(this.NavCom)) {
          return RADIO_NEGATIVE
        }

        /*
        **	Check for the case of a docking message arriving from a unit that does not
        **	have formal radio contact established. This might be a unit that is standing
        **	by. If this transport is free to proceed with normal docking operation, then
        **	establish formal contact now. If the transport is completely full, then break
        **	off contact. In all other cases, just tell the pending unit to stand by.
        */
        if (this.Contact_With_Whom() !== from) {
          /*
          **	Can't ever load up so tell the passenger to bug off.
          */
          if (this.Cargo.How_Many() >= Class.Max_Passengers()) {
            return RADIO_NEGATIVE
          }

          /*
          **	Establish contact and let the loading process proceed normally.
          */
          if (!this.In_Radio_Contact()) {
            this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, from)
          } else {
            /*
            **	This causes the potential passenger to think that all is ok and to
            **	hold on for a bit.
            */
            return RADIO_ROGER
          }
        }

        if (Class.Max_Passengers() > 0 && this.Cargo.How_Many() < Class.Max_Passengers()) {
          super.Receive_Message(from, message, param)

          if (!this.IsDriving && !this.IsRotating && !this.IsTethered) {
            /*
            **	If the potential passenger needs someplace to go, then figure out a good
            **	spot and tell it to go.
            */
            if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_NEED_TO_MOVE, from) === RADIO_ROGER) {
              const cell = { Value: 0 }
              const dir = this.Desired_Load_Dir(from, cell)

              /*
              **	If no adjacent free cells are detected, then passenger loading
              **	cannot occur. Break radio contact.
              */
              if (cell.Value === 0) {
                this.Transmit_Message_Radiomessagetype_Radio(RADIO_OVER_OUT, from)
              } else {
                param.Value = As_Target_Cell(cell.Value)
                this.Do_Turn(dir)

                /*
                **	If it is now facing the correct direction, then open the
                **	transport doors. Close the doors if the transport is or needs
                **	to rotate.
                */
                if (Class.Type === UNIT_APC || Class.Type === UNIT_PHASE) {
                  if (this.IsRotating) {
                    if (!this.Door.Is_Door_Closed()) {
                      this.APC_Close_Door()
                    }
                  } else {
                    if (!this.Door.Is_Door_Open()) {
                      this.APC_Open_Door()
                    }
                  }
                }

                /*
                **	Tell the potential passenger where it should go. If the passenger is
                **	already at the staging location, then tell it to move onto the transport
                **	directly.
                */
                if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_MOVE_HERE, param, from) === RADIO_YEA_NOW_WHAT) {
                  if ((Class.Type !== UNIT_APC && Class.Type !== UNIT_PHASE) || this.Door.Is_Door_Open()) {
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
          }
          return RADIO_ROGER
        }
        break

      /*
      **	When this message is received, it means that the other object
      **	has already turned its radio off. Turn this radio off as well.
      */
      case RADIO_OVER_OUT:
        if (this.Mission === MISSION_RETURN) {
          this.Assign_Mission(MISSION_GUARD)
        }
        super.Receive_Message(from, message, param)
        return RADIO_ROGER
    }
    return super.Receive_Message(from, message, param)
  }

  override Unlimbo(coord: number, dir: number = DIR_N): boolean {
    /*
    **	All units must start out facing one of the 8 major directions.
    */
    dir = Facing_Dir(Dir_Facing(dir))
    if (super.Unlimbo(coord, dir)) {
      this.SecondaryFacing.Set(dir)

      /*
      **	Ensure that the owning house knows about the
      **	new object.
      */
      const Class = this.Class_Of()
      const House = House_Of(this)
      House.UScan |= 1 << Class.Type
      House.ActiveUScan |= 1 << Class.Type

      /*
      **	If it starts off the edge of the map, then it already starts cloaked.
      */
      if (this.IsCloakable && !this.IsLocked) this.Cloak = CLOAKED

      /*
      **	Units default to no special animation.
      */
      this.Stage.Set_Rate(0)
      this.Stage.Set_Stage(0)

      return true
    }
    return false
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage: Ref<number>, distance: number, warhead: number, source: TechnoClass | null = null, forced = false): number {
    const Class = this.Class_Of()
    let res = RESULT_NONE

    /*
    **	Remember if this object was selected. If it was and it gets destroyed and it has
    **	passengers that pop out, then the passengers will inherit the select state.
    */
    const select = this.IsSelected && House_Of(this).IsPlayerControl

    /*
    **	In order for a this to be damaged, it must either be a unit
    **	with a crew or a sandworm.
    */
    res = super.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, distance, warhead, source, forced)

    // It scattered onto a crate, and that blew it up. The original goes on with what is left of it, and crashes.
    if (!this.IsActive) return RESULT_DESTROYED

    if (res === RESULT_DESTROYED) {
      this.Death_Announcement(source)
      this.Shroud_Regen() // remove the shroud if it's a gap generator
      if (Class.Explosion !== ANIM_NONE) {
        let anim = Class.Explosion

        /*
        **	SSM launchers will really explode big if they are carrying
        **	missiles at the time of the explosion.
        */
        if (Class.Type === UNIT_V2_LAUNCHER && this.Ammo !== 0) {
          anim = ANIM_NAPALM3
        }

        AnimClass.New(anim, this.Coord)

        /*
        **	Harvesters explode with a force equal to the amount of
        **	Tiberium they are carrying.
        */
        if (this.Tiberium > 0 && Rule.IsExplosiveHarvester) {
          Wide_Area_Damage(this.Coord, CELL_LEPTON_W + CELL_LEPTON_W / 2, this.Credit_Load() + Class.MaxStrength, this, WARHEAD_HE)
        }

        /*
        **	Very strong units that have an explosion will also rock the
        **	screen when they are destroyed.
        */
        if (Class.MaxStrength > 400) {
          Shake_The_Screen(3)
        }
      }

      /*
      **	Possibly have the crew member run away.
      */
      let cell = Coord_Cell(this.Center_Coord())
      this.Mark(MARK_UP)

      if (Class.IsCrew && Class.Max_Passengers() === 0) {
        if (Percent_Chance(50)) {
          let i: InfantryClass | null = null

          const House = House_Of(this)
          const house = HouseTypes.Raw_Ptr(House.Class).House
          if (Class.PrimaryWeapon === null) {
            i = InfantryClass.New(INFANTRY_C1, house)
            if (i !== null) i.IsTechnician = true
          } else {
            i = InfantryClass.New(INFANTRY_E1, house)
          }
          if (i !== null) {
            if (i.Unlimbo(this.Coord, DIR_N)) {
              i.Strength = Random_Pick(5, (InfantryTypes.Raw_Ptr(i.Class).MaxStrength / 2) | 0)
              i.Scatter(0, true)
              if (!House.IsHuman) {
                i.Assign_Mission(MISSION_HUNT)
              } else {
                i.Assign_Mission(MISSION_GUARD)
              }
              if (select) i.Select()
            } else {
              i.Delete()
            }
          }
        }
      } else {
        while (this.Cargo.Is_Something_Attached()) {
          const object = this.Cargo.Detach_Object()

          if (object === null) break // How can this happen?

          /*
          **	Only infantry can run from a destroyed vehicle. Even then, it is not a sure
          **	thing.
          */
          if (object.Is_Infantry() && object.Unlimbo(this.Coord, DIR_N)) {
            object.Scatter(0, true)
            if (select) object.Select()
          } else {
            object.Record_The_Kill(source)
            object.Delete()
          }
        }
      }

      /*
      **	If this is a truck, there is a possibility that a crate will drop out
      **	if the scenario so indicates and there is room.
      */
      if (Scen.IsTruckCrate && Class.Type === UNIT_TRUCK) {
        cell = this.Nearby_Location()
        if (cell !== 0) {
          OverlayClass.New(OVERLAY_WOOD_CRATE, cell)
        }
      }

      /*
      **	Finally, delete the vehicle.
      */
      this.Delete()
    } else {
      /*
      **	When damaged and below half strength, start smoking if
      **	it isn't already smoking.
      */
      if (this.Health_Ratio() <= Rule.ConditionYellow && !this.IsAnimAttached) {
        if (Class.Type !== UNIT_ANT1 && Class.Type !== UNIT_ANT2 && Class.Type !== UNIT_ANT3) {
          const anim = AnimClass.New(ANIM_SMOKE_M, Coord_Add(this.Coord, XYP_Coord(0, -8)))
          if (anim !== null) anim.Attach_To(this)
        }
      }

      const House = House_Of(this)

      /*
      **	Try to crush anyone that fires on this unit if possible. The harvester
      **	typically is the only one that will qualify here.
      */
      if (this.Team === -1 && source !== null && !this.IsTethered && !House.Is_Ally_Object(source) && (!House.IsHuman || Rule.IsAutoCrush)) {
        /*
        **	Try to crush the attacker if it can be crushed by this unit and this unit is
        **	not equipped with a flame type weapon. If this unit has a weapon and the target
        **	is not very close, then fire on it instead. In easy mode, they never run over the
        **	player. In hard mode, they always do. In normal mode, they only overrun past
        **	mission #8.
        */
        if (this.Should_Crush_It(source)) {
          this.Assign_Destination(source.As_Target())
          this.Assign_Mission(MISSION_MOVE)
        } else {
          /*
          **	Try to return to base if possible.
          */
          if (Class.Type === UNIT_HARVESTER && this.Pip_Count() !== 0 && this.Health_Ratio() <= Rule.ConditionYellow) {
            /*
            **	Find nearby refinery and head to it?
            */
            const building = this.Find_Docking_Bay(STRUCT_REFINERY, false)

            /*
            **	Since the refinery said it was ok to load, establish radio
            **	contact with the refinery and then await docking orders.
            */
            if (building !== null && this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, building) === RADIO_ROGER) {
              this.Assign_Mission(MISSION_ENTER)
            }
          }
        }
      }

      /*
      **	Computer controlled harvester will radio for help if they are attacked.
      */
      if (Class.Type === UNIT_HARVESTER && !House.IsHuman && source !== null) {
        this.Base_Is_Attacked(source)
      }
    }
    return res
  }

  override Active_Click_With_Actiontype_Object(action: number, object: ObjectClass | null): void {
    if (action !== this.What_Action_Object(object)) {
      action = this.What_Action_Object(object)
      switch (action) {
        case ACTION_SABOTAGE:
        case ACTION_CAPTURE:
          action = ACTION_ATTACK
          break

        case ACTION_ENTER:
          action = ACTION_MOVE
          break

        default:
          break
      }
    }

    /*
    **	Short circuit out if trying to tell a unit to "nomove" to itself. This bypass of the
    **	normal active click with logic prevents any disturbance to the vehicle's state. Without
    **	this bypass, a unit on a repair bay would stop repairing because it would break radio
    **	contact.
    */
    if (object === this && action === ACTION_NOMOVE) {
      return
    }
    if (!(this.Class_Of().Type === UNIT_MAD && (this.IsDumping || this.Gold !== 0))) {
      super.Active_Click_With_Actiontype_Object(action, object)
    }
  }

  override Active_Click_With_Actiontype_Cell(action: number, cell: number): void {
    if (!(this.Class_Of().Type === UNIT_MAD && (this.IsDumping || this.Gold !== 0))) {
      super.Active_Click_With_Actiontype_Cell(action, cell)
    }
  }

  /** What the unit does when it has finished a mission and has no other. */
  override Enter_Idle_Mode(initial = false): void {
    const Class = this.Class_Of()
    const House = House_Of(this)
    let order = MISSION_GUARD

    if (this.IsToScatter) {
      this.IsToScatter = false
      this.Scatter(0, true)
      if (!this.IsActive) return // A crate blew it up.
    }

    /*
    **	A movement mission without a NavCom would be pointless to have a radio contact since
    **	no radio coordination occurs on a just a simple movement mission.
    */
    if (this.Mission === MISSION_MOVE && !Target_Legal(this.NavCom)) {
      this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
    }

    this.Handle_Navigation_List()
    if (!this.IsActive) return // A crate blew it up.
    if (Target_Legal(this.NavCom)) {
      order = MISSION_MOVE
    } else {
      if (!this.Is_Weapon_Equipped()) {
        if (Class.IsToHarvest) {
          if (!this.In_Radio_Contact() && this.Mission !== MISSION_HARVEST && this.MissionQueue !== MISSION_HARVEST) {
            if (initial || !House.IsHuman || Map.Array[Coord_Cell(this.Coord)]!.Land_Type() === LAND_TIBERIUM) {
              order = MISSION_HARVEST
            } else {
              order = MISSION_GUARD
            }
            this.Assign_Target(TARGET_NONE)
            this.Assign_Destination(TARGET_NONE)
          } else {
            return
          }
        } else {
          if (this.IsALoaner && Class.Max_Passengers() > 0 && this.Cargo.Is_Something_Attached() && this.Team === -1) {
            order = MISSION_UNLOAD
          } else {
            if (Class.Type === UNIT_MAD && this.Mission === MISSION_UNLOAD) {
              order = MISSION_UNLOAD
            } else {
              order = MISSION_GUARD
              this.Assign_Target(TARGET_NONE)
              this.Assign_Destination(TARGET_NONE)
            }
          }
        }
      } else {
        if (this.Mission === MISSION_GUARD || this.Mission === MISSION_GUARD_AREA || (this.Mission !== MISSION_NONE && (MissionControl[this.Mission]!.IsParalyzed || MissionControl[this.Mission]!.IsZombie))) {
          return
        }

        if (House.IQ < Rule.IQGuardArea || this.Team !== -1) {
          order = MISSION_GUARD
        } else {
          order = MISSION_GUARD_AREA
        }
      }
    }
    this.Assign_Mission(order)
  }

  /** Whether an MCV can deploy where it is. If not, it heads for a place where it can. */
  Goto_Clear_Spot(): boolean {
    this.Mark(MARK_UP)
    if (!Target_Legal(this.NavCom) && BuildingTypeClass.As_Reference(STRUCT_CONST).Legal_Placement(Adjacent_Cell(Coord_Cell(this.Center_Coord()), FACING_NW))) {
      this.Mark(MARK_DOWN)
      return true
    }

    if (!Target_Legal(this.NavCom)) {
      for (const offset of _offsets) {
        const cell = ((Coord_Cell(this.Coord) + offset) << 16) >> 16
        const check_cell = Adjacent_Cell(cell, FACING_NW)
        if (BuildingTypeClass.As_Reference(STRUCT_CONST).Legal_Placement(check_cell)) {
          this.Assign_Destination(As_Target_Cell(cell))
          if (!this.IsActive) return false // A crate blew it up.
          break
        }
      }
    }
    this.Mark(MARK_DOWN)

    /*
    ** If we couldn't find a destination to go to, let's try random movement
    ** to see if that brings us to a better spot.
    */
    if (!Target_Legal(this.NavCom) && !House_Of(this).IsHuman) {
      this.Scatter(0)
    }

    return false
  }

  /** Turns an MCV into a construction yard, or begins to turn the MCV for it. Returns whether either happened. The unit can be gone after it. */
  Try_To_Deploy(): boolean {
    if (!Target_Legal(this.NavCom) && !this.IsRotating) {
      if (this.Class_Of().Type === UNIT_MCV) {
        const House = House_Of(this)

        /*
        **	Determine if it is legal to deploy at this location. If not, tell the
        **	player.
        */
        this.Mark(MARK_UP)
        const cell = Coord_Cell(Adjacent_Coord(this.Center_Coord(), FACING_NW))
        if (!BuildingTypeClass.As_Reference(STRUCT_CONST).Legal_Placement(cell)) {
          if (G.PlayerPtr === House) {
            Speak(VOX_DEPLOY)
          }
          if (!House.IsHuman) {
            BuildingTypeClass.As_Reference(STRUCT_CONST).Flush_For_Placement(cell, House)
          }
          this.Mark(MARK_DOWN)
          this.IsDeploying = false
          return false
        }
        this.Mark(MARK_DOWN)

        /*
        **	If the unit is not facing the correct direction, then start it rotating
        **	toward the right facing, but still flag it as if it had deployed. This is
        **	because it will deploy as soon as it reaches the correct facing.
        */
        if (this.PrimaryFacing.Current() !== DIR_SW) {
          this.Do_Turn(DIR_SW)
          this.IsDeploying = true
          return true
        }

        /*
        **	Since the unit is already facing the correct direction, actually do the
        **	deploy logic. If for some reason this cannot occur, then don't delete the
        **	unit, just mark it as not deploying.
        */
        this.Mark(MARK_UP)
        const building = BuildingClass.New(STRUCT_CONST, HouseTypes.Raw_Ptr(House.Class).House)
        if (building !== null) {
          if (building.Unlimbo(Adjacent_Coord(this.Coord, FACING_NW))) {
            /*
            **	Play the buildup sound for the player if this is the players
            **	MCV.
            */
            if (House_Of(building) === G.PlayerPtr) {
              Sound_Effect_Coordinate(VOC_PLACE_BUILDING_DOWN, this.Center_Coord())
            } else {
              building.IsToRebuild = true
              building.IsToRepair = true
            }

            /*
            **	Always reveal the construction yard to the player that owned the
            **	mobile construction vehicle.
            */
            building.Revealed(House)

            /*
            **	When the MCV deploys, always consider production to have started
            **	for the owning house. This ensures that in multiplay, computer
            **	opponents will begin construction as soon as they start their
            **	base.
            */
            House.IsStarted = true

            /*
            **	Force the newly placed construction yard to be in the same strength
            **	ratio as the MCV that deployed into it.
            */
            building.Strength = Int_Times_Fixed(BuildingTypes.Raw_Ptr(building.Class).MaxStrength, this.Health_Ratio())

            /*
            ** Force the MCV to drop any flag it was carrying.  This will also set
            ** the owner house's flag home cell (since the house's FlagHome is
            ** presumably 0 at this point).
            */
            this.Stun()

            /*
            ** If this MCV was teleported here, clear the gray flag so
            ** the screen will go back to color.
            */
            if (this.IsMoebius && !Scen.IsFadingColor) {
              Scen.IsFadingBW = false
              Scen.IsFadingColor = true
              Scen.FadeTimer.Set(GRAYFADETIME)
            }
            this.Delete()
            return true
          } else {
            /*
            **	Could not deploy the construction yard at this location! Just revert
            **	back to normal "just sitting there" mode and await further instructions.
            */
            building.Delete()
          }
        }
        this.Mark(MARK_DOWN)
        this.IsDeploying = false
      }
    }
    return false
  }

  /** What happens when the unit reaches the middle of a cell, or has turned. The unit can be gone after it. */
  override Per_Cell_Process(why: number): void {
    const cell = Coord_Cell(this.Coord)
    const Class = this.Class_Of()

    if (why === PCP_END || why === PCP_ROTATION) {
      /*
      **	Check to see if this is merely the end of a rotation for the MCV as it is
      **	preparing to deploy. In this case, it should begin its deploy process.
      */
      if (this.IsDeploying) {
        this.Try_To_Deploy()
        if (!this.IsActive) return // Unit no longer exists -- bail.
      }
    }

    if (why === PCP_END) {
      /*
      **	If this is a unit that is driving onto a building then the unit must enter
      **	the building as the final step.
      */
      const whom = this.Contact_With_Whom()
      if (this.IsTethered && whom !== null) {
        if (whom.What_Am_I() === RTTI_BUILDING && this.Mission === MISSION_ENTER) {
          if (whom === Map.Array[cell - MAP_CELL_W]!.Cell_Building()) {
            switch (this.Transmit_Message_Radiomessagetype_Radio(RADIO_IM_IN, whom)) {
              case RADIO_ROGER:
                break

              case RADIO_ATTACH:
                break

              default:
                this.Scatter(0, true)
                break
            }
          }
        }
      }

      /*
      **	Unit entering a transport vehicle will break radio contact
      **	and attach itself to the transporter.
      */
      const techno = this.Contact_With_Whom()
      if (this.Mission === MISSION_ENTER && techno !== null && Coord_Cell(this.Coord) === Coord_Cell(techno.Coord) && techno === As_Techno(this.NavCom)) {
        if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_IM_IN) === RADIO_ATTACH) {
          this.Limbo()
          techno.Cargo.Attach(this)
        }
        return
      }

      /*
      **	When breaking away from a transport object or building, possibly
      **	scatter or otherwise begin normal unit operations.
      */
      if (
        this.IsTethered &&
        (this.Mission !== MISSION_ENTER || (As_Techno(this.NavCom) !== null && this.Contact_With_Whom() !== As_Techno(this.NavCom))) &&
        this.Mission !== MISSION_UNLOAD
      ) {
        /*
        **	Special hack check to make sure that even though it has moved one
        **	cell, if it is still on the building (e.g., service depot), have
        **	it scatter again.
        */
        if (Map.Array[Coord_Cell(this.Coord)]!.Cell_Building() !== null && !Target_Legal(this.NavCom)) {
          this.Scatter(0, true, true)
        } else {
          if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_UNLOADED) === RADIO_RUN_AWAY) {
            if (!Target_Legal(this.NavCom)) {
              this.Scatter(0, true)
            } else {
              /*
              **	Special case hack to allow automatic transition to loading
              **	onto a transport (or other situation) if the destination
              **	so indicates.
              */
              const techno = As_Techno(this.NavCom)
              if (techno !== null) {
                this.Transmit_Message_Radiomessagetype_Radio(RADIO_DOCKING, techno)
              }
            }
          } else {
            if (Class.Type === UNIT_HARVESTER) {
              if (Target_Legal(this.ArchiveTarget)) {
                this.Assign_Mission(MISSION_HARVEST)
                this.Assign_Destination(this.ArchiveTarget)
                this.ArchiveTarget = TARGET_NONE
              } else {
                /*
                **	Since there is no place to go, move away to clear
                **	the pad for another harvester.
                */
                if (!Target_Legal(this.NavCom)) {
                  this.Scatter(0, true)
                }
              }
            }
          }
        }
      }

      if (!this.IsActive) return // It scattered onto a crate that blew it up.

      /*
      **	If this is a loaner unit and is is off the edge of the
      **	map, then it gets eliminated. That is, unless it is carrying cargo. This means that
      **	it is probably carrying an incoming reinforcement and it should not be eliminated.
      */
      if (this.Edge_Of_World_AI()) {
        return
      }

      /*
      **	The unit performs looking around at this time. If the
      **	unit moved further than one square during the last track
      **	move, don't do an incremental look. Do a full look around
      **	instead.
      */
      if (this.IsPlanningToLook) {
        this.IsPlanningToLook = false
        this.Look(false)
      } else {
        this.Look(true)
      }

      /*
      ** If this is a mobile gap generator, restore the shroud where appropriate
      ** and re-shroud around us.
      */
      if (Class.IsGapper && !House_Of(this).IsPlayerControl) {
        this.Shroud_Regen()
      }

      /*
      **	Act on new orders if the unit is at a good position to do so.
      */
      if (!this.IsDumping) {
        this.Commence()
      }

      /*
      **	Certain units require some setup time after they come to a halt.
      */
      if (!Target_Legal(this.NavCom) && this.Path[0] === FACING_NONE) {
        if (Class.IsNoFireWhileMoving) {
          this.Arm.Set((this.Rearm_Delay(true) / 4) | 0)
        }
      }

      /*
      **	If there is a house flag here, then this unit just might pick it up.
      */
      if (this.Flagged === HOUSE_NONE) {
        if (Map.Array[cell]!.IsFlagged && Map.Array[cell]!.Owner !== HouseTypes.Raw_Ptr(House_Of(this).Class).House) {
          HouseClass.As_Pointer(Map.Array[cell]!.Owner)!.Flag_Attach_Unit_Bool(this)
        }
      }

      /*
      **	If this is the unit's own flag-home-cell and the unit is carrying
      ** a flag, destroy the house of the flag the unit is carrying.
      */
      if (this.Flagged !== HOUSE_NONE) {
        /*
        **	If this vehicle is carrying your flag, then it will reveal the
        **	map for you as well as itself. This gives you and opportunity to
        **	attack the unit.
        */
        if (!this.IsOwnedByPlayer && this.Flagged === HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House) {
          Map.Sight_From(Coord_Cell(this.Coord), Class.SightRange, House_Of(this), true)
        }

        /*
        **	If the flag reaches the home cell for the player, then the flag's
        **	owner will be destroyed.
        */
        if (cell === HouseClass.As_Pointer(this.Owner())!.FlagHome) {
          const house = this.Flagged // Flag_Remove will clear 'Flagged', so save it
          HouseClass.As_Pointer(house)!.Flag_Remove(this.As_Target(), true)
          HouseClass.As_Pointer(house)!.Flag_To_Die()
        }
      }

      /*
      ** If entering a cell with a land mine in it, blow up the mine.
      */
      const bldng = Map.Array[cell]!.Cell_Building()
      if (bldng !== null && (Struct_Of(bldng) === STRUCT_AVMINE || Struct_Of(bldng) === STRUCT_APMINE) && !House_Of(bldng).Is_Ally_Object(this)) {
        /*
        ** Special case: if it's a land mine deployer, and it ran over the
        ** type of mine it deploys (only possible if it just dropped it
        ** down) then ignore the mine.
        */
        if (Class.Type !== UNIT_MINELAYER || bldng.House !== this.House) {
          const blcoord = bldng.Center_Coord()

          AnimClass.New(ANIM_MINE_EXP1, blcoord)

          /*
          ** Vehicles blow up both mines, but they only take significant damage from AV mines.
          */
          if (Struct_Of(bldng) === STRUCT_AVMINE) {
            const damage = { Value: Rule.AVMineDamage }
            this.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_HE)
          } else {
            const damage = { Value: 10 }
            this.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_HE)
          }
          bldng.Delete()
          if (!this.IsActive) {
            return
          }
        }
      }

      /*
      **	If after all is said and done, the unit finishes its move on an impassable cell, then
      **	it must presume that it is in the case of a unit driving onto a bridge that blows up
      **	before the unit completes it's move. In such a case the unit should have been destroyed
      **	anyway, so blow it up now.
      */
      const land = Map.Array[Coord_Cell(this.Coord)]!.Land_Type()
      if (!this.IsDriving && (land === LAND_ROCK || land === LAND_WATER || land === LAND_RIVER)) {
        AnimClass.New(Combat_Anim(this.Strength, WARHEAD_AP, land), this.Coord)
        const damage = { Value: this.Strength }
        this.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_AP, null, true)
        return
      }
    }

    /*
    **	Destroy any crushable wall that is driven over by a tracked vehicle.
    */
    const cellptr = Map.Array[cell]!
    if (Class.IsCrusher && cellptr.Overlay !== OVERLAY_NONE) {
      const optr = OverlayTypeClass.As_Reference(cellptr.Overlay)

      if (optr.IsCrushable) {
        if (optr.Type === OVERLAY_SANDBAG_WALL) {
          Sound_Effect_Coordinate(VOC_SANDBAG, this.Center_Coord())
        } else {
          Sound_Effect_Coordinate(VOC_WALLKILL2, this.Center_Coord())
        }
        cellptr.Reduce_Wall(-1)
      }
    }

    /*
    **	Check to see if crushing of any unfortunate infantry is warranted.
    */
    this.Overrun_Square(Coord_Cell(this.Coord), false)

    if (!this.IsActive) {
      return
    }
    super.Per_Cell_Process(why)
  }

  /** The frame of the picture for the body. */
  Shape_Number(): number {
    const Class = this.Class_Of()
    let shapenum: number // Working shape number.
    const facing = Dir_To_32(this.PrimaryFacing.Current())

    /*
    **	This handles the ant case.
    */
    if (Class.Rotation === 8) {
      /*
      **	The starting frame is based on the facing of the unit.
      */
      shapenum = ((TechnoClass.BodyShape[facing]! + 2) >> 2) & 0x07

      /*
      **	If the unit is driving, then it has an animation adjustment to the frame number.
      */
      if (this.IsDriving) {
        shapenum = 8 + shapenum * 8 + (((Frame + this.ID) / 2) | 0) % 8
      } else {
        /*
        **	If in combat, then do combat anims.
        */
        if (this.Arm.Value() > 0) {
          shapenum = 8 + 64 + shapenum * 4 + (((Frame + this.ID) / 2) | 0) % 4
        }
      }
    } else {
      /*
      **	Fetch the harvesting animation stage as appropriate.
      */
      if (this.IsHarvesting && !this.PrimaryFacing.Is_Rotating() && this.NavCom === TARGET_NONE && !this.IsDriving) {
        let stage = this.Stage.Fetch_Stage() >>> 0
        if (stage >= UnitTypeClass.Harvester_Load_List.length) stage = UnitTypeClass.Harvester_Load_List.length - 1
        shapenum = 32 + ((TechnoClass.BodyShape[facing]! + 2) >> 2) * UnitTypeClass.Harvester_Load_Count + UnitTypeClass.Harvester_Load_List[stage]!
      } else {
        /*
        ** If the harvester's dumping a load of ore, show that animation
        */
        if (this.IsDumping) {
          let stage = this.Stage.Fetch_Stage() >>> 0
          if (Class.Type === UNIT_MAD) {
            if (stage >= 8) {
              stage = 7
            }
            shapenum = 32 + stage + (TechnoClass.BodyShape[facing]! >> 2) * 8
          } else {
            if (stage >= UnitTypeClass.Harvester_Dump_List.length) stage = UnitTypeClass.Harvester_Dump_List.length - 1
            shapenum = UnitTypeClass.Harvester_Dump_List[stage]! + 96
          }
        } else {
          shapenum = TechnoClass.BodyShape[facing]!

          if (Class.IsAnimating) {
            shapenum = this.Stage.Fetch_Stage()
          }

          /*
          **	Door opening and closing animation must be handled carefully. There are only
          **	certain directions where this door animation will work.
          */
          if (!this.Door.Is_Door_Closed() && (this.PrimaryFacing.Current() === DIR_NW || this.PrimaryFacing.Current() === DIR_NE)) {
            if (this.PrimaryFacing.Current() === DIR_NE) {
              shapenum = 32
            } else {
              if (this.PrimaryFacing.Current() === DIR_NW) {
                shapenum = 35
              }
            }
            shapenum += this.Door.Door_Stage()
          }
        }
      }
    }

    /*
    **	The body of the V2 launcher indicates whether it is loaded with a missile
    **	or not.
    */
    if (Class.Type === UNIT_V2_LAUNCHER) {
      if (this.Ammo === 0) shapenum += 32
    }

    return shapenum
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('UnitClass::Draw_It')
  }

  /**
   * Whether the harvester can harvest in the cell `x`, `y` away from `center`. `center` becomes that cell, unless it lies off the map.
   * The player's harvester only knows ore that has been uncovered.
   */
  Tiberium_Check(center: Ref<number>, x: number, y: number): boolean {
    /*
    **	If the specified offset from the origin will cause it
    **	to spill past the map edge, then abort this cell check.
    */
    if (Cell_X(center.Value) + x < Map.MapCellX) return false
    if (Cell_X(center.Value) + x >= Map.MapCellX + Map.MapCellWidth) return false
    if (Cell_Y(center.Value) + y < Map.MapCellY) return false
    if (Cell_Y(center.Value) + y >= Map.MapCellY + Map.MapCellHeight) return false

    center.Value = XY_Cell(Cell_X(center.Value) + x, Cell_Y(center.Value) + y)

    const cell = Map.Array[center.Value]!
    if (Session.Type !== GAME_NORMAL || !this.IsOwnedByPlayer || cell.IsMapped) {
      const zone = this.Class_Of().MZone
      if (Map.Array[Coord_Cell(this.Coord)]!.Zones[zone] !== cell.Zones[zone]) return false
      if (cell.Cell_Techno() === null && cell.Land_Type() === LAND_TIBERIUM) {
        return true
      }
    }
    return false
  }

  /** Whether the harvester stands on ore. If not, it heads for the nearest within `rad` cells. */
  Goto_Tiberium(rad: number): boolean {
    if (!Target_Legal(this.NavCom)) {
      const center = Coord_Cell(this.Center_Coord())
      if (Map.Array[center]!.Land_Type() === LAND_TIBERIUM) {
        return true
      } else {
        /*
        **	Perform a ring search outward from the center.
        */
        const cell = { Value: center }
        for (let radius = 1; radius < rad; radius++) {
          for (let x = -radius; x <= radius; x++) {
            cell.Value = center
            if (this.Tiberium_Check(cell, x, -radius)) {
              this.Assign_Destination(As_Target_Cell(cell.Value))
              return false
            }

            cell.Value = center
            if (this.Tiberium_Check(cell, x, +radius)) {
              this.Assign_Destination(As_Target_Cell(cell.Value))
              return false
            }

            cell.Value = center
            if (this.Tiberium_Check(cell, -radius, x)) {
              this.Assign_Destination(As_Target_Cell(cell.Value))
              return false
            }

            cell.Value = center
            if (this.Tiberium_Check(cell, +radius, x)) {
              this.Assign_Destination(As_Target_Cell(cell.Value))
              return false
            }
          }
        }
      }
    }

    return false
  }

  /** Lifts one load of ore. Returns false when the harvester is full or there is no ore here. */
  Harvesting(): boolean {
    const cell = Coord_Cell(this.Coord)
    const ptr = Map.Array[cell]!

    /*
    **	Keep waiting if still heading toward a spot to harvest.
    */
    if (Target_Legal(this.NavCom)) return true

    if (this.Tiberium_Load() < fixed(1) && ptr.Land_Type() === LAND_TIBERIUM) {
      /*
      **	Lift some Tiberium from the ground. Try to lift a complete
      **	"level" of Tiberium. A level happens to be 6 steps. If there
      **	is a partial level, then lift that instead. Never lift more
      **	than the harvester can carry.
      */
      let reducer = 1
      const overlay = ptr.Overlay
      reducer = ptr.Reduce_Tiberium(Math.min(reducer, Rule.BailCount - this.Tiberium))
      this.Tiberium += reducer
      switch (overlay) {
        case OVERLAY_GOLD1:
        case OVERLAY_GOLD2:
        case OVERLAY_GOLD3:
        case OVERLAY_GOLD4:
          this.Gold = (this.Gold + reducer) & 0x1F
          break

        case OVERLAY_GEMS1:
        case OVERLAY_GEMS2:
        case OVERLAY_GEMS3:
        case OVERLAY_GEMS4:
          this.Gems = (this.Gems + reducer) & 0x1F
          for (let extra = 0; extra < 3; extra++) {
            if (Rule.BailCount > this.Tiberium) {
              this.Gems = (this.Gems + 1) & 0x1F
              this.Tiberium++
            }
          }
          break

        default:
          break
      }
      this.Stage.Set_Stage(0)
      this.Stage.Set_Rate(Rule.OreDumpRate)
    } else {
      /*
      **	If the harvester is stopped on a non Tiberium field and the harvester
      **	isn't loaded with Tiberium, then no further action can be performed
      **	by this logic routine. Bail with a failure and thus cause a branch to
      **	a better suited logic processor.
      */
      this.Stage.Set_Stage(0)
      this.Stage.Set_Rate(0)
      return false
    }
    return true
  }

  /** Lets one passenger out into the first free cell, beginning behind the unit. If there is none, the unloading ends. */
  private Unload_Passenger(): void {
    if (this.Cargo.How_Many() !== 0) {
      const passenger = this.Cargo.Detach_Object()

      if (passenger !== null) {
        const toface = (DIR_S + this.PrimaryFacing.Current()) & 0xFF
        let placed = false

        for (let face = FACING_N; face < FACING_COUNT; face++) {
          const newface = (toface + Facing_Dir(face)) & 0xFF
          const newcell = Adjacent_Cell(Coord_Cell(this.Coord), Dir_Facing(newface))

          if (passenger.Can_Enter_Cell(newcell) === MOVE_OK) {
            G.ScenarioInit++
            passenger.Unlimbo(Coord_Move(this.Coord, newface, 0x0080), newface)
            G.ScenarioInit--
            passenger.Assign_Mission(MISSION_MOVE)
            passenger.Assign_Destination(As_Target_Cell(newcell))
            placed = true
            break
          }
        }

        /*
        ** If the attached unit could NOT be deployed, then re-attach
        **	it and then bail out of this deploy process.
        */
        if (!placed) {
          this.Cargo.Attach(passenger)
          this.Status = CLOSING_DOOR
        }
      }
    } else {
      this.Status = CLOSING_DOOR
    }
  }

  /** What each kind of unit does on the order to deploy: dump ore, let passengers out, unfold, lay a mine, begin the quake or the shift. */
  override Mission_Unload(): number {
    const Class = this.Class_Of()
    const House = House_Of(this)
    let dir: number
    const cell = { Value: 0 }

    switch (Class.Type) {
      case UNIT_HARVESTER:
        if (this.PrimaryFacing.Current() !== DIR_W) {
          if (!this.IsRotating) {
            this.Do_Turn(DIR_W)
          }
          return 5
        }

        if (!this.IsDumping) {
          this.IsDumping = true
          this.Stage.Set_Stage(0)
          this.Stage.Set_Rate(Rule.OreDumpRate)
          break
        }
        if (this.Stage.Fetch_Stage() < UnitTypeClass.Harvester_Dump_List.length - 1) break

        this.IsDumping = false
        if (this.Tiberium !== 0) {
          this.Tiberium = 0
          const credits = this.Credit_Load()
          House.Harvested(credits)
          this.Tiberium = this.Gold = this.Gems = 0
        }
        this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)

        this.Assign_Mission(MISSION_HARVEST)
        break

      case UNIT_TRUCK:
        switch (this.Status) {
          case INITIAL_CHECK:
            dir = this.Desired_Load_Dir(null, cell)
            if (this.Cargo.How_Many() !== 0 && cell.Value !== 0) {
              this.Do_Turn(dir)
              this.Status = MANEUVERING
              return 1
            } else {
              this.Assign_Mission(MISSION_GUARD)
            }
            break

          case MANEUVERING:
            if (!this.IsRotating) {
              this.Status = UNLOADING
              return 1
            }
            break

          case UNLOADING:
            this.Unload_Passenger()
            break

          /*
          **	Close APC door in preparation for normal operation.
          */
          case CLOSING_DOOR:
            this.Assign_Mission(MISSION_GUARD)
            break
        }
        break

      case UNIT_APC:
      case UNIT_PHASE:
        switch (this.Status) {
          case INITIAL_CHECK:
            dir = this.Desired_Load_Dir(null, cell)
            if (this.Cargo.How_Many() !== 0 && cell.Value !== 0) {
              this.Do_Turn(dir)
              this.Status = MANEUVERING
              return 1
            } else {
              this.Assign_Mission(MISSION_GUARD)
            }
            break

          case MANEUVERING:
            if (!this.IsRotating) {
              this.APC_Open_Door()
              if (this.Door.Is_Door_Opening()) {
                this.Status = OPENING_DOOR
                return 1
              }
            }
            break

          case OPENING_DOOR:
            if (this.Door.Is_Door_Open()) {
              this.Status = UNLOADING
              return 1
            } else {
              if (!this.Door.Is_Door_Opening()) {
                this.Status = INITIAL_CHECK
              }
            }
            break

          case UNLOADING:
            this.Unload_Passenger()
            break

          /*
          **	Close APC door in preparation for normal operation.
          */
          case CLOSING_DOOR:
            if (this.Door.Is_Door_Open()) {
              this.APC_Close_Door()
            }
            if (this.Door.Is_Door_Closed()) {
              this.Assign_Mission(MISSION_GUARD)
            }
            break
        }
        break

      case UNIT_MCV:
        switch (this.Status) {
          case 0:
            this.Path[0] = FACING_NONE
            this.Status = 1
            break

          case 1:
            if (!this.IsDriving) {
              this.Try_To_Deploy()
              if (this.IsActive) {
                if (this.IsDeploying) {
                  this.Status = 2
                } else {
                  if (!House.IsHuman && Session.Type !== GAME_NORMAL) {
                    this.Assign_Mission(MISSION_HUNT)
                  } else {
                    this.Assign_Mission(MISSION_GUARD)
                  }
                }
              }
            }
            break

          case 2:
            if (!this.IsDeploying) {
              this.Assign_Mission(MISSION_GUARD)
            }
            break
        }
        return 1

      case UNIT_MINELAYER:
        switch (this.Status) {
          case INITIAL_CHECK:
            dir = DIR_NE
            if (this.Ammo > 0) {
              this.Do_Turn(dir)
              this.Status = MANEUVERING
              return 1
            } else {
              this.Assign_Mission(MISSION_GUARD)
            }
            break

          case MANEUVERING:
            if (!this.IsRotating) {
              this.APC_Open_Door()
              if (this.Door.Is_Door_Opening()) {
                this.Status = OPENING_DOOR
                return 1
              }
            }
            break

          case OPENING_DOOR:
            if (this.Door.Is_Door_Open()) {
              this.Status = UNLOADING
              return 1
            } else {
              if (!this.Door.Is_Door_Opening()) {
                this.Status = INITIAL_CHECK
              }
            }
            break

          case UNLOADING:
            if (this.Ammo > 0) {
              if (Map.Array[Coord_Cell(this.Center_Coord())]!.Cell_Building() === null) {
                this.Mark(MARK_UP)
                const building = BuildingClass.New(
                  House.ActLike === HOUSE_USSR || House.ActLike === HOUSE_UKRAINE || House.ActLike === HOUSE_BAD ? STRUCT_APMINE : STRUCT_AVMINE,
                  HouseTypes.Raw_Ptr(House.Class).House,
                )
                if (building !== null) {
                  // The C++ sets this counter with true and false here. A mine that finds no place stays in its heap for good.
                  G.ScenarioInit = 1
                  if (building.Unlimbo(this.Coord)) {
                    Sound_Effect_Coordinate(VOC_MINELAY1, this.Coord)
                    G.ScenarioInit = 0
                    building.Revealed(House)
                    this.Ammo--
                  }
                  G.ScenarioInit = 0
                }
                this.Status = CLOSING_DOOR
                this.Mark(MARK_DOWN)
              } else {
                this.Status = CLOSING_DOOR
              }
            } else {
              this.Status = CLOSING_DOOR
            }
            break

          /*
          **	Close APC door in preparation for normal operation.
          */
          case CLOSING_DOOR:
            if (this.Door.Is_Door_Open()) {
              this.APC_Close_Door()
            }
            if (this.Door.Is_Door_Closed()) {
              this.Assign_Mission(MISSION_GUARD)
            }
            break
        }
        break

      case UNIT_MAD:
        if (this.Gems === 0 && !this.IsDumping) {
          this.Gems = 1
          this.Gold = 0
          this.Arm.Set(Int_Times_Fixed(G.QuakeDelay, House.ROFBias))
          Speak(VOX_MADTANK_DEPLOYED) // this voice only exists in English
          this.Stage.Set_Stage(0)
          this.Stage.Set_Rate(Rule.OreDumpRate * 2)
          this.IsDumping = true

          const crew = InfantryClass.New(INFANTRY_C1, HouseTypes.Raw_Ptr(House.Class).House)
          if (crew !== null) crew.IsTechnician = true

          if (crew !== null) {
            const toface = (DIR_S + this.PrimaryFacing.Current()) & 0xFF

            for (let face = FACING_N; face < FACING_COUNT; face++) {
              const newface = (toface + Facing_Dir(face)) & 0xFF
              const newcell = Adjacent_Cell(Coord_Cell(this.Coord), Dir_Facing(newface))
              if (crew.Can_Enter_Cell(newcell) === MOVE_OK) {
                G.ScenarioInit++
                crew.Unlimbo(Coord_Move(this.Coord, newface, 0x0080), newface)
                G.ScenarioInit--
                crew.Assign_Mission(MISSION_MOVE)
                crew.Assign_Destination(As_Target_Cell(newcell))
                break
              }
            }
          }
        }

        if ((this.Arm.Value() !== 0 && this.Gold === 0) || this.IronCurtainCountDown.Value() !== 0) {
          this.Stage.Set_Stage(this.Stage.Fetch_Stage() & 1)
          return 1
        }

        if (this.Gold === 0) {
          Sound_Effect_Coordinate(VOC_MAD_CHARGE, this.Center_Coord())
          this.Stage.Set_Stage(0)
          this.Gold = 1
          return 1
        }

        if (this.Stage.Fetch_Stage() < 7) {
          return 1
        }

        this.IsDumping = false

        Sound_Effect_Coordinate(VOC_MAD_EXPLODE, this.Center_Coord())

        this.Strength = 1 // assure destruction
        G.PendingTimeQuake = true // trigger a time quake
        G.TimeQuakeCenter = As_Target_Coordinate(this.Center_Coord())
        break

      case UNIT_CHRONOTANK:
        if (this.IsOwnedByPlayer) {
          Map.IsTargettingMode = SPC_CHRONO2
          Unselect_All()
        }
        House.UnitToTeleport = this.As_Target()

        this.Assign_Mission(MISSION_GUARD)
        break

      default:
        break
    }
    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  override Mission_Harvest(): number {
    /*
    **	A non-harvesting type unit will just sit still if it is given the harvest mission. This
    **	allows combat units to act "brain dead".
    */
    if (!this.Class_Of().IsToHarvest) return TICKS_PER_SECOND * 30

    const House = House_Of(this)

    /*
    **	If there are no more refineries, then drop into guard mode.
    */
    if ((House.ActiveBScan & STRUCTF_REFINERY) === 0) {
      this.Assign_Mission(MISSION_GUARD)
      return 1
    }

    switch (this.Status) {
      /*
      **	Go and find a Tiberium field to harvest.
      */
      case LOOKING:
        /*
        **	When full of tiberium, just skip to finding a free refinery
        **	to unload at.
        */
        if (this.Tiberium_Load() === fixed(1)) {
          this.Status = FINDHOME
          return 1
        }

        /*
        ** Look for ore where we last found some - mine the same patch
        */
        if (Target_Legal(this.ArchiveTarget)) {
          this.Assign_Destination(this.ArchiveTarget)
          this.ArchiveTarget = 0
        }
        this.IsHarvesting = false
        if (this.Goto_Tiberium((Rule.TiberiumLongScan / CELL_LEPTON_W) | 0)) {
          this.IsHarvesting = true
          this.Stage.Set_Rate(2)
          this.Stage.Set_Stage(0)
          this.Status = HARVESTING
          return 1
        } else {
          if (!this.IsActive) return 1 // A crate blew it up.

          /*
          **	If the harvester isn't on Tiberium and it is not heading toward Tiberium, then
          **	force it to go into guard mode. This will prevent the harvester from repeatedly
          **	searching for Tiberium.
          */
          if (!Target_Legal(this.NavCom)) {
            /*
            **	If the archive target is legal, then head there since it is presumed
            **	that the archive target points to the last place it harvested at. This might
            **	solve the case where the harvester gets stuck and can't find Tiberium just because
            **	it is greater than 32 squares away.
            */
            if (Target_Legal(this.ArchiveTarget)) {
              this.Assign_Destination(this.ArchiveTarget)
            } else {
              this.Status = GOINGTOIDLE
              this.IsUseless = true
              House.IsTiberiumShort = true
              return TICKS_PER_SECOND * 7
            }
          } else {
            this.IsUseless = false
          }
        }
        break

      /*
      **	Harvest at current location until full or Tiberium exhausted.
      */
      case HARVESTING:
        if (this.Stage.Fetch_Rate() === 0) {
          this.Stage.Set_Stage(0)
          this.Stage.Set_Rate(Rule.OreDumpRate)
        }

        if (this.Stage.Fetch_Stage() < UnitTypeClass.Harvester_Load_List.length) return 1
        if (!this.Harvesting()) {
          this.IsHarvesting = false
          if (this.Tiberium_Load() === fixed(1)) {
            this.Status = FINDHOME
            this.ArchiveTarget = As_Target_Cell(Coord_Cell(this.Coord))
          } else {
            if (!this.Goto_Tiberium((Rule.TiberiumShortScan / CELL_LEPTON_W) | 0) && !Target_Legal(this.NavCom)) {
              this.ArchiveTarget = TARGET_NONE
              this.Status = FINDHOME
            } else {
              this.Status = HARVESTING
              this.IsHarvesting = true
            }
          }
          return 1
        }
        return 1

      /*
      **	Find and head to refinery.
      */
      case FINDHOME:
        if (!Target_Legal(this.NavCom)) {
          /*
          **	Find nearby refinery and head to it?
          */
          let nearest = this.Find_Docking_Bay(STRUCT_REFINERY, false)

          /*
          **	Since the refinery said it was ok to load, establish radio
          **	contact with the refinery and then await docking orders.
          */
          if (nearest !== null && this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, nearest) === RADIO_ROGER) {
            this.Status = HEADINGHOME
            const player = G.PlayerPtr
            if (player !== null && House_Of(nearest) === player && player.Capacity - player.Tiberium < 300 && player.Capacity > 500 && (player.ActiveBScan & (STRUCTF_REFINERY | STRUCTF_CONST)) !== 0) {
              Speak(VOX_NEED_MO_CAPACITY)
            }
          } else {
            G.ScenarioInit++
            nearest = this.Find_Docking_Bay(STRUCT_REFINERY, false)
            G.ScenarioInit--
            if (nearest !== null) {
              this.Assign_Destination(As_Target_Cell(this.Nearby_Location(nearest)))
            }
          }
        }
        break

      /*
      **	In communication with refinery so that it will successfully dock and
      **	unload. If, for some reason, radio contact was lost, then hunt for
      **	another refinery to unload at.
      */
      case HEADINGHOME:
        this.Assign_Mission(MISSION_ENTER)
        return 1

      /*
      **	The harvester has nothing to do. There is no Tiberium nearby and
      **	no where to go.
      */
      case GOINGTOIDLE:
        if (this.IsUseless) {
          if ((House.ActiveBScan & STRUCTF_REPAIR) !== 0) {
            this.Assign_Mission(MISSION_REPAIR)
          } else {
            this.Assign_Mission(MISSION_HUNT)
          }
        }
        this.Assign_Mission(MISSION_GUARD)
        break
    }
    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  /** An MCV looks for a place to deploy. The others hunt. */
  override Mission_Hunt(): number {
    if (this.Class_Of().Type === UNIT_MCV) {
      switch (this.Status) {
        /*
        **	This stage handles locating a convenient spot, rotating to face the correct
        **	direction and then commencing the deployment operation.
        */
        case FIND_SPOT:
          if (this.Goto_Clear_Spot()) {
            if (this.Try_To_Deploy()) {
              this.Status = WAITING
            }
          }
          break

        /*
        **	This stage watchdogs the deployment operation and if for some reason, the deployment
        **	is aborted (the IsDeploying flag becomes false), then it reverts back to hunting for
        **	a convenient spot to deploy.
        */
        case WAITING:
          if (!this.IsDeploying) {
            this.Status = FIND_SPOT
          }
          break
      }
    } else {
      return super.Mission_Hunt()
    }
    return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
  }

  /** The cells that the unit touches beside its own. With `redraw` it is what the picture covers, and only decides what is drawn again. */
  override Overlap_List_Bool(redraw = false): readonly number[] {
    const Class = this.Class_Of()
    if (this.Height === 0 && redraw && Class.DimensionData !== null) {
      let rect = Class.Frame_Dimensions(this.Get_Image_Data(), this.Shape_Number())

      if (this.IsSelected || Class.IsTurretEquipped || Class.IsRadarEquipped) {
        rect = Union(rect, { X: -15, Y: -15, Width: 30, Height: 30 })
      }

      return Coord_Spillage_List_Rect(this.Coord, rect, true)
    }

    let size = ICON_PIXEL_W

    if (redraw && (this.IsSelected || this.IsFiring)) {
      size += 24
    }
    if (Class.IsGigundo || this.IsAnimAttached) {
      size = ICON_PIXEL_W * 2
    }

    return Coord_Spillage_List(this.Coord, size).slice(1)
  }

  override Can_Enter_Cell(cell: number, _facing: number = FACING_NONE): number {
    let cancrush = false

    const cellptr = Map.Array[cell]!

    if (cell >>> 0 >= MAP_CELL_TOTAL) return MOVE_NO

    const Class = this.Class_Of()
    const House = House_Of(this)

    /*
    **	Moving off the edge of the map is not allowed unless
    **	this is a loaner vehicle.
    */
    if (G.ScenarioInit === 0 && !Map.In_Radar(cell) && !this.Is_Allowed_To_Leave_Map() && this.IsLocked) {
      return MOVE_NO
    }

    let retval = MOVE_OK

    /*
    **	Certain vehicles can drive over walls. Check for this case and
    **	and return the appropriate flag. Other units treat walls as impassable.
    */
    if (cellptr.Overlay !== OVERLAY_NONE) {
      const optr = OverlayTypeClass.As_Reference(cellptr.Overlay)

      if (optr.IsCrate && !(Session.Type === GAME_NORMAL ? House.IsPlayerControl : House.IsHuman) && Session.Type === GAME_NORMAL) {
        return MOVE_NO
      }

      if (optr.IsWall) {
        /*
        **	If the blocking wall is crushable (and not owned by this player or one of this players
        **	allies, then record that it is crushable and let the normal logic take over. The end
        **	result should cause this unit to consider the cell passable.
        */
        if (optr.IsCrushable && Class.IsCrusher) {
          cancrush = !House.Is_Ally_Housestype(cellptr.Owner)
        }

        if (!cancrush && this.Is_Weapon_Equipped()) {
          const whead = Class.PrimaryWeapon!.WarheadPtr!

          if (whead.IsWallDestroyer || (whead.IsWoodDestroyer && optr.IsWooden)) {
            if (retval < MOVE_DESTROYABLE) retval = MOVE_DESTROYABLE
          } else {
            return MOVE_NO
          }
        }
      }
    }

    /*
    ** Loop through all of the objects in the square setting a bit
    ** for how they affect movement.
    */
    let crushable = false
    let obj = cellptr.Cell_Occupier()
    while (obj !== null) {
      if (obj !== this) {
        /*
        ** If object is a land mine, allow movement if possible.
        */
        if (obj.What_Am_I() === RTTI_BUILDING && (!Rule.IsMineAware || !House_Of(obj as BuildingClass).Is_Ally_House(House))) {
          if (Struct_Of(obj as BuildingClass) === STRUCT_APMINE) return MOVE_OK
          if (Struct_Of(obj as BuildingClass) === STRUCT_AVMINE) return MOVE_OK
        }

        /*
        **	Always allow entry if trying to move on a cell with
        **	authorization from the occupier.
        */
        if (obj === this.Contact_With_Whom() && (this.IsTethered || (obj.What_Am_I() === RTTI_BUILDING && Struct_Of(obj as BuildingClass) === STRUCT_REPAIR))) {
          return MOVE_OK
        }

        /*
        **	Special check to allow entry into the sea transport this vehicle
        **	is trying to enter.
        */
        if (this.Mission === MISSION_ENTER && obj.As_Target() === this.NavCom && this.IsTethered) {
          return MOVE_OK
        }

        /*
        **	Guard area should not allow the guarding unit to enter the cell with the
        **	guarded unit.
        */
        if (this.Mission === MISSION_GUARD_AREA && this.ArchiveTarget === obj.As_Target()) {
          return MOVE_NO
        }

        const is_moving =
          obj.Is_Foot() && (Target_Legal((obj as FootClass).NavCom) || (obj as FootClass).PrimaryFacing.Is_Rotating() || (obj as FootClass).IsDriving)

        if (House.Is_Ally_Object(obj)) {
          if (is_moving) {
            const face = Dir_Facing(this.PrimaryFacing.Current())
            const techface = Dir_Facing((obj as FootClass).PrimaryFacing.Current()) ^ 4
            if (face === techface && this.Distance_Abstract(obj) <= 0x1FF) {
              return MOVE_NO
            }
            if (retval < MOVE_MOVING_BLOCK) retval = MOVE_MOVING_BLOCK
          } else {
            if (obj.What_Am_I() === RTTI_BUILDING) return MOVE_NO

            /*
            **	If the blocking object is not in the same zone, then it certainly
            **	isn't a temporary block, it is a permanent one.
            */
            if (Map.Array[Coord_Cell(this.Coord)]!.Zones[Class.MZone] !== cellptr.Zones[Class.MZone]) return MOVE_NO

            if (retval < MOVE_TEMP) retval = MOVE_TEMP
          }
        } else {
          /*
          **	Cloaked enemy objects are not considered if this is a Find_Path()
          **	call.
          */
          if (!obj.Is_Techno() || (obj as TechnoClass).Cloak !== CLOAKED) {
            /*
            **	If this unit can crush infantry, and there is an enemy infantry in the
            **	cell, don't consider the cell impassible. This is true even if the unit
            **	doesn't contain a legitimate weapon.
            */
            const crusher = Class.IsCrusher
            if (!crusher || !obj.Class_Of().IsCrushable) {
              /*
              **	Any non-allied blockage is considered impassable if the unit
              **	is not equipped with a weapon.
              */
              if (Class.PrimaryWeapon === null) return MOVE_NO

              /*
              **	Some kinds of terrain are considered destroyable if the unit is equipped
              **	with the weapon that can destroy it. Otherwise, the terrain is considered
              **	impassable.
              */
              switch (obj.What_Am_I()) {
                case RTTI_TERRAIN:
                  return MOVE_NO

                default:
                  if (retval < MOVE_DESTROYABLE) retval = MOVE_DESTROYABLE
                  break
              }
            } else {
              crushable = true
            }
          } else {
            if (retval < MOVE_CLOAK) retval = MOVE_CLOAK
          }
        }
      }

      /*
      **	Move to next object in chain.
      */
      obj = obj.Next
    }

    /*
    **	If the cell is out and out impassable because of underlying terrain, then
    **	return this immutable fact.
    */
    if (!cancrush && retval !== MOVE_DESTROYABLE && Ground[cellptr.Land_Type()]!.Cost[Class.Speed]! === 0) {
      return MOVE_NO
    }

    /*
    **	If some allied object has reserved the cell, then consider the cell
    **	as blocked by a moving object.
    */
    if (retval === MOVE_OK && !crushable && (cellptr.Flag & 0x3F) !== 0) {
      /*
      **	If reserved by a vehicle, then consider this blocked terrain.
      */
      if ((cellptr.Flag & OCCUPY_VEHICLE) !== 0) {
        retval = MOVE_MOVING_BLOCK
      } else {
        if (cellptr.InfType !== HOUSE_NONE && House.Is_Ally_Housestype(cellptr.InfType)) {
          retval = MOVE_MOVING_BLOCK
        } else {
          /*
          **	Enemy infantry have reserved the cell. If this unit can crush
          **	infantry, consider the cell passable. If not, then consider the
          **	cell destroyable if it has a weapon. If neither case applies, then
          **	this vehicle should avoid the cell altogether.
          */
          if (!Class.IsCrusher) {
            if (Class.PrimaryWeapon !== null && Class.PrimaryWeapon.Bullet!.IsAntiGround) {
              retval = MOVE_DESTROYABLE
            } else {
              return MOVE_NO
            }
          }
        }
      }
    }

    /*
    ** If its ok to move into the cell because we can crush whats in the cell, then
    ** make sure no one else is already moving into the cell to crush something.
    */
    if (retval === MOVE_OK && crushable && (cellptr.Flag & OCCUPY_VEHICLE) !== 0) {
      /*
      **	However, if the cell is occupied by a crushable vehicle, then we can
      **	never be sure if some other friendly vehicle is also trying to crush
      **	the cell at the same time. In the case of a crushable vehicle in the
      **	cell, then allow entry.
      */
      const unit = cellptr.Cell_Unit()
      if (unit === null || !unit.Class_Of().IsCrushable) {
        return MOVE_MOVING_BLOCK
      }
    }

    /*
    **	Return with the most severe reason why this cell would be impassable.
    */
    return retval
  }

  static override Init(): void {
    Units.Free_All()
  }

  /** Begins to drive, and reserves the cell that the unit drives to. */
  override Start_Driver(headto: Ref<number>): boolean {
    if (super.Start_Driver(headto) && this.IsActive) {
      //BG IsActive can be cleared by Start_Driver
      this.Mark_Track(headto.Value, MARK_DOWN)
      return true
    }
    return false
  }

  override What_Action_Object(object: ObjectClass | null): number {
    const Class = this.Class_Of()
    const House = House_Of(this)
    let action = super.What_Action_Object(object)
    object = object!

    /*
    ** Allow units to move onto land mines.
    */
    if (action === ACTION_NONE && object.What_Am_I() === RTTI_BUILDING) {
      const blah = Struct_Of(object as BuildingClass)
      if (blah === STRUCT_AVMINE || blah === STRUCT_APMINE) return ACTION_MOVE
    }

    /*
    **	If the unit doesn't have a weapon, but can crush the object, then consider
    **	the object as a movable location.
    */
    if (action === ACTION_ATTACK && !this.Can_Player_Fire()) {
      if (Class.IsCrusher && object.Class_Of().IsCrushable) {
        action = ACTION_MOVE
      } else {
        action = ACTION_SELECT
      }
    }

    /*
    **	Don't allow special deploy action unless there is something to deploy.
    */
    if (action === ACTION_SELF) {
      if (Class.Type === UNIT_MCV) {
        /*
        **	The MCV will get the no-deploy cursor if it couldn't
        **	deploy at its current location.
        */
        this.Mark(MARK_UP)
        if (!BuildingTypeClass.As_Reference(STRUCT_CONST).Legal_Placement(Coord_Cell(Adjacent_Coord(this.Center_Coord(), FACING_NW)))) {
          action = ACTION_NO_DEPLOY
        }
        this.Mark(MARK_DOWN)
      } else {
        /*
        **	The mine layer can "deploy" its mines if it currently isn't
        **	sitting on top of a mine and it still has mines available.
        */
        if (Class.Type === UNIT_MINELAYER) {
          const cellptr = Map.Array[Coord_Cell(this.Center_Coord())]!
          if (this.Ammo === 0 || cellptr.Cell_Building() !== null || (cellptr.Smudge !== SMUDGE_NONE && SmudgeTypeClass.As_Reference(cellptr.Smudge).IsBib)) {
            action = ACTION_NO_DEPLOY
          }
        } else {
          if (Class.Type === UNIT_CHRONOTANK || Class.Type === UNIT_MAD) {
            if (Class.Type === UNIT_CHRONOTANK) {
              // If the chrono tank's counter is still charging up, don't allow deploy.  Or,
              // if it's a player-controlled chrono tank, and the player's currently trying
              // to teleport a different unit, don't allow teleporting this unit.
              if (this.MoebiusCountDown.Value() !== 0 || (this.IsOwnedByPlayer && House.UnitToTeleport !== 0 && Map.IsTargettingMode === SPC_CHRONO2)) {
                action = ACTION_NO_DEPLOY
              }
            }
          } else {
            /*
            **	All other units can "deploy" their passengers if they in-fact have
            **	passengers and are a transport vehicle. Otherwise, they cannot
            **	perform any self action.
            */
            if (Class.Max_Passengers() > 0) {
              if (this.Cargo.How_Many() === 0) {
                action = ACTION_NO_DEPLOY
              }
            } else {
              action = ACTION_NONE
            }
          }
        }
      }
    }

    /*
    **	Special return to friendly refinery action.
    */
    if (House.IsPlayerControl && object.Is_Techno() && House_Of(object as TechnoClass).Is_Ally_Object(this)) {
      if (object.What_Am_I() === RTTI_BUILDING && this.Transmit_Message_Radiomessagetype_Radio(RADIO_CAN_LOAD, object as TechnoClass) === RADIO_ROGER) {
        action = ACTION_ENTER
      }
    }

    /*
    **	Special return to friendly repair factory action.
    */
    if (House.IsPlayerControl && action === ACTION_SELECT && object.What_Am_I() === RTTI_BUILDING) {
      const building = object as BuildingClass
      if (Struct_Of(building) === STRUCT_REPAIR && this.Transmit_Message_Radiomessagetype_Radio(RADIO_CAN_LOAD, building) === RADIO_ROGER && !building.In_Radio_Contact() && !building.Cargo.Is_Something_Attached()) {
        action = ACTION_MOVE
      }
    }

    /*
    **	Check to see if it can enter a transporter.
    */
    if (House.Is_Ally_Object(object) && House.IsPlayerControl && object.Is_Techno() && object.What_Am_I() === RTTI_VESSEL) {
      if (VesselTypes.Raw_Ptr((object as VesselClass).Class).Type !== VESSEL_CARRIER) {
        switch (this.Transmit_Message_Radiomessagetype_Radio(RADIO_CAN_LOAD, object as TechnoClass)) {
          case RADIO_ROGER:
            action = ACTION_ENTER
            break

          case RADIO_NEGATIVE:
            action = ACTION_NO_ENTER
            break

          default:
            action = ACTION_NONE
            break
        }
      }
    }

    if (Class.Type === UNIT_MAD && (this.IsDumping || this.Gold !== 0)) {
      action = ACTION_NONE
    }

    /*
    **	If it doesn't know what to do with the object, then just
    **	say it can't move there.
    */
    if (action === ACTION_NONE) action = ACTION_NOMOVE

    return action
  }

  override What_Action_Cell(cell: number): number {
    const Class = this.Class_Of()
    let action = super.What_Action_Cell(cell)
    if (action === ACTION_MOVE && Map.Array[cell]!.Land_Type() === LAND_TIBERIUM && Class.IsToHarvest) {
      return ACTION_HARVEST
    }
    if (Class.Type === UNIT_MAD && (this.IsDumping || this.Gold !== 0)) {
      action = ACTION_NOMOVE
    }
    return action
  }

  /** Drives the unit off the repair bay. */
  Exit_Repair(): void {
    let found = false

    let cell = ((Coord_Cell(this.Coord) + ExitRepair[Dir_Facing(this.PrimaryFacing.Current())]!) << 16) >> 16
    if (this.Can_Enter_Cell(cell) === MOVE_OK) found = true

    if (!found) {
      for (let i = 0; i < 8; i++) {
        cell = ((Coord_Cell(this.Coord) + ExitRepair[i]!) << 16) >> 16
        if (this.Can_Enter_Cell(cell) === MOVE_OK) {
          found = true
          break
        }
      }
    }
    if (found) {
      this.Assign_Mission(MISSION_MOVE)
      this.Assign_Destination(As_Target_Cell(cell))
    }
  }

  /** The computer's harvesters begin to harvest by themselves, and its MCV to deploy. */
  override Mission_Guard(): number {
    const Class = this.Class_Of()
    const House = House_Of(this)
    if (!House.IsHuman && Class.IsToHarvest && House.Get_Quantity_Structtype(STRUCT_REFINERY) > 0 && !House.IsTiberiumShort) {
      this.Assign_Mission(MISSION_HARVEST)
      return 1
    }

    if (Class.Type === UNIT_MCV && House.IsBaseBuilding) {
      this.Assign_Mission(MISSION_UNLOAD)
      return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
    }
    return super.Mission_Guard()
  }

  override Mission_Move(): number {
    this.IsHarvesting = false

    /*
    **	Always make sure that that transport door is closed if the vehicle is moving.
    */
    if (!this.Door.Is_Door_Closed()) {
      this.APC_Close_Door()
    }

    return super.Mission_Move()
  }

  /** How the transport turns to load or unload. `moveto` becomes the cell where the passenger waits, or 0 when none is free. */
  override Desired_Load_Dir(passenger: ObjectClass | null, moveto: Ref<number>): number {
    /*
    **	Determine the ideal facing that provides the least resistance. This would be the direction
    **	of the potential passenger or the current transport facing if it is going to unload.
    */
    let faceto: number
    if (passenger !== null) {
      faceto = this.Direction_Abstract(passenger)
    } else {
      faceto = (this.PrimaryFacing.Current() + DIR_S) & 0xFF
    }

    /*
    **	Sweep through the adjacent cells in order to find the best candidate.
    */
    let bestdir = FACING_N
    let bestval = -1
    for (let face = FACING_N; face < FACING_COUNT; face++) {
      let value = 0
      const cellnum = Adjacent_Cell(Coord_Cell(this.Coord), face)

      /*
      **	Base the initial value of the potential cell according to whether the passenger is
      **	allowed to enter the cell. If it can't, then give such a negative value to the
      **	cell so that it is prevented from ever choosing that cell for load/unload.
      */
      if (passenger !== null) {
        value = passenger.Can_Enter_Cell(cellnum) === MOVE_OK || Coord_Cell(passenger.Coord) === cellnum ? 128 : -128
      } else {
        const cell = Map.Array[cellnum]!
        if (Ground[cell.Land_Type()]!.Cost[SPEED_FOOT]! === 0 || (cell.Flag & (OCCUPY_BUILDING | OCCUPY_VEHICLE | OCCUPY_MONOLITH)) !== 0 || (cell.Flag & 0x01F) === 0x01F) {
          value = -128
        } else {
          if (cell.Cell_Techno() !== null && !House_Of(this).Is_Ally_Object(cell.Cell_Techno())) {
            value = -128
          } else {
            value = 128
          }
        }
      }

      /*
      **	Give more weight to the cells that require the least rotation of the transport or the
      **	least roundabout movement for the potential passenger.
      */
      value -= Math.abs(((Facing_Dir(face) << 24) >> 24) - ((faceto << 24) >> 24))
      if (face === FACING_S) {
        value -= 100
      }
      if (face === FACING_SW || face === FACING_SE) value += 64

      /*
      **	If the value for the potential cell is greater than the last recorded potential
      **	value, then record this cell as the best candidate.
      */
      if (bestval === -1 || value > bestval) {
        bestval = value
        bestdir = face
      }
    }

    /*
    **	If a suitable direction was found, then return with the direction value.
    */
    moveto.Value = 0
    if (bestval > 0) {
      moveto.Value = Adjacent_Cell(Coord_Cell(this.Coord), bestdir)
      return _desired_to_actual[bestdir]!
    }
    return DIR_S
  }

  Flag_Attach_Housestype(house: number): boolean {
    if (house !== HOUSE_NONE && this.Flagged === HOUSE_NONE) {
      this.Flagged = house
      this.Mark(MARK_CHANGE)
      return true
    }
    return false
  }

  Flag_Remove(): boolean {
    if (this.Flagged !== HOUSE_NONE) {
      this.Flagged = HOUSE_NONE
      this.Mark(MARK_CHANGE)
      return true
    }
    return false
  }

  /** How many of the marks for passengers, mines, ore or charge are full. The harvester's own decision to go home reads it too. */
  override Pip_Count(): number {
    const Class = this.Class_Of()

    if (Class.Max_Passengers() > 0) {
      return this.Cargo.How_Many()
    }

    if (Class.Type === UNIT_MINELAYER) {
      let retval = 0
      if (this.Ammo > 0) {
        retval = Int_Times_Fixed(Class.Max_Pips(), fixed(this.Ammo, Class.MaxAmmo))
        if (retval === 0) retval = 1
      }
      return retval
    }

    if (Class.Type === UNIT_HARVESTER) {
      return ((this.Gold + this.Gems) / 4) | 0
    }

    if (Class.Type === UNIT_CHRONOTANK) {
      const fulldur = Int_Times_Fixed(TICKS_PER_MINUTE, G.ChronoTankDuration)
      return (((fulldur - this.MoebiusCountDown.Value()) >>> 0) / ((fulldur / 5) | 0)) | 0
    }
    return 0
  }

  APC_Close_Door(): void {
    this.Door.Close_Door(10, 2)
  }

  APC_Open_Door(): void {
    if (!this.IsDriving && !this.IsRotating) {
      if (this.PrimaryFacing.Current() === DIR_NW || this.PrimaryFacing.Current() === DIR_NE) {
        this.Door.Open_Door(10, 2)
      } else {
        this.Door.Open_Door(1, 2)
      }
    }
  }

  override Crew_Type(): number {
    if (this.Class_Of().PrimaryWeapon === null) {
      if (Percent_Chance(50)) {
        return INFANTRY_C1
      } else {
        return INFANTRY_C7
      }
    }
    return super.Crew_Type()
  }

  /** The C++ looks for a refinery here, not for a repair bay. */
  override Mission_Repair(): number {
    const nearest = this.Find_Docking_Bay(STRUCT_REFINERY, true)

    this.IsHarvesting = false

    /*
    **	If there is no available repair facility, then check to see if there
    **	are any repair facilities at all. If not, then enter this unit
    **	into idle state.
    */
    if (nearest === null) {
      if ((House_Of(this).ActiveBScan & STRUCTF_REFINERY) === 0) {
        this.Enter_Idle_Mode()
      }
    } else {
      /*
      **	Try to establish radio contact with the repair facility. If contact
      **	was established, then proceed with normal enter mission, which handles
      **	the repair process.
      */
      if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, nearest) === RADIO_ROGER) {
        this.Assign_Mission(MISSION_ENTER)
        return 1
      }
    }

    /*
    **	If no action could be performed at this time, then wait
    **	around for a bit before trying again.
    */
    return MissionControl[this.Mission]!.Normal_Delay()
  }

  /** The direction in which a shot leaves. The V2 launcher's is bent for the tilted view. */
  override Fire_Direction(): number {
    const Class = this.Class_Of()
    if (Class.IsTurretEquipped) {
      if (Class.Type === UNIT_V2_LAUNCHER) {
        let diff1 = this.SecondaryFacing.Difference(DIR_E)
        let diff2 = this.SecondaryFacing.Difference(DIR_W)
        diff1 = Math.abs(diff1)
        diff2 = Math.abs(diff2)
        const diff = Math.min(diff1, diff2)
        const adj = Fixed_To_Cardinal(Math.abs(this.SecondaryFacing.Difference(DIR_N)), 64 - diff)
        if (this.SecondaryFacing.Difference(DIR_N) < 0) {
          return (this.SecondaryFacing.Current() - adj) & 0xFF
        } else {
          return (this.SecondaryFacing.Current() + adj) & 0xFF
        }
      }
      return this.SecondaryFacing.Current()
    }

    return super.Fire_Direction()
  }

  /** A unit whose turret is locked turns the turret first, and only then drives. */
  override Ok_To_Move(dir: number): boolean {
    if (this.Class_Of().IsLockTurret) {
      if (this.IsRotating) {
        return false
      } else {
        if (this.SecondaryFacing.Difference(dir) !== 0) {
          this.SecondaryFacing.Set_Desired(dir)
          return false
        }
      }
    }
    return true
  }

  override Can_Fire(target: number, which = 0): number {
    const Class = this.Class_Of()
    const fire = super.Can_Fire(target, which)

    if (fire === FIRE_OK) {
      const weapon = (which === 0 ? Class.PrimaryWeapon : Class.SecondaryWeapon)!

      /*
      **	If this unit cannot fire while moving, then bail.
      */
      if (Class.IsNoFireWhileMoving && Target_Legal(this.NavCom)) {
        return FIRE_MOVING
      }

      /*
      **	If the turret is rotating and the projectile isn't a homing type, then
      **	firing must be delayed until the rotation stops.
      */
      if (!this.IsFiring && this.IsRotating && weapon.Bullet!.ROT === 0) {
        return FIRE_ROTATING
      }

      const dir = this.Direction_Target(target)

      /*
      **	Determine if the turret facing isn't too far off of facing the target.
      */
      let diff: number
      if (Class.IsTurretEquipped) {
        diff = this.SecondaryFacing.Difference(dir)
      } else {
        diff = this.PrimaryFacing.Difference(dir)
      }
      diff = Math.abs(diff)

      if (weapon.Bullet!.ROT !== 0) {
        diff >>= 2
      }
      if (diff < 8) {
        return super.Can_Fire(target, which)
      }
      return FIRE_FACING
    }
    return fire
  }

  /** Fires if it can. The demolition truck is gone after it. */
  override Fire_At(target: number, which = 0): BulletClass | null {
    const Class = this.Class_Of()
    let bullet: BulletClass | null = null
    const weap = which === 0 ? Class.PrimaryWeapon : Class.SecondaryWeapon
    if (weap === null) return null

    if (this.Can_Fire(target, which) === FIRE_OK) {
      bullet = super.Fire_At(target, which)

      if (bullet !== null) {
        if (Class.Type === UNIT_DEMOTRUCK && this.IsActive) this.Delete()

        /*
        **	Possible reload timer set.
        */
        if (Class.Type === UNIT_V2_LAUNCHER && this.Reload.Value() === 0) {
          this.Reload.Set(TICKS_PER_SECOND * 30)
        }
      }
    }

    return bullet
  }

  override Class_Of(): UnitTypeClass {
    return UnitTypes.Raw_Ptr(this.Class)
  }

  /** How full a harvester is, from 0 to 1. */
  override Tiberium_Load(): fixed {
    if (this.Class_Of().Type === UNIT_HARVESTER) {
      return fixed(this.Tiberium, Rule.BailCount)
    }
    return 0
  }

  override Offload_Tiberium_Bail(): number {
    if (this.Tiberium !== 0) {
      this.Tiberium--
    }
    return 0
  }

  override Approach_Target(): void {
    /*
    **	Only if there is a legal target should the approach check occur.
    */
    if (!House_Of(this).IsHuman && Target_Legal(this.TarCom) && !Target_Legal(this.NavCom)) {
      /*
      **	Special case:
      **	If this is for a unit that can crush infantry, and the target is
      **	infantry, AND the infantry is pretty darn close, then just try
      **	to drive over the infantry instead of firing on it.
      */
      const target = As_Techno(this.TarCom)
      if (this.Class_Of().IsCrusher && this.Distance_Target(this.TarCom) < Rule.CrushDistance && target !== null && target.Class_Of().IsCrushable) {
        this.Assign_Destination(this.TarCom)
        return
      }
    }

    /*
    **	In the other cases, uses the more complex "get to just within weapon range"
    **	algorithm.
    */
    super.Approach_Target()
  }

  /** Crushes the enemies in a cell that can be crushed. With `threaten` it only frightens the infantry there. */
  override Overrun_Square(cell: number, threaten = true): void {
    const cellptr = Map.Array[cell]!

    if (this.Class_Of().IsCrusher) {
      if (threaten) {
        /*
        **	If the cell contains infantry, then they will panic when a vehicle tries
        **	drive over them. Have the infantry run away instead.
        */
        if ((cellptr.Flag & 0x1F) !== 0) {
          /*
          **	Scattering is controlled by the game difficulty level.
          */
          cellptr.Incoming(0, true)
        }
      } else {
        let object = cellptr.Cell_Occupier()
        let crushed = false
        while (object !== null) {
          if (object.Class_Of().IsCrushable && !House_Of(this).Is_Ally_Object(object) && this.Distance_Coordinate(object.Center_Coord()) < CELL_LEPTON_W / 2) {
            const next: ObjectClass | null = object.Next
            crushed = true

            /*
            ** Record credit for the kill(s)
            */
            Sound_Effect_Coordinate(VOC_SQUISH, this.Coord)
            if (object.Height === 0) {
              AnimClass.New(ANIM_CORPSE1, object.Center_Coord())
            }
            object.Record_The_Kill(this)
            object.Mark(MARK_UP)
            object.Limbo()
            object.Delete()

            object = next
          } else {
            object = object.Next
          }
        }
        if (crushed) this.Do_Uncloak()
      }
    }
  }

  override Assign_Destination(target: number): void {
    /*
    **	Abort early if there is anything wrong with the parameters
    **	or the unit already is assigned the specified destination.
    */
    if (target === this.NavCom) return

    /*
    **	Transport vehicles must tell all passengers that are about to load, that they
    **	cannot proceed. This is accomplished with a radio message to this effect.
    */
    if (this.In_Radio_Contact() && this.Class_Of().Max_Passengers() > 0 && this.Contact_With_Whom()!.Is_Infantry()) {
      this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
    }

    const b = As_Building(target)

    /*
    **	Handle entry logic here.
    */
    if (this.Mission === MISSION_ENTER || this.MissionQueue === MISSION_ENTER) {
      /*
      **	If not already in radio contact (presumed with the transport), then
      **	either try to establish contact if allowed, or just move close and
      **	wait until radio contact can be established.
      */
      if (!this.In_Radio_Contact()) {
        if (b !== null) {
          /*
          **	Determine if the transport is already in radio contact. If so, then just move
          **	toward the transport and try to establish contact at a later time.
          */
          if (b.In_Radio_Contact()) {
            // TCTCTC -- call for an update from the transport to get a good rendezvous position.
            this.ArchiveTarget = target

            /*
            **	HACK ALERT: The repair bay is counting on the assignment of the NavCom by this routine.
            **	The refinery must NOT have the navcom assigned by this routine.
            */
            if (Struct_Of(b) !== STRUCT_REPAIR) {
              target = TARGET_NONE
            }
          } else {
            if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_DOCKING, b) !== RADIO_ROGER) {
              this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
              if (Struct_Of(b) === STRUCT_REPAIR) {
                this.ArchiveTarget = target
              }
            }
            if (Struct_Of(b) !== STRUCT_REPAIR) {
              this.ArchiveTarget = target
            }
          }
        } else {
          const techno = As_Techno(target)
          if (techno !== null) {
            /*
            **	Determine if the transport is already in radio contact. If so, then just move
            **	toward the transport and try to establish contact at a later time.
            */
            if (techno.In_Radio_Contact()) {
              // TCTCTC -- call for an update from the transport to get a good rendezvous position.
              this.ArchiveTarget = target
            } else {
              if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, techno) === RADIO_ROGER) {
                if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_DOCKING) !== RADIO_ROGER) {
                  this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
                } else {
                  //BG: keep retransmitted navcom from radio-move-here.
                  return
                }
              }
            }
          }
        }
      } else {
        this.Path[0] = FACING_NONE
      }
    } else {
      this.Path[0] = FACING_NONE
    }

    // What it asked to let it in told it where to go, and a crate blew it up on the way. The original goes on and crashes, and here the dead would stay on the radio.
    if (!this.IsActive) return

    /*
    **	If the player clicked on a friendly repair facility and the repair
    **	facility is currently not involved with some other unit (radio or unloading).
    */
    if (b !== null && Struct_Of(b) === STRUCT_REPAIR) {
      if (b.In_Radio_Contact() && b.Contact_With_Whom() !== this) {
        this.ArchiveTarget = target
      } else {
        /*
        **	Establish radio contact protocol. If the facility responds correctly,
        **	then remain in radio contact and proceed toward the desired destination.
        */
        if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, b) === RADIO_ROGER) {
          /*
          **	Last check to make sure that the loading square is free from permanent
          **	occupation (such as a building).
          */
          const cell = Coord_Cell(b.Center_Coord()) + (MAP_CELL_W - 1)
          if (Ground[Map.Array[cell]!.Land_Type()]!.Cost[this.Techno_Type_Class()!.Speed]! !== 0) {
            if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_DOCKING) === RADIO_ROGER) {
              FootClass.prototype.Assign_Destination.call(this, target)
              this.Path[0] = FACING_NONE
              return
            }

            /*
            **	Failure to establish a docking relationship with the refinery.
            **	Bail & await further instructions.
            */
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
          }
        }
      }
    }

    super.Assign_Destination(target)
  }

  override Greatest_Threat(threat: number): number {
    const Class = this.Class_Of()
    if (Class.PrimaryWeapon !== null) {
      threat = threat | Class.PrimaryWeapon.Allowed_Threats()
    }
    if (Class.SecondaryWeapon !== null) {
      threat = threat | Class.SecondaryWeapon.Allowed_Threats()
    }

    return super.Greatest_Threat(threat)
  }

  /** Reads and places the units of a mission: house, type, strength in 256ths, cell, direction, mission, trigger. */
  static Read_INI(ini: CCINIClass): void {
    const len = ini.Entry_Count(UnitClass.INI_Name())

    for (let index = 0; index < len; index++) {
      const entry = ini.Get_Entry(UnitClass.INI_Name(), index)

      // As strtok does: an empty field does not count, and the next one takes its place.
      const fields = ini.Get_String(UnitClass.INI_Name(), entry, null, 128).split(',').filter((field) => field !== '')
      const strtok = (): string => fields.shift() ?? ''

      const inhouse = HouseTypeClass.From_Name(strtok())
      if (inhouse !== HOUSE_NONE) {
        const classid = UnitTypeClass.From_Name(strtok())

        if (classid !== UNIT_NONE) {
          const unit = UnitClass.New(classid, inhouse)
          if (unit !== null) {
            /*
            **	Read the raw data.
            */
            const strength = Number.parseInt(strtok(), 10) || 0

            const cell = ((Number.parseInt(strtok(), 10) || 0) << 16) >> 16

            const coord = Cell_Coord(cell)

            const dir = (Number.parseInt(strtok(), 10) || 0) & 0xFF
            const mission = MissionClass.Mission_From_Name(strtok())

            unit.Trigger = -1
            const tp = TriggerTypeClass.From_Name(strtok())
            if (tp !== null) {
              const tt = Find_Or_Make(tp)
              if (tt !== null) {
                tt.AttachCount++
                unit.Trigger = Triggers.ID(tt)
              }
            }

            if (unit.Unlimbo(coord, dir)) {
              const MaxStrength = unit.Class_Of().MaxStrength
              unit.Strength = Int_Times_Fixed(MaxStrength, fixed(strength, 256))
              if (unit.Strength > MaxStrength - 3) unit.Strength = MaxStrength
              if (Session.Type === GAME_NORMAL || House_Of(unit).IsHuman) {
                unit.Assign_Mission(mission)
                unit.Commence()
              } else {
                unit.Enter_Idle_Mode()
              }
            } else {
              /*
              **	If the unit could not be unlimboed, then this is a catastrophic error
              **	condition. Delete the unit.
              */
              unit.Delete()
            }
          }
        }
      }
    }
  }

  static INI_Name(): string {
    return 'UNITS'
  }

  /** What the ore and gems on board are worth. */
  Credit_Load(): number {
    return this.Gold * Rule.GoldValue + this.Gems * Rule.GemValue
  }

  /** Whether the unit should rather drive over an attacker than fire at it. Only the computer's units do so by themselves. */
  Should_Crush_It(it: TechnoClass | null): boolean {
    const Class = this.Class_Of()
    const House = House_Of(this)

    /*
    **	If this unit cannot crush anything or the candidate object cannot be crushed,
    **	then it obviously should not try to crush it -- return negative answer.
    */
    if (!Class.IsCrusher || it === null || !it.Techno_Type_Class()!.IsCrushable) return false

    /*
    **	Objects that are far away should really be fired upon rather than crushed.
    */
    if (this.Distance_Abstract(it) > Rule.CrushDistance) return false

    /*
    **	Human controlled units don't automatically crush. Neither do computer controlled ones
    **	if they are at difficult setting.
    */
    if (House.IsHuman || House.Difficulty === DIFF_HARD) return false

    /*
    **	If the weapon this unit is equipped with is very good against crushable objects then
    **	fire the weapon instead. It is presumed that a wood destroying weapon is good against
    **	most crushable object types (infantry).
    */
    if (Class.PrimaryWeapon !== null && Class.PrimaryWeapon.WarheadPtr!.IsWoodDestroyer) return false

    /*
    **	If the house IQ indicates that crushing should not be allowed, then don't
    **	suggest that crushing be done.
    */
    if (House.IQ < Rule.IQCrush) return false

    /*
    ** Don't allow crushing of spies by computer-controlled vehicles.
    */
    if (it.What_Am_I() === RTTI_INFANTRY && InfantryTypes.Raw_Ptr((it as InfantryClass).Class).Type === INFANTRY_SPY) {
      return false
    }

    return true
  }

  override Scatter(threat: number, forced = false, nokidding = false): void {
    if (this.Mission === MISSION_SLEEP || this.Mission === MISSION_STICKY || this.Mission === MISSION_UNLOAD) return

    /*
    **	Certain missions prevent scattering regardless of whether it would be
    **	a good idea or not. (A new unit has MISSION_NONE. For it the C++ reads the place before the table, which holds zeros.)
    */
    if (!forced && !MissionControl[this.Mission]?.IsScatter) return

    if (this.PrimaryFacing.Is_Rotating()) return

    if (Target_Legal(this.NavCom) && !nokidding) return

    if (threat === 0) {
      this.Assign_Destination(As_Target_Cell(Map.Nearby_Location(Coord_Cell(this.Coord), this.Class_Of().Speed)))
    } else {
      super.Scatter(threat, forced, nokidding)
    }
  }

  /** Takes the unit off the map. A flag that it carried stays where it was. */
  override Limbo(): boolean {
    if (super.Limbo()) {
      if (this.Flagged !== HOUSE_NONE) {
        HouseClass.As_Pointer(this.Flagged)!.Flag_Attach_Cell_Bool(Coord_Cell(this.Coord))
        this.Flagged = HOUSE_NONE
      }
      return true
    }
    return false
  }

  /** A mobile gap generator uncovers the cells that it covered, and covers those around it now. */
  Shroud_Regen(): void {
    if (this.Class_Of().IsGapper) {
      const House = House_Of(this)
      let centerx: number
      let centery: number
      let trycell: number

      // Only restore under the shroud if it's a valid field.
      if (this.ShroudBits !== 0xFFFFFFFF) {
        centerx = Cell_X(this.ShroudCenter)
        centery = Cell_Y(this.ShroudCenter)
        for (let index = 30; index >= 0 && this.ShroudBits !== 0; index--) {
          if ((this.ShroudBits & 1) !== 0) {
            trycell = XY_Cell(centerx + _xtab[index]!, centery + _ytab[index]!)
            Map.UnJam_Cell(trycell, House)
            Map.Map_Cell(trycell, G.PlayerPtr)
          }
          this.ShroudBits >>>= 1
        }
      }

      if (this.IsActive && this.Strength !== 0) {
        // Now shroud around the new center
        this.ShroudBits = 0
        this.ShroudCenter = Coord_Cell(this.Center_Coord())
        centerx = Cell_X(this.ShroudCenter)
        centery = Cell_Y(this.ShroudCenter)
        for (let index = 0; index < 31; index++) {
          this.ShroudBits = (this.ShroudBits << 1) >>> 0
          trycell = XY_Cell(centerx + _xtab[index]!, centery + _ytab[index]!)
          if (Map.Array[trycell]!.IsMapped) {
            Map.Jam_Cell(trycell, House)
            this.ShroudBits |= 1
          }
        }
      }

      if (!House.IsPlayerControl) {
        Map.Constrained_Look(this.Coord, 5 * CELL_LEPTON_W)
      }
    }
  }

  /** The computer's transports call nearby infantry to come on board, but only outside missions. */
  override Mission_Guard_Area(): number {
    const Class = this.Class_Of()
    const House = House_Of(this)

    /*
    **	Check to see if this is an APC that is largely empty and not otherwise doing anything.
    **	Such an APC should load up with infantry.
    */
    if (
      Session.Type !== GAME_NORMAL &&
      (Class.Type === UNIT_APC || Class.Type === UNIT_PHASE) &&
      !Target_Legal(this.TarCom) &&
      !this.In_Radio_Contact() &&
      House.Which_Zone_Object(this) !== ZONE_NONE &&
      !House.IsHuman
    ) {
      let needed = Class.Max_Passengers() - this.Cargo.How_Many()
      for (let index = 0; index < Infantry.Count(); index++) {
        if (needed === 0) break

        const infantry = Infantry.Ptr(index)

        if (
          infantry.IsActive &&
          !infantry.IsInLimbo &&
          infantry.Strength > 0 &&
          infantry.House === this.House &&
          !Target_Legal(infantry.TarCom) &&
          !Target_Legal(infantry.NavCom) &&
          this.Distance_Abstract(infantry) < 7 * CELL_LEPTON_W &&
          (infantry.Mission === MISSION_GUARD || infantry.Mission === MISSION_GUARD_AREA)
        ) {
          infantry.Assign_Mission(MISSION_ENTER)
          infantry.ArchiveTarget = this.As_Target()
          needed--
        }
      }
    }
    return super.Mission_Guard_Area()
  }

  override Turret_Facing(): number {
    if (this.Class_Of().IsTurretEquipped) return this.SecondaryFacing.Current()
    return this.PrimaryFacing.Current()
  }
}
