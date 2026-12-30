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

// Translated to TypeScript and changed: INFANTRY.CPP and its header.

import {
  ACTION_ATTACK, ACTION_CAPTURE, ACTION_DAMAGE, ACTION_ENTER, ACTION_GREPAIR, ACTION_GUARD_AREA, ACTION_HEAL, ACTION_MOVE, ACTION_NOMOVE, ACTION_NONE,
  ACTION_NO_ENTER, ACTION_NO_GREPAIR, ACTION_SABOTAGE, ACTION_SELECT, ACTION_SELF, ANIM_CORPSE1, ANIM_CORPSE2, ANIM_CORPSE3, ANIM_DOG_ELECT_DIE,
  ANIM_ELECT_DIE, CLOAKED, CONQUER_PATH_MAX, DIR_N, DIR_S, DO_CRAWL, DO_DOG_MAUL, DO_EXPLOSION2_DEATH, DO_EXPLOSION_DEATH, DO_FIRE_DEATH,
  DO_FIRE_PRONE, DO_FIRE_WEAPON, DO_GESTURE1, DO_GESTURE2, DO_GET_UP, DO_GRENADE_DEATH, DO_GUN_DEATH, DO_IDLE1, DO_IDLE2, DO_LIE_DOWN, DO_NOTHING,
  DO_PRONE, DO_SALUTE1, DO_SALUTE2, DO_STAND_GUARD, DO_STAND_READY, DO_WALK, FACING_COUNT, FACING_N, FACING_NONE, FACING_NW, FEAR_ANXIOUS,
  FEAR_MAXIMUM, FEAR_NONE, FEAR_PANIC, FEAR_SCARED, FIRE_CLOAKED, FIRE_ILLEGAL, FIRE_MOVING, FIRE_OK, GAME_NORMAL, HOUSE_BAD, HOUSE_NONE,
  HOUSE_UKRAINE, HOUSE_USSR, INFANTRY_DOG, INFANTRY_EINSTEIN, INFANTRY_GENERAL, INFANTRY_MECHANIC, INFANTRY_MEDIC, INFANTRY_NONE, INFANTRY_RENOVATOR,
  INFANTRY_SHOCK, INFANTRY_SPY, INFANTRY_TANYA, INFANTRY_THIEF, LAND_RIVER, LAND_ROCK, LAND_WATER, LAYER_GROUND, MAP_CELL_TOTAL, MARK_CHANGE,
  MARK_CHANGE_REDRAW, MARK_DOWN, MARK_OVERLAP_DOWN, MARK_OVERLAP_UP, MARK_UP, MISSION_ATTACK, MISSION_CAPTURE, MISSION_DECONSTRUCTION, MISSION_ENTER,
  MISSION_GUARD, MISSION_GUARD_AREA, MISSION_HUNT, MISSION_MOVE, MISSION_NONE, MISSION_SABOTAGE, MOVE_CLOAK, MOVE_DESTROYABLE, MOVE_MOVING_BLOCK,
  MOVE_NO, MOVE_OK, MOVE_TEMP, MPH_LIGHT_SPEED, OVERLAY_NONE, PCP_END, RADIO_ATTACH, RADIO_CAN_LOAD, RADIO_DOCKING, RADIO_HELLO, RADIO_IM_IN,
  RADIO_NEGATIVE, RADIO_OVER_OUT, RADIO_REDRAW, RADIO_ROGER, RADIO_UNLOADED, REFRESH_EOL, RESULT_DESTROYED, RESULT_NONE, RTTI_AIRCRAFT, RTTI_BUILDING,
  RTTI_INFANTRY, RTTI_SPECIAL, RTTI_TERRAIN, RTTI_UNIT, RTTI_VESSEL, SPC_SONAR_PULSE, SPEED_FOOT, STRUCT_APMINE, STRUCT_AVMINE, STRUCT_RADAR,
  STRUCT_SUB_PEN, TARGET_NONE, TEMPLATE_BRIDGE1, TEMPLATE_BRIDGE1H, TEMPLATE_BRIDGE2, TEMPLATE_BRIDGE2H, TEMPLATE_BRIDGE_1A, TEMPLATE_BRIDGE_1B,
  TEMPLATE_BRIDGE_2A, TEMPLATE_BRIDGE_2B, TEVENT_PLAYER_ENTERED, TEVENT_SPIED, THREAT_AIR, THREAT_BOATS, THREAT_BUILDINGS, THREAT_CAPTURE,
  THREAT_TIBERIUM, THREAT_VEHICLES, TICKS_PER_MINUTE, TXT_E1, TXT_TECHNICIAN, UNIT_APC, VESSEL_CARRIER, VOC_ACKNOWL, VOC_AFFIRM, VOC_AWAIT,
  VOC_DOG_BARK, VOC_DOG_GROWL2, VOC_DOG_HURT, VOC_DOG_YES, VOC_ENG_AFFIRM, VOC_ENG_ENG, VOC_ENG_YES, VOC_E_AH, VOC_E_OK, VOC_E_YES, VOC_GIRL_OKAY,
  VOC_GIRL_YEAH, VOC_GUY_OKAY, VOC_GUY_YEAH, VOC_MECHBOSS1, VOC_MECHHEAR1, VOC_MECHHOTDIG1, VOC_MECHHOWDY1, VOC_MECHHUH1, VOC_MECHLAFF1,
  VOC_MECHRISE1, VOC_MECHWRENCH1, VOC_MECHYEEHAW1, VOC_MECHYES1, VOC_MED_AFFIRM, VOC_MED_MOVEOUT, VOC_MED_REPORTING, VOC_MED_YESSIR, VOC_NONE,
  VOC_NO_PROB, VOC_READY, VOC_REPORT, VOC_RIGHT_AWAY, VOC_ROGER, VOC_SCOLD, VOC_SCREAM1, VOC_SCREAM11, VOC_SPY_COMMANDER, VOC_SPY_INDEED,
  VOC_SPY_KING, VOC_SPY_ONWAY, VOC_SPY_YESSIR, VOC_STAVCMDR, VOC_STAVCRSE, VOC_STAVMOV, VOC_STAVYES, VOC_STBURN1, VOC_STCHRGE1, VOC_STCRISP1,
  VOC_STDANCE1, VOC_STJUICE1, VOC_STJUMP1, VOC_STLIGHT1, VOC_STPOWER1, VOC_STSHOCK1, VOC_STYES1, VOC_TANYA_CHEW, VOC_TANYA_CHING, VOC_TANYA_DIE,
  VOC_TANYA_LAUGH, VOC_TANYA_ROCK, VOC_TANYA_SHAKE, VOC_TANYA_THERE, VOC_TANYA_WHATS, VOC_TANYA_YEA, VOC_TANYA_YES, VOC_THIEF_AFFIRM,
  VOC_THIEF_MOVEOUT, VOC_THIEF_OKAY, VOC_THIEF_WHAT, VOC_THIEF_YEA, VOC_UGOTIT, VOC_YELL1, VOC_YESSIR, VOX_BUILDING_INFILTRATED, VOX_MONEY_STOLEN,
  WARHEAD_AP, WARHEAD_HE,
  AnimClass, BuildingClass, BulletClass, CCINIClass, CDTimerClass, CellClass, FootClass, HouseTypeClass, InfantryTypeClass, MissionClass, ObjectClass,
  OverlayTypeClass, TechnoClass, TriggerTypeClass, UnitClass, VesselClass, WarheadTypeClass,
  Adjacent_Cell, Adjacent_Coord, As_Building, As_Cell, As_Coord, As_Object, As_Target_Cell, As_Techno, BuildingTypes, Cell_Coord, Combat_Anim,
  Coord_Add, Coord_Cell, Coord_Fraction, Coord_Move, Coord_Spillage_List, Coord_Spillage_List_Rect, Coord_Whole, Coord_X, Coord_Y, Desired_Facing8,
  Dir_Facing, Dir_To_32, Direction8, Distance, Explosion_Damage, Facing_Dir, Find_Or_Make, G, Ground, HouseTypes, Houses, Infantry, InfantryTypes,
  Int_Times_Fixed, Is_Target_Cell, Is_Target_Unit, Keyboard, Lepton_To_Cell, Map, MissionControl, Options, Percent_Chance, Random_Pick, Retrieve,
  Rule, Session, Sim_Random_Pick, Sound_Effect, Sound_Effect_Coordinate, Speak, Special, StoppingCoordAbs, Target_Legal, Teams, Triggers, UnitTypes,
  Untranslated, VesselTypes, XYP_Coord, fixed,
  type CCPtr, type Ref,
} from './all.ts'

/** How the frames of a facing lie in the picture: several facings share one, mirrored. */
const HumanShape = [0, 0, 7, 7, 7, 7, 6, 6, 6, 6, 5, 5, 5, 5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 1, 0]

/** By DoType: whether another action may take its place, and how many ticks a frame lasts. */
const MasterDoControls = [
  { Interrupt: true, IsMobile: false, RandomStart: false, Rate: 0 }, // DO_STAND_READY
  { Interrupt: true, IsMobile: false, RandomStart: false, Rate: 0 }, // DO_STAND_GUARD
  { Interrupt: true, IsMobile: false, RandomStart: false, Rate: 0 }, // DO_PRONE
  { Interrupt: true, IsMobile: true, RandomStart: true, Rate: 2 }, // DO_WALK
  { Interrupt: true, IsMobile: false, RandomStart: false, Rate: 1 }, // DO_FIRE_WEAPON
  { Interrupt: false, IsMobile: true, RandomStart: false, Rate: 2 }, // DO_LIE_DOWN
  { Interrupt: true, IsMobile: true, RandomStart: true, Rate: 2 }, // DO_CRAWL
  { Interrupt: false, IsMobile: false, RandomStart: false, Rate: 3 }, // DO_GET_UP
  { Interrupt: true, IsMobile: false, RandomStart: false, Rate: 1 }, // DO_FIRE_PRONE
  { Interrupt: true, IsMobile: false, RandomStart: false, Rate: 2 }, // DO_IDLE1
  { Interrupt: true, IsMobile: false, RandomStart: false, Rate: 2 }, // DO_IDLE2
  { Interrupt: false, IsMobile: false, RandomStart: false, Rate: 2 }, // DO_GUN_DEATH
  { Interrupt: false, IsMobile: false, RandomStart: false, Rate: 2 }, // DO_EXPLOSION_DEATH
  { Interrupt: false, IsMobile: false, RandomStart: false, Rate: 2 }, // DO_EXPLOSION2_DEATH
  { Interrupt: false, IsMobile: false, RandomStart: false, Rate: 2 }, // DO_GRENADE_DEATH
  { Interrupt: false, IsMobile: false, RandomStart: false, Rate: 2 }, // DO_FIRE_DEATH
  { Interrupt: false, IsMobile: false, RandomStart: false, Rate: 2 }, // DO_GESTURE1
  { Interrupt: false, IsMobile: false, RandomStart: false, Rate: 2 }, // DO_SALUTE1
  { Interrupt: false, IsMobile: false, RandomStart: false, Rate: 2 }, // DO_GESTURE2
  { Interrupt: false, IsMobile: false, RandomStart: false, Rate: 2 }, // DO_SALUTE2
  { Interrupt: false, IsMobile: false, RandomStart: false, Rate: 2 }, // DO_DOG_MAUL
]

/** FootClass::PATH_RETRY. */
const PATH_RETRY = 10

const atoi = (text: string): number => Number.parseInt(text, 10) | 0

export class InfantryClass extends FootClass {
  Class: CCPtr = -1
  Doing: number = 0
  Comment: CDTimerClass = new CDTimerClass()
  IsTechnician: boolean = false
  IsStoked: boolean = false
  IsProne: boolean = false
  IsZoneCheat: boolean = false
  WasSelected: boolean = false
  Fear: number = 0

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Infantry.Avail() first. */
  static New(classid: number, house: number): InfantryClass | null {
    const object = Infantry.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Infantry(classid, house)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Infantry()
    this.IsActive = false
    Infantry.Free(this)
  }

  Construct_Infantry(classid: number, house: number): void {
    this.Construct_Foot(RTTI_INFANTRY, Infantry.ID(this), house)
    this.Class = InfantryTypes.Ptr(classid).ID
    this.Doing = DO_NOTHING
    this.Comment.Set(0)
    this.IsTechnician = false
    this.IsStoked = false
    this.IsProne = false
    this.IsZoneCheat = false
    this.WasSelected = false
    this.Fear = FEAR_NONE

    const type = InfantryTypes.Raw_Ptr(this.Class)
    Houses.Raw_Ptr(this.House).Tracking_Add(this)
    this.IsCloakable = type.IsCloakable

    /*
    **	For two shooters, clear out the second shot flag -- it will be set the first time
    **	the object fires. For non two shooters, set the flag since it will never be cleared
    **	and the second shot flag tells the system that normal rearm times apply -- this is
    **	what is desired for non two shooters.
    */
    this.IsSecondShot = !type.Is_Two_Shooter()
    this.Strength = type.MaxStrength

    /*
    **	Civilians carry much less ammo than soldiers do.
    */
    this.Ammo = type.MaxAmmo
  }

  Destruct_Infantry(): void {
    if (G.GameActive && this.Class !== -1) {
      /*
      **	Remove this member from any team it may be associated with. This must occur at the
      **	top most level of the inheritance hierarchy because it may call virtual functions.
      */
      if (this.Team !== -1) {
        Teams.Raw_Ptr(this.Team).Remove(this)
        this.Team = -1
      }

      Houses.Raw_Ptr(this.House).Tracking_Remove(this)
      this.Limbo()
    }
    this.ID = -1
    this.Destruct_Foot()
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage: Ref<number>, distance: number, warhead: number, source: TechnoClass | null = null, forced = false): number {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    /*
    **	Prone infantry take only half damage, but never below one damage point.
    */
    if (this.IsProne && damage.Value > 0) {
      damage.Value = Int_Times_Fixed(damage.Value, Rule.ProneDamageBias)
    }

    /*
    ** If we're taking damage from a dog, we have to decide if we're the
    ** target of the dog.  Dogs don't spill collateral damage onto anyone
    ** else, so if we're the target of a valid dog, take full damage, but if
    ** we're not the target, or the dog doesn't exist, then take no damage.
    */
    if (source !== null && source.What_Am_I() === RTTI_INFANTRY && InfantryTypes.Raw_Ptr((source as InfantryClass).Class).IsDog) {
      if (source.TarCom === this.As_Target()) {
        damage.Value = this.Strength
      } else {
        damage.Value = 0
      }
    }
    const res = super.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, distance, warhead, source, forced)

    if (res === RESULT_NONE) return res

    if (res === RESULT_DESTROYED) {
      if (type.Type === INFANTRY_TANYA) {
        G.IsTanyaDead = true
      }
      this.Death_Announcement(source)
      this.Stop_Driver()
      this.Stun()
      this.Mission = MISSION_NONE
      this.Assign_Mission(MISSION_GUARD)
      this.Commence()

      let sound = Sim_Random_Pick(VOC_SCREAM1, VOC_SCREAM11)
      let altsound = VOC_YELL1
      if (type.Type === INFANTRY_TANYA) {
        sound = altsound = VOC_TANYA_DIE
      }
      if (type.IsDog) {
        sound = altsound = VOC_DOG_HURT
      }

      /*
      **	The type of warhead determines the animation the infantry
      **	will perform when killed.
      */
      let delthis = false
      switch (WarheadTypeClass.As_Pointer(warhead)!.InfantryDeath) {
        default:
        case 0:
          delthis = true
          break

        case 1:
          Sound_Effect_Coordinate(sound, this.Coord)
          this.Do_Action(DO_GUN_DEATH, true)
          break

        case 2:
          Sound_Effect_Coordinate(sound, this.Coord)
          this.Do_Action(DO_EXPLOSION_DEATH, true)
          break

        case 3:
          Sound_Effect_Coordinate(sound, this.Coord)
          this.Do_Action(DO_GRENADE_DEATH, true)
          break

        case 4:
          Sound_Effect_Coordinate(altsound, this.Coord)
          this.Do_Action(DO_FIRE_DEATH, true)
          break

        case 5: {
          Sound_Effect_Coordinate(sound, this.Coord)
          let anim = ANIM_ELECT_DIE
          if (type.IsDog) anim = ANIM_DOG_ELECT_DIE
          AnimClass.New(anim, this.Coord)
          delthis = true
          break
        }
      }

      if (delthis) {
        this.Delete()
      }
      return res
    }

    /*
    **	When infantry gets hit, it gets scared.
    */
    const source_coord = source !== null ? source.Coord : 0

    /*
    **	If an engineer is damaged and it is just sitting there, then tell it
    **	to go do something since it will definitely die if it doesn't.
    */
    if (!Houses.Raw_Ptr(this.House).IsHuman && type.Type === INFANTRY_RENOVATOR && (this.Mission === MISSION_GUARD || this.Mission === MISSION_GUARD_AREA)) {
      this.Assign_Mission(MISSION_HUNT)
    }

    if (source !== null) {
      this.Scatter(source_coord)
    }

    if (source !== null && this.Fear < FEAR_SCARED) {
      if (type.IsFraidyCat) {
        this.Fear = FEAR_PANIC
      } else {
        this.Fear = FEAR_SCARED
      }
    } else {
      /*
      **	Increase the fear of the infantry by a bit. The fear increases more
      **	quickly if the infantry is damaged.
      */
      let morefear = FEAR_ANXIOUS
      if (this.Health_Ratio() > Rule.ConditionRed) morefear = (morefear / 2) | 0
      if (this.Health_Ratio() > Rule.ConditionYellow) morefear = (morefear / 2) | 0
      this.Fear = Math.min(this.Fear + morefear, FEAR_MAXIMUM)
    }
    return res
  }

  Shape_Number(): number {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    /*
    **	Fetch the shape pointer to use for the infantry. This is controlled by what
    **	choreograph sequence the infantry is performing, it's facing, and whether it
    **	is prone.
    */
    let doit = this.Doing
    if (doit === DO_NOTHING) doit = DO_STAND_READY
    const control = type.DoControls[doit]!

    /*
    **	The infantry shape is always modulo the number of animation frames
    **	of the action stage that the infantry is doing.
    */
    let shapenum = this.Stage.Fetch_Stage() % Math.max(control.Count, 1)

    /*
    **	If facing makes a difference, then the shape number will be incremented
    **	by the facing accordingly.
    */
    if (control.Jump) {
      shapenum += HumanShape[Dir_To_32(this.PrimaryFacing.Current())]! * control.Jump
    }

    /*
    **	Finally, the shape number is biased according to the starting frame number for
    **	that action in the infantry shape file.
    */
    return shapenum + control.Frame
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('InfantryClass::Draw_It')
  }

  override Per_Cell_Process(why: number): void {
    const type = InfantryTypes.Raw_Ptr(this.Class)
    const cellptr = Map.Array[Coord_Cell(this.Coord)]!

    if (why === PCP_END) {
      /*
      **	If the infantry unit is entering a cell that contains the building it is trying to
      **	capture, then capture it.
      */
      if (this.Mission === MISSION_CAPTURE) {
        let tech: TechnoClass | null = cellptr.Cell_Building()

        if (tech === null) tech = cellptr.Cell_Techno()
        if (tech !== null && (tech.As_Target() === this.NavCom || tech.As_Target() === this.TarCom)) {
          if (type.Type === INFANTRY_RENOVATOR) {
            /*
            **	An engineer will either mega-repair a friendly or allied
            **	building or it will damage/capture an enemy building. Whether
            **	it damages or captures depends on how badly damaged the
            **	enemy building is.
            */
            if (Houses.Raw_Ptr(tech.House).Is_Ally_House(Houses.Raw_Ptr(this.House))) {
              tech.Renovate()
            } else {
              let iscapturable = false
              if (tech.What_Am_I() === RTTI_BUILDING) {
                iscapturable = BuildingTypes.Raw_Ptr((tech as BuildingClass).Class).IsCaptureable
              }
              if (tech.Health_Ratio() <= G.EngineerCaptureLevel && iscapturable) {
                if (tech.Trigger !== -1) {
                  Triggers.Raw_Ptr(tech.Trigger).Spring(TEVENT_PLAYER_ENTERED, this)
                }
                Houses.Raw_Ptr(tech.House).IsThieved = true
                tech.Captured(Houses.Raw_Ptr(this.House))
              } else {
                const damage = Math.min(Int_Times_Fixed(tech.Techno_Type_Class()!.MaxStrength, G.EngineerDamage), tech.Strength - 1)
                tech.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: damage }, 0, WARHEAD_HE, this, true)
              }
            }
          } else {
            if (type.Type !== INFANTRY_SPY && tech.Trigger !== -1) {
              Triggers.Raw_Ptr(tech.Trigger).Spring(TEVENT_PLAYER_ENTERED, this)
            }

            if (type.Type === INFANTRY_SPY) {
              const housespy = 1 << HouseTypes.Raw_Ptr(Houses.Raw_Ptr(this.House).Class).House

              if (tech.Trigger !== -1) {
                Triggers.Raw_Ptr(tech.Trigger).Spring(TEVENT_SPIED, this)
              }

              if (this.IsOwnedByPlayer) Speak(VOX_BUILDING_INFILTRATED)

              tech.Mark(MARK_OVERLAP_UP)
              tech.SpiedBy |= housespy
              tech.Mark(MARK_OVERLAP_DOWN)
              if (tech.What_Am_I() === RTTI_BUILDING) {
                const build = BuildingTypes.Raw_Ptr((tech as BuildingClass).Class).Type
                if (build === STRUCT_RADAR) {
                  Houses.Raw_Ptr(tech.House).RadarSpied |= housespy
                }
                // If they're spying on a sub pen, give 'em a sonar pulse
                if (build === STRUCT_SUB_PEN) {
                  Houses.Raw_Ptr(this.House).SuperWeapon[SPC_SONAR_PULSE]!.Enable(false, true, false)
                  if (this.IsOwnedByPlayer) {
                    Map.Add(RTTI_SPECIAL, SPC_SONAR_PULSE)
                    Map.Column[1]!.Flag_To_Redraw()
                  }
                }
              }
            } else if (type.Type === INFANTRY_THIEF) {
              // Thief just raided a storage facility
              Houses.Raw_Ptr(tech.House).IsThieved = true

              if (tech.What_Am_I() === RTTI_BUILDING) {
                const bldg = tech as BuildingClass
                if (BuildingTypes.Raw_Ptr(bldg.Class).Capacity) {
                  /*
                  ** If we just raided a storage facility (refinery or silo)
                  ** then give the thief up to half the capacity of the
                  ** storage facility.
                  */
                  if (this.IsOwnedByPlayer || bldg.IsOwnedByPlayer) Speak(VOX_MONEY_STOLEN)
                  const cash = (Houses.Raw_Ptr(bldg.House).Available_Money() / 2) | 0
                  Houses.Raw_Ptr(bldg.House).Spend_Money(cash)
                  Houses.Raw_Ptr(this.House).Refund_Money(cash)
                }
              }
            }
          }
          this.Delete()
          return
        }

        if (!Target_Legal(this.NavCom)) {
          this.Enter_Idle_Mode()
          if (Map.Array[Coord_Cell(this.Coord)]!.Cell_Building() !== null) {
            this.Scatter(0, true)
          }
        }
      }

      /*
      **	Infantry entering a transport vehicle will break radio contact
      **	at attach itself to the transporter.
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
      **	If the infantry unit is entering a cell that contains the building it is trying to
      **	sabotage, then sabotage it.
      */
      if (this.Mission === MISSION_SABOTAGE) {
        const building = cellptr.Cell_Building()
        if (building !== null && building.As_Target() === this.NavCom) {
          if (building.IronCurtainCountDown.Value() === 0 && building.Mission !== MISSION_DECONSTRUCTION) {
            building.IsGoingToBlow = true
            building.Clicked_As_Target((Int_Times_Fixed(TICKS_PER_MINUTE, Rule.C4Delay) / 2) | 0)
            building.CountDown.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.C4Delay))
            building.WhomToRepay = this.As_Target()
          }
          this.NavCom = TARGET_NONE
          this.Do_Uncloak()
          this.Arm.Set(this.Rearm_Delay(true))
          this.Scatter(building.Center_Coord(), true, true) // RUN AWAY!
          return
        } else {
          if (As_Target_Cell(Coord_Cell(this.Center_Coord())) === this.NavCom) {
            Explosion_Damage(this.Coord, Rule.BridgeStrength, this, WARHEAD_HE)

            this.Stop_Driver()
            this.Scatter(Adjacent_Coord(this.Coord, Dir_Facing(this.PrimaryFacing.Current())), true, true)
            this.Assign_Mission(MISSION_MOVE)

            if (!Target_Legal(this.NavCom) || Map.Array[As_Cell(this.NavCom)]!.Land_Type() === LAND_WATER) {
              this.Mark(MARK_DOWN) // Needed only so that Tanya will get destroyed by the explosion.
            }
            Explosion_Damage(this.Coord, Rule.BridgeStrength, null, WARHEAD_HE)
            Explosion_Damage(this.Coord, Rule.BridgeStrength, null, WARHEAD_HE)
            if (!this.IsActive) {
              return
            }

            this.Mark(MARK_DOWN)
          }
        }
      }

      /*
      **	If this unit is on a teather, then cut it at this time so that
      **	the "parent" unit is free to proceed. Note that the parent
      **	unit might actually be a building.
      */
      if (this.IsTethered) {
        this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_UNLOADED)
        const house = Houses.Raw_Ptr(this.House)
        if (house.ActLike === HOUSE_USSR || house.ActLike === HOUSE_UKRAINE) {
          this.Do_Action(DO_GESTURE1)
        } else {
          this.Do_Action(DO_GESTURE2)
        }

        /*
        **	Special voice play.
        */
        if (type.Type === INFANTRY_TANYA) {
          Sound_Effect_Coordinate(VOC_TANYA_LAUGH, this.Coord)
        }

        /*
        **	If the cell is now full of infantry, tell them all to scatter
        **	in order to make room for more.
        */
        if ((cellptr.Flag & 0x1F) === 0x1F) {
          cellptr.Incoming(0, true, true)
        }
      }

      /*
      **	When the infantry reaches the center of the cell, it may begin a new mission.
      */
      if (this.MissionQueue === MISSION_NONE && !Target_Legal(this.NavCom) && !Target_Legal(this.TarCom) && !this.In_Radio_Contact()) {
        this.Enter_Idle_Mode()
      }
      this.Commence()

      /*
      ** If entering a cell with a land mine in it, blow up the mine.
      */
      const bldng = cellptr.Cell_Building()
      if (bldng !== null && BuildingTypes.Raw_Ptr(bldng.Class).Type === STRUCT_APMINE) {
        /*
        ** Show the animation and get rid of the land mine
        */
        const blcoord = bldng.Center_Coord()
        AnimClass.New(Combat_Anim(Rule.APMineDamage, WARHEAD_HE, cellptr.Land_Type()), blcoord)
        bldng.Delete()
        for (let index = 0; index < Infantry.Count(); index++) {
          const obj = Infantry.Ptr(index)
          if (!obj.IsInLimbo) {
            const dist = Distance(obj.Coord, blcoord)
            if (dist <= 0xC0) {
              obj.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: Rule.APMineDamage }, 0, WARHEAD_HE)
            }
          }
        }
        if (!this.IsActive) {
          return
        }
      }
      this.Look(true)

      /*
      **	If after all is said and done, the unit finishes its move on an impassable cell, then
      **	it must presume that it is in the case of a unit driving onto a bridge that blows up
      **	before the unit completes it's move. In such a case the unit should have been destroyed
      **	anyway, so blow it up now.
      */
      const land = Map.Array[Coord_Cell(this.Coord)]!.Land_Type()
      if (!this.IsDriving && !type.IsBomber && (land === LAND_ROCK || land === LAND_WATER || land === LAND_RIVER)) {
        this.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: this.Strength }, 0, WARHEAD_AP, null, true)
        return
      }
    }

    if (this.IsActive) {
      super.Per_Cell_Process(why)
    }
  }

  override Detach_Target_Bool(target: number, all = true): void {
    if (this.TarCom === target) {
      this.Mark(MARK_OVERLAP_UP)
      this.IsFiring = false
      this.Mark(MARK_OVERLAP_DOWN)
    }
    super.Detach_Target_Bool(target, all)
  }

  static override Init(): void {
    Infantry.Free_All()
  }

  override Assign_Destination(target: number): void {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    /*
    **	Special flag so that infantry will start heading in the right direction immediately.
    */
    if (this.IsDriving && !this.IsFormationMove && Target_Legal(target) && Map.Array[Coord_Cell(this.Center_Coord())]!.Is_Clear_To_Move(type.Speed, true, false)) {
      this.Stop_Driver()
    }

    /*
    **	When telling an infantry soldier to move to a location twice, then this
    **	means that movement is more important than safety. Get up and run!
    */
    if (Houses.Raw_Ptr(this.House).IsHuman && Target_Legal(target) && this.NavCom === target && this.IsProne && !type.IsFraidyCat && !type.IsDog) {
      this.Do_Action(DO_GET_UP)
    }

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
        const techno = As_Techno(target)
        if (techno !== null) {
          /*
          **	Determine if the transport is already in radio contact. If so, then just move
          **	toward the transport and try to establish contact at a later time.
          */
          if (techno.In_Radio_Contact()) {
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
      } else {
        this.Path[0] = FACING_NONE
      }
    } else {
      this.Path[0] = FACING_NONE
    }
    super.Assign_Destination(target)
  }

  override Assign_Target(target: number): void {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    this.Path[0] = FACING_NONE
    if (type.IsDog) {
      const object = As_Object(target)
      if (object !== null && object.What_Am_I() !== RTTI_INFANTRY) {
        target = TARGET_NONE
      }
    }
    super.Assign_Target(target)

    /*
    **	If this is an infantry that can only capture, then also assign its destination to the
    **	target specified.
    */
    if (!Target_Legal(this.NavCom) && type.IsCapture && !this.Is_Weapon_Equipped()) {
      const building = As_Building(target)
      if (building !== null && BuildingTypes.Raw_Ptr(building.Class).IsCaptureable) {
        this.Assign_Destination(target)
      }
    }
  }

  override AI(): void {
    super.AI()

    if (!this.IsActive) {
      return
    }

    if (this.IsUnloading) this.Mark(MARK_CHANGE_REDRAW)

    /*
    **	Infantry that are not on the ground should always be redrawn. Such is
    **	the case when they are parachuting to the ground.
    */
    if (this.In_Which_Layer() !== LAYER_GROUND) {
      this.Mark(MARK_CHANGE)
    }

    /*
    **	Special hack to make sure that if this infantry is in firing animation, but the
    **	stage class isn't set, then abort the firing flag.
    */
    if (this.IsFiring && this.Stage.Fetch_Rate() === 0) {
      this.Mark(MARK_OVERLAP_UP)
      this.IsFiring = false
      this.Do_Action(DO_STAND_READY)
      this.Mark(MARK_OVERLAP_DOWN)
    }

    /*
    **	Delete this unit if it finds itself off the edge of the map and it is in
    **	guard or other static mission mode.
    */
    if (this.Edge_Of_World_AI()) {
      return
    }

    /*
    **	Act on new orders if the unit is at a good position to do so.
    */
    if (!this.IsFiring && !this.IsFalling && !this.IsDriving && (this.Doing === DO_NOTHING || MasterDoControls[this.Doing]!.Interrupt)) {
      if (this.Mission === MISSION_NONE && this.MissionQueue === MISSION_NONE) this.Enter_Idle_Mode()
      this.Commence()
    }

    /*
    **	Special hack to make sure the dog never attacks a cell.
    */
    if (InfantryTypes.Raw_Ptr(this.Class).IsDog && Target_Legal(this.TarCom) && Is_Target_Cell(this.TarCom)) {
      this.Assign_Target(TARGET_NONE)
    }

    /*
    **	Handle any infantry fear logic or related actions.
    */
    this.Fear_AI()

    /*
    **	Special victory dance action.
    */
    if (!Target_Legal(this.NavCom) && !this.IsProne && this.IsStoked && this.Comment.Value() === 0) {
      this.IsStoked = false
      this.Do_Action(Percent_Chance(50) ? DO_GESTURE1 : DO_GESTURE2)
    }

    /*
    **	Determine if this infantry unit should fire off an
    **	attack or not.
    */
    this.Firing_AI()

    /*
    **	Handle the completion of the animation sequence.
    */
    this.Doing_AI()

    /*
    **	Perform movement operations at this time.
    */
    this.Movement_AI()
  }

  override Can_Enter_Cell(cell: number, _from = FACING_NONE): number {
    const type = InfantryTypes.Raw_Ptr(this.Class)
    const house = Houses.Raw_Ptr(this.House)

    /*
    ** If we are moving into an illegal cell, then we can't do that.
    */
    if (cell >>> 0 >= MAP_CELL_TOTAL) return MOVE_NO

    /*
    **	If moving off the edge of the map, then consider that an illegal move.
    */
    if (!G.ScenarioInit && !Map.In_Radar(cell) && !this.Is_Allowed_To_Leave_Map()) {
      return MOVE_NO
    }

    const cellptr = Map.Array[cell]!

    /*
    **	Walls are considered impassable for infantry UNLESS the wall has a hole
    **	in it.
    */
    if (cellptr.Overlay !== OVERLAY_NONE) {
      const otype = OverlayTypeClass.As_Reference(cellptr.Overlay)

      if (otype.IsCrate && !(Session.Type === GAME_NORMAL ? house.IsPlayerControl : house.IsHuman) && Session.Type === GAME_NORMAL) {
        return MOVE_NO
      }

      if (otype.IsWall) {
        if (cellptr.OverlayData >> 4 !== otype.DamageLevels) {
          /*
          **	If the wall can be destroyed, then return this fact instead of
          **	a complete failure to enter.
          */
          if (this.Is_Weapon_Equipped() && type.PrimaryWeapon!.Is_Wall_Destroyer()) {
            return MOVE_DESTROYABLE
          }
          return MOVE_NO
        }
      }
    }

    /*
    ** Loop through all of the objects in the square setting a bit
    ** for how they affect movement.
    */
    let retval: number = MOVE_OK
    let obj = cellptr.Cell_Occupier()
    while (obj !== null) {
      if (obj !== this) {
        /*
        **	Always allow movement if the cell is the object to be captured or sabotaged.
        */
        if (((this.Mission === MISSION_ENTER && this.In_Radio_Contact()) || this.Mission === MISSION_CAPTURE || this.Mission === MISSION_SABOTAGE) &&
          (obj.As_Target() === this.NavCom || obj.As_Target() === this.TarCom)) {
          return MOVE_OK
        }

        /*
        **	Guard area should not allow the guarding unit to enter the cell with the
        **	guarded unit.
        */
        if (this.Mission === MISSION_GUARD_AREA && this.ArchiveTarget === obj.As_Target() && Is_Target_Unit(this.ArchiveTarget)) {
          return MOVE_NO
        }

        /*
        ** If object is a land mine, allow movement
        */
        if (obj.What_Am_I() === RTTI_BUILDING) {
          const building = obj as BuildingClass
          if (BuildingTypes.Raw_Ptr(building.Class).Type === STRUCT_AVMINE) {
            obj = obj.Next
            continue
          } else {
            if (!Rule.IsMineAware || !Houses.Raw_Ptr(building.House).Is_Ally_House(house)) {
              if (BuildingTypes.Raw_Ptr(building.Class).Type === STRUCT_APMINE) {
                obj = obj.Next
                continue
              }
            }
          }
        }

        /*
        **	Special check to always allow entry into the building that this infantry
        **	is trying to capture.
        */
        if (this.Mission === MISSION_ENTER && obj.As_Target() === this.NavCom && this.IsTethered) {
          return MOVE_OK
        }

        /*
        **	Allied objects block movement using different rules than for enemy
        **	objects.
        */
        if (house.Is_Ally_Object(obj) || G.ScenarioInit) {
          switch (obj.What_Am_I()) {
            /*
            **	A unit blocks as either a moving blockage or a stationary temp blockage.
            **	This depends on whether the unit is currently moving or not.
            */
            case RTTI_UNIT:
              if ((obj as UnitClass).IsDriving || Target_Legal((obj as UnitClass).NavCom)) {
                if (retval < MOVE_MOVING_BLOCK) retval = MOVE_MOVING_BLOCK
              } else {
                if (retval < MOVE_TEMP) retval = MOVE_TEMP
              }
              break

            /*
            **	Aircraft and buildings always block movement. If for some reason there is an
            **	allied terrain object, that blocks movement as well.
            */
            case RTTI_TERRAIN:
            case RTTI_AIRCRAFT:
            case RTTI_BUILDING:
              return MOVE_NO

            default:
              break
          }
        } else {
          /*
          **	Cloaked enemy objects are not considered if this is a Find_Path()
          **	call.
          */
          if (!obj.Is_Techno() || (obj as TechnoClass).Cloak !== CLOAKED) {
            /*
            **	Any non-allied blockage is considered impassible if the infantry
            **	is not equipped with a weapon.
            */
            if (this.Combat_Damage() <= 0) return MOVE_NO

            switch (obj.What_Am_I()) {
              case RTTI_TERRAIN:
                return MOVE_NO

              case RTTI_INFANTRY:
                if (InfantryTypes.Raw_Ptr((obj as InfantryClass).Class).Type === INFANTRY_SPY && !type.IsDog) {
                  retval = MOVE_TEMP
                  break
                }
              // otherwise, fall thru.
              default:
                if (retval < MOVE_DESTROYABLE) retval = MOVE_DESTROYABLE
                break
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
    **	If foot soldiers cannot travel on the cell -- consider it impassable.
    */
    if (retval === MOVE_OK && !this.IsTethered && Ground[cellptr.Land_Type()]!.Cost[SPEED_FOOT] === 0) {
      return MOVE_NO
    }

    /*
    ** if a unit has the cell reserved then we just can't go in there.
    */
    if (retval === MOVE_OK && cellptr.Flag & 0x20) {
      return MOVE_NO
    }

    /*
    ** if a block of infantry has the cell reserved then there are two
    ** possibilities...
    */
    if (cellptr.InfType !== HOUSE_NONE) {
      if (house.Is_Ally_Housestype(cellptr.InfType)) {
        if ((cellptr.Flag & 0x1F) === 0x1F) {
          if (retval < MOVE_MOVING_BLOCK) retval = MOVE_MOVING_BLOCK
        }
      } else {
        if (this.Combat_Damage() > 0) {
          if (retval < MOVE_DESTROYABLE) {
            retval = MOVE_DESTROYABLE
          }
        } else {
          return MOVE_NO
        }
      }
    }

    /*
    **	If it is still ok to move the infantry, then perform the last check
    **	to see if the cell is already full of infantry.
    */
    if (retval === MOVE_OK && (cellptr.Flag & 0x1F) === 0x1F) {
      return MOVE_NO
    }

    /*
    **	Return with the most severe reason why this cell would be impassable.
    */
    return retval
  }

  override Overlap_List_Bool(redraw = false): readonly number[] {
    const Class = InfantryTypes.Raw_Ptr(this.Class)
    if (Class.IsDog) {
      return Coord_Spillage_List(this.Coord, 24 + (this.Doing === DO_DOG_MAUL ? 40 : 0) + (this.Doing >= DO_GUN_DEATH && this.Doing <= DO_FIRE_DEATH ? 40 : 0))
    }

    /*
    **	The default infantry rectangle will be as large as the largest shape the infantry
    **	can be.
    */
    let rect = { X: -16, Y: -24, Width: 32, Height: 36 }

    /*
    **	If this is for a visual change redraw, then the overlap list will be based
    **	on the actual dimensions of the shape data. If the dimensions have already
    **	been calculated then use them, otherwise, use the default large rectangle
    **	previously created.
    */
    if (this.Height === 0 && !this.IsSelected && redraw && Class.DimensionData !== null) {
      const shape = Class.Frame_Dimensions(this.Get_Image_Data(), this.Shape_Number())
      rect = { ...shape, X: shape.X - 2, Y: shape.Y + 4 }
    }
    return Coord_Spillage_List_Rect(this.Coord, rect, true)
  }

  override Can_Fire(target: number, which = 0): number {
    /*
    ** If a medic is shooting at a healed target, let's declare the target
    ** illegal so he won't be constantly healing healed infantrymen.
    */
    if (this.Combat_Damage() < 0) {
      const targ = As_Techno(target)
      if (targ === null || targ.Health_Ratio() >= Rule.ConditionGreen) {
        return FIRE_ILLEGAL
      }
    }

    /*
    **	If this unit cannot fire while moving, then bail.
    */
    if (this.IsDriving || (Target_Legal(this.NavCom) && this.Doing !== DO_NOTHING && !MasterDoControls[this.Doing]!.Interrupt)) {
      return FIRE_MOVING
    }

    return super.Can_Fire(target, which)
  }

  override Enter_Idle_Mode(_initial = false): void {
    const house = Houses.Raw_Ptr(this.House)
    let order: number = MISSION_GUARD

    if (Target_Legal(this.TarCom)) {
      order = MISSION_ATTACK
      if (this.Mission === MISSION_SABOTAGE) {
        order = MISSION_SABOTAGE
      }
      if (this.Mission === MISSION_CAPTURE) {
        order = MISSION_CAPTURE
      }
    } else {
      this.Handle_Navigation_List()

      if (Target_Legal(this.NavCom)) {
        order = MISSION_MOVE
        if (this.Mission === MISSION_CAPTURE) {
          order = MISSION_CAPTURE
        }
        if (this.Mission === MISSION_SABOTAGE) {
          order = MISSION_SABOTAGE
        }
      } else {
        if (this.Mission === MISSION_GUARD || this.Mission === MISSION_GUARD_AREA || (this.Mission !== MISSION_NONE && (MissionControl[this.Mission]!.IsParalyzed || MissionControl[this.Mission]!.IsZombie))) {
          return
        }

        if (InfantryTypes.Raw_Ptr(this.Class).IsDog) {
          if (house.IsHuman || this.Team !== -1) {
            order = MISSION_GUARD
          } else {
            order = MISSION_GUARD_AREA
            this.ArchiveTarget = As_Target_Cell(Coord_Cell(this.Center_Coord()))
          }
        } else {
          if (house.IsHuman || this.Team !== -1) {
            order = MISSION_GUARD
          } else {
            if (house.IQ < Rule.IQGuardArea) {
              order = MISSION_GUARD
            } else {
              if (this.Is_Weapon_Equipped()) {
                order = MISSION_GUARD_AREA
              } else {
                order = MISSION_GUARD
              }
            }
          }
        }
      }
    }
    this.Assign_Mission(order)
  }

  override Random_Animate(): boolean {
    if (this.Is_Ready_To_Random_Animate()) {
      const type = InfantryTypes.Raw_Ptr(this.Class)
      const house = Houses.Raw_Ptr(this.House)
      this.IdleTimer.Set(Random_Pick(Int_Times_Fixed(TICKS_PER_MINUTE / 2, Rule.RandomAnimateTime), Int_Times_Fixed(TICKS_PER_MINUTE * 2, Rule.RandomAnimateTime)))

      /*
      **	Scared infantry will always follow the golden rule of civilians;
      **		"When in darkness or in doubt, run in circles, scream, and shout!"
      */
      if (type.IsFraidyCat && !house.IsHuman && this.Fear > FEAR_ANXIOUS) {
        this.Scatter(0, true)
        return true
      }

      switch (Random_Pick(0, 10)) {
        case 0:
          if (type.IsDog) {
            this.Do_Action(DO_IDLE1)
          }
          break

        case 1:
          this.Do_Action(DO_SALUTE1)
          break

        case 2:
          this.Do_Action(DO_SALUTE2)
          break

        case 3:
          this.Do_Action(DO_GESTURE1)
          break

        case 4:
          this.Do_Action(DO_GESTURE2)
          break

        case 5:
          this.Do_Action(DO_IDLE1)
          break

        case 6:
          this.Mark(MARK_CHANGE_REDRAW)
          this.PrimaryFacing.Set(Facing_Dir(Random_Pick(FACING_N, FACING_NW)))
          this.Mark(MARK_CHANGE_REDRAW)
          break

        case 7:
          this.Do_Action(DO_IDLE2)
          this.Mark(MARK_CHANGE_REDRAW)
          this.PrimaryFacing.Set(Facing_Dir(Random_Pick(FACING_N, FACING_NW)))
          this.Mark(MARK_CHANGE_REDRAW)
          if (!this.IsSelected && this.IsOwnedByPlayer && type.Type === INFANTRY_TANYA && Sim_Random_Pick(0, 2) === 0) {
            Sound_Effect_Coordinate(VOC_TANYA_SHAKE, this.Coord)
          }
          break

        /*
        **	On occasion, civilian types will wander about.
        */
        case 8:
          this.Mark(MARK_CHANGE_REDRAW)
          this.PrimaryFacing.Set(Facing_Dir(Random_Pick(FACING_N, FACING_NW)))
          this.Mark(MARK_CHANGE_REDRAW)
          if (!house.IsHuman && type.IsFraidyCat) {
            this.Scatter(0, true)
          }
          break

        case 9:
        case 10:
          this.Mark(MARK_CHANGE_REDRAW)
          this.PrimaryFacing.Set(Facing_Dir(Random_Pick(FACING_N, FACING_NW)))
          this.Mark(MARK_CHANGE_REDRAW)
      }
      return true
    }
    return false
  }

  override Scatter(threat: number, forced = false, nokidding = false): void {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    /*
    **	A unit that is in the process of going somewhere will never scatter.
    */
    if (this.IsDriving) forced = false

    /*
    **	Certain missions prevent scattering regardless of whether it would be
    **	a good idea or not. For MISSION_NONE the C++ reads in front of the table, where
    **	its memory holds zeros: no scattering.
    */
    if (!MissionControl[this.Mission]?.IsScatter && !forced) return

    /*
    **	If the infantry is currently engaged in legitimate combat, then don't
    **	scatter unless forced to.
    */
    if (!type.IsFraidyCat && Target_Legal(this.TarCom) && !forced) return

    /*
    **	Don't scatter if performing an action that can't be interrupted.
    */
    if (this.Doing !== DO_NOTHING && !MasterDoControls[this.Doing]!.Interrupt) return

    /*
    **	For human players, don't scatter the infantry, if the special
    **	flag has not been enabled that allows infantry scatter.
    */
    if (!Rule.IsScatter && !nokidding && Houses.Raw_Ptr(this.House).IsHuman && !forced && this.Team === -1) return

    if (forced || type.IsFraidyCat) {
      let toface: number

      if (threat) {
        toface = Dir_Facing(Direction8(threat, this.Coord))
        toface = (toface + Random_Pick(0, 4) - 2) & 0x07
      } else {
        const coord = Coord_Fraction(this.Center_Coord())

        if (coord !== 0x00800080) {
          toface = Dir_Facing(Desired_Facing8(0x0080, 0x0080, Coord_X(coord), Coord_Y(coord)))
        } else {
          toface = Dir_Facing(this.PrimaryFacing.Current())
        }
        toface = (toface + Random_Pick(0, 4) - 2) & 0x07
      }

      let newcell = 0
      let altcell = 0
      let face: number
      for (face = FACING_N; face < FACING_COUNT; face++) {
        const newface = (toface + face) & 0x07
        newcell = Adjacent_Cell(Coord_Cell(this.Coord), newface)

        if (Map.In_Radar(newcell) && this.Can_Enter_Cell(newcell) === MOVE_OK) {
          if (altcell === 0) altcell = newcell
          if (!Map.Array[newcell]!.Is_Bridge_Here()) break
        }
      }
      if (face === FACING_COUNT) {
        newcell = 0
      }

      if (newcell === 0) {
        newcell = altcell
      }

      if (newcell !== 0) {
        this.Assign_Mission(MISSION_MOVE)
        this.Assign_Destination(As_Target_Cell(newcell))
      }
    }
  }

  Do_Action(todo: number, force = false): boolean {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    if (todo === DO_NOTHING || type.DoControls[todo]!.Count === 0) {
      return false
    }

    if (type.Type === INFANTRY_SPY && todo >= DO_GESTURE1) {
      todo = DO_IDLE1 + Random_Pick(0, 1)
    }

    if (todo !== this.Doing && (this.Doing === DO_NOTHING || force || MasterDoControls[this.Doing]!.Interrupt)) {
      this.Mark(MARK_OVERLAP_UP)
      this.Doing = todo
      this.Mark(MARK_OVERLAP_DOWN)
      if (todo === DO_IDLE1 || todo === DO_IDLE2) {
        this.Stage.Set_Rate(Options.Normalize_Delay(MasterDoControls[this.Doing]!.Rate))
      } else {
        this.Stage.Set_Rate(MasterDoControls[this.Doing]!.Rate)
      }
      this.Stage.Set_Stage(0)

      /*
      **	Kludge to make sure that if infantry is in the dying animation, it isn't still
      **	moving as well.
      */
      if (this.Strength === 0) {
        this.Stop_Driver()
      }

      /*
      **	Since the animation sequence might be interrupted. Set any flags
      **	necessary so that if interrupted, the affect on the infantry is
      **	still accomplished.
      */
      switch (todo) {
        case DO_LIE_DOWN:
          this.IsProne = true
          break

        case DO_GET_UP:
          this.IsProne = false
          break

        default:
          break
      }

      return true
    }

    return false
  }

  override Stop_Driver(): boolean {
    if (this.Head_To_Coord()) {
      /*
      **	Remove the "reservation" bit in the destination location.
      */
      this.Clear_Occupy_Bit_Coordinate(this.Head_To_Coord())
    }

    /*
    **	Set the occupation bit at the current location.
    */
    this.Set_Occupy_Bit_Coordinate(this.Coord)

    if (InfantryTypes.Raw_Ptr(this.Class).IsDog) {
      this.Do_Action(DO_STAND_READY)
    } else {
      if (this.IsProne) {
        this.Do_Action(DO_PRONE)
      } else {
        this.Do_Action(DO_STAND_READY)
      }
    }

    if (this.Can_Enter_Cell(Coord_Cell(this.Coord)) === MOVE_OK) {
      this.IsZoneCheat = false
    } else {
      this.IsZoneCheat = true
    }

    return super.Stop_Driver()
  }

  override Start_Driver(headto: Ref<number>): boolean {
    const old = headto.Value

    /*
    **	Convert the head to coordinate to a legal sub-position location.
    */
    headto.Value = Map.Array[Coord_Cell(headto.Value)]!.Closest_Free_Spot(Coord_Move(headto.Value, this.Direction_Coordinate(headto.Value) + DIR_S, 0x007C))
    if (!headto.Value && this.Can_Enter_Cell(Coord_Cell(old)) === MOVE_OK) {
      // Here headto is 0, so the C++ takes the direction to the corner of the map.
      headto.Value = Map.Array[Coord_Cell(old)]!.Closest_Free_Spot(Coord_Move(old, this.Direction_Coordinate(headto.Value) + DIR_S, 0x0080), true)
    }

    /*
    **	If the infantry started moving, then fixup the occupation bits.
    */
    if (headto.Value && super.Start_Driver(headto)) {
      if (!this.IsActive) return false

      /*
      **	Remove the occupation bit from the infantry's current location.
      */
      this.Clear_Occupy_Bit_Coordinate(this.Coord)

      /*
      **	Set the occupation bit for the new headto location.
      */
      this.Set_Occupy_Bit_Coordinate(headto.Value)
      return true
    }

    return false
  }

  override Limbo(): boolean {
    if (!this.IsInLimbo) {
      this.Stop_Driver()

      this.Clear_Occupy_Bit_Coordinate(this.Coord)
    }
    return super.Limbo()
  }

  override Fire_At(target: number, which = 0): BulletClass | null {
    this.Mark(MARK_OVERLAP_UP)
    this.IsFiring = false
    this.Mark(MARK_OVERLAP_DOWN)

    const bullet = super.Fire_At(target, which)
    if (bullet !== null && !this.IsInLimbo) {
      /*
      **	For fraidycat infantry that run out of ammo, always go into
      **	a maximum fear state at that time.
      */
      if (InfantryTypes.Raw_Ptr(this.Class).IsFraidyCat && this.Ammo === 0) {
        this.Fear = FEAR_MAXIMUM
        if (this.Mission === MISSION_ATTACK || this.Mission === MISSION_HUNT) {
          this.Assign_Mission(MISSION_GUARD)
        }
      }
    }
    return bullet
  }

  override Unlimbo(coord: number, facing = DIR_N): boolean {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    /*
    **	Make sure that the infantry start in a legal position on the map.
    */
    coord = Map.Array[Coord_Cell(coord)]!.Closest_Free_Spot(coord, G.ScenarioInit !== 0)
    if (coord === 0) {
      return false
    }

    if (super.Unlimbo(coord, facing)) {
      /*
      **	Ensure that the owning house knows about the
      **	new object.
      */
      const house = Houses.Raw_Ptr(this.House)
      house.IScan |= 1 << type.Type
      house.ActiveIScan |= 1 << type.Type

      /*
      **	If there is no sight range, then this object isn't discovered by the player unless
      **	it actually appears in a cell mapped by the player.
      */
      if (type.SightRange === 0) {
        this.IsDiscoveredByPlayer = false
      }

      this.Set_Occupy_Bit_Coordinate(coord)
      return true
    }
    return false
  }

  override Greatest_Threat(threat: number): number {
    const type = InfantryTypes.Raw_Ptr(this.Class)
    const house = Houses.Raw_Ptr(this.House)

    /*
    **	Engineers consider only buildings that can be captured as being a threat. All others
    **	are ignored. If there is a building that needs to be recaptured and it is nearby
    **	then automatically head toward it to recapture it.
    */
    if (!house.IsHuman && type.IsCapture && !this.Is_Weapon_Equipped()) {
      if (house.ToCapture !== TARGET_NONE && this.Distance_Target(house.ToCapture) < 0x0F00) {
        return house.ToCapture
      }
      threat = threat | THREAT_CAPTURE
    }

    if (!this.Is_Weapon_Equipped()) {
      if (!type.IsCapture && type.Type !== INFANTRY_RENOVATOR && type.Type !== INFANTRY_SPY && type.Type !== INFANTRY_THIEF) {
        return TARGET_NONE
      }
    }

    /*
    **	Special hack to make Tanya not auto-fire if controlled by a
    **	human player.
    */
    if (type.Type === INFANTRY_TANYA && house.IsHuman) {
      return TARGET_NONE
    }

    if (type.PrimaryWeapon !== null) {
      threat = threat | type.PrimaryWeapon.Allowed_Threats()
    }
    if (type.SecondaryWeapon !== null) {
      threat = threat | type.SecondaryWeapon.Allowed_Threats()
    }

    /*
    **	Organic weapon types don't consider anything but infantry to be a threat. Such
    **	weapon types would be the dog jaw and the medic first aid kit.
    */
    if (this.Is_Weapon_Equipped() && type.PrimaryWeapon!.WarheadPtr!.IsOrganic) {
      threat = threat & ~(THREAT_BUILDINGS | THREAT_VEHICLES | THREAT_BOATS | THREAT_AIR)
    }

    /*
    **	Human controlled infantry don't automatically fire upon buildings.
    */
    if (this.Is_Weapon_Equipped() && house.IsHuman) {
      threat = threat & ~THREAT_BUILDINGS
    }

    /*
    **	If this is a bomber type, then allow buildings to be considered a threat.
    */
    if (type.IsBomber && !house.IsHuman) {
      threat = threat | THREAT_BUILDINGS
    }

    /*
    ** Special hack: if it's a thief, then the only possible objects to
    ** consider are tiberium-processing objects (silos & refineries).
    */
    if (type.Type === INFANTRY_THIEF) {
      threat = threat | THREAT_CAPTURE | THREAT_TIBERIUM
    }
    return super.Greatest_Threat(threat)
  }

  override Response_Select(): void {
    if (!G.AllowVoice) return
    const type = InfantryTypes.Raw_Ptr(this.Class)

    if (type.IsCivilian && type.Type !== INFANTRY_EINSTEIN) {
      const response = type.IsFemale ? VOC_GIRL_YEAH : VOC_GUY_YEAH
      Sound_Effect(response, fixed(1), this.ID + 1)
    } else {
      const _eng_response = [VOC_ENG_YES, VOC_ENG_ENG]
      const _ein_response = [VOC_E_AH]
      const _dog_response = [VOC_DOG_YES]
      const _spy_response = [VOC_SPY_COMMANDER, VOC_SPY_YESSIR]
      const _medic_response = [VOC_MED_REPORTING, VOC_MED_YESSIR]
      const _tanya_response = [VOC_TANYA_YEA, VOC_TANYA_YES, VOC_TANYA_WHATS]
      const _thief_response = [VOC_THIEF_YEA, VOC_THIEF_WHAT]
      const _default_response = [VOC_ACKNOWL, VOC_REPORT, VOC_REPORT, VOC_YESSIR, VOC_YESSIR, VOC_READY, VOC_AWAIT]
      const _stavros = [VOC_STAVCMDR, VOC_STAVYES]
      const _mechanic_response = [VOC_MECHHOWDY1, VOC_MECHHUH1, VOC_MECHLAFF1]
      const _shock_response = [VOC_STYES1, VOC_STJUMP1, VOC_STJUICE1]

      let response: number[]
      let house = G.PlayerPtr!.ActLike
      switch (type.Type) {
        case INFANTRY_GENERAL:
          if (house !== HOUSE_USSR && house !== HOUSE_BAD) {
            response = _stavros
          } else {
            response = _default_response
          }
          house = HOUSE_USSR
          break

        case INFANTRY_DOG:
          response = _dog_response
          break

        case INFANTRY_EINSTEIN:
          response = _ein_response
          break

        case INFANTRY_SPY:
          response = _spy_response
          if (house === HOUSE_USSR) {
            response = _default_response
          }
          break

        case INFANTRY_MEDIC:
          response = _medic_response
          break

        case INFANTRY_MECHANIC:
          response = _mechanic_response
          break

        case INFANTRY_SHOCK:
          response = _shock_response
          break

        case INFANTRY_TANYA:
          response = _tanya_response
          break

        case INFANTRY_THIEF:
          response = _thief_response
          break

        case INFANTRY_RENOVATOR:
          response = _eng_response
          break

        default:
          response = _default_response
          break
      }
      Sound_Effect(response[Sim_Random_Pick(0, response.length - 1)]!, fixed(1), this.ID + 1, 0, house)
    }
  }

  override Response_Move(): void {
    if (!G.AllowVoice) return
    const type = InfantryTypes.Raw_Ptr(this.Class)

    if (type.IsCivilian && type.Type !== INFANTRY_EINSTEIN) {
      const response = type.IsFemale ? VOC_GIRL_OKAY : VOC_GUY_OKAY
      Sound_Effect(response, fixed(1), this.ID + 1)
    } else {
      const _eng_response = [VOC_ENG_AFFIRM, VOC_ENG_AFFIRM]
      const _ein_response = [VOC_E_OK, VOC_E_YES]
      const _dog_response = [VOC_DOG_BARK]
      const _spy_response = [VOC_SPY_ONWAY, VOC_SPY_KING, VOC_SPY_INDEED]
      const _medic_response = [VOC_MED_AFFIRM, VOC_MED_MOVEOUT]
      const _tanya_response = [VOC_TANYA_THERE, VOC_TANYA_ROCK]
      const _thief_response = [VOC_THIEF_MOVEOUT, VOC_THIEF_OKAY, VOC_THIEF_AFFIRM]
      const _default_response = [VOC_ROGER, VOC_RIGHT_AWAY, VOC_UGOTIT, VOC_AFFIRM, VOC_AFFIRM]
      const _stavros = [VOC_STAVMOV, VOC_STAVCRSE]
      const _mechanic = [VOC_MECHYES1, VOC_MECHRISE1, VOC_MECHHEAR1, VOC_MECHBOSS1]
      const _shock = [VOC_STPOWER1, VOC_STDANCE1, VOC_STCHRGE1]

      let response: number[]
      let house = G.PlayerPtr!.ActLike
      switch (type.Type) {
        case INFANTRY_GENERAL:
          if (house !== HOUSE_USSR && house !== HOUSE_BAD) {
            response = _stavros
          } else {
            response = _default_response
          }
          house = HOUSE_USSR
          break

        case INFANTRY_DOG:
          response = _dog_response
          break

        case INFANTRY_EINSTEIN:
          response = _ein_response
          break

        case INFANTRY_RENOVATOR:
          response = _eng_response
          break

        case INFANTRY_SPY:
          response = _spy_response
          if (house === HOUSE_USSR) {
            response = _default_response
          }
          break

        case INFANTRY_MEDIC:
          response = _medic_response
          break

        case INFANTRY_MECHANIC:
          response = _mechanic
          break

        case INFANTRY_SHOCK:
          response = _shock
          break

        case INFANTRY_TANYA:
          response = _tanya_response
          break

        case INFANTRY_THIEF:
          response = _thief_response
          break

        default:
          response = _default_response
          break
      }
      Sound_Effect(response[Sim_Random_Pick(0, response.length - 1)]!, fixed(1), this.ID + 1, 0, house)
    }
  }

  override Response_Attack(): void {
    if (!G.AllowVoice) return
    const type = InfantryTypes.Raw_Ptr(this.Class)

    if (type.IsCivilian && type.Type !== INFANTRY_EINSTEIN) {
      const response = type.IsFemale ? VOC_GIRL_OKAY : VOC_GUY_OKAY
      Sound_Effect(response, fixed(1), this.ID + 1)
    } else {
      const _eng_response = [VOC_ENG_AFFIRM, VOC_ENG_AFFIRM]
      const _dog_response = [VOC_DOG_GROWL2]
      const _ein_response = [VOC_E_OK, VOC_E_YES]
      const _spy_response = [VOC_SPY_ONWAY, VOC_SPY_KING, VOC_SPY_INDEED]
      const _medic_response = [VOC_MED_AFFIRM, VOC_MED_MOVEOUT]
      const _tanya_response = [VOC_TANYA_CHEW, VOC_TANYA_CHING, VOC_TANYA_LAUGH]
      const _thief_response = [VOC_NONE]
      const _default_response = [VOC_RIGHT_AWAY, VOC_AFFIRM, VOC_AFFIRM, VOC_UGOTIT, VOC_NO_PROB, VOC_YESSIR, VOC_YESSIR, VOC_YESSIR]
      const _stavros = [VOC_STAVCRSE]
      const _mechanic = [VOC_MECHYEEHAW1, VOC_MECHHOTDIG1, VOC_MECHWRENCH1]
      const _shock = [VOC_STLIGHT1, VOC_STBURN1, VOC_STCRISP1, VOC_STSHOCK1]

      let response: number[]
      let house = G.PlayerPtr!.ActLike
      switch (type.Type) {
        case INFANTRY_GENERAL:
          if (house !== HOUSE_USSR && house !== HOUSE_BAD) {
            response = _stavros
          } else {
            response = _default_response
          }
          house = HOUSE_USSR
          break

        case INFANTRY_DOG:
          response = _dog_response
          break

        case INFANTRY_SPY:
          response = _spy_response
          if (house === HOUSE_USSR) {
            response = _default_response
          }
          break

        case INFANTRY_EINSTEIN:
          response = _ein_response
          break

        case INFANTRY_RENOVATOR:
          response = _eng_response
          break

        case INFANTRY_MEDIC:
          response = _medic_response
          break

        case INFANTRY_MECHANIC:
          response = _mechanic
          break

        case INFANTRY_SHOCK:
          response = _shock
          break

        case INFANTRY_TANYA:
          response = _tanya_response
          break

        case INFANTRY_THIEF:
          response = _thief_response
          break

        default:
          response = _default_response
          break
      }
      Sound_Effect(response[Sim_Random_Pick(0, response.length - 1)]!, fixed(1), this.ID + 1, 0, house)
    }
  }

  override What_Action_Object(object: ObjectClass): number {
    const type = InfantryTypes.Raw_Ptr(this.Class)
    const house = Houses.Raw_Ptr(this.House)

    let action = super.What_Action_Object(object)

    /*
    ** If this is an engineer/renovator, we have to make some adjustments.
    ** If the cursor is over an enemy building, return action-none.  If it's
    ** over a friendly building, we have to return action-capture so he can
    ** renovate it.
    ** However, abort the whole thing if the building is a barrel or mine.
    */
    if (type.Type === INFANTRY_RENOVATOR && object.What_Am_I() === RTTI_BUILDING && house.IsPlayerControl) {
      const bldg = object as BuildingClass
      const bldgtype = BuildingTypes.Raw_Ptr(bldg.Class)
      if (bldgtype.IsRepairable) {
        if (house.Is_Ally_Object(bldg)) {
          if (bldg.Health_Ratio() === fixed(1)) {
            return ACTION_NO_GREPAIR
          }
          return ACTION_GREPAIR
        } else {
          if (bldgtype.IsCaptureable) {
            if (bldg.Health_Ratio() <= G.EngineerCaptureLevel) {
              return ACTION_CAPTURE
            }
            return ACTION_DAMAGE
          }
        }
      }
    }

    /*
    ** If this is a medic, and the cursor's over a friendly infantryman,
    ** execute an action-attack.  In CSII, if this is a mechanic and the
    ** cursor's over a friendly vehicle, execute an action-attack.
    */
    if (this.Combat_Damage() < 0 && house.IsPlayerControl) {
      if (house.Is_Ally_Object(object)) {
        if ((object.What_Am_I() === RTTI_INFANTRY && object !== this && type.Type === INFANTRY_MEDIC) ||
          (type.Type === INFANTRY_MECHANIC && (object.What_Am_I() === RTTI_UNIT || object.What_Am_I() === RTTI_AIRCRAFT))) {
          if (object.Health_Ratio() < Rule.ConditionGreen) {
            // If it's a mechanic force-moving into an APC, don't try to heal it.
            if (!(type.Type === INFANTRY_MECHANIC && object.What_Am_I() === RTTI_UNIT && UnitTypes.Raw_Ptr((object as UnitClass).Class).Type === UNIT_APC && (Keyboard.Down(Options.KeyForceMove1) || Keyboard.Down(Options.KeyForceMove2)))) {
              return ACTION_HEAL
            }
          }
        }
        if (!object.Is_Techno() || !(object as TechnoClass).Techno_Type_Class()!.Max_Passengers()) {
          if (action === ACTION_GUARD_AREA || action === ACTION_MOVE) {
            return action
          }
          return ACTION_SELECT
        }
      } else {
        return ACTION_NOMOVE
      }
    }

    /*
    ** Dogs can only attack infantrymen
    */
    if (type.IsDog && action === ACTION_ATTACK && object.What_Am_I() !== RTTI_INFANTRY) {
      action = ACTION_NONE
    }

    /*
    **	See if it's a commando, and if he's attacking a building,
    ** have him return ACTION_SABOTAGE instead
    */
    if (type.IsBomber && action === ACTION_ATTACK && object.What_Am_I() === RTTI_BUILDING) {
      /*
      ** Hack: Tanya should shoot barrels, bomb other structures.
      */
      if (BuildingTypes.Raw_Ptr((object as BuildingClass).Class).IsRepairable) {
        return ACTION_SABOTAGE
      } else {
        return ACTION_ATTACK
      }
    }

    /*
    ** See if this infantry is trying to move onto where a land mine is.
    */
    if (action === ACTION_NONE && object.What_Am_I() === RTTI_BUILDING && house.IsPlayerControl) {
      const blah = BuildingTypes.Raw_Ptr((object as BuildingClass).Class).Type
      if (blah === STRUCT_AVMINE || blah === STRUCT_APMINE) return ACTION_MOVE
    }

    /*
    **	There is no self-select action available for infantry types.
    */
    if (action === ACTION_SELF) {
      action = ACTION_NONE
    }

    /*
    **	Check to see if it can enter a transporter.
    */
    if (house.Is_Ally_Object(object) && house.IsPlayerControl && object.Is_Techno()) {
      if (object.What_Am_I() !== RTTI_VESSEL || VesselTypes.Raw_Ptr((object as VesselClass).Class).Type !== VESSEL_CARRIER) {
        switch (this.Transmit_Message_Radiomessagetype_Radio(RADIO_CAN_LOAD, object as TechnoClass)) {
          case RADIO_ROGER:
            action = ACTION_ENTER
            break

          case RADIO_NEGATIVE:
            action = ACTION_NO_ENTER
            break

          default:
            break
        }
      }
    }

    if (type.IsCapture && action === ACTION_ATTACK) {
      if (!house.Is_Ally_Object(object) && object.What_Am_I() === RTTI_BUILDING && BuildingTypes.Raw_Ptr((object as BuildingClass).Class).IsCaptureable) {
        const buildingtype = BuildingTypes.Raw_Ptr((object as BuildingClass).Class)

        if (type.Type === INFANTRY_THIEF && buildingtype.Capacity === 0) {
          action = ACTION_NONE
        } else {
          /*
          ** If we're trying to capture a building, make sure we can get
          ** to it.  Find an adjacent cell that's the same zone as us.
          ** The target circumstance is a naval yard that doesn't touch
          ** the shore - a total island.  In that case, we can't capture
          ** it, so we shouldn't show the action-capture cursor.
          */
          action = ACTION_CAPTURE
          const cell = As_Cell(object.As_Target())
          const targzone = Map.Array[As_Cell(this.As_Target())]!.Zones[type.MZone]
          const list = buildingtype.Occupy_List(false)
          let index = 0
          let found = false
          while (list[index] !== REFRESH_EOL && !found) {
            const newcell = cell + list[index++]!
            for (let i = FACING_N; i < FACING_COUNT; i++) {
              if (Map.Array[Adjacent_Cell(newcell, i)]?.Zones[type.MZone] === targzone) {
                found = true
                break
              }
            }
          }
          if (!found) {
            action = ACTION_NONE
          }
        }
      } else {
        if (!this.Is_Weapon_Equipped()) {
          action = ACTION_NONE
        }
      }
    }

    /*
    **	If it doesn't know what to do with the object, then just
    **	say it can't move there.
    */
    if (action === ACTION_NONE) action = ACTION_NOMOVE

    return action
  }

  override Active_Click_With_Actiontype_Object(action: number, object: ObjectClass): void {
    action = this.What_Action_Object(object)

    switch (action) {
      case ACTION_GREPAIR:
      case ACTION_DAMAGE:
      case ACTION_CAPTURE:
        action = ACTION_CAPTURE
        break

      case ACTION_HEAL:
        action = ACTION_ATTACK
        break

      default:
        break
    }

    super.Active_Click_With_Actiontype_Object(action, object)
  }

  override Active_Click_With_Actiontype_Cell(action: number, cell: number): void {
    super.Active_Click_With_Actiontype_Cell(action, cell)
  }

  Set_Occupy_Bit_Coordinate(coord: number): void {
    this.Set_Occupy_Bit_Cell_Int(Coord_Cell(coord), CellClass.Spot_Index(coord))
  }

  Set_Occupy_Bit_Cell_Int(cell: number, spot_index: number): void {
    const cellptr = Map.Array[cell]!

    /*
    ** Set the occupy position for the spot that we passed in
    */
    cellptr.Flag |= 1 << spot_index

    /*
    ** Record the type of infantry that now owns the cell
    */
    cellptr.InfType = this.Owner()
  }

  Clear_Occupy_Bit_Coordinate(coord: number): void {
    this.Clear_Occupy_Bit_Cell_Int(Coord_Cell(coord), CellClass.Spot_Index(coord))
  }

  Clear_Occupy_Bit_Cell_Int(cell: number, spot_index: number): void {
    const cellptr = Map.Array[cell]!

    /*
    ** Clear the occupy bit for the infantry in that cell
    */
    cellptr.Flag &= ~(1 << spot_index)

    /*
    ** If he was the last infantry recorded in the cell then
    ** remove the infantry ownership flag.
    */
    if (!(cellptr.Flag & 0x1F)) {
      cellptr.InfType = HOUSE_NONE
    }
  }

  override Full_Name(): number {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    if (this.IsTechnician) {
      return TXT_TECHNICIAN
    }

    if (type.Type === INFANTRY_SPY && !Houses.Raw_Ptr(this.House).IsPlayerControl) {
      return TXT_E1
    }

    return type.Full_Name()
  }

  override Mission_Attack(): number {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    if (type.IsBomber && As_Building(this.TarCom) !== null) {
      this.Assign_Destination(this.TarCom)
      this.Assign_Mission(MISSION_SABOTAGE)
      return 1
    }

    if (type.IsCapture && As_Building(this.TarCom) !== null) {
      this.Assign_Destination(this.TarCom)
      this.Assign_Mission(MISSION_CAPTURE)
      return 1
    }

    return super.Mission_Attack()
  }

  override What_Action_Cell(cell: number): number {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    let action = super.What_Action_Cell(cell)

    /*
    ** Dogs can only attack infantrymen
    */
    if (type.IsDog && action === ACTION_ATTACK) {
      action = ACTION_NONE
    }

    /*
    ** If this is a medic, and the cursor's over a friendly infantryman,
    ** execute an action-attack.
    */
    if (this.Combat_Damage() < 0 && Houses.Raw_Ptr(this.House).IsPlayerControl) {
      if (action === ACTION_ATTACK) {
        action = ACTION_NOMOVE
      }
    }

    /*
    **	Demolitioners may destroy a bridge
    */
    if (type.IsBomber && action === ACTION_MOVE && !Special.IsCaptureTheFlag) {
      switch (Map.Array[cell]!.TType) {
        case TEMPLATE_BRIDGE1:
        case TEMPLATE_BRIDGE2:
        case TEMPLATE_BRIDGE1H:
        case TEMPLATE_BRIDGE2H:
        case TEMPLATE_BRIDGE_1A:
        case TEMPLATE_BRIDGE_1B:
        case TEMPLATE_BRIDGE_2A:
        case TEMPLATE_BRIDGE_2B:
          return ACTION_SABOTAGE
      }
    }

    return action
  }

  override Class_Of(): InfantryTypeClass {
    return InfantryTypes.Raw_Ptr(this.Class)
  }

  static INI_Name(): string {
    return 'INFANTRY'
  }

  /**
   * INI entry format:
   *   Housename, Typename, Strength, Cellnum, CellSublocation, Missionname, Facingnum, Triggername
   */
  static Read_INI(ini: CCINIClass): void {
    const len = ini.Entry_Count(InfantryClass.INI_Name())
    for (let index = 0; index < len; index++) {
      const entry = ini.Get_Entry(InfantryClass.INI_Name(), index)

      /*
      **	Get an infantry entry. As strtok does, this takes several commas in a row for one.
      */
      const tokens = ini.Get_String(InfantryClass.INI_Name(), entry, null, 128).split(/[,\n\r]+/).filter((token) => token !== '')
      const strtok = (): string => tokens.shift() ?? ''

      /*
      **	1st token: house name.
      */
      const inhouse = HouseTypeClass.From_Name(strtok())
      if (inhouse !== HOUSE_NONE) {
        /*
        **	2nd token: infantry type name.
        */
        const classid = InfantryTypeClass.From_Name(strtok())

        if (classid !== INFANTRY_NONE) {
          const infantry = InfantryClass.New(classid, inhouse)
          if (infantry !== null) {
            /*
            **	3rd token: strength.
            */
            const strength = atoi(strtok())

            /*
            **	4th token: cell #.
            */
            const cell = atoi(strtok())

            /*
            **	5th token: cell sub-location.
            */
            const sub = atoi(strtok())
            const coord = Coord_Add(Coord_Whole(Cell_Coord(cell)), StoppingCoordAbs[sub]!)

            /*
            **	Fetch the mission and facing.
            */
            const mission = MissionClass.Mission_From_Name(strtok())
            const dir = atoi(strtok()) & 0xFF
            const tp = TriggerTypeClass.From_Name(strtok())

            infantry.Trigger = -1
            if (tp !== null) {
              const tt = Find_Or_Make(tp)
              if (tt !== null) {
                tt.AttachCount++
                infantry.Trigger = tt.ID
              }
            }

            if (infantry.Unlimbo(coord, dir)) {
              const maxstrength = infantry.Class_Of().MaxStrength
              infantry.Strength = Int_Times_Fixed(maxstrength, fixed(strength, 256))
              if (infantry.Strength > maxstrength - 3) infantry.Strength = maxstrength
              if (Session.Type === GAME_NORMAL || Houses.Raw_Ptr(infantry.House).IsHuman) {
                infantry.Assign_Mission(mission)
                infantry.Commence()
              } else {
                infantry.Enter_Idle_Mode()
              }
            } else {
              /*
              **	If the infantry could not be unlimboed, then this is a big error.
              **	Delete the infantry.
              */
              infantry.Delete()
            }
          }
        }
      }
    }
  }

  Fear_AI(): void {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    /*
    **	After a time, the infantry will gain courage.
    */
    if (this.Fear > 0) {
      this.Fear--

      /*
      **	When an armed civilian becomes unafraid, he will then reload
      **	another clip into his pistol.
      */
      if (this.Fear === 0 && this.Ammo === 0 && this.Is_Weapon_Equipped()) {
        this.Ammo = type.MaxAmmo
      }

      /*
      **	Stand up if brave and lie down if afraid.
      */
      if (this.IsProne) {
        if (this.Fear < FEAR_ANXIOUS) {
          this.Do_Action(DO_GET_UP)
        }
      } else {
        /*
        **	Drop to the ground if anxious. Don't drop to the ground while moving
        **	and the special elite flag is active.
        */
        if (!type.IsDog && this.Height === 0 && this.Fear >= FEAR_ANXIOUS && !Target_Legal(this.NavCom) && !this.IsDriving) {
          this.Do_Action(DO_LIE_DOWN)
        }
      }
    }

    /*
    **	When in darkness or in doubt,
    **		run in circles, scream, and shout.
    */
    if (type.IsFraidyCat && this.Fear > FEAR_ANXIOUS && !this.IsFalling && !this.IsDriving && !Target_Legal(this.NavCom)) {
      this.Scatter(0, true)
    }
  }

  /** Returns whether it deleted the infantry. */
  Edge_Of_World_AI(): boolean {
    /*
    **	Delete this unit if it finds itself off the edge of the map and it is in
    **	guard or other static mission mode.
    */
    if (this.Team !== -1 && this.IsLocked) Teams.Raw_Ptr(this.Team).IsLeaveMap = true

    if (this.Team === -1 && this.Mission === MISSION_GUARD && !Map.In_Radar(Coord_Cell(this.Coord))) {
      this.Stun()
      this.Delete()
      return true
    }
    return false
  }

  Firing_AI(): void {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    if (Target_Legal(this.TarCom)) {
      const primary = this.What_Weapon_Should_I_Use(this.TarCom)

      if (!this.IsFiring) {
        switch (this.Can_Fire(this.TarCom, primary)) {
          case FIRE_ILLEGAL:
            if (this.Combat_Damage(primary) < 0) {
              const targ = As_Object(this.TarCom)
              if (targ !== null) {
                if ((targ.What_Am_I() === RTTI_INFANTRY && type.Type === INFANTRY_MEDIC) ||
                  (type.Type === INFANTRY_MECHANIC && (targ.What_Am_I() === RTTI_AIRCRAFT || targ.What_Am_I() === RTTI_UNIT))) {
                  if (targ.Health_Ratio() >= Rule.ConditionGreen) {
                    this.Assign_Target(TARGET_NONE)
                  }
                }
              } else {
                this.Assign_Target(TARGET_NONE)
              }
            }
            break

          case FIRE_CLOAKED:
            this.Do_Uncloak()
            break

          case FIRE_OK:
            /*
            **	Start firing animation.
            */
            if (this.IsProne) {
              this.Do_Action(DO_FIRE_PRONE)
            } else {
              this.Do_Action(DO_FIRE_WEAPON)
            }

            this.Mark(MARK_OVERLAP_UP)
            this.IsFiring = true
            this.Mark(MARK_OVERLAP_DOWN)

            this.PrimaryFacing.Set(Direction8(this.Center_Coord(), As_Coord(this.TarCom)))

            /*
            **	If the target is in range, and the NavCom is the same, then just
            **	stop and keep firing.
            */
            if (this.TarCom === this.NavCom) {
              this.NavCom = TARGET_NONE
              this.Path[0] = FACING_NONE
            }
            break
        }
      }

      /*
      **	If in the middle of firing animation, then only
      **	process that. Infantry cannot fire and move simultaneously.
      **	At some point in the firing animation process, a projectile
      **	will be launched. When the required animation frames have
      **	been completed, the firing animation stops.
      */
      let firestage = type.FireLaunch
      if (this.IsProne) firestage = type.ProneLaunch

      if (this.IsFiring && this.Stage.Fetch_Stage() === firestage) {
        this.Fire_At(this.TarCom, primary)

        /*
        **	Run away from slowly approaching projectiles.
        */
        if (type.PrimaryWeapon!.MaxSpeed < Rule.Incoming) {
          Map.Array[As_Cell(this.TarCom)]!.Incoming(this.Coord, true)
        }

        /*
        ** If it's a dog, get rid of him (he'll be re-created when he hits)
        */
        if (type.IsDog) {
          this.WasSelected = this.IsSelected
          G.ScenarioInit++
          this.Limbo()
          G.ScenarioInit--
        }
      }
    } else {
      if (this.IsFiring) {
        this.Mark(MARK_OVERLAP_UP)
        this.IsFiring = false
        this.Mark(MARK_OVERLAP_DOWN)
      }
    }
  }

  Doing_AI(): void {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    if (this.Doing === DO_NOTHING || this.Stage.Fetch_Stage() >= type.DoControls[this.Doing]!.Count) {
      switch (this.Doing) {
        default:
          if (this.IsDriving) {
            if (type.IsDog) {
              /*
              **	Dog crawl animation is actually the run animation.
              */
              if (Target_Legal(this.TarCom)) {
                this.Do_Action(DO_CRAWL, true)
              } else {
                this.Do_Action(DO_WALK, true)
              }
            } else {
              if (this.IsProne) {
                this.Do_Action(DO_CRAWL, true)
              } else {
                this.Do_Action(DO_WALK, true)
              }
            }
          } else {
            if (type.IsDog) {
              this.Do_Action(DO_STAND_READY, true)
            } else {
              if (this.IsProne) {
                this.Do_Action(DO_PRONE, true)
              } else {
                this.Do_Action(DO_STAND_READY, true)
              }
            }
          }
          break

        case DO_DOG_MAUL:
          this.Do_Action(DO_STAND_READY, true)
          break

        case DO_GUN_DEATH:
        case DO_EXPLOSION_DEATH:
        case DO_EXPLOSION2_DEATH:
        case DO_GRENADE_DEATH:
        case DO_FIRE_DEATH:
          if (this.Doing === DO_GUN_DEATH && !type.IsDog && this.Height === 0) {
            AnimClass.New(ANIM_CORPSE1, Coord_Add(this.Center_Coord(), XYP_Coord(-2, 4)))
          }
          if (this.Doing === DO_GRENADE_DEATH && !type.IsDog && this.Height === 0) {
            AnimClass.New(ANIM_CORPSE1, Coord_Add(this.Center_Coord(), XYP_Coord(-10, 3)))
          }
          if (this.Doing === DO_EXPLOSION_DEATH && !type.IsDog && this.Height === 0) {
            AnimClass.New(ANIM_CORPSE3, Coord_Add(this.Center_Coord(), XYP_Coord(-2, 4)))
          }
          if (this.Doing === DO_EXPLOSION2_DEATH && !type.IsDog && this.Height === 0) {
            AnimClass.New(ANIM_CORPSE2, this.Center_Coord())
          }
          this.Delete()
      }
    }
  }

  Movement_AI(): void {
    const type = InfantryTypes.Raw_Ptr(this.Class)

    /*
    **	Special hack check to ensure that infantry will never get stuck in a movement order if
    **	there is no place to go.
    */
    if (this.Mission === MISSION_MOVE && !Target_Legal(this.NavCom)) {
      this.Enter_Idle_Mode()
    }

    if (!this.IsFiring && !this.IsFalling && this.Doing !== DO_DOG_MAUL) {
      if (!this.IsDriving) {
        /*
        **	When in guard mode, never allow a valid navcom.
        */
        if (this.Mission === MISSION_GUARD && this.MissionQueue === MISSION_NONE && Target_Legal(this.NavCom)) {
          this.Assign_Destination(TARGET_NONE)
        }

        /*
        **	Double check to make sure it doesn't have a movement destination into a zone
        **	that it can't travel to. In such a case, abort the movement process by clearing
        **	the navigation computer.
        */
        if ((!this.IsZoneCheat || this.Can_Enter_Cell(Coord_Cell(this.Coord)) !== MOVE_NO) && !this.IsDriving && !this.IsTethered && Target_Legal(this.NavCom) && this.IsLocked && Map.Array[Coord_Cell(this.Coord)]!.Zones[type.MZone] !== Map.Array[As_Cell(this.NavCom)]!.Zones[type.MZone]) {
          // hack: if it's tanya, spy, or engineer, let 'em move there anyway.
          if (!type.IsCapture && this.Mission !== MISSION_ENTER) {
            this.Assign_Destination(TARGET_NONE)
          }
        }

        /*
        **	A head to coordinate is needed. If there is no path
        **	available, then create one.
        */
        if (Target_Legal(this.NavCom) && this.Strength && this.Mission !== MISSION_GUARD) {
          /*
          **	Determine if the next cell in the list is available
          **	to be entered. If not, then abort the path and try
          **	again.
          */
          if (this.Path[0] !== FACING_NONE && this.Can_Enter_Cell(Adjacent_Cell(Coord_Cell(this.Center_Coord()), this.Path[0]!)) !== MOVE_OK) {
            this.Path[0] = FACING_NONE
          }

          /*
          **	Check to see if the target is closer than expected. This occurs
          **	when heading toward a moving object and that object is heading
          **	toward the unit. Shorten the precalculated path to be no longer
          **	than the distance to the target.
          */
          const d = Lepton_To_Cell(this.Distance_Target(this.NavCom))
          if (d < CONQUER_PATH_MAX) {
            this.Path[d] = FACING_NONE
          }

          /*
          **	Find a path to follow if one isn't already calculated.
          */
          if (this.Path[0] === FACING_NONE) {
            /*
            **	Calculate the path from the current location to the
            **	destination indicated by the navigation computer. If there
            **	was a fundamental error with finding a path, then this
            **	indicates that basic path & movement logic needs to be
            **	aborted.
            */
            if (this.PathDelay.Value() !== 0) {
              return
            }
            if (!this.Basic_Path()) {
              /*
              **	Check to ensure that if a computer controlled unit is in
              **	hunt mode, but cannot reach the target it would like to,
              **	abort the target tracking and let the normal hunt logic
              **	assign a new one.
              */
              if (!Houses.Raw_Ptr(this.House).IsHuman && this.Mission === MISSION_HUNT) {
                this.Assign_Destination(TARGET_NONE)
                this.Assign_Target(TARGET_NONE)
              } else {
                /*
                **	If the infantry unit is close enough to the target, then
                **	tell it to stop.
                */
                if (this.Distance_Target(this.NavCom) < Rule.CloseEnoughDistance && !this.IsTethered) {
                  this.Assign_Destination(TARGET_NONE)
                } else {
                  /*
                  **	Update the try try again counter so that this
                  **	infantry unit will try again at a later time.
                  */
                  if (this.TryTryAgain) {
                    this.TryTryAgain--
                  } else {
                    if (this.IsNewNavCom) Sound_Effect(VOC_SCOLD)
                    this.IsNewNavCom = false

                    /*
                    **	Abort the target and destination process since the path
                    **	could not be found. In such a case, processing should stop
                    **	or else the game will bog down with repeated path failures.
                    **	Only perform the abort of the target is in a different zone.
                    */
                    if ((!this.IsZoneCheat || this.Can_Enter_Cell(Coord_Cell(this.Coord)) !== MOVE_NO) && this.IsLocked && Target_Legal(this.NavCom) && Map.Array[As_Cell(this.NavCom)]!.Zones[type.MZone] !== Map.Array[Coord_Cell(this.Coord)]!.Zones[type.MZone]) {
                      this.Assign_Destination(TARGET_NONE)
                    }
                    if (this.IsLocked && Target_Legal(this.TarCom) && Map.Array[As_Cell(this.TarCom)]!.Zones[type.MZone] !== Map.Array[Coord_Cell(this.Coord)]!.Zones[type.MZone]) {
                      this.Assign_Target(TARGET_NONE)
                    }
                  }
                }
              }
              this.Stop_Driver()
              return
            }
            this.TryTryAgain = PATH_RETRY
          }

          /*
          **	Determine the coordinate to head to based on the infantry's
          **	current location and the next location in the path.
          */
          const acoord = Adjacent_Coord(this.Coord, this.Path[0]!)
          const acell = Coord_Cell(acoord)

          if (this.Can_Enter_Cell(acell) !== MOVE_OK) {
            if ((this.Mission === MISSION_MOVE || this.Mission === MISSION_ENTER) && !this.IsTethered && this.Distance_Target(this.NavCom) < Rule.CloseEnoughDistance) {
              this.Assign_Destination(TARGET_NONE)
            } else {
              /*
              ** If blocked by a moving block then just exit start of move and
              ** try again next tick.
              */
              if (this.Can_Enter_Cell(acell) === MOVE_DESTROYABLE) {
                const cellptr = Map.Array[acell]!
                const object = cellptr.Cell_Object()
                if (object !== null) {
                  if (!Houses.Raw_Ptr(this.House).Is_Ally_Object(object)) {
                    this.Override_Mission(MISSION_ATTACK, object.As_Target(), TARGET_NONE)
                  }
                } else {
                  if (cellptr.Overlay !== OVERLAY_NONE && OverlayTypeClass.As_Reference(cellptr.Overlay).IsWall) {
                    this.Override_Mission(MISSION_ATTACK, As_Target_Cell(acell), TARGET_NONE)
                  }
                }
              }
            }

            this.Path[0] = FACING_NONE
            this.Stop_Driver()
            if (this.IsNewNavCom) Sound_Effect(VOC_SCOLD)
            this.IsNewNavCom = false
          } else {
            if (this.Start_Driver({ Value: acoord })) {
              if (!this.IsActive) return
              this.PrimaryFacing.Set(Direction8(this.Center_Coord(), this.Head_To_Coord()))
              if (this.IsFormationMove) {
                this.Set_Speed(Int_Times_Fixed(256, Ground[Map.Array[Coord_Cell(this.Coord)]!.Land_Type()]!.Cost[this.FormationSpeed]!))
              } else {
                this.Set_Speed(0xFF)
              }

              if (type.IsDog) {
                /*
                **	Dog crawl animation is actually the run animation.
                */
                if (Target_Legal(this.TarCom)) {
                  this.Do_Action(DO_CRAWL)
                } else {
                  this.Do_Action(DO_WALK)
                }
              } else {
                if (this.IsProne) {
                  this.Do_Action(DO_CRAWL)
                } else {
                  this.Do_Action(DO_WALK)
                }
              }
            }
          }
        }
      } else {
        /*
        **	The infantry knows where it should be headed, so head there. Check
        **	to see if the infantry is "close enough" to the desired location that
        **	it should just consider itself to have arrived. In this case, force
        **	the infantry to the destination location and mark this path step
        **	as complete.
        */
        this.Mark(MARK_UP)
        if (this.Distance_Coordinate(this.Head_To_Coord()) < 0x0010) {
          this.Path.copyWithin(0, 1)
          this.Path[this.Path.length - 1] = FACING_NONE
          this.Coord = this.Head_To_Coord()
          this.Per_Cell_Process(PCP_END)
          if (!this.IsActive || this.IsInLimbo) return

          this.Stop_Driver()
          if (!this.IsActive || this.IsInLimbo) return

          if (Coord_Cell(this.Coord) === As_Cell(this.NavCom)) {
            this.NavCom = TARGET_NONE
            if (this.Mission === MISSION_MOVE) {
              this.Enter_Idle_Mode()
            }
            this.Path[0] = FACING_NONE
          }
        } else {
          let movespeed = this.Speed

          /*
          **	When prone, the infantry moves at half speed or double
          **	speed. This depends on whether the infantry actually has
          **	prone animation stages. Civilians don't, and so they
          **	run instead.
          */
          if (type.IsDog && Target_Legal(this.TarCom)) {
            movespeed *= 2
          }

          if (this.IsProne && !type.IsDog) {
            if (type.IsFraidyCat && !type.IsCrawling) {
              movespeed = this.Speed * 2
            } else {
              movespeed = (this.Speed / 2) | 0
            }
          }

          if (this.IsTethered) {
            this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_REDRAW)
          }

          /*
          **	Advance the infantry as far as it should go.
          */
          let maxspeed = Math.min(Int_Times_Fixed(Int_Times_Fixed(type.MaxSpeed, this.SpeedBias), Houses.Raw_Ptr(this.House).GroundspeedBias), MPH_LIGHT_SPEED)

          if (this.IsFormationMove) maxspeed = this.FormationMaxSpeed

          this.Coord = Coord_Move(this.Coord, this.Direction_Coordinate(this.Head_To_Coord()), Int_Times_Fixed(maxspeed, fixed(movespeed, 256)))
        }
        this.Mark(MARK_DOWN)
      }
      this.IsNewNavCom = false
    }
  }

  override Get_Image_Data(): unknown {
    if (!this.IsOwnedByPlayer && InfantryTypes.Raw_Ptr(this.Class).Type === INFANTRY_SPY) {
      return Retrieve('E1.SHP')
    }
    return super.Get_Image_Data()
  }

  override Is_Ready_To_Random_Animate(): boolean {
    /*
    **	See if the base classes (more rudimentary checking) determines that idle animations
    **	cannot occur. If they cannot, then return with the failure code.
    */
    if (!super.Is_Ready_To_Random_Animate()) {
      return false
    }

    /*
    **	While the infantry is in the air (such as when paradropping), it won't be allowed
    **	to idle animate.
    */
    if (this.Height > 0) {
      return false
    }

    /*
    **	When the infantry is walking or otherwise engauged in travel, it won't idle animate.
    */
    if (this.IsDriving) {
      return false
    }

    /*
    **	When prone, idle animations cannot occur. This is primarily because there are no prone
    **	idle animations.
    */
    if (this.IsProne) {
      return false
    }

    /*
    **	When firing, the infantry should not perform any idle animations.
    */
    if (this.IsFiring) {
      return false
    }

    /*
    **	Only if the infantry is in guard or ready stance is idle animations allowed. This is
    **	because the idle animations start and end with these frames.
    */
    if (this.Doing !== DO_STAND_GUARD && this.Doing !== DO_STAND_READY) {
      return false
    }

    /*
    **	Since no reason was found to indicate it is not a good time to idle
    **	animate, then it must be a good time to do so.
    */
    return true
  }

  override Paradrop(coord: number): boolean {
    if (super.Paradrop(coord)) {
      if (Houses.Raw_Ptr(this.House).IsHuman) {
        this.Assign_Mission(MISSION_GUARD)
      } else {
        this.Assign_Mission(MISSION_HUNT)
      }
      return true
    }
    return false
  }
}
