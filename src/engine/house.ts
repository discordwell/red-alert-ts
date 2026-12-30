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

// Translated to TypeScript and changed: HOUSE.CPP and its header.

import {
  AIRCRAFT_BADGER, AIRCRAFT_COUNT, AIRCRAFT_HIND, AIRCRAFT_LONGBOW, AIRCRAFT_MIG, AIRCRAFT_NONE, AIRCRAFT_U2, AIRCRAFT_YAK, BULLET_NUKE_DOWN, CELL_LEPTON_H, CELL_LEPTON_W, CRATE_COUNT, DIFF_HARD, DIR_E, DIR_N, DIR_NE, DIR_NW, DIR_S, DIR_SE, DIR_SW, DIR_W, GAME_INTERNET, GAME_NORMAL, HOUSE_COUNT, HOUSE_FIRST, HOUSE_MULTI1, HOUSE_NEUTRAL, HOUSE_NONE, HOUSE_UKRAINE, HOUSE_USSR, INFANTRYF_DOG, INFANTRY_COUNT, INFANTRY_DOG, INFANTRY_E1, INFANTRY_E2, INFANTRY_E3, INFANTRY_E4, INFANTRY_FIRST, INFANTRY_NONE, INFANTRY_RA_COUNT, INFANTRY_RENOVATOR, INFANTRY_TANYA, MAP_CELL_TOTAL, MAP_CELL_W, MAP_REGION_WIDTH, MAP_TOTAL_REGIONS, MARK_CHANGE, MARK_DOWN, MARK_UP, MAX_MULTI_GAMES, MAX_MULTI_NAMES, MISSION_DECONSTRUCTION, MISSION_GUARD_AREA, MISSION_HUNT, MISSION_MISSILE, MPH_VERY_FAST, MZONEF_CRUSHER, MZONEF_NORMAL, MZONE_NORMAL, OVERLAY_BARBWIRE_WALL, OVERLAY_BRICK_WALL, OVERLAY_CYCLONE_WALL, OVERLAY_FENCE, OVERLAY_FLAG_SPOT, OVERLAY_NONE, OVERLAY_SANDBAG_WALL, OVERLAY_WOOD_WALL, PCOLOR_GREEN, PROD_CANT, PROD_OK, QUARRY_ANYTHING, RADIO_HELLO, RADIO_OVER_OUT, RTTI_AIRCRAFT, RTTI_AIRCRAFTTYPE, RTTI_BUILDING, RTTI_BUILDINGTYPE, RTTI_HOUSE, RTTI_INFANTRY, RTTI_INFANTRYTYPE, RTTI_NONE, RTTI_SPECIAL, RTTI_UNIT, RTTI_UNITTYPE, RTTI_VESSEL, RTTI_VESSELTYPE, SOURCE_NORTH, SPC_CHRONO2, SPC_CHRONOSPHERE, SPC_COUNT, SPC_FIRST, SPC_GPS, SPC_IRON_CURTAIN, SPC_NONE, SPC_NUCLEAR_BOMB, SPC_PARA_BOMB, SPC_PARA_INFANTRY, SPC_SONAR_PULSE, SPC_SPY_MISSION, SPEED_FOOT, SPEED_TRACK, STATE_ATTACKED, STATE_BROKE, STATE_BUILDUP, STATE_ENDGAME, STATE_THREATENED, STRATEGY_ATTACK, STRATEGY_BUILD_DEFENSE, STRATEGY_BUILD_ENGINEER, STRATEGY_BUILD_INCOME, STRATEGY_BUILD_OFFENSE, STRATEGY_BUILD_POWER, STRATEGY_COUNT, STRATEGY_FIRE_SALE, STRATEGY_FIRST, STRATEGY_LOWER_POWER, STRATEGY_RAISE_MONEY, STRATEGY_RAISE_POWER, STRUCTF_ADVANCED_POWER, STRUCTF_ADVANCED_TECH, STRUCTF_AIRSTRIP, STRUCTF_BARRACKS, STRUCTF_CHRONOSPHERE, STRUCTF_CONST, STRUCTF_HELIPAD, STRUCTF_IRON_CURTAIN, STRUCTF_MSLO, STRUCTF_POWER, STRUCTF_RADAR, STRUCTF_REFINERY, STRUCTF_SOVIET_TECH, STRUCTF_TENT, STRUCTF_WEAP, STRUCT_AAGUN, STRUCT_ADVANCED_POWER, STRUCT_ADVANCED_TECH, STRUCT_AIRSTRIP, STRUCT_BARBWIRE_WALL, STRUCT_BARRACKS, STRUCT_BRICK_WALL, STRUCT_CAMOPILLBOX, STRUCT_CHRONOSPHERE, STRUCT_CONST, STRUCT_COUNT, STRUCT_CYCLONE_WALL, STRUCT_FENCE, STRUCT_FLAME_TURRET, STRUCT_FORWARD_COM, STRUCT_GAP, STRUCT_HELIPAD, STRUCT_IRON_CURTAIN, STRUCT_KENNEL, STRUCT_MSLO, STRUCT_NONE, STRUCT_PILLBOX, STRUCT_POWER, STRUCT_RADAR, STRUCT_REFINERY, STRUCT_REPAIR, STRUCT_SAM, STRUCT_SANDBAG_WALL, STRUCT_SHIP_YARD, STRUCT_SOVIET_TECH, STRUCT_STORAGE, STRUCT_SUB_PEN, STRUCT_TENT, STRUCT_TESLA, STRUCT_TURRET, STRUCT_WEAP, STRUCT_WOOD_WALL, TARGET_NONE, TEVENT_ATTACKED, TICKS_PER_MINUTE, TICKS_PER_SECOND, TMISSION_ATT_WAYPT, TPF_6PT_GRAD, TPF_FULLSHADOW, TPF_USE_GRAD_PAL, UNIT_CHRONOTANK, UNIT_COUNT, UNIT_DEMOTRUCK, UNIT_FIRST, UNIT_HARVESTER, UNIT_NONE, UNIT_RA_COUNT, URGENCY_CRITICAL, URGENCY_HIGH, URGENCY_LOW, URGENCY_MEDIUM, URGENCY_NONE, VESSEL_CARRIER, VESSEL_COUNT, VESSEL_FIRST, VESSEL_MISSILESUB, VESSEL_NONE, VESSEL_RA_COUNT, VESSEL_SS, VESSEL_TRANSPORT, VOC_CASHTURN, VOC_CHRONO, VOC_IRON1, VOC_PLACE_BUILDING_DOWN, VOC_SONAR, VOX_ABOMB_PREPPING, VOX_ABOMB_READY, VOX_BASE_UNDER_ATTACK, VOX_CHRONO_CHARGING, VOX_CHRONO_READY, VOX_DEPLOY, VOX_INSUFFICIENT_POWER, VOX_IRON_CHARGING, VOX_IRON_READY, VOX_LOW_POWER, VOX_NEED_MO_CAPACITY, VOX_NEED_MO_MONEY, VOX_NONE, VOX_SONAR_AVAILABLE, VOX_SPY_PLANE, WARHEAD_AP, WARHEAD_FIRE, WARHEAD_HE, WARHEAD_NUKE, WARHEAD_SA, WAYPT_SPECIAL, ZONE_CORE, ZONE_COUNT, ZONE_EAST, ZONE_FIRST, ZONE_NONE, ZONE_NORTH, ZONE_SOUTH, ZONE_WEST, _3_4,
  Aircraft, AircraftClass, AircraftTypeClass, AircraftTypes, As_Cell, As_Object, As_Target_Cell, As_Techno, As_Trigger, As_Unit, Base, BuildingClass, BuildingTypeClass, BuildingTypes, Buildings, BulletClass, CCINIClass, CDTimerClass, Cell_Coord, Cell_To_Lepton, Cell_X, Cell_Y, ChronalVortex, Coord_Cell, Coord_Move, Coord_Scatter, Coord_X, Coord_Y, Create_Air_Reinforcement, CurrentObject, Detach_This_From_All, Direction, Distance, Do_Reinforcements, DriveClass, Factories, FactoryClass, Fetch_Techno_Type, Fixed_Times, FootClass, Frame, G, HouseTriggers, HouseTypeClass, HouseTypes, Houses, Infantry, InfantryClass, InfantryTypeClass, InfantryTypes, Int_Times_Fixed, Is_Target_Trigger, Keyboard, Logic, Map, ObjectClass, ObjectTypeClass, Options, OverlayTypeClass, Percent_Chance, Random_Pick, Raw, RegionClass, Round_Up, Rule, Scen, Session, Sound_Effect, Sound_Effect_Coord, Speak, Special, SuperClass, TFixedIHeapClass, Target_Legal, TeamTypeClass, TeamTypes, Teams, TechnoClass, TechnoTypeClass, Text_String, TriggerTypes, Triggers, UnitClass, UnitTrackerClass, UnitTypeClass, UnitTypes, Units, Unselect_All, Untranslated, VesselClass, VesselTypeClass, VesselTypes, Vessels, XY_Cell, XY_Coord, ZoneInfoType, fixed,
  type AircraftType, type CCPtr, type CELL, type COORDINATE, type DiffType, type HousesType, type InfantryType, type PlayerColorType, type ProdFailType, type QuarryType, type RTTIType, type SourceType, type SpecialWeaponType, type StateType, type StrategyType, type StructType, type UnitType, type UrgencyType, type VesselType, type ZoneType,
} from './all.ts'

/** Certain aspects of the house "country" are initially set by the scenario control file and stay as they are during the scenario. */
export class HouseStaticClass {
  IQ: number = 0
  TechLevel: number = 0
  Allies: number = 0
  // The five limits are unsigned.
  MaxUnit: number = 0
  MaxBuilding: number = 0
  MaxInfantry: number = 0
  MaxVessel: number = 0
  MaxAircraft: number = 0
  InitialCredits: number = 0
  Edge: SourceType = 0

  Construct_HouseStaticClass(): void {
    this.IQ = 0
    this.TechLevel = 1
    this.Allies = 0
    this.MaxUnit = (Rule.UnitMax / 6) | 0
    this.MaxBuilding = (Rule.BuildingMax / 6) | 0
    this.MaxInfantry = (Rule.InfantryMax / 6) | 0
    this.MaxVessel = (Rule.VesselMax / 6) | 0
    this.MaxAircraft = (Rule.UnitMax / 6) | 0
    this.InitialCredits = 0
    this.Edge = SOURCE_NORTH
  }
}

/** A build request as determined by the house AI processing. Higher priority build requests take precidence. */
export class BuildChoiceClass {
  Urgency: UrgencyType = 0
  Structure: StructType = 0
}

type FactoryCounter = 'AircraftFactories' | 'InfantryFactories' | 'UnitFactories' | 'VesselFactories' | 'BuildingFactories'

// How many of each type a house owns. Their lengths in ints, as house.h has them. BQuantity and UQuantity are three places too short.
const BQUANTITY = STRUCT_COUNT - 3
const UQUANTITY = UNIT_RA_COUNT - 3
const IQUANTITY = INFANTRY_RA_COUNT
const AQUANTITY = AIRCRAFT_COUNT
const VQUANTITY = VESSEL_RA_COUNT

/**
 * The five lists of quantities behind one another, as they lie in memory. The original writes past the end of two of them: the queen ant and
 * the larvae (STRUCT 84 to 86) count as the first three vehicles, and the ants (UNIT 14 to 16) as the first three kinds of infantry. So each
 * list here reaches to the end of the last one.
 */
const Quantities = () => {
  const memory = new Int32Array(BQUANTITY + UQUANTITY + IQUANTITY + AQUANTITY + VQUANTITY)
  return {
    B: memory,
    U: memory.subarray(BQUANTITY),
    I: memory.subarray(BQUANTITY + UQUANTITY),
    A: memory.subarray(BQUANTITY + UQUANTITY + IQUANTITY),
    V: memory.subarray(BQUANTITY + UQUANTITY + IQUANTITY + AQUANTITY),
  }
}

// Of conquer.h: the numbers of the texts.
const TXT_PLAYER_DEFEATED = 231
const TXT_COMPUTER = 294
const TXT_HAS_ALLIED = 324
const TXT_AT_WAR = 325
const TXT_POWER_AAGUN = 513
const TXT_POWER_TESLA = 514
const TXT_LOW_POWER = 515

const VOX_NOT_READY = VOX_NONE

const MESSAGE_STYLE = TPF_6PT_GRAD | TPF_USE_GRAD_PAL | TPF_FULLSHADOW

/** C++ `sprintf` with nothing but `%s` in the format. */
const sprintf = (format: string, ...texts: string[]): string => format.replace(/%s/g, () => texts.shift() ?? '')

/** C++ `What_Am_I() == RTTI_UNIT && *(UnitClass *)tech == type`. */
const Is_Unit = (tech: TechnoClass, type: UnitType): boolean => tech.What_Am_I() === RTTI_UNIT && UnitTypes.Raw_Ptr((tech as UnitClass).Class).Type === type

/** C++ `count < ratio`, of an unsigned number and a fixed one. */
const Is_Below = (count: number, ratio: fixed): boolean => (count << 8) >>> 0 < Raw(ratio)

/** The region itself and the eight around it, and by which power of 2 their threat is divided. */
const ThreatRegion = [
  -MAP_REGION_WIDTH - 1, -MAP_REGION_WIDTH, -MAP_REGION_WIDTH + 1,
   - 1, 0, 1,
  MAP_REGION_WIDTH - 1, MAP_REGION_WIDTH, MAP_REGION_WIDTH + 1,
]
const ThreatShift = [
  2, 1, 2,
  1, 0, 1,
  2, 1, 2,
]

/** The order in which the zones are tried for a building, from a random one on. */
const BuildZones: readonly ZoneType[] = [ZONE_CORE, ZONE_NORTH, ZONE_SOUTH, ZONE_EAST, ZONE_WEST]

/** What the computer sells to save power, and from which urgency on. */
const SellForPower: readonly { Structure: StructType; Urgency: UrgencyType }[] = [
  { Structure: STRUCT_CHRONOSPHERE, Urgency: URGENCY_LOW },
  { Structure: STRUCT_SHIP_YARD, Urgency: URGENCY_LOW },
  { Structure: STRUCT_SUB_PEN, Urgency: URGENCY_LOW },
  { Structure: STRUCT_ADVANCED_TECH, Urgency: URGENCY_LOW },
  { Structure: STRUCT_FORWARD_COM, Urgency: URGENCY_LOW },
  { Structure: STRUCT_SOVIET_TECH, Urgency: URGENCY_LOW },
  { Structure: STRUCT_IRON_CURTAIN, Urgency: URGENCY_MEDIUM },
  { Structure: STRUCT_RADAR, Urgency: URGENCY_MEDIUM },
  { Structure: STRUCT_REPAIR, Urgency: URGENCY_MEDIUM },
  { Structure: STRUCT_TESLA, Urgency: URGENCY_HIGH },
]

/** What the computer sells for money, and from which urgency on. */
const SellForMoney: readonly { Structure: StructType; Urgency: UrgencyType }[] = [
  { Structure: STRUCT_CHRONOSPHERE, Urgency: URGENCY_LOW },
  { Structure: STRUCT_SHIP_YARD, Urgency: URGENCY_LOW },
  { Structure: STRUCT_SUB_PEN, Urgency: URGENCY_LOW },
  { Structure: STRUCT_ADVANCED_TECH, Urgency: URGENCY_LOW },
  { Structure: STRUCT_FORWARD_COM, Urgency: URGENCY_LOW },
  { Structure: STRUCT_SOVIET_TECH, Urgency: URGENCY_LOW },
  { Structure: STRUCT_STORAGE, Urgency: URGENCY_LOW },
  { Structure: STRUCT_REPAIR, Urgency: URGENCY_LOW },
  { Structure: STRUCT_TESLA, Urgency: URGENCY_MEDIUM },
  { Structure: STRUCT_HELIPAD, Urgency: URGENCY_MEDIUM },
  { Structure: STRUCT_POWER, Urgency: URGENCY_HIGH },
  { Structure: STRUCT_AIRSTRIP, Urgency: URGENCY_HIGH },
  { Structure: STRUCT_CONST, Urgency: URGENCY_CRITICAL },
]

export class HouseClass {
  RTTI: RTTIType = 0
  ID: number = 0
  Class: CCPtr = -1
  Difficulty: DiffType = 0
  FirepowerBias: fixed = 0
  GroundspeedBias: fixed = 0
  AirspeedBias: fixed = 0
  ArmorBias: fixed = 0
  ROFBias: fixed = 0
  CostBias: fixed = 0
  BuildSpeedBias: fixed = 0
  RepairDelay: fixed = 0
  BuildDelay: fixed = 0
  Control: HouseStaticClass = new HouseStaticClass()
  ActLike: HousesType = 0
  IsActive: boolean = false
  IsHuman: boolean = false
  IsPlayerControl: boolean = false
  IsStarted: boolean = false
  IsAlerted: boolean = false
  IsBaseBuilding: boolean = false
  IsDiscovered: boolean = false
  IsMaxedOut: boolean = false
  IsDefeated: boolean = false
  IsToDie: boolean = false
  IsToWin: boolean = false
  IsToLose: boolean = false
  IsCivEvacuated: boolean = false
  IsRecalcNeeded: boolean = false
  IsVisionary: boolean = false
  IsTiberiumShort: boolean = false
  IsSpied: boolean = false
  IsThieved: boolean = false
  DidRepair: boolean = false
  IsGPSActive: boolean = false
  IsBuiltSomething: boolean = false
  IsResigner: boolean = false
  IsGiverUpper: boolean = false
  IsParanoid: boolean = false
  IsToLook: boolean = false
  IQ: number = 0
  State: StateType = 0
  SuperWeapon: SuperClass[] = Array.from({ length: SPC_COUNT }, () => new SuperClass())
  JustBuiltStructure: StructType = 0
  JustBuiltInfantry: InfantryType = 0
  JustBuiltUnit: UnitType = 0
  JustBuiltAircraft: AircraftType = 0
  JustBuiltVessel: VesselType = 0
  Blockage: number = 0
  RepairTimer: CDTimerClass = new CDTimerClass()
  AlertTime: CDTimerClass = new CDTimerClass()
  BorrowedTime: CDTimerClass = new CDTimerClass()
  // One bit for each type. They are unsigned in the C++, and signed here as the bit operators of JavaScript leave them.
  BScan: number = 0
  ActiveBScan: number = 0
  OldBScan: number = 0
  UScan: number = 0
  ActiveUScan: number = 0
  OldUScan: number = 0
  IScan: number = 0
  ActiveIScan: number = 0
  OldIScan: number = 0
  AScan: number = 0
  ActiveAScan: number = 0
  OldAScan: number = 0
  VScan: number = 0
  ActiveVScan: number = 0
  OldVScan: number = 0
  CreditsSpent: number = 0 // unsigned
  HarvestedCredits: number = 0 // unsigned
  StolenBuildingsCredits: number = 0
  // The next five are unsigned.
  CurUnits: number = 0
  CurBuildings: number = 0
  CurInfantry: number = 0
  CurVessels: number = 0
  CurAircraft: number = 0
  Tiberium: number = 0
  Credits: number = 0
  Capacity: number = 0
  AircraftTotals: UnitTrackerClass | null = null
  InfantryTotals: UnitTrackerClass | null = null
  UnitTotals: UnitTrackerClass | null = null
  BuildingTotals: UnitTrackerClass | null = null
  VesselTotals: UnitTrackerClass | null = null
  DestroyedAircraft: UnitTrackerClass | null = null
  DestroyedInfantry: UnitTrackerClass | null = null
  DestroyedUnits: UnitTrackerClass | null = null
  DestroyedBuildings: UnitTrackerClass | null = null
  DestroyedVessels: UnitTrackerClass | null = null
  CapturedBuildings: UnitTrackerClass | null = null
  TotalCrates: UnitTrackerClass | null = null
  AircraftFactories: number = 0
  InfantryFactories: number = 0
  UnitFactories: number = 0
  VesselFactories: number = 0
  BuildingFactories: number = 0
  Power: number = 0
  Drain: number = 0
  // Places in the heap Factories, or -1.
  AircraftFactory: number = 0
  InfantryFactory: number = 0
  UnitFactory: number = 0
  VesselFactory: number = 0
  BuildingFactory: number = 0
  FlagLocation: number = 0
  FlagHome: CELL = 0
  UnitsKilled: Uint32Array = new Uint32Array(HOUSE_COUNT)
  UnitsLost: number = 0
  BuildingsKilled: Uint32Array = new Uint32Array(HOUSE_COUNT)
  BuildingsLost: number = 0
  WhoLastHurtMe: HousesType = 0
  Center: COORDINATE = 0
  Radius: number = 0
  ZoneInfo: ZoneInfoType[] = Array.from({ length: ZONE_COUNT }, () => new ZoneInfoType())
  LATime: number = 0
  LAType: RTTIType = 0
  LAZone: ZoneType = 0
  LAEnemy: HousesType = 0
  ToCapture: number = 0
  RadarSpied: number = 0
  PointTotal: number = 0
  PreferredTarget: QuarryType = 0
  BQuantity: Int32Array
  UQuantity: Int32Array
  IQuantity: Int32Array
  AQuantity: Int32Array
  VQuantity: Int32Array
  Attack: CDTimerClass = new CDTimerClass()
  Enemy: HousesType = 0
  AITimer: CDTimerClass = new CDTimerClass()
  UnitToTeleport: number = 0
  BuildStructure: StructType = 0
  BuildUnit: UnitType = 0
  BuildInfantry: InfantryType = 0
  BuildAircraft: AircraftType = 0
  BuildVessel: VesselType = 0
  Regions: RegionClass[] = Array.from({ length: MAP_TOTAL_REGIONS }, () => new RegionClass())
  NukeDest: CELL = 0
  Allies: number = 0
  DamageTime: CDTimerClass = new CDTimerClass()
  TeamTime: CDTimerClass = new CDTimerClass()
  TriggerTime: CDTimerClass = new CDTimerClass()
  SpeakAttackDelay: CDTimerClass = new CDTimerClass()
  SpeakPowerDelay: CDTimerClass = new CDTimerClass()
  SpeakMoneyDelay: CDTimerClass = new CDTimerClass()
  SpeakMaxedDelay: CDTimerClass = new CDTimerClass()
  RemapColor: PlayerColorType = 0
  IniName: string = ''

  static BuildChoice = new TFixedIHeapClass<BuildChoiceClass>(() => new BuildChoiceClass())

  constructor() {
    const quantities = Quantities()
    this.BQuantity = quantities.B
    this.UQuantity = quantities.U
    this.IQuantity = quantities.I
    this.AQuantity = quantities.A
    this.VQuantity = quantities.V
  }

  /** C++ `operator HousesType`, and `Class->House`. */
  As_HousesType(): HousesType {
    return HouseTypes.Raw_Ptr(this.Class).House
  }

  Tiberium_Fraction(): fixed {
    if (this.Tiberium === 0) {
      return 0
    }
    return fixed(this.Tiberium, this.Capacity)
  }

  static As_Pointer(house: HousesType): HouseClass | null {
    if (house !== HOUSE_NONE) {
      for (let index = 0; index < Houses.Count(); index++) {
        if (Houses.Ptr(index).As_HousesType() === house) {
          return Houses.Ptr(index)
        }
      }
    }
    return null
  }

  static One_Time(): void {
    HouseClass.BuildChoice.Set_Heap(STRUCT_COUNT)
  }

  /** Assigns the difficulty, and returns the one before. */
  Assign_Handicap(handicap: DiffType): DiffType {
    const old = this.Difficulty
    this.Difficulty = handicap

    const diff = Rule.Diff[handicap]!
    if (Session.Type !== GAME_NORMAL) {
      const hptr = HouseTypeClass.As_Reference(this.ActLike)
      this.FirepowerBias = Fixed_Times(hptr.FirepowerBias, diff.FirepowerBias)
      this.GroundspeedBias = Fixed_Times(Fixed_Times(hptr.GroundspeedBias, diff.GroundspeedBias), Rule.GameSpeedBias)
      this.AirspeedBias = Fixed_Times(Fixed_Times(hptr.AirspeedBias, diff.AirspeedBias), Rule.GameSpeedBias)
      this.ArmorBias = Fixed_Times(hptr.ArmorBias, diff.ArmorBias)
      this.ROFBias = Fixed_Times(hptr.ROFBias, diff.ROFBias)
      this.CostBias = Fixed_Times(hptr.CostBias, diff.CostBias)
      this.RepairDelay = diff.RepairDelay
      this.BuildDelay = diff.BuildDelay
      this.BuildSpeedBias = Fixed_Times(Fixed_Times(hptr.BuildSpeedBias, diff.BuildSpeedBias), Rule.GameSpeedBias)
    } else {
      this.FirepowerBias = diff.FirepowerBias
      this.GroundspeedBias = Fixed_Times(diff.GroundspeedBias, Rule.GameSpeedBias)
      this.AirspeedBias = Fixed_Times(diff.AirspeedBias, Rule.GameSpeedBias)
      this.ArmorBias = diff.ArmorBias
      this.ROFBias = diff.ROFBias
      this.CostBias = diff.CostBias
      this.RepairDelay = diff.RepairDelay
      this.BuildDelay = diff.BuildDelay
      this.BuildSpeedBias = Fixed_Times(diff.BuildSpeedBias, Rule.GameSpeedBias)
    }

    return old
  }

  /** C++ `new HouseClass(house)`. */
  static New(house: HousesType): HouseClass | null {
    const object = Houses.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_HouseClass(house)
    return object
  }

  /** C++ `delete`. */
  Delete(): void {
    this.Destruct_HouseClass()
    this.IsActive = false
    Houses.Free(this)
  }

  Construct_HouseClass(house: HousesType): void {
    this.RTTI = RTTI_HOUSE
    this.ID = Houses.ID(this)
    this.Class = HouseTypes.ID(HouseTypes.Ptr(house))
    this.Difficulty = Scen.CDifficulty
    this.FirepowerBias = fixed(1)
    this.GroundspeedBias = fixed(1)
    this.AirspeedBias = fixed(1)
    this.ArmorBias = fixed(1)
    this.ROFBias = fixed(1)
    this.CostBias = fixed(1)
    this.BuildSpeedBias = fixed(1)
    this.RepairDelay = 0
    this.BuildDelay = 0
    this.Control.Construct_HouseStaticClass()
    this.ActLike = this.As_HousesType()
    this.IsHuman = false
    this.IsPlayerControl = false
    this.IsStarted = false
    this.IsAlerted = false
    this.IsBaseBuilding = false
    this.IsDiscovered = false
    this.IsMaxedOut = false
    this.IsDefeated = false
    this.IsToDie = false
    this.IsToWin = false
    this.IsToLose = false
    this.IsCivEvacuated = false
    this.IsRecalcNeeded = true
    this.IsVisionary = false
    this.IsTiberiumShort = false
    this.IsSpied = false
    this.IsThieved = false
    this.DidRepair = false
    this.IsGPSActive = false
    this.IsBuiltSomething = false
    this.IsResigner = false
    this.IsGiverUpper = false
    this.IsParanoid = false
    this.IsToLook = true
    this.IQ = this.Control.IQ
    this.State = STATE_BUILDUP
    this.JustBuiltStructure = STRUCT_NONE
    this.JustBuiltInfantry = INFANTRY_NONE
    this.JustBuiltUnit = UNIT_NONE
    this.JustBuiltAircraft = AIRCRAFT_NONE
    this.JustBuiltVessel = VESSEL_NONE
    this.Blockage = 0
    this.RepairTimer.Set(0)
    this.AlertTime.Set(0)
    this.BorrowedTime.Set(0)
    this.BScan = 0
    this.ActiveBScan = 0
    this.OldBScan = 0
    this.UScan = 0
    this.ActiveUScan = 0
    this.OldUScan = 0
    this.IScan = 0
    this.ActiveIScan = 0
    this.OldIScan = 0
    this.AScan = 0
    this.ActiveAScan = 0
    this.OldAScan = 0
    this.VScan = 0
    this.ActiveVScan = 0
    this.OldVScan = 0
    this.CreditsSpent = 0
    this.HarvestedCredits = 0
    this.StolenBuildingsCredits = 0
    this.CurUnits = 0
    this.CurBuildings = 0
    this.CurInfantry = 0
    this.CurVessels = 0
    this.CurAircraft = 0
    this.Tiberium = 0
    this.Credits = 0
    this.Capacity = 0
    this.AircraftTotals = null
    this.InfantryTotals = null
    this.UnitTotals = null
    this.BuildingTotals = null
    this.VesselTotals = null
    this.DestroyedAircraft = null
    this.DestroyedInfantry = null
    this.DestroyedUnits = null
    this.DestroyedBuildings = null
    this.DestroyedVessels = null
    this.CapturedBuildings = null
    this.TotalCrates = null
    this.AircraftFactories = 0
    this.InfantryFactories = 0
    this.UnitFactories = 0
    this.VesselFactories = 0
    this.BuildingFactories = 0
    this.Power = 0
    this.Drain = 0
    this.AircraftFactory = -1
    this.InfantryFactory = -1
    this.UnitFactory = -1
    this.VesselFactory = -1
    this.BuildingFactory = -1
    this.FlagLocation = TARGET_NONE
    this.FlagHome = 0
    this.UnitsLost = 0
    this.BuildingsLost = 0
    this.WhoLastHurtMe = house
    this.Center = 0
    this.Radius = 0
    this.LATime = 0
    this.LAType = RTTI_NONE
    this.LAZone = ZONE_NONE
    this.LAEnemy = HOUSE_NONE
    this.ToCapture = TARGET_NONE
    this.RadarSpied = 0
    this.PointTotal = 0
    this.PreferredTarget = QUARRY_ANYTHING
    this.Attack.Set(0)
    this.Enemy = HOUSE_NONE
    this.AITimer.Set(0)
    this.UnitToTeleport = 0
    this.BuildStructure = STRUCT_NONE
    this.BuildUnit = UNIT_NONE
    this.BuildInfantry = INFANTRY_NONE
    this.BuildAircraft = AIRCRAFT_NONE
    this.BuildVessel = VESSEL_NONE
    this.NukeDest = 0
    this.Allies = 0
    this.DamageTime.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.DamageDelay))
    this.TeamTime.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.TeamDelay))
    this.TriggerTime.Set(0)
    this.SpeakAttackDelay.Set(1)
    this.SpeakPowerDelay.Set(1)
    this.SpeakMoneyDelay.Set(1)
    this.SpeakMaxedDelay.Set(1)
    this.RemapColor = HouseTypes.Raw_Ptr(this.Class).RemapColor

    this.SuperWeapon[SPC_NUCLEAR_BOMB]!.Construct_SuperClass(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.NukeTime), true, VOX_ABOMB_PREPPING, VOX_ABOMB_READY, VOX_NOT_READY, VOX_INSUFFICIENT_POWER)
    this.SuperWeapon[SPC_SONAR_PULSE]!.Construct_SuperClass(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.SonarTime), false, VOX_NONE, VOX_SONAR_AVAILABLE, VOX_NOT_READY, VOX_NOT_READY)
    this.SuperWeapon[SPC_CHRONOSPHERE]!.Construct_SuperClass(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.ChronoTime), true, VOX_CHRONO_CHARGING, VOX_CHRONO_READY, VOX_NOT_READY, VOX_INSUFFICIENT_POWER)
    this.SuperWeapon[SPC_PARA_BOMB]!.Construct_SuperClass(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.ParaBombTime), false, VOX_NONE, VOX_NONE, VOX_NOT_READY, VOX_NOT_READY)
    this.SuperWeapon[SPC_PARA_INFANTRY]!.Construct_SuperClass(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.ParaInfantryTime), false, VOX_NONE, VOX_NONE, VOX_NOT_READY, VOX_NOT_READY)
    this.SuperWeapon[SPC_SPY_MISSION]!.Construct_SuperClass(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.SpyTime), false, VOX_NONE, VOX_SPY_PLANE, VOX_NOT_READY, VOX_NOT_READY)
    this.SuperWeapon[SPC_IRON_CURTAIN]!.Construct_SuperClass(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.IronCurtainTime), true, VOX_IRON_CHARGING, VOX_IRON_READY, VOX_NOT_READY, VOX_INSUFFICIENT_POWER)
    this.SuperWeapon[SPC_GPS]!.Construct_SuperClass(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.GPSTime), true, VOX_NONE, VOX_NONE, VOX_NOT_READY, VOX_INSUFFICIENT_POWER)

    this.UnitsKilled.fill(0)
    this.BuildingsKilled.fill(0)
    this.BQuantity.fill(0) // The other four lie in the same memory.
    this.IniName = Text_String(TXT_COMPUTER) // Default computer name.
    HouseTriggers[house]!.length = 0
    for (const region of this.Regions) region.Threat = 0
    this.Make_Ally_Housestype(house)
    this.Assign_Handicap(Scen.CDifficulty)

    /*
    **	Set the time of the first AI attack.
    */
    this.Attack.Set(Int_Times_Fixed(Random_Pick(TICKS_PER_MINUTE / 2, TICKS_PER_MINUTE * 2), Rule.AttackDelay))

    if (Session.Type === GAME_INTERNET) {
      this.AircraftTotals = new UnitTrackerClass(AIRCRAFT_COUNT)
      this.InfantryTotals = new UnitTrackerClass(INFANTRY_COUNT)
      this.UnitTotals = new UnitTrackerClass(UNIT_COUNT)
      this.BuildingTotals = new UnitTrackerClass(STRUCT_COUNT)
      this.VesselTotals = new UnitTrackerClass(VESSEL_COUNT)

      this.DestroyedAircraft = new UnitTrackerClass(AIRCRAFT_COUNT)
      this.DestroyedInfantry = new UnitTrackerClass(INFANTRY_COUNT)
      this.DestroyedUnits = new UnitTrackerClass(UNIT_COUNT)
      this.DestroyedBuildings = new UnitTrackerClass(STRUCT_COUNT)
      this.DestroyedVessels = new UnitTrackerClass(VESSEL_COUNT)

      this.CapturedBuildings = new UnitTrackerClass(STRUCT_COUNT)
      this.TotalCrates = new UnitTrackerClass(CRATE_COUNT)
    }
  }

  Destruct_HouseClass(): void {
    this.Class = -1
  }

  /** Whether `house` may build this type now. The computer in a mission always may. */
  Can_Build_Objecttype_Housestype(type: ObjectTypeClass, house: HousesType): boolean {
    const techno = type as TechnoTypeClass

    /*
    **	An object with a prohibited tech level availability will never be allowed, regardless
    **	of who requests it.
    */
    if (techno.Level === -1) return false

    /*
    ** If this is a CounterStrike II-only unit, and we're playing a multiplayer
    ** game in 'downshifted' mode against CounterStrike or Red Alert, then
    ** don't allow building this unit.
    */
    if (!G.NewUnitsEnabled) {
      switch (type.What_Am_I()) {
        case RTTI_INFANTRYTYPE:
          if (type.ID >= INFANTRY_RA_COUNT) return false
          break
        case RTTI_UNITTYPE:
          if (type.ID >= UNIT_RA_COUNT) return false
          break
        case RTTI_VESSELTYPE:
          if (type.ID >= VESSEL_RA_COUNT) return false
          break
        default:
          break
      }
    }

    /*
    **	The computer can always build everything.
    */
    if (!this.IsHuman && Session.Type === GAME_NORMAL) return true

    /*
    **	Special hack to get certain objects to exist for both sides in the game.
    */
    const own = type.Get_Ownable()

    /*
    **	Check to see if this owner can build the object type specified.
    */
    if (((1 << house) & own) === 0) {
      return false
    }

    /*
    **	Perform some equivalency fixups for the building existence flags.
    */
    let flags = this.ActiveBScan

    /*
    **	The computer records prerequisite buildings because it can't relay on the
    **	sidebar to keep track of this information.
    */
    if (!this.IsHuman) {
      flags = this.OldBScan
    }

    const pre = techno.Prerequisite | 0

    /*
    **	Advanced power also serves as a prerequisite for normal power.
    */
    if (flags & STRUCTF_ADVANCED_POWER) flags |= STRUCTF_POWER

    /*
    **	Either tech center counts as a prerequisite.
    */
    if (Session.Type !== GAME_NORMAL) {
      if ((flags & (STRUCTF_SOVIET_TECH | STRUCTF_ADVANCED_TECH)) !== 0) flags |= STRUCTF_SOVIET_TECH | STRUCTF_ADVANCED_TECH
    }

    const level = this.Control.TechLevel

    /*
    **	See if the prerequisite requirements have been met.
    */
    return (pre & flags) === pre && techno.Level <= level
  }

  static Init(): void {
    Houses.Free_All()

    for (let index: HousesType = HOUSE_FIRST; index < HOUSE_COUNT; index++) {
      HouseTriggers[index]!.length = 0
    }
  }

  AI(): void {
    /*
    **	If base building has been turned on by a trigger, then force the house to begin
    **	production and team creation as well. This is also true if the IQ is high enough to
    **	being base building.
    */
    if (this.IsBaseBuilding || this.IQ >= Rule.IQProduction) {
      this.IsBaseBuilding = true
      this.IsStarted = true
      this.IsAlerted = true
    }

    /*
    **	Check to see if the house wins.
    */
    if (Session.Type === GAME_NORMAL && this.IsToWin && this.BorrowedTime.Value() === 0 && this.Blockage <= 0) {
      this.IsToWin = false
      if (this === G.PlayerPtr) {
        G.PlayerWins = true
      } else {
        G.PlayerLoses = true
      }
    }

    /*
    **	Check to see if the house loses.
    */
    if (Session.Type === GAME_NORMAL && this.IsToLose && this.BorrowedTime.Value() === 0) {
      this.IsToLose = false
      if (this === G.PlayerPtr) {
        G.PlayerLoses = true
      } else {
        G.PlayerWins = true
      }
    }

    /*
    **	Check to see if all objects of this house should be blown up.
    */
    if (this.IsToDie && this.BorrowedTime.Value() === 0) {
      this.IsToDie = false
      this.Blowup_All()
    }

    /*
    **	Double check power values to correct illegal conditions. It is possible to
    **	get a power output of negative (one usually) as a result of damage sustained
    **	and the fixed point fractional math involved with power adjustments. If the
    **	power rating drops below zero, then make it zero.
    */
    this.Power = Math.max(this.Power, 0)
    this.Drain = Math.max(this.Drain, 0)

    /*
    **	If the base has been alerted to the enemy and should be attacking, then
    **	see if the attack timer has expired. If it has, then create the attack
    **	teams.
    */
    if (this.IsAlerted && this.AlertTime.Value() === 0) {
      /*
      **	Adjusted to reduce maximum number of teams created.
      */
      const maxteams = Random_Pick(2, (((this.Control.TechLevel - 1) / 3) | 0) + 1)
      for (let index = 0; index < maxteams; index++) {
        const ttype = this.Suggested_New_Team(true)
        if (ttype !== null) {
          G.ScenarioInit++
          ttype.Create_One_Of()
          G.ScenarioInit--
        }
      }
      this.AlertTime.Set(Int_Times_Fixed(Random_Pick(TICKS_PER_MINUTE / 2, TICKS_PER_MINUTE * 2), Rule.AutocreateTime))
    }

    /*
    **	If this house's flag waypoint is a valid cell, see if there's
    **	someone sitting on it.  If so, make the scatter.  If they refuse,
    **	blow them up.
    */
    if (this.FlagHome !== 0 && Frame % TICKS_PER_SECOND === 0) {
      const techno = Map.Array[this.FlagHome]!.Cell_Techno()
      if (techno !== null) {
        let moving = false
        if (techno.Is_Foot()) {
          if (Target_Legal((techno as FootClass).NavCom)) {
            moving = true
          }
        }

        if (!moving) {
          techno.Scatter(0, true, true)
        }

        /*
        **	If the techno doesn't have a valid NavCom, he's not moving,
        **	so blow him up.
        */
        if (techno.Is_Foot()) {
          if (Target_Legal((techno as FootClass).NavCom)) {
            moving = true
          }
        }

        /*
        **	If the techno wasn't an infantry or unit (ie he's a building),
        **	or he refuses to move, blow him up
        */
        if (!moving) {
          let count = 0
          while (!techno.IsInLimbo && count++ < 5) {
            const damage = { Value: techno.Strength }
            techno.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_HE, null, true)
          }
        }
      }
    }

    /*
    **	Create teams for this house if necessary.
    ** (Use the same timer for some extra capture-the-flag logic.)
    */
    if (!this.IsAlerted && this.TeamTime.Value() === 0) {
      const ttype = this.Suggested_New_Team(false)
      if (ttype !== null) {
        ttype.Create_One_Of()
      }

      this.TeamTime.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.TeamDelay))
    }

    /*
    **	If there is insufficient power, then all buildings that are above
    **	half strength take a little bit of damage.
    */
    if (this.DamageTime.Value() === 0) {
      /*
      **	When the power is below required, then the buildings will take damage over
      **	time.
      */
      if (this.Power_Fraction() < fixed(1)) {
        for (let index = 0; index < Buildings.Count(); index++) {
          const b = Buildings.Ptr(index)

          if (b.House === this.ID && b.Health_Ratio() > Rule.ConditionYellow) {
            // BG: Only damage buildings that require power, to keep the
            //     land mines from blowing up under low-power conditions
            if (BuildingTypes.Raw_Ptr(b.Class).Drain) {
              b.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: 1 }, 0, WARHEAD_AP, null)
            }
          }
        }
      }
      this.DamageTime.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.DamageDelay))
    }

    /*
    **	If there are no more buildings to sell, then automatically cancel the
    **	sell mode.
    */
    if (G.PlayerPtr === this && !this.ActiveBScan && Map.IsSellMode) {
      Map.Sell_Mode_Control(0)
    }

    /*
    **	Various base conditions may be announced to the player. Typically, this would be
    **	low tiberium capacity or low power.
    */
    if (G.PlayerPtr === this) {
      if (this.SpeakMaxedDelay.Value() === 0 && this.Available_Money() < 100 && this.UnitFactories + this.BuildingFactories + this.InfantryFactories > 0) {
        Speak(VOX_NEED_MO_MONEY)
        Map.Flash_Money()
        this.SpeakMaxedDelay.Set(Options.Normalize_Delay(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.SpeakDelay)))
      }

      if (this.SpeakMaxedDelay.Value() === 0 && this.IsMaxedOut) {
        this.IsMaxedOut = false
        if (this.Capacity - this.Tiberium < 300 && this.Capacity > 500 && this.ActiveBScan & (STRUCTF_REFINERY | STRUCTF_CONST)) {
          Speak(VOX_NEED_MO_CAPACITY)
          this.SpeakMaxedDelay.Set(Options.Normalize_Delay(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.SpeakDelay)))
        }
      }
      if (this.SpeakPowerDelay.Value() === 0 && this.Power_Fraction() < fixed(1)) {
        if (this.ActiveBScan & STRUCTF_CONST) {
          Speak(VOX_LOW_POWER)
          this.SpeakPowerDelay.Set(Options.Normalize_Delay(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.SpeakDelay)))
          Map.Flash_Power()

          let text: string | null = null
          if (this.BQuantity[STRUCT_AAGUN]! > 0) {
            text = Text_String(TXT_POWER_AAGUN)
          }
          if (this.BQuantity[STRUCT_TESLA]! > 0) {
            text = Text_String(TXT_POWER_TESLA)
          }
          if (text === null) {
            text = Text_String(TXT_LOW_POWER)
          }
          Session.Messages.Add_Message(null, 0, text, PCOLOR_GREEN, MESSAGE_STYLE, Int_Times_Fixed(TICKS_PER_MINUTE, Rule.MessageDelay))
        }
      }
    }

    /*
    **	If there is a flag associated with this house, then mark it to be
    **	redrawn.
    */
    if (Target_Legal(this.FlagLocation)) {
      const unit = As_Unit(this.FlagLocation)
      if (unit !== null) {
        unit.Mark(MARK_CHANGE)
      } else {
        const cell = As_Cell(this.FlagLocation)
        Map.Array[cell]!.Redraw_Objects()
      }
    }

    // The C++ sets a flag is_time here, and never reads it.

    /*
    **	Triggers are only checked every so often. If the trigger timer has expired,
    **	then set the trigger processing flag.
    */
    if (this.TriggerTime.Value() === 0 || this.IsBuiltSomething) {
      this.TriggerTime.Set(TICKS_PER_MINUTE / 10)
      this.IsBuiltSomething = false
    }

    /*
    **	Process any super weapon logic required.
    */
    this.Super_Weapon_Handler()

    if (Scen.AutoSonarTimer.Value() === 0) {
      //	If house has nothing but subs left, do an automatic sonar pulse to reveal them.
      if (this.VQuantity[VESSEL_SS]! > 0) {
        //	Includes count of VESSEL_MISSILESUBs. ajw
        let iCount = 0
        for (let i = 0; i !== STRUCT_COUNT - 3; ++i) {
          iCount += this.BQuantity[i]!
        }
        if (!iCount) {
          for (let i = 0; i !== UNIT_RA_COUNT - 3; ++i) {
            iCount += this.UQuantity[i]!
          }
          if (!iCount) {
            //	ajw - Found bug - house's civilians are not removed from IQuantity when they die.
            //	Workaround...
            for (let i = 0; i <= INFANTRY_DOG; ++i) {
              iCount += this.IQuantity[i]!
            }
            if (!iCount) {
              for (let i = 0; i !== AIRCRAFT_COUNT; ++i) {
                iCount += this.AQuantity[i]!
              }
              if (!iCount) {
                for (let i = 0; i !== VESSEL_RA_COUNT; ++i) {
                  if (i !== VESSEL_SS) iCount += this.VQuantity[i]!
                }
                if (!iCount) {
                  //	Do the ping.
                  for (let index = 0; index < Vessels.Count(); index++) {
                    const sub = Vessels.Ptr(index)
                    const type = VesselTypes.Raw_Ptr(sub.Class).Type
                    if (type === VESSEL_SS || type === VESSEL_MISSILESUB) {
                      sub.PulseCountDown.Set(15 * TICKS_PER_SECOND)
                      sub.Do_Uncloak()
                    }
                  }
                  G.bAutoSonarPulse = true
                }
              }
            }
          }
        }
      }
    }

    /*
    ** Special win/lose check for multiplayer games; by-passes the
    ** trigger system.  We must wait for non-zero frame, because init
    ** may not properly set IScan etc for each house; you have to go
    ** through each object's AI before it will be properly set.
    */
    if (Session.Type !== GAME_NORMAL && !this.IsDefeated &&
      !this.ActiveBScan && !this.ActiveAScan && !this.UScan && !this.ActiveIScan && !this.ActiveVScan && Frame > 0) {
      this.MPlayer_Defeated()
    }

    /*
    **	Try to spring all events attached to this house. The triggers will check
    **	for themselves if they actually need to be sprung or not.
    */
    const triggers = HouseTriggers[this.As_HousesType()]!
    for (let index = 0; index < triggers.length; index++) {
      if (triggers[index]!.Spring() && index > 0) {
        index--
        continue
      }
    }

    /*
    **	If a radar facility is not present, but the radar is active, then turn the radar off.
    **	The radar also is turned off when the power gets below 100% capacity.
    */
    if (G.PlayerPtr === this) {
      let jammed = Map.Is_Radar_Active()

      /*
      ** Find if there are any radar facilities, and if they're jammed or not
      */
      if (this.IsGPSActive) {
        jammed = false
      } else {
        for (let index = 0; index < Buildings.Count(); index++) {
          const building = Buildings.Ptr(index)

          if (!building.IsInLimbo && building.House === G.PlayerPtr.ID) {
            if (BuildingTypes.Raw_Ptr(building.Class).Type === STRUCT_RADAR) {
              if (!building.IsJammed) {
                jammed = false
                break
              }
            }
          }
        }
      }

      if (Map.Get_Jammed() !== jammed) {
        Map.Flag_To_Redraw(true)
      }
      Map.Set_Jammed(jammed)
      // Need to add in here where we activate it when only GPS is active.
      if (Map.Is_Radar_Active()) {
        if (this.ActiveBScan & STRUCTF_RADAR) {
          if (this.Power_Fraction() < fixed(1) && !this.IsGPSActive) {
            Map.Radar_Activate(0)
          }
        } else {
          if (!this.IsGPSActive) {
            Map.Radar_Activate(0)
          }
        }
      } else {
        if (this.IsGPSActive || this.ActiveBScan & STRUCTF_RADAR) {
          if (this.Power_Fraction() >= fixed(1) || this.IsGPSActive) {
            Map.Radar_Activate(1)
          }
        } else {
          if (Map.Is_Radar_Existing()) {
            Map.Radar_Activate(4)
          }
        }
      }
    }

    /*
    **	Perform any expert system AI processing.
    */
    if (this.IsBaseBuilding && this.AITimer.Value() === 0) {
      this.AITimer.Set(this.Expert_AI())
    }

    if (!this.IsBaseBuilding && this.State === STATE_ENDGAME) {
      this.Fire_Sale()
      this.Do_All_To_Hunt()
    }

    this.AI_Building()
    this.AI_Unit()
    this.AI_Vessel()
    this.AI_Infantry()
    this.AI_Aircraft()

    /*
    **	If the production possibilities need to be recalculated, then do so now. This must
    **	occur after the scan bits have been properly updated.
    */
    if (G.PlayerPtr === this && this.IsRecalcNeeded) {
      this.IsRecalcNeeded = false
      Map.Recalc()

      /*
      **	This placement might affect any prerequisite requirements for construction
      **	lists. Update the buildable options accordingly.
      */
      for (let index = 0; index < Buildings.Count(); index++) {
        const building = Buildings.Ptr(index)
        if (building.Strength > 0 && building.Owner() === this.As_HousesType() && building.Mission !== MISSION_DECONSTRUCTION && building.MissionQueue !== MISSION_DECONSTRUCTION) {
          if (G.PlayerPtr.ID === building.House) {
            building.Update_Buildables()
          }
        }
      }
    }

    /*
    ** See if it's time to re-set the can-repair flag
    */
    if (this.DidRepair && this.RepairTimer.Value() === 0) {
      this.DidRepair = false
    }

    if (this === G.PlayerPtr && this.IsToLook) {
      this.IsToLook = false
      Map.All_To_Look()
    }
  }

  /** The recharging of the special weapons, and which of them the house has. */
  Super_Weapon_Handler(): void {
    /*
    **	Perform all super weapon AI processing. This just checks to see if
    **	the graphic needs changing for the special weapon and updates the
    **	sidebar as necessary.
    */
    for (let special: SpecialWeaponType = SPC_FIRST; special < SPC_COUNT; special++) {
      const weapon = this.SuperWeapon[special]!

      if (weapon.Is_Present()) {
        /*
        **	Perform any charge-up logic for the super weapon. If the super
        **	weapon is owned by the player and a graphic change is detected, then
        **	flag the sidebar to be redrawn so the player will see the change.
        */
        if (weapon.AI(this === G.PlayerPtr)) {
          if (this === G.PlayerPtr) Map.Column[1]!.Flag_To_Redraw()
        }

        /*
        **	Repeating super weapons that require power will be suspended if there
        **	is insufficient power available.
        */
        if (!weapon.Is_Ready() && weapon.Is_Powered() && !weapon.Is_One_Time()) {
          weapon.Suspend(this.Power_Fraction() < fixed(1))
        }
      }
    }

    /*
    ** Check to see if they have launched the GPS, but subsequently lost their
    ** tech center.  If so, remove the GPS, and shroud the map.
    */
    if (this.IsGPSActive && !(this.ActiveBScan & STRUCTF_ADVANCED_TECH)) {
      this.IsGPSActive = false
      if (this.IsPlayerControl) {
        Map.Shroud_The_Map()
      }
    }

    /*
    **	Check to see if the GPS Satellite should be removed from the sidebar
    **	because of outside circumstances. The advanced technology facility
    **	being destroyed is a good example of this.  Having fired the satellite
    ** is another good example, because it's a one-shot item.
    */
    const gps = this.SuperWeapon[SPC_GPS]!
    if (gps.Is_Present()) {
      if (!(this.ActiveBScan & STRUCTF_ADVANCED_TECH) || this.IsGPSActive || this.IsDefeated) {
        /*
        **	Remove the missile capability when there is no advanced tech facility.
        */
        if (gps.Remove()) {
          if (this === G.PlayerPtr) Map.Column[1]!.Flag_To_Redraw()
          this.IsRecalcNeeded = true
        }
      } else {
        /*
        ** Auto-fire the GPS satellite if it's charged up.
        */
        if (gps.Is_Ready()) {
          gps.Discharged(this === G.PlayerPtr)
          if (gps.Remove()) {
            if (this === G.PlayerPtr) Map.Column[1]!.Flag_To_Redraw()
          }
          this.IsRecalcNeeded = true
          for (let index = 0; index < Buildings.Count(); index++) {
            const bldg = Buildings.Ptr(index)
            if (BuildingTypes.Raw_Ptr(bldg.Class).Type === STRUCT_ADVANCED_TECH && bldg.House === this.ID) {
              bldg.HasFired = true
              bldg.Assign_Mission(MISSION_MISSILE)
              break
            }
          }
        }
      }
    } else {
      /*
      **	If there is no GPS satellite present, but there is a GPS satellite
      **	facility available, then make the GPS satellite available as well.
      */
      if ((this.ActiveBScan & STRUCTF_ADVANCED_TECH) !== 0 &&
        !this.IsGPSActive &&
        this.Control.TechLevel >= Rule.GPSTechLevel &&
        (this.IsHuman || this.IQ >= Rule.IQSuperWeapons)) {
        let canfire = false
        for (let index = 0; index < Buildings.Count(); index++) {
          const bldg = Buildings.Ptr(index)
          if (BuildingTypes.Raw_Ptr(bldg.Class).Type === STRUCT_ADVANCED_TECH && bldg.House === this.ID && !bldg.IsInLimbo) {
            if (!bldg.HasFired) {
              canfire = true
              break
            }
          }
        }

        if (canfire) {
          gps.Enable(false, this === G.PlayerPtr, this.Power_Fraction() < fixed(1))

          /*
          **	Flag the sidebar to be redrawn if necessary.
          */
          if (this === G.PlayerPtr) {
            Map.Add(RTTI_SPECIAL, SPC_GPS)
            Map.Column[1]!.Flag_To_Redraw()
          }
        }
      }
    }

    /*
    **	Check to see if the chronosphere should be removed from the sidebar
    **	because of outside circumstances. The chronosphere facility
    **	being destroyed is a good example of this.
    */
    const chronosphere = this.SuperWeapon[SPC_CHRONOSPHERE]!
    if (chronosphere.Is_Present()) {
      if ((!(this.ActiveBScan & STRUCTF_CHRONOSPHERE) && !chronosphere.Is_One_Time()) || this.IsDefeated) {
        /*
        **	Remove the chronosphere when there is no chronosphere facility.
        **	Note that this will not remove the one time created chronosphere.
        */
        if (chronosphere.Remove()) {
          if (this === G.PlayerPtr) {
            if (Map.IsTargettingMode === SPC_CHRONOSPHERE || Map.IsTargettingMode === SPC_CHRONO2) {
              if (Map.IsTargettingMode === SPC_CHRONO2) {
                const tech = As_Object(this.UnitToTeleport) as TechnoClass | null
                if (tech !== null && tech.IsActive && Is_Unit(tech, UNIT_CHRONOTANK)) {
                  // A chrono tank needs no chronosphere.
                } else {
                  Map.IsTargettingMode = SPC_NONE
                }
              } else {
                Map.IsTargettingMode = SPC_NONE
              }
            }
            Map.Column[1]!.Flag_To_Redraw()
          }
          this.IsRecalcNeeded = true
        }
      }
    } else {
      /*
      **	If there is no chronosphere present, but there is a chronosphere
      **	facility available, then make the chronosphere available as well.
      */
      if (this.ActiveBScan & STRUCTF_CHRONOSPHERE &&
        this.Control.TechLevel >= BuildingTypeClass.As_Reference(STRUCT_CHRONOSPHERE).Level &&
        (this.IsHuman || this.IQ >= Rule.IQSuperWeapons)) {
        chronosphere.Enable(false, this === G.PlayerPtr, this.Power_Fraction() < fixed(1))

        /*
        **	Flag the sidebar to be redrawn if necessary.
        */
        if (this === G.PlayerPtr) {
          Map.Add(RTTI_SPECIAL, SPC_CHRONOSPHERE)
          Map.Column[1]!.Flag_To_Redraw()
        }
      }
    }

    /*
    **	Check to see if the iron curtain should be removed from the sidebar
    **	because of outside circumstances. The iron curtain facility
    **	being destroyed is a good example of this.
    */
    const ironcurtain = this.SuperWeapon[SPC_IRON_CURTAIN]!
    if (ironcurtain.Is_Present()) {
      if ((!(this.ActiveBScan & STRUCTF_IRON_CURTAIN) && !ironcurtain.Is_One_Time()) || this.IsDefeated) {
        /*
        **	Remove the iron curtain when there is no iron curtain facility.
        **	Note that this will not remove the one time created iron curtain.
        */
        if (ironcurtain.Remove()) {
          if (this === G.PlayerPtr) {
            if (Map.IsTargettingMode === SPC_IRON_CURTAIN) {
              Map.IsTargettingMode = SPC_NONE
            }
            Map.Column[1]!.Flag_To_Redraw()
          }
          this.IsRecalcNeeded = true
        }
      }
    } else {
      /*
      **	If there is no iron curtain present, but there is an iron curtain
      **	facility available, then make the iron curtain available as well.
      */
      if (this.ActiveBScan & STRUCTF_IRON_CURTAIN &&
        (this.ActLike === HOUSE_USSR || this.ActLike === HOUSE_UKRAINE || Session.Type !== GAME_NORMAL) &&
        (this.IsHuman || this.IQ >= Rule.IQSuperWeapons)) {
        ironcurtain.Enable(false, this === G.PlayerPtr, this.Power_Fraction() < fixed(1))

        /*
        **	Flag the sidebar to be redrawn if necessary.
        */
        if (this === G.PlayerPtr) {
          Map.Add(RTTI_SPECIAL, SPC_IRON_CURTAIN)
          Map.Column[1]!.Flag_To_Redraw()
        }
      }
    }

    /*
    **	Check to see if the sonar pulse should be removed from the sidebar
    **	because of outside circumstances. The spied-upon enemy sub pen
    **	being destroyed is a good example of this.
    */
    const sonarpulse = this.SuperWeapon[SPC_SONAR_PULSE]!
    if (sonarpulse.Is_Present()) {
      const usspy = 1 << this.As_HousesType()
      let present = false
      let powered = false
      for (let q = 0; q < Buildings.Count() && !powered; q++) {
        const bldg = Buildings.Ptr(q)
        const house = Houses.Raw_Ptr(bldg.House)
        if (BuildingTypes.Raw_Ptr(bldg.Class).Type === STRUCT_SUB_PEN && house.As_HousesType() !== this.As_HousesType() && bldg.SpiedBy & usspy) {
          present = true
          powered = !(house.Power_Fraction() < fixed(1))
        }
      }
      if ((!present && !sonarpulse.Is_One_Time()) || this.IsDefeated) {
        /*
        **	Remove the sonar pulse when there is no spied-upon enemy sub pen.
        **	Note that this will not remove the one time created sonar pulse.
        */
        if (sonarpulse.Remove()) {
          if (this === G.PlayerPtr) Map.Column[1]!.Flag_To_Redraw()
          this.IsRecalcNeeded = true
        }
      }
    }

    /*
    **	Check to see if the nuclear weapon should be removed from the sidebar
    **	because of outside circumstances. The missile silos
    **	being destroyed is a good example of this.
    */
    const nuclearbomb = this.SuperWeapon[SPC_NUCLEAR_BOMB]!
    if (nuclearbomb.Is_Present()) {
      if ((!(this.ActiveBScan & STRUCTF_MSLO) && !nuclearbomb.Is_One_Time()) || this.IsDefeated) {
        /*
        **	Remove the nuke when there is no missile silo.
        **	Note that this will not remove the one time created nuke.
        */
        if (nuclearbomb.Remove()) {
          if (this === G.PlayerPtr) {
            if (Map.IsTargettingMode === SPC_NUCLEAR_BOMB) {
              Map.IsTargettingMode = SPC_NONE
            }
            Map.Column[1]!.Flag_To_Redraw()
          }
          this.IsRecalcNeeded = true
        }
      } else {
        /*
        **	Allow the computer to fire the nuclear weapon when the weapon is
        **	ready and the owner is the computer.
        */
        if (nuclearbomb.Is_Ready() && !this.IsHuman) {
          this.Special_Weapon_AI(SPC_NUCLEAR_BOMB)
        }
      }
    } else {
      /*
      **	If there is no nuclear missile present, but there is a missile
      **	silo available, then make the missile available as well.
      */
      if (this.ActiveBScan & STRUCTF_MSLO &&
        ((this.ActLike !== HOUSE_USSR && this.ActLike !== HOUSE_UKRAINE) || Session.Type !== GAME_NORMAL) &&
        (this.IsHuman || this.IQ >= Rule.IQSuperWeapons)) {
        nuclearbomb.Enable(false, this === G.PlayerPtr, this.Power_Fraction() < fixed(1))

        /*
        **	Flag the sidebar to be redrawn if necessary.
        */
        if (this === G.PlayerPtr) {
          Map.Add(RTTI_SPECIAL, SPC_NUCLEAR_BOMB)
          Map.Column[1]!.Flag_To_Redraw()
        }
      }
    }

    const spymission = this.SuperWeapon[SPC_SPY_MISSION]!
    if (spymission.Is_Present()) {
      if ((this.ActiveBScan & STRUCTF_AIRSTRIP) === 0) {
        if (spymission.Remove()) {
          if (this === G.PlayerPtr) Map.Column[1]!.Flag_To_Redraw()
          this.IsRecalcNeeded = true
        }
      } else {
        if (this === G.PlayerPtr && !spymission.Is_Ready()) {
          Map.Column[1]!.Flag_To_Redraw()
        }
        if (spymission.Is_Ready() && !this.IsHuman) {
          this.Special_Weapon_AI(SPC_SPY_MISSION)
        }
      }
    } else {
      if ((this.ActiveBScan & STRUCTF_AIRSTRIP) !== 0 && !Scen.IsNoSpyPlane && this.Control.TechLevel >= Rule.SpyPlaneTechLevel) {
        spymission.Enable(false, this === G.PlayerPtr, false)
        if (this === G.PlayerPtr) {
          Map.Add(RTTI_SPECIAL, SPC_SPY_MISSION)
          Map.Column[1]!.Flag_To_Redraw()
        }
      }
    }

    const parabomb = this.SuperWeapon[SPC_PARA_BOMB]!
    if (parabomb.Is_Present()) {
      if ((this.ActiveBScan & STRUCTF_AIRSTRIP) === 0) {
        if (parabomb.Remove()) {
          if (this === G.PlayerPtr) Map.Column[1]!.Flag_To_Redraw()
          this.IsRecalcNeeded = true
        }
      } else {
        if (parabomb.Is_Ready() && !this.IsHuman) {
          this.Special_Weapon_AI(SPC_PARA_BOMB)
        }
      }
    } else {
      if ((this.ActiveBScan & STRUCTF_AIRSTRIP) !== 0 && this.Control.TechLevel >= Rule.ParaBombTechLevel && Session.Type === GAME_NORMAL) {
        parabomb.Enable(false, this === G.PlayerPtr, false)
        if (this === G.PlayerPtr) {
          Map.Add(RTTI_SPECIAL, SPC_PARA_BOMB)
          Map.Column[1]!.Flag_To_Redraw()
        }
      }
    }

    const parainfantry = this.SuperWeapon[SPC_PARA_INFANTRY]!
    if (parainfantry.Is_Present()) {
      if ((this.ActiveBScan & STRUCTF_AIRSTRIP) === 0) {
        if (parainfantry.Remove()) {
          if (this === G.PlayerPtr) Map.Column[1]!.Flag_To_Redraw()
          this.IsRecalcNeeded = true
        }
      } else {
        if (parainfantry.Is_Ready() && !this.IsHuman) {
          this.Special_Weapon_AI(SPC_PARA_INFANTRY)
        }
      }
    } else {
      if ((this.ActiveBScan & STRUCTF_AIRSTRIP) !== 0 && this.Control.TechLevel >= Rule.ParaInfantryTechLevel) {
        parainfantry.Enable(false, this === G.PlayerPtr, false)
        if (this === G.PlayerPtr) {
          Map.Add(RTTI_SPECIAL, SPC_PARA_INFANTRY)
          Map.Column[1]!.Flag_To_Redraw()
        }
      }
    }
  }

  /** Announces to the player that the base is under attack. */
  Attacked(): void {
    if (this.SpeakAttackDelay.Value() === 0 && ((Session.Type === GAME_NORMAL && this.IsPlayerControl) || G.PlayerPtr!.As_HousesType() === this.As_HousesType())) {
      Speak(VOX_BASE_UNDER_ATTACK)
      this.SpeakAttackDelay.Set(Options.Normalize_Delay(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.SpeakDelay)))

      /*
      **	If there is a trigger event associated with being attacked, process it
      **	now.
      */
      const triggers = HouseTriggers[this.As_HousesType()]!
      for (let index = 0; index < triggers.length; index++) {
        triggers[index]!.Spring(TEVENT_ATTACKED)
      }
    }
  }

  Harvested(tiberium: number): void {
    const oldtib = this.Tiberium

    this.Tiberium = (this.Tiberium + tiberium) | 0
    if (this.Tiberium > this.Capacity) {
      this.Tiberium = this.Capacity
      this.IsMaxedOut = true
    }
    this.HarvestedCredits = (this.HarvestedCredits + tiberium) >>> 0
    this.Silo_Redraw_Check(oldtib, this.Capacity)
  }

  Stole(worth: number): void {
    this.StolenBuildingsCredits = (this.StolenBuildingsCredits + worth) | 0
  }

  Available_Money(): number {
    return (this.Tiberium + this.Credits) | 0
  }

  /** The stored tiberium goes first, then the credits. */
  Spend_Money(money: number): void {
    const oldtib = this.Tiberium
    if (money >>> 0 > this.Tiberium >>> 0) {
      money = (money - this.Tiberium) >>> 0
      this.Tiberium = 0
      this.Credits = (this.Credits - money) | 0
    } else {
      this.Tiberium = (this.Tiberium - money) | 0
    }
    this.Silo_Redraw_Check(oldtib, this.Capacity)
    this.CreditsSpent = (this.CreditsSpent + money) >>> 0 // Without what was paid in tiberium, if that was not enough.
  }

  Refund_Money(money: number): void {
    this.Credits = (this.Credits + money) | 0
  }

  /** Returns how much tiberium was lost with the storage. Unless `inanger`, it becomes credits instead. */
  Adjust_Capacity(adjust: number, inanger = false): number {
    const oldcap = this.Capacity
    let retval = 0

    this.Capacity = (this.Capacity + adjust) | 0
    this.Capacity = Math.max(this.Capacity, 0)
    if (this.Tiberium > this.Capacity) {
      retval = (this.Tiberium - this.Capacity) | 0
      this.Tiberium = this.Capacity
      if (!inanger) {
        this.Refund_Money(retval)
        retval = 0
      } else {
        this.IsMaxedOut = true
      }
    }
    this.Silo_Redraw_Check(this.Tiberium, oldcap)
    return retval
  }

  Silo_Redraw_Check(oldtib: number, oldcap: number): void {
    let oldratio = 0
    if (oldcap) oldratio = (Math.imul(oldtib, 5) / oldcap) | 0
    let newratio = 0
    if (this.Capacity) newratio = (Math.imul(this.Tiberium, 5) / this.Capacity) | 0

    if (oldratio !== newratio) {
      for (let index = 0; index < Buildings.Count(); index++) {
        const b = Buildings.Ptr(index)
        if (!b.IsInLimbo && b.House === this.ID && BuildingTypes.Raw_Ptr(b.Class).Type === STRUCT_STORAGE) {
          b.Mark(MARK_CHANGE)
        }
      }
    }
  }

  Is_Ally_Housestype(house: HousesType): boolean {
    if (house !== HOUSE_NONE) {
      return ((1 << house) & this.Allies) !== 0
    }
    return false
  }

  Is_Ally_House(house: HouseClass | null): boolean {
    if (house !== null) {
      return this.Is_Ally_Housestype(house.As_HousesType())
    }
    return false
  }

  Is_Ally_Object(object: ObjectClass | null): boolean {
    if (object !== null) {
      return this.Is_Ally_Housestype(object.Owner())
    }
    return false
  }

  Make_Ally_Housestype(house: HousesType): void {
    if (this.Is_Allowed_To_Ally(house)) {
      this.Allies |= 1 << house

      /*
      **	Don't consider the newfound ally to be an enemy -- of course.
      */
      if (this.Enemy === house) {
        this.Enemy = HOUSE_NONE
      }

      if (G.ScenarioInit) {
        this.Control.Allies |= 1 << house
      }

      if (Session.Type !== GAME_NORMAL && !G.ScenarioInit) {
        const hptr = HouseClass.As_Pointer(house)

        /*
        **	An alliance with another human player will cause the computer
        **	players (if present) to become paranoid.
        */
        if (hptr !== null && this.IsHuman && Rule.IsComputerParanoid) {
          HouseClass.Computer_Paranoid()
        }

        /*
        **	Sweep through all techno objects and perform a cheeseball tarcom clear to ensure
        **	that fighting will most likely stop when the cease fire begins.
        */
        for (let index = 0; index < Logic.Count(); index++) {
          const object = Logic.Objects[index]!

          if (object.Is_Techno() && !object.IsInLimbo && object.Owner() === this.As_HousesType()) {
            const techno = object as TechnoClass
            const target = techno.TarCom
            if (Target_Legal(target) && As_Techno(target) !== null) {
              if (this.Is_Ally_Object(As_Techno(target))) {
                techno.Assign_Target(TARGET_NONE)
              }
            }
          }
        }

        /*
        **	Cause all structures to be revealed to the house that has been
        **	allied with.
        */
        if (Rule.IsAllyReveal && house === G.PlayerPtr!.As_HousesType()) {
          for (let index = 0; index < Buildings.Count(); index++) {
            const b = Buildings.Ptr(index)

            if (!b.IsInLimbo && b.House === this.ID) {
              Map.Sight_From(Coord_Cell(b.Center_Coord()), BuildingTypes.Raw_Ptr(b.Class).SightRange, G.PlayerPtr, false)
            }
          }
        }

        if (this.IsHuman) {
          const buffer = sprintf(Text_String(TXT_HAS_ALLIED), this.IniName, HouseClass.As_Pointer(house)!.IniName)
          Session.Messages.Add_Message(null, 0, buffer, this.RemapColor, MESSAGE_STYLE, Int_Times_Fixed(TICKS_PER_MINUTE, Rule.MessageDelay))
        }

        Map.Flag_To_Redraw(false)
      }
    }
  }

  Make_Enemy_Housestype(house: HousesType): void {
    if (house !== HOUSE_NONE && this.Is_Ally_Housestype(house)) {
      const enemy = HouseClass.As_Pointer(house)
      this.Allies &= ~(1 << house)

      if (G.ScenarioInit) {
        this.Control.Allies = 0 // An error of the original: `&= !(1L << house)`, with `!` in place of `~`.
      }

      /*
      **	Breaking an alliance is a bilateral event.
      */
      if (enemy !== null && enemy.Is_Ally_House(this)) {
        enemy.Allies &= ~(1 << this.As_HousesType())

        if (G.ScenarioInit) {
          this.Control.Allies &= ~(1 << this.As_HousesType())
        }
      }

      if ((G.Debug_Flag || Session.Type !== GAME_NORMAL) && !G.ScenarioInit && this.IsHuman) {
        const buffer = sprintf(Text_String(TXT_AT_WAR), this.IniName, HouseClass.As_Pointer(house)!.IniName)
        Session.Messages.Add_Message(null, 0, buffer, this.RemapColor, MESSAGE_STYLE, Int_Times_Fixed(TICKS_PER_MINUTE, Rule.MessageDelay))
        Map.Flag_To_Redraw(false)
      }
    }
  }

  Remap_Table(_blushing?: boolean, _remap?: number): unknown {
    throw new Untranslated('HouseClass::Remap_Table')
  }

  Suggested_New_Team(alertcheck = false): TeamTypeClass | null {
    return TeamTypeClass.Suggested_New_Team(this, this.AScan, this.UScan, this.IScan, this.VScan, alertcheck)
  }

  /** Raises or lowers the threat of a region, and by a half and a quarter that of those around it. */
  Adjust_Threat(region: number, threat: number): void {
    let neg: boolean

    if (threat < 0) {
      threat = -threat | 0
      neg = true
    } else {
      neg = false
    }

    for (let lp = 0; lp < 9; lp++) {
      this.Regions[region + ThreatRegion[lp]!]!.Adjust_Threat(threat >> ThreatShift[lp]!, neg ? 1 : 0)
    }
  }

  Begin_Production_Rttitype_Int(type: RTTIType, id: number): ProdFailType {
    let result = true
    const tech = Fetch_Techno_Type(type, id)!

    let fptr = this.Fetch_Factory(type)

    /*
    **	If the house is already busy producing the requested object, then
    **	return with this failure code, unless we are restarting production.
    */
    if (fptr !== null) {
      if (fptr.Is_Building()) {
        return PROD_CANT
      }
    } else {
      fptr = FactoryClass.New()
      if (fptr === null) return PROD_CANT
      this.Set_Factory(type, fptr)
      result = fptr.Set_Technotype_House(tech, this)
    }

    if (result) {
      fptr.Start()

      /*
      **	Link this factory to the sidebar so that proper graphic feedback
      **	can take place.
      */
      if (G.PlayerPtr === this) {
        Map.Factory_Link(fptr.ID, type, id)
      }
      return PROD_OK
    }

    fptr.Delete() // As in the original, the house still holds the number of this factory.
    return PROD_CANT
  }

  Suspend_Production(type: RTTIType): ProdFailType {
    const fptr = this.Fetch_Factory(type)

    /*
    **	If the house is already busy producing the requested object, then
    **	return with this failure code.
    */
    if (fptr === null) return PROD_CANT

    /*
    **	Actually suspend the production.
    */
    fptr.Suspend()

    /*
    **	Tell the sidebar that it needs to be redrawn because of this.
    */
    if (G.PlayerPtr === this) {
      Map.IsToRedraw_Sidebar = true
      Map.Flag_To_Redraw(false)
    }

    return PROD_OK
  }

  Abandon_Production(type: RTTIType): ProdFailType {
    const fptr = this.Fetch_Factory(type)

    /*
    **	If there is no factory to abandon, then return with a failure code.
    */
    if (fptr === null) return PROD_CANT

    /*
    **	Tell the sidebar that it needs to be redrawn because of this.
    */
    if (G.PlayerPtr === this) {
      Map.Abandon_Production(type, fptr.ID)

      if (type === RTTI_BUILDINGTYPE || type === RTTI_BUILDING) {
        Map.PendingObjectPtr = null
        Map.PendingObject = null
        Map.PendingHouse = HOUSE_NONE
        Map.Set_Cursor_Shape(null)
      }
    }

    /*
    **	Abandon production of the object.
    */
    fptr.Abandon()
    this.Set_Factory(type, null)
    fptr.Delete()

    return PROD_OK
  }

  /** Fires a special weapon of the computer at the most valuable building that is not an ally's. */
  Special_Weapon_AI(id: SpecialWeaponType): void {
    /*
    ** Loop through all of the building objects on the map
    ** and see which ones are available.
    */
    let bestptr: BuildingClass | null = null
    let best = -1

    for (let index = 0; index < Buildings.Count(); index++) {
      const b = Buildings.Ptr(index)

      /*
      ** If the building is valid, not in limbo, not in the process of
      ** being destroyed and not our ally, then we can consider it.
      */
      if (!b.IsInLimbo && b.Strength && !this.Is_Ally_Object(b)) {
        if (Percent_Chance(90) && (b.Value() > best || best === -1)) {
          best = b.Value()
          bestptr = b
        }
      }
    }

    if (bestptr !== null) {
      const cell = Coord_Cell(bestptr.Center_Coord())
      this.Place_Special_Blast(id, cell)
    }
  }

  Place_Special_Blast(id: SpecialWeaponType, cell: CELL): boolean {
    const isplayer = this === G.PlayerPtr
    switch (id) {
      case SPC_SONAR_PULSE:
        // Automatically discharge the sonar pulse and uncloak all subs.
        if (this.SuperWeapon[SPC_SONAR_PULSE]!.Is_Ready()) {
          this.SuperWeapon[SPC_SONAR_PULSE]!.Discharged(isplayer)
          if (isplayer) {
            Map.Column[1]!.Flag_To_Redraw()
            Map.Activate_Pulse()
          }
          Sound_Effect(VOC_SONAR)
          this.IsRecalcNeeded = true
          for (let index = 0; index < Vessels.Count(); index++) {
            const sub = Vessels.Ptr(index)
            const type = VesselTypes.Raw_Ptr(sub.Class).Type
            if (type === VESSEL_SS || type === VESSEL_MISSILESUB) {
              sub.PulseCountDown.Set(15 * TICKS_PER_SECOND)
              sub.Do_Uncloak()
            }
          }
        }
        break

      case SPC_NUCLEAR_BOMB:
        if (this.SuperWeapon[SPC_NUCLEAR_BOMB]!.Is_Ready()) {
          if (this.SuperWeapon[SPC_NUCLEAR_BOMB]!.Is_One_Time()) {
            const bullet = BulletClass.New(BULLET_NUKE_DOWN, As_Target_Cell(cell), null, 200, WARHEAD_NUKE, MPH_VERY_FAST)
            if (bullet !== null) {
              let celly = Cell_Y(cell)
              celly -= 15
              if (celly < 1) celly = 1
              const start = Cell_Coord(XY_Cell(Cell_X(cell), celly))
              if (!bullet.Unlimbo(start, DIR_S)) {
                bullet.Delete()
              }
              this.SuperWeapon[SPC_NUCLEAR_BOMB]!.Discharged(isplayer)
              this.IsRecalcNeeded = true
              if (isplayer) {
                Map.Column[1]!.Flag_To_Redraw()
                Map.IsTargettingMode = SPC_NONE
              }
            }
          } else {
            /*
            **	Search for a suitable launch site for this missile.
            */
            const launchsite = this.Find_Building(STRUCT_MSLO)

            /*
            **	If a launch site was found, then proceed with the normal launch
            **	sequence.
            */
            if (launchsite !== null) {
              launchsite.Assign_Mission(MISSION_MISSILE)
              launchsite.Commence()
              this.NukeDest = cell
            }
            if (isplayer) {
              Map.IsTargettingMode = SPC_NONE
            }
            this.SuperWeapon[SPC_NUCLEAR_BOMB]!.Discharged(isplayer)
            this.IsRecalcNeeded = true
          }
        }
        break

      case SPC_PARA_INFANTRY:
        if (this.SuperWeapon[SPC_PARA_INFANTRY]!.Is_Ready()) {
          let ttype = TeamTypeClass.As_Pointer('@PINF')
          if (ttype === null) {
            ttype = TeamTypeClass.New()
            if (ttype !== null) {
              ttype.IniName = '@PINF'
              ttype.IsTransient = true
              ttype.IsPrebuilt = false
              ttype.IsReinforcable = false
              ttype.Origin = WAYPT_SPECIAL
              ttype.MissionCount = 1
              ttype.MissionList[0]!.Mission = TMISSION_ATT_WAYPT
              ttype.MissionList[0]!.Data = WAYPT_SPECIAL
              ttype.ClassCount = 2
              ttype.Members[0]!.Quantity = AircraftTypeClass.As_Reference(AIRCRAFT_BADGER).Max_Passengers()
              ttype.Members[0]!.Class = InfantryTypeClass.As_Reference(INFANTRY_E1)
              ttype.Members[1]!.Quantity = 1
              ttype.Members[1]!.Class = AircraftTypeClass.As_Reference(AIRCRAFT_BADGER)
            }
          }

          if (ttype !== null) {
            ttype.House = this.As_HousesType()
            Scen.Waypoint[WAYPT_SPECIAL] = Map.Nearby_Location(cell, SPEED_FOOT)
            Do_Reinforcements(ttype)
          }

          if (isplayer) {
            Map.IsTargettingMode = SPC_NONE
          }
          this.SuperWeapon[SPC_PARA_INFANTRY]!.Discharged(isplayer)
          this.IsRecalcNeeded = true
        }
        break

      case SPC_SPY_MISSION:
        if (this.SuperWeapon[SPC_SPY_MISSION]!.Is_Ready()) {
          Create_Air_Reinforcement(this, AIRCRAFT_U2, 1, MISSION_HUNT, As_Target_Cell(cell), As_Target_Cell(cell))
          if (isplayer) {
            Map.IsTargettingMode = SPC_NONE
          }
          this.SuperWeapon[SPC_SPY_MISSION]!.Discharged(isplayer)
          this.IsRecalcNeeded = true
        }
        break

      case SPC_PARA_BOMB:
        if (this.SuperWeapon[SPC_PARA_BOMB]!.Is_Ready()) {
          Create_Air_Reinforcement(this, AIRCRAFT_BADGER, Rule.BadgerBombCount, MISSION_HUNT, As_Target_Cell(cell), TARGET_NONE)
          if (isplayer) {
            Map.IsTargettingMode = SPC_NONE
          }
          this.SuperWeapon[SPC_PARA_BOMB]!.Discharged(isplayer)
          this.IsRecalcNeeded = true
        }
        break

      case SPC_IRON_CURTAIN:
        if (this.SuperWeapon[SPC_IRON_CURTAIN]!.Is_Ready()) {
          // Which object of the cell it is, the last click of the mouse decides.
          const x = Keyboard.MouseQX - Map.TacPixelX
          const y = Keyboard.MouseQY - Map.TacPixelY
          const tech = Map.Array[cell]!.Cell_Techno(x, y)
          if (tech !== null) {
            switch (tech.What_Am_I()) {
              case RTTI_UNIT:
              case RTTI_BUILDING:
              case RTTI_VESSEL:
              case RTTI_AIRCRAFT:
                tech.IronCurtainCountDown.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.IronCurtainDuration))
                if (Is_Unit(tech, UNIT_DEMOTRUCK)) {
                  tech.IronCurtainCountDown.Set(Int_Times_Fixed(TICKS_PER_SECOND, Rule.IronCurtainDuration))
                }
                tech.Mark(MARK_CHANGE)
                Sound_Effect_Coord(VOC_IRON1, tech.Center_Coord())
                if (isplayer) {
                  Map.IsTargettingMode = SPC_NONE
                }
                this.SuperWeapon[SPC_IRON_CURTAIN]!.Discharged(isplayer)
                break
              default:
                break
            }
          }

          this.IsRecalcNeeded = true
        }
        break

      case SPC_CHRONOSPHERE:
        if (this.SuperWeapon[SPC_CHRONOSPHERE]!.Is_Ready()) {
          const x = Keyboard.MouseQX - Map.TacPixelX
          const y = Keyboard.MouseQY - Map.TacPixelY
          const tech = Map.Array[cell]!.Cell_Techno(x, y)
          if (tech !== null && this.Is_Ally_Object(tech)) {
            const rtti = tech.What_Am_I()
            const vessel = rtti === RTTI_VESSEL ? VesselTypes.Raw_Ptr((tech as VesselClass).Class).Type : VESSEL_NONE
            if (rtti === RTTI_UNIT || rtti === RTTI_INFANTRY || (rtti === RTTI_VESSEL && vessel !== VESSEL_TRANSPORT && vessel !== VESSEL_CARRIER)) {
              if (rtti !== RTTI_UNIT || !(tech as UnitClass).IsDeploying) {
                if (!Is_Unit(tech, UNIT_CHRONOTANK)) {
                  if (isplayer) {
                    Map.IsTargettingMode = SPC_CHRONO2
                  }
                  this.UnitToTeleport = tech.As_Target()
                }
              }
            }
          }
        }
        break

      case SPC_CHRONO2: {
        const tech = As_Object(this.UnitToTeleport) as TechnoClass | null

        if (tech !== null && tech.IsActive && tech.Is_Foot() && tech.What_Am_I() !== RTTI_AIRCRAFT) {
          /*
          ** Destroy any infantryman that gets teleported
          */
          if (tech.What_Am_I() === RTTI_INFANTRY) {
            const inf = tech as InfantryClass
            inf.Mark(MARK_UP)
            inf.Coord = Cell_Coord(cell)
            inf.Mark(MARK_DOWN)
            const damage = { Value: inf.Strength }
            inf.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_FIRE, null, true)
          } else if (Is_Unit(tech, UNIT_DEMOTRUCK)) {
            tech.Assign_Target(tech.As_Target())
          } else {
            /*
            **	Warp the unit to the new location.
            */
            const drive = tech as DriveClass
            drive.MoebiusCell = Coord_Cell(drive.Coord)
            drive.Teleport_To(cell)
            drive.IsMoebius = true
            if (Is_Unit(tech, UNIT_CHRONOTANK)) {
              drive.IsMoebius = false
            }
            drive.MoebiusCountDown.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.ChronoDuration))
            if (Is_Unit(tech, UNIT_CHRONOTANK)) {
              drive.MoebiusCountDown.Set(Int_Times_Fixed(TICKS_PER_MINUTE, G.ChronoTankDuration))
            }
            Scen.Do_BW_Fade()
            Sound_Effect_Coord(VOC_CHRONO, drive.Coord)
          }
        }
        this.UnitToTeleport = TARGET_NONE
        if (isplayer) {
          Map.IsTargettingMode = SPC_NONE
        }
        if (tech !== null && tech.IsActive && !Is_Unit(tech, UNIT_CHRONOTANK)) {
          this.SuperWeapon[SPC_CHRONOSPHERE]!.Discharged(isplayer)
        }
        this.IsRecalcNeeded = true

        /*
        ** Now set a percentage chance that a time quake will occur.
        */
        if (!G.TimeQuake) {
          G.TimeQuake = Percent_Chance(Int_Times_Fixed(100, Rule.QuakeChance))
        }

        /*
        ** Now set a percentage chance that a chronal vortex will appear. It
        **	might appear where the object teleported to or it might appear
        **	where it teleported from -- random chance.
        */

        // Don't allow a vortex if the teleportation was due to a chrono tank.
        if (tech !== null && tech.IsActive && !Is_Unit(tech, UNIT_CHRONOTANK)) {
          if (!ChronalVortex.Is_Active() && Percent_Chance(Int_Times_Fixed(100, Rule.VortexChance))) {
            const x = Random_Pick(0, Map.MapCellWidth - 1)
            const y = Random_Pick(0, Map.MapCellHeight - 1)
            // An error of the original: Appear takes a coordinate and gets a cell, so the vortex does not come up at the place drawn.
            ChronalVortex.Appear(XY_Cell(Map.MapCellX + x, Map.MapCellY + y))
          }
        }
        break
      }
    }
    return true
  }

  /** Lets a finished object leave its factory, or places a finished building at `cell`. */
  Place_Object(type: RTTIType, cell: CELL): boolean {
    const factory = this.Fetch_Factory(type)

    /*
    **	Only if there is a factory active for this type, can it be "placed".
    **	In the case of a missing factory, then this request is completely bogus --
    **	ignore it. This might occur if, between two events to exit the same
    **	object, the mouse was clicked on the sidebar to start building again.
    **	The second placement event should NOT try to place the object that is
    **	just starting construction.
    */
    if (factory !== null && factory.Has_Completed()) {
      const tech = factory.Get_Object()

      if (cell === -1) {
        const pending = factory.Get_Object()
        if (pending !== null) {
          let intheory = false
          if (pending.What_Am_I() === RTTI_AIRCRAFT) {
            /*
            ** BG hack - helicopters don't need a specific building to
            ** emerge from, in fact, they'll land next to a building if
            ** need be.
            */
            if (!AircraftTypes.Raw_Ptr((pending as AircraftClass).Class).IsFixedWing) {
              intheory = true
            }
          }
          const builder = pending.Who_Can_Build_Me(intheory, false)
          if (builder !== null && builder.Exit_Object(pending)) {
            /*
            **	Since the object has left the factory under its own power, delete
            **	the production manager tied to this slot in the sidebar. Its job
            **	has been completed.
            */
            factory.Completed()
            this.Abandon_Production(type)
            switch (pending.What_Am_I()) {
              case RTTI_UNIT:
                this.JustBuiltUnit = UnitTypes.Raw_Ptr((pending as UnitClass).Class).Type
                this.IsBuiltSomething = true
                break

              case RTTI_VESSEL:
                this.JustBuiltVessel = VesselTypes.Raw_Ptr((pending as VesselClass).Class).Type
                this.IsBuiltSomething = true
                break

              case RTTI_INFANTRY:
                this.JustBuiltInfantry = InfantryTypes.Raw_Ptr((pending as InfantryClass).Class).Type
                this.IsBuiltSomething = true
                break

              case RTTI_BUILDING:
                this.JustBuiltStructure = BuildingTypes.Raw_Ptr((pending as BuildingClass).Class).Type
                this.IsBuiltSomething = true
                break

              case RTTI_AIRCRAFT:
                this.JustBuiltAircraft = AircraftTypes.Raw_Ptr((pending as AircraftClass).Class).Type
                this.IsBuiltSomething = true
                break
            }
          } else {
            /*
            **	The object could not leave under it's own power. Just wait
            **	until the player tries to place the object again.
            */
            return false
          }
        }
      } else {
        if (tech !== null) {
          const builder = tech.Who_Can_Build_Me(false, false)
          if (builder !== null) {
            builder.Transmit_Message_Radiomessagetype_Radio(RADIO_HELLO, tech)
            if (tech.Unlimbo(Cell_Coord(cell))) {
              factory.Completed()
              this.Abandon_Production(type)

              if (G.PlayerPtr === this) {
                Sound_Effect(VOC_PLACE_BUILDING_DOWN)
                Map.Set_Cursor_Shape(null)
                Map.PendingObjectPtr = null
                Map.PendingObject = null
                Map.PendingHouse = HOUSE_NONE
              }
              return true
            } else {
              if (this === G.PlayerPtr) {
                Speak(VOX_DEPLOY)
              }
            }
            builder.Transmit_Message_Radiomessagetype_Long_Radio(RADIO_OVER_OUT)
          }
          return false
        } else {
          // Play a bad sound here?
          return false
        }
      }
    }

    return true
  }

  /** Starts the placement of a finished building by the player. */
  Manual_Place(builder: BuildingClass | null, object: BuildingClass | null): boolean {
    if (this === G.PlayerPtr && Map.PendingObject === null && builder !== null && object !== null) {
      /*
      **	Ensures that object selection doesn't remain when
      **	building placement takes place.
      */
      Unselect_All()

      Map.Repair_Mode_Control(0)
      Map.Sell_Mode_Control(0)

      Map.PendingObject = BuildingTypes.Raw_Ptr(object.Class)
      Map.PendingObjectPtr = object
      Map.PendingHouse = this.As_HousesType()

      Map.Set_Cursor_Shape(object.Occupy_List(true))
      Map.Set_Cursor_Pos(Coord_Cell(builder.Coord))
      builder.Mark(MARK_CHANGE)
      return true
    }
    return false
  }

  /** Removes this house and all its objects from the game. */
  Clobber_All(): void {
    for (let i = 0; i < Aircraft.Count(); i++) {
      if (Aircraft.Ptr(i).House === this.ID) {
        Aircraft.Ptr(i).Delete()
        i--
      }
    }
    for (let i = 0; i < Units.Count(); i++) {
      if (Units.Ptr(i).House === this.ID) {
        Units.Ptr(i).Delete()
        i--
      }
    }
    for (let i = 0; i < Vessels.Count(); i++) {
      if (Vessels.Ptr(i).House === this.ID) {
        Vessels.Ptr(i).Delete()
        i--
      }
    }
    for (let i = 0; i < Infantry.Count(); i++) {
      if (Infantry.Ptr(i).House === this.ID) {
        Infantry.Ptr(i).Delete()
        i--
      }
    }
    for (let i = 0; i < Buildings.Count(); i++) {
      if (Buildings.Ptr(i).House === this.ID) {
        Buildings.Ptr(i).Delete()
        i--
      }
    }
    for (let i = 0; i < TeamTypes.Count(); i++) {
      if (TeamTypes.Ptr(i).House === this.As_HousesType()) {
        TeamTypes.Ptr(i).Delete()
        i--
      }
    }
    for (let i = 0; i < Triggers.Count(); i++) {
      if (TriggerTypes.Raw_Ptr(Triggers.Ptr(i).Class).House === this.As_HousesType()) {
        Triggers.Ptr(i).Delete()
        i--
      }
    }
    for (let i = 0; i < TriggerTypes.Count(); i++) {
      if (TriggerTypes.Ptr(i).House === this.As_HousesType()) {
        TriggerTypes.Ptr(i).Delete()
        i--
      }
    }

    this.Delete()
  }

  Detach_Target_Bool(target: number, _all: boolean): void {
    if (this.ToCapture === target) {
      this.ToCapture = TARGET_NONE
    }

    if (Is_Target_Trigger(target)) {
      const triggers = HouseTriggers[this.ID]!
      const index = triggers.indexOf(As_Trigger(target)!)
      if (index !== -1) triggers.splice(index, 1)
    }
  }

  Does_Enemy_Building_Exist(btype: StructType): boolean {
    const bflag = 1 << btype
    for (let index: HousesType = HOUSE_FIRST; index < HOUSE_COUNT; index++) {
      const house = HouseClass.As_Pointer(index)

      if (house !== null && !this.Is_Ally_House(house) && (house.ActiveBScan & bflag) !== 0) {
        return true
      }
    }
    return false
  }

  /** What the computer wants to build next in a factory of this kind. Dogs come out of a kennel and nothing else does. */
  Suggest_New_Object(objecttype: RTTIType, kennel = false): TechnoTypeClass | null {
    switch (objecttype) {
      case RTTI_AIRCRAFT:
      case RTTI_AIRCRAFTTYPE:
        if (this.BuildAircraft !== AIRCRAFT_NONE) {
          return AircraftTypeClass.As_Reference(this.BuildAircraft)
        }
        return null

      case RTTI_VESSEL:
      case RTTI_VESSELTYPE:
        if (this.BuildVessel !== VESSEL_NONE) {
          return VesselTypeClass.As_Reference(this.BuildVessel)
        }
        return null

      case RTTI_UNIT:
      case RTTI_UNITTYPE:
        if (this.BuildUnit !== UNIT_NONE) {
          return UnitTypeClass.As_Reference(this.BuildUnit)
        }
        return null

      case RTTI_INFANTRY:
      case RTTI_INFANTRYTYPE:
        if (this.BuildInfantry !== INFANTRY_NONE) {
          if (kennel && this.BuildInfantry !== INFANTRY_DOG) return null
          if (!kennel && this.BuildInfantry === INFANTRY_DOG) return null
          return InfantryTypeClass.As_Reference(this.BuildInfantry)
        }
        return null

      case RTTI_BUILDING:
      case RTTI_BUILDINGTYPE:
        if (this.BuildStructure !== STRUCT_NONE) {
          return BuildingTypeClass.As_Reference(this.BuildStructure)
        }
        return null
    }
    return null
  }

  Flag_Remove(target: number, set_home = false): boolean {
    let rc = false // The original leaves it open for a cell that is not on the map.

    if (Target_Legal(target)) {
      /*
      **	Remove the flag from a unit
      */
      const object = As_Unit(target)
      if (object !== null) {
        rc = object.Flag_Remove()
        if (rc && this.FlagLocation === target) {
          this.FlagLocation = TARGET_NONE
        }
      } else {
        /*
        **	Remove the flag from a cell
        */
        const cell = As_Cell(target)
        if (Map.In_Radar(cell)) {
          rc = Map.Array[cell]!.Flag_Remove()
          if (rc && this.FlagLocation === target) {
            this.FlagLocation = TARGET_NONE
          }
        }
      }

      /*
      **	Handle the flag home cell:
      **	If 'set_home' is set, clear the home value & the cell's overlay
      */
      if (set_home) {
        if (this.FlagHome !== 0) {
          Map.Array[this.FlagHome]!.Overlay = OVERLAY_NONE
          Map.Flag_Cell(this.FlagHome)
          this.FlagHome = 0
        }
      }

      return rc
    }
    return false
  }

  Flag_Attach_Cell_Bool(cell: CELL, set_home = false): boolean {
    /*
    **	Randomly decide if we're going to search cells clockwise or counter-
    **	clockwise
    */
    Percent_Chance(50) // Nothing reads the answer any more, but the number is drawn.

    /*
    **	Only continue if this cell is a legal placement cell.
    */
    if (Map.In_Radar(cell)) {
      /*
      **	If the flag already exists, then it must be removed from the object
      **	it is attached to.
      */
      this.Flag_Remove(this.FlagLocation, set_home)

      /*
      **	Attach the flag to the cell specified. If it can't be placed, then pick
      **	a nearby cell where it can be placed.
      */
      let newcell = cell
      let rc = Map.Array[newcell]!.Flag_Place(this.As_HousesType())
      if (!rc) {
        newcell = Map.Nearby_Location(cell, SPEED_TRACK)
        if (newcell !== 0) {
          rc = Map.Array[newcell]!.Flag_Place(this.As_HousesType())
        }
      }

      /*
      **	If we've found a spot for the flag, place the flag at the new cell.
      **	if 'set_home' is set, OR this house has no current flag home cell,
      **	mark that cell as this house's flag home cell.
      */
      if (rc) {
        this.FlagLocation = As_Target_Cell(newcell)

        if (set_home || this.FlagHome === 0) {
          Map.Array[newcell]!.Overlay = OVERLAY_FLAG_SPOT
          Map.Array[newcell]!.OverlayData = 0
          Map.Array[newcell]!.Recalc_Attributes()
          this.FlagHome = newcell
        }
      }

      return rc
    }
    return false
  }

  Flag_Attach_Unit_Bool(object: UnitClass | null, set_home = false): boolean {
    if (object !== null && !object.IsInLimbo) {
      this.Flag_Remove(this.FlagLocation, set_home)

      /*
      **	Attach the flag to the object.
      */
      object.Flag_Attach_Housestype(this.As_HousesType())
      this.FlagLocation = object.As_Target()
      return true
    }
    return false
  }

  /** In a game of several players: everything that this house had is destroyed. */
  MPlayer_Defeated(): void {
    /*
    **	Set the defeat flag for this house
    */
    this.IsDefeated = true

    /*
    **	If this is a computer controlled house, then all computer controlled
    **	houses become paranoid.
    */
    if (this.IQ === Rule.MaxIQ && !this.IsHuman && Rule.IsComputerParanoid) {
      HouseClass.Computer_Paranoid()
    }

    /*
    **	Remove this house's flag & flag home cell
    */
    if (Special.IsCaptureTheFlag) {
      if (this.FlagLocation) {
        this.Flag_Remove(this.FlagLocation, true)
      } else {
        if (this.FlagHome !== 0) {
          this.Flag_Remove(this.FlagHome, true) // An error of the original: a cell in place of a target.
        }
      }
    }

    /*
    **	If this is me:
    **	- Set MPlayerObiWan, so I can only send messages to all players, and
    **	  not just one (so I can't be obnoxiously omnipotent)
    **	- Reveal the map
    **	- Add my defeat message
    */
    const timeout = Int_Times_Fixed(TICKS_PER_MINUTE, Rule.MessageDelay)
    if (G.PlayerPtr === this) {
      Session.ObiWan = 1
      G.Debug_Unshroud = true
      Map.Flag_To_Redraw(true) // The C++ blackens the hidden page before.

      /*
      **	Pop up a message showing that I was defeated
      */
      const txt = sprintf(Text_String(TXT_PLAYER_DEFEATED), this.IniName)
      Session.Messages.Add_Message(null, 0, txt, Session.ColorIdx, MESSAGE_STYLE, timeout)
      Map.Flag_To_Redraw(false)
    } else {
      /*
      **	If it wasn't me, find out who was defeated
      */
      if (this.IsHuman) {
        const txt = sprintf(Text_String(TXT_PLAYER_DEFEATED), this.IniName)

        Session.Messages.Add_Message(null, 0, txt, this.RemapColor, MESSAGE_STYLE, timeout)
        Map.Flag_To_Redraw(false) // The C++ also has the menu of options drawn again.
      }
    }

    /*
    **	Find out how many players are left alive.
    */
    let num_alive = 0
    let num_humans = 0
    for (let i = 0; i < Session.MaxPlayers; i++) {
      const hptr = HouseClass.As_Pointer(HOUSE_MULTI1 + i)
      if (hptr !== null && !hptr.IsDefeated) {
        if (hptr.IsHuman) {
          num_humans++
        }
        num_alive++
      }
    }

    /*
    **	If all the houses left alive are allied with each other, then in reality
    **	there's only one player left:
    */
    let all_allies = true
    for (let i = 0; i < Session.MaxPlayers; i++) {
      /*
      **	Get a pointer to this house
      */
      const hptr = HouseClass.As_Pointer(HOUSE_MULTI1 + i)
      if (hptr === null || hptr.IsDefeated) continue

      /*
      **	Loop through all houses; if there's one left alive that this house
      **	isn't allied with, then all_allies will be false
      */
      for (let j = 0; j < Session.MaxPlayers; j++) {
        const hptr2 = HouseClass.As_Pointer(HOUSE_MULTI1 + j)
        if (hptr2 === null) {
          continue
        }

        if (!hptr2.IsDefeated && !hptr.Is_Ally_House(hptr2)) {
          all_allies = false
          break
        }
      }
      if (!all_allies) {
        break
      }
    }

    /*
    **	If all houses left are allies, set 'num_alive' to 1; game over.
    */
    if (all_allies) {
      num_alive = 1
    }

    /*
    **	If there's only one human player left or no humans left, the game is over:
    **	- Determine whether this player wins or loses, based on the state of the
    **	  player's IsDefeated flag
    **	- Find all players' indices in the Session.Score array
    **	- Tally up scores for this game
    */
    if (num_alive === 1 || num_humans === 0) {
      if (G.PlayerPtr!.IsDefeated) {
        G.PlayerLoses = true
      } else {
        G.PlayerWins = true
      }

      /*
      ** Add up the scores
      */
      this.Tally_Score()

      // The C++ closes the connections of a game over the network here.
    }

    // The C++ draws the map here, so that the messages can be seen before the game ends.
  }

  /** When the game is over, everyone gets a score. */
  Tally_Score(): void {
    /*
    ** Loop through all houses, tallying up each player's score
    */
    for (let house: HousesType = HOUSE_FIRST; house < HOUSE_COUNT; house++) {
      const hptr = HouseClass.As_Pointer(house)
      /*
      ** Skip this house if it's not human.
      */
      if (hptr === null || !hptr.IsHuman) {
        continue
      }
      /*
      ** Now find out where this player is in the score array
      */
      let score_index = -1
      for (let i = 0; i < Session.NumScores; i++) {
        if (hptr.IniName.toUpperCase() === Session.Score[i]!.Name.toUpperCase()) {
          score_index = i
          break
        }
      }

      /*
      **	If the index is still -1, the name wasn't found; add a new entry.
      */
      if (score_index === -1) {
        /*
        ** Just add this player to the end of the array, if there's room
        */
        if (Session.NumScores < MAX_MULTI_NAMES) {
          score_index = Session.NumScores
          Session.NumScores++
        } else {
          /*
          ** If there's not room, we have to remove somebody.
          **	For each player in the scores array, count the # of '-1' entries
          **	from this game backwards; the one with the most is the one that
          **	hasn't played the longest; replace him with this new guy.
          */
          let max_index = 0
          let max_count = 0
          for (let j = 0; j < Session.NumScores; j++) {
            let count = 0
            // An error of the original: it starts at the number of names, behind the last game, and finds no -1 there. So the first one always goes.
            for (let k = Session.NumScores - 1; k >= 0; k--) {
              if (Session.Score[j]!.Kills[k] === -1) {
                count++
              } else {
                break
              }
            }
            if (count > max_count) {
              max_count = count
              max_index = j
            }
          }
          score_index = max_index
        }

        /*
        **	Initialize this new score entry
        */
        Session.Score[score_index]!.Wins = 0
        Session.Score[score_index]!.Name = hptr.IniName
        for (let j = 0; j < MAX_MULTI_GAMES; j++) Session.Score[score_index]!.Kills[j] = -1
      }

      const score = Session.Score[score_index]!
      /*
      **	Init this player's Kills to 0 (-1 means he didn't play this round;
      **	0 means he played but got no kills).
      */
      score.Kills[Session.CurGame] = 0

      /*
      **	Init this player's color to his last-used color index
      */
      score.Color = hptr.RemapColor

      /*
      **	If this house was undefeated, it must have been the winner.
      ** (If no human houses are undefeated, the computer won.)
      */
      if (!hptr.IsDefeated) {
        score.Wins++
        Session.Winner = score_index
      }

      /*
      **	Tally up all kills for this player
      */
      for (let house2: HousesType = HOUSE_FIRST; house2 < HOUSE_COUNT; house2++) {
        score.Kills[Session.CurGame]! += hptr.UnitsKilled[house2]!
        score.Kills[Session.CurGame]! += hptr.BuildingsKilled[house2]!
      }
    }
  }

  /** Blows up everything of this house. Fun! */
  Blowup_All(): void {
    /*
    **	Find everything owned by this house & blast it with a huge amount of damage
    **	at zero range.  Do units before infantry, so the units' drivers are killed
    **	too.  Using Explosion_Damage is like dropping a big bomb right on the
    **	object; it will also damage anything around it.
    */
    for (let i = 0; i < Units.Count(); i++) {
      if (Units.Ptr(i).House === this.ID && !Units.Ptr(i).IsInLimbo) {
        const uptr = Units.Ptr(i)

        /*
        **	Some units can't be killed with one shot, so keep damaging them until
        **	they're gone.  The unit will destroy itself, and put an infantry in
        **	its place.  When the unit destroys itself, decrement 'i' since
        **	its pointer will be removed from the active pointer list.
        */
        let count = 0
        while (Units.Ptr(i) === uptr && uptr.Strength) {
          const damage = { Value: uptr.Strength }
          uptr.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_HE, null, true)
          count++
          if (count > 5 && uptr.IsActive) {
            uptr.Delete()
            break
          }
        }
        i--
      }
    }

    /*
    **	Destroy all aircraft owned by this house.
    */
    for (let i = 0; i < Aircraft.Count(); i++) {
      if (Aircraft.Ptr(i).House === this.ID && !Aircraft.Ptr(i).IsInLimbo) {
        const aptr = Aircraft.Ptr(i)

        const damage = { Value: aptr.Strength }
        aptr.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_HE, null, true)
        if (!aptr.IsActive) {
          i--
        }
      }
    }

    /*
    **	Destroy all vessels owned by this house.
    */
    for (let i = 0; i < Vessels.Count(); i++) {
      if (Vessels.Ptr(i).House === this.ID && !Vessels.Ptr(i).IsInLimbo) {
        const vptr = Vessels.Ptr(i)

        const damage = { Value: vptr.Strength }
        vptr.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_HE, null, true)
        if (!vptr.IsActive) {
          i--
        }
      }
    }

    /*
    **	Buildings don't delete themselves when they die; they shake the screen
    **	and begin a countdown, so don't decrement 'i' when it's destroyed.
    */
    for (let i = 0; i < Buildings.Count(); i++) {
      if (Buildings.Ptr(i).House === this.ID && !Buildings.Ptr(i).IsInLimbo) {
        const bptr = Buildings.Ptr(i)

        let count = 0
        while (Buildings.Ptr(i) === bptr && bptr.Strength) {
          const damage = { Value: bptr.Strength }
          bptr.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, WARHEAD_HE, null, true)
          count++
          if (count > 5) {
            bptr.Delete()
            break
          }
        }
      }
    }

    /*
    **	Infantry don't delete themselves when they die; they go into a death-
    **	animation sequence, so there's no need to decrement 'i' when they die.
    **	Infantry should die by different types of warheads, so their death
    **	anims aren't all synchronized.
    */
    for (let i = 0; i < Infantry.Count(); i++) {
      if (Infantry.Ptr(i).House === this.ID && !Infantry.Ptr(i).IsInLimbo) {
        const iptr = Infantry.Ptr(i)

        let count = 0
        while (Infantry.Ptr(i) === iptr && iptr.Strength) {
          const damage = { Value: iptr.Strength }
          const warhead = Random_Pick(WARHEAD_SA, WARHEAD_FIRE)
          iptr.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, 0, warhead, null, true)

          count++
          if (count > 5) {
            iptr.Delete()
            break
          }
        }
      }
    }
  }

  Flag_To_Die(): boolean {
    if (!this.IsToWin && !this.IsToDie && !this.IsToLose) {
      this.IsToDie = true
      this.BorrowedTime.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.SavourDelay))
    }
    return this.IsToDie
  }

  Flag_To_Win(): boolean {
    if (!this.IsToWin && !this.IsToDie && !this.IsToLose) {
      this.IsToWin = true
      this.BorrowedTime.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.SavourDelay))
    }
    return this.IsToWin
  }

  Flag_To_Lose(): boolean {
    this.IsToWin = false
    if (!this.IsToDie && !this.IsToLose) {
      this.IsToLose = true
      this.BorrowedTime.Set(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.SavourDelay))
    }
    return this.IsToLose
  }

  Init_Data(color: PlayerColorType, house: HousesType, credits: number): void {
    this.Credits = this.Control.InitialCredits = credits
    this.RemapColor = color
    this.ActLike = house
  }

  /** Power as a part of what is needed, at most 1. */
  Power_Fraction(): fixed {
    if (this.Power >= this.Drain || this.Drain === 0) return fixed(1)

    if (this.Power) {
      return fixed(this.Power, this.Drain)
    }
    return 0
  }

  Sell_Wall(cell: CELL): void {
    if (cell !== 0) {
      const cellptr = Map.Array[cell]!
      const overlay = cellptr.Overlay

      if (overlay !== OVERLAY_NONE && cellptr.Owner === this.As_HousesType()) {
        const optr = OverlayTypeClass.As_Reference(overlay)

        if (optr.IsWall) {
          let btype: BuildingTypeClass | null = null
          switch (overlay) {
            case OVERLAY_SANDBAG_WALL:
              btype = BuildingTypeClass.As_Reference(STRUCT_SANDBAG_WALL)
              break

            case OVERLAY_CYCLONE_WALL:
              btype = BuildingTypeClass.As_Reference(STRUCT_CYCLONE_WALL)
              break

            case OVERLAY_BRICK_WALL:
              btype = BuildingTypeClass.As_Reference(STRUCT_BRICK_WALL)
              break

            case OVERLAY_BARBWIRE_WALL:
              btype = BuildingTypeClass.As_Reference(STRUCT_BARBWIRE_WALL)
              break

            case OVERLAY_WOOD_WALL:
              btype = BuildingTypeClass.As_Reference(STRUCT_WOOD_WALL)
              break

            case OVERLAY_FENCE:
              btype = BuildingTypeClass.As_Reference(STRUCT_FENCE)
              break

            default:
              break
          }
          if (btype !== null && !btype.IsUnsellable) {
            if (G.PlayerPtr === this) {
              Sound_Effect(VOC_CASHTURN)
            }

            this.Refund_Money(Int_Times_Fixed(btype.Raw_Cost(), Rule.RefundPercent))
            cellptr.Overlay = OVERLAY_NONE
            cellptr.OverlayData = 0
            cellptr.Owner = HOUSE_NONE
            cellptr.Wall_Update()
            cellptr.Recalc_Attributes()
            cellptr.Redraw_Objects()
            Map.Radar_Pixel(cell)
            Detach_This_From_All(As_Target_Cell(cell), true)

            if (optr.IsCrushable) {
              Map.Zone_Reset(MZONEF_NORMAL)
            } else {
              Map.Zone_Reset(MZONEF_CRUSHER | MZONEF_NORMAL)
            }
          }
        }
      }
    }
  }

  Suggest_New_Building(): BuildingTypeClass | null {
    if (this.BuildStructure !== STRUCT_NONE) {
      return BuildingTypeClass.As_Reference(this.BuildStructure)
    }
    return null
  }

  Find_Building(type: StructType, zone: ZoneType = ZONE_NONE): BuildingClass | null {
    /*
    **	Only scan if we KNOW there is at least one building of the type
    **	requested.
    */
    if (this.BQuantity[type]! > 0) {
      /*
      **	Search for a suitable launch site for this missile.
      */
      for (let index = 0; index < Buildings.Count(); index++) {
        const b = Buildings.Ptr(index)
        if (!b.IsInLimbo && b.House === this.ID && BuildingTypes.Raw_Ptr(b.Class).Type === type) {
          if (zone === ZONE_NONE || this.Which_Zone_Object(b) === zone) {
            return b
          }
        }
      }
    }
    return null
  }

  /** Where the computer places a building: a coordinate, or 0 for nowhere. */
  Find_Build_Location(building: BuildingClass): COORDINATE {
    const zonerating = new Int32Array(ZONE_COUNT)
    let AntiAir = 0 // Average air defense for the base.
    let AntiArmor = 0 // Average armor defense for the base.
    let AntiInfantry = 0 // Average infantry defense for the base.
    const antiair = building.Anti_Air()
    const antiarmor = building.Anti_Armor()
    const antiinfantry = building.Anti_Infantry()

    // The C++ notes here that combat buildings should not stand side by side, and never asks for it.

    /*
    **	Determine the average zone strengths for the base. This value is
    **	used to determine what zones are considered under or over strength.
    */
    for (let z: ZoneType = ZONE_NORTH; z < ZONE_COUNT; z++) {
      AntiAir += this.ZoneInfo[z]!.AirDefense
      AntiArmor += this.ZoneInfo[z]!.ArmorDefense
      AntiInfantry += this.ZoneInfo[z]!.InfantryDefense
    }
    AntiAir = (AntiAir / (ZONE_COUNT - ZONE_NORTH)) | 0
    AntiArmor = (AntiArmor / (ZONE_COUNT - ZONE_NORTH)) | 0
    AntiInfantry = (AntiInfantry / (ZONE_COUNT - ZONE_NORTH)) | 0

    /*
    **	Give each zone a rating for value. The higher the value the more desirable
    **	to place the specified building in that zone. Factor the average value of
    **	zone defense such that more weight is given to zones that are very under
    **	defended.
    */
    for (let z: ZoneType = ZONE_FIRST; z < ZONE_COUNT; z++) {
      let diff = AntiAir - this.ZoneInfo[z]!.AirDefense
      if (z === ZONE_CORE) diff = (diff / 2) | 0
      if (diff > 0) {
        zonerating[z]! += Math.min(antiair, diff)
      }

      diff = AntiArmor - this.ZoneInfo[z]!.ArmorDefense
      if (z === ZONE_CORE) diff = (diff / 2) | 0
      if (diff > 0) {
        zonerating[z]! += Math.min(antiarmor, diff)
      }

      diff = AntiInfantry - this.ZoneInfo[z]!.InfantryDefense
      if (z === ZONE_CORE) diff = (diff / 2) | 0
      if (diff > 0) {
        zonerating[z]! += Math.min(antiinfantry, diff)
      }
    }

    /*
    **	Now that each zone has been given a desirability rating, find the zone
    **	with the greatest value and try to place the building in that zone.
    */
    let zone: ZoneType = Random_Pick(ZONE_FIRST, ZONE_WEST)
    let largest = 0
    for (let z: ZoneType = ZONE_FIRST; z < ZONE_COUNT; z++) {
      if (zonerating[z]! > largest) {
        zone = z
        largest = zonerating[z]!
      }
    }

    let zcell = this.Find_Cell_In_Zone(building, zone)
    if (zcell) {
      return Cell_Coord(zcell)
    }

    /*
    **	Could not build in preferred zone, so try building in any zone.
    */
    const start = Random_Pick(0, BuildZones.length - 1)
    for (let zz = 0; zz < BuildZones.length; zz++) {
      const tryzone = BuildZones[(zz + start) % BuildZones.length]!
      zcell = this.Find_Cell_In_Zone(building, tryzone)
      if (zcell) return zcell // An error of the original: a cell in place of a coordinate.
    }

    return 0
  }

  /** The middle and the size of the base, and how well its parts are defended. */
  Recalc_Center(): void {
    /*
    **	First presume that there is no base. If there is a base, then these values will be
    **	properly filled in below.
    */
    this.Center = 0
    this.Radius = 0
    for (let zone: ZoneType = ZONE_FIRST; zone < ZONE_COUNT; zone++) {
      this.ZoneInfo[zone]!.AirDefense = 0
      this.ZoneInfo[zone]!.ArmorDefense = 0
      this.ZoneInfo[zone]!.InfantryDefense = 0
    }

    /*
    **	Only process the center base size/position calculation if there are buildings to
    **	consider. When no buildings for this house are present, then no processing need
    **	occur.
    */
    if (this.CurBuildings > 0) {
      let x = 0
      let y = 0
      let count = 0

      for (let index = 0; index < Buildings.Count(); index++) {
        const b = Buildings.Ptr(index)

        if (!b.IsInLimbo && b.House === this.ID && b.Strength > 0) {
          /*
          **	Give more "weight" to buildings that cost more. The presumption is that cheap
          **	buildings don't affect the base disposition as much as the more expensive
          **	buildings do.
          */
          const weight = ((BuildingTypes.Raw_Ptr(b.Class).Cost_Of() / 1000) | 0) + 1
          for (let i = 0; i < weight; i++) {
            x += Coord_X(b.Center_Coord())
            y += Coord_Y(b.Center_Coord())
            count++
          }
        }
      }

      /*
      **	This second check for quantity of buildings is necessary because the first
      **	check against CurBuildings doesn't take into account if the building is in
      **	limbo, but for base calculation, the limbo state disqualifies a building
      **	from being processed. Thus, CurBuildings may indicate a base, but count may
      **	not match.
      */
      if (count > 0) {
        x = (x / count) | 0
        y = (y / count) | 0
        this.Center = XY_Coord(x, y)
      }

      /*
      **	If there were any buildings discovered as legal to consider as part of the base,
      **	then figure out the general average radius of the building disposition as it
      **	relates to the center of the base.
      */
      if (count > 1) {
        let radius = 0

        for (let index = 0; index < Buildings.Count(); index++) {
          const b = Buildings.Ptr(index)

          if (!b.IsInLimbo && b.House === this.ID && b.Strength > 0) {
            radius += Distance(this.Center, b.Center_Coord())
          }
        }
        this.Radius = Math.max((radius / count) | 0, 2 * CELL_LEPTON_W)

        /*
        **	Determine the relative strength of each base defense zone.
        */
        for (let index = 0; index < Buildings.Count(); index++) {
          const b = Buildings.Ptr(index)

          if (!b.IsInLimbo && b.House === this.ID && b.Strength > 0) {
            const z = this.Which_Zone_Object(b)

            if (z !== ZONE_NONE) {
              this.ZoneInfo[z]!.ArmorDefense += b.Anti_Armor()
              this.ZoneInfo[z]!.AirDefense += b.Anti_Air()
              this.ZoneInfo[z]!.InfantryDefense += b.Anti_Infantry()
            }
          }
        }
      } else {
        this.Radius = 0x0200
      }
    }
  }

  /** What the computer thinks about every few seconds. Returns how many ticks until the next time. */
  Expert_AI(): number {
    /*
    **	If the current enemy no longer has a base or is defeated, then don't consider
    **	that house a threat anymore. Clear out the enemy record and then try
    **	to find a new enemy.
    */
    if (this.Enemy !== HOUSE_NONE) {
      const h = HouseClass.As_Pointer(this.Enemy)

      if (h === null || !h.IsActive || h.IsDefeated || this.Is_Ally_House(h) || h.BScan === 0) {
        this.Enemy = HOUSE_NONE
      }
    }

    /*
    **	If there is no enemy assigned to this house, then assign one now. The
    **	enemy that is closest is picked. However, don't pick an enemy if the
    **	base has not been established yet.
    */
    if (this.ActiveBScan && this.Center && this.Attack.Value() === 0) {
      let close = 0
      let enemy: HousesType = HOUSE_NONE
      let maxunit = 0
      let maxinfantry = 0
      let maxvessel = 0
      let maxaircraft = 0
      let maxbuilding = 0
      let enemycount = 0

      for (let house: HousesType = HOUSE_FIRST; house < HOUSE_COUNT; house++) {
        const h = HouseClass.As_Pointer(house)
        if (h !== null && h.IsActive && !h.IsDefeated && !this.Is_Ally_House(h)) {
          /*
          **	Perform a special restriction check to ensure that no enemy is chosen if
          **	there is even one enemy that has not established a base yet. This will
          **	ensure an accurate first pick for enemy since the distance to base
          **	value can be determined.
          */
          if (!h.IsStarted) {
            enemy = HOUSE_NONE
            break
          }

          /*
          **	Keep track of the number of buildings and units owned by the
          **	enemy. This is used to bring up the maximum allowed to match.
          */
          maxunit = (maxunit + h.CurUnits) | 0
          maxbuilding = (maxbuilding + h.CurBuildings) | 0
          maxinfantry = (maxinfantry + h.CurInfantry) | 0
          maxvessel = (maxvessel + h.CurVessels) | 0
          maxaircraft = (maxaircraft + h.CurAircraft) | 0
          enemycount++

          /*
          **	Determine a priority value based on distance to the center of the
          **	candidate base. The higher the value, the better the candidate house
          **	is to becoming the preferred enemy for this house.
          */
          let value = MAP_CELL_W * 2 - Distance(this.Center, h.Center)
          value *= 2

          /*
          **	In addition to distance, record the number of kills directed
          **	against this house. The enemy that does more damage might be
          **	considered a greater threat.
          */
          value = (value + h.BuildingsKilled[this.As_HousesType()]! * 5) | 0
          value = (value + h.UnitsKilled[this.As_HousesType()]!) | 0

          /*
          **	Factor in the relative sizes of the bases. An enemy that has a
          **	larger base will be considered a bigger threat. Conversely, a
          **	smaller base is considered a lesser threat.
          */
          value = (value + (h.CurUnits - this.CurUnits)) | 0
          value = (value + (h.CurBuildings - this.CurBuildings)) | 0
          // An error of the original: the difference is unsigned. A house with less infantry than this one gets about 2^30 more.
          value = (value + Math.floor(((h.CurInfantry - this.CurInfantry) >>> 0) / 4)) | 0

          /*
          **	Whoever last attacked is given a little more priority as
          **	a potential designated enemy.
          */
          if (house === this.LAEnemy) {
            value = (value + 100) | 0
          }

          /*
          **	Compare the calculated value for this candidate house and if it is
          **	greater than the previously recorded maximum, record this house as
          **	the prime candidate for enemy.
          */
          if (value > close) {
            enemy = house
            close = value
          }
        }
      }

      /*
      **	Record this closest enemy base as the first enemy to attack.
      */
      this.Enemy = enemy

      /*
      **	Up the maximum allowed units and buildings to match a rough average
      **	of what the enemies are allowed.
      */
      if (enemycount) {
        maxunit = (maxunit / enemycount) | 0
        maxbuilding = (maxbuilding / enemycount) | 0
        maxinfantry = (maxinfantry / enemycount) | 0
        maxvessel = (maxvessel / enemycount) | 0
        maxaircraft = (maxaircraft / enemycount) | 0
      }

      const control = this.Control
      if (control.MaxBuilding >>> 0 < (maxbuilding + 10) >>> 0) {
        control.MaxBuilding = (maxbuilding + 10) >>> 0
      }
      if (control.MaxUnit >>> 0 < (maxunit + 10) >>> 0) {
        control.MaxUnit = (maxunit + 10) >>> 0
      }
      if (control.MaxInfantry >>> 0 < (maxinfantry + 10) >>> 0) {
        control.MaxInfantry = (maxinfantry + 10) >>> 0
      }
      if (control.MaxVessel >>> 0 < (maxvessel + 10) >>> 0) {
        control.MaxVessel = (maxvessel + 10) >>> 0
      }
      if (control.MaxAircraft >>> 0 < (maxaircraft + 10) >>> 0) {
        control.MaxAircraft = (maxaircraft + 10) >>> 0
      }
    }

    /*
    **	House state transition check occurs here. Transitions that occur here are ones
    **	that relate to general base condition rather than specific combat events.
    **	Typically, this is limited to transitions between normal buildup mode and
    **	broke mode.
    */
    if (this.State === STATE_ENDGAME) {
      this.Fire_Sale()
      this.Do_All_To_Hunt()
    } else {
      if (this.State === STATE_BUILDUP) {
        if (this.Available_Money() < 25) {
          this.State = STATE_BROKE
        }
      }
      if (this.State === STATE_BROKE) {
        if (this.Available_Money() >= 25) {
          this.State = STATE_BUILDUP
        }
      }
      if (this.State === STATE_ATTACKED && this.LATime + TICKS_PER_MINUTE < Frame) {
        this.State = STATE_BUILDUP
      }
      if (this.State !== STATE_ATTACKED && this.LATime + TICKS_PER_MINUTE > Frame) {
        this.State = STATE_ATTACKED
      }
    }

    /*
    **	Records the urgency of all actions possible.
    */
    const urgency = new Int32Array(STRATEGY_COUNT)

    for (let strat: StrategyType = STRATEGY_FIRST; strat < STRATEGY_COUNT; strat++) {
      urgency[strat] = URGENCY_NONE

      switch (strat) {
        case STRATEGY_BUILD_POWER:
          urgency[strat] = this.Check_Build_Power()
          break

        case STRATEGY_BUILD_DEFENSE:
          urgency[strat] = this.Check_Build_Defense()
          break

        case STRATEGY_BUILD_INCOME:
          urgency[strat] = this.Check_Build_Income()
          break

        case STRATEGY_FIRE_SALE:
          urgency[strat] = this.Check_Fire_Sale()
          break

        case STRATEGY_BUILD_ENGINEER:
          urgency[strat] = this.Check_Build_Engineer()
          break

        case STRATEGY_BUILD_OFFENSE:
          urgency[strat] = this.Check_Build_Offense()
          break

        case STRATEGY_RAISE_MONEY:
          urgency[strat] = this.Check_Raise_Money()
          break

        case STRATEGY_RAISE_POWER:
          urgency[strat] = this.Check_Raise_Power()
          break

        case STRATEGY_LOWER_POWER:
          urgency[strat] = this.Check_Lower_Power()
          break

        case STRATEGY_ATTACK:
          urgency[strat] = this.Check_Attack()
          break

        default:
          urgency[strat] = URGENCY_NONE
          break
      }
    }

    /*
    **	Performs the action required for each of the strategies that share
    **	the most urgent category. The comment in the C++ says that it stops when an action of
    **	the highest urgency was done. It does not: it goes on through all urgencies.
    */
    for (let u: UrgencyType = URGENCY_CRITICAL; u >= URGENCY_LOW; u--) {
      for (let strat: StrategyType = STRATEGY_FIRST; strat < STRATEGY_COUNT; strat++) {
        if (urgency[strat] === u) {
          switch (strat) {
            case STRATEGY_BUILD_POWER:
              this.AI_Build_Power(u)
              break

            case STRATEGY_BUILD_DEFENSE:
              this.AI_Build_Defense(u)
              break

            case STRATEGY_BUILD_INCOME:
              this.AI_Build_Income(u)
              break

            case STRATEGY_FIRE_SALE:
              this.AI_Fire_Sale(u)
              break

            case STRATEGY_BUILD_ENGINEER:
              this.AI_Build_Engineer(u)
              break

            case STRATEGY_BUILD_OFFENSE:
              this.AI_Build_Offense(u)
              break

            case STRATEGY_RAISE_MONEY:
              this.AI_Raise_Money(u)
              break

            case STRATEGY_RAISE_POWER:
              this.AI_Raise_Power(u)
              break

            case STRATEGY_LOWER_POWER:
              this.AI_Lower_Power(u)
              break

            case STRATEGY_ATTACK:
              this.AI_Attack(u)
              break

            default:
              break
          }
        }
      }
    }

    return TICKS_PER_SECOND * 5 + Random_Pick(1, (TICKS_PER_SECOND / 2) | 0)
  }

  Check_Build_Power(): UrgencyType {
    const frac = this.Power_Fraction()
    let urgency: UrgencyType = URGENCY_NONE

    if (frac < fixed(1) && this.Can_Make_Money()) {
      urgency = URGENCY_LOW

      /*
      **	Very low power condition is considered a higher priority.
      */
      if (frac < _3_4) urgency = URGENCY_MEDIUM

      /*
      **	When under attack and there is a need for power in defense,
      **	then consider power building a higher priority.
      */
      if (this.State === STATE_THREATENED || this.State === STATE_ATTACKED) {
        // An error of the original: `|` in place of `&`, so this is always so.
        if (this.BScan | STRUCTF_CHRONOSPHERE) {
          urgency = URGENCY_HIGH
        }
      }
    }
    return urgency
  }

  Check_Build_Defense(): UrgencyType {
    return URGENCY_NONE
  }

  Check_Build_Offense(): UrgencyType {
    return URGENCY_NONE
  }

  Check_Attack(): UrgencyType {
    if (Frame > TICKS_PER_MINUTE && this.Attack.Value() === 0) {
      if (this.State === STATE_ATTACKED) {
        return URGENCY_LOW
      }
      return URGENCY_CRITICAL
    }
    return URGENCY_NONE
  }

  Check_Build_Income(): UrgencyType {
    return URGENCY_NONE
  }

  Check_Fire_Sale(): UrgencyType {
    /*
    **	If there are no more factories at all, then sell everything off because the game
    **	is basically over at this point.
    */
    if (this.State !== STATE_ATTACKED && this.CurBuildings && !(this.ActiveBScan & (STRUCTF_TENT | STRUCTF_BARRACKS | STRUCTF_CONST | STRUCTF_AIRSTRIP | STRUCTF_WEAP | STRUCTF_HELIPAD))) {
      return URGENCY_CRITICAL
    }
    return URGENCY_NONE
  }

  Check_Build_Engineer(): UrgencyType {
    return URGENCY_NONE
  }

  /** Whether money is so low that something must be sold. */
  Check_Raise_Money(): UrgencyType {
    let urgency: UrgencyType = URGENCY_NONE
    if (this.Available_Money() < 100) {
      urgency = URGENCY_LOW
    }
    if (this.Available_Money() < 2000 && !this.Can_Make_Money()) {
      urgency++
    }

    return urgency
  }

  /** Whether there is so much power that a plant can be sold. */
  Check_Lower_Power(): UrgencyType {
    if (this.Power > this.Drain + 300) {
      return URGENCY_LOW
    }
    return URGENCY_NONE
  }

  /** Whether power is so low that what needs it must be sold. */
  Check_Raise_Power(): UrgencyType {
    let urgency: UrgencyType = URGENCY_NONE

    if (this.Power_Fraction() < Rule.PowerEmergencyFraction && this.Power < this.Drain - 400) {
      urgency = URGENCY_MEDIUM
      if (this.State === STATE_ATTACKED) {
        urgency++
      }
    }
    return urgency
  }

  /** Sends the units out to hunt, or has them change their places in the base. */
  AI_Attack(_urgency: UrgencyType): boolean {
    const shuffle = !((Frame > TICKS_PER_MINUTE && !this.CurBuildings) || Percent_Chance(33))
    const forced = this.CurBuildings === 0
    for (let index = 0; index < Aircraft.Count(); index++) {
      const a = Aircraft.Ptr(index)

      if (!a.IsInLimbo && a.House === this.ID && a.Strength > 0) {
        if (!shuffle && a.Is_Weapon_Equipped() && (forced || Percent_Chance(75))) {
          a.Assign_Mission(MISSION_HUNT)
        }
      }
    }
    for (let index = 0; index < Units.Count(); index++) {
      const u = Units.Ptr(index)

      if (!u.IsInLimbo && u.House === this.ID && u.Strength > 0) {
        if (!shuffle && u.Is_Weapon_Equipped() && (forced || Percent_Chance(75))) {
          u.Assign_Mission(MISSION_HUNT)
        } else {
          /*
          **	If this unit is guarding the base, then cause it to shuffle
          **	location instead.
          */
          if (Percent_Chance(20) && u.Mission === MISSION_GUARD_AREA && this.Which_Zone_Object(u) !== ZONE_NONE) {
            u.ArchiveTarget = As_Target_Cell(this.Where_To_Go(u))
          }
        }
      }
    }
    for (let index = 0; index < Infantry.Count(); index++) {
      const i = Infantry.Ptr(index)

      if (!i.IsInLimbo && i.House === this.ID && i.Strength > 0) {
        if (!shuffle && (i.Is_Weapon_Equipped() || InfantryTypes.Raw_Ptr(i.Class).Type === INFANTRY_RENOVATOR) && (forced || Percent_Chance(75))) {
          i.Assign_Mission(MISSION_HUNT)
        } else {
          /*
          **	If this soldier is guarding the base, then cause it to shuffle
          **	location instead.
          */
          if (Percent_Chance(20) && i.Mission === MISSION_GUARD_AREA && this.Which_Zone_Object(i) !== ZONE_NONE) {
            i.ArchiveTarget = As_Target_Cell(this.Where_To_Go(i))
          }
        }
      }
    }
    this.Attack.Set(Int_Times_Fixed(Random_Pick(TICKS_PER_MINUTE / 2, TICKS_PER_MINUTE * 2), Rule.AttackInterval))
    return true
  }

  AI_Build_Power(_urgency: UrgencyType): boolean {
    return false
  }

  AI_Build_Defense(_urgency: UrgencyType): boolean {
    return false
  }

  AI_Build_Offense(_urgency: UrgencyType): boolean {
    return false
  }

  AI_Build_Income(_urgency: UrgencyType): boolean {
    return false
  }

  AI_Fire_Sale(urgency: UrgencyType): boolean {
    if (this.CurBuildings && urgency === URGENCY_CRITICAL) {
      this.Fire_Sale()
      this.Do_All_To_Hunt()
      return true
    }
    return false
  }

  AI_Build_Engineer(_urgency: UrgencyType): boolean {
    return false
  }

  AI_Lower_Power(_urgency: UrgencyType): boolean {
    let b = this.Find_Building(STRUCT_POWER)
    if (b !== null) {
      b.Sell_Back(1)
      return true
    }

    b = this.Find_Building(STRUCT_ADVANCED_POWER)
    if (b !== null) {
      b.Sell_Back(1)
      return true
    }

    return false
  }

  AI_Raise_Power(urgency: UrgencyType): boolean {
    /*
    **	Find a structure to sell and then sell it. Bail from further scanning until
    **	the next time.
    */
    for (const type of SellForPower) {
      if (urgency >= type.Urgency) {
        const b = this.Find_Building(type.Structure)
        if (b !== null) {
          b.Sell_Back(1)
          return true
        }
      }
    }
    return false
  }

  AI_Raise_Money(urgency: UrgencyType): boolean {
    /*
    **	Find a structure to sell and then sell it. Bail from further scanning until
    **	the next time.
    */
    for (const type of SellForMoney) {
      if (urgency >= type.Urgency) {
        const b = this.Find_Building(type.Structure)
        if (b !== null) {
          b.Sell_Back(1)
          return true
        }
      }
    }
    return false
  }

  /** Decides which building comes next, unless one is chosen already. */
  AI_Building(): number {
    if (this.BuildStructure !== STRUCT_NONE) return TICKS_PER_SECOND

    if (Session.Type === GAME_NORMAL && Base.House === this.As_HousesType()) {
      const node = Base.Next_Buildable()
      if (node !== null) {
        this.BuildStructure = node.Type
      }
    }

    if (this.IsBaseBuilding) {
      // The C++ works out here how big the base should be at most, and does not use it.

      const BuildChoice = HouseClass.BuildChoice
      BuildChoice.Free_All()
      const money = this.Available_Money()
      const hasincome = this.BQuantity[STRUCT_REFINERY]! > 0 && !this.IsTiberiumShort && this.UQuantity[UNIT_HARVESTER]! > 0
      let b: BuildingTypeClass
      let enemy: HouseClass | null = null
      if (this.Enemy !== HOUSE_NONE) {
        enemy = HouseClass.As_Pointer(this.Enemy)
      }

      /** C++ `choiceptr = BuildChoice.Alloc()` and `*choiceptr = BuildChoiceClass(urgency, type->Type)`. */
      const choose = (urgency: UrgencyType, type: BuildingTypeClass): void => {
        const choiceptr = BuildChoice.Allocate()
        if (choiceptr !== null) {
          choiceptr.Urgency = urgency
          choiceptr.Structure = type.Type
        }
      }

      /*
      **	Try to build a power plant if there is insufficient power and there is enough
      **	money available.
      */
      b = BuildingTypeClass.As_Reference(STRUCT_ADVANCED_POWER)
      if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && this.Power <= this.Drain + Rule.PowerSurplus && b.Cost_Of() < money) {
        choose(this.BQuantity[STRUCT_REFINERY] === 0 ? URGENCY_LOW : URGENCY_MEDIUM, b)
      } else {
        b = BuildingTypeClass.As_Reference(STRUCT_POWER)
        if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && this.Power <= this.Drain + Rule.PowerSurplus && b.Cost_Of() < money) {
          choose(this.BQuantity[STRUCT_REFINERY] === 0 ? URGENCY_LOW : URGENCY_MEDIUM, b)
        }
      }

      /*
      **	Build a refinery if there isn't one already available.
      */
      let current = this.BQuantity[STRUCT_REFINERY]! >>> 0
      if (!this.IsTiberiumShort && Is_Below(current, Round_Up(Fixed_Times(Rule.RefineryRatio, fixed(this.CurBuildings)))) && current < Rule.RefineryLimit >>> 0) {
        b = BuildingTypeClass.As_Reference(STRUCT_REFINERY)
        if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (money > b.Cost_Of() || hasincome)) {
          choose(this.BQuantity[STRUCT_REFINERY] === 0 ? URGENCY_HIGH : URGENCY_MEDIUM, b)
        }
      }

      /*
      **	Always make sure there is a barracks available, but only if there
      **	will be sufficient money to train troopers.
      */
      current = (this.BQuantity[STRUCT_BARRACKS]! + this.BQuantity[STRUCT_TENT]!) >>> 0
      if (Is_Below(current, Round_Up(Fixed_Times(Rule.BarracksRatio, fixed(this.CurBuildings)))) && current < Rule.BarracksLimit >>> 0 && (money > 300 || hasincome)) {
        b = BuildingTypeClass.As_Reference(STRUCT_BARRACKS)
        if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
          choose(current > 0 ? URGENCY_LOW : URGENCY_MEDIUM, b)
        } else {
          b = BuildingTypeClass.As_Reference(STRUCT_TENT)
          if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
            choose(current > 0 ? URGENCY_LOW : URGENCY_MEDIUM, b)
          }
        }
      }

      /*
      **	Try to build one dog house.
      */
      current = this.BQuantity[STRUCT_KENNEL]! >>> 0
      if (current < 1 && (money > 300 || hasincome)) {
        b = BuildingTypeClass.As_Reference(STRUCT_KENNEL)
        if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
          choose(URGENCY_MEDIUM, b)
        }
      }

      /*
      **	Try to build one gap generator.
      */
      current = this.BQuantity[STRUCT_GAP]! >>> 0
      if (current < 1 && this.Power_Fraction() >= fixed(1) && hasincome) {
        b = BuildingTypeClass.As_Reference(STRUCT_GAP)
        if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
          choose(URGENCY_MEDIUM, b)
        }
      }

      /*
      **	A source of combat vehicles is always needed, but only if there will
      **	be sufficient money to build vehicles.
      */
      current = this.BQuantity[STRUCT_WEAP]! >>> 0
      if (Is_Below(current, Round_Up(Fixed_Times(Rule.WarRatio, fixed(this.CurBuildings)))) && current < Rule.WarLimit >>> 0 && (money > 2000 || hasincome)) {
        b = BuildingTypeClass.As_Reference(STRUCT_WEAP)
        if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
          choose(current > 0 ? URGENCY_LOW : URGENCY_MEDIUM, b)
        }
      }

      /*
      **	Always build up some base defense.
      */
      current = (this.BQuantity[STRUCT_PILLBOX]! + this.BQuantity[STRUCT_CAMOPILLBOX]! + this.BQuantity[STRUCT_TURRET]! + this.BQuantity[STRUCT_FLAME_TURRET]!) >>> 0
      if (Is_Below(current, Round_Up(Fixed_Times(Rule.DefenseRatio, fixed(this.CurBuildings)))) && current < Rule.DefenseLimit >>> 0) {
        b = BuildingTypeClass.As_Reference(STRUCT_FLAME_TURRET)
        if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
          choose(URGENCY_MEDIUM, b)
        } else {
          if (Percent_Chance(50)) {
            b = BuildingTypeClass.As_Reference(STRUCT_PILLBOX)
            if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
              choose(URGENCY_MEDIUM, b)
            }
          } else {
            b = BuildingTypeClass.As_Reference(STRUCT_TURRET)
            if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
              choose(URGENCY_MEDIUM, b)
            }
          }
        }
      }

      /*
      **	Build some air defense.
      */
      current = (this.BQuantity[STRUCT_SAM]! + this.BQuantity[STRUCT_AAGUN]!) >>> 0
      if (Is_Below(current, Round_Up(Fixed_Times(Rule.AARatio, fixed(this.CurBuildings)))) && current < Rule.AALimit >>> 0) {
        /*
        **	Building air defense only makes sense if the opponent has aircraft
        **	of some kind.
        */
        let airthreat = false
        let threat_quantity = 0
        if (enemy !== null && enemy.AScan !== 0) {
          airthreat = true
          threat_quantity = enemy.CurAircraft
        }
        if (!airthreat) {
          for (let house: HousesType = HOUSE_FIRST; house < HOUSE_COUNT; house++) {
            const h = HouseClass.As_Pointer(house)
            if (h !== null && !this.Is_Ally_Housestype(house) && h.AScan !== 0) {
              airthreat = true
              break
            }
          }
        }

        if (airthreat) {
          if (this.BQuantity[STRUCT_RADAR] === 0) {
            b = BuildingTypeClass.As_Reference(STRUCT_RADAR)
            if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
              choose(URGENCY_HIGH, b)
            }
          }

          b = BuildingTypeClass.As_Reference(STRUCT_SAM)
          if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
            choose(current < threat_quantity >>> 0 ? URGENCY_HIGH : URGENCY_MEDIUM, b)
          } else {
            b = BuildingTypeClass.As_Reference(STRUCT_AAGUN)
            if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
              choose(current < threat_quantity >>> 0 ? URGENCY_HIGH : URGENCY_MEDIUM, b)
            }
          }
        }
      }

      /*
      **	Advanced base defense would be good.
      */
      current = this.BQuantity[STRUCT_TESLA]! >>> 0
      if (Is_Below(current, Round_Up(Fixed_Times(Rule.TeslaRatio, fixed(this.CurBuildings)))) && current < Rule.TeslaLimit >>> 0) {
        b = BuildingTypeClass.As_Reference(STRUCT_TESLA)
        if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome) && this.Power_Fraction() >= fixed(1)) {
          choose(URGENCY_MEDIUM, b)
        }
      }

      /*
      **	Build a tech center as soon as possible.
      */
      current = (this.BQuantity[STRUCT_ADVANCED_TECH]! + this.BQuantity[STRUCT_SOVIET_TECH]!) >>> 0
      if (current < 1) {
        b = BuildingTypeClass.As_Reference(STRUCT_ADVANCED_TECH)
        if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome) && this.Power_Fraction() >= fixed(1)) {
          choose(URGENCY_MEDIUM, b)
        } else {
          b = BuildingTypeClass.As_Reference(STRUCT_SOVIET_TECH)
          if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome) && this.Power_Fraction() >= fixed(1)) {
            choose(URGENCY_MEDIUM, b)
          }
        }
      }

      /*
      **	A helipad would be good.
      */
      current = this.BQuantity[STRUCT_HELIPAD]! >>> 0
      if (Is_Below(current, Round_Up(Fixed_Times(Rule.HelipadRatio, fixed(this.CurBuildings)))) && current < Rule.HelipadLimit >>> 0) {
        b = BuildingTypeClass.As_Reference(STRUCT_HELIPAD)
        if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
          let threat_quantity = 0
          if (enemy !== null) {
            threat_quantity = enemy.CurAircraft
          }

          choose(this.CurAircraft < threat_quantity >>> 0 ? URGENCY_HIGH : URGENCY_MEDIUM, b)
        }
      }

      /*
      **	An airstrip would be good.
      */
      current = this.BQuantity[STRUCT_AIRSTRIP]! >>> 0
      if (Is_Below(current, Round_Up(Fixed_Times(Rule.AirstripRatio, fixed(this.CurBuildings)))) && current < Rule.AirstripLimit >>> 0) {
        b = BuildingTypeClass.As_Reference(STRUCT_AIRSTRIP)
        if (this.Can_Build_Objecttype_Housestype(b, this.ActLike) && (b.Cost_Of() < money || hasincome)) {
          let threat_quantity = 0
          if (enemy !== null) {
            threat_quantity = enemy.CurAircraft
          }

          choose(this.CurAircraft < threat_quantity >>> 0 ? URGENCY_HIGH : URGENCY_MEDIUM, b)
        }
      }

      /*
      **	Pick the choice that is the most urgent.
      */
      let best: UrgencyType = URGENCY_NONE
      let bestindex = 0
      for (let index = 0; index < BuildChoice.Count(); index++) {
        if (BuildChoice.Ptr(index).Urgency > best) {
          bestindex = index
          best = BuildChoice.Ptr(index).Urgency
        }
      }
      if (best !== URGENCY_NONE) {
        this.BuildStructure = BuildChoice.Ptr(bestindex).Structure
      }
    }

    return TICKS_PER_SECOND
  }

  /** Decides which vehicle comes next, unless one is chosen already. */
  AI_Unit(): number {
    if (this.BuildUnit !== UNIT_NONE) return TICKS_PER_SECOND
    if (this.CurUnits >= this.Control.MaxUnit >>> 0) return TICKS_PER_SECOND

    /*
    **	A computer controlled house will try to build a replacement
    **	harvester if possible.
    */
    if (this.IQ >= Rule.IQHarvester && !this.IsTiberiumShort && !this.IsHuman && this.BQuantity[STRUCT_REFINERY]! > this.UQuantity[UNIT_HARVESTER]! && this.Difficulty !== DIFF_HARD) {
      if (UnitTypeClass.As_Reference(UNIT_HARVESTER).Level <= this.Control.TechLevel) {
        this.BuildUnit = UNIT_HARVESTER
        return TICKS_PER_SECOND
      }
    }

    if (Session.Type === GAME_NORMAL) {
      const counter = new Int32Array(UNIT_COUNT)

      /*
      **	Build a list of the maximum of each type we wish to produce. This will be
      **	twice the number required to fill all teams.
      */
      for (let index = 0; index < Teams.Count(); index++) {
        const tptr = Teams.Ptr(index)
        const team = TeamTypes.Raw_Ptr(tptr.Class)
        if (((team.IsReinforcable && !tptr.IsFullStrength) || (!tptr.IsForcedActive && !tptr.IsHasBeen && !tptr.JustAltered)) && team.House === this.As_HousesType()) {
          for (let subindex = 0; subindex < team.ClassCount; subindex++) {
            const memtype = team.Members[subindex]!.Class!
            if (memtype.What_Am_I() === RTTI_UNITTYPE) {
              counter[(memtype as UnitTypeClass).Type] = 1
            }
          }
        }
      }

      /*
      **	Team types that are flagged as prebuilt, will always try to produce enough
      **	to fill one team of this type regardless of whether there is a team active
      **	of that type.
      */
      for (let index = 0; index < TeamTypes.Count(); index++) {
        const team = TeamTypes.Ptr(index)
        if (team.House === this.As_HousesType() && team.IsPrebuilt && (!team.IsAutocreate || this.IsAlerted)) {
          for (let subindex = 0; subindex < team.ClassCount; subindex++) {
            const memtype = team.Members[subindex]!.Class!

            if (memtype.What_Am_I() === RTTI_UNITTYPE) {
              const subtype = (memtype as UnitTypeClass).Type
              counter[subtype] = Math.max(counter[subtype]!, team.Members[subindex]!.Quantity)
            }
          }
        }
      }

      /*
      **	Reduce the theoretical maximum by the actual number of objects currently
      **	in play.
      */
      for (let uindex = 0; uindex < Units.Count(); uindex++) {
        const unit = Units.Ptr(uindex)
        const type = UnitTypes.Raw_Ptr(unit.Class).Type
        if (unit.Is_Recruitable(this) && counter[type]! > 0) {
          counter[type]!--
        }
      }

      /*
      **	Pick to build the most needed object but don't consider those objects that
      **	can't be built because of scenario restrictions or insufficient cash.
      */
      let bestval = -1
      let bestlist: UnitType[] = []
      for (let utype: UnitType = UNIT_FIRST; utype < UNIT_COUNT; utype++) {
        if (counter[utype]! > 0 && this.Can_Build_Objecttype_Housestype(UnitTypeClass.As_Reference(utype), this.As_HousesType()) && UnitTypeClass.As_Reference(utype).Cost_Of() <= this.Available_Money()) {
          if (bestval === -1 || bestval < counter[utype]!) {
            bestval = counter[utype]!
            bestlist = []
          }
          bestlist.push(utype)
        }
      }

      /*
      **	The unit type to build is now known. Fetch a pointer to the techno type class.
      */
      if (bestlist.length) {
        this.BuildUnit = bestlist[Random_Pick(0, bestlist.length - 1)]!
      }
    }

    if (this.IsBaseBuilding) {
      const counter = new Int32Array(UNIT_COUNT)
      let total = 0
      for (let index: UnitType = UNIT_FIRST; index < UNIT_COUNT; index++) {
        const utype = UnitTypeClass.As_Reference(index)
        if (this.Can_Build_Objecttype_Housestype(utype, this.ActLike) && utype.Type !== UNIT_HARVESTER) {
          if (utype.PrimaryWeapon !== null) {
            counter[index] = 20
          } else {
            counter[index] = 1
          }
        } else {
          counter[index] = 0
        }
        total += counter[index]!
      }

      if (total > 0) {
        let choice = Random_Pick(0, total - 1)
        for (let index: UnitType = UNIT_FIRST; index < UNIT_COUNT; index++) {
          if (choice < counter[index]!) {
            this.BuildUnit = index
            break
          }
          choice -= counter[index]!
        }
      }
    }

    return TICKS_PER_SECOND
  }

  /** Decides which ship comes next, unless one is chosen already. Only for the teams of a mission. */
  AI_Vessel(): number {
    if (this.BuildVessel !== VESSEL_NONE) return TICKS_PER_SECOND

    if (this.CurVessels >= this.Control.MaxVessel >>> 0) {
      return TICKS_PER_SECOND
    }

    if (Session.Type === GAME_NORMAL) {
      // The C++ asks for the type of the game once more here, and has a branch for the others that is never taken.
      const counter = new Int32Array(VESSEL_COUNT)

      /*
      **	Build a list of the maximum of each type we wish to produce. This will be
      **	twice the number required to fill all teams.
      */
      for (let index = 0; index < Teams.Count(); index++) {
        const tptr = Teams.Ptr(index)
        const team = TeamTypes.Raw_Ptr(tptr.Class)

        if (((team.IsReinforcable && !tptr.IsFullStrength) || (!tptr.IsForcedActive && !tptr.IsHasBeen && !tptr.JustAltered)) && team.House === this.As_HousesType()) {
          for (let subindex = 0; subindex < team.ClassCount; subindex++) {
            const memtype = team.Members[subindex]!.Class!
            if (memtype.What_Am_I() === RTTI_VESSELTYPE) {
              counter[(memtype as VesselTypeClass).Type] = 1
            }
          }
        }
      }

      /*
      **	Team types that are flagged as prebuilt, will always try to produce enough
      **	to fill one team of this type regardless of whether there is a team active
      **	of that type.
      */
      for (let index = 0; index < TeamTypes.Count(); index++) {
        const team = TeamTypes.Ptr(index)
        if (team.House === this.As_HousesType() && team.IsPrebuilt && (!team.IsAutocreate || this.IsAlerted)) {
          for (let subindex = 0; subindex < team.ClassCount; subindex++) {
            const memtype = team.Members[subindex]!.Class!
            if (memtype.What_Am_I() === RTTI_VESSELTYPE) {
              const subtype = (memtype as VesselTypeClass).Type
              counter[subtype] = Math.max(counter[subtype]!, team.Members[subindex]!.Quantity)
            }
          }
        }
      }

      /*
      **	Reduce the theoretical maximum by the actual number of objects currently
      **	in play.
      */
      for (let vindex = 0; vindex < Vessels.Count(); vindex++) {
        const unit = Vessels.Ptr(vindex)
        const type = VesselTypes.Raw_Ptr(unit.Class).Type
        if (unit.Is_Recruitable(this) && counter[type]! > 0) {
          counter[type]!--
        }
      }

      /*
      **	Pick to build the most needed object but don't consider those object that
      **	can't be built because of scenario restrictions or insufficient cash.
      */
      let bestval = -1
      let bestlist: VesselType[] = []
      for (let utype: VesselType = VESSEL_FIRST; utype < VESSEL_COUNT; utype++) {
        if (counter[utype]! > 0 && this.Can_Build_Objecttype_Housestype(VesselTypeClass.As_Reference(utype), this.As_HousesType()) && VesselTypeClass.As_Reference(utype).Cost_Of() <= this.Available_Money()) {
          if (bestval === -1 || bestval < counter[utype]!) {
            bestval = counter[utype]!
            bestlist = []
          }
          bestlist.push(utype)
        }
      }

      /*
      **	The unit type to build is now known. Fetch a pointer to the techno type class.
      */
      if (bestlist.length) {
        this.BuildVessel = bestlist[Random_Pick(0, bestlist.length - 1)]!
      }
    }

    if (this.IsBaseBuilding) {
      this.BuildVessel = VESSEL_NONE
    }

    return TICKS_PER_SECOND
  }

  /** Decides which infantry comes next, unless one is chosen already. */
  AI_Infantry(): number {
    if (this.BuildInfantry !== INFANTRY_NONE) return TICKS_PER_SECOND
    if (this.CurInfantry >= this.Control.MaxInfantry >>> 0) return TICKS_PER_SECOND

    if (Session.Type === GAME_NORMAL) {
      const counter = new Int32Array(INFANTRY_COUNT)

      /*
      **	Build a list of the maximum of each type we wish to produce. This will be
      **	twice the number required to fill all teams.
      */
      for (let index = 0; index < Teams.Count(); index++) {
        const tptr = Teams.Ptr(index)
        const team = TeamTypes.Raw_Ptr(tptr.Class)

        if (((team.IsReinforcable && !tptr.IsFullStrength) || (!tptr.IsForcedActive && !tptr.IsHasBeen && !tptr.JustAltered)) && team.House === this.As_HousesType()) {
          for (let subindex = 0; subindex < team.ClassCount; subindex++) {
            const memtype = team.Members[subindex]!.Class!
            if (memtype.What_Am_I() === RTTI_INFANTRYTYPE) {
              counter[(memtype as InfantryTypeClass).Type]! += team.Members[subindex]!.Quantity + (team.IsReinforcable ? 1 : 0)
            }
          }
        }
      }

      /*
      **	Team types that are flagged as prebuilt, will always try to produce enough
      **	to fill one team of this type regardless of whether there is a team active
      **	of that type.
      */
      for (let index = 0; index < TeamTypes.Count(); index++) {
        const team = TeamTypes.Ptr(index)
        if (team.House === this.As_HousesType() && team.IsPrebuilt && (!team.IsAutocreate || this.IsAlerted)) {
          for (let subindex = 0; subindex < team.ClassCount; subindex++) {
            const memtype = team.Members[subindex]!.Class!
            if (memtype.What_Am_I() === RTTI_INFANTRYTYPE) {
              const subtype = (memtype as InfantryTypeClass).Type
              counter[subtype] = Math.max(counter[subtype]!, team.Members[subindex]!.Quantity)
              counter[subtype] = Math.min(counter[subtype]!, 5)
            }
          }
        }
      }

      /*
      **	Reduce the theoretical maximum by the actual number of objects currently
      **	in play.
      */
      for (let uindex = 0; uindex < Infantry.Count(); uindex++) {
        const infantry = Infantry.Ptr(uindex)
        const type = InfantryTypes.Raw_Ptr(infantry.Class).Type
        if (infantry.Is_Recruitable(this) && counter[type]! > 0) {
          counter[type]!--
        }
      }

      /*
      **	Pick to build the most needed object but don't consider those object that
      **	can't be built because of scenario restrictions or insufficient cash.
      */
      let bestval = -1
      let bestlist: InfantryType[] = []
      for (let utype: InfantryType = INFANTRY_FIRST; utype < INFANTRY_COUNT; utype++) {
        if (utype !== INFANTRY_DOG || !(this.IScan & INFANTRYF_DOG)) {
          if (counter[utype]! > 0 && this.Can_Build_Objecttype_Housestype(InfantryTypeClass.As_Reference(utype), this.As_HousesType()) && InfantryTypeClass.As_Reference(utype).Cost_Of() <= this.Available_Money()) {
            if (bestval === -1 || bestval < counter[utype]!) {
              bestval = counter[utype]!
              bestlist = []
            }
            bestlist.push(utype)
          }
        }
      }

      /*
      **	The infantry type to build is now known. Fetch a pointer to the techno type class.
      */
      if (bestlist.length) {
        const pick = Random_Pick(0, bestlist.length - 1)
        this.BuildInfantry = bestlist[pick]!
      }
    }

    if (this.IsBaseBuilding) {
      let enemy: HouseClass | null = null
      if (this.Enemy !== HOUSE_NONE) {
        enemy = HouseClass.As_Pointer(this.Enemy)
      }

      /*
      **	This structure is used to keep track of the list of infantry types that should be
      **	built. The infantry type and the value assigned to it is recorded.
      */
      const typetrack: { Type: InfantryType; Value: number }[] = []
      let total = 0
      for (let index: InfantryType = INFANTRY_FIRST; index < INFANTRY_COUNT; index++) {
        if (this.Can_Build_Objecttype_Housestype(InfantryTypeClass.As_Reference(index), this.ActLike) && InfantryTypeClass.As_Reference(index).Level <= this.Control.TechLevel) {
          let value = 0
          let clipindex = index
          if (clipindex >= INFANTRY_RA_COUNT) clipindex -= INFANTRY_RA_COUNT
          if ((enemy !== null && enemy.IQuantity[clipindex]! > this.IQuantity[clipindex]!) || this.Available_Money() > Rule.InfantryReserve || this.CurInfantry < Math.imul(this.CurBuildings, Rule.InfantryBaseMult) >>> 0) {
            switch (index) {
              case INFANTRY_E1:
                value = 3
                break

              case INFANTRY_E2:
                value = 5
                break

              case INFANTRY_E3:
                value = 2
                break

              case INFANTRY_E4:
                value = 5
                break

              case INFANTRY_RENOVATOR:
                if (this.CurInfantry > 5) {
                  value = 1 - Math.max(this.IQuantity[index]!, 0)
                }
                break

              case INFANTRY_TANYA:
                value = 1 - Math.max(this.IQuantity[index]!, 0)
                break

              default:
                value = 0
                break
            }
          }

          if (value > 0) {
            typetrack.push({ Type: index, Value: value })
            total += value
          }
        }
      }

      /*
      **	If there is at least one choice, then pick it. The object picked
      **	is influenced by the weight (value) assigned to it. This is accomplished
      **	by picking a number between 0 and the total weight value. The appropriate
      **	infantry object that matches the number picked is then selected to be built.
      */
      if (typetrack.length > 0) {
        let pick = Random_Pick(0, total - 1)
        for (const { Type, Value } of typetrack) {
          if (pick < Value) {
            this.BuildInfantry = Type
            break
          }
          pick -= Value
        }
      }
    }
    return TICKS_PER_SECOND
  }

  /** Decides which aircraft comes next: as many as there are places for them. */
  AI_Aircraft(): number {
    if (!this.IsHuman && this.IQ >= Rule.IQAircraft) {
      if (this.BuildAircraft !== AIRCRAFT_NONE) return TICKS_PER_SECOND
      if (this.CurAircraft >= this.Control.MaxAircraft >>> 0) return TICKS_PER_SECOND

      if (this.Can_Build_Objecttype_Housestype(AircraftTypeClass.As_Reference(AIRCRAFT_LONGBOW), this.ActLike) &&
        AircraftTypeClass.As_Reference(AIRCRAFT_LONGBOW).Level <= this.Control.TechLevel &&
        this.BQuantity[STRUCT_HELIPAD]! > this.AQuantity[AIRCRAFT_LONGBOW]! + this.AQuantity[AIRCRAFT_HIND]!) {
        this.BuildAircraft = AIRCRAFT_LONGBOW
        return TICKS_PER_SECOND
      }

      if (this.Can_Build_Objecttype_Housestype(AircraftTypeClass.As_Reference(AIRCRAFT_HIND), this.ActLike) &&
        AircraftTypeClass.As_Reference(AIRCRAFT_HIND).Level <= this.Control.TechLevel &&
        this.BQuantity[STRUCT_HELIPAD]! > this.AQuantity[AIRCRAFT_LONGBOW]! + this.AQuantity[AIRCRAFT_HIND]!) {
        this.BuildAircraft = AIRCRAFT_HIND
        return TICKS_PER_SECOND
      }

      if (this.Can_Build_Objecttype_Housestype(AircraftTypeClass.As_Reference(AIRCRAFT_MIG), this.ActLike) &&
        AircraftTypeClass.As_Reference(AIRCRAFT_MIG).Level <= this.Control.TechLevel &&
        this.BQuantity[STRUCT_AIRSTRIP]! > this.AQuantity[AIRCRAFT_MIG]! + this.AQuantity[AIRCRAFT_YAK]!) {
        this.BuildAircraft = AIRCRAFT_MIG
        return TICKS_PER_SECOND
      }

      if (this.Can_Build_Objecttype_Housestype(AircraftTypeClass.As_Reference(AIRCRAFT_YAK), this.ActLike) &&
        AircraftTypeClass.As_Reference(AIRCRAFT_YAK).Level <= this.Control.TechLevel &&
        this.BQuantity[STRUCT_AIRSTRIP]! > this.AQuantity[AIRCRAFT_MIG]! + this.AQuantity[AIRCRAFT_YAK]!) {
        this.BuildAircraft = AIRCRAFT_YAK
        return TICKS_PER_SECOND
      }
    }

    return TICKS_PER_SECOND
  }

  /** The production of an object has begun, so it is no longer wanted. */
  Production_Begun(product: TechnoClass | null): void {
    if (product !== null) {
      switch (product.What_Am_I()) {
        case RTTI_UNIT:
          if (UnitTypes.Raw_Ptr((product as UnitClass).Class).Type === this.BuildUnit) {
            this.BuildUnit = UNIT_NONE
          }
          break

        case RTTI_VESSEL:
          if (VesselTypes.Raw_Ptr((product as VesselClass).Class).Type === this.BuildVessel) {
            this.BuildVessel = VESSEL_NONE
          }
          break

        case RTTI_INFANTRY:
          if (InfantryTypes.Raw_Ptr((product as InfantryClass).Class).Type === this.BuildInfantry) {
            this.BuildInfantry = INFANTRY_NONE
          }
          break

        case RTTI_BUILDING:
          if (BuildingTypes.Raw_Ptr((product as BuildingClass).Class).Type === this.BuildStructure) {
            this.BuildStructure = STRUCT_NONE
          }
          break

        case RTTI_AIRCRAFT:
          if (AircraftTypes.Raw_Ptr((product as AircraftClass).Class).Type === this.BuildAircraft) {
            this.BuildAircraft = AIRCRAFT_NONE
          }
          break

        default:
          break
      }
    }
  }

  /** An object no longer belongs to this house. */
  Tracking_Remove(techno: TechnoClass): void {
    let type: number

    switch (techno.What_Am_I()) {
      case RTTI_BUILDING:
        this.CurBuildings = (this.CurBuildings - 1) >>> 0
        this.BQuantity[(techno.Class_Of() as BuildingTypeClass).Type]!--
        break

      case RTTI_AIRCRAFT:
        this.CurAircraft = (this.CurAircraft - 1) >>> 0
        this.AQuantity[(techno.Class_Of() as AircraftTypeClass).Type]!--
        break

      case RTTI_INFANTRY:
        this.CurInfantry = (this.CurInfantry - 1) >>> 0
        if (!(techno as InfantryClass).IsTechnician) {
          type = (techno.Class_Of() as InfantryTypeClass).Type
          if (type >= INFANTRY_RA_COUNT) type -= INFANTRY_RA_COUNT
          this.IQuantity[type]!--
        }
        break

      case RTTI_UNIT:
        this.CurUnits = (this.CurUnits - 1) >>> 0
        type = (techno.Class_Of() as UnitTypeClass).Type
        if (type >= UNIT_RA_COUNT) type -= UNIT_RA_COUNT
        this.UQuantity[type]!--
        break

      case RTTI_VESSEL:
        this.CurVessels = (this.CurVessels - 1) >>> 0
        type = (techno.Class_Of() as VesselTypeClass).Type
        if (type >= VESSEL_RA_COUNT) type -= VESSEL_RA_COUNT
        this.VQuantity[type]!--
        break

      default:
        break
    }
  }

  /**
   * An object belongs to this house from now on. The kinds that came with Aftermath are counted with the first ones: a missile submarine as a
   * submarine. A building beyond the 32nd sets the bit of another one in BScan until Recalc_Attributes.
   */
  Tracking_Add(techno: TechnoClass): void {
    let quant: number

    switch (techno.What_Am_I()) {
      case RTTI_BUILDING: {
        this.CurBuildings = (this.CurBuildings + 1) >>> 0
        const building = (techno.Class_Of() as BuildingTypeClass).Type
        this.BQuantity[building]!++
        this.BScan |= 1 << building
        if (Session.Type === GAME_INTERNET) {
          this.BuildingTotals!.Increment_Unit_Total(techno.Class_Of().ID)
        }
        break
      }

      case RTTI_AIRCRAFT: {
        this.CurAircraft = (this.CurAircraft + 1) >>> 0
        const aircraft = (techno.Class_Of() as AircraftTypeClass).Type
        this.AQuantity[aircraft]!++
        this.AScan |= 1 << aircraft
        if (Session.Type === GAME_INTERNET) {
          this.AircraftTotals!.Increment_Unit_Total(techno.Class_Of().ID)
        }
        break
      }

      case RTTI_INFANTRY: {
        this.CurInfantry = (this.CurInfantry + 1) >>> 0
        const type = techno.Class_Of() as InfantryTypeClass
        const infantry = type.Type
        if (!(techno as InfantryClass).IsTechnician) {
          quant = infantry
          if (quant >= INFANTRY_RA_COUNT) quant -= INFANTRY_RA_COUNT
          this.IQuantity[quant]!++
          if (!type.IsCivilian && Session.Type === GAME_INTERNET) {
            this.InfantryTotals!.Increment_Unit_Total(techno.Class_Of().ID)
          }
          this.IScan |= 1 << infantry
        }
        break
      }

      case RTTI_UNIT: {
        this.CurUnits = (this.CurUnits + 1) >>> 0
        const unit = (techno.Class_Of() as UnitTypeClass).Type
        quant = unit
        if (quant >= UNIT_RA_COUNT) quant -= UNIT_RA_COUNT
        this.UQuantity[quant]!++
        this.UScan |= 1 << unit
        if (Session.Type === GAME_INTERNET) {
          this.UnitTotals!.Increment_Unit_Total(techno.Class_Of().ID)
        }
        break
      }

      case RTTI_VESSEL: {
        this.CurVessels = (this.CurVessels + 1) >>> 0
        const vessel = (techno.Class_Of() as VesselTypeClass).Type
        quant = vessel
        if (quant >= VESSEL_RA_COUNT) quant -= VESSEL_RA_COUNT
        this.VQuantity[quant]!++
        this.VScan |= 1 << vessel
        if (Session.Type === GAME_INTERNET) {
          this.VesselTotals!.Increment_Unit_Total(techno.Class_Of().ID)
        }
        break
      }

      default:
        break
    }
  }

  /** The name of the field that counts the factories of this kind. The C++ returns a pointer to it. */
  Factory_Counter(rtti: RTTIType): FactoryCounter | null {
    switch (rtti) {
      case RTTI_UNITTYPE:
      case RTTI_UNIT:
        return 'UnitFactories'

      case RTTI_VESSELTYPE:
      case RTTI_VESSEL:
        return 'VesselFactories'

      case RTTI_AIRCRAFTTYPE:
      case RTTI_AIRCRAFT:
        return 'AircraftFactories'

      case RTTI_INFANTRYTYPE:
      case RTTI_INFANTRY:
        return 'InfantryFactories'

      case RTTI_BUILDINGTYPE:
      case RTTI_BUILDING:
        return 'BuildingFactories'

      default:
        break
    }
    return null
  }

  /** A factory leaves the map or changes its owner. */
  Active_Remove(techno: TechnoClass | null): void {
    if (techno === null) return

    if (techno.What_Am_I() === RTTI_BUILDING) {
      const fptr = this.Factory_Counter(BuildingTypes.Raw_Ptr((techno as BuildingClass).Class).ToBuild)
      if (fptr !== null) {
        this[fptr] = this[fptr] - 1
      }
    }
  }

  Active_Add(techno: TechnoClass | null): void {
    if (techno === null) return

    if (techno.What_Am_I() === RTTI_BUILDING) {
      const fptr = this.Factory_Counter(BuildingTypes.Raw_Ptr((techno as BuildingClass).Class).ToBuild)
      if (fptr !== null) {
        this[fptr] = this[fptr] + 1
      }
    }
  }

  /** The part of the base that a place lies in, or ZONE_NONE beyond four times its radius. */
  Which_Zone_Coordinate(coord: COORDINATE): ZoneType {
    if (coord === 0) return ZONE_NONE

    const distance = Distance(this.Center, coord)
    if (distance <= this.Radius) return ZONE_CORE
    if (distance > this.Radius * 4) return ZONE_NONE

    const facing = Direction(this.Center, coord)
    if (facing < DIR_NE || facing > DIR_NW) return ZONE_NORTH
    if (facing >= DIR_NE && facing < DIR_SE) return ZONE_EAST
    if (facing >= DIR_SE && facing < DIR_SW) return ZONE_SOUTH
    return ZONE_WEST
  }

  Which_Zone_Object(object: ObjectClass | null): ZoneType {
    if (object === null) return ZONE_NONE
    return this.Which_Zone_Coordinate(object.Center_Coord())
  }

  Which_Zone_Cell(cell: CELL): ZoneType {
    return this.Which_Zone_Coordinate(Cell_Coord(cell))
  }

  /** Once per tick: which kinds of objects each house has. */
  static Recalc_Attributes(): void {
    /*
    **	Clear out all tracking values that will be filled in by this
    **	routine. This allows the filling in process to not worry about
    **	old existing values.
    */
    for (let index = 0; index < Houses.Count(); index++) {
      const house = Houses.Ptr(index)

      house.BScan = 0
      house.ActiveBScan = 0
      house.IScan = 0
      house.ActiveIScan = 0
      house.UScan = 0
      house.ActiveUScan = 0
      house.AScan = 0
      house.ActiveAScan = 0
      house.VScan = 0
      house.ActiveVScan = 0
    }

    /*
    **	A second pass through the sentient objects is required so that the appropriate scan
    **	bits will be set for the owner house.
    */
    for (let index = 0; index < Units.Count(); index++) {
      const unit = Units.Ptr(index)
      const house = Houses.Raw_Ptr(unit.House)
      const bit = 1 << UnitTypes.Raw_Ptr(unit.Class).Type
      house.UScan |= bit
      if (unit.IsLocked && (Session.Type !== GAME_NORMAL || !house.IsHuman || unit.IsDiscoveredByPlayer)) {
        if (!unit.IsInLimbo) {
          house.ActiveUScan |= bit // OldUScan is left out here, and not for the others.
        }
      }
    }
    for (let index = 0; index < Infantry.Count(); index++) {
      const infantry = Infantry.Ptr(index)
      const house = Houses.Raw_Ptr(infantry.House)
      const bit = 1 << InfantryTypes.Raw_Ptr(infantry.Class).Type
      house.IScan |= bit
      if (infantry.IsLocked && (Session.Type !== GAME_NORMAL || !house.IsHuman || infantry.IsDiscoveredByPlayer)) {
        if (!infantry.IsInLimbo) {
          house.ActiveIScan |= bit
          house.OldIScan |= bit
        }
      }
    }
    for (let index = 0; index < Aircraft.Count(); index++) {
      const aircraft = Aircraft.Ptr(index)
      const house = Houses.Raw_Ptr(aircraft.House)
      const bit = 1 << AircraftTypes.Raw_Ptr(aircraft.Class).Type
      house.AScan |= bit
      if (aircraft.IsLocked && (Session.Type !== GAME_NORMAL || !house.IsHuman || aircraft.IsDiscoveredByPlayer)) {
        if (!aircraft.IsInLimbo) {
          house.ActiveAScan |= bit
          house.OldAScan |= bit
        }
      }
    }
    for (let index = 0; index < Buildings.Count(); index++) {
      const building = Buildings.Ptr(index)
      const type = BuildingTypes.Raw_Ptr(building.Class).Type
      if (type < 32) {
        const house = Houses.Raw_Ptr(building.House)
        const bit = 1 << type
        house.BScan |= bit
        if (building.IsLocked && (Session.Type !== GAME_NORMAL || !house.IsHuman || building.IsDiscoveredByPlayer)) {
          if (!building.IsInLimbo) {
            house.ActiveBScan |= bit
            house.OldBScan |= bit
          }
        }
      }
    }
    for (let index = 0; index < Vessels.Count(); index++) {
      const vessel = Vessels.Ptr(index)
      const house = Houses.Raw_Ptr(vessel.House)
      const bit = 1 << VesselTypes.Raw_Ptr(vessel.Class).Type
      house.VScan |= bit
      if (vessel.IsLocked && (Session.Type !== GAME_NORMAL || !house.IsHuman || vessel.IsDiscoveredByPlayer)) {
        if (!vessel.IsInLimbo) {
          house.ActiveVScan |= bit
          house.OldVScan |= bit
        }
      }
    }
  }

  /** A cell in the middle of a part of the base. */
  Zone_Cell(zone: ZoneType): CELL {
    switch (zone) {
      case ZONE_CORE:
        return Coord_Cell(this.Center)

      case ZONE_NORTH:
        return Coord_Cell(Coord_Move(this.Center, DIR_N, this.Radius * 3))

      case ZONE_EAST:
        return Coord_Cell(Coord_Move(this.Center, DIR_E, this.Radius * 3))

      case ZONE_WEST:
        return Coord_Cell(Coord_Move(this.Center, DIR_W, this.Radius * 3))

      case ZONE_SOUTH:
        return Coord_Cell(Coord_Move(this.Center, DIR_S, this.Radius * 3))

      default:
        break
    }
    return 0
  }

  /** Where a unit that guards the base goes: to one of its sides, or to the middle if it is not armed. */
  Where_To_Go(object: FootClass): CELL {
    let zone: ZoneType // The zone that the object should go to.
    if (object.Anti_Air() + object.Anti_Armor() + object.Anti_Infantry() === 0) {
      zone = ZONE_CORE
    } else {
      zone = Random_Pick(ZONE_NORTH, ZONE_WEST)
    }

    const cell = this.Random_Cell_In_Zone(zone)

    return Map.Nearby_Location(cell, SPEED_TRACK, Map.Array[cell]!.Zones[MZONE_NORMAL], MZONE_NORMAL)
  }

  /** The nearest enemy vehicle that is outside of its base, harvesters first. */
  Find_Juicy_Target(coord: COORDINATE): number {
    let best: UnitClass | null = null
    let value = 0

    for (let index = 0; index < Units.Count(); index++) {
      const unit = Units.Ptr(index)

      if (!unit.IsInLimbo && !this.Is_Ally_Object(unit) && Houses.Raw_Ptr(unit.House).Which_Zone_Object(unit) === ZONE_NONE) {
        let val = Distance(coord, unit.Center_Coord())

        if (unit.Anti_Air()) val *= 2

        if (UnitTypes.Raw_Ptr(unit.Class).Type === UNIT_HARVESTER) val = (val / 2) | 0

        if (value === 0 || val < value) {
          value = val
          best = unit
        }
      }
    }
    if (best !== null) {
      return best.As_Target()
    }
    return TARGET_NONE
  }

  Get_Quantity_Aircrafttype(aircraft: AircraftType): number {
    return this.AQuantity[aircraft]!
  }

  /** What the house builds of this kind, or null. */
  Fetch_Factory(rtti: RTTIType): FactoryClass | null {
    let factory_index = -1

    switch (rtti) {
      case RTTI_INFANTRY:
      case RTTI_INFANTRYTYPE:
        factory_index = this.InfantryFactory
        break

      case RTTI_UNIT:
      case RTTI_UNITTYPE:
        factory_index = this.UnitFactory
        break

      case RTTI_BUILDING:
      case RTTI_BUILDINGTYPE:
        factory_index = this.BuildingFactory
        break

      case RTTI_AIRCRAFT:
      case RTTI_AIRCRAFTTYPE:
        factory_index = this.AircraftFactory
        break

      case RTTI_VESSEL:
      case RTTI_VESSELTYPE:
        factory_index = this.VesselFactory
        break

      default:
        factory_index = -1
        break
    }

    /*
    **	Fetch the actual pointer to the factory object. If there is
    **	no object factory that matches the specified rtti type, then
    **	null is returned.
    */
    if (factory_index !== -1) {
      return Factories.Raw_Ptr(factory_index)
    }
    return null
  }

  Set_Factory(rtti: RTTIType, factory: FactoryClass | null): void {
    /*
    **	Assign the factory to the appropriate slot. For the case of clearing
    **	the factory out, then -1 is assigned.
    */
    const factory_index = factory !== null ? factory.ID : -1

    switch (rtti) {
      case RTTI_UNIT:
      case RTTI_UNITTYPE:
        this.UnitFactory = factory_index
        break

      case RTTI_INFANTRY:
      case RTTI_INFANTRYTYPE:
        this.InfantryFactory = factory_index
        break

      case RTTI_VESSEL:
      case RTTI_VESSELTYPE:
        this.VesselFactory = factory_index
        break

      case RTTI_BUILDING:
      case RTTI_BUILDINGTYPE:
        this.BuildingFactory = factory_index
        break

      case RTTI_AIRCRAFT:
      case RTTI_AIRCRAFTTYPE:
        this.AircraftFactory = factory_index
        break
    }
  }

  Factory_Count(rtti: RTTIType): number {
    const ptr = this.Factory_Counter(rtti)
    if (ptr !== null) {
      return this[ptr]
    }
    return 0
  }

  Get_Quantity_Structtype(building: StructType): number {
    return this.BQuantity[building]!
  }

  static Read_INI(ini: CCINIClass): void {
    for (let index: HousesType = HOUSE_FIRST; index < HOUSE_COUNT; index++) {
      const hname = HouseTypeClass.As_Reference(index).IniName

      const p = HouseClass.New(index)!
      p.Control.TechLevel = ini.Get_Int(hname, 'TechLevel', Scen.Scenario)
      p.Control.MaxBuilding = ini.Get_Int(hname, 'MaxBuilding', p.Control.MaxBuilding) >>> 0
      p.Control.MaxUnit = ini.Get_Int(hname, 'MaxUnit', p.Control.MaxUnit) >>> 0
      p.Control.MaxInfantry = ini.Get_Int(hname, 'MaxInfantry', p.Control.MaxInfantry) >>> 0
      p.Control.MaxVessel = ini.Get_Int(hname, 'MaxVessel', p.Control.MaxVessel) >>> 0
      if (p.Control.MaxVessel === 0) p.Control.MaxVessel = p.Control.MaxUnit
      p.Control.InitialCredits = Math.imul(ini.Get_Int(hname, 'Credits', 0), 100)
      p.Credits = p.Control.InitialCredits

      let iq = ini.Get_Int(hname, 'IQ', 0)
      if (iq > Rule.MaxIQ) iq = 1
      p.IQ = p.Control.IQ = iq

      p.Control.Edge = ini.Get_SourceType(hname, 'Edge', SOURCE_NORTH)
      p.IsPlayerControl = ini.Get_Bool(hname, 'PlayerControl', false)

      const owners = ini.Get_Owners(hname, 'Allies', 1 << HOUSE_NEUTRAL)
      p.Make_Ally_Housestype(index)
      p.Make_Ally_Housestype(HOUSE_NEUTRAL)
      for (let h: HousesType = HOUSE_FIRST; h < HOUSE_COUNT; h++) {
        if ((owners & (1 << h)) !== 0) {
          p.Make_Ally_Housestype(h)
        }
      }
    }
  }

  /** Whether there is no airstrip left for another Yak or MiG. */
  Is_No_YakMig(): boolean {
    let quantity = this.AQuantity[AIRCRAFT_YAK]! + this.AQuantity[AIRCRAFT_MIG]!

    /*
    **	Adjust the quantity down one if there is an aircraft in production. This will
    **	allow production to resume after being held.
    */
    const factory = this.Fetch_Factory(RTTI_AIRCRAFT)
    if (factory !== null && factory.Get_Object() !== null) {
      const air = AircraftTypes.Raw_Ptr((factory.Get_Object() as AircraftClass).Class).Type
      if (air === AIRCRAFT_MIG || air === AIRCRAFT_YAK) {
        quantity -= 1
      }
    }

    if (quantity >= this.BQuantity[STRUCT_AIRSTRIP]!) {
      return true
    }
    return false
  }

  Is_Hack_Prevented(rtti: RTTIType, value: number): boolean {
    if (rtti === RTTI_AIRCRAFTTYPE && (value === AIRCRAFT_MIG || value === AIRCRAFT_YAK)) {
      return this.Is_No_YakMig()
    }
    return false
  }

  /** Sells all buildings. */
  Fire_Sale(): boolean {
    if (this.CurBuildings > 0) {
      for (let index = 0; index < Buildings.Count(); index++) {
        const b = Buildings.Ptr(index)

        if (!b.IsInLimbo && b.House === this.ID && b.Strength > 0) {
          b.Sell_Back(1)
        }
      }
      return true
    }
    return false
  }

  /** Sends everything that can move out to hunt, and takes it out of its team. */
  Do_All_To_Hunt(): void {
    for (let index = 0; index < Units.Count(); index++) {
      const unit = Units.Ptr(index)

      if (unit.House === this.ID && unit.IsDown && !unit.IsInLimbo) {
        if (unit.Team !== -1) Teams.Raw_Ptr(unit.Team).Remove(unit)
        unit.Assign_Mission(MISSION_HUNT)
      }
    }

    for (let index = 0; index < Infantry.Count(); index++) {
      const infantry = Infantry.Ptr(index)

      if (infantry.House === this.ID && infantry.IsDown && !infantry.IsInLimbo) {
        if (infantry.Team !== -1) Teams.Raw_Ptr(infantry.Team).Remove(infantry)
        infantry.Assign_Mission(MISSION_HUNT)
      }
    }

    for (let index = 0; index < Vessels.Count(); index++) {
      const vessel = Vessels.Ptr(index)

      if (vessel.House === this.ID && vessel.IsDown && !vessel.IsInLimbo) {
        if (vessel.Team !== -1) Teams.Raw_Ptr(vessel.Team).Remove(vessel)
        vessel.Assign_Mission(MISSION_HUNT)
      }
    }

    for (let index = 0; index < Aircraft.Count(); index++) {
      const aircraft = Aircraft.Ptr(index)

      if (aircraft.House === this.ID && aircraft.IsDown && !aircraft.IsInLimbo) {
        if (aircraft.Team !== -1) Teams.Raw_Ptr(aircraft.Team).Remove(aircraft)
        aircraft.Assign_Mission(MISSION_HUNT)
      }
    }
  }

  Is_Allowed_To_Ally(house: HousesType): boolean {
    /*
    **	Is not allowed to ally with a house that is patently invalid, such
    **	as one that is illegally defined.
    */
    if (house === HOUSE_NONE) {
      return false
    }

    /*
    **	One cannot ally twice with the same house.
    */
    if (this.Is_Ally_Housestype(house)) {
      return false
    }

    /*
    **	If the scenario is being set up, then alliances are always
    **	allowed. No further checking is required.
    */
    if (G.ScenarioInit) {
      return true
    }

    /*
    **	Alliances (outside of scneario init time) are allowed only if
    **	this is a multiplayer game. Otherwise, they are prohibited.
    */
    if (Session.Type === GAME_NORMAL) {
      return false
    }

    /*
    **	When the house is defeated, it can no longer make alliances.
    */
    if (this.IsDefeated) {
      return false
    }

    // Fix to prevent ally with computer.
    if (!HouseClass.As_Pointer(house)!.IsHuman) {
      return false
    }

    /*
    **	Count the number of active houses in the game as well as the
    **	number of existing allies with this house.
    */
    let housecount = 0
    let allycount = 0
    for (let house2: HousesType = HOUSE_MULTI1; house2 < HOUSE_COUNT; house2++) {
      const hptr = HouseClass.As_Pointer(house2)
      if (hptr !== null && hptr.IsActive && !hptr.IsDefeated) {
        housecount++
        if (this.Is_Ally_House(hptr)) {
          allycount++
        }
      }
    }

    /*
    **	Alliance is not allowed if there wouldn't be any enemies left to
    **	fight.
    */
    if (housecount === allycount + 1) {
      return false
    }

    return true
  }

  /** The computer players join against the human ones. */
  static Computer_Paranoid(): void {
    /*
    **	Loop through every computer controlled house and make allies with all other computer
    **	controlled houses and then make enemies with all other human controlled houses.
    */
    for (let house: HousesType = HOUSE_MULTI1; house < HOUSE_COUNT; house++) {
      const hptr = HouseClass.As_Pointer(house)
      if (hptr !== null && hptr.IsActive && !hptr.IsDefeated && !hptr.IsHuman) {
        hptr.IsParanoid = true

        /*
        **	Break alliance with every human it is allied with and make friends with
        **	any other computer players.
        */
        for (let house2: HousesType = HOUSE_MULTI1; house2 < HOUSE_COUNT; house2++) {
          const hptr2 = HouseClass.As_Pointer(house2)
          if (hptr2 !== null && hptr2.IsActive && !hptr2.IsDefeated) {
            if (hptr2.IsHuman) {
              hptr.Make_Enemy_Housestype(house2)
            } else {
              hptr.Make_Ally_Housestype(house2)
            }
          }
        }
      }
    }
  }

  Adjust_Power(adjust: number): void {
    this.Power = (this.Power + adjust) | 0

    this.Update_Spied_Power_Plants()
  }

  Adjust_Drain(adjust: number): void {
    this.Drain = (this.Drain + adjust) | 0
    this.Update_Spied_Power_Plants()
  }

  /** The figures on a selected power plant that the player spies on have changed. */
  Update_Spied_Power_Plants(): void {
    const count = CurrentObject.length
    if (count) {
      for (let index = 0; index < count; index++) {
        const tech = CurrentObject[index]!
        if (tech.What_Am_I() === RTTI_BUILDING) {
          const bldg = tech as BuildingClass
          const type = BuildingTypes.Raw_Ptr(bldg.Class).Type
          if ((!bldg.IsOwnedByPlayer && type === STRUCT_POWER) || type === STRUCT_ADVANCED_POWER) {
            if (bldg.SpiedBy & (1 << G.PlayerPtr!.As_HousesType())) {
              bldg.Mark(MARK_CHANGE)
            }
          }
        }
      }
    }
  }

  /** The place for `techno` that is nearest to a cell drawn within the zone, or 0. */
  Find_Cell_In_Zone(techno: TechnoClass | null, zone: ZoneType): CELL {
    if (techno === null) return 0

    let bestval = -1
    let bestcell = 0
    const ttype = techno.Techno_Type_Class()!

    /*
    **	Pick a random location within the zone specified.
    */
    const trycell = this.Random_Cell_In_Zone(zone)

    let list: Int16Array | null = null
    if (techno.What_Am_I() === RTTI_BUILDING) {
      list = techno.Occupy_List(true)
    }

    /*
    **	Find a legal placement position as close as possible to the picked location while still
    **	remaining within the zone.
    */
    for (let cell: CELL = 0; cell < MAP_CELL_TOTAL; cell++) {
      if (Map.In_Radar(cell) && this.Which_Zone_Cell(cell) !== ZONE_NONE) {
        let ok = ttype.Legal_Placement(cell) !== 0

        /*
        **	Another (adjacency) check is required for buildings.
        */
        if (ok && list !== null && !Map.Passes_Proximity_Check(ttype, Houses.Raw_Ptr(techno.House).As_HousesType(), list, cell)) {
          ok = false
        }

        if (ok) {
          const dist = Distance(Cell_Coord(cell), Cell_Coord(trycell))
          if (bestval === -1 || dist < bestval) {
            bestval = dist
            bestcell = cell
          }
        }
      }
    }

    /*
    **	Return the best location to move to.
    */
    return bestcell
  }

  /** Where two numbers are drawn for one move, the distance comes first, as the original's compiler evaluated the last argument first. */
  Random_Cell_In_Zone(zone: ZoneType): CELL {
    let coord: COORDINATE = 0
    let maxdist = 0
    let dir: number
    let distance: number
    switch (zone) {
      case ZONE_CORE:
        coord = Coord_Scatter(this.Center, Random_Pick(0, this.Radius), true)
        break

      case ZONE_NORTH:
        maxdist = Math.min(this.Radius * 3, Coord_Y(this.Center) - Cell_To_Lepton(Map.MapCellY) - CELL_LEPTON_H)
        if (maxdist < 0) break
        distance = Random_Pick(Math.min(this.Radius * 2, maxdist), Math.min(this.Radius * 3, maxdist))
        dir = (Random_Pick(DIR_N, DIR_E) - 32) & 0xFF
        coord = Coord_Move(this.Center, dir, distance)
        break

      case ZONE_EAST:
        maxdist = Math.min(this.Radius * 3, Cell_To_Lepton(Map.MapCellX + Map.MapCellWidth) - Coord_X(this.Center) - CELL_LEPTON_W)
        if (maxdist < 0) break
        distance = Random_Pick(Math.min(this.Radius * 2, maxdist), Math.min(this.Radius * 3, maxdist))
        dir = Random_Pick(DIR_NE, DIR_SE)
        coord = Coord_Move(this.Center, dir, distance)
        break

      case ZONE_SOUTH:
        maxdist = Math.min(this.Radius * 3, Cell_To_Lepton(Map.MapCellY + Map.MapCellHeight) - Coord_Y(this.Center) - CELL_LEPTON_H)
        if (maxdist < 0) break
        distance = Random_Pick(Math.min(this.Radius * 2, maxdist), Math.min(this.Radius * 3, maxdist))
        dir = Random_Pick(DIR_SE, DIR_SW)
        coord = Coord_Move(this.Center, dir, distance)
        break

      case ZONE_WEST:
        maxdist = Math.min(this.Radius * 3, Coord_X(this.Center) - Cell_To_Lepton(Map.MapCellX) - CELL_LEPTON_W)
        if (maxdist < 0) break
        distance = Random_Pick(Math.min(this.Radius * 2, maxdist), Math.min(this.Radius * 3, maxdist))
        dir = Random_Pick(DIR_SW, DIR_NW)
        coord = Coord_Move(this.Center, dir, distance)
        break
    }

    /*
    **	Double check that the location is valid and if so, convert it into a cell
    **	number.
    */
    let cell: CELL
    if (coord === 0 || !Map.In_Radar(Coord_Cell(coord))) {
      if (zone === ZONE_CORE) {
        /*
        **	Finding a cell within the core failed, so just pick the center
        **	cell. This cell is guaranteed to be valid.
        */
        cell = Coord_Cell(this.Center)
      } else {
        /*
        **	If the edge fails, then try to find a cell within the core.
        */
        cell = this.Random_Cell_In_Zone(ZONE_CORE)
      }
    } else {
      cell = Coord_Cell(coord)
    }

    /*
    **	If the randomly picked location is not in the legal map area, then clip it to
    **	the legal map area.
    */
    if (!Map.In_Radar(cell)) {
      let x = Cell_X(cell)
      let y = Cell_Y(cell)

      if (x < Map.MapCellX) x = Map.MapCellX
      if (y < Map.MapCellY) y = Map.MapCellY
      if (x >= Map.MapCellX + Map.MapCellWidth) x = Map.MapCellX + Map.MapCellWidth - 1
      if (y >= Map.MapCellY + Map.MapCellHeight) y = Map.MapCellY + Map.MapCellHeight - 1
      cell = XY_Cell(x, y)
    }
    return cell
  }

  // Of house.h.

  Name(): string {
    return HouseTypes.Raw_Ptr(this.Class).Name()
  }

  Make_Ally_Object(object: ObjectClass | null): void {
    if (object !== null) this.Make_Ally_Housestype(object.Owner())
  }

  Make_Enemy_Object(object: ObjectClass | null): void {
    if (object !== null) this.Make_Enemy_Housestype(object.Owner())
  }

  Begin_Production_Void(): void {
    this.IsStarted = true
  }

  Can_Make_Money(): boolean {
    return this.Available_Money() > 300 || (this.BScan & STRUCTF_REFINERY) !== 0
  }

  QuantityB(index: number): number {
    return this.BQuantity[index]!
  }

  QuantityU(index: number): number {
    if (index >= UNIT_RA_COUNT) index -= UNIT_RA_COUNT
    return this.UQuantity[index]!
  }

  QuantityI(index: number): number {
    if (index >= INFANTRY_RA_COUNT) index -= INFANTRY_RA_COUNT
    return this.IQuantity[index]!
  }

  QuantityA(index: number): number {
    return this.AQuantity[index]!
  }

  QuantityV(index: number): number {
    if (index >= VESSEL_RA_COUNT) index -= VESSEL_RA_COUNT
    return this.VQuantity[index]!
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Houses.Avail() first. */
  static New(house: number): HouseClass | null {
    const object = Houses.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_House(house)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_House()
    this.IsActive = false
    Houses.Free(this)
  }

  Construct_House(_house: number): void {
    throw new Untranslated('HouseClass::HouseClass')
  }

  Destruct_House(): void {
    throw new Untranslated('HouseClass::~HouseClass')
  }
}
