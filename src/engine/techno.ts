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

// Translated to TypeScript and changed: TECHNO.CPP and TECHNO.H. TechnoTypeClass, whose functions are in TECHNO.CPP too, is in type.ts.

import {
  ACTION_ATTACK, ACTION_GUARD_AREA, ACTION_MOVE, ACTION_NOMOVE, ACTION_NONE, ACTION_SELECT, ACTION_SELF, ACTION_TOGGLE_SELECT,
  ANIM_GUN_N, ANIM_NONE, ANIM_SAM_N, ARMOR_ALUMINUM, ARMOR_NONE, ARMOR_STEEL, ARMOR_WOOD, CLOAKED, CLOAKING, DIR_E, DIR_N, DIR_W,
  FACING_NONE, FIRE_AMMO, FIRE_CANT, FIRE_CLOAKED, FIRE_ILLEGAL, FIRE_OK, FIRE_RANGE, FIRE_REARM, GAME_NORMAL, GRAYFADETIME,
  HOUSE_NEUTRAL, HOUSE_NONE, INFANTRY_C1, INFANTRY_C7, INFANTRY_C9, INFANTRY_E1, INFANTRY_MECHANIC, INFANTRY_NONE, INFANTRY_SPY, INFANTRY_TANYA,
  KN_RMOUSE, LAND_WATER, LAYER_GROUND, MAP_CELL_TOTAL, MARK_CHANGE, MARK_CHANGE_REDRAW,
  MISSION_AMBUSH, MISSION_ATTACK, MISSION_GUARD_AREA, MISSION_HUNT, MISSION_MOVE, MISSION_NONE, MISSION_QMOVE, MISSION_RESCUE,
  MOVE_CLOAK, MZONE_NORMAL, MZONE_WATER, OVERLAY_FLAG_SPOT, OVERLAY_NONE, PCP_END,
  RADIO_ALL_DONE, RADIO_ATTACK_THIS, RADIO_BACKUP_NOW, RADIO_CANT, RADIO_CAN_LOAD, RADIO_HOLD_STILL, RADIO_NEGATIVE, RADIO_OVER_OUT, RADIO_REDRAW, RADIO_RELOAD, RADIO_REPAIR, RADIO_ROGER, RADIO_TETHER, RADIO_UNLOAD, RADIO_UNLOADED, RADIO_UNTETHER,
  RESULT_DESTROYED, RESULT_NONE,
  RTTI_AIRCRAFT, RTTI_BUILDING, RTTI_INFANTRY, RTTI_NONE, RTTI_TERRAIN, RTTI_UNIT, RTTI_VESSEL,
  SPC_CHRONO2, SPC_NONE, SPEED_FLOAT, SPEED_TRACK, SPEED_WINGED,
  STRUCT_APMINE, STRUCT_AVMINE, STRUCT_BARREL, STRUCT_BARREL3, STRUCT_FAKECONST, STRUCT_FAKEWEAP, STRUCT_FAKE_PEN, STRUCT_FAKE_RADAR, STRUCT_FAKE_YARD, STRUCT_SAM, STRUCT_SHIP_YARD, STRUCT_SUB_PEN,
  TARGET_NONE, TEVENT_ATTACKED, TEVENT_DESTROYED, TEVENT_DISCOVERED, TEVENT_PLAYER_ENTERED,
  THREAT_AIR, THREAT_AREA, THREAT_BASE_DEFENSE, THREAT_BOATS, THREAT_BUILDINGS, THREAT_CAPTURE, THREAT_CIVILIANS, THREAT_FACTORIES, THREAT_FAKES, THREAT_INFANTRY, THREAT_NORMAL, THREAT_POWER, THREAT_RANGE, THREAT_TIBERIUM, THREAT_VEHICLES,
  TICKS_PER_MINUTE, UNCLOAKED, UNCLOAKING, UNIT_MINELAYER, UNIT_MRJ, VESSEL_MISSILESUB, VESSEL_SS,
  VISUAL_DARKEN, VISUAL_HIDDEN, VISUAL_INDISTINCT, VISUAL_NORMAL, VISUAL_RIPPLE, VISUAL_SHADOWY, VOC_IRON1, VOC_SUBSHOW, WARHEAD_HE, ZONE_NONE,
  Aircraft, AnimClass, As_Building, As_Cell, As_Coord, As_Object, As_Target_Cell, As_Techno, Buildings, BulletClass, CDTimerClass, CargoClass, Cell_Coord, Cell_X, Cell_Y, Combat_Anim, Coord_Cell, Coord_Move, CrewClass, CurrentObject, Dir_Facing, Direction, DisplayClass, Distance, DoorClass, FacingClass, Fixed_Over_Int, Fixed_Times, FlasherClass, Frame, G, HouseClass, HouseTypes, Houses, ICON_LEPTON_W, Infantry, Int_Times_Fixed, Inverse, Is_Target_Aircraft, Is_Target_Cell, Is_Target_Object, Keyboard, Lepton_To_Cell, Map, MissionControl, Options, OverlayTypeClass, Percent_Chance, Queue_Mission_Target_Missiontype_Target_Target, Queue_Mission_Target_Missiontype_Target_Target_Speedtype_Mphtype, RadioClass, Random_Pick, Rule, Scen, Session, Sound_Effect_Coordinate, StageClass, Target_Legal, TeamClass, TeamTypes, Teams, Triggers, Units, Untranslated, Wide_Area_Damage, XY_Cell, _1_2, _3_4, fixed,
  type AircraftTypeClass, type BuildingClass, type BuildingTypeClass, type CCPtr, type FootClass, type InfantryTypeClass, type ObjectClass, type Ref, type TechnoTypeClass, type UnitClass, type UnitTypeClass, type VesselTypeClass,
} from './all.ts'

/** How many stages a cloak needs. */
const MAX_UNCLOAK_STAGE = 38

/** Narrows to the 16 bits with a sign that `ObjectClass::Strength` has. */
const Short = (value: number): number => (value << 16) >> 16

/**
 * This is the common data between building and units: targets and threat, firing, cloaking, and what happens at a kill.
 *
 * `(x.Techno_Type_Class() as InfantryTypeClass).Type` stands for the C++ comparison of an object with an InfantryType, and
 * likewise for the other classes.
 */
export abstract class TechnoClass extends RadioClass {
  /** Which picture to use, by a facing of 32. */
  static readonly BodyShape = [0, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]

  Flasher = new FlasherClass()
  Stage = new StageClass()
  Cargo = new CargoClass()
  Door = new DoorClass()
  Crew: CrewClass = new CrewClass()

  /** The object has detected that it has outlived its purpose. It is sold or sacrificed at the first opportunity. */
  IsUseless: boolean = false

  /** The object has been damaged with malice. The computer does not sell a building before that. */
  IsTickedOff: boolean = false
  IsCloakable: boolean = false

  /** The primary factory, or the leader of a team. */
  IsLeader: boolean = false

  /** Created only to deliver reinforcements. It cannot be controlled, and it leaves the game afterwards. */
  IsALoaner: boolean = false

  /** Set once the object has entered the map, so that it does not leave it again. */
  IsLocked: boolean = false
  IsInRecoilState: boolean = false

  /** Loosely attached to another object, such as while it leaves a transport. */
  IsTethered: boolean = false
  IsOwnedByPlayer: boolean = false
  IsDiscoveredByPlayer: boolean = false
  IsDiscoveredByComputer: boolean = false
  IsALemon: boolean = false

  /** For those that fire two shots in quick succession: the second one is next. */
  IsSecondShot: boolean = false

  /** Changed by crates. */
  ArmorBias: fixed = 0
  FirepowerBias: fixed = 0
  IdleTimer: CDTimerClass = new CDTimerClass()
  IronCurtainCountDown: CDTimerClass = new CDTimerClass()

  /** One bit for each house that spies on this building. */
  SpiedBy: number = 0

  /** Home in area guard mode, a transport that is waited for, or where a harvester goes back to. */
  ArchiveTarget: number = 0
  House: CCPtr = -1
  Cloak: number = 0
  CloakingDevice: StageClass = new StageClass()
  CloakDelay: CDTimerClass = new CDTimerClass()

  /** The targeting computer: what this object should attack. */
  TarCom: number = 0
  SuspendedTarCom: number = 0
  PrimaryFacing: FacingClass = new FacingClass()

  /** Counts down until the weapon is loaded again. */
  Arm: CDTimerClass = new CDTimerClass()

  /** Shots left, or -1 for no limit. */
  Ammo: number = 0
  PurchasePrice: number = 0

  Construct_Techno(rtti: number, id: number, house: number = HOUSE_NONE): void {
    this.Construct_Radio(rtti, id)
    this.IsUseless = false
    this.IsTickedOff = false
    this.IsCloakable = false
    this.IsLeader = false
    this.IsALoaner = false
    this.IsLocked = false
    this.IsInRecoilState = false
    this.IsTethered = false
    this.IsOwnedByPlayer = false
    this.IsDiscoveredByPlayer = false
    this.IsDiscoveredByComputer = false
    this.IsALemon = false
    this.IsSecondShot = true
    this.ArmorBias = fixed(1)
    this.FirepowerBias = fixed(1)
    this.IdleTimer.Set(0)
    this.IronCurtainCountDown.Set(0)
    this.SpiedBy = 0
    this.ArchiveTarget = TARGET_NONE
    this.House = Houses.ID(HouseClass.As_Pointer(house))
    this.Cloak = UNCLOAKED
    this.TarCom = TARGET_NONE
    this.SuspendedTarCom = TARGET_NONE
    this.PrimaryFacing.Set(DIR_N)
    this.Arm.Set(0)
    this.Ammo = -1
    this.PurchasePrice = 0
    this.IsOwnedByPlayer = G.PlayerPtr === Houses.Deref(this.House)
  }

  // The C++ sets House to none here. An object that deletes itself in its own turn goes on with that turn, though, and asks its house. In 1996 that read
  // whatever lay near address 0. Today's compilers drop the store, since the object is dead, so it keeps its house in the reference, and here.
  Destruct_Techno(): void {
    this.Cargo.CargoHold = null
    this.Destruct_Radio()
  }

  Turret_Facing(): number {
    return this.PrimaryFacing.Current()
  }

  Techno_Type_Class(): TechnoTypeClass {
    return this.Class_Of() as TechnoTypeClass
  }

  Made_A_Kill(): number {
    return this.Crew.Made_A_Kill()
  }

  Random_Animate(): boolean {
    return false
  }

  /** Whether the object is part of the forces that the player commands. */
  override Is_Players_Army(): boolean {
    /*
    **	An object that is dead (or about to be) is not considered part of
    **	the player's army.
    */
    if (this.Strength <= 0) return false

    /*
    **	If the object is not yet on the map or is otherwise indisposed, then
    **	don't consider it.
    */
    if (this.IsInLimbo || !this.IsLocked) return false

    /*
    **	Buildings, although sometimes serving a combat purpose, are not part
    **	of the player's army.
    */
    if (this.What_Am_I() === RTTI_BUILDING) return false

    if (!this.IsDiscoveredByPlayer) return false
    if (!this.Techno_Type_Class().IsSelectable) return false
    if (!Houses.Raw_Ptr(this.House).IsPlayerControl) return false
    return true
  }

  Can_Teleport_Here(cell: number): boolean {
    /*
    **	Infantry are never allowed to teleport.
    */
    if (this.What_Am_I() === RTTI_INFANTRY) return false

    /*
    **	The destination cell must be on the playfield.
    */
    if (!Map.In_Radar(cell)) return false

    /*
    **	Teleporting directly onto the flag spot is not allowed. This is due to the
    **	requirement that entering that location must proceed under normal channels.
    */
    if (Map.Array[cell]!.Overlay === OVERLAY_FLAG_SPOT) return false

    /*
    **	Determine if the object could enter the cell by normal means. If the
    **	cell is impassable, then it can't be teleported there.
    */
    const ttype = this.Techno_Type_Class()
    return Map.Array[cell]!.Is_Clear_To_Move(ttype.Speed, true, true, -1, ttype.Speed === SPEED_FLOAT ? MZONE_WATER : MZONE_NORMAL)
  }

  /** 0 for the primary weapon and 1 for the secondary one, whichever does more to the target. */
  What_Weapon_Should_I_Use(target: number): number {
    if (!Target_Legal(target)) return 0

    /*
    **	Fetch the armor of the candidate target object. Presume that if the target
    **	is not an object, then its armor is equivalent to wood. Who knows why?
    */
    let armor = ARMOR_WOOD
    if (Is_Target_Object(target)) {
      armor = As_Object(target)!.Class_Of().Armor
    }

    const ttype = this.Techno_Type_Class()

    /*
    **	Get the value of the primary weapon verses the candidate target. Increase the
    **	value of the weapon if it happens to be in range.
    */
    let w1 = 0
    let wptr = ttype.PrimaryWeapon
    if (wptr !== null && wptr.WarheadPtr !== null) w1 = Int_Times_Fixed(1000, wptr.WarheadPtr.Modifier[armor]!)
    if (this.In_Range_Target_Int(target, 0)) w1 *= 2
    let ok = this.Can_Fire(target, 0)
    if (ok === FIRE_CANT || ok === FIRE_ILLEGAL) w1 = 0

    /*
    **	Calculate a similar value for the secondary weapon.
    */
    let w2 = 0
    wptr = ttype.SecondaryWeapon
    if (wptr !== null && wptr.WarheadPtr !== null) w2 = Int_Times_Fixed(1000, wptr.WarheadPtr.Modifier[armor]!)
    if (this.In_Range_Target_Int(target, 1)) w2 *= 2
    ok = this.Can_Fire(target, 1)
    if (ok === FIRE_CANT || ok === FIRE_ILLEGAL) w2 = 0

    return w2 > w1 ? 1 : 0
  }

  How_Many_Survivors(): number {
    return this.Techno_Type_Class().IsCrew ? 1 : 0
  }

  /** The damage of one weapon, or the average of both for -1. It is negative for a medic and a mechanic. */
  Combat_Damage(which: number = -1): number {
    const ttype = this.Techno_Type_Class()

    let divisor = 0
    let value = 0

    if (which === 0 || which === -1) {
      if (ttype.PrimaryWeapon !== null) {
        value += ttype.PrimaryWeapon.Attack
        divisor += 1
      }
    }

    if (which === 1 || which === -1) {
      if (ttype.SecondaryWeapon !== null) {
        value += ttype.SecondaryWeapon.Attack
        divisor += 1
      }
    }

    if (divisor > 1) return (value / divisor) | 0
    return value
  }

  Is_Allowed_To_Recloak(): boolean {
    return true
  }

  /** Where the projectile appears when the object fires. */
  override Fire_Coord(which: number): number {
    const dir = this.Turret_Facing()
    const tclass = this.Techno_Type_Class()

    let dist = 0
    let lateral = 0
    if (which === 0) {
      dist = tclass.PrimaryOffset
      lateral = tclass.PrimaryLateral
    } else {
      dist = tclass.SecondaryOffset
      lateral = tclass.SecondaryLateral
    }

    let coord = Coord_Move(this.Center_Coord(), DIR_N, tclass.VerticalOffset + this.Height)
    if (this.IsSecondShot) {
      coord = Coord_Move(coord, (dir + DIR_E) & 0xFF, lateral)
    } else {
      coord = Coord_Move(coord, (dir + DIR_W) & 0xFF, lateral)
    }
    return Coord_Move(coord, dir, dist)
  }

  /** In ticks, with the power and the number of factories of the house. */
  Time_To_Build(): number {
    const house = Houses.Raw_Ptr(this.House)
    let val = this.Class_Of().Time_To_Build()

    if (Session.Type === GAME_NORMAL) {
      val = Int_Times_Fixed(val, house.BuildSpeedBias)
    } else {
      if (this.What_Am_I() === RTTI_BUILDING || this.What_Am_I() === RTTI_INFANTRY) {
        val = Int_Times_Fixed(val, house.BuildSpeedBias)
      } else {
        val = Int_Times_Fixed(val, Fixed_Times(house.BuildSpeedBias, fixed(G.UnitBuildPenalty, 100)))
      }
    }

    /*
    **	Adjust the time to build based on the power output of the owning house.
    */
    let power = house.Power_Fraction()
    if (power > fixed(1)) power = fixed(1)
    if (power < fixed(1) && power > _3_4) power = _3_4
    if (power < _1_2) power = _1_2
    power = Inverse(power)
    val = Int_Times_Fixed(val, power)

    const divisor = house.Factory_Count(this.What_Am_I())
    if (divisor !== 0) {
      /*
      **	Allow the multiple-factory bonus, but only up to two factories in an Aftermath game.
      */
      if (G.NewUnitsEnabled) {
        val = (val / Math.min(divisor, 2)) | 0
      } else {
        val = (val / divisor) | 0
      }
    }
    return val
  }

  Is_Visible_On_Radar(): boolean {
    const house = Houses.Raw_Ptr(this.House)

    /*
    **	The mobile radar jammer is invisible to radar, unless it's allied with the player.
    */
    if (this.What_Am_I() === RTTI_UNIT) {
      if ((this.Techno_Type_Class() as UnitTypeClass).Type === UNIT_MRJ) {
        if (!house.Is_Ally_House(G.PlayerPtr)) return false
      }
    }
    return !this.Techno_Type_Class().IsInvisible && (this.Cloak !== CLOAKED || house.Is_Ally_House(G.PlayerPtr))
  }

  /** A house discovers this object. Returns whether it is new to that house. */
  override Revealed(house: HouseClass | null): boolean {
    if (house === G.PlayerPtr && this.IsDiscoveredByPlayer) return false
    if (house !== G.PlayerPtr) {
      if (this.IsDiscoveredByComputer) return false
      this.IsDiscoveredByComputer = true
    }

    if (super.Revealed(house)) {
      /*
      **	An enemy object that is discovered will go into hunt mode if
      **	its current mission is to ambush.
      */
      if (!house!.IsHuman && this.Mission === MISSION_AMBUSH) {
        this.Assign_Mission(MISSION_HUNT)
      }

      if (house === G.PlayerPtr) {
        this.IsDiscoveredByPlayer = true

        if (!this.IsOwnedByPlayer) {
          /*
          **	If there is a trigger event associated with this object, then process
          **	it for discovery purposes.
          */
          if (G.ScenarioInit === 0 && this.Trigger !== -1) {
            Triggers.Raw_Ptr(this.Trigger).Spring(TEVENT_DISCOVERED, this, 0, false)
          }

          /*
          **	Alert the enemy house to presence of the friendly side.
          */
          Houses.Raw_Ptr(this.House).IsDiscovered = true
        } else {
          /*
          **	A newly revealed object will always perform a look operation.
          */
          this.Look(false)
        }
      } else {
        this.IsDiscoveredByComputer = true
      }
      return true
    }
    return false
  }

  /** The object returns to the darkness. */
  override Hidden(): void {
    if (!this.IsDiscoveredByPlayer) return
    if (!Houses.Raw_Ptr(this.House).IsHuman) {
      this.IsDiscoveredByPlayer = false
    }
  }

  override Mark(mark: number = MARK_CHANGE): boolean {
    if (super.Mark(mark)) {
      /*
      **	When redrawing an object, if there is another object tethered to this one,
      **	redraw it as well.
      */
      if (this.IsTethered) {
        this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_REDRAW)
      }
      return true
    }
    return false
  }

  override Receive_Message(from: RadioClass | null, message: number, param: Ref<number>): number {
    switch (message) {
      /*
      **	Just received instructions to attack the specified target.
      */
      case RADIO_ATTACK_THIS:
        if (this.Techno_Type_Class().PrimaryWeapon !== null) {
          this.Assign_Target(param.Value)
          this.Assign_Mission(MISSION_ATTACK)
          return RADIO_ROGER
        }
        break

      /*
      **	Establish a tethered connection to the object in radio contact.
      */
      case RADIO_TETHER:
        if (!this.IsTethered) {
          this.IsTethered = true
          this.Transmit_Message_Radiomessagetype_Radio(RADIO_TETHER, from)
          return RADIO_ROGER
        }
        break

      /*
      **	Break the tethered connection to the object in radio contact.
      */
      case RADIO_UNTETHER:
        if (this.IsTethered) {
          this.IsTethered = false
          this.Transmit_Message_Radiomessagetype_Radio(RADIO_UNTETHER, from)
          return RADIO_ROGER
        }
        break

      /*
      **	A tethered unit has reached it's destination. All is
      **	clear, so radio contact can be broken.
      */
      case RADIO_UNLOADED:
        this.Transmit_Message_Radiomessagetype_Radio(RADIO_UNTETHER, from)
        return this.Transmit_Message_Radiomessagetype_Radio(RADIO_OVER_OUT, from)

      /*
      **	When this message is received, it means that the other object
      **	has already turned its radio off. Turn this radio off as well.
      */
      case RADIO_OVER_OUT:
        this.Transmit_Message_Radiomessagetype_Radio(RADIO_UNTETHER, from)
        super.Receive_Message(from, message, param)
        return RADIO_ROGER

      /*
      **	Request to be informed when unloaded. This message is transmitted
      **	by the transport unit to the transported unit as it is about to be
      **	unloaded. It is saying, "All is clear. Drive off now."
      */
      case RADIO_UNLOAD:
      case RADIO_BACKUP_NOW:
      case RADIO_HOLD_STILL:
        this.Transmit_Message_Radiomessagetype_Radio(RADIO_TETHER, from)
        super.Receive_Message(from, message, param)
        return RADIO_ROGER

      /*
      **	Handle reloading one ammo point for this unit.
      */
      case RADIO_RELOAD:
        if (this.Ammo === this.Techno_Type_Class().MaxAmmo) return RADIO_NEGATIVE
        this.Mark(MARK_CHANGE_REDRAW)
        this.Ammo++
        return RADIO_ROGER

      /*
      **	Handle repair of this unit.
      */
      case RADIO_REPAIR: {
        const ttype = this.Techno_Type_Class()

        /*
        **	If it's a mine layer, re-arm him if he's empty. This always takes precedence
        **	over repair, since this operation is free.
        */
        if (this.What_Am_I() === RTTI_UNIT && (ttype as UnitTypeClass).Type === UNIT_MINELAYER && this.Ammo < ttype.MaxAmmo) {
          this.Ammo = ttype.MaxAmmo
          return RADIO_NEGATIVE
        }

        /*
        **	Determine if this unit can be repaired becaause it is under strength. If so, then
        **	proceed with the repair process.
        */
        if (this.Health_Ratio() < Rule.ConditionGreen) {
          const cost = Math.max(ttype.Repair_Cost(), 1)
          const step = Math.max(ttype.Repair_Step(), 1)

          /*
          **	If there is sufficient money to repair the unit one step, then do so.
          **	Otherwise return with a "can't complete" radio response.
          */
          const house = Houses.Raw_Ptr(this.House)
          if (house.Available_Money() >= cost) {
            house.Spend_Money(cost)
            this.Strength = Short(this.Strength + step)

            /*
            **	Return with either an all ok or mission accomplished radio message. This
            **	lets the repairing object know if it should abort the repair control process
            **	or continue it.
            */
            if (this.Health_Ratio() < Rule.ConditionGreen) return RADIO_ROGER
            this.Strength = Short(ttype.MaxStrength)
            return RADIO_ALL_DONE
          }
          return RADIO_CANT
        }
        return RADIO_NEGATIVE
      }

      default:
        break
    }
    return super.Receive_Message(from, message, param)
  }

  override Per_Cell_Process(why: number): void {
    if (why === PCP_END) {
      const cell = Coord_Cell(this.Center_Coord())

      /*
      **	When enemy units enter the proper map area from off map, they are
      **	flagged so that they won't travel back off the map again.
      */
      if (!this.IsLocked && Map.In_Radar(cell)) {
        this.IsLocked = true
      }

      /*
      **	If this object somehow moves into mapped terrain, but is not yet
      **	discovered, then flag it to be discovered.
      */
      if (!this.IsDiscoveredByPlayer && Map.Array[cell]!.IsVisible) {
        this.Revealed(G.PlayerPtr)
      }
    }
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('TechnoClass::Draw_It')
  }

  override Unlimbo(coord: number, dir: number = DIR_N): boolean {
    if (super.Unlimbo(coord, dir)) {
      this.PrimaryFacing.Set(dir)
      this.Enter_Idle_Mode(true)
      this.Commence()

      this.IsLocked = Map.In_Radar(Coord_Cell(coord))
      return true
    }
    return false
  }

  In_Range_Target_Int(target: number, which: number = 0): boolean {
    if (this.IsLocked && Target_Legal(target)) {
      let range = this.Weapon_Range(which)
      const building = As_Building(target)
      if (building !== null) {
        const btype = building.Techno_Type_Class() as BuildingTypeClass
        range += (btype.Width() + btype.Height(false)) * (ICON_LEPTON_W / 4)
      }
      return Distance(this.Fire_Coord(which), As_Coord(target)) <= range
    }
    return false
  }

  In_Range_Object_Int(target: ObjectClass | null, which: number = 0): boolean {
    if (this.IsLocked && target !== null) {
      let range = this.Weapon_Range(which)
      if (target.What_Am_I() === RTTI_BUILDING) {
        const btype = target.Class_Of() as BuildingTypeClass
        range += (btype.Width() + btype.Height(false)) * (ICON_LEPTON_W / 4)
      }
      return Distance(this.Fire_Coord(which), target.Center_Coord()) <= range
    }
    return false
  }

  override In_Range_Coordinate_Int(coord: number, which: number = 0): boolean {
    return this.IsLocked && Distance(this.Fire_Coord(which), coord) <= this.Weapon_Range(which)
  }

  /** How much a target in this cell counts, for a weapon that should spare the buildings of its side. Each one near by halves it. */
  Area_Modify(cell: number): fixed {
    const weapon = this.Techno_Type_Class().PrimaryWeapon
    if (weapon === null || !weapon.IsSupressed) return fixed(1)

    const house = Houses.Raw_Ptr(this.House)
    const crange = Lepton_To_Cell(Rule.SupressRadius)
    let odds = fixed(1)

    const check = (newcell: number): void => {
      const building = Map.Array[newcell]!.Cell_Building()
      if (building !== null && house.Is_Ally_Object(building)) {
        odds = Fixed_Over_Int(odds, 2)
      }
    }

    for (let radius = 1; radius < crange; radius++) {
      /*
      **	Scan the top and bottom rows of the "box".
      */
      for (let x = -radius; x <= radius; x++) {
        if (Cell_X(cell) + x < Map.MapCellX) continue
        if (Cell_X(cell) + x >= Map.MapCellX + Map.MapCellWidth) continue

        if (Cell_Y(cell) - radius >= Map.MapCellY) {
          check(XY_Cell(Cell_X(cell) + x, Cell_Y(cell) - radius))
        }
        if (Cell_Y(cell) + radius < Map.MapCellY + Map.MapCellHeight) {
          check(XY_Cell(Cell_X(cell) + x, Cell_Y(cell) + radius))
        }
      }

      /*
      **	Scan the left and right columns of the "box".
      */
      for (let y = -(radius - 1); y < radius; y++) {
        if (Cell_Y(cell) + y < Map.MapCellY) continue
        if (Cell_Y(cell) + y >= Map.MapCellY + Map.MapCellHeight) continue

        if (Cell_X(cell) - radius >= Map.MapCellX) {
          check(XY_Cell(Cell_X(cell) - radius, Cell_Y(cell) + y))
        }
        if (Cell_X(cell) + radius < Map.MapCellX + Map.MapCellWidth) {
          check(XY_Cell(Cell_X(cell) + radius, Cell_Y(cell) + y))
        }
      }
    }
    return odds
  }

  /** Whether an object may be a target, and how good a one: `value`. A `range` of 0 stands for the range of the weapon, and -1 for any. */
  Evaluate_Object(method: number, mask: number, range: number, object: TechnoClass | null, value: Ref<number>, zone: number = -1): boolean {
    /*
    **	An object in limbo can never be a valid target.
    */
    if (object === null || object.IsInLimbo) return false

    /*
    **	If the object is cloaked, then it isn't a legal target.
    */
    if (object.Cloak === CLOAKED) return false

    /*
    **	If the object is in a "harmless" state, then don't bother to consider it
    **	a threat. For MISSION_NONE the original reads what lies in front of the table, which is zero.
    */
    if (MissionControl[object.Mission]?.IsNoThreat) return false

    /*
    **	If the object is not within the desired zone, then ignore it, but only if
    **	zone checking is desired.
    */
    const objectcoord = object.Center_Coord()
    if (zone !== -1 && Map.Array[Coord_Cell(objectcoord)]!.Zones[this.Techno_Type_Class().MZone] !== zone) return false

    /*
    **	Friendly units are never considered a good target. Bail if this
    **	object is a friend.  Unless we're a medic, of course.  But then,
    **	only consider it a target if it's injured.
    */
    const house = Houses.Raw_Ptr(this.House)
    if (house.Is_Ally_Object(object)) {
      if (this.Combat_Damage() < 0) {
        if (object.Health_Ratio() === Rule.ConditionGreen) return false
      } else {
        return false
      }
    }

    /*
    **	If the object is further away than allowed, bail.
    */
    const dist = this.Distance_Abstract(object)
    if (range > 0 && dist > range) return false

    if (range === 0) {
      const primary = this.What_Weapon_Should_I_Use(object.As_Target())
      if (!this.In_Range_Object_Int(object, primary)) return false
    }

    /*
    **	If the object is not visible, then bail. Human controlled units
    **	are always considered to be visible.
    */
    if (!object.IsOwnedByPlayer && !object.IsDiscoveredByPlayer && Session.Type === GAME_NORMAL && object.What_Am_I() !== RTTI_AIRCRAFT) return false

    /*
    **	Quickly eliminate all unit types that are not allowed according to the mask
    **	value.
    */
    const otype = object.What_Am_I()
    if (!((1 << otype) & mask)) return false

    /*
    **	Determine if the target is theoretically allowed to be a target. If
    **	not, then bail.
    */
    const tclass = object.Techno_Type_Class()
    if (!tclass.IsLegalTarget) return false

    /*
    **	Never consider a spy to be a valid target, unless you're a dog
    */
    if (otype === RTTI_INFANTRY && (tclass as InfantryTypeClass).Type === INFANTRY_SPY) {
      if (!(this.What_Am_I() === RTTI_INFANTRY && (this.Techno_Type_Class() as InfantryTypeClass).IsDog)) return false
    }

    /*
    **	Special case so that SAM site doesn't fire on aircraft that are landed.
    */
    if (otype === RTTI_AIRCRAFT && this.What_Am_I() === RTTI_BUILDING && (this.Techno_Type_Class() as BuildingTypeClass).Type === STRUCT_SAM) {
      if (object.Height === 0) return false
    }

    /*
    **	If only allowed to attack civilians, then eliminate all other types.
    */
    if (method & THREAT_CIVILIANS && object.Owner() !== HOUSE_NEUTRAL) return false

    /*
    **	If the scan is limited to capturable buildings only, then bail if the examined
    **	object isn't a capturable building.
    */
    if (method & THREAT_CAPTURE && (otype !== RTTI_BUILDING || !(tclass as BuildingTypeClass).IsCaptureable)) return false

    /*
    **	If we're a sub and the subject is a structure, bail if the structure
    **	is other than a sub pen or shipyard.
    */
    if (otype === RTTI_BUILDING && this.What_Am_I() === RTTI_VESSEL && (this.Techno_Type_Class() as VesselTypeClass).Type === VESSEL_SS) {
      const ostruc = (tclass as BuildingTypeClass).Type
      if (ostruc !== STRUCT_SUB_PEN && ostruc !== STRUCT_SHIP_YARD) return false
    }

    /*
    **	SPECIAL CASE: Friendly units won't automatically fire on buildings
    **	if the building is not aggressive. That is, unless it is part of a team. A team
    **	is allowed to pick any target it so chooses.
    */
    if (
      (!this.Is_Foot() || (this as unknown as FootClass).Team === -1) &&
      (house.IsHuman || (house.IsPlayerControl && Session.Type === GAME_NORMAL)) &&
      otype === RTTI_BUILDING && tclass.PrimaryWeapon === null
    ) return false

    /*
    **	If the search is restricted to Tiberium processing objects, then
    **	perform the special qualification check now.
    */
    if (method & THREAT_TIBERIUM) {
      switch (otype) {
        case RTTI_UNIT:
          if (!(tclass as UnitTypeClass).IsToHarvest) return false
          break

        case RTTI_BUILDING:
          if ((tclass as BuildingTypeClass).Capacity === 0 && Session.Type !== GAME_NORMAL) return false
          break

        default:
          return false
      }
    }

    /*
    **	If this target value is better than the previously recorded best
    **	target value then record this target for possible return as the
    **	best.
    */
    const rawval = object.Value()
    value.Value = (rawval + object.Crew.Kills) | 0

    /*
    **	If the candidate object is owned by the designated enemy of this house, then
    **	give it a higher value. This will tend to gravitate attacks toward the main
    **	antagonist of this house.
    */
    const objecthouse = Houses.Raw_Ptr(object.House)
    if (house.Enemy !== HOUSE_NONE && house.Enemy === HouseTypes.Raw_Ptr(objecthouse.Class).House) {
      value.Value = Math.imul(value.Value + 500, 3)
    }

    /*
    **	If the object is outside of the protective umbrella of the enemy base, then give it
    **	a target boost value.
    */
    if (objecthouse.Which_Zone_Object(object) === ZONE_NONE) {
      value.Value = Math.imul(value.Value, 2)
    }

    /*
    **	If fake buildings are considered to be a greater target option, then boost
    **	the fake building's value. The original asks for `!Type`, which is 0 or 1 and never a
    **	fake one, so it ignores every building.
    */
    if (method & THREAT_FAKES && otype === RTTI_BUILDING) {
      switch (Number(!(tclass as BuildingTypeClass).Type)) {
        case STRUCT_FAKECONST:
        case STRUCT_FAKEWEAP:
        case STRUCT_FAKE_YARD:
        case STRUCT_FAKE_PEN:
        case STRUCT_FAKE_RADAR:
          break

        /*
        **	Ignore all non-fake buildings.
        */
        default:
          value.Value = 0
          break
      }
    }

    /*
    **	If power plants are to be considered a greater threat, then increase
    **	their value here. Buildings that produce no power are not considered
    **	a threat.
    */
    if (method & THREAT_POWER && otype === RTTI_BUILDING) {
      if ((tclass as BuildingTypeClass).Power > 0) {
        value.Value = (value.Value + Math.imul((tclass as BuildingTypeClass).Power, 1000)) | 0
      } else {
        value.Value = 0
      }
    }

    /*
    **	If factories are to be considered a greater threat, then don't
    **	consider any non-factory building.
    */
    if (method & THREAT_FACTORIES && otype === RTTI_BUILDING) {
      if ((tclass as BuildingTypeClass).ToBuild === RTTI_NONE) {
        value.Value = 0
      }
    }

    /*
    **	If base defensive structures are to be considered a greater threat, then
    **	don't consider an unarmed building to be a threat.
    */
    if (method & THREAT_BASE_DEFENSE) {
      if (tclass.PrimaryWeapon === null) {
        value.Value = 0
      }
    }

    /*
    **	Possibly cause a reduction of the target's value if it is nearby friendly
    **	structures and the primary weapon of this object is flagged for
    **	friendly fire supression special check logic.
    */
    const areamod = this.Area_Modify(Coord_Cell(object.Center_Coord()))
    if (areamod !== fixed(1)) {
      value.Value = Int_Times_Fixed(value.Value, areamod)
    }

    /*
    **	Adjust the target value upward if it is in the 'nervous zone' of the
    **	owning base. This will tend to protect the base more thoroughly than
    **	an unmodified scan would.
    */
    if (house.Which_Zone_Object(object) !== ZONE_NONE) {
      value.Value = Int_Times_Fixed(value.Value, Rule.NervousBias)
    }

    /*
    **	Lessen threat as a factor of distance.
    */
    if (value.Value !== 0) {
      value.Value = (Math.imul(value.Value, 32000) / (((dist / ICON_LEPTON_W) | 0) + 1)) | 0
      value.Value = Math.max(value.Value, 1)
      return true
    }
    value.Value = 0
    return false
  }

  /** The same for the first object in a cell that is not on this side. `object` receives it. */
  Evaluate_Cell(method: number, mask: number, cell: number, range: number, object: Ref<TechnoClass | null>, value: Ref<number>, zone: number = 0): boolean {
    object.Value = null
    value.Value = 0

    /*
    **	If the cell is not on the legal map, then always ignore it.
    */
    if (cell >>> 0 > MAP_CELL_TOTAL) return false
    if (!Map.In_Radar(cell)) return false

    /*
    **	Don't consider for evaluation a cell that is not within the same zone. Only
    **	perform this check if zone checking is required.
    */
    const cellptr = Map.Array[cell]!
    if (zone !== -1 && cellptr.Zones[this.Techno_Type_Class().MZone] !== zone) return false

    /*
    **	Fetch the techno object from the cell. If there is no
    **	techno object there, then bail.
    */
    const house = Houses.Raw_Ptr(this.House)
    let tentative = cellptr.Cell_Occupier() as TechnoClass | null
    while (tentative !== null) {
      if (tentative !== this) {
        if (tentative.Is_Techno()) {
          if (this.Combat_Damage() < 0) {
            if (tentative.Health_Ratio() < Rule.ConditionGreen && house.Is_Ally_Object(tentative)) break
          } else {
            if (!house.Is_Ally_Object(tentative)) break
          }
        }
      }
      tentative = tentative.Next as TechnoClass | null
    }

    if (tentative === null) return false
    object.Value = tentative

    return this.Evaluate_Object(method, mask, range, tentative, value)
  }

  /** How good a target the wall in a cell is, or 0. */
  Evaluate_Just_Cell(cell: number): number {
    /*
    **	Ships don't scan for walls.
    */
    if (this.What_Am_I() === RTTI_VESSEL) return 0

    /*
    **	First, only computer objects are allowed to automatically scan for walls.
    */
    const house = Houses.Raw_Ptr(this.House)
    if (house.IsHuman) return 0

    /*
    **	Even then, if the difficulty indicates that it shouldn't search for wall
    **	targets, then don't allow it to do so.
    */
    if (!Rule.Diff[house.Difficulty]!.IsWallDestroyer) return 0

    /*
    **	Determine if, in fact, a wall is located at this cell location.
    */
    const cellptr = Map.Array[cell]!
    if (cellptr.Overlay === OVERLAY_NONE || !OverlayTypeClass.As_Reference(cellptr.Overlay).IsWall) return 0

    /*
    **	As a convenience to the target scanning logic, don't consider any wall to be
    **	a target if it isn't in range of the primary weapon.
    */
    const primary = this.What_Weapon_Should_I_Use(As_Target_Cell(cell))
    if (!this.In_Range_Coordinate_Int(Cell_Coord(cell), primary)) return 0

    /*
    **	See if the object has a weapon that can damage walls.
    */
    const weapon = this.Techno_Type_Class().PrimaryWeapon
    if (weapon === null || weapon.WarheadPtr === null) return 0

    /*
    **	If the weapon cannot deal with ground based targets, then don't consider
    **	this a valid cell target.
    */
    if (weapon.Bullet !== null && !weapon.Bullet.IsAntiGround) return 0

    /*
    **	If the primary weapon cannot destroy a wall, then don't give the cell any
    **	value as a target.
    */
    if (!weapon.WarheadPtr.IsWallDestroyer) return 0

    /*
    **	If this is a friendly wall, then don't attack it.
    */
    if (house.Is_Ally_Housestype(cellptr.Owner)) return 0

    /*
    **	Since a wall was found, then return a value adjusted according to the range the wall
    **	is from the object. The greater the range, the lesser the value returned.
    */
    return this.Weapon_Range(0) - this.Distance_Coordinate(Cell_Coord(cell))
  }

  /** Looks for the best target, in range, in the area or on the whole map. Returns TARGET_NONE when there is none. */
  Greatest_Threat(method: number): number {
    let bestobject = null as ObjectClass | null
    let bestval = -1
    let zone = -1

    /*
    **	Determine the zone that the target must be in. For aircraft and gunboats, they
    **	ignore zones since they either can fly over any zone or are designed to fire into
    **	other zones. If scanning for targets that are within range, then zone checking need
    **	not be performed -- range checking is much more thorough and effective.
    */
    if (!(method & THREAT_RANGE) && this.What_Am_I() !== RTTI_VESSEL && this.What_Am_I() !== RTTI_BUILDING && this.What_Am_I() !== RTTI_AIRCRAFT) {
      zone = Map.Array[Coord_Cell(this.Center_Coord())]!.Zones[this.Techno_Type_Class().MZone]!
    }

    /*
    **	Hack for dogs, 'cause they can only consider infantrymen to be a
    **	threat.  Medics also.
    */
    if (this.What_Am_I() === RTTI_INFANTRY) {
      const itype = this.Techno_Type_Class() as InfantryTypeClass
      if (itype.IsDog || this.Combat_Damage() < 0) {
        method = THREAT_INFANTRY | (method & (THREAT_RANGE | THREAT_AREA))
        if (itype.Type === INFANTRY_MECHANIC) {
          method = THREAT_VEHICLES | THREAT_AIR | (method & (THREAT_RANGE | THREAT_AREA))
        }
      }
    }

    /*
    **	Build a quick elimination mask. If the RTTI of the object doesn't
    **	qualify with this mask, then we KNOW that it shouldn't be considered.
    */
    let mask = 0
    if (method & THREAT_CIVILIANS) mask |= (1 << RTTI_BUILDING) | (1 << RTTI_INFANTRY) | (1 << RTTI_UNIT)
    if (method & THREAT_AIR) mask |= 1 << RTTI_AIRCRAFT
    if (method & THREAT_CAPTURE) mask |= 1 << RTTI_BUILDING
    if (method & (THREAT_CIVILIANS | THREAT_BUILDINGS | THREAT_FACTORIES | THREAT_POWER | THREAT_FAKES | THREAT_BASE_DEFENSE | THREAT_TIBERIUM)) mask |= 1 << RTTI_BUILDING
    if (method & (THREAT_CIVILIANS | THREAT_INFANTRY | THREAT_BASE_DEFENSE)) mask |= 1 << RTTI_INFANTRY
    if (method & THREAT_VEHICLES) mask |= 1 << RTTI_UNIT
    if (method & THREAT_BASE_DEFENSE) mask |= 1 << RTTI_BUILDING
    if (method & THREAT_BOATS) mask |= 1 << RTTI_VESSEL

    const value = { Value: 0 }

    /*
    **	Limit area target scans use a method where the actual map cells are
    **	examined for occupants. The occupant is then examined in turn. The
    **	best target within the area is returned as a target.
    */
    if (method & (THREAT_AREA | THREAT_RANGE)) {
      const range = this.Threat_Range(method & THREAT_RANGE ? 0 : 1)

      let crange = (range / ICON_LEPTON_W) | 0
      if (range === 0) {
        crange = (Math.max(this.Weapon_Range(0), this.Weapon_Range(1)) / ICON_LEPTON_W) | 0
        crange++
      }
      const cell = Coord_Cell(this.Fire_Coord(0))

      /*
      **	Miserable hack to get the stupid doctor to actually do area
      **	guarding.
      */
      if (this.Combat_Damage() < 0) {
        crange++
      }

      /*
      **	If aircraft are a legal target, then scan through all of them at this time.
      **	Scanning by cell is not possible for aircraft since they are not recorded
      **	at the cell level.
      */
      if (method & THREAT_AIR) {
        for (let index = 0; index < Aircraft.Count(); index++) {
          const object = Aircraft.Ptr(index)

          value.Value = 0
          if (object.In_Which_Layer() !== LAYER_GROUND && this.Evaluate_Object(method, mask, range, object, value)) {
            if (value.Value > bestval) {
              bestobject = object
              bestval = value.Value
            }
          }
        }
      }

      /*
      **	When scanning the ground, always consider landed aircraft as a valid
      **	potential target. This is only true if vehicles are considered a
      **	valid target. A landed aircraft is considered a vehicle.
      */
      if (method & THREAT_VEHICLES) {
        mask |= 1 << RTTI_AIRCRAFT
      }

      let bestcell = -1
      let bestcellvalue = 0
      const object: Ref<TechnoClass | null> = { Value: null }

      /*
      **	The original does not raise bestval here. So the last object that beats the
      **	aircraft wins, and not the best one.
      */
      const scan = (newcell: number): void => {
        if (this.Evaluate_Cell(method, mask, newcell, range, object, value, zone)) {
          if (bestval < value.Value) {
            bestobject = object.Value
          }
        }
        if (bestobject === null) {
          const cellvalue = this.Evaluate_Just_Cell(newcell)
          if (bestcellvalue < cellvalue) {
            bestcellvalue = cellvalue
            bestcell = newcell
          }
        }
      }

      /*
      **	Radiate outward from the object's location, looking for the best
      **	target.
      */
      for (let radius = 0; radius < crange; radius++) {
        /*
        **	Scan the top and bottom rows of the "box".
        */
        for (let x = -radius; x <= radius; x++) {
          if (Cell_X(cell) + x < Map.MapCellX) continue
          if (Cell_X(cell) + x >= Map.MapCellX + Map.MapCellWidth) continue

          if (Cell_Y(cell) - radius >= Map.MapCellY) {
            scan(XY_Cell(Cell_X(cell) + x, Cell_Y(cell) - radius))
          }
          if (Cell_Y(cell) + radius < Map.MapCellY + Map.MapCellHeight) {
            scan(XY_Cell(Cell_X(cell) + x, Cell_Y(cell) + radius))
          }
        }

        /*
        **	Scan the left and right columns of the "box".
        */
        for (let y = -(radius - 1); y < radius; y++) {
          if (Cell_Y(cell) + y < Map.MapCellY) continue
          if (Cell_Y(cell) + y >= Map.MapCellY + Map.MapCellHeight) continue

          if (Cell_X(cell) - radius >= Map.MapCellX) {
            scan(XY_Cell(Cell_X(cell) - radius, Cell_Y(cell) + y))
          }
          if (Cell_X(cell) + radius < Map.MapCellX + Map.MapCellWidth) {
            scan(XY_Cell(Cell_X(cell) + radius, Cell_Y(cell) + y))
          }
        }

        /*
        **	Bail early if a target has already been found and the range is at
        **	one of the breaking points (i.e., normal range or range * 2).
        */
        if (bestobject !== null) {
          if (radius === ((crange / 4) | 0)) return bestobject.As_Target()
          if (radius === ((crange / 2) | 0)) return bestobject.As_Target()
        }
        if (bestcell !== -1) return As_Target_Cell(bestcell)
      }
    } else {
      /*
      **	A full map scan was requested. First scan through aircraft. The top map layer
      **	is NOT scanned since that layer will probably contain more bullets and animations
      **	than aircraft.
      */
      if (mask & (1 << RTTI_AIRCRAFT)) {
        for (let index = 0; index < Aircraft.Count(); index++) {
          const object = Aircraft.Ptr(index)

          value.Value = 0
          if (this.Evaluate_Object(method, mask, -1, object, value)) {
            if (value.Value > bestval) {
              bestobject = object
              bestval = value.Value
            }
          }
        }
      }

      /*
      **	When scanning the ground, always consider landed aircraft as a valid
      **	potential target. This is only true if vehicles are considered a
      **	valid target. A landed aircraft is considered a vehicle.
      */
      if (method & THREAT_VEHICLES) {
        mask |= 1 << RTTI_AIRCRAFT
      }

      /*
      **	Now scan through the entire ground layer. This is painful, but what other
      **	choice is there?
      */
      const ground = DisplayClass.Layer[LAYER_GROUND]!
      for (let index = 0; index < ground.Count(); index++) {
        const object = ground.Objects[index]!

        value.Value = 0
        if (object.Is_Techno() && this.Evaluate_Object(method, mask, -1, object as TechnoClass, value, zone)) {
          if (value.Value > bestval) {
            bestobject = object
            bestval = value.Value
          }
        }
      }
    }

    /*
    **	If a good target object was found, then return with the target value
    **	of it.
    */
    if (bestobject !== null) return bestobject.As_Target()
    return TARGET_NONE
  }

  override Owner(): number {
    return HouseTypes.Raw_Ptr(Houses.Raw_Ptr(this.House).Class).House
  }

  override Clicked_As_Target(count: number = 7): void {
    this.Flasher.FlashCount = count & 0x7F
  }

  override AI(): void {
    /*
    **	Handle recoil recovery here.
    */
    if (this.IsInRecoilState) {
      this.IsInRecoilState = false
      this.Mark(MARK_CHANGE_REDRAW)
    }

    // Not in the C++, which crashes: what was sold while it stood in the way was aimed at again just before it went
    if (Is_Target_Object(this.TarCom) && As_Object(this.TarCom) === null) {
      this.Detach_Target_Bool(this.TarCom, true)
      if (!this.IsActive) return
    }

    this.Cargo.AI()
    super.AI()

    if (!this.IsActive || (this.Height > 0 && this.What_Am_I() !== RTTI_AIRCRAFT)) return

    this.Door.AI()

    /*
    **	If this is a vehicle that heals itself (e.g., Mammoth Tank), then it will perform
    **	the heal logic here.
    */
    if (this.Techno_Type_Class().IsSelfHealing && Frame % Int_Times_Fixed(TICKS_PER_MINUTE, Rule.RepairRate) === 0 && this.Health_Ratio() <= Rule.ConditionYellow) {
      this.Strength = Short(this.Strength + 1)
      this.Mark(MARK_CHANGE)
    }

    /*
    **	Cloaking device processing.
    */
    this.Cloaking_AI()

    /*
    **	If for some strange reason, the computer is firing upon itself, then
    **	tell it not to.
    */
    if (!Houses.Raw_Ptr(this.House).IsHuman) {
      const target = As_Techno(this.TarCom)
      if (target !== null && Houses.Raw_Ptr(target.House).Is_Ally_Object(this)) {
        this.Assign_Target(TARGET_NONE)
      }
    }

    /*
    **	Perform a maintenance check to see that if somehow this object is trying to fire
    **	upon an object it can never hit (because it can't reach it), then abort the tarcom
    */
    if (
      this.What_Am_I() !== RTTI_AIRCRAFT && Target_Legal(this.TarCom) &&
      (!this.Is_Foot() || (this as unknown as FootClass).Team === -1) &&
      (!this.Is_Foot() || !this.Is_In_Same_Zone(As_Cell(this.TarCom)))
    ) {
      const primary = this.What_Weapon_Should_I_Use(this.TarCom)
      if (!this.In_Range_Target_Int(this.TarCom, primary)) {
        this.Assign_Target(TARGET_NONE)
      }
    }

    /*
    **	Update the animation timer system. If the animation stage
    **	changes, then flag the object to be redrawn as well as determine
    **	if the current animation process needs to change.
    */
    if (this.What_Am_I() !== RTTI_BUILDING) {
      if (this.Stage.About_To_Change()) {
        this.Mark(MARK_CHANGE_REDRAW)
      }
      if (this.Stage.Graphic_Logic() || this.Door.Time_To_Redraw()) {
        this.Mark(MARK_CHANGE_REDRAW)
      }
    }

    /*
    **	If the object is flashing and a change of flash state has occurred, then mark the
    **	object to be redrawn.
    */
    if (this.Flasher.Process()) {
      this.Mark(MARK_CHANGE)
    }
  }

  /** Decides when to cloak, and carries cloaking and uncloaking through. */
  Cloaking_AI(): void {
    if (this.IsCloakable) {
      /*
      **	If this object is uncloaked, but it can be cloaked and it thinks that it
      **	is a good time do so, then begin cloaking.
      */
      if (this.Cloak === UNCLOAKED) {
        this.CloakingDevice.Graphic_Logic()
        if (this.Is_Ready_To_Cloak()) {
          if (this.Health_Ratio() > Rule.ConditionRed) {
            this.Do_Cloak()
          } else {
            if (Percent_Chance(4)) {
              this.Do_Cloak()
            }
          }
        }
      } else {
        this.CloakingDevice.Graphic_Logic()
        switch (this.Cloak) {
          /*
          **	Handle the uncloaking process. Always mark to redraw
          **	the object and when cloaking is complete, stabilize into
          **	the normal uncloaked state.
          */
          case UNCLOAKING:
            this.Mark(MARK_CHANGE)
            if (this.Visual_Character(true) === VISUAL_NORMAL) {
              this.CloakingDevice.Set_Rate(0)
              this.CloakingDevice.Set_Stage(0) // re-start the stage counter
              this.Cloak = UNCLOAKED
              this.CloakDelay.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.CloakDelay))
              this.Mark(MARK_CHANGE)
            }
            break

          /*
          **	Handle the cloaking process. Always mark to redraw the object
          **	and when the cloaking process is complete, stabilize into the
          **	normal cloaked state.
          */
          case CLOAKING:
            this.Mark(MARK_CHANGE)
            if (this.CloakingDevice.Fetch_Rate() === 0) {
              this.CloakingDevice.Set_Rate(1)
            }
            switch (this.Visual_Character(true)) {
              /*
              **	If badly damaged, then it can never fully cloak.
              */
              case VISUAL_DARKEN:
                if (this.Health_Ratio() <= Rule.ConditionRed && Percent_Chance(25)) {
                  this.Cloak = UNCLOAKING
                }
                break

              case VISUAL_HIDDEN:
                this.Cloak = CLOAKED
                this.CloakingDevice.Set_Rate(0)
                this.CloakingDevice.Set_Stage(0)
                this.Mark(MARK_CHANGE)

                Map.Array[Coord_Cell(this.Center_Coord())]!.Redraw_Objects(true)
                Map.Flag_To_Redraw(true)

                /*
                **	Special check to ensure that if the unit is carrying a captured
                **	flag, it will never fully cloak.
                */
                if (this.What_Am_I() === RTTI_UNIT && (this as unknown as UnitClass).Flagged !== HOUSE_NONE) {
                  this.Do_Shimmer()
                } else {
                  this.Detach_All(false)
                }

                /*
                **	A computer controlled unit will try to scatter if possible so
                **	that it will be much harder to locate.
                */
                if (this.What_Am_I() === RTTI_UNIT && !Houses.Raw_Ptr(this.House).IsHuman) {
                  this.Scatter(0, true, false)
                }
                break
            }
            break

          case CLOAKED:
            break
        }
      }
    }
  }

  Is_Ready_To_Cloak(): boolean {
    /*
    **	If it is already cloaked or in the process of cloaking, then it can't start cloaking.
    */
    if (this.Cloak === CLOAKED || (this.Cloak === CLOAKING && this.CloakingDevice.Fetch_Rate() !== 0)) return false

    /*
    **	If the object cannot recloak, then it certainly is not allowed to start.
    */
    if (!this.IsCloakable || !this.Is_Allowed_To_Recloak()) return false

    /*
    **	If the object is currently rearming, then don't begin to recloak.
    */
    if (this.Arm.Value() !== 0) return false

    /*
    **	If it seems like this object is about to fire on a target, then don't begin
    **	cloaking either.
    */
    if (Target_Legal(this.TarCom) && this.In_Range_Target_Int(this.TarCom, 0)) return false

    /*
    **	Recloaking can only begin if the cloaking device is not already operating.
    */
    if (this.CloakingDevice.Fetch_Stage() !== 0) return false

    /*
    **	If the arbitrary cloak delay value is still counting down, then don't
    **	allow recloaking just yet.
    */
    if (this.CloakDelay.Value() !== 0) return false

    return true
  }

  /** Selects the object, and lets it answer. */
  override Select(): boolean {
    const house = Houses.Raw_Ptr(this.House)
    if (!this.IsDiscoveredByPlayer && !house.IsPlayerControl && !G.Debug_Unshroud) return false

    if (super.Select()) {
      /*
      **	Speak a confirmation of selection.
      */
      if (house.IsPlayerControl && G.AllowVoice) {
        this.Response_Select()
      }
      return true
    }
    return false
  }

  /** FIRE_OK, or why the object cannot fire at this target now. */
  Can_Fire(target: number, which: number = 0): number {
    /*
    **	Don't allow firing if the target is illegal.
    */
    if (!Target_Legal(target)) return FIRE_ILLEGAL

    const object = As_Object(target)

    /*
    **	If the object is completely cloaked, then you can't fire on it.
    */
    if (object !== null && object.Is_Techno() && (object as TechnoClass).Cloak === CLOAKED) return FIRE_CANT

    /*
    **	A falling object is too busy falling to fire.
    */
    if (this.IsFalling) return FIRE_CANT

    /*
    **	If there is no weapon, then firing is not allowed.
    */
    const weapon = which === 0 ? this.Techno_Type_Class().PrimaryWeapon : this.Techno_Type_Class().SecondaryWeapon
    if (weapon === null) return FIRE_CANT

    /*
    **	Can only fire anti-aircraft weapons against aircraft unless the aircraft is
    **	sitting on the ground.
    */
    if (object !== null && object.What_Am_I() === RTTI_AIRCRAFT && !weapon.Bullet!.IsAntiAircraft && object.Height > 0) return FIRE_CANT

    /*
    **	If the object is on the ground, then don't allow firing if it can't fire upon ground objects.
    */
    if (object !== null && object.Height === 0) {
      const submarine = object.What_Am_I() === RTTI_VESSEL &&
        ((object.Class_Of() as VesselTypeClass).Type === VESSEL_SS || (object.Class_Of() as VesselTypeClass).Type === VESSEL_MISSILESUB)
      if (!submarine && !weapon.Bullet!.IsAntiGround) return FIRE_CANT
    }
    if (Is_Target_Cell(target) && !weapon.Bullet!.IsAntiGround) return FIRE_CANT

    /*
    **	Don't allow firing if still rearming.
    */
    if (this.Arm.Value() !== 0) return FIRE_REARM

    /*
    **	The target must be within range in order to allow firing.
    */
    if (!this.In_Range_Target_Int(target, which)) return FIRE_RANGE

    /*
    **	If there is no ammo left, then it can't fire.
    */
    if (this.Ammo === 0) return FIRE_AMMO

    /*
    **	If cloaked, then firing is disabled. A cloaked civilian need not uncloak first.
    */
    if (this.Cloak !== UNCLOAKED) {
      if (this.What_Am_I() === RTTI_INFANTRY && (this.Techno_Type_Class() as InfantryTypeClass).IsCivilian) return FIRE_OK
      return FIRE_CLOAKED
    }

    return FIRE_OK
  }

  /** Lets go of everything, before the object dies. */
  Stun(): void {
    this.Assign_Target(TARGET_NONE)
    this.Assign_Destination(TARGET_NONE)
    this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
    this.Detach_All(true)
    this.Unselect()
  }

  Assign_Target(target: number): void {
    if (target === this.TarCom) return

    if (!Target_Legal(target)) {
      target = TARGET_NONE
    } else {
      /*
      **	Prevent targeting of self.
      */
      if (target === this.As_Target()) {
        target = As_Target_Cell(Coord_Cell(this.Coord))
      } else {
        /*
        **	Make sure that the target is not already dead.
        */
        const object = As_Object(target)
        if (object !== null && (!object.IsActive || object.Strength === 0)) {
          target = TARGET_NONE
        }
      }
    }

    /*
    **	Set the unit's targeting computer.
    */
    this.TarCom = target
  }

  /** The ticks until the next shot. The first of two shots in quick succession has `second` false. */
  Rearm_Delay(second: boolean = true, which: number = 0): number {
    if (this.What_Am_I() === RTTI_BUILDING && this.Ammo > 1) return 1

    const weapon = which === 0 ? this.Techno_Type_Class().PrimaryWeapon : this.Techno_Type_Class().SecondaryWeapon
    if (second && weapon !== null) {
      return Int_Times_Fixed(weapon.ROF, Houses.Raw_Ptr(this.House).ROFBias)
    }
    return 3
  }

  /**
   * A bolt of lightning, drawn straight to the screen by numbers from NonCriticalRandomNumber. src/browser/draw/techno.ts does that. Without it
   * nothing is drawn, so this returns false.
   */
  Electric_Zap(_target: number, _which: number, _source_coord: number = 0, _remap: unknown = null): boolean {
    if (this.What_Am_I() === RTTI_BUILDING) {
      (this as unknown as BuildingClass).IsCharging = false
    }
    return false
  }

  /** Fires a projectile. Returns null when that is not possible. */
  Fire_At(target: number, which: number = 0): BulletClass | null {
    const tclass = this.Techno_Type_Class()
    const weapon = which === 0 ? tclass.PrimaryWeapon : tclass.SecondaryWeapon

    /*
    **	If this object doesn't have a weapon, then it is obvious that firing
    **	cannot ever succeed. Return with failure flag.
    */
    if (weapon === null) return null

    const btype = weapon.Bullet!

    /*
    **	Perform a quick legality check to see if firing can occur.
    */
    if (G.Debug_Map || !Target_Legal(target)) return null

    /*
    **	Fetch the target coordinate for the target specified.
    */
    const object = As_Object(target)
    const target_coord = object !== null ? object.Target_Coord() : As_Coord(target)

    /*
    **	Get the location where the projectile should appear.
    */
    let fire_coord = this.Fire_Coord(which)

    /*
    **	If the projectile is a homing type (such as a missile), then it will
    **	launch in the direction the turret is facing, NOT necessarily the same
    **	direction as the target.
    */
    let dir: number
    if (btype.ROT !== 0 || btype.IsDropping) {
      dir = this.Fire_Direction()
      if (btype.IsDropping) {
        fire_coord = this.Center_Coord()
      }
    } else {
      dir = Direction(fire_coord, target_coord)
    }

    /*
    **	Create the projectile. Then process any special operations that
    **	need to be performed according to the style of projectile
    **	created.
    */
    let firepower = weapon.Attack
    if (firepower > 0) {
      firepower = Int_Times_Fixed(Int_Times_Fixed(weapon.Attack, this.FirepowerBias), Houses.Raw_Ptr(this.House).FirepowerBias)
    }

    /*
    **	Give the bullet a boost of speed if the weapon indicates that this is required. Only
    **	need to perform this check if the target is an aircraft.
    */
    let firespeed = weapon.MaxSpeed
    if (weapon.IsTurboBoosted && Is_Target_Aircraft(target)) {
      firespeed = Int_Times_Fixed(firespeed, Rule.TurboBoost)
    }

    const bullet = BulletClass.New(btype.Type, target, this, firepower, weapon.WarheadPtr!.ID, firespeed)

    if (bullet !== null) {
      /*
      **	If this is firing from a moving platform, then the projectile is inaccurate.
      */
      if (this.Is_Foot() && (this as unknown as FootClass).IsDriving) {
        bullet.IsInaccurate = true
      }

      if (!bullet.Unlimbo(fire_coord, dir)) {
        bullet.Delete()
      }
      if (tclass.IsTurretEquipped) {
        this.IsInRecoilState = true
        this.Mark(MARK_CHANGE_REDRAW)
      }

      this.Arm.Set(this.Rearm_Delay(this.IsSecondShot, which))
      if (tclass.Is_Two_Shooter()) {
        this.IsSecondShot = !this.IsSecondShot
      }

      /*
      **	Perform any animation effect for this weapon.
      */
      let a = weapon.Anim
      switch (a) {
        case ANIM_GUN_N:
          a = a + Dir_Facing(this.Fire_Direction())
          break

        case ANIM_SAM_N:
          a = ANIM_SAM_N + Dir_Facing(this.PrimaryFacing.Current())
          break
      }

      /*
      **	Play any sound effect tied to this weapon type.
      */
      Sound_Effect_Coordinate(weapon.Sound, this.Fire_Coord(which))

      /*
      **	If there is a special firing animation, then create and attach it
      **	now.
      */
      if (a !== ANIM_NONE) {
        const anim = AnimClass.New(a, this.Fire_Coord(which))
        if (anim !== null) {
          anim.Attach_To(this)
        }
      }

      /*
      **	Electric zap animation. The original waits a moment here, so that the bolt can be seen.
      */
      if (weapon.IsElectric) {
        const gonnadraw = this.Electric_Zap(target, which, 0, null)
        if (this.What_Am_I() !== RTTI_INFANTRY) {
          this.Stage.Set_Stage(0)
          this.Stage.Set_Rate(0)
        }
        if (this.Ammo <= 1 && this.What_Am_I() === RTTI_BUILDING) {
          (this as unknown as BuildingClass).IsCharged = false
        }

        const tech = As_Techno(target)
        if (tech !== null) {
          tech.Clicked_As_Target(4)
        }

        if (gonnadraw) {
          Map.Flag_To_Redraw(true)
        }
      }

      /*
      **	Reduce ammunition for this object.
      */
      if (this.Ammo > 0) {
        this.Ammo--
      }

      /*
      **	Firing will in all likelihood, require the unit to be redrawn. Flag it to be
      **	redrawn here.
      */
      this.Mark(MARK_CHANGE)

      /*
      **	If a projectile was fired from a unit that is hidden in the darkness,
      **	reveal that unit and a little area around it.
      **	For multiplayer games, only reveal the unit if the target is the
      **	local player.
      */
      if (
        (!this.IsOwnedByPlayer && !this.IsDiscoveredByPlayer) ||
        (!Map.Array[Coord_Cell(this.Center_Coord())]!.IsMapped && (this.What_Am_I() !== RTTI_AIRCRAFT || !this.IsOwnedByPlayer))
      ) {
        if (Session.Type === GAME_NORMAL) {
          Map.Sight_From(Coord_Cell(this.Center_Coord()), 2, G.PlayerPtr, false)
        } else {
          const obj = As_Object(target)
          if (obj !== null) {
            const tgt_owner = obj.Owner()

            if (HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House === tgt_owner) {
              Map.Sight_From(Coord_Cell(this.Center_Coord()), 2, G.PlayerPtr, false)
            }
          }
        }
      }
    }

    return bullet
  }

  /** Passes an order of the player on to the queue. */
  Player_Assign_Mission(mission: number, target: number = TARGET_NONE, destination: number = TARGET_NONE): void {
    if (G.AllowVoice) {
      if (mission === MISSION_ATTACK) {
        this.Response_Attack()
      } else {
        this.Response_Move()
      }
    }

    if (G.FormMove) {
      Queue_Mission_Target_Missiontype_Target_Target_Speedtype_Mphtype(this.As_Target(), mission, target, destination, G.FormSpeed, G.FormMaxSpeed)
    } else {
      /*
      **	Cooerce the movement mission into a queued movement mission if the ALT key was
      **	held down.
      */
      if (mission === MISSION_MOVE && (Keyboard.Down(Options.KeyQueueMove1) || Keyboard.Down(Options.KeyQueueMove2))) {
        mission = MISSION_QMOVE
      }

      Queue_Mission_Target_Missiontype_Target_Target(this.As_Target(), mission, target, destination)
    }
  }

  /** What a click on an object would do while this one is selected. */
  override What_Action_Object(object: ObjectClass | null): number {
    const house = Houses.Raw_Ptr(this.House)
    if (object !== null) {
      /*
      **	Return the ACTION_SELF flag if clicking on itself. However, if this
      **	object cannot do anything special with itself, then just return with
      **	the no action flag.
      */
      if (object === this && CurrentObject.length === 1 && house.IsPlayerControl) return ACTION_SELF

      const altdown = Keyboard.Down(Options.KeyForceMove1) || Keyboard.Down(Options.KeyForceMove2)
      const ctrldown = Keyboard.Down(Options.KeyForceAttack1) || Keyboard.Down(Options.KeyForceAttack2)
      const shiftdown = Keyboard.Down(Options.KeySelect1) || Keyboard.Down(Options.KeySelect2)

      /*
      **	Special guard area mission is possible if both the control and the
      **	alt keys are held down.
      */
      if (house.IsPlayerControl && ctrldown && altdown && this.Can_Player_Move()) return ACTION_GUARD_AREA

      /*
      **	Special override to force a move regardless of what is occupying the location.
      */
      if (altdown) {
        if (house.IsPlayerControl && this.Can_Player_Move()) return ACTION_MOVE
      }

      /*
      **	Override so that toggled select state can be performed while the <SHIFT> key
      **	is held down.
      */
      if (shiftdown) {
        if (house.IsPlayerControl && !this.IsALoaner) return ACTION_TOGGLE_SELECT
      }

      /*
      **	If the weapon is blatantly disallowed from firing on the object specified, then
      **	don't allow the attach check logic to proceed.
      */
      const ttype = this.Techno_Type_Class()
      const harmless = this.Is_Weapon_Equipped() &&
        ttype.PrimaryWeapon!.Bullet !== null &&
        ttype.PrimaryWeapon!.Bullet.IsSubSurface &&
        Map.Array[Coord_Cell(object.Target_Coord())]!.Land_Type() !== LAND_WATER

      if (!harmless) {
        /*
        **	If firing is possible and legal, then return this action potential.
        */
        if (
          house.IsPlayerControl && (ctrldown || !house.Is_Ally_Object(object)) &&
          (ctrldown || object.Class_Of().IsLegalTarget || (Rule.IsTreeTarget && object.What_Am_I() === RTTI_TERRAIN))
        ) {
          if (this.Is_Weapon_Equipped() || (this.What_Am_I() === RTTI_INFANTRY && ((ttype as InfantryTypeClass).IsBomber || (ttype as InfantryTypeClass).IsCapture))) {
            const primary = this.What_Weapon_Should_I_Use(object.As_Target())
            if (this.Can_Player_Move() || this.In_Range_Object_Int(object, primary)) {
              if (
                this.In_Range_Object_Int(object, primary) ||
                (this.What_Am_I() === RTTI_INFANTRY && (ttype as InfantryTypeClass).IsCapture && object.What_Am_I() === RTTI_BUILDING && (object.Class_Of() as BuildingTypeClass).IsCaptureable)
              ) {
                return ACTION_ATTACK
              }
              if (!this.Can_Player_Move()) return ACTION_NONE
              return ACTION_ATTACK
            }
          }
        }
      }

      /*
      **	Possibly try to select the specified object, if that is warranted.
      */
      if (!this.Is_Weapon_Equipped() || !house.IsPlayerControl || object.Owner() === this.Owner()) {
        if ((!this.IsALoaner || !this.IsOwnedByPlayer) && object.Class_Of().IsSelectable && !object.IsSelected) return ACTION_SELECT
        return ACTION_NONE
      }
    }
    return ACTION_NONE
  }

  /** What a click on a cell would do while this object is selected. */
  override What_Action_Cell(cell: number): number {
    const house = Houses.Raw_Ptr(this.House)
    const cellptr = Map.Array[cell]!
    let optr: OverlayTypeClass | null = null

    let ctrldown = Keyboard.Down(Options.KeyForceAttack1) || Keyboard.Down(Options.KeyForceAttack2)
    const shiftdown = Keyboard.Down(Options.KeySelect1) || Keyboard.Down(Options.KeySelect2)
    const altdown = Keyboard.Down(Options.KeyForceMove1) || Keyboard.Down(Options.KeyForceMove2)

    /*
    **	Disable recognizing the <CTRL> key forced fire option when dealing with buildings.
    */
    if (this.What_Am_I() === RTTI_BUILDING) ctrldown = false

    /*
    **	Disable recognizing the <CTRL> key forced fire option when dealing with submarines.
    */
    if (this.What_Am_I() === RTTI_VESSEL) {
      const weapon = this.Techno_Type_Class().PrimaryWeapon
      if (weapon !== null && weapon.Bullet!.IsSubSurface) ctrldown = false
    }

    if (cellptr.Overlay !== OVERLAY_NONE) {
      optr = OverlayTypeClass.As_Reference(cellptr.Overlay)
    }

    /*
    **	Special guard area mission is possible if both the control and the
    **	alt keys are held down.
    */
    if (house.IsPlayerControl && ctrldown && altdown && this.Can_Player_Move() && this.Can_Player_Fire()) return ACTION_GUARD_AREA

    const primaryweapon = this.Techno_Type_Class().PrimaryWeapon
    if (house.IsPlayerControl && primaryweapon !== null && (ctrldown || (optr !== null && optr.IsLegalTarget))) {
      const whead = primaryweapon.WarheadPtr!

      if (optr === null || (optr.IsWall && (whead.IsWallDestroyer || (whead.IsWoodDestroyer && optr.IsWooden)))) {
        const primary = this.What_Weapon_Should_I_Use(As_Target_Cell(cell))
        if (this.Can_Player_Move() || this.In_Range_Target_Int(As_Target_Cell(cell), primary)) return ACTION_ATTACK
      }
    }

    if (house.IsPlayerControl && this.Can_Player_Move()) {
      /*
      **	Special override to force a move regardless of what is occupying the location.
      */
      if (shiftdown) return ACTION_MOVE

      /*
      **	If the object can enter the cell specified, then allow
      **	movement to it.
      */
      if (this.Can_Enter_Cell(cell, FACING_NONE) <= MOVE_CLOAK) return ACTION_MOVE
      return ACTION_NOMOVE
    }

    return ACTION_NONE
  }

  override Can_Player_Move(): boolean {
    return Houses.Raw_Ptr(this.House).IsPlayerControl
  }

  override Can_Player_Fire(): boolean {
    return Houses.Raw_Ptr(this.House).IsPlayerControl && this.Is_Techno() && this.Techno_Type_Class().PrimaryWeapon !== null
  }

  Is_Weapon_Equipped(): boolean {
    return this.Techno_Type_Class().PrimaryWeapon !== null
  }

  override Can_Repair(): boolean {
    /*
    **	Temporary hack to disable repair cursor over non-buildings.
    */
    if (this.What_Am_I() !== RTTI_BUILDING) return false
    return this.Techno_Type_Class().IsRepairable && this.Strength !== this.Class_Of().MaxStrength
  }

  /** In leptons. */
  override Weapon_Range(which: number): number {
    const ttype = this.Techno_Type_Class()
    let weapon = null

    switch (which) {
      case 0:
        weapon = ttype.PrimaryWeapon
        break

      case 1:
        weapon = ttype.SecondaryWeapon
        break
    }
    return weapon !== null ? weapon.Range : 0
  }

  /** Puts another mission in front of the current one, until Restore_Mission. */
  override Override_Mission(mission: number, tarcom: number, navcom: number): void {
    this.SuspendedTarCom = this.TarCom
    super.Override_Mission(mission, tarcom, navcom)
    this.Assign_Target(tarcom)
  }

  override Restore_Mission(): boolean {
    if (super.Restore_Mission()) {
      this.Assign_Target(this.SuspendedTarCom)
      return true
    }
    return false
  }

  /** Repairs the object in full, at once. */
  Renovate(): void {
    this.Mark(MARK_CHANGE)
    this.Strength = Short(this.Techno_Type_Class().MaxStrength)
    if (this.What_Am_I() === RTTI_BUILDING) {
      this.Repair(0)
    }
  }

  /** The object changes hands. Returns whether the owner is a new one. */
  Captured(newowner: HouseClass | null): boolean {
    if (newowner !== Houses.Deref(this.House)) {
      /*
      **	Capture attempt springs any "entered" trigger. The entered trigger
      **	occurs first since there may be a special trigger attached to this
      **	object that flags a capture as a win and a destroy as a loss. This
      **	order is necessary because the object is recorded as a kill as well.
      */
      if (this.Trigger !== -1) {
        Triggers.Raw_Ptr(this.Trigger).Spring(TEVENT_PLAYER_ENTERED, this, 0, false)
      }

      /*
      **	Record this as a kill.
      */
      this.Record_The_Kill(null)

      /*
      **	Special kill record logic for capture process.
      */
      Houses.Raw_Ptr(this.House).Tracking_Remove(this)
      newowner!.Tracking_Add(this)
      switch (this.What_Am_I()) {
        case RTTI_BUILDING:
          newowner!.BuildingsKilled[this.Owner()]!++
          break

        case RTTI_AIRCRAFT:
        case RTTI_INFANTRY:
        case RTTI_UNIT:
        case RTTI_VESSEL:
          newowner!.UnitsKilled[this.Owner()]!++
          break

        default:
          break
      }
      Houses.Raw_Ptr(this.House).WhoLastHurtMe = HouseTypes.Raw_Ptr(newowner!.Class).House

      /*
      **	Remove from targeting computers.
      */
      this.Detach_All(false)

      /*
      **	Change ownership now.
      */
      this.House = Houses.ID(newowner)
      this.IsOwnedByPlayer = newowner === G.PlayerPtr

      return true
    }
    return false
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage: Ref<number>, distance: number, warhead: number, source: TechnoClass | null = null, forced: boolean = false): number {
    let result = RESULT_NONE

    /*
    **	If not a forced damage condition, adjust damage according to house override armor
    **	value.
    */
    if (!forced && damage.Value > 0) {
      damage.Value = Int_Times_Fixed(Int_Times_Fixed(damage.Value, this.ArmorBias), Houses.Raw_Ptr(this.House).ArmorBias)
    }

    if (this.IronCurtainCountDown.Value() === 0) {
      result = super.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, distance, warhead, source, forced)
    }

    switch (result) {
      case RESULT_DESTROYED: {
        this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
        this.Stun()

        /*
        **	If this object explodes with violent damage, then perform the explosion
        **	now and use the warhead type and full strength as the explosion values.
        */
        const ttype = this.Techno_Type_Class()
        if (ttype.IsExploding) {
          /*
          **	The warhead to use is based on the weapon this object is equipped with.
          */
          let wh = WARHEAD_HE
          if (ttype.PrimaryWeapon !== null) {
            wh = ttype.PrimaryWeapon.WarheadPtr!.ID
          }

          const strength = ttype.MaxStrength
          AnimClass.New(Combat_Anim(strength, wh, Map.Array[Coord_Cell(this.Center_Coord())]!.Land_Type()), this.Center_Coord())
          const radius = Int_Times_Fixed(strength, Rule.ExplosionSpread)
          Wide_Area_Damage(this.Center_Coord(), radius, strength, source, wh)
        }

        /*
        **	The unit was waiting for the player to say where the chronosphere shall send it.
        */
        const house = Houses.Raw_Ptr(this.House)
        if (this === As_Object(house.UnitToTeleport)) {
          house.UnitToTeleport = 0
          if (!Scen.IsFadingColor) {
            Scen.IsFadingBW = false
            Scen.IsFadingColor = true
            Scen.FadeTimer.Set(GRAYFADETIME)
          }
          if (Map.IsTargettingMode === SPC_CHRONO2) {
            Map.AI({ Value: KN_RMOUSE }, 0, 0)
          }
        }
        break
      }

      case RESULT_NONE:
        break

      /*
      **	If some damage was received and this object is cloaked, shimmer
      **	the cloak a bit.
      */
      default:
        if (source !== null && !Houses.Raw_Ptr(this.House).Is_Ally_Object(source)) {
          this.IsTickedOff = true
        }
        this.Do_Shimmer()
        break
    }
    return result
  }

  /** Springs the triggers of the object, and counts it for both houses. Without `source` nobody has killed it. */
  override Record_The_Kill(source: TechnoClass | null): void {
    const points = this.Techno_Type_Class().Points

    /*
    **	Handle any trigger event associated with this object.
    */
    if (this.Trigger !== -1 && source !== null) Triggers.Raw_Ptr(this.Trigger).Spring(TEVENT_ATTACKED, this, 0, false)

    if (this.Trigger !== -1 && source !== null) Triggers.Raw_Ptr(this.Trigger).Spring(TEVENT_DISCOVERED, this, 0, false)

    if (this.Trigger !== -1) Triggers.Raw_Ptr(this.Trigger).Spring(TEVENT_DESTROYED, this, 0, false)

    if (source !== null) {
      /*
      **	The original counts the kill for the victim, not for the one who killed it.
      */
      this.Crew.Made_A_Kill()

      Houses.Raw_Ptr(this.House).WhoLastHurtMe = source.Owner()

      /*
      **	Add up the score for killing this unit
      */
      const sourcehouse = Houses.Raw_Ptr(source.House)
      sourcehouse.PointTotal = (sourcehouse.PointTotal + points) | 0
    }

    /*
    **	If they were trying to teleport this unit when it died, take
    **	the map mode out of teleportation mode.
    */
    const house = Houses.Raw_Ptr(this.House)
    if (this.IsOwnedByPlayer && Map.IsTargettingMode === SPC_CHRONO2 && house.UnitToTeleport === this.As_Target()) {
      Map.IsTargettingMode = SPC_NONE
    }

    /*
    **	For a game over the Internet the original also counts each type here, for its statistics.
    */
    switch (this.What_Am_I()) {
      case RTTI_BUILDING: {
        const bldg = (this.Techno_Type_Class() as BuildingTypeClass).Type
        if (bldg !== STRUCT_BARREL && bldg !== STRUCT_BARREL3 && bldg !== STRUCT_APMINE && bldg !== STRUCT_AVMINE) {
          if ((this as unknown as BuildingClass).WhoLastHurtMe !== HOUSE_NONE) {
            house.BuildingsLost++
          }

          if (source !== null) {
            Houses.Raw_Ptr(source.House).BuildingsKilled[this.Owner()]!++
          }

          /*
          **	If the map is displaying the multiplayer player names & their
          **	# of kills, tell it to redraw.
          */
          if (Map.Is_Player_Names()) {
            Map.Player_Names(true)
          }
        }
        break
      }

      case RTTI_AIRCRAFT:
      case RTTI_INFANTRY:
      case RTTI_UNIT:
      case RTTI_VESSEL:
        house.UnitsLost++
        if (source !== null) Houses.Raw_Ptr(source.House).UnitsKilled[this.Owner()]!++

        /*
        **	If the map is displaying the multiplayer player names & their
        **	# of kills, tell it to redraw.
        */
        if (Map.Is_Player_Names()) {
          Map.Player_Names(true)
        }
        break

      default:
        break
    }

    /*
    **	Since we lost an object, we lose the associated points as well.
    */
    house.PointTotal = (house.PointTotal - points) | 0
  }

  /** A free cell near `techno`, or near this object, that this object can get to. */
  Nearby_Location(techno: TechnoClass | null = null): number {
    const ttype = this.Techno_Type_Class()
    let speed = ttype.Speed
    if (speed === SPEED_WINGED) {
      speed = SPEED_TRACK
    }

    const cell = Coord_Cell(techno !== null ? techno.Center_Coord() : this.Center_Coord())

    return Map.Nearby_Location(cell, speed, Map.Array[cell]!.Zones[ttype.MZone]!, ttype.MZone)
  }

  Do_Uncloak(): void {
    if (this.IsCloakable && (this.Cloak === CLOAKED || this.Cloak === CLOAKING)) {
      if (this.Cloak === CLOAKED) {
        Map.Flag_To_Redraw(true)
      }
      this.Cloak = UNCLOAKING
      this.CloakingDevice.Set_Stage(0)
      this.CloakingDevice.Set_Rate(1)
      if (this.What_Am_I() === RTTI_VESSEL) {
        Sound_Effect_Coordinate(VOC_SUBSHOW, this.Coord)
      } else {
        Sound_Effect_Coordinate(VOC_IRON1, this.Coord)
      }
    }
  }

  Do_Cloak(): void {
    if (this.IsCloakable && (this.Cloak === UNCLOAKED || this.Cloak === UNCLOAKING)) {
      this.Detach_All(false)

      if (this.Cloak === UNCLOAKED) {
        Map.Flag_To_Redraw(true)
      }

      this.Cloak = CLOAKING
      this.CloakingDevice.Set_Stage(0)
      this.CloakingDevice.Set_Rate(1)
      if (this.What_Am_I() === RTTI_VESSEL) {
        Sound_Effect_Coordinate(VOC_SUBSHOW, this.Coord)
      } else {
        Sound_Effect_Coordinate(VOC_IRON1, this.Coord)
      }
    }
  }

  override Do_Shimmer(): void {
    this.Do_Uncloak()
  }

  /** How far the object is visible. `raw` leaves out that the owner still sees it. Cloaking is complete when this says so. */
  Visual_Character(raw: boolean = false): number {
    const ttype = this.Techno_Type_Class()
    if (ttype.IsInvisible && this.IsOwnedByPlayer) return VISUAL_NORMAL
    if (ttype.IsInvisible && !this.IsOwnedByPlayer && !G.Debug_Map) return VISUAL_HIDDEN

    /*
    **	When uncloaked or in map editor mode, always draw the object normally.
    */
    if (this.Cloak === UNCLOAKED || G.Debug_Map) return VISUAL_NORMAL

    /*
    **	A cloaked unit will not be visible at all unless it is owned
    **	by the player.
    */
    if (this.Cloak === CLOAKED) {
      if (!raw && this.IsOwnedByPlayer) return VISUAL_SHADOWY
      return VISUAL_HIDDEN
    }

    let stage = this.CloakingDevice.Fetch_Stage()
    if (this.Cloak === UNCLOAKING) stage = MAX_UNCLOAK_STAGE - stage
    if (stage <= 0) return VISUAL_NORMAL

    stage = Int_Times_Fixed(256, fixed(stage, MAX_UNCLOAK_STAGE))

    if (stage < 0x0040) return VISUAL_INDISTINCT
    if (stage < 0x0080) return VISUAL_DARKEN
    if (stage < 0x00C0) return VISUAL_SHADOWY
    if (!raw && this.IsOwnedByPlayer) return VISUAL_SHADOWY
    if (stage < 0x00FF) return VISUAL_RIPPLE
    return VISUAL_HIDDEN
  }

  Techno_Draw_Object(_shapefile: unknown, _shapenum: number, _x: number, _y: number, _window: number, _rotation?: number, _scale?: number): void {
    throw new Untranslated('TechnoClass::Techno_Draw_Object')
  }

  Remap_Table(): unknown {
    throw new Untranslated('TechnoClass::Remap_Table')
  }

  /** Forgets a target that is gone. */
  override Detach_Target_Bool(target: number, all: boolean): void {
    super.Detach_Target_Bool(target, all)

    if (this.SuspendedMission !== MISSION_NONE && this.SuspendedTarCom === target) {
      this.SuspendedMission = MISSION_NONE
      this.SuspendedTarCom = TARGET_NONE
    }

    /*
    **	If the targeting computer is assigned to the target, then the targeting
    **	computer must be cleared.
    */
    if (this.TarCom === target) {
      this.Assign_Target(TARGET_NONE)
      this.Restore_Mission()
    }

    /*
    **	If it is in radio contact with another object, then that radio contact
    **	must be broken.
    */
    if (all && this.In_Radio_Contact() && this.Contact_With_Whom()!.As_Target() === target) {
      this.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
    }
  }

  /** All passengers die with their transport. */
  Kill_Cargo(source: TechnoClass | null): void {
    while (this.Cargo.Is_Something_Attached()) {
      const foot = this.Cargo.Detach_Object()
      if (foot !== null) {
        foot.Record_The_Kill(source)
        foot.Delete()
      }
    }
  }

  /** Who gets out when the object is destroyed or sold. */
  Crew_Type(): number {
    /*
    **	If this object contains no crew, then there can be no
    **	crew inside, duh... return this news.
    */
    if (!this.Techno_Type_Class().IsCrew) return INFANTRY_NONE

    /*
    **	The normal infantry survivor is the standard issue
    **	minigunner. Certain buildings, especially neutral ones, tend to have
    **	civilians exit them instead.
    */
    let infantry = INFANTRY_E1
    if (Houses.Raw_Ptr(this.House).ActLike === HOUSE_NEUTRAL) {
      infantry = Random_Pick(INFANTRY_C1, INFANTRY_C9)
    } else {
      if (this.Techno_Type_Class().PrimaryWeapon === null && Percent_Chance(15)) {
        if (Percent_Chance(50)) {
          infantry = INFANTRY_C1
        } else {
          infantry = INFANTRY_C7
        }
      }
    }
    return infantry
  }

  /** What the object is worth as a target. */
  override Value(): number {
    const house = Houses.Raw_Ptr(this.House)
    let value = 0

    /*
    **	In early missions, contents of transports are not figured
    **	into the total value.
    */
    if (Rule.Diff[house.Difficulty]!.IsContentScan || house.IQ >= Rule.IQContentScan) {
      if (this.Cargo.Is_Something_Attached()) {
        let object = this.Cargo.Attached_Object()

        while (object !== null) {
          value += object.Value()
          object = object.Next as FootClass | null
        }
      }
    }

    return this.Risk() + this.Techno_Type_Class().Reward + value
  }

  /** The range to look for targets in: 0 in guard mode for the range of the weapon, or twice the range for area guard. */
  Threat_Range(control: number): number {
    /*
    **	Threat range means nothing if scanning the whole map. In such a case, just
    **	return with the same control flag specified.
    */
    if (control === -1) return -1

    /*
    **	For normal guard mode or for area guard mode, use the override
    **	threat range value as specified by the object's type class. It is 0 for the weapon range.
    */
    if (control === 0) return this.Techno_Type_Class().ThreatRange

    /*
    **	Area guard range is specified, so figure twice the weapon range of the
    **	longest range weapon this object is equipped with.
    */
    let range = this.Techno_Type_Class().ThreatRange
    if (range === 0) {
      range = Math.max(this.Weapon_Range(0), this.Weapon_Range(1))
    }

    range *= 2
    return Math.min(Math.max(range, 0x0000), 0x0A00)
  }

  Is_In_Same_Zone(cell: number): boolean {
    const zone = this.Techno_Type_Class().MZone
    return Map.Array[cell]!.Zones[zone] === Map.Array[Coord_Cell(this.Center_Coord())]!.Zones[zone]
  }

  /** The computer calls its infantry and vehicles to help when this object of its base is attacked. */
  Base_Is_Attacked(enemy: TechnoClass | null): void {
    const house = Houses.Raw_Ptr(this.House)
    const defender: FootClass[] = []
    const value: number[] = []
    const MAX_DEFENDERS = 6

    let count = 0
    let weakest = 0
    let desired = Math.imul(enemy!.Risk(), house.Control.TechLevel)
    let risktotal = 0

    /*
    **	Humans have to deal with their own base is attacked problems.
    */
    if (enemy === null || house.Is_Ally_Object(enemy) || house.IsHuman) return

    /*
    **	Don't overreact if this building can defend itself.
    */
    if (Session.Type === GAME_NORMAL && this.Techno_Type_Class().PrimaryWeapon !== null) return

    /*
    **	If the enemy is not an infantry or a unit there is not much we can
    **	do about it.
    */
    if (enemy.What_Am_I() !== RTTI_INFANTRY && enemy.What_Am_I() !== RTTI_UNIT) return

    /*
    **	If we are a certain type of building, such as a barrel or land mine,
    **	ignore the attack.
    */
    if (this.Techno_Type_Class().IsInsignificant) return

    /*
    **	If the threat has already been dealt with then we don't need to do
    **	any work. Check for that here.
    */
    if (enemy.Is_Foot() && (enemy as FootClass).BaseAttackTimer.Value() !== 0) return

    /*
    **	We will need units to defend our base.  We need to suspend teams until
    **	the situation has been dealt with.
    */
    TeamClass.Suspend_Teams(Rule.SuspendPriority, house)

    /*
    **	Loop through the infantry looking for those who are capable of going
    **	on a rescue mission.
    */
    for (let index = 0; index < Infantry.Count() && desired > 0; index++) {
      const infantry = Infantry.Ptr(index)
      if (infantry.Owner() === this.Owner()) {
        /*
        **	Never recruit sticky guard units to defend a base.
        */
        if (
          !infantry.Is_Weapon_Equipped() ||
          (infantry.Mission !== MISSION_NONE && !MissionControl[infantry.Mission]!.IsRecruitable && Session.Type === GAME_NORMAL)
        ) continue

        /*
        **	Don't allow a response if it doesn't have a weapon that will affect the
        **	enemy object.
        */
        const itype = infantry.Techno_Type_Class()
        if (itype.PrimaryWeapon!.WarheadPtr!.Modifier[enemy.Techno_Type_Class().Armor] === 0) continue

        /*
        **	Don't try to help if the building is on another planet.
        */
        if (Map.Array[Coord_Cell(infantry.Center_Coord())]!.Zones[itype.MZone] !== Map.Array[Coord_Cell(this.Center_Coord())]!.Zones[itype.MZone]) continue

        /*
        **	Find the amount of threat that this unit can apply to the
        **	enemy.
        */
        let threat = infantry.Rescue_Mission(enemy.As_Target())

        /*
        **	If it can't apply any threat then do just skip it and do not
        **	add it to the list.
        */
        if (threat === 0) continue

        /*
        **	Greatly increase the threat value if this unit is already assigned to protect
        **	the target. The original looks at the ArchiveTarget of the building, not of the unit.
        */
        if (this.ArchiveTarget === this.As_Target()) {
          threat = Math.imul(threat, 100)
        }

        /*
        **	If the value returned is negative then this unit is already
        **	assigned to fighting the enemy, so subtract its value from
        **	the enemy's desired value.
        */
        if (threat < 0) {
          desired = (desired + threat) | 0
          continue
        }

        if (count < MAX_DEFENDERS) {
          defender[count] = infantry
          value[count] = threat
          count++
          continue
        }

        if (threat > weakest) {
          let newweakest = threat

          for (let lp = 0; lp < count; lp++) {
            if (value[lp] === weakest) {
              value[lp] = threat
              defender[lp] = infantry
              continue
            }
            if (value[lp]! < newweakest) {
              newweakest = value[lp]!
            }
          }
          weakest = newweakest
        }
      }
    }

    /*
    **	Loop through the units looking for those who are capable of going
    **	on a rescue mission.
    */
    for (let index = 0; index < Units.Count() && desired > 0; index++) {
      const unit = Units.Ptr(index)
      if (unit.Owner() === this.Owner()) {
        /*
        **	Never recruit sticky guard units to defend a base. For MISSION_NONE the original reads
        **	what lies in front of the table, which is zero.
        */
        if (!unit.Is_Weapon_Equipped() || (!MissionControl[unit.Mission]?.IsRecruitable && Session.Type === GAME_NORMAL)) continue

        /*
        **	Don't allow a response if it doesn't have a weapon that will affect the
        **	enemy object.
        */
        const utype = unit.Techno_Type_Class()
        if (utype.PrimaryWeapon!.WarheadPtr!.Modifier[enemy.Techno_Type_Class().Armor] === 0) continue

        /*
        **	Don't try to help if the building is on another planet.
        */
        if (Map.Array[Coord_Cell(unit.Center_Coord())]!.Zones[utype.MZone] !== Map.Array[Coord_Cell(this.Center_Coord())]!.Zones[utype.MZone]) continue

        /*
        **	Find the amount of threat that this unit can apply to the
        **	enemy.
        */
        let threat = unit.Rescue_Mission(enemy.As_Target())

        /*
        **	If it can't apply any threat then do just skip it and do not
        **	add it to the list.
        */
        if (threat === 0) continue

        /*
        **	Greatly increase the threat value if this unit is already assigned to protect
        **	the target.
        */
        if (threat > 0 && this.ArchiveTarget === this.As_Target()) {
          threat = Math.imul(threat, 10)
        }

        /*
        **	If the value returned is negative then this unit is already
        **	assigned to fighting the enemy, so subtract its value from
        **	the enemy's desired value.
        */
        if (threat < 0) {
          desired = (desired + threat) | 0
          continue
        }

        if (count < MAX_DEFENDERS) {
          defender[count] = unit
          value[count] = threat
          count++
          continue
        }
        if (threat > weakest) {
          let newweakest = threat

          for (let lp = 0; lp < count; lp++) {
            if (value[lp] === weakest) {
              value[lp] = threat
              defender[lp] = unit
              continue
            }
            if (value[lp]! < newweakest) {
              newweakest = value[lp]!
            }
          }
          weakest = newweakest
        }
      }
    }

    if (desired > 0) {
      /*
      **	Sort the defenders by value, this doesn't take very long and will
      **	help the closest defenders to respond.
      */
      for (let lp = 0; lp < count - 1; lp++) {
        for (let lp2 = lp + 1; lp2 < count; lp2++) {
          if (value[lp]! < value[lp2]!) {
            const v = value[lp]!
            value[lp] = value[lp2]!
            value[lp2] = v

            const temp = defender[lp]!
            defender[lp] = defender[lp2]!
            defender[lp2] = temp
          }
        }
      }

      for (let lp = 0; lp < count; lp++) {
        const foot = defender[lp]!
        if (Percent_Chance(50)) {
          foot.Assign_Mission(MISSION_RESCUE)
        } else {
          foot.Assign_Mission(MISSION_GUARD_AREA)
          foot.ArchiveTarget = this.As_Target()
        }
        foot.Assign_Target(enemy.As_Target())
        risktotal = (risktotal + foot.Risk()) | 0
        if (risktotal > desired) break
      }
    }

    if (risktotal > desired && enemy.Is_Foot()) {
      (enemy as FootClass).BaseAttackTimer.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.BaseDefenseDelay))
    }
  }

  /** Whether the object may turn on whoever has just damaged it. */
  Is_Allowed_To_Retaliate(source: TechnoClass | null): boolean {
    /*
    **	If there is no source of the damage, then retaliation cannot occur.
    */
    if (source === null) return false

    /*
    **	If the mission precludes retaliation, then don't retaliate. For MISSION_NONE the original reads
    **	what lies in front of the table, which is zero.
    */
    if (!MissionControl[this.Mission]?.IsRetaliate) return false

    /*
    **	Fixed wing aircraft are not responsive enough to retaliate to damage recieved.
    */
    const ttype = this.Techno_Type_Class()
    if (this.What_Am_I() === RTTI_AIRCRAFT && (ttype as AircraftTypeClass).IsFixedWing) return false

    /*
    **	If the source of the damage is an ally, then retaliation shouldn't
    **	occur either.
    */
    const house = Houses.Raw_Ptr(this.House)
    if (house.Is_Ally_Object(source)) return false

    /*
    **	Only objects that have a damaging weapon are allowed to retaliate.
    */
    if (this.Combat_Damage() <= 0 || !this.Is_Weapon_Equipped()) return false

    /*
    **	If this is not equipped with a weapon that can attack the molester, then
    **	don't allow retaliation.
    */
    const primaryweapon = ttype.PrimaryWeapon!
    if (primaryweapon.WarheadPtr !== null && primaryweapon.WarheadPtr.Modifier[source.Techno_Type_Class().Armor] === 0) return false

    /*
    **	One can never retaliate against a dog because of their peculiar nature of attacking.
    **	Dogs must be attacked using normal target processing.
    */
    if (source.What_Am_I() === RTTI_INFANTRY && (source.Techno_Type_Class() as InfantryTypeClass).IsDog) return false

    /*
    **	Don't allow retaliation if it isn't equipped with a weapon that can deal with the threat.
    */
    if (source.What_Am_I() === RTTI_AIRCRAFT && !primaryweapon.Bullet!.IsAntiAircraft) return false

    /*
    **	Tanya is not allowed to retaliate against buildings in the normal sense while in guard mode. That
    **	is, unless it is owned by the computer. Normally, Tanya can't do anything substantial to a building
    **	except to blow it up.
    */
    if (
      (house.IsHuman || (Session.Type === GAME_NORMAL && house.IsPlayerControl)) &&
      source.What_Am_I() === RTTI_BUILDING && this.What_Am_I() === RTTI_INFANTRY && (ttype as InfantryTypeClass).IsBomber
    ) return false

    /*
    **	If a human house is not allowed to retaliate automatically, then don't
    */
    if (
      house.IsHuman && !Rule.IsSmartDefense &&
      (this.What_Am_I() !== RTTI_INFANTRY || (ttype as InfantryTypeClass).Type !== INFANTRY_TANYA || source.What_Am_I() !== RTTI_INFANTRY)
    ) return false

    /*
    **	If this object is part of a team that prevents retaliation then don't allow retaliation.
    */
    if (this.Is_Foot()) {
      const team = Teams.Deref((this as unknown as FootClass).Team)
      if (team !== null && TeamTypes.Raw_Ptr(team.Class).IsSuicide) return false
    }

    /*
    **	Compare potential threat of the current target and the potential new target. Don't retaliate
    **	if it is currently attacking the greater threat.
    */
    if (!house.IsHuman && Percent_Chance(50)) {
      let source_val: fixed = 0
      let primary = this.What_Weapon_Should_I_Use(source.As_Target())
      let weapon = primary === 0 ? source.Techno_Type_Class().PrimaryWeapon : source.Techno_Type_Class().SecondaryWeapon
      if (weapon !== null && weapon.WarheadPtr !== null && this.In_Range_Object_Int(source, primary)) {
        source_val = weapon.WarheadPtr.Modifier[ttype.Armor]!
      }

      let current_val: fixed = 0
      const tech = As_Techno(this.TarCom)
      if (tech !== null) {
        /*
        **	The original takes the weapon of the source here too, not of the current target.
        */
        primary = this.What_Weapon_Should_I_Use(tech.As_Target())
        weapon = primary === 0 ? source.Techno_Type_Class().PrimaryWeapon : source.Techno_Type_Class().SecondaryWeapon
        if (weapon !== null && weapon.WarheadPtr !== null && this.In_Range_Object_Int(tech, primary)) {
          current_val = weapon.WarheadPtr.Modifier[ttype.Armor]!
        }
      }
      if (source_val <= current_val) return false
    }

    return true
  }

  override Get_Ownable(): number {
    return this.Techno_Type_Class().Get_Ownable()
  }

  Risk(): number {
    return this.Techno_Type_Class().Risk
  }

  /** How full a harvester is. */
  Tiberium_Load(): fixed {
    return 0
  }

  Desired_Load_Dir(_object: ObjectClass | null, moveto: Ref<number>): number {
    moveto.Value = 0
    return DIR_N
  }

  Pip_Count(): number {
    return 0
  }

  Fire_Direction(): number {
    return this.Turret_Facing()
  }

  Response_Select(): void {}

  Response_Move(): void {}

  Response_Attack(): void {}

  /** Keeps a target that is still in range, or looks for one. Returns whether the object has a target now. */
  Target_Something_Nearby(threat: number = THREAT_NORMAL): boolean {
    threat = threat & (THREAT_RANGE | THREAT_AREA)

    /*
    **	Determine that if there is an existing target it is still legal
    **	and within range.
    */
    if (Target_Legal(this.TarCom)) {
      if (threat & THREAT_RANGE) {
        const primary = this.What_Weapon_Should_I_Use(this.TarCom)
        if (!this.In_Range_Target_Int(this.TarCom, primary)) {
          this.Assign_Target(TARGET_NONE)
        }
      }
    }

    /*
    **	If there is no target, then try to find one and assign it as
    **	the target for this unit.
    */
    if (!Target_Legal(this.TarCom)) {
      this.Assign_Target(this.Greatest_Threat(threat))
    }

    /*
    **	Return with answer to question: Does this unit now have a target?
    */
    return Target_Legal(this.TarCom)
  }

  override Exit_Object(_techno: TechnoClass | null): number {
    return 0
  }

  Is_Ready_To_Random_Animate(): boolean {
    return this.IdleTimer.Value() === 0
  }

  Assign_Destination(_target: number): void {}

  Enter_Idle_Mode(_initial: boolean = false): void {}

  Draw_Pips(_x: number, _y: number, _window: number): void {
    throw new Untranslated('TechnoClass::Draw_Pips')
  }

  /** The nearest building of this type that lets the object dock. */
  Find_Docking_Bay(b: number, friendly: boolean): BuildingClass | null {
    let best: BuildingClass | null = null

    /*
    **	First check to see if there are ANY buildings of the specified
    **	type in this house's inventory. If not, then don't bother to scan
    **	for one.
    */
    if (Houses.Raw_Ptr(this.House).Get_Quantity_Structtype(b) !== 0) {
      let bestval = -1

      /*
      **	Loop through all the buildings and find the one that matches the specification
      **	and is willing to dock with this object.
      */
      for (let index = 0; index < Buildings.Count(); index++) {
        const building = Buildings.Ptr(index)
        const mzone = this.Techno_Type_Class().MZone

        /*
        **	Check to see if the building qualifies (preliminary scan).
        */
        if (
          (friendly ? Houses.Raw_Ptr(building.House).Is_Ally_Object(this) : building.House === this.House) &&
          !building.IsInLimbo &&
          (building.Techno_Type_Class() as BuildingTypeClass).Type === b &&
          (this.What_Am_I() === RTTI_AIRCRAFT || Map.Array[Coord_Cell(building.Center_Coord())]!.Zones[mzone] === Map.Array[Coord_Cell(this.Center_Coord())]!.Zones[mzone]) &&
          this.Transmit_Message_Radiomessagetype_Radio(RADIO_CAN_LOAD, building) === RADIO_ROGER
        ) {
          /*
          **	If the building qualifies and this building is better than the
          **	last qualifying building (as rated by distance), then record
          **	this building and keep scanning.
          */
          if (bestval === -1 || this.Distance_Abstract(building) < bestval || building.IsLeader) {
            best = building
            bestval = this.Distance_Abstract(building)
          }
        }
      }
    }
    return best
  }

  Find_Exit_Cell(_techno: TechnoClass | null): number {
    return Coord_Cell(this.Docking_Coord())
  }

  /** What the owner gets back for selling the object. */
  Refund_Amount(): number {
    const house = Houses.Raw_Ptr(this.House)
    let cost = Int_Times_Fixed(this.Techno_Type_Class().Raw_Cost(), house.CostBias)

    if (house.IsHuman) {
      cost = Int_Times_Fixed(cost, Rule.RefundPercent)
    }
    return cost
  }

  /** How strong the object is against aircraft. The computer plans its defense by it. */
  Anti_Air(): number {
    if (this.Is_Weapon_Equipped()) {
      const weapon = this.Techno_Type_Class().PrimaryWeapon!
      const bullet = weapon.Bullet!
      const warhead = weapon.WarheadPtr!

      if (bullet.IsAntiAircraft) {
        let value = (Math.imul(Int_Times_Fixed(weapon.Attack, warhead.Modifier[ARMOR_ALUMINUM]!), weapon.Range) / weapon.ROF) | 0

        if (this.Techno_Type_Class().Is_Two_Shooter()) {
          value = Math.imul(value, 2)
        }
        return (value / 50) | 0
      }
    }
    return 0
  }

  /** How strong the object is against vehicles. */
  Anti_Armor(): number {
    if (this.Is_Weapon_Equipped()) {
      const weapon = this.Techno_Type_Class().PrimaryWeapon!
      const bullet = weapon.Bullet!
      if (!bullet.IsAntiGround) return 0

      const warhead = weapon.WarheadPtr!
      const mrange = Math.min(weapon.Range, 0x0400)

      let value = (Math.imul(Math.imul(Int_Times_Fixed(weapon.Attack, warhead.Modifier[ARMOR_STEEL]!), mrange), warhead.SpreadFactor) / weapon.ROF) | 0
      if (this.Techno_Type_Class().Is_Two_Shooter()) {
        value = Math.imul(value, 2)
      }
      if (bullet.IsInaccurate) {
        value = (value / 2) | 0
      }
      return (value / 50) | 0
    }
    return 0
  }

  /** How strong the object is against infantry. */
  Anti_Infantry(): number {
    if (this.Is_Weapon_Equipped()) {
      const weapon = this.Techno_Type_Class().PrimaryWeapon!
      const bullet = weapon.Bullet!
      if (!bullet.IsAntiGround) return 0

      const warhead = weapon.WarheadPtr!
      const mrange = Math.min(weapon.Range, 0x0400)

      let value = (Math.imul(Math.imul(Int_Times_Fixed(weapon.Attack, warhead.Modifier[ARMOR_NONE]!), mrange), warhead.SpreadFactor) / weapon.ROF) | 0
      if (this.Techno_Type_Class().Is_Two_Shooter()) {
        value = Math.imul(value, 2)
      }
      if (bullet.IsInaccurate) {
        value = (value / 2) | 0
      }
      return (value / 50) | 0
    }
    return 0
  }

  /** Uncovers the map around the object for its owner. */
  override Look(incremental: boolean = false): void {
    const sight_range = this.Techno_Type_Class().SightRange

    if (sight_range !== 0) {
      Map.Sight_From(Coord_Cell(this.Coord), sight_range, Houses.Deref(this.House), incremental)
    }
  }

  abstract Death_Announcement(source?: TechnoClass | null): void
}
