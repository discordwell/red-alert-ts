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

// Translated to TypeScript and changed: BUILDING.CPP and its header.

import {
  ACTION_ATTACK, ACTION_MOVE, ACTION_NONE, ACTION_SELF, AIRCRAFT_COUNT, AIRCRAFT_FIRST, AIRCRAFT_HIND, AIRCRAFT_LONGBOW, ANIM_FBALL1, ANIM_FIRE_MED,
  ANIM_FIRE_SMALL, ANIM_OILFIELD_BURN, ANIM_ON_FIRE_BIG, ANIM_ON_FIRE_MED, ANIM_ON_FIRE_SMALL, ANIM_SMOKE_M, ANIM_SPUTDOOR, BSTATE_ACTIVE,
  BSTATE_AUX1, BSTATE_AUX2, BSTATE_CONSTRUCTION, BSTATE_FULL, BSTATE_IDLE, BSTATE_NONE, BULLET_GPS_SATELLITE, BULLET_INVISIBLE, BULLET_NUKE_DOWN,
  BULLET_NUKE_UP, CELL_LEPTON_H, CHECK_CROSSWIND, CHECK_DOWNWIND, CHECK_STACK, DIR_E, DIR_MAX, DIR_N, DIR_S, DIR_SE, DIR_SW, DIR_SW_X2, DIR_W,
  FACING_COUNT, FACING_E, FACING_FIRST, FACING_N, FACING_NONE, FACING_S, FACING_SW, FACING_W, FIRE_AMMO, FIRE_BUSY, FIRE_CANT, FIRE_CLOAKED,
  FIRE_FACING, FIRE_ILLEGAL, FIRE_OK, FIRE_RANGE, FIRE_REARM, G, GAME_NORMAL, HOUSEF_BAD, HOUSEF_GOOD, HOUSE_BAD, HOUSE_GREECE, HOUSE_NONE,
  HOUSE_UKRAINE, HOUSE_USSR, ICON_PIXEL_W, INFANTRY_C1, INFANTRY_C7, INFANTRY_COUNT, INFANTRY_DOG, INFANTRY_E1, INFANTRY_FIRST, INFANTRY_NONE,
  INFANTRY_RENOVATOR, LAYER_GROUND, MAP_CELL_W, MARK_CHANGE, MARK_CHANGE_REDRAW, MARK_DOWN, MARK_UP, MISSION_ATTACK, MISSION_CONSTRUCTION,
  MISSION_DECONSTRUCTION, MISSION_ENTER, MISSION_GUARD, MISSION_GUARD_AREA, MISSION_HARVEST, MISSION_HUNT, MISSION_MOVE, MISSION_REPAIR,
  MISSION_SLEEP, MISSION_UNLOAD, MOVE_NO, MOVE_OK, MPH_MEDIUM_FAST, MPH_ROCKET, MPH_VERY_FAST, OVERLAY_BARBWIRE_WALL, OVERLAY_BRICK_WALL,
  OVERLAY_CYCLONE_WALL, OVERLAY_FENCE, OVERLAY_NONE, OVERLAY_SANDBAG_WALL, OVERLAY_WOOD_WALL, RADIO_ALL_DONE, RADIO_ARE_REFINERY, RADIO_BACKUP_NOW,
  RADIO_BUILDING, RADIO_CANT, RADIO_CAN_LOAD, RADIO_COMPLETE, RADIO_DOCKING, RADIO_HELLO, RADIO_IM_IN, RADIO_MOVE_HERE, RADIO_NEED_REPAIR,
  RADIO_NEED_TO_MOVE, RADIO_NEGATIVE, RADIO_ON_DEPOT, RADIO_OVER_OUT, RADIO_PREPARED, RADIO_RELOAD, RADIO_REPAIR, RADIO_ROGER, RADIO_RUN_AWAY,
  RADIO_STATIC, RADIO_TETHER, RADIO_UNLOAD, RADIO_UNLOADED, RADIO_YEA_NOW_WHAT, REFRESH_EOL, RESULT_DESTROYED, RESULT_HALF, RESULT_LIGHT,
  RESULT_MAJOR, RESULT_NONE, RTTI_AIRCRAFT, RTTI_AIRCRAFTTYPE, RTTI_BUILDING, RTTI_BUILDINGTYPE, RTTI_INFANTRY, RTTI_INFANTRYTYPE, RTTI_NONE,
  RTTI_UNIT, RTTI_UNITTYPE, RTTI_VESSEL, RTTI_VESSELTYPE, SMUDGE_CRATER1, SMUDGE_CRATER6, SMUDGE_NONE, SMUDGE_SCORCH1, SMUDGE_SCORCH6, SPEED_TRACK,
  STRUCT_AAGUN, STRUCT_ADVANCED_TECH, STRUCT_AIRSTRIP, STRUCT_APMINE, STRUCT_AVMINE, STRUCT_BARBWIRE_WALL, STRUCT_BARRACKS, STRUCT_BARREL,
  STRUCT_BARREL3, STRUCT_BRICK_WALL, STRUCT_CAMOPILLBOX, STRUCT_CONST, STRUCT_COUNT, STRUCT_CYCLONE_WALL, STRUCT_FAKECONST, STRUCT_FAKEWEAP,
  STRUCT_FAKE_PEN, STRUCT_FAKE_RADAR, STRUCT_FAKE_YARD, STRUCT_FENCE, STRUCT_FIRST, STRUCT_GAP, STRUCT_HELIPAD, STRUCT_KENNEL, STRUCT_MSLO,
  STRUCT_NONE, STRUCT_PUMP, STRUCT_RADAR, STRUCT_REFINERY, STRUCT_REPAIR, STRUCT_SAM, STRUCT_SANDBAG_WALL, STRUCT_SHIP_YARD, STRUCT_STORAGE,
  STRUCT_SUB_PEN, STRUCT_TENT, STRUCT_TESLA, STRUCT_WEAP, STRUCT_WOOD_WALL, TARGET_NONE, THREAT_BUILDINGS, THREAT_NORMAL, THREAT_RANGE,
  TICKS_PER_MINUTE, TICKS_PER_SECOND, UNIT_COUNT, UNIT_FIRST, UNIT_HARVESTER, UNIT_MCV, UNIT_MINELAYER, VESSEL_COUNT, VESSEL_FIRST, VOC_CASHTURN,
  VOC_CLICK, VOC_CONSTRUCTION, VOC_CRUMBLE, VOC_KABOOM1, VOC_KABOOM22, VOC_NONE, VOC_SCOLD, VOC_TESLA_POWER_UP, VOX_ABOMB_LAUNCH, VOX_NO_CASH,
  VOX_PRIMARY_SELECTED, VOX_REPAIRING, VOX_STRUCTURE_DESTROYED, VOX_STRUCTURE_SOLD, VOX_UNIT_REPAIRED, VOX_UNIT_SOLD, WARHEAD_AP, WARHEAD_FIRE,
  WARHEAD_HE, WARHEAD_NUKE, _1_2, Adjacent_Cell, Adjacent_Coord, AircraftClass, AircraftTypeClass, AircraftTypes, AnimClass, Anims, As_Aircraft,
  As_Animation, As_Coord, As_Object, As_Target_Cell, As_Techno, Base, BaseNodeClass, BuildingTypeClass, BuildingTypes, Buildings, BulletClass,
  CDTimerClass, Cell_Coord, Cell_X, Cell_Y, Coord_Add, Coord_Cell, Coord_Move, Coord_Scatter, Coord_Snap, Dir_Facing, Dir_To_32, Direction, Distance,
  EventClass_ARCHIVE, EventClass_PRIMARY, EventClass_SELL, EventClass_Target, EventClass_Target_Target, Factories, FactoryClass, Find_Or_Make,
  Fixed_Times, FootClass, Frame, HouseTypeClass, HouseTypes, Houses, InfantryClass, InfantryTypeClass, InfantryTypes, Int_Times_Fixed, Inverse,
  Is_Target_Aircraft, Map, MissionControl, Options, OutList, OverlayClass, OverlayTypeClass, Percent_Chance, Random_Pick, Rule, Saturate, Session,
  Shake_The_Screen, SmudgeClass, Smudges, Sound_Effect_Voctype_Coordinate_Int_Housestype, Sound_Effect_Voctype_Fixed_Int_Short_Housestype, Speak,
  TargetClass_Cell, Target_Legal, TechnoClass, TriggerTypeClass, Triggers, UnitClass, UnitTypeClass, UnitTypes, Units, Untranslated, VesselClass,
  VesselTypeClass, VesselTypes, Vessels, XYP_Coord, XY_Cell, XY_Coord, fixed,
  type AnimControlType, type CCINIClass, type CCPtr, type HouseClass, type ObjectClass, type ObjectTypeClass, type RadioClass, type Ref,
} from './all.ts'

/** Launcher can be facing any direction tracking targets. */
const SAM_READY = 0
/** Stationary while missile is being fired. */
const SAM_FIRING = 1

/** By BSizeType: from the upper left corner to the center of the building. */
const CenterOffset: readonly number[] = [
  0x00800080,
  0x008000FF,
  0x00FF0080,
  0x00FF00FF,
  0x018000FF,
  0x00FF0180,
  0x01800180,

  0x00FF0200,

  0x02800280,
]

/** DriveClass::OUT_OF_WEAPON_FACTORY: the track to leave a weapons factory. */
const OUT_OF_WEAPON_FACTORY = 66

/** C++ `atoi`. A missing token counts as 0. */
const atoi = (text: string | undefined): number => Number.parseInt(text ?? '', 10) | 0

/** The overlap of a barracks that is spied on, where the picture of what it produces covers more. */
const _list: readonly number[] = [-1, 2, (MAP_CELL_W * 1) - 1, (MAP_CELL_W * 1) + 2, REFRESH_EOL]

export class BuildingClass extends TechnoClass {
  /** The control data that gives this building its characteristics. */
  Class: CCPtr = -1

  /** The factory manager, if this building is in the process of producing something. */
  Factory: CCPtr = -1

  /**
   * The house that originally owned this factory. Objects buildable by this house type will be produced from this factory
   * regardless of who the current owner is.
   */
  ActLike: number = 0

  /** This building should be rebuilt if it is destroyed. This is in spite of the condition of the prebuilt base list. */
  IsToRebuild: boolean = false

  /** Is the building allowed to repair itself? */
  IsToRepair: boolean = false

  /** If the computer owns this building, then it is allowed to sell it if the situation warrants it. */
  IsAllowedToSell: boolean = false

  /** The building is at a good point to change orders. */
  IsReadyToCommence: boolean = false

  /** This building is currently spending money to repair itself. */
  IsRepairing: boolean = false

  /** A wrench is shown over the building, as feedback for the repair process. */
  IsWrenchVisible: boolean = false

  /** A commando has planted plastic explosives. When CountDown expires, the building takes massive damage. */
  IsGoingToBlow: boolean = false

  /** This building was destroyed by some method that would prevent survivors. */
  IsSurvivorless: boolean = false

  /** The charging animation of the tesla coil. */
  IsCharging: boolean = false
  IsCharged: boolean = false

  /** A building that has been captured will not contain the full compliment of crew, even if it gets captured back. */
  IsCaptured: boolean = false

  /** Used by the gap generator to decide if it should jam or unjam. */
  IsJamming: boolean = false

  /** Used by radar facilities to know if they're being jammed by a mobile radar jammer. */
  IsJammed: boolean = false

  /** Used only by advanced tech center: whether the GPS satellite has been fired or not. */
  HasFired: boolean = false

  /** Grand_Opening was already called for this building. */
  HasOpened: boolean = false

  /** If the building is destroyed, it won't actually be removed from the map until this reaches zero, for cosmetic reasons. */
  CountDown: CDTimerClass = new CDTimerClass()

  /** The current animation state, and the one that it is to take on next. */
  BState: number = 0
  QueueBState: number = 0

  /** The last house to damage this building, so that proper credit can be given when it burns to death. */
  WhoLastHurtMe: number = 0

  /** The saboteur responsible for this building's destruction. */
  WhomToRepay: number = 0

  /** Every so often this is compared to the current strength. If there is a discrepancy, then the owner's power is adjusted. */
  LastStrength: number = 0

  /** An animation that this building keeps track of, such as the sputdoor of the advanced tech center. */
  AnimToTrack: number = 0

  /** Regulates placement retry logic for factory type buildings. */
  PlacementDelay: CDTimerClass = new CDTimerClass()

  Fetch_Anim_Control(): AnimControlType {
    return BuildingTypes.Raw_Ptr(this.Class).Anims[this.BState]!
  }

  override Class_Of(): ObjectTypeClass {
    return BuildingTypes.Raw_Ptr(this.Class)
  }

  static INI_Name(): string {
    return 'STRUCTURES'
  }

  /** Handles an incoming message to the building. Messages regulate the cooperative ventures between buildings and units. */
  override Receive_Message(from: RadioClass, message: number, param: Ref<number>): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    switch (message) {
      /*
      **	This message is received as a request to attach/load/dock with this building.
      **	Verify that this is allowed and return the appropriate response.
      */
      case RADIO_CAN_LOAD:
        super.Receive_Message(from, message, param)
        if (!House.Is_Ally_Object(from)) return RADIO_STATIC
        if (this.Mission === MISSION_CONSTRUCTION || this.Mission === MISSION_DECONSTRUCTION || this.BState === BSTATE_CONSTRUCTION ||
          (!G.ScenarioInit && this.In_Radio_Contact() && this.Contact_With_Whom() !== from)) return RADIO_NEGATIVE
        switch (Class.Type) {
          case STRUCT_AIRSTRIP:
            if (from.What_Am_I() === RTTI_AIRCRAFT && AircraftTypes.Raw_Ptr((from as AircraftClass).Class).IsFixedWing) {
              return RADIO_ROGER
            }
            break

          case STRUCT_HELIPAD:
            if (from.What_Am_I() === RTTI_AIRCRAFT && !AircraftTypes.Raw_Ptr((from as AircraftClass).Class).IsFixedWing) {
              return RADIO_ROGER
            }
            break

          case STRUCT_REPAIR:
            if (from.What_Am_I() === RTTI_UNIT || from.What_Am_I() === RTTI_AIRCRAFT) {
              if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_ON_DEPOT, from) !== RADIO_ROGER) {
                return RADIO_ROGER
              }
            }
            return RADIO_NEGATIVE

          case STRUCT_REFINERY:
            if (from.What_Am_I() === RTTI_UNIT &&
              UnitTypes.Raw_Ptr((from as UnitClass).Class).Type === UNIT_HARVESTER &&
              (G.ScenarioInit || !this.Cargo.Is_Something_Attached())) {

              return RADIO_ROGER
            }
            break

          default:
            break
        }
        return RADIO_STATIC

      /*
      **	This message is received when the object has attached itself to this
      **	building.
      */
      case RADIO_IM_IN:
        if (this.Mission === MISSION_DECONSTRUCTION) {
          return RADIO_NEGATIVE
        }
        switch (Class.Type) {
          case STRUCT_REPAIR:
            this.IsReadyToCommence = true
            this.Assign_Mission(MISSION_REPAIR)
            from.Assign_Mission(MISSION_SLEEP)
            return RADIO_ROGER

          case STRUCT_AIRSTRIP:
          case STRUCT_HELIPAD:
            this.Assign_Mission(MISSION_REPAIR)
            from.Assign_Mission(MISSION_SLEEP)
            return RADIO_ROGER

          case STRUCT_REFINERY:
            this.Mark(MARK_CHANGE)
            from.Assign_Mission(MISSION_UNLOAD)
            return RADIO_ROGER

          default:
            break
        }
        break

      /*
      **	Docking maneuver maintenance message. See if new order should be given to the
      **	unit trying to dock.
      */
      case RADIO_DOCKING:
        super.Receive_Message(from, message, param)

        /*
        **	When in radio contact for loading, the refinery starts
        **	flashing the lights.
        */
        if (Class.Type === STRUCT_REFINERY && this.BState !== BSTATE_FULL) {
          this.Begin_Mode(BSTATE_FULL)
        }

        /*
        **	If this building is already in radio contact, then it might
        **	be able to satisfy the request to load by bumping off any
        **	preoccupying task.
        */
        if (Class.Type === STRUCT_REPAIR) {
          if (this.Contact_With_Whom() !== from) {
            if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_ON_DEPOT) === RADIO_ROGER) {
              if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_REPAIR) === RADIO_NEGATIVE) {
                this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_RUN_AWAY)
                return RADIO_ROGER
              }
            }
          } else {
            if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_REPAIR) === RADIO_NEGATIVE) {
              return RADIO_NEGATIVE
            }
          }
        }

        /*
        **	Establish contact with the object if this building isn't already in contact
        **	with another.
        */
        if (!this.In_Radio_Contact()) {
          this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, from)
        }

        if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_TO_MOVE) === RADIO_ROGER) {
          switch (Class.Type) {
            case STRUCT_AIRSTRIP:
              param.Value = this.As_Target()
              break

            case STRUCT_HELIPAD:
              param.Value = this.As_Target()
              break

            case STRUCT_REPAIR:
              this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_TETHER)
              param.Value = As_Target_Cell(Coord_Cell(this.Center_Coord()))
              break

            case STRUCT_REFINERY:
              param.Value = As_Target_Cell(Coord_Cell(Adjacent_Coord(this.Center_Coord(), Dir_Facing(DIR_S))))
              break
          }

          /*
          **	Tell the harvester to move to the docking pad of the building.
          */
          if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_MOVE_HERE, param) === RADIO_YEA_NOW_WHAT) {
            /*
            **	Since the harvester is already there, tell it to begin the backup
            **	procedure now. If it can't, then tell it to get outta here.
            */
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_TETHER)
            if (Class.Type === STRUCT_REFINERY && this.Transmit_Message_Radiomessagetype_Radio(RADIO_BACKUP_NOW, from) !== RADIO_ROGER) {
              from.Scatter(0, true, true)
            }
          }
        }
        return RADIO_ROGER

      /*
      **	If a transport or harvester is requesting permission to head toward, dock
      **	and load/unload, check to make sure that this is allowed given the current
      **	state of the building.
      */
      case RADIO_ARE_REFINERY:
        if (this.Cargo.Is_Something_Attached() || this.In_Radio_Contact() || this.IsInLimbo ||
          HouseTypes.Raw_Ptr(House.Class).House !== from.Owner() || Class.Type !== STRUCT_REFINERY) {
          return RADIO_NEGATIVE
        }
        return RADIO_ROGER

      /*
      **	Someone is telling us that it is starting construction. This should only
      **	occur if this is a construction yard and a building was just placed on
      **	the map.
      */
      case RADIO_BUILDING:
        this.Assign_Mission(MISSION_REPAIR)
        super.Receive_Message(from, message, param)
        return RADIO_ROGER

      /*
      **	Someone is telling us that they have finished construction. This should
      **	only occur if this is a construction yard and the building that was being
      **	constructed has finished. In this case, stop the construction yard
      **	animation.
      */
      case RADIO_COMPLETE:
        if (this.Mission !== MISSION_DECONSTRUCTION) {
          this.Assign_Mission(MISSION_GUARD)
        }
        super.Receive_Message(from, message, param)
        return RADIO_ROGER

      /*
      **	This message may occur unexpectedly if the unit in contact with this
      **	building is suddenly destroyed. Handle any cleanup necessary. For example,
      **	a construction yard should stop its construction animation in this case.
      */
      case RADIO_OVER_OUT:
        this.Begin_Mode(BSTATE_IDLE)
        super.Receive_Message(from, message, param)
        return RADIO_ROGER

      /*
      **	This message is received when an object has completely left
      ** building. Sometimes special cleanup action is required when
      **	this event occurs.
      */
      case RADIO_UNLOADED:
        if (Class.Type === STRUCT_REPAIR) {
          if (this.Distance_Abstract(from) < 0x0180) {
            return RADIO_ROGER
          }
        }
        super.Receive_Message(from, message, param)
        if (Class.Type === STRUCT_WEAP || Class.Type === STRUCT_AIRSTRIP || Class.Type === STRUCT_REPAIR) return RADIO_RUN_AWAY
        return RADIO_ROGER

      default:
        break
    }

    /*
    **	Pass along the message to the default message handler in the radio itself.
    */
    return super.Receive_Message(from, message, param)
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('BuildingClass::Draw_It')
  }

  /** The frame of the building's picture to show in its current state. */
  Shape_Number(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    let shapenum = this.Stage.Fetch_Stage()

    /*
    **	The shape file to use for rendering depends on whether the building
    **	is undergoing construction or not.
    */
    if (this.BState === BSTATE_CONSTRUCTION) {
      /*
      **	If the building is deconstructing, then the display frame progresses
      **	from the end to the beginning. Reverse the shape number accordingly.
      */
      if (this.Mission === MISSION_DECONSTRUCTION) {
        shapenum = (Class.Anims[this.BState]!.Start + Class.Anims[this.BState]!.Count - 1) - shapenum
      }
    } else {
      /*
      **	If this is a camouflaged pill box and it is not owned by the player, then
      **	it is displayed with the MEGA-camouflaged imagery.
      */
      if (!this.IsOwnedByPlayer && Class.Type === STRUCT_CAMOPILLBOX) {
        shapenum += 1
      }

      /*
      **	The Tesla Coil has a stage value that can be overridden by
      **	its current state.
      */
      if (Class.Type === STRUCT_TESLA) {
        if (this.IsCharged) {
          shapenum = 3
        } else {
          if (this.IsCharging) {
            shapenum = this.Stage.Fetch_Stage()
          } else {
            shapenum = 0
          }
        }
      }

      /*
      **	Buildings that contain a turret handle their shape determination
      **	differently than normal buildings. They need to take into consideration
      **	the direction the turret is facing.
      */
      if (Class.IsTurretEquipped) {
        shapenum = UnitClass.BodyShape[Dir_To_32(this.PrimaryFacing.Current())]!

        if (Class.Type === STRUCT_SAM) {
          if (this.Health_Ratio() <= Rule.ConditionYellow) {
            shapenum += 35
          }
        } else {
          if (this.IsInRecoilState) {
            shapenum += 32
          }
          if (this.Health_Ratio() <= Rule.ConditionYellow) {
            shapenum += 64
          }
        }
      } else {
        /*
        **	If it is a significantly damaged weapons factory, it is shown in
        **	the worst state possible.
        */
        if (Class.Type === STRUCT_WEAP || Class.Type === STRUCT_FAKEWEAP) {
          shapenum = 0
          if (this.Health_Ratio() <= Rule.ConditionYellow) {
            shapenum = 1
          }
        } else {
          /*
          **	Special render stage for silos. The stage is dependent on the current
          **	Tiberium collected as it relates to Tiberium capacity.
          */
          if (Class.Type === STRUCT_STORAGE) {
            const House = Houses.Raw_Ptr(this.House)
            let level = 0
            if (House.Capacity) {
              level = (Math.imul(House.Tiberium, 5) / House.Capacity) | 0
            }

            shapenum += Math.min(Math.max(level, 0), 4)
            if (this.Health_Ratio() <= Rule.ConditionYellow) {
              shapenum += 5
            }
          } else {
            /*
            **	If below half strenth, then show the damage frames of the
            **	building.
            */
            if (this.Health_Ratio() <= Rule.ConditionYellow) {
              const last1 = Class.Anims[BSTATE_IDLE]!.Start + Class.Anims[BSTATE_IDLE]!.Count
              let last2 = Class.Anims[BSTATE_ACTIVE]!.Start + Class.Anims[BSTATE_ACTIVE]!.Count
              let largest = Math.max(last1, last2)
              last2 = Class.Anims[BSTATE_AUX1]!.Start + Class.Anims[BSTATE_AUX1]!.Count
              largest = Math.max(largest, last2)
              last2 = Class.Anims[BSTATE_AUX2]!.Start + Class.Anims[BSTATE_AUX2]!.Count
              largest = Math.max(largest, last2)
              shapenum += largest
            }
          }
        }
      }
    }
    return shapenum
  }

  /** Marks the cells of the building when it is put down or removed, and when its picture changes. Returns whether it did. */
  override Mark(mark: number = MARK_CHANGE): boolean {
    if (super.Mark(mark)) {
      const Class = BuildingTypes.Raw_Ptr(this.Class)
      const House = Houses.Raw_Ptr(this.House)
      const occupy = this.Occupy_List()
      const cell: Ref<number> = { Value: Coord_Cell(this.Coord) }
      const bib: Ref<number> = { Value: SMUDGE_NONE }

      switch (mark) {
        case MARK_UP:
          Map.Pick_Up(cell.Value, this)
          if (Class.Bib_And_Offset(bib, cell)) {
            const smudge = SmudgeClass.New(bib.Value)
            if (smudge !== null) {
              smudge.Disown(cell.Value)
              smudge.Delete()
            }
          }
          break

        case MARK_DOWN:
          /*
          **	Special wall logic is handled here. A building that is really a wall
          **	gets converted into an overlay wall type when it is placed down. The
          **	actual building object itself is destroyed.
          */
          if (Class.IsWall) {
            const owner = HouseTypes.Raw_Ptr(House.Class).House
            switch (Class.Type) {
              case STRUCT_BRICK_WALL:
                OverlayClass.New(OVERLAY_BRICK_WALL, cell.Value, owner)
                break

              case STRUCT_BARBWIRE_WALL:
                OverlayClass.New(OVERLAY_BARBWIRE_WALL, cell.Value, owner)
                break

              case STRUCT_SANDBAG_WALL:
                OverlayClass.New(OVERLAY_SANDBAG_WALL, cell.Value, owner)
                break

              case STRUCT_WOOD_WALL:
                OverlayClass.New(OVERLAY_WOOD_WALL, cell.Value, owner)
                break

              case STRUCT_CYCLONE_WALL:
                OverlayClass.New(OVERLAY_CYCLONE_WALL, cell.Value, owner)
                break

              case STRUCT_FENCE:
                OverlayClass.New(OVERLAY_FENCE, cell.Value, owner)
                break

              default:
                break
            }
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
            this.Delete()
          } else {
            if (this.Can_Enter_Cell(cell.Value) === MOVE_OK) {
              /*
              **	Determine if a bib is required for this building. If one is, then
              **	create and place it.
              */
              const newcell: Ref<number> = { Value: cell.Value }
              if (Class.Bib_And_Offset(bib, newcell)) {
                SmudgeClass.New(bib.Value, Cell_Coord(newcell.Value), Class.IsBase ? HouseTypes.Raw_Ptr(House.Class).House : HOUSE_NONE)
              }

              Map.Place_Down(cell.Value, this)
            } else {
              return false
            }
          }
          break

        case MARK_CHANGE_REDRAW:
          Map.Refresh_Cells(cell.Value, this.Overlap_List_Bool(true))
          break

        default:
          Map.Refresh_Cells(cell.Value, this.Overlap_List_Bool(false))
          Map.Refresh_Cells(cell.Value, occupy)
          break
      }
      return true
    }
    return false
  }

  /** The logic of the building for one tick. */
  override AI(): void {
    /*
    **	Process building animation state changes. Transition to a following state
    **	if there is one specified and the current animation sequence has expired.
    **	This process must occur before mission AI since the mission AI relies on
    **	the bstate change to occur immediately before the MissionClass::AI.
    */
    this.Animation_AI()

    /*
    **	If now is a good time to act on a new mission, then do so. This process occurs
    **	here because some outside event may have requested a mission change for the building.
    **	Such outside requests (player input) must be initiated BEFORE the normal AI process.
    */
    if (this.IsReadyToCommence && this.BState !== BSTATE_CONSTRUCTION) {
      /*
      **	Clear the commencement flag ONLY if something actually occurred. By acting
      **	this way, a building can set the IsReadyToCommence flag before it goes
      **	to "sleep" knowing that it will wake up as soon as a new mission comes
      **	along.
      */
      if (this.Commence()) {
        this.IsReadyToCommence = false
      }
    }

    /*
    **	Proceed with normal logic processing. This is where the mission processing
    **	occurs. This call must be located after the animation sequence makes the
    **	transition to the next frame (see above) in order for the mission logic to
    **	act at the exact moment of graphic transition BEFORE it has a chance to
    **	be displayed.
    */
    super.AI()

    /*
    **	Bail if the object died in the AI routine.
    */
    if (!this.IsActive) {
      return
    }

    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    /*
    **	Building ammo is instantly reloaded.
    */
    if (!this.Ammo) {
      this.Ammo = Class.MaxAmmo
    }

    /*
    **	If now is a good time to act on a new mission, then do so. This occurs here because
    **	some AI event may have requested a mission change (usually from another mission
    **	state machine). This must occur here before it has a chance to render.
    */
    if (this.IsReadyToCommence) {
      if (this.Commence()) {
        this.IsReadyToCommence = false
      }
    }

    /*
    **	If a change of animation was requested, then make the change
    **	now. The building animation system acts independently but subordinate
    **	to the mission state machine system. By performing the animation change-up
    **	here, the mission AI system is ensured of immediate visual affect when it
    **	decides to change the animation state of the building.
    */
    if (this.QueueBState !== BSTATE_NONE) {
      if (this.BState !== this.QueueBState) {
        this.BState = this.QueueBState
        const ctrl = this.Fetch_Anim_Control()
        if (this.BState === BSTATE_CONSTRUCTION || this.BState === BSTATE_IDLE) {
          this.Stage.Set_Rate(Options.Normalize_Delay(ctrl.Rate))
        } else {
          this.Stage.Set_Rate(ctrl.Rate)
        }
        this.Stage.Set_Stage(ctrl.Start)
      }
      this.QueueBState = BSTATE_NONE
    }

    /*
    **	If the building's strength has changed, then update the power
    **	accordingly.
    */
    if (this.Strength !== this.LastStrength) {
      const oldpower = this.Power_Output()
      this.LastStrength = this.Strength
      const newpower = this.Power_Output()
      House.Adjust_Power(newpower - oldpower)
    }

    /*
    **	Check to see if the destruction countdown timer is active. If so, then decrement it.
    **	When this timer reaches zero, the building is removed from the map. All the explosions
    **	are presumed to be in progress at this time.
    */
    if (this.Strength === 0) {
      if (this.CountDown.Value() === 0) {
        this.Limbo()
        this.Drop_Debris(this.WhomToRepay)
        this.Delete()
      }
      return
    }

    /*
    **	Charging logic.
    */
    this.Charging_AI()

    /*
    **	Handle any repair process that may be going on.
    */
    this.Repair_AI()

    /*
    **	For computer controlled buildings, determine what should be produced and start
    **	production accordingly.
    */
    this.Factory_AI()

    /*
    **	Check for demolition timeout. When timeout has expired, the building explodes.
    */
    if (this.IsGoingToBlow && this.CountDown.Value() === 0) {
      const damage: Ref<number> = { Value: this.Strength }
      this.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_FIRE, As_Techno(this.WhomToRepay), true)
      if (!this.IsActive) {
        return
      }
      this.Mark(MARK_CHANGE)
    }

    /*
    **	Turret equiped buildings must handle turret rotation logic here. This entails
    **	rotating the turret to the desired facing as well as figuring out what that
    **	desired facing should be.
    */
    this.Rotation_AI()

    /*
    ** Gap Generators need to scan if they've just become activated, or if
    ** the power has just come on enough so they can scan.  Also, they need
    ** to un-jam if the power has just dropped off.
    */
    if (Class.Type === STRUCT_GAP) {
      if (this.Arm.Value() === 0) {
        this.IsJamming = false
        this.Arm.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.GapRegenInterval) + Random_Pick(1, TICKS_PER_SECOND))
      }

      if (!this.IsJamming) {
        if (House.Power_Fraction() >= fixed(1)) {
          Map.Jam_From(Coord_Cell(this.Center_Coord()), Rule.GapShroudRadius, House)
          this.IsJamming = true
        }
      } else {
        if (House.Power_Fraction() < fixed(1)) {
          this.IsJamming = false
          Map.UnJam_From(Coord_Cell(this.Center_Coord()), Rule.GapShroudRadius, House)
        }
      }
    }

    /*
    ** Radar facilities and SAMs need to check for the proximity of a mobile
    ** radar jammer.
    */
    if ((Class.Type === STRUCT_RADAR || Class.Type === STRUCT_SAM) && (Frame % TICKS_PER_SECOND) === 0) {
      this.IsJammed = false
      for (let index = 0; index < Units.Count(); index++) {
        const obj = Units.Ptr(index)
        if (!obj.IsInLimbo &&
          !Houses.Raw_Ptr(obj.House).Is_Ally_House(House) &&
          UnitTypes.Raw_Ptr(obj.Class).IsJammer &&
          this.Distance_Abstract(obj) <= Rule.RadarJamRadius) {

          this.IsJammed = true
          break
        }
      }
    }
  }

  /** Puts the building on the map. Returns whether it could be placed there. */
  override Unlimbo(coord: number, dir: number = DIR_N): boolean {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    /*
    **	If this is a wall type building, then it never gets unlimboed. Instead, it gets
    **	converted to an overlay type.
    */
    if (Class.IsWall) {
      if (this.Can_Enter_Cell(Coord_Cell(coord), FACING_NONE) === MOVE_OK) {
        let otype = OVERLAY_NONE
        switch (Class.Type) {
          case STRUCT_SANDBAG_WALL:
            otype = OVERLAY_SANDBAG_WALL
            break

          case STRUCT_CYCLONE_WALL:
            otype = OVERLAY_CYCLONE_WALL
            break

          case STRUCT_BRICK_WALL:
            otype = OVERLAY_BRICK_WALL
            break

          case STRUCT_BARBWIRE_WALL:
            otype = OVERLAY_BARBWIRE_WALL
            break

          case STRUCT_WOOD_WALL:
            otype = OVERLAY_WOOD_WALL
            break

          case STRUCT_FENCE:
            otype = OVERLAY_FENCE
            break

          default:
            otype = OVERLAY_NONE
            break
        }
        if (otype !== OVERLAY_NONE) {
          const o = OverlayTypeClass.As_Reference(otype).Create_One_Of(House)
          if (o !== null && o.Unlimbo(coord)) {
            Map.Array[Coord_Cell(coord)]!.Owner = HouseTypes.Raw_Ptr(House.Class).House
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
            Map.Sight_From(Coord_Cell(coord), Class.SightRange, House)
            this.Delete()
            return true
          }
        }
      }
      return false
    }

    /*
    **	Normal building unlimbo process.
    */
    if (super.Unlimbo(coord, dir)) {
      /*
      **	Ensure that the owning house knows about the
      **	new object.
      */
      House.BScan |= 1 << Class.Type
      House.ActiveBScan |= 1 << Class.Type

      /*
      **	Recalculate the center point of the house's base.
      */
      House.Recalc_Center()

      /*
      **	Update the total factory type, assuming this building has a factory.
      */
      House.Active_Add(this)

      /*
      **	Possibly the sidebar will be affected by this addition.
      */
      House.IsRecalcNeeded = true
      this.LastStrength = 0

      if ((!this.IsDiscoveredByPlayer && Map.Array[Coord_Cell(coord)]!.IsVisible) || Session.Type !== GAME_NORMAL) {
        this.Revealed(G.PlayerPtr)
      }
      if (!House.IsHuman) {
        this.Revealed(House)
      }

      if (this.IsOwnedByPlayer) {
        Map.IsToRedraw_Power = true
        Map.Flag_To_Redraw(false)
      }

      if ((Class.Ownable & (HOUSEF_GOOD | HOUSEF_BAD)) !== (HOUSEF_GOOD | HOUSEF_BAD)) {
        if (Class.Ownable & HOUSEF_GOOD) {
          this.ActLike = HOUSE_GREECE
        } else {
          this.ActLike = HOUSE_USSR
        }
      }

      return true
    }
    return false
  }

  /** Inflicts damage points upon the building, with the fires, craters and bullets that follow. */
  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage: Ref<number>, distance: number, warhead: number, source: TechnoClass | null = null, forced: boolean = false): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    let res = RESULT_NONE

    if (this !== source) {
      if (source !== null) {
        House.LATime = Frame
        House.LAType = source.What_Am_I()
        House.LAZone = House.Which_Zone_Object(this)
        House.LAEnemy = source.Owner()

        if (!House.Is_Ally_Object(source)) {
          House.Enemy = source.Owner()
        }

        this.Base_Is_Attacked(source)
      }

      const offset = this.Occupy_List()

      /*
      ** Memorize who they used to be in radio contact with.
      */
      const tech = this.Contact_With_Whom()

      /*
      **	Perform the low level damage assessment.
      */
      res = super.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, distance, warhead, source, forced)
      switch (res) {
        case RESULT_DESTROYED: {
          /*
          **	Add the building to the base prebuild list if allowed. This will force
          **	the computer to rebuild this structure if it can.
          */
          if (this.IsToRebuild && Class.Level !== -1 && Base.House === HouseTypes.Raw_Ptr(House.Class).House && Base.Get_Node_Building(this) === null) {
            Base.Nodes.push(new BaseNodeClass(Class.Type, Coord_Cell(this.Coord)))
          }

          /*
          **	Destroy all attached objects.
          */
          while (this.Cargo.Attached_Object() !== null) {
            const obj = this.Cargo.Detach_Object()

            this.Detach_All(true)
            obj?.Delete()
          }

          /*
          ** If we were in contact with a landed plane, blow the plane up too.
          */
          if (tech !== null && tech.IsActive && tech.What_Am_I() === RTTI_AIRCRAFT && AircraftTypes.Raw_Ptr((tech as AircraftClass).Class).IsFixedWing && tech.In_Which_Layer() === LAYER_GROUND) {
            tech.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: 500 }, 0, WARHEAD_AP, source, forced)
          }

          Sound_Effect_Voctype_Coordinate_Int_Housestype(VOC_KABOOM22, this.Coord)
          for (let index = 0; offset[index] !== REFRESH_EOL; index++) {
            const cell = Coord_Cell(this.Coord) + offset[index]!

            /*
            **	If the building is destroyed, then lots of
            **	explosions occur.
            */
            if (Smudges.Avail() > 0) {
              SmudgeClass.New(Random_Pick(SMUDGE_CRATER1, SMUDGE_CRATER6), Cell_Coord(cell))
            }
            if (Percent_Chance(50)) {
              if (Anims.Avail() > 0) {
                const loop = Random_Pick(1, 3)
                const timedelay = Random_Pick(0, 7)
                AnimClass.New(ANIM_FIRE_SMALL, Coord_Scatter(Cell_Coord(cell), 0x0080), timedelay, loop)
              }
              if (Percent_Chance(50)) {
                if (Anims.Avail() > 0) {
                  const loop = Random_Pick(1, 3)
                  const timedelay = Random_Pick(0, 7)
                  AnimClass.New(ANIM_FIRE_MED, Coord_Scatter(Cell_Coord(cell), 0x0040), timedelay, loop)
                }
              }
            }
            if (Anims.Avail() > 0) {
              const timedelay = Random_Pick(0, 3)
              AnimClass.New(ANIM_FBALL1, Coord_Scatter(Cell_Coord(cell), 0x0040), timedelay)
            }
          }

          const shakes = (Class.Cost_Of() / 400) | 0
          if (shakes) {
            Shake_The_Screen(shakes)
          }
          Sound_Effect_Voctype_Coordinate_Int_Housestype(VOC_CRUMBLE, this.Coord)
          if (this.Mission === MISSION_DECONSTRUCTION) {
            this.CountDown.Set(0)
            this.Stage.Set_Rate(0)
          } else {
            this.CountDown.Set(8)
          }

          /*
          **	If it is in radio contact and the object seems to be attached, then tell
          **	it to run away.
          */
          if (this.In_Radio_Contact() && this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_TO_MOVE) === RADIO_ROGER) {
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_RUN_AWAY)
          }

          /*
          **	A force destruction will not generate survivors.
          */
          if (forced || Class.Type === STRUCT_KENNEL) {
            this.IsSurvivorless = true
          }

          /*
          ** Destruction of a radar facility or advanced communications
          ** center will cause the spiedby field to change...
          */
          if (this.SpiedBy) {
            this.SpiedBy = 0
            if (Class.Type === STRUCT_RADAR) {
              this.Update_Radar_Spied()
            }
          }

          /*
          ** Destruction of a gap generator will cause the cells it affects
          ** to stop being jammed.
          */
          if (Class.Type === STRUCT_GAP) {
            this.Remove_Gap_Effect()
          }

          /*
          ** Destruction of a shipyard or sub pen may cause attached ships
          ** who are repairing themselves to discontinue repairs.
          */
          if (Class.Type === STRUCT_SHIP_YARD || Class.Type === STRUCT_SUB_PEN) {
            for (let index = 0; index < Vessels.Count(); index++) {
              const obj = Vessels.Ptr(index)
              if (!obj.IsInLimbo && obj.House === this.House) {
                if (obj.IsSelfRepairing) {
                  if (Distance(this.Center_Coord(), obj.Center_Coord()) < 0x0200) {
                    obj.IsSelfRepairing = false
                    obj.IsToSelfRepair = false
                  }
                }
              }
            }
          }

          /*
          ** Destruction of a barrel will cause the surrounding squares to
          ** be hit with damage.
          */
          if (Class.Type === STRUCT_BARREL || Class.Type === STRUCT_BARREL3) {
            const center = this.Center_Coord()
            const cellcenter = Coord_Cell(center)

            let bullet = BulletClass.New(BULLET_INVISIBLE, As_Target_Cell(Adjacent_Cell(cellcenter, FACING_N)), null, 200, WARHEAD_FIRE, MPH_MEDIUM_FAST)
            if (bullet !== null) {
              bullet.Unlimbo(center, DIR_N)
            }

            bullet = BulletClass.New(BULLET_INVISIBLE, As_Target_Cell(Adjacent_Cell(cellcenter, FACING_E)), null, 200, WARHEAD_FIRE, MPH_MEDIUM_FAST)
            if (bullet !== null) {
              bullet.Unlimbo(center, DIR_E)
            }

            bullet = BulletClass.New(BULLET_INVISIBLE, As_Target_Cell(Adjacent_Cell(cellcenter, FACING_S)), null, 200, WARHEAD_FIRE, MPH_MEDIUM_FAST)
            if (bullet !== null) {
              bullet.Unlimbo(center, DIR_S)
            }

            bullet = BulletClass.New(BULLET_INVISIBLE, As_Target_Cell(Adjacent_Cell(cellcenter, FACING_W)), null, 200, WARHEAD_FIRE, MPH_MEDIUM_FAST)
            if (bullet !== null) {
              bullet.Unlimbo(center, DIR_W)
            }
          }
          break
        }

        case RESULT_HALF:
          if (Class.Type === STRUCT_PUMP) {
            const anim = AnimClass.New(ANIM_OILFIELD_BURN, Coord_Add(this.Coord, 0x00400130), 1)
            if (anim !== null) {
              anim.Attach_To(this)
            }
          }
          // Fall into next case.

        case RESULT_MAJOR:
          Sound_Effect_Voctype_Coordinate_Int_Housestype(VOC_KABOOM1, this.Coord)
          for (let index = 0; offset[index] !== REFRESH_EOL; index++) {
            const cell = Coord_Cell(this.Coord) + offset[index]!
            let anim: AnimClass | null = null

            /*
            **	Show pieces of fire to indicate that a significant change in
            **	damage level has occurred.
            */
            if (warhead === WARHEAD_FIRE) {
              switch (Random_Pick(0, 5 + Class.Width() + Class.Height())) {
                case 0:
                  break

                case 1:
                case 2:
                case 3:
                case 4:
                case 5:
                  if (Anims.Avail() > 0) {
                    const loop = Random_Pick(1, 3)
                    anim = AnimClass.New(ANIM_ON_FIRE_SMALL, Coord_Scatter(Cell_Coord(cell), 0x0060), 0, loop)
                  }
                  break

                case 6:
                case 7:
                case 8:
                  if (Anims.Avail() > 0) {
                    const loop = Random_Pick(1, 3)
                    anim = AnimClass.New(ANIM_ON_FIRE_MED, Coord_Scatter(Cell_Coord(cell), 0x0060), 0, loop)
                  }
                  break

                case 9:
                  if (Anims.Avail() > 0) {
                    anim = AnimClass.New(ANIM_ON_FIRE_BIG, Coord_Scatter(Cell_Coord(cell), 0x0060), 0, 1)
                  }
                  break

                default:
                  break
              }
            } else {
              if (Percent_Chance(50)) {
                /*
                ** Building may catch on fire, but only if it wasn't a
                ** renovator that caused the damage.
                */
                if (source === null || source.What_Am_I() !== RTTI_INFANTRY || InfantryTypes.Raw_Ptr((source as InfantryClass).Class).Type !== INFANTRY_RENOVATOR) {
                  if (Anims.Avail() > 0) {
                    const loop = Random_Pick(1, 3)
                    const timedelay = Random_Pick(0, 7)
                    anim = AnimClass.New(ANIM_FIRE_SMALL, Coord_Scatter(Cell_Coord(cell), 0x0060), timedelay, loop)
                  }
                }
              }
            }

            /*
            **	If the animation was created, then attach it to the building.
            */
            if (anim !== null) {
              anim.Attach_To(this)
            }
          }
          break

        case RESULT_NONE:
          break

        case RESULT_LIGHT:
          break
      }

      if (source !== null && res !== RESULT_NONE) {
        /*
        **	If any damage occurred, then inform the house of this fact. If it is the player's
        **	house, it might announce this fact.
        */
        if (!Class.IsInsignificant) {
          House.Attacked()
        }

        /*
        ** Save the type of the house that's doing the damage, so if the building burns
        ** to death credit can still be given for the kill
        */
        this.WhoLastHurtMe = source.Owner()

        /*
        **	When certain buildings are hit, they "snap out of it" and
        **	return fire if they are able and allowed.
        */
        if (Class.Type !== STRUCT_SAM && Class.Type !== STRUCT_AAGUN &&
          !House.Is_Ally_Object(source) &&
          Class.PrimaryWeapon !== null &&
          (!Target_Legal(this.TarCom) || !this.In_Range_Target_Int(this.TarCom))) {

          if (source.What_Am_I() !== RTTI_AIRCRAFT && (!House.IsHuman || Rule.IsSmartDefense)) {
            this.Assign_Target(source.As_Target())
          } else {
            /*
            **	Generate a random rotation effect since there is nothing else that this
            **	building can do.
            */
            if (!this.PrimaryFacing.Is_Rotating()) {
              this.PrimaryFacing.Set_Desired(Random_Pick(DIR_N, DIR_MAX))
            }
          }
        }
      }
    }

    return res
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Buildings.Avail() first. */
  static New(type: number, house: number): BuildingClass | null {
    const object = Buildings.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Building(type, house)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Building()
    this.IsActive = false
    Buildings.Free(this)
  }

  Construct_Building(type: number, house: number): void {
    this.Construct_Techno(RTTI_BUILDING, Buildings.ID(this), house)
    const Class = BuildingTypes.Ptr(type)
    const House = Houses.Raw_Ptr(this.House)
    this.Class = BuildingTypes.ID(Class)
    this.Factory = -1
    this.ActLike = House.ActLike
    this.IsToRebuild = false
    this.IsToRepair = false
    this.IsAllowedToSell = true
    this.IsReadyToCommence = false
    this.IsRepairing = false
    this.IsWrenchVisible = false
    this.IsGoingToBlow = false
    this.IsSurvivorless = false
    this.IsCharging = false
    this.IsCharged = false
    this.IsCaptured = false
    this.IsJamming = false
    this.IsJammed = false
    this.HasFired = false
    this.HasOpened = false
    this.CountDown.Set(0)
    this.BState = BSTATE_NONE
    this.QueueBState = BSTATE_NONE
    this.WhoLastHurtMe = house
    this.WhomToRepay = TARGET_NONE
    this.AnimToTrack = TARGET_NONE
    this.LastStrength = 0
    this.PlacementDelay.Set(0)

    House.Tracking_Add(this)
    this.IsSecondShot = !Class.Is_Two_Shooter()
    this.Strength = Class.MaxStrength
    this.Ammo = Class.MaxAmmo

    /*
    **	If the building could never be built, then it can never be sold either. This
    **	is due to the lack of buildup animation. The original has the test the wrong way round.
    */
    if (Class.Get_Buildup_Data() !== null) {
      this.IsAllowedToSell = false
    }
  }

  Destruct_Building(): void {
    if (G.GameActive && this.Class !== -1) {
      const House = Houses.Deref(this.House)
      if (House !== null) {
        House.Tracking_Remove(this)
      }
      this.Limbo()
    }
    this.Class = -1

    Factories.Deref(this.Factory)?.Delete()
    this.Factory = -1
    this.ID = -1
    this.Destruct_Techno()
  }

  /** Places the rubble of a destroyed building, with its survivors, smoke and scars in the ground. */
  Drop_Debris(source: number = TARGET_NONE): void {
    const House = Houses.Raw_Ptr(this.House)

    /*
    **	Generate random survivors from the destroyed building.
    */
    const cell = Coord_Cell(this.Coord)
    const offset = this.Occupy_List()
    let odds = 2
    if (Target_Legal(this.WhomToRepay)) odds -= 1
    if (this.IsCaptured) odds += 6
    let count = this.How_Many_Survivors()
    for (let index = 0; offset[index] !== REFRESH_EOL; index++) {
      const newcell = cell + offset[index]!
      const cellptr = Map.Array[newcell]!

      /*
      **	Infantry could run out of a destroyed building.
      */
      if (!House.IsToDie && count > 0) {
        let i: InfantryClass | null = null

        if (Random_Pick(0, odds) === 1) {
          const typ = this.Crew_Type()
          if (typ !== INFANTRY_NONE) i = InfantryClass.New(typ, HouseTypes.Raw_Ptr(House.Class).House)
          if (i !== null) {
            if (BuildingTypes.Raw_Ptr(this.Class).Get_Buildup_Data() !== null && InfantryTypes.Raw_Ptr(i.Class).IsNominal) i.IsTechnician = true
            G.ScenarioInit++
            if (i.Unlimbo(Cell_Coord(newcell), DIR_N)) {
              count--
              i.Strength = Random_Pick(5, InfantryTypes.Raw_Ptr(i.Class).MaxStrength)
              i.Scatter(0, true)
              if (source !== TARGET_NONE && !House.Is_Ally_Object(As_Object(source))) {
                i.Assign_Mission(MISSION_ATTACK)
                i.Assign_Target(source)
              } else {
                if (House.IsHuman) {
                  i.Assign_Mission(MISSION_GUARD)
                } else {
                  i.Assign_Mission(MISSION_HUNT)
                }
              }
            } else {
              i.Delete()
            }
            G.ScenarioInit--
          }
        }
      }

      /*
      **	Smoke and fire only appear on terrestrail cells. They should not appear on
      **	rivers, clifs, or water cells.
      */
      if (cellptr.Is_Clear_To_Move(SPEED_TRACK, true, true)) {
        /*
        **	Possibly add some smoke rising from the ashes of the building.
        */
        switch (Random_Pick(0, 5)) {
          case 0:
          case 1:
          case 2:
            if (Anims.Avail() > 0) {
              const loop = Random_Pick(1, 2)
              const timedelay = Random_Pick(0, 5)
              AnimClass.New(ANIM_SMOKE_M, Coord_Scatter(Cell_Coord(newcell), 0x0050, false), timedelay, loop)
            }
            break

          default:
            break
        }

        /*
        **	The building always scars the ground in some fashion.
        */
        if (Percent_Chance(25)) {
          if (Smudges.Avail() > 0) {
            SmudgeClass.New(Random_Pick(SMUDGE_SCORCH1, SMUDGE_SCORCH6), Cell_Coord(newcell))
          }
        } else {
          if (Smudges.Avail() > 0) {
            const pos = Coord_Scatter(Cell_Coord(newcell), 0x0080, false)
            SmudgeClass.New(Random_Pick(SMUDGE_CRATER1, SMUDGE_CRATER6), pos)
          }
        }
      }
    }
  }

  /** The player clicked on an object while this building is selected. */
  override Active_Click_With_Actiontype_Object(action: number, object: ObjectClass | null): void {
    if (action === ACTION_ATTACK && object !== null) {
      this.Player_Assign_Mission(MISSION_ATTACK, object.As_Target())
    }

    if (action === ACTION_SELF && BuildingTypes.Raw_Ptr(this.Class).Is_Factory()) {
      OutList.Add(EventClass_Target(EventClass_PRIMARY, this.As_Target()))
    }
  }

  /** The player clicked on a cell while this building is selected: the ground is a target too. */
  override Active_Click_With_Actiontype_Cell(action: number, cell: number): void {
    if (action === ACTION_ATTACK) {
      this.Player_Assign_Mission(MISSION_ATTACK, As_Target_Cell(cell))
    }

    if (action === ACTION_MOVE && BuildingTypes.Raw_Ptr(this.Class).Type === STRUCT_CONST) {
      OutList.Add(EventClass_Target_Target(EventClass_ARCHIVE, this.As_Target(), TargetClass_Cell(cell)))
      OutList.Add(EventClass_Target(EventClass_SELL, this.As_Target()))
    }
  }

  /** Assigns a target to a building that can attack. Out of range it gets none, except for a SAM site and an AA gun. */
  override Assign_Target(target: number): void {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if (Class.Type !== STRUCT_SAM && Class.Type !== STRUCT_AAGUN && !this.In_Range_Target_Int(target, 0)) {
      target = TARGET_NONE
    }

    super.Assign_Target(target)
  }

  static override Init(): void {
    Buildings.Free_All()
  }

  /**
   * Lets an object leave the building, such as a vehicle that the factory has produced. The object is placed down on the map
   * such that it overlaps the building and then it is given an order to move to an adjacent free cell.
   *
   * Returns 0 for a complete failure (refund money please), 1 for temporarily prevented (try again later please) and 2 for
   * success.
   */
  override Exit_Object(base: TechnoClass | null): number {
    if (base === null) return 0

    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    /*
    **	A unit exiting a building is always considered to be "locked". That means, it
    **	will be considered as to have legally entered the visible map domain.
    */
    base.IsLocked = true

    /*
    **	Find a good cell to unload the object to. The object, probably a vehicle
    **	will drive/walk to the adjacent free cell.
    */
    let cell = 0

    switch (base.What_Am_I()) {
      case RTTI_AIRCRAFT:
        if (!this.In_Radio_Contact()) {
          const air = base as AircraftClass

          air.Height = 0
          G.ScenarioInit++
          if (air.Unlimbo(this.Docking_Coord(), air.Pose_Dir())) {
            this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, air)
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_TETHER)
            G.ScenarioInit--
            return 2
          }
          G.ScenarioInit--
        } else {
          const air = base as AircraftClass

          if (Cell_X(Coord_Cell(this.Center_Coord())) - Map.MapCellX < ((Map.MapCellWidth / 2) | 0)) {
            cell = XY_Cell(Map.MapCellX - 1, Random_Pick(0, Map.MapCellHeight - 1) + Map.MapCellY)
          } else {
            cell = XY_Cell(Map.MapCellX + Map.MapCellWidth, Random_Pick(0, Map.MapCellHeight - 1) + Map.MapCellY)
          }
          G.ScenarioInit++
          if (air.Unlimbo(Cell_Coord(cell), DIR_N)) {
            air.Assign_Destination(As_Target_Cell(air.Nearby_Location(this)))
            air.Assign_Mission(MISSION_MOVE)
            G.ScenarioInit--
            return 2
          }
          G.ScenarioInit--
        }
        break

      case RTTI_VESSEL:
        switch (Class.Type) {
          case STRUCT_SUB_PEN:
          case STRUCT_SHIP_YARD:
            G.ScenarioInit++
            cell = this.Find_Exit_Cell(base)
            if (cell !== 0 && base.Unlimbo(Cell_Coord(cell), this.Direction_Coordinate(Cell_Coord(cell)))) {
              base.Assign_Mission(MISSION_GUARD)
              G.ScenarioInit--
              return 2
            }
            G.ScenarioInit--
            break

          default:
            break
        }
        break

      case RTTI_INFANTRY:
      case RTTI_UNIT:
        switch (Class.Type) {
          case STRUCT_REFINERY:
            if (base.What_Am_I() === RTTI_UNIT) {
              cell = Coord_Cell(this.Center_Coord())
              const unit = base as UnitClass

              cell = Adjacent_Cell(cell, FACING_SW)
              G.ScenarioInit++
              if (unit.Unlimbo(Cell_Coord(Adjacent_Cell(cell, Dir_Facing(DIR_S))), DIR_SW_X2)) {
                unit.PrimaryFacing.Set(DIR_S)
                unit.Assign_Mission(MISSION_HARVEST)
              }
              G.ScenarioInit--
            } else {
              base.Scatter(0, true)
            }
            break

          case STRUCT_WEAP:
            if (this.Mission === MISSION_UNLOAD) {
              for (let index = 0; index < Buildings.Count(); index++) {
                const bldg = Buildings.Ptr(index)
                if (bldg.Owner() === this.Owner() && BuildingTypes.Raw_Ptr(bldg.Class).Type === STRUCT_WEAP && bldg !== this && bldg.Mission === MISSION_GUARD && bldg.Factory === -1) {
                  const temp = this.Factory
                  bldg.Factory = this.Factory
                  this.Factory = -1
                  const retval = bldg.Exit_Object(base)
                  bldg.Factory = -1
                  this.Factory = temp
                  return retval
                }
              }
              return 1 // fail while we're still unloading previous
            }
            G.ScenarioInit++
            if (base.Unlimbo(this.Exit_Coord(), DIR_S)) {
              base.Mark(MARK_UP)
              base.Coord = this.Exit_Coord()
              base.Mark(MARK_DOWN)
              this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, base)
              this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_TETHER)
              this.Assign_Mission(MISSION_UNLOAD)
              G.ScenarioInit--
              return 2
            }
            G.ScenarioInit--
            break

          case STRUCT_BARRACKS:
          case STRUCT_TENT:
          case STRUCT_KENNEL:
            cell = this.Find_Exit_Cell(base)
            if (cell !== 0) {
              const dir = this.Direction_Cell(cell)
              const start = this.Exit_Coord()

              G.ScenarioInit++
              if (base.Unlimbo(start, dir)) {
                base.Assign_Mission(MISSION_MOVE)

                /*
                **	When disembarking from a transport then guard an area around the
                **	center of the base.
                */
                base.Assign_Destination(As_Target_Cell(cell))
                if (House.IQ >= Rule.IQGuardArea) {
                  base.Assign_Mission(MISSION_GUARD_AREA)
                  base.ArchiveTarget = As_Target_Cell(House.Where_To_Go(base as FootClass))
                }

                /*
                **	Establish radio contact so unload coordination can occur. This
                **	radio contact should always succeed.
                */
                if (this.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, base) === RADIO_ROGER) {
                  this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_UNLOAD)
                }
                G.ScenarioInit--
                return 2
              }
              G.ScenarioInit--
            }
            break

          default:
            cell = this.Find_Exit_Cell(base)
            if (cell !== 0) {
              const dir = this.Direction_Cell(cell)
              const start = this.Exit_Coord()

              G.ScenarioInit++
              if (base.Unlimbo(start, dir)) {
                base.Assign_Mission(MISSION_MOVE)

                /*
                **	When disembarking from a transport then guard an area around the
                **	center of the base.
                */
                base.Assign_Destination(As_Target_Cell(cell))
                if (House.IQ >= Rule.IQGuardArea) {
                  base.Assign_Mission(MISSION_GUARD_AREA)
                  base.ArchiveTarget = As_Target_Cell(House.Where_To_Go(base as FootClass))
                }
                G.ScenarioInit--
                return 2
              }
              G.ScenarioInit--
            }
            break
        }
        break

      case RTTI_BUILDING:
        if (!House.IsHuman) {
          const building = base as BuildingClass
          const type = BuildingTypes.Raw_Ptr(building.Class).Type

          /*
          **	Find the next available spot to place this newly created building. If the
          **	building could be placed at the desired location, fine. If not, then this
          **	routine will return failure. The calling routine will probably abandon this
          **	building in preference to building another.
          */
          const node = Base.Next_Buildable(type)
          let coord = 0
          if (node !== null) {
            coord = Cell_Coord(node.Cell)
          } else {
            /*
            **	Find a suitable new spot to place.
            */
            coord = House.Find_Build_Location(building)
          }

          if (coord) {
            if (this.Flush_For_Placement(base, Coord_Cell(coord))) {
              return 1
            }
            if (base.Unlimbo(coord)) {
              if (node !== null && type === House.BuildStructure) {
                House.BuildStructure = STRUCT_NONE
              }
              return 2
            }
          }
        }
        break

      default:
        break
    }

    /*
    **	Failure to exit the object results in a false return value.
    */
    return 0
  }

  /** Tells the sidebar what the player can build with this building. Called whenever a building matures. */
  Update_Buildables(): void {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const PlayerPtr = G.PlayerPtr!

    if (Houses.Raw_Ptr(this.House) === PlayerPtr && !this.IsInLimbo && this.IsDiscoveredByPlayer) {
      switch (Class.ToBuild) {
        case RTTI_VESSELTYPE:
          for (let v = VESSEL_FIRST; v < VESSEL_COUNT; v++) {
            if (PlayerPtr.Can_Build_Objecttype_Housestype(VesselTypeClass.As_Reference(v), this.ActLike)) {
              Map.Add(RTTI_VESSELTYPE, v)
            }
          }
          break

        case RTTI_BUILDINGTYPE:
          for (let i = STRUCT_FIRST; i < STRUCT_COUNT; i++) {
            if (PlayerPtr.Can_Build_Objecttype_Housestype(BuildingTypeClass.As_Reference(i), this.ActLike)) {
              Map.Add(RTTI_BUILDINGTYPE, i)
            }
          }
          break

        case RTTI_UNITTYPE:
          for (let u = UNIT_FIRST; u < UNIT_COUNT; u++) {
            if (PlayerPtr.Can_Build_Objecttype_Housestype(UnitTypeClass.As_Reference(u), this.ActLike)) {
              Map.Add(RTTI_UNITTYPE, u)
            }
          }
          break

        case RTTI_INFANTRYTYPE:
          for (let f = INFANTRY_FIRST; f < INFANTRY_COUNT; f++) {
            if (PlayerPtr.Can_Build_Objecttype_Housestype(InfantryTypeClass.As_Reference(f), this.ActLike)) {
              if (InfantryTypeClass.As_Reference(f).IsDog) {
                if (Class.Type === STRUCT_KENNEL) {
                  Map.Add(RTTI_INFANTRYTYPE, f)
                }
              } else {
                if (Class.Type !== STRUCT_KENNEL) {
                  Map.Add(RTTI_INFANTRYTYPE, f)
                }
              }
            }
          }
          break

        case RTTI_AIRCRAFTTYPE:
          for (let a = AIRCRAFT_FIRST; a < AIRCRAFT_COUNT; a++) {
            if (PlayerPtr.Can_Build_Objecttype_Housestype(AircraftTypeClass.As_Reference(a), this.ActLike)) {
              Map.Add(RTTI_AIRCRAFTTYPE, a)
            }
          }
          break

        default:
          break
      }
    }
  }

  override Fire_Out(): void {
  }

  /** Takes the building off the map, and its power, drain and storage from the house. */
  override Limbo(): boolean {
    if (!this.IsInLimbo) {
      const Class = BuildingTypes.Raw_Ptr(this.Class)
      const House = Houses.Raw_Ptr(this.House)

      /*
      **	Update the total factory type, assuming this building has a factory.
      */
      House.Active_Remove(this)
      House.IsRecalcNeeded = true
      House.Recalc_Center()

      /*
      **	Update the power status of the owner's house.
      */
      House.Adjust_Power(-this.Power_Output())
      House.Adjust_Drain(-Class.Drain)
      House.Adjust_Capacity(-Class.Capacity, true)
      if (House === G.PlayerPtr) {
        Map.IsToRedraw_Power = true
        Map.Flag_To_Redraw(false)
      }
    }
    return super.Limbo()
  }

  /** Buildings without a visible turret (e.g., pillbox) return a facing that always faces their current target. */
  override Turret_Facing(): number {
    if (!BuildingTypes.Raw_Ptr(this.Class).IsTurretEquipped && Target_Legal(this.TarCom)) {
      return Direction(this.Center_Coord(), As_Coord(this.TarCom))
    }
    return this.PrimaryFacing.Current()
  }

  /** Searches for a target that the building can fire upon with its weapons. */
  override Greatest_Threat(threat: number): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)

    if (Class.PrimaryWeapon !== null) {
      threat = threat | Class.PrimaryWeapon.Allowed_Threats()
    }
    if (Class.SecondaryWeapon !== null) {
      threat = threat | Class.SecondaryWeapon.Allowed_Threats()
    }
    if (Houses.Raw_Ptr(this.House).IsHuman) {
      threat = threat & ~THREAT_BUILDINGS
    }
    threat = threat | THREAT_RANGE

    return super.Greatest_Threat(threat)
  }

  /** Called when construction has finished. Typically, this enables new production options for factories. */
  Grand_Opening(captured: boolean = false): void {
    if (!this.HasOpened || captured) {
      const Class = BuildingTypes.Raw_Ptr(this.Class)
      const House = Houses.Raw_Ptr(this.House)

      this.HasOpened = true

      /*
      **	Adjust the owning house according to the power, drain, and Tiberium capacity that
      **	this building has.
      */
      House.Adjust_Drain(Class.Drain)
      House.Adjust_Capacity(Class.Capacity)
      House.IsRecalcNeeded = true

      /*	SPECIAL CASE:
      **	Tiberium Refineries get a free harvester. Add a harvester to the
      **	reinforcement list at this time.
      */
      if (Class.Type === STRUCT_REFINERY && !G.ScenarioInit && !captured && (!House.IsHuman || this.PurchasePrice === 0 || this.PurchasePrice > Class.Raw_Cost())) {
        let cell = Coord_Cell(Adjacent_Coord(this.Center_Coord(), Dir_Facing(DIR_S)))

        const unit = UnitClass.New(UNIT_HARVESTER, HouseTypes.Raw_Ptr(House.Class).House)
        if (unit !== null) {
          /*
          **	Try to place down the harvesters. If it could not be placed, then try
          **	to place it in a nearby location.
          */
          if (!unit.Unlimbo(Cell_Coord(cell), DIR_W)) {
            cell = unit.Nearby_Location(this)

            /*
            **	If the harvester could still not be placed, then refund the money
            **	to the owner and then bail.
            */
            if (!unit.Unlimbo(Cell_Coord(cell), DIR_SW)) {
              House.Refund_Money(UnitTypes.Raw_Ptr(unit.Class).Cost_Of())
              unit.Delete()
            }
          }
        } else {
          /*
          **	If the harvester could not be created in the first place, then give
          **	the full refund price to the owning player.
          */
          House.Refund_Money(UnitTypeClass.As_Reference(UNIT_HARVESTER).Cost_Of())
        }
      }

      /*
      **	Helicopter pads get a free attack helicopter.
      */
      if (!Rule.IsSeparate && Class.Type === STRUCT_HELIPAD && !captured) {
        G.ScenarioInit++
        let air: AircraftClass | null = null
        if (House.ActLike === HOUSE_USSR || House.ActLike === HOUSE_BAD || House.ActLike === HOUSE_UKRAINE) {
          air = AircraftClass.New(AIRCRAFT_HIND, HouseTypes.Raw_Ptr(House.Class).House)
        } else {
          air = AircraftClass.New(AIRCRAFT_LONGBOW, HouseTypes.Raw_Ptr(House.Class).House)
        }
        if (air !== null) {
          air.Height = 0
          if (air.Unlimbo(this.Docking_Coord(), air.Pose_Dir())) {
            air.Assign_Mission(MISSION_GUARD)
            air.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, this)
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_TETHER)
          }
        }
        G.ScenarioInit--
      }
    }
  }

  /** Turns the repair process off (0), on (1), or to its other state (-1). A building repairs incrementally over time. */
  override Repair(control: number): void {
    switch (control) {
      case -1:
        this.IsRepairing = !this.IsRepairing
        break

      case 1:
        if (this.IsRepairing) return
        this.IsRepairing = true
        break

      case 0:
        if (!this.IsRepairing) return
        this.IsRepairing = false
        break

      default:
        break
    }

    /*
    **	At this point, we know that the repair state has changed. Perform
    **	appropriate action.
    */
    const House = Houses.Raw_Ptr(this.House)
    let soundid = VOC_NONE
    if (this.IsRepairing) {
      if (this.Strength === BuildingTypes.Raw_Ptr(this.Class).MaxStrength) {
        soundid = VOC_SCOLD
      } else {
        soundid = VOC_CLICK
        if (House.IsPlayerControl) {
          this.Clicked_As_Target()
        }
        this.IsWrenchVisible = true
      }
    } else {
      soundid = VOC_CLICK
    }
    if (House.IsPlayerControl) {
      Sound_Effect_Voctype_Coordinate_Int_Housestype(soundid, this.Coord)
    }
  }

  /** Sells the building: 1 starts it, -1 starts it unless it has started, 0 does nothing but make a sound. */
  override Sell_Back(control: number): void {
    if (BuildingTypes.Raw_Ptr(this.Class).Get_Buildup_Data() !== null) {
      const House = Houses.Raw_Ptr(this.House)
      let decon = false
      switch (control) {
        case -1:
          decon = (this.Mission !== MISSION_DECONSTRUCTION)
          break

        case 1:
          if (this.Mission === MISSION_DECONSTRUCTION) return
          if (this.IsGoingToBlow) return
          decon = true
          break

        case 0:
          if (this.Mission !== MISSION_DECONSTRUCTION) return
          decon = false
          break

        default:
          break
      }

      /*
      **	At this point, we know that the repair state has changed. Perform
      **	appropriate action.
      */
      if (decon) {
        this.Assign_Mission(MISSION_DECONSTRUCTION)
        this.Commence()
        if (House.IsPlayerControl) {
          this.Clicked_As_Target()
        }
      }
      if (House.IsPlayerControl) {
        Sound_Effect_Voctype_Fixed_Int_Short_Housestype(VOC_CLICK)
      }
    }
  }

  /** What a click on the object does while this building is selected. */
  override What_Action_Object(object: ObjectClass | null): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    let action = super.What_Action_Object(object)

    if (action === ACTION_SELF) {
      if (Class.Is_Factory() && G.PlayerPtr === House && House.Factory_Count(Class.ToBuild) > 1) {
        switch (Class.ToBuild) {
          case RTTI_INFANTRYTYPE:
          case RTTI_INFANTRY:
            action = ACTION_NONE
            if (Class.Type === STRUCT_KENNEL) {
              for (let index = 0; index < Buildings.Count(); index++) {
                const bldg = Buildings.Ptr(index)
                if (bldg !== this && bldg.Owner() === this.Owner() && BuildingTypes.Raw_Ptr(bldg.Class).Type === STRUCT_KENNEL) {
                  action = ACTION_SELF
                  break
                }
              }
            } else {
              for (let index = 0; index < Buildings.Count(); index++) {
                const bldg = Buildings.Ptr(index)
                if (bldg !== this && bldg.Owner() === this.Owner() && BuildingTypes.Raw_Ptr(bldg.Class).ToBuild === RTTI_INFANTRYTYPE && BuildingTypes.Raw_Ptr(bldg.Class).Type !== STRUCT_KENNEL) {
                  action = ACTION_SELF
                  break
                }
              }
            }
            break

          case RTTI_NONE:
            action = ACTION_NONE
            break

          default:
            break
        }
      } else {
        action = ACTION_NONE
      }
    }

    /*
    **	Don't allow targeting of SAM sites, even if the CTRL key
    **	is held down. Also don't allow targeting if the object is too
    **	far away.
    */
    if (action === ACTION_ATTACK && (Class.Type === STRUCT_SAM || Class.Type === STRUCT_AAGUN || !this.In_Range_Object_Int(object, 0))) {
      action = ACTION_NONE
    }

    if (action === ACTION_MOVE) {
      action = ACTION_NONE
    }

    return action
  }

  /** What a click on the cell does while this building is selected. */
  override What_Action_Cell(cell: number): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)

    let action = super.What_Action_Cell(cell)

    if (action === ACTION_MOVE && (Class.Type !== STRUCT_CONST || !Rule.IsMCVDeploy)) {
      action = ACTION_NONE
    }

    /*
    **	Don't allow targeting of SAM sites, even if the CTRL key
    **	is held down.
    */
    if (action === ACTION_ATTACK && Class.PrimaryWeapon !== null && !Class.PrimaryWeapon.Bullet!.IsAntiGround) {
      action = ACTION_NONE
    }

    return action
  }

  /** Starts an animation of the building. It will loop indefinitely until explicitly stopped. */
  Begin_Mode(bstate: number): void {
    this.QueueBState = bstate
    if (this.BState === BSTATE_NONE || bstate === BSTATE_CONSTRUCTION || G.ScenarioInit) {
      this.BState = bstate
      this.QueueBState = BSTATE_NONE
      const ctrl = this.Fetch_Anim_Control()

      let rate = ctrl.Rate
      if (BuildingTypes.Raw_Ptr(this.Class).IsRegulated && bstate !== BSTATE_CONSTRUCTION) {
        rate = Options.Normalize_Delay(rate)
      }
      this.Stage.Set_Rate(rate)
      this.Stage.Set_Stage(ctrl.Start)
    }
  }

  override Center_Coord(): number {
    return Coord_Add(this.Coord, CenterOffset[BuildingTypes.Raw_Ptr(this.Class).Size]!)
  }

  /** Where an object docks with this building: the center, but for the airfield and the helipad a place that matches their picture. */
  override Docking_Coord(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if (Class.Type === STRUCT_HELIPAD) {
      return Coord_Add(this.Coord, XYP_Coord(24, 18))
    }
    if (Class.Type === STRUCT_AIRSTRIP) {
      return Coord_Add(this.Coord, XYP_Coord(ICON_PIXEL_W + ((ICON_PIXEL_W / 2) | 0), 28))
    }
    return super.Docking_Coord()
  }

  /** Whether the building can fire this weapon at the target, or the reason why it cannot. */
  override Can_Fire(target: number, which: number = 0): number {
    const canfire = super.Can_Fire(target, which)

    if (canfire === FIRE_OK) {
      const Class = BuildingTypes.Raw_Ptr(this.Class)

      /*
      **	Double check to make sure that the facing is roughly toward
      **	the target. If the difference is too great, then firing is
      **	temporarily postponed.
      */
      if (Class.IsTurretEquipped) {
        const diff = Math.abs(this.PrimaryFacing.Difference(this.Direction_Target(this.TarCom)))
        if (diff > (Class.Type === STRUCT_SAM ? 64 : 8)) {
          return FIRE_FACING
        }
      }

      /*
      **	Certain buildings cannot fire if there is insufficient power.
      */
      if (Class.IsPowered && Houses.Raw_Ptr(this.House).Power_Fraction() < fixed(1)) {
        return FIRE_BUSY
      }

      /*
      ** If an obelisk can fire, check the state of charge.
      */
      if (Class.PrimaryWeapon !== null && Class.PrimaryWeapon.IsElectric && !this.IsCharged) {
        return FIRE_BUSY
      }
    }
    return canfire
  }

  /** Toggles the primary factory state. The primary factory is the one that units will be produced from (by default). Returns the new state. */
  Toggle_Primary(): boolean {
    if (this.IsLeader) {
      this.IsLeader = false
    } else {
      const Class = BuildingTypes.Raw_Ptr(this.Class)
      for (let index = 0; index < Buildings.Count(); index++) {
        const building = Buildings.Ptr(index)
        const type = BuildingTypes.Raw_Ptr(building.Class)

        if (!building.IsInLimbo && building.Owner() === this.Owner() && type.ToBuild === Class.ToBuild) {
          if (Class.ToBuild === RTTI_INFANTRYTYPE) {
            if (type.Type === STRUCT_KENNEL && Class.Type === STRUCT_KENNEL) {
              building.IsLeader = false
            } else {
              if (type.Type !== STRUCT_KENNEL && Class.Type !== STRUCT_KENNEL) {
                building.IsLeader = false
              }
            }
          } else {
            building.IsLeader = false
          }
        }
      }
      this.IsLeader = true
      if (Houses.Raw_Ptr(this.House) === G.PlayerPtr) {
        Speak(VOX_PRIMARY_SELECTED)
      }
    }
    this.Mark(MARK_CHANGE)
    return this.IsLeader
  }

  /** Changes the owner of the building. Returns false if it cannot be captured or is already owned by this house. */
  override Captured(newowner: HouseClass): boolean {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    let House = Houses.Raw_Ptr(this.House)

    if (Class.IsCaptureable && newowner !== House) {
      const newhouse = HouseTypes.Raw_Ptr(newowner.Class).House

      /*
      ** Make sure the capturer isn't spying on his own building, and if
      ** it was a radar facility, update the target house's RadarSpied field.
      */
      if (this.SpiedBy & (1 << newhouse)) {
        this.SpiedBy -= 1 << newhouse
        if (Class.Type === STRUCT_RADAR) {
          this.Update_Radar_Spied()
        }
      }

      if (House === G.PlayerPtr) {
        Map.IsToRedraw_Power = true
        Map.Flag_To_Redraw(false)
      }

      if (Class.Type === STRUCT_GAP) {
        this.Remove_Gap_Effect()
        this.IsJamming = false
        this.Arm.Set(0)
      }

      House.Adjust_Power(-this.Power_Output())
      this.LastStrength = 0
      House.Adjust_Drain(-Class.Drain)
      const booty = House.Adjust_Capacity(-Class.Capacity, true)

      /*
      **	If there is something loaded, then it gets captured as well.
      */
      let tech: TechnoClass | null = this.Cargo.Attached_Object()
      if (tech !== null) tech.Captured(newowner)

      /*
      **	If something isn't technically attached, but is sitting on this
      **	building for another reason (e.g., helicopter on helipad), then it
      **	gets captured as well.
      */
      tech = this.Contact_With_Whom()
      if (tech !== null) {
        if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_TO_MOVE) === RADIO_ROGER && (Distance(tech.Center_Coord(), this.Docking_Coord()) < 0x0040 ||
          (tech.What_Am_I() === RTTI_AIRCRAFT && AircraftTypes.Raw_Ptr((tech as AircraftClass).Class).IsFixedWing && tech.In_Which_Layer() === LAYER_GROUND))) {
          tech.Captured(newowner)
        } else {
          this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_RUN_AWAY)
          this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
        }
      }

      /*
      **	Abort any computer production in progress.
      */
      if (this.Factory !== -1) {
        Factories.Raw_Ptr(this.Factory).Delete()
        this.Factory = -1
      }

      /*
      **	Decrement the factory counter for the original owner.
      */
      House.Active_Remove(this)

      /*
      **	Flag that both owners now need to update their buildable lists.
      */
      House.IsRecalcNeeded = true
      newowner.IsRecalcNeeded = true
      const oldowner = House
      const tocap = this.As_Target()

      this.IsCaptured = true
      super.Captured(newowner)
      House = Houses.Raw_Ptr(this.House)

      oldowner.ToCapture = tocap
      oldowner.Recalc_Center()
      House.Recalc_Center()
      if (House.ToCapture === this.As_Target()) {
        House.ToCapture = TARGET_NONE
      }

      const bib: Ref<number> = { Value: SMUDGE_NONE }
      const cell: Ref<number> = { Value: Coord_Cell(this.Coord) }
      if (Class.Bib_And_Offset(bib, cell)) {
        const smudge = SmudgeClass.New(bib.Value)
        if (smudge !== null) {
          smudge.Disown(cell.Value)
          smudge.Delete()
        }
        if (Session.Type === GAME_NORMAL) {
          SmudgeClass.New(bib.Value, Cell_Coord(cell.Value), Class.IsBase ? HouseTypes.Raw_Ptr(House.Class).House : HOUSE_NONE)
        } else {
          SmudgeClass.New(bib.Value, Cell_Coord(cell.Value), HouseTypes.Raw_Ptr(House.Class).House)
        }
      }

      House.Harvested(booty)
      House.Stole(this.Refund_Amount())

      /*
      **	Increment the factory count for the new owner.
      */
      House.Active_Add(this)

      this.IsRepairing = false
      this.Grand_Opening(true)

      this.Mark(MARK_CHANGE)

      /*
      **	Perform a look operation when captured if it was the player
      **	that performed the capture.
      */
      if (House === G.PlayerPtr) {
        this.Look(false)
      }
      /*
      ** If it was spied upon by the player who just captured it, clear the
      ** spiedby flag for that house.
      */
      if (this.SpiedBy & (1 << newhouse)) {
        this.SpiedBy &= ~(1 << newhouse)
      }

      /*
      ** Update the new building's colors on the radar map.
      */
      const offset = this.Occupy_List()
      for (let index = 0; offset[index] !== REFRESH_EOL; index++) {
        Map.Radar_Pixel(Coord_Cell(this.Coord) + offset[index]!)
      }
      return true
    }
    return false
  }

  /** The place by which the ground layer is sorted. It is offset so that vehicles don't overlap (as much). */
  override Sort_Y(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if (Class.Type === STRUCT_REPAIR) {
      return this.Coord
    }
    if (Class.Type === STRUCT_BARRACKS) {
      return this.Center_Coord()
    }
    if (Class.Type === STRUCT_REFINERY) {
      return this.Center_Coord()
    }

    /*
    **	Mines need to bias their sort location such that they are typically drawn
    **	before any objects that might overlap them.
    */
    if (Class.Type === STRUCT_AVMINE || Class.Type === STRUCT_APMINE) {
      return Coord_Move(this.Center_Coord(), DIR_N, CELL_LEPTON_H)
    }

    return Coord_Add(this.Center_Coord(), XY_Coord(0, ((Class.Height() * 256) / 3) | 0))
  }

  /** Whether the building can be placed down with its upper left corner in this cell: MOVE_OK or MOVE_NO. */
  override Can_Enter_Cell(cell: number, _facing: number = FACING_NONE): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if (Class.Type === STRUCT_CONST && this.IsDown) {
      return Map.Array[cell]!.Is_Clear_To_Build(Class.Speed) ? MOVE_OK : MOVE_NO
    }

    if (G.ScenarioInit === 0 && Session.Type === GAME_NORMAL && Houses.Raw_Ptr(this.House).IsPlayerControl && !Map.Array[cell]!.IsMapped) {
      return MOVE_NO
    }

    return Class.Legal_Placement(cell) ? MOVE_OK : MOVE_NO
  }

  /** Whether the player can sell the building now. */
  override Can_Demolish(): boolean {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if (Class.IsUnsellable) return false

    if (Class.Get_Buildup_Data() !== null && this.BState !== BSTATE_CONSTRUCTION && this.Mission !== MISSION_DECONSTRUCTION && this.Mission !== MISSION_CONSTRUCTION) {
      if (Class.Type === STRUCT_REFINERY && this.Cargo.Is_Something_Attached()) return false
      return true
    }
    return false
  }

  /** Buildings that can attack wait for a suitable target. Buildings that have no weaponry will just sit in this routine forever. */
  override Mission_Guard(): number {
    /*
    **	If this building has a weapon, then search for a target to attack. When
    **	a target is found, switch into attack mode to deal with the threat.
    */
    if (this.Is_Weapon_Equipped()) {
      /*
      **	Weapon equipped buildings are ALWAYS ready to launch into another mission if
      **	they are sitting around in guard mode.
      */
      this.IsReadyToCommence = true

      /*
      **	If there is no target available, then search for one.
      */
      if (!Target_Legal(this.TarCom)) {
        const threat = THREAT_NORMAL
        this.Assign_Target(this.Greatest_Threat(threat))
      }

      /*
      **	There is a valid target. Switch into attack mode right away.
      */
      if (Target_Legal(this.TarCom)) {
        this.Assign_Mission(MISSION_ATTACK)
        this.Commence()
        return 1
      }
    } else {
      const Class = BuildingTypes.Raw_Ptr(this.Class)

      /*
      **	This is the very simple state machine that basically does
      **	nothing. This is the mode that non weapon equipped buildings
      **	are normally in.
      */
      const INITIAL_ENTRY = 0
      const IDLE = 1
      switch (this.Status) {
        case INITIAL_ENTRY:
          this.Begin_Mode(BSTATE_IDLE)
          this.Status = IDLE
          break

        case IDLE:
          /*
          **	Special case to break out of guard mode if this is a repair
          **	facility and there is a customer waiting at the grease pit.
          */
          if (Class.Type === STRUCT_REPAIR &&
            this.In_Radio_Contact() &&
            this.Contact_With_Whom()!.Is_Techno() &&
            this.Contact_With_Whom()!.Mission === MISSION_ENTER &&
            this.Distance_Abstract(this.Contact_With_Whom()) < 0x0040 &&
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_TO_MOVE) === RADIO_ROGER) {

            this.Assign_Mission(MISSION_REPAIR)
            return 1
          }
          break

        default:
          break
      }

      if (Class.Type === STRUCT_REPAIR) {
        return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
      } else {
        return MissionControl[this.Mission]!.Normal_Delay() * 3 + Random_Pick(0, 2)
      }
    }
    return MissionControl[this.Mission]!.AA_Delay() + Random_Pick(0, 2)
  }

  /** The building goes up. When this mission is complete, the building will begin normal operation. */
  override Mission_Construction(): number {
    const INITIAL = 0
    const DURING = 1
    switch (this.Status) {
      case INITIAL:
        this.Begin_Mode(BSTATE_CONSTRUCTION)
        this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_BUILDING)
        if (Houses.Raw_Ptr(this.House).IsPlayerControl) {
          Sound_Effect_Voctype_Coordinate_Int_Housestype(VOC_CONSTRUCTION, this.Coord)
        }
        this.Status = DURING
        break

      case DURING:
        if (this.IsReadyToCommence) {
          /*
          **	When construction is complete, then transmit this
          **	to the construction yard so that it can stop its
          **	construction animation.
          */
          this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_COMPLETE) // "I'm finished."
          this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT) // "You're free."
          this.Begin_Mode(BSTATE_IDLE)
          this.Grand_Opening()
          this.Assign_Mission(MISSION_GUARD)
          this.PrimaryFacing.Set(BuildingTypes.Raw_Ptr(this.Class).StartFace)
        }
        break

      default:
        break
    }
    return 1
  }

  /** The building is sold. When this mission is finished, the building will no longer exist. */
  override Mission_Deconstruction(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    /*
    **	Always force repair off.
    */
    this.Repair(0)

    const INITIAL = 0
    const HOLDING = 1
    const DURING = 2
    switch (this.Status) {
      case INITIAL:
        /*
        **	Special check for the repair bay which has the ability to sell
        **	whatever is on it. If there is something on the repair bay, then
        **	it will be sold. If there is nothing on the repair bay, then
        **	the repair bay itself will be sold.
        */
        if ((Class.Type === STRUCT_REPAIR || Class.Type === STRUCT_AIRSTRIP) && this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_TO_MOVE) === RADIO_ROGER && this.Distance_Abstract(this.Contact_With_Whom()) < 0x0080) {
          const tech = this.Contact_With_Whom()!
          this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
          if (this.IsOwnedByPlayer) Speak(VOX_UNIT_SOLD)
          tech.Sell_Back(1)
          this.Assign_Mission(MISSION_GUARD)
          return 1
        }

        /*
        ** Selling off a shipyard or sub pen may cause attached ships
        ** who are repairing themselves to discontinue repairs.
        */
        if (Class.Type === STRUCT_SHIP_YARD || Class.Type === STRUCT_SUB_PEN) {
          for (let index = 0; index < Vessels.Count(); index++) {
            const obj = Vessels.Ptr(index)
            if (!obj.IsInLimbo && obj.House === this.House) {
              if (obj.IsSelfRepairing) {
                if (Distance(this.Center_Coord(), obj.Center_Coord()) < 0x0200) {
                  obj.IsSelfRepairing = false
                  obj.IsToSelfRepair = false
                }
              }
            }
          }
        }

        this.IsReadyToCommence = false
        this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_RUN_AWAY)
        this.Status = HOLDING
        break

      case HOLDING:
        if (!this.IsTethered) {
          /*
          **	The crew will evacuate from the building. The number of crew
          **	members leaving is equal to the unrecovered cost of the building
          **	divided by 100 (the typical cost of a minigunner infantryman).
          */
          if (!Target_Legal(this.ArchiveTarget) || !Rule.IsMCVDeploy || Class.Type !== STRUCT_CONST) {
            let count = this.How_Many_Survivors()
            let engine = false

            while (count) {
              /*
              **	Ensure that the player only gets ONE engineer and not from a captured
              **	construction yard.
              */
              let typ = this.Crew_Type()
              while (typ === INFANTRY_RENOVATOR && engine) {
                typ = this.Crew_Type()
              }
              if (typ === INFANTRY_RENOVATOR) engine = true

              let infantry: InfantryClass | null = null
              if (typ !== INFANTRY_NONE) infantry = InfantryClass.New(typ, HouseTypes.Raw_Ptr(House.Class).House)
              if (infantry !== null) {
                G.ScenarioInit++
                let coord = Coord_Add(this.Center_Coord(), XYP_Coord(0, -12))
                coord = Map.Array[Coord_Cell(coord)]!.Closest_Free_Spot(coord, false)

                if (infantry.Unlimbo(coord, DIR_N)) {
                  if (InfantryTypes.Raw_Ptr(infantry.Class).IsNominal) infantry.IsTechnician = true
                  G.ScenarioInit--
                  infantry.Scatter(0, true)
                  G.ScenarioInit++
                  infantry.Assign_Mission(MISSION_GUARD_AREA)
                } else {
                  infantry.Delete()
                }
                G.ScenarioInit--
              }
              count--
            }
          }

          if (House.IsPlayerControl) {
            Sound_Effect_Voctype_Coordinate_Int_Housestype(VOC_CASHTURN, this.Coord)
          }
          this.Status = DURING
          this.Begin_Mode(BSTATE_CONSTRUCTION)
          this.Detach_All(true)
          this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
          this.IsReadyToCommence = false
          break
        }
        this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_RUN_AWAY)
        break

      case DURING:
        if (this.IsReadyToCommence) {
          House.IsRecalcNeeded = true
          if (this.IsOwnedByPlayer) Speak(VOX_STRUCTURE_SOLD)

          /*
          **	Construction yards that deconstruct, really just revert back
          **	to an MCV.
          */
          if (Target_Legal(this.ArchiveTarget) && Class.Type === STRUCT_CONST && House.IsHuman && this.Strength > 0) {
            G.ScenarioInit++
            const unit = UnitClass.New(UNIT_MCV, HouseTypes.Raw_Ptr(House.Class).House)
            G.ScenarioInit--
            if (unit !== null) {
              /*
              **	Unlimbo the MCV onto the map. The MCV should start in the same
              **	health condition that the construction yard was in.
              */
              const ratio = this.Health_Ratio()
              const arch = this.ArchiveTarget
              const place = Coord_Snap(Adjacent_Coord(this.Coord, Dir_Facing(DIR_SE)))

              this.Delete()

              if (unit.Unlimbo(place, DIR_SW)) {
                unit.Strength = Int_Times_Fixed(unit.Class_Of().MaxStrength, ratio)

                /*
                **	Lift the move destination from the building and assign
                **	it to the unit.
                */
                if (Target_Legal(arch)) {
                  unit.Assign_Destination(arch)
                  unit.Assign_Mission(MISSION_MOVE)
                }
              } else {
                /*
                **	If, for some strange reason, the MCV could not be placed on the
                **	map, then the original wants to give the player some money to compensate.
                **	It asks the deleted building for its house, and dies on that. Here nobody gets anything.
                */
              }
            } else {
              House.Refund_Money(this.Refund_Amount())
              this.Delete()
            }
          } else {
            /*
            ** Selling off a gap generator will cause the cells it affects
            ** to stop being jammed.
            */
            if (Class.Type === STRUCT_GAP) {
              this.Remove_Gap_Effect()
            }

            /*
            **	A sold building still counts as a kill, but it just isn't directly
            **	attributed to the enemy.
            */
            this.WhoLastHurtMe = HOUSE_NONE
            this.Record_The_Kill(null)

            /*
            **	The player gets part of the money back for the sell.
            */
            House.Refund_Money(this.Refund_Amount())
            House.Stole(-this.Refund_Amount())
            this.Limbo()

            /*
            **	Finally, delete the building from the game.
            */
            this.Delete()
          }
        }
        break

      default:
        break
    }
    return 1
  }

  /** Attacks the target with the weapon of the building. */
  override Mission_Attack(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    if (Class.Type === STRUCT_SAM) {
      switch (this.Status) {
        /*
        **	This is the target tracking state of the launcher. It will rotate
        **	to face the current TarCom of the launcher.
        */
        case SAM_READY:
          if ((Class.IsPowered && House.Power_Fraction() < fixed(1)) || this.IsJammed) {
            return 1
          }
          if (!Target_Legal(this.TarCom) || !Is_Target_Aircraft(this.TarCom) || As_Aircraft(this.TarCom)!.Height === 0) {
            this.Assign_Target(TARGET_NONE)
            this.Status = SAM_READY
            this.Assign_Mission(MISSION_GUARD)
            this.Commence()
            return 1
          } else {
            if (!this.PrimaryFacing.Is_Rotating()) {
              const facing = this.Direction_Target(this.TarCom)
              if (this.PrimaryFacing.Difference(facing)) {
                this.PrimaryFacing.Set_Desired(facing)
              } else {
                this.Status = SAM_FIRING
              }
            }
          }
          return 1

        /*
        **	The launcher is in the process of firing.
        */
        case SAM_FIRING:
          if (!Target_Legal(this.TarCom) || !Is_Target_Aircraft(this.TarCom) || As_Aircraft(this.TarCom)!.Height === 0) {
            this.Assign_Target(TARGET_NONE)
            this.Status = SAM_READY
          } else {
            const error = this.Can_Fire(this.TarCom, 0)
            if (error === FIRE_ILLEGAL || error === FIRE_CANT || error === FIRE_RANGE) {
              this.Assign_Target(TARGET_NONE)
              this.Status = SAM_READY
            } else {
              if (error === FIRE_FACING) {
                this.Status = SAM_READY
              } else {
                if (error === FIRE_OK) {
                  this.Fire_At(this.TarCom, 0)
                  this.Fire_At(this.TarCom, 1)
                  this.Status = SAM_READY
                }
              }
            }
          }
          return 1

        default:
          break
      }
      return MissionControl[this.Mission]!.AA_Delay() + Random_Pick(0, 2)
    }

    if (!Target_Legal(this.TarCom)) {
      this.Assign_Target(TARGET_NONE)
      this.Assign_Mission(MISSION_GUARD)
      this.Commence()
      return 1
    }

    const primary = this.What_Weapon_Should_I_Use(this.TarCom)
    this.IsReadyToCommence = true
    switch (this.Can_Fire(this.TarCom, primary)) {
      case FIRE_ILLEGAL:
      case FIRE_CANT:
      case FIRE_RANGE:
      case FIRE_AMMO:
        this.Assign_Target(TARGET_NONE)
        this.Assign_Mission(MISSION_GUARD)
        this.Commence()
        break

      case FIRE_FACING:
        this.PrimaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
        return 2

      case FIRE_REARM:
        this.PrimaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
        return this.Arm.Value()

      case FIRE_BUSY:
        return 1

      case FIRE_CLOAKED:
        this.Do_Uncloak()
        break

      case FIRE_OK:
        this.Fire_At(this.TarCom, primary)
        return 1

      default:
        break
    }
    this.PrimaryFacing.Set_Desired(this.Direction_Target(this.TarCom))
    return 1
  }

  /** The refinery unloads the harvester. */
  override Mission_Harvest(): number {
    const INITIAL = 0 // Dock the Tiberium cannister.
    const WAIT_FOR_DOCK = 1 // Waiting for docking to complete.
    const MIDDLE = 2 // Offload "bails" of tiberium.
    const WAIT_FOR_UNDOCK = 3 // Waiting for undocking to complete.
    switch (this.Status) {
      case INITIAL:
        this.Status = WAIT_FOR_DOCK
        break

      case WAIT_FOR_DOCK:
        if (this.IsReadyToCommence) {
          this.IsReadyToCommence = false
          this.Status = MIDDLE
        }
        break

      case MIDDLE:
        if (this.IsReadyToCommence) {
          this.IsReadyToCommence = false

          /*
          **	Force any bib squatters to scatter.
          */
          Map.Array[Adjacent_Cell(Coord_Cell(this.Center_Coord()), Dir_Facing(DIR_S))]!.Incoming(0, true, true)

          const techno = this.Cargo.Attached_Object()
          if (techno !== null) {
            const bail = techno.Offload_Tiberium_Bail()

            if (bail) {
              Houses.Raw_Ptr(this.House).Harvested(bail)
              if (techno.Tiberium_Load() > fixed(0)) {
                return 1
              }
            }
          }
          this.Status = WAIT_FOR_UNDOCK
        }
        break

      case WAIT_FOR_UNDOCK:
        if (this.IsReadyToCommence) {
          /*
          **	Detach harvester and go back into idle state.
          */
          this.Assign_Mission(MISSION_GUARD)
        }
        break

      default:
        break
    }
    return 1
  }

  /**
   * The building is active in some sort of repair or construction mode. The construction yard will animate. The repair
   * facility will repair anything that it docked on it.
   */
  override Mission_Repair(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    if (Class.Type === STRUCT_CONST) {
      const INITIAL = 0
      const DURING = 1
      switch (this.Status) {
        case INITIAL:
          this.Begin_Mode(BSTATE_ACTIVE)
          this.Status = DURING
          break

        case DURING:
          if (!this.In_Radio_Contact()) {
            this.Assign_Mission(MISSION_GUARD)
          }
          break

        default:
          break
      }
      return 1
    }

    if (Class.Type === STRUCT_REPAIR) {
      const INITIAL = 0
      const IDLE = 1
      const DURING = 2
      switch (this.Status) {
        case INITIAL: {
          if (!this.In_Radio_Contact()) {
            this.Begin_Mode(BSTATE_IDLE)
            this.Assign_Mission(MISSION_GUARD)
            return 1
          }
          this.IsReadyToCommence = false
          let distance = 0x10
          const tech = this.Contact_With_Whom()!

          /*
          ** BG: If the unit to repair is an aircraft, and the aircraft is
          ** fixed-wing, and it's landed, be much more liberal with the
          ** distance check.  Fixed-wing aircraft are very inaccurate with
          ** their landings.
          */
          if (tech.What_Am_I() === RTTI_AIRCRAFT) {
            if (AircraftTypes.Raw_Ptr((tech as AircraftClass).Class).IsFixedWing &&
              tech.In_Which_Layer() === LAYER_GROUND) {
              distance = 0x80
            }
          }
          if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_TO_MOVE) === RADIO_ROGER && this.Distance_Abstract(this.Contact_With_Whom()) < distance) {
            this.Status = IDLE
            return (TICKS_PER_SECOND / 4) | 0
          }
          break
        }

        case IDLE:
          if (!this.In_Radio_Contact()) {
            this.Assign_Mission(MISSION_GUARD)
            return 1
          }

          if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_TO_MOVE) === RADIO_ROGER) {
            const radio = this.Contact_With_Whom()!

            if ((radio.Health_Ratio() < Rule.ConditionGreen ||
              (radio.What_Am_I() === RTTI_UNIT && UnitTypes.Raw_Ptr((radio as UnitClass).Class).Type === UNIT_MINELAYER)) &&
              this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_REPAIR) === RADIO_ROGER) {

              /*
              **	If the object over the repair bay is marked as useless, then
              **	sell it back to get some money.
              */
              if (radio.IsUseless) {
                if (!Houses.Raw_Ptr(radio.House).IsHuman) {
                  radio.Sell_Back(1)
                }
                this.Status = INITIAL
                this.IsReadyToCommence = true
              } else {
                if (this.IsOwnedByPlayer) Speak(VOX_REPAIRING)
                this.Status = DURING
                this.Begin_Mode(BSTATE_ACTIVE)
                this.IsReadyToCommence = false
              }
            }
          }
          break

        case DURING:
          if (!this.In_Radio_Contact()) {
            this.Begin_Mode(BSTATE_IDLE)
            this.Status = IDLE
            return 1
          }

          /*
          **	Check to see if the repair light blink has completed and the attached
          **	unit is not doing something else. If these conditions are favorable,
          **	the repair can proceed another step.
          */
          if (this.IsReadyToCommence && this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_TO_MOVE) === RADIO_ROGER) {
            this.IsReadyToCommence = false

            /*
            **	Tell the attached unit to repair one step. It will respond with how
            **	it fared.
            */
            switch (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_REPAIR)) {
              /*
              **	The repair step proceeded smoothly. Proceed normally with the
              **	repair process.
              */
              case RADIO_ROGER:
                break

              /*
              **	The repair operation was aborted because of some reason. Presume
              **	that the reason is because of low cash.
              */
              case RADIO_CANT:
                if (this.IsOwnedByPlayer) Speak(VOX_NO_CASH)
                this.Begin_Mode(BSTATE_IDLE)
                this.Status = IDLE
                break

              /*
              **	The repair step resulted in a completely repaired unit.
              */
              case RADIO_ALL_DONE:
                if (this.IsOwnedByPlayer) Speak(VOX_UNIT_REPAIRED)
                this.Begin_Mode(BSTATE_IDLE)
                this.Status = IDLE
                break

              /*
              **	The repair step could not be completed because this unit is already
              **	at full strength.
              */
              case RADIO_NEGATIVE:
              default:
                this.Begin_Mode(BSTATE_IDLE)
                this.Status = IDLE
                break
            }
          }
          return 1

        default:
          break
      }
      return MissionControl[this.Mission]!.Normal_Delay()
    }

    if (Class.Type === STRUCT_HELIPAD || Class.Type === STRUCT_AIRSTRIP) {
      const INITIAL = 0
      const DURING = 1
      switch (this.Status) {
        case INITIAL:
          if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_TO_MOVE) === RADIO_ROGER && this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_PREPARED) === RADIO_NEGATIVE) {
            this.Begin_Mode(BSTATE_ACTIVE)
            this.Contact_With_Whom()!.Assign_Mission(MISSION_SLEEP)
            this.Status = DURING
            return 1
          }
          this.Assign_Mission(MISSION_GUARD)
          break

        case DURING:
          if (this.IsReadyToCommence) {
            if (!this.In_Radio_Contact() || this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_NEED_TO_MOVE) === RADIO_NEGATIVE) {
              this.Assign_Mission(MISSION_GUARD)
              return 1
            }

            if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_PREPARED) === RADIO_ROGER) {
              this.Contact_With_Whom()!.Assign_Mission(MISSION_GUARD)
              this.Assign_Mission(MISSION_GUARD)
              return 1
            }

            if (this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_RELOAD) !== RADIO_ROGER) {
              this.Assign_Mission(MISSION_GUARD)
              this.Contact_With_Whom()!.Assign_Mission(MISSION_GUARD)
              return 1
            } else {
              let pfrac = Saturate(House.Power_Fraction(), fixed(1))
              if (pfrac < _1_2) pfrac = _1_2
              const time = Int_Times_Fixed(TICKS_PER_MINUTE, Fixed_Times(Inverse(pfrac), Rule.ReloadRate))
              this.IsReadyToCommence = false
              return time
            }
          }
          break

        default:
          break
      }
      return 3
    }
    return TICKS_PER_SECOND
  }

  /** The advanced tech center launches its satellite, and the missile silo its nuclear missile. */
  override Mission_Missile(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    if (Class.Type === STRUCT_ADVANCED_TECH) {
      const DOOR_OPENING = 0
      const LAUNCH_UP = 1

      switch (this.Status) {
        /*
        ** The initial case is responsible for starting the door
        ** opening on the building, the missile rising, and smoke broiling.
        */
        case DOOR_OPENING: {
          const door = Coord_Move(this.Center_Coord(), 0xC0, 0x30)
          const sput = AnimClass.New(ANIM_SPUTDOOR, door)
          if (sput !== null) {
            this.IsReadyToCommence = false
            this.Status = LAUNCH_UP
            this.AnimToTrack = sput.As_Target()
          }
        }
        // Fall into next case.

        /*
        ** Once the smoke has been going for a little while this
        ** actually handles launching the missile into the air.
        */
        case LAUNCH_UP: {
          const sput = As_Animation(this.AnimToTrack)
          if (sput !== null) {
            if (sput.Stage.Fetch_Stage() >= 19) {
              const center = Coord_Cell(this.Center_Coord())
              const cell = XY_Cell(Cell_X(center), 1)
              const targ = As_Target_Cell(cell)

              let bullet = BulletClass.New(BULLET_GPS_SATELLITE, targ, this, 200, WARHEAD_FIRE, MPH_ROCKET)
              if (bullet !== null) {
                const launch = Coord_Move(this.Center_Coord(), 0xC0, 0x30)
                if (!bullet.Unlimbo(launch, DIR_N)) {
                  bullet.Delete()
                  bullet = null
                }
              }

              if (bullet !== null) {
                this.Assign_Mission(MISSION_GUARD)
              }
            }
          }
          return 1
        }
      }
    }

    if (Class.Type === STRUCT_MSLO) {
      const INITIAL = 0
      const DOOR_OPENING = 1
      const LAUNCH_UP = 2
      const LAUNCH_DOWN = 3
      const DONE_LAUNCH = 4

      switch (this.Status) {
        /*
        ** The initial case is responsible for starting the door
        ** opening on the building.
        */
        case INITIAL:
          this.IsReadyToCommence = false
          this.Begin_Mode(BSTATE_ACTIVE) // open the door
          this.Status = DOOR_OPENING
          return 1

        /*
        ** This polls for the case when the door is actually open and
        ** then kicks off the missile smoke.
        */
        case DOOR_OPENING:
          if (this.IsReadyToCommence) {
            this.Begin_Mode(BSTATE_AUX1) // hold the door open
            this.Status = LAUNCH_UP
            return 14
          }
          return 1

        /*
        ** Once the smoke has been going for a little while this
        ** actually handles launching the missile into the air.
        */
        case LAUNCH_UP: {
          const center = Coord_Cell(this.Center_Coord())
          const cell = XY_Cell(Cell_X(center), 1)
          const targ = As_Target_Cell(cell)
          let bullet = BulletClass.New(BULLET_NUKE_UP, targ, this, 200, WARHEAD_HE, MPH_VERY_FAST)
          if (bullet !== null) {
            const launch = Coord_Move(this.Center_Coord(), 28, 0xA0)
            if (!bullet.Unlimbo(launch, DIR_N)) {
              bullet.Delete()
              bullet = null
            }
          }

          if (bullet !== null) {
            Speak(VOX_ABOMB_LAUNCH)
            this.Status = LAUNCH_DOWN
            /*
            ** Hack: If it's the artificial nukes, don't let the bullets come down (as
            ** they're the only ones that blow up).  We know it's artificial if you're
            ** at tech level 10 or below, because you can't build the nuclear silo until
            ** tech level 15 or so.
            */
            if (House.Control.TechLevel <= 10) {
              return 6
            }
            bullet = BulletClass.New(BULLET_NUKE_DOWN, As_Target_Cell(House.NukeDest), this, 200, WARHEAD_NUKE, MPH_VERY_FAST)
            if (bullet !== null) {
              let celly = Cell_Y(House.NukeDest)
              celly -= 64
              if (celly < 1) celly = 1
              const start = Cell_Coord(XY_Cell(Cell_X(House.NukeDest), celly))
              if (!bullet.Unlimbo(start, DIR_S)) {
                bullet.Delete()
              }
            }
            return 8 * TICKS_PER_SECOND
          }
          return 1
        }

        /*
        ** Once the missile is in the air, this handles waiting for
        ** the missile to be off the screen and then launching one down
        ** over the target.
        */
        case LAUNCH_DOWN:
          this.Begin_Mode(BSTATE_AUX2) // start the door closing

          this.Status = DONE_LAUNCH
          return 6

        /*
        ** Once the missile is done launching this handles allowing
        ** the building to sit there with its door closed.
        */
        case DONE_LAUNCH:
          this.Begin_Mode(BSTATE_IDLE) // keep the door closed.
          this.Assign_Mission(MISSION_GUARD)
          return 60
      }
    }
    return MissionControl[this.Mission]!.Normal_Delay()
  }

  /**
   * Reveals the building to the house. A player owned building that hasn't been revealed is in a state of pseudo-limbo: it
   * cannot be used for any of its special abilities even though it exists on the map for all other purposes.
   */
  override Revealed(house: HouseClass | null): boolean {
    if (super.Revealed(house)) {
      const House = Houses.Raw_Ptr(this.House)

      if (!G.ScenarioInit) {
        House.JustBuiltStructure = BuildingTypes.Raw_Ptr(this.Class).Type
        House.IsBuiltSomething = true
      }
      House.IsRecalcNeeded = true

      /*
      **	Perform any grand opening here so that in the scenarios where a player
      **	owned house is not yet revealed, it won't be reflected in the sidebar
      **	selection icons.
      */
      if (!this.In_Radio_Contact() && House.IsHuman && this.Mission !== MISSION_CONSTRUCTION) {
        this.Grand_Opening()
      } else {
        if (!this.In_Radio_Contact() && !House.IsHuman && house === House && this.Mission !== MISSION_CONSTRUCTION) {
          this.Grand_Opening()
        }
      }

      return true
    }
    return false
  }

  /**
   * Assigns an appropriate mission. If ScenarioInit is set, then this must be an initial building. Start such buildings in
   * idle state. Another building is being placed during game play and thus it must start in the "construction" mission.
   */
  override Enter_Idle_Mode(initial: boolean = false): void {
    let mission = MISSION_GUARD

    if (!initial || G.ScenarioInit) {
      this.Begin_Mode(BSTATE_IDLE)
      mission = MISSION_GUARD
    } else {
      this.Begin_Mode(BSTATE_CONSTRUCTION)
      mission = MISSION_CONSTRUCTION
    }
    this.Assign_Mission(mission)
  }

  /** The number of "full" pips to display for the building. */
  override Pip_Count(): number {
    return Int_Times_Fixed(BuildingTypes.Raw_Ptr(this.Class).Max_Pips(), Houses.Raw_Ptr(this.House).Tiberium_Fraction())
  }

  override Death_Announcement(source: TechnoClass | null = null): void {
    if (source !== null && Houses.Raw_Ptr(this.House).IsPlayerControl) {
      Speak(VOX_STRUCTURE_DESTROYED)
    }
  }

  /** The facing of the turret, or the direction to the target for a building that has a weapon without a turret (e.g., guard tower). */
  override Fire_Direction(): number {
    if (BuildingTypes.Raw_Ptr(this.Class).IsTurretEquipped) {
      return this.PrimaryFacing.Current()
    }
    return this.Direction_Target(this.TarCom)
  }

  override Remap_Table(): unknown {
    return Houses.Raw_Ptr(this.House).Remap_Table(this.Flasher.IsBlushing, BuildingTypes.Raw_Ptr(this.Class).Remap)
  }

  /** The weapon's factory lets a vehicle out: it opens its door, clears the way, and closes the door again. */
  override Mission_Unload(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if (Class.Type === STRUCT_WEAP) {
      const House = Houses.Raw_Ptr(this.House)
      const cell = Coord_Cell(this.Coord) + Class.ExitList![0]!
      const coord = Cell_Coord(cell)
      const cellptr = Map.Array[cell]!
      const INITIAL = 0
      const CLEAR_BIB = 1
      const OPEN = 2
      const LEAVE = 3
      const CLOSE = 4
      const DOOR_STAGES = 5
      const DOOR_RATE = 8
      let unit: UnitClass | null
      switch (this.Status) {
        /*
        **	Start the door opening.
        */
        case INITIAL:
          unit = this.Contact_With_Whom() as UnitClass | null
          if (unit !== null) {
            unit.Assign_Mission(MISSION_GUARD)
            unit.Commence()
          }
          this.Door.Open_Door(DOOR_RATE, DOOR_STAGES)
          this.Status = CLEAR_BIB
          break

        /*
        **	Now that the occupants can peek out the door, they will tell
        **	everyone that could be blocking the way, that they should
        **	scatter away.
        */
        case CLEAR_BIB:
          if (cellptr.Cell_Techno() !== null) {
            cellptr.Incoming(0, true, true)

            /*
            **	Scatter everything around the weapon's factory door.
            */
            for (let f = FACING_FIRST; f < FACING_COUNT; f++) {
              const cptr = cellptr.Adjacent_Cell(f)
              if (cptr.Cell_Building() === null) {
                cptr.Incoming(coord, true, true)
              }
            }
          } else {
            this.Status = OPEN
          }
          break

        /*
        **	When the door is finally open and the way is clear, tell the
        **	unit to drive out.
        */
        case OPEN:
          if (this.Door.Is_Door_Open()) {
            unit = this.Contact_With_Whom() as UnitClass | null
            if (unit !== null) {
              unit.Assign_Mission(MISSION_MOVE)

              if (House.IQ >= Rule.IQGuardArea) {
                unit.Assign_Mission(MISSION_GUARD_AREA)
                unit.ArchiveTarget = As_Target_Cell(House.Where_To_Go(unit))
              }
              unit.Force_Track(OUT_OF_WEAPON_FACTORY, coord)
              unit.Set_Speed(128)
              this.Status = LEAVE
            } else {
              this.Door.Close_Door(DOOR_RATE, DOOR_STAGES)
              this.Status = CLOSE
            }
          }
          break

        /*
        **	Wait until the unit has completely left the building.
        */
        case LEAVE:
          if (!this.IsTethered) {
            this.Door.Close_Door(DOOR_RATE, DOOR_STAGES)
            this.Status = CLOSE
          }
          break

        /*
        **	Wait while the door closes.
        */
        case CLOSE:
          if (this.Door.Is_Door_Closed()) {
            this.Enter_Idle_Mode()
          }
          break

        default:
          break
      }
      return MissionControl[this.Mission]!.Normal_Delay() + Random_Pick(0, 2)
    }

    this.Assign_Mission(MISSION_GUARD)
    return 1
  }

  /** The current power output, adjusted according to the damage level of the building. */
  Power_Output(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if (Class.Power) {
      return Int_Times_Fixed(Class.Power, fixed(this.LastStrength, Class.MaxStrength))
    }
    return 0
  }

  /** Called when the target is about to be removed from the game. */
  override Detach_Target_Bool(target: number, all: boolean = true): void {
    super.Detach_Target_Bool(target, all)
    if (target === this.WhomToRepay) {
      this.WhomToRepay = TARGET_NONE
    }
    if (target === this.AnimToTrack) {
      this.AnimToTrack = TARGET_NONE
    }
  }

  /**
   * The infantry type that this building will generate as a survivor. Very cheap buildings (such as the silo) give a
   * technician, since minigunners would be overkill -- the player could use this loophole to gain an advantage.
   */
  override Crew_Type(): number {
    switch (BuildingTypes.Raw_Ptr(this.Class).Type) {
      case STRUCT_STORAGE:
        if (Percent_Chance(50)) {
          return INFANTRY_C1
        } else {
          return INFANTRY_C7
        }

      case STRUCT_CONST:
        if (!this.IsCaptured && Houses.Raw_Ptr(this.House).IsHuman && Percent_Chance(25)) {
          return INFANTRY_RENOVATOR
        }
        break

      case STRUCT_KENNEL:
        if (Percent_Chance(50)) {
          return INFANTRY_DOG
        } else {
          return INFANTRY_NONE
        }

      case STRUCT_TENT:
      case STRUCT_BARRACKS:
        return INFANTRY_E1

      default:
        break
    }
    return super.Crew_Type()
  }

  /** The building is about to be destroyed or captured. Any production it may be doing must be abandoned. */
  override Detach_All(all: boolean = true): void {
    const Class = BuildingTypes.Raw_Ptr(this.Class)

    /*
    **	If it is producing something, then it must be abandoned.
    */
    if (this.Factory !== -1) {
      Factories.Raw_Ptr(this.Factory).Abandon()
      Factories.Deref(this.Factory)?.Delete()
      this.Factory = -1
    }

    /*
    ** If the owner HouseClass is building something, and this building can
    ** build that thing, we may be the last building for that house that can
    ** build that thing; if so, abandon production of it.
    */
    const House = Houses.Deref(this.House)
    if (House !== null) {
      const factory = House.Fetch_Factory(Class.ToBuild)

      /*
      **	If a factory was found, then temporarily disable this building and then
      **	determine if any object that is being produced can still be produced. If
      **	not, then the object being produced must be abandoned.
      */
      if (factory !== null) {
        const object = factory.Get_Object()
        this.IsInLimbo = true
        if (object !== null && object.Techno_Type_Class()!.Who_Can_Build_Me(true, false, HouseTypes.Raw_Ptr(House.Class).House) === null) {
          House.Abandon_Production(Class.ToBuild)
        }
        this.IsInLimbo = false
      }
    }

    super.Detach_All(all)
  }

  /** Clears the way for the building `techno`: friendly units are told to scatter, enemy units are attacked. Returns whether something blocks. */
  Flush_For_Placement(techno: TechnoClass | null, cell: number): boolean {
    if (techno !== null) {
      return (techno.Class_Of() as BuildingTypeClass).Flush_For_Placement(cell, Houses.Raw_Ptr(this.House))
    }
    return false
  }

  /** Finds a nearby (adjacent) cell that is clear enough for the object to enter. Returns 0 if there is none. */
  override Find_Exit_Cell(techno: TechnoClass): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const origin = Coord_Cell(this.Coord)

    const ptr = Class.ExitList
    if (ptr !== null) {
      for (let index = 0; ptr[index] !== REFRESH_EOL; index++) {
        const cell = origin + ptr[index]!
        if (Map.In_Radar(cell) && techno.Can_Enter_Cell(cell) === MOVE_OK) {
          return cell
        }
      }
    } else {
      let y1 = -1
      const y2 = Class.Height()
      let x1: number
      for (x1 = -1; x1 <= Class.Width(); x1++) {
        let cell = origin + x1 + (y1 * MAP_CELL_W)
        if (Map.In_Radar(cell) && techno.Can_Enter_Cell(cell) === MOVE_OK) {
          return cell
        }
        cell = origin + x1 + (y2 * MAP_CELL_W)
        if (Map.In_Radar(cell) && techno.Can_Enter_Cell(cell) === MOVE_OK) {
          return cell
        }
      }

      x1 = -1
      const x2 = Class.Width()
      for (y1 = -1; y1 <= Class.Height(); y1++) {
        let cell = origin + (y1 * MAP_CELL_W) + x1
        if (Map.In_Radar(cell) && techno.Can_Enter_Cell(cell) === MOVE_OK) {
          return cell
        }
        cell = origin + (y1 * MAP_CELL_W) + x2
        if (Map.In_Radar(cell) && techno.Can_Enter_Cell(cell) === MOVE_OK) {
          return cell
        }
      }
    }
    return 0
  }

  /** Only the construction yard can be moved, by undeploying back into a MCV. */
  override Can_Player_Move(): boolean {
    return BuildingTypes.Raw_Ptr(this.Class).Type === STRUCT_CONST
  }

  /** Where an object that leaves the building should be created. */
  override Exit_Coord(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if (Class.ExitCoordinate) {
      return Coord_Add(this.Coord, Class.ExitCoordinate)
    }
    return super.Exit_Coord()
  }

  /** The cell that a landing aircraft should fly over at this check point. */
  Check_Point(cp: number): number {
    let xoffset = 6 // Downwind offset.
    let yoffset = 5 // Crosswind offset.
    const cell = Coord_Cell(this.Center_Coord())

    switch (cp) {
      case CHECK_STACK:
        xoffset = 0
        break

      case CHECK_CROSSWIND:
        yoffset = 0
        break

      case CHECK_DOWNWIND:
      default:
        break
    }

    if ((Cell_X(cell) - Map.MapCellX) > ((Map.MapCellWidth / 2) | 0)) {
      xoffset = -xoffset
    }

    if ((Cell_Y(cell) - Map.MapCellY) > ((Map.MapCellHeight / 2) | 0)) {
      yoffset = -yoffset
    }

    return XY_Cell(Cell_X(cell) + xoffset, Cell_Y(cell) + yoffset)
  }

  /** Called when a radar facility is captured or destroyed. Sets which houses still spy on one of this house. */
  Update_Radar_Spied(): void {
    const House = Houses.Raw_Ptr(this.House)
    House.RadarSpied = 0
    for (let index = 0; index < Buildings.Count(); index++) {
      const obj = Buildings.Ptr(index)
      if (!obj.IsInLimbo && obj.House === this.House) {
        if (BuildingTypes.Raw_Ptr(obj.Class).Type === STRUCT_RADAR) {
          House.RadarSpied |= obj.SpiedBy
        }
      }
    }
    Map.Flag_To_Redraw(true)
  }

  /**
   * Creates the buildings of a mission. INI entry format:
   *
   *     Housename, Typename, Strength, Cell, Facing, Triggername, Sellable, Rebuild
   */
  static Read_INI(ini: CCINIClass): void {
    const len = ini.Entry_Count(BuildingClass.INI_Name())
    for (let index = 0; index < len; index++) {
      const entry = ini.Get_Entry(BuildingClass.INI_Name(), index)

      /*
      **	Get a building entry. As strtok does, this passes over empty tokens.
      */
      const tokens = ini.Get_String(BuildingClass.INI_Name(), entry, null, 128).split(',').filter((token) => token !== '')

      /*
      **	1st token: house name.
      */
      const bhouse = HouseTypeClass.From_Name(tokens[0] ?? '')

      /*
      **	2nd token: building name.
      */
      const classid = BuildingTypeClass.From_Name(tokens[1] ?? '')

      if (bhouse !== HOUSE_NONE && classid !== STRUCT_NONE) {
        /*
        **	3rd token: strength.
        */
        let strength = atoi(tokens[2])

        /*
        **	4th token: cell #.
        */
        const cell = (atoi(tokens[3]) << 16) >> 16

        /*
        **	5th token: facing.
        */
        const facing = atoi(tokens[4]) & 0xFF

        /*
        **	6th token: triggername (can be missing).
        */
        const trigname = tokens[5] ?? ''

        const sellable = atoi(tokens[6]) !== 0
        const rebuild = atoi(tokens[7]) !== 0

        const b = BuildingClass.New(classid, bhouse)
        if (b !== null) {
          const tp = TriggerTypeClass.From_Name(trigname)
          if (tp !== null) {
            const tt = Find_Or_Make(tp)
            if (tt !== null) {
              tt.AttachCount++
              b.Trigger = Triggers.ID(tt)
            }
          }
          b.IsAllowedToSell = sellable
          b.IsToRebuild = rebuild
          b.IsToRepair = rebuild || BuildingTypes.Raw_Ptr(b.Class).Type === STRUCT_CONST

          if (b.Unlimbo(Cell_Coord(cell), facing)) {
            const MaxStrength = BuildingTypes.Raw_Ptr(b.Class).MaxStrength
            strength = Math.min(strength, 0x100)
            strength = Int_Times_Fixed(MaxStrength, fixed(strength, 256))
            b.Strength = strength
            if (b.Strength > MaxStrength - 3) b.Strength = MaxStrength
            b.IsALemon = false
          } else {
            /*
            **	If the building could not be unlimboed on the map, then this indicates
            **	a serious error. Delete the building.
            */
            b.Delete()
          }
        }
      }
    }
  }

  /** The place to fire upon (or to walk onto). Usually, it is somewhere near the foundation of the building. */
  override Target_Coord(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const coord = this.Center_Coord()

    if (Class.FoundationFace !== FACING_NONE) {
      return Adjacent_Coord(coord, Class.FoundationFace)
    }
    return coord
  }

  /** Production of a building that the computer controls: lets out what is finished, and starts the next. */
  Factory_AI(): void {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    /*
    **	Handle any production tied to this building. Only computer controlled buildings have
    **	production attached to the building itself. The player uses the sidebar interface for
    **	all production control.
    */
    if (this.Factory !== -1 && Factories.Raw_Ptr(this.Factory).Has_Completed() && this.PlacementDelay.Value() === 0) {
      const product = Factories.Raw_Ptr(this.Factory).Get_Object()

      switch (this.Exit_Object(product)) {
        /*
        **	If the object could not leave the factory, then either request
        **	a transport, place the (what must be a) building using another method, or
        **	abort the production and refund money.
        */
        case 0:
          Factories.Raw_Ptr(this.Factory).Abandon()
          Factories.Deref(this.Factory)?.Delete()
          this.Factory = -1
          break

        /*
        **	Exiting this building is prevented by some temporary blockage. Wait
        **	a bit before trying again.
        */
        case 1:
          this.PlacementDelay.Set(TICKS_PER_SECOND * 3)
          break

        /*
        **	The object was successfully sent from this factory. Inform the house
        **	tracking logic that the requested object has been produced.
        */
        case 2:
          switch (product!.What_Am_I()) {
            case RTTI_VESSEL:
              House.JustBuiltVessel = VesselTypes.Raw_Ptr((product as VesselClass).Class).Type
              House.IsBuiltSomething = true
              break

            case RTTI_UNIT:
              House.JustBuiltUnit = UnitTypes.Raw_Ptr((product as UnitClass).Class).Type
              House.IsBuiltSomething = true
              break

            case RTTI_INFANTRY:
              House.JustBuiltInfantry = InfantryTypes.Raw_Ptr((product as InfantryClass).Class).Type
              House.IsBuiltSomething = true
              break

            case RTTI_BUILDING:
              House.JustBuiltStructure = BuildingTypes.Raw_Ptr((product as BuildingClass).Class).Type
              House.IsBuiltSomething = true
              break

            case RTTI_AIRCRAFT:
              House.JustBuiltAircraft = AircraftTypes.Raw_Ptr((product as AircraftClass).Class).Type
              House.IsBuiltSomething = true
              break

            default:
              break
          }
          Factories.Raw_Ptr(this.Factory).Completed()
          Factories.Deref(this.Factory)?.Delete()
          this.Factory = -1
          break

        default:
          break
      }
    }

    /*
    **	Pick something to create for this factory.
    */
    if (House.IsStarted && this.Mission !== MISSION_CONSTRUCTION && this.Mission !== MISSION_DECONSTRUCTION) {
      /*
      **	Buildings that produce other objects have special factory logic handled here.
      */
      if (Class.ToBuild !== RTTI_NONE) {
        if (this.Factory !== -1) {
          /*
          **	If production has halted, then just abort production and make the
          **	funds available for something else.
          */
          if (this.PlacementDelay.Value() === 0 && !Factories.Raw_Ptr(this.Factory).Is_Building()) {
            Factories.Raw_Ptr(this.Factory).Abandon()
            Factories.Deref(this.Factory)?.Delete()
            this.Factory = -1
          }
        } else {
          /*
          **	Only look to start production if there is at least a small amount of
          **	money available. In cases where there is no practical money left, then
          **	production can never complete -- don't bother starting it.
          */
          if (House.IsStarted && House.Available_Money() > 10) {
            const techno = House.Suggest_New_Object(Class.ToBuild, Class.Type === STRUCT_KENNEL)

            /*
            **	If a suitable object type was selected for production, then start
            **	producing it now.
            */
            if (techno !== null) {
              const factory = FactoryClass.New()
              this.Factory = Factories.ID(factory)
              if (factory !== null) {
                if (!factory.Set_Technotype_House(techno, House)) {
                  factory.Delete()
                  this.Factory = -1
                } else {
                  House.Production_Begun(factory.Get_Object())
                  factory.Start()
                }
              }
            }
          }
        }
      }
    }
  }

  /** Turns the turret toward its desired facing. */
  Rotation_AI(): void {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if (Class.IsTurretEquipped &&
      this.Mission !== MISSION_CONSTRUCTION &&
      this.Mission !== MISSION_DECONSTRUCTION &&
      (!Class.IsPowered || Houses.Raw_Ptr(this.House).Power_Fraction() >= fixed(1))) {

      /*
      **	Rotate turret to match desired facing.
      */
      if (this.PrimaryFacing.Is_Rotating()) {
        if (this.PrimaryFacing.Rotation_Adjust(Class.ROT)) {
          this.Mark(MARK_CHANGE)
        }
      }
    }
  }

  /** The tesla coil charges up while it has a target and its house has enough power. */
  Charging_AI(): void {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if (Class.PrimaryWeapon !== null && Class.PrimaryWeapon.IsElectric && this.BState !== BSTATE_CONSTRUCTION) {
      if (Target_Legal(this.TarCom) && Houses.Raw_Ptr(this.House).Power_Fraction() >= fixed(1)) {
        if (!this.IsCharged) {
          if (this.IsCharging) {
            this.Mark(MARK_CHANGE)
            if (this.Stage.Fetch_Stage() >= 9) {
              this.IsCharged = true
              this.IsCharging = false
              this.Stage.Set_Rate(0)
            }
          } else if (this.Arm.Value() === 0) {
            this.IsCharged = false
            this.IsCharging = true
            this.Stage.Set_Stage(0)
            this.Stage.Set_Rate(3)
            Sound_Effect_Voctype_Coordinate_Int_Housestype(VOC_TESLA_POWER_UP, this.Coord)
          }
        }
      } else {
        if (this.IsCharging || this.IsCharged) {
          this.Mark(MARK_CHANGE)
          this.IsCharging = false
          this.IsCharged = false
          this.Stage.Set_Stage(0)
          this.Stage.Set_Rate(0)
        }
      }
    }
  }

  /** Repairs the building step by step. A building of the computer also begins to repair or to sell itself here. */
  Repair_AI(): void {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const House = Houses.Raw_Ptr(this.House)

    if (House.IQ >= Rule.IQRepairSell && this.Mission !== MISSION_CONSTRUCTION && this.Mission !== MISSION_DECONSTRUCTION) {
      /*
      **	Possibly start repair process if the building is below half strength.
      */
      if (this.Can_Repair()) {
        if (House.Available_Money() >= Rule.RepairThreshhold) {
          if (!House.DidRepair) {
            if (!this.IsRepairing && (this.IsCaptured || this.IsToRepair || House.IsHuman || Session.Type !== GAME_NORMAL)) {
              House.DidRepair = true // flag that this house did its repair allocation for this frame
              this.Repair(1)

              if (!House.IsHuman) {
                House.RepairTimer.Set(Random_Pick(Int_Times_Fixed((TICKS_PER_MINUTE / 4) | 0, House.RepairDelay), Int_Times_Fixed(TICKS_PER_MINUTE, House.RepairDelay) * 2))
              }
            }
          }
        } else {
          if ((Session.Type !== GAME_NORMAL || this.IsAllowedToSell) && this.IsTickedOff && House.Control.TechLevel >= Rule.IQSellBack && Random_Pick(0, 50) < House.Control.TechLevel && this.Trigger === -1 && Class.Type !== STRUCT_CONST && this.Health_Ratio() < Rule.ConditionRed) {
            this.Sell_Back(1)
          }
        }
      }
    }

    /*
    **	If it is repairing, then apply any repair effects as necessary.
    */
    if (this.IsRepairing && (Frame % Int_Times_Fixed(TICKS_PER_MINUTE, Rule.RepairRate)) === 0) {
      this.IsWrenchVisible = !this.IsWrenchVisible
      this.Mark(MARK_CHANGE)
      const cost = Class.Repair_Cost()
      const step = Class.Repair_Step()

      /*
      **	Check for and expend any necessary monies to continue the repair.
      */
      if (House.Available_Money() >= cost) {
        House.Spend_Money(cost)
        this.Strength += step

        if (this.Strength >= Class.MaxStrength) {
          this.Strength = Class.MaxStrength
          this.IsRepairing = false
        }
      } else {
        this.IsRepairing = false
      }
    }
  }

  /** Detects when the animation of the building has completed, and flags the building to perform mission changes as a result. */
  Animation_AI(): void {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    const stagechange = this.Stage.Graphic_Logic()
    let toloop = false

    /*
    **	Always refresh the SAM site if it has an animation change.
    */
    if (Class.Type === STRUCT_SAM && stagechange) this.Mark(MARK_CHANGE)

    if ((!Class.IsTurretEquipped && Class.Type !== STRUCT_TESLA) || this.Mission === MISSION_CONSTRUCTION || this.Mission === MISSION_DECONSTRUCTION) {
      if (stagechange) {
        /*
        **	Check for animation end or if special case of MCV deconstructing when it is allowed
        **	to convert back into an MCV.
        */
        const ctrl = this.Fetch_Anim_Control()

        /*
        **	When the last frame of the current animation sequence is reached, flag that
        **	a new mission may be started. This must occur before the animation actually
        **	loops so that if a mission change does occur, it will have a chance to change
        **	the building graphic before the last frame is replaced by the first frame of
        **	the loop.
        */
        if (this.Stage.Fetch_Stage() === ctrl.Start + ctrl.Count - 1 || (!Target_Legal(this.ArchiveTarget) && Class.Type === STRUCT_CONST && this.Mission === MISSION_DECONSTRUCTION && this.Stage.Fetch_Stage() === (42 - 19))) {
          this.IsReadyToCommence = true
        }

        /*
        **	If the animation advances beyond the last frame, then start the animation
        **	sequence over from the beginning.
        */
        if (this.Stage.Fetch_Stage() >= ctrl.Start + ctrl.Count) {
          toloop = true
        }
        this.Mark(MARK_CHANGE)
      } else {
        if (this.BState === BSTATE_NONE || this.Stage.Fetch_Rate() === 0) {
          this.IsReadyToCommence = true
        }
      }
    }

    /*
    **	If there is a door that is animating, then it might cause this building
    **	to be redrawn. Check for and flag to redraw as necessary.
    */
    if (this.Door.Time_To_Redraw()) {
      this.Door.Clear_Redraw_Flag()
      this.Mark(MARK_CHANGE)
    }

    /*
    **	The animation sequence has looped. Restart it and flag this loop condition.
    **	This is used to tell the mission system that the animation has completed. It
    **	also signals that now is a good time to act on any pending mission.
    */
    if (toloop) {
      const ctrl = this.Fetch_Anim_Control()
      if (this.BState === BSTATE_CONSTRUCTION || this.BState === BSTATE_IDLE) {
        this.Stage.Set_Rate(Options.Normalize_Delay(ctrl.Rate))
      } else {
        this.Stage.Set_Rate(ctrl.Rate)
      }
      this.Stage.Set_Stage(ctrl.Start)
      this.Mark(MARK_CHANGE)
    }
  }

  /** The maximum number of soldiers that run from this building when it is sold or destroyed: its cost over that of a minigunner. */
  override How_Many_Survivors(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if (this.IsSurvivorless || !Class.IsCrew) return 0

    let divisor = InfantryTypeClass.As_Reference(INFANTRY_E1).Raw_Cost()
    if (divisor === 0) return 0
    if (this.IsCaptured) divisor *= 2
    const count = (Int_Times_Fixed(Class.Raw_Cost(), Rule.SurvivorFraction) / divisor) | 0
    return Math.min(Math.max(count, 1), 5)
  }

  /** The picture of the building. It has another one while it goes up or down. */
  override Get_Image_Data(): unknown {
    if (this.BState === BSTATE_CONSTRUCTION) {
      return BuildingTypes.Raw_Ptr(this.Class).Get_Buildup_Data()
    }
    return super.Get_Image_Data()
  }

  /** The value of the building for target scanning. A fake counts as much as what it stands for. */
  override Value(): number {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if (Class.IsFake) {
      switch (Class.Type) {
        case STRUCT_FAKEWEAP:
          return BuildingTypeClass.As_Reference(STRUCT_WEAP).Reward + BuildingTypeClass.As_Reference(STRUCT_WEAP).Risk

        case STRUCT_FAKECONST:
          return BuildingTypeClass.As_Reference(STRUCT_CONST).Reward + BuildingTypeClass.As_Reference(STRUCT_CONST).Risk

        case STRUCT_FAKE_YARD:
          return BuildingTypeClass.As_Reference(STRUCT_SHIP_YARD).Reward + BuildingTypeClass.As_Reference(STRUCT_SHIP_YARD).Risk

        case STRUCT_FAKE_PEN:
          return BuildingTypeClass.As_Reference(STRUCT_SUB_PEN).Reward + BuildingTypeClass.As_Reference(STRUCT_SUB_PEN).Risk

        case STRUCT_FAKE_RADAR:
          return BuildingTypeClass.As_Reference(STRUCT_RADAR).Reward + BuildingTypeClass.As_Reference(STRUCT_RADAR).Risk

        default:
          break
      }
    }
    return super.Value()
  }

  /** Stops a gap generator from jamming cells. */
  Remove_Gap_Effect(): void {
    const House = Houses.Raw_Ptr(this.House)

    // unjam this one's field...
    Map.UnJam_From(Coord_Cell(this.Center_Coord()), Rule.GapShroudRadius, House)
    if (!House.IsPlayerControl && G.PlayerPtr!.IsGPSActive) {
      Map.Sight_From(Coord_Cell(this.Center_Coord()), Rule.GapShroudRadius, G.PlayerPtr)
    }
    // and rejam any overlapping buildings' fields
    for (let index = 0; index < Buildings.Count(); index++) {
      const obj = Buildings.Ptr(index)
      if (!obj.IsInLimbo && obj.House === this.House && BuildingTypes.Raw_Ptr(obj.Class).Type === STRUCT_GAP && obj !== this) {
        obj.IsJamming = false
        obj.Arm.Set(0)
      }
    }
  }

  override Overlap_List_Bool(redraw: boolean = false): readonly number[] {
    const Class = BuildingTypes.Raw_Ptr(this.Class)
    if ((this.SpiedBy & (1 << HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House)) !== 0 && this.IsSelected && (Class.Type === STRUCT_BARRACKS || Class.Type === STRUCT_TENT)) {
      return _list
    }
    return super.Overlap_List_Bool(redraw)
  }
}
