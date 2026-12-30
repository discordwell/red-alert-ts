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

// Translated to TypeScript and changed: RULES.CPP and its header.

import { strtrim } from '../formats/ini.ts'
import {
  Anim_From_Name, CCINIClass, CELL_LEPTON_W, CRATE_COUNT, CRATE_FIRST, CRATE_HEAL_BASE, CRATE_MONEY, ChronalVortex, CrateAnims, CrateData, CrateNames,
  CrateShares, DIFF_COUNT, DIFF_EASY, DIFF_HARD, DIFF_NORMAL, Fixed_From_ASCII, Fixed_To_Int, G, Ground, HOUSEF_ALLIES, HOUSEF_OTHERS, HOUSEF_SOVIET,
  HOUSE_COUNT, HOUSE_FIRST, HouseTypeClass, Int_Times_Fixed, LAND_COUNT, LAND_FIRST, MISSION_COUNT, MISSION_FIRST, MPH_IMMOBILE, MissionControl,
  Owner_From_Name, SPEED_FLOAT, SPEED_FOOT, SPEED_TRACK, SPEED_WHEEL, SPEED_WINGED, Sub_Saturate, THEME_COUNT, THEME_FIRST, Theme, UNIT_NONE,
  AircraftTypes, BuildingTypes, BulletTypes, InfantryTypes, UnitTypes, VesselTypes, Warheads, Weapons, WarheadTypeClass, WeaponTypeClass, fixed,
} from './all.ts'

/** The atoi of the C library. */
const atoi = (text: string): number => parseInt(text, 10) | 0

/** The parts that strtok finds: without the empty ones. */
const Tokens = (text: string): string[] => text.split(',').filter((token) => token !== '')

/** Of 1 to 100. The original multiplies by 100/256 where 256/100 was meant, so the result is smaller and not larger. */
const _Scale_To_256 = (val: number): number => Math.min(Int_Times_Fixed(val, fixed(100, 256)), 255)

export class DifficultyClass {
  FirepowerBias: fixed = 0
  GroundspeedBias: fixed = 0
  AirspeedBias: fixed = 0
  ArmorBias: fixed = 0
  ROFBias: fixed = 0
  CostBias: fixed = 0
  BuildSpeedBias: fixed = 0
  RepairDelay: fixed = 0
  BuildDelay: fixed = 0
  IsBuildSlowdown: boolean = false
  IsWallDestroyer: boolean = false
  IsContentScan: boolean = false
}

function Difficulty_Get(ini: CCINIClass, diff: DifficultyClass, section: string): void {
  if (ini.Is_Present(section)) {
    diff.FirepowerBias = ini.Get_Fixed(section, 'FirePower', fixed(1))
    diff.GroundspeedBias = ini.Get_Fixed(section, 'Groundspeed', fixed(1))
    diff.AirspeedBias = ini.Get_Fixed(section, 'Airspeed', fixed(1))
    diff.ArmorBias = ini.Get_Fixed(section, 'Armor', fixed(1))
    diff.ROFBias = ini.Get_Fixed(section, 'ROF', fixed(1))
    diff.CostBias = ini.Get_Fixed(section, 'Cost', fixed(1))
    diff.RepairDelay = ini.Get_Fixed(section, 'RepairDelay', Fixed_From_ASCII('.02'))
    diff.BuildDelay = ini.Get_Fixed(section, 'BuildDelay', Fixed_From_ASCII('.03'))
    diff.IsBuildSlowdown = ini.Get_Bool(section, 'BuildSlowdown', false)
    diff.BuildSpeedBias = ini.Get_Fixed(section, 'BuildTime', fixed(1))
    diff.IsWallDestroyer = ini.Get_Bool(section, 'DestroyWalls', true)
    diff.IsContentScan = ini.Get_Bool(section, 'ContentScan', false)
  }
}

/**
 * The C++ constructor also sets the globals of Aftermath, such as MTankDistance and QuakeUnitDamage. They are fields of G, which does not exist
 * yet when Rule is made, so G starts with the values that the constructor leaves.
 */
export class RulesClass {
  TurboBoost: fixed = Fixed_From_ASCII('1.5')
  AttackInterval: fixed = fixed(3)
  AttackDelay: fixed = fixed(5)
  PowerEmergencyFraction: fixed = fixed(3, 4)
  BadgerBombCount: number = 1
  AirstripRatio: fixed = Fixed_From_ASCII('.12')
  AirstripLimit: number = 5
  HelipadRatio: fixed = Fixed_From_ASCII('.12')
  HelipadLimit: number = 5
  TeslaRatio: fixed = Fixed_From_ASCII('.16')
  TeslaLimit: number = 10
  AARatio: fixed = Fixed_From_ASCII('.14')
  AALimit: number = 10
  DefenseRatio: fixed = Fixed_From_ASCII('.5')
  DefenseLimit: number = 40
  WarRatio: fixed = Fixed_From_ASCII('.1')
  WarLimit: number = 2
  BarracksRatio: fixed = Fixed_From_ASCII('.16')
  BarracksLimit: number = 2
  RefineryLimit: number = 4
  RefineryRatio: fixed = Fixed_From_ASCII('.16')
  BaseSizeAdd: number = 3
  PowerSurplus: number = 50
  InfantryReserve: number = 2000
  InfantryBaseMult: number = 2
  ChronoDuration: fixed = fixed(3)
  WaterCrateChance: fixed = Fixed_From_ASCII('.2')
  SoloCrateMoney: number = 2000
  GPSTechLevel: number = 0
  UnitCrateType: number = UNIT_NONE
  PatrolTime: fixed = Fixed_From_ASCII('.016')
  TeamDelay: fixed = Fixed_From_ASCII('.6')
  CloakDelay: fixed = 0
  GameSpeedBias: fixed = fixed(1)
  NervousBias: fixed = fixed(1)
  VortexRange: number = 10 * CELL_LEPTON_W
  VortexSpeed: number = 10
  VortexDamage: number = 200
  VortexChance: fixed = Fixed_From_ASCII('.2')
  ExplosionSpread: fixed = fixed(1, 2)
  SupressRadius: number = CELL_LEPTON_W
  ParaInfantryTechLevel: number = 10
  SpyPlaneTechLevel: number = 10
  ParaBombTechLevel: number = 10
  MaxIQ: number = 5
  IQSuperWeapons: number = 4
  IQProduction: number = 5
  IQGuardArea: number = 4
  IQRepairSell: number = 3
  IQCrush: number = 2
  IQScatter: number = 3
  IQContentScan: number = 4
  IQAircraft: number = 4
  IQHarvester: number = 3
  IQSellBack: number = 2
  SilverCrate: number = CRATE_HEAL_BASE
  WoodCrate: number = CRATE_MONEY
  WaterCrate: number = CRATE_MONEY
  CrateMinimum: number = 1
  CrateMaximum: number = 255
  LZScanRadius: number = 16 * CELL_LEPTON_W
  MPDefaultMoney: number = 3000
  MPMaxMoney: number = 10000
  IsMPShadowGrow: boolean = true
  IsMPBasesOn: boolean = true
  IsMPTiberiumGrow: boolean = true
  IsMPCrates: boolean = true
  IsMPAIPlayers: boolean = false
  IsMPCaptureTheFlag: boolean = false
  DropZoneRadius: number = 4 * CELL_LEPTON_W
  MessageDelay: fixed = Fixed_From_ASCII('.6')
  SavourDelay: fixed = Fixed_From_ASCII('.03')
  AVMineDamage: number = 1200
  APMineDamage: number = 1000
  MaxPlayers: number = 8
  BaseDefenseDelay: fixed = fixed(1, 4)
  SuspendPriority: number = 20
  SuspendDelay: fixed = fixed(2)
  SurvivorFraction: fixed = fixed(1, 2)
  ReloadRate: fixed = Fixed_From_ASCII('.05')
  AutocreateTime: fixed = fixed(5)
  BuildupTime: fixed = Fixed_From_ASCII('.05')
  OreDumpRate: number = 2
  AtomDamage: number = 1000
  Diff: DifficultyClass[] = Array.from({ length: DIFF_COUNT }, () => new DifficultyClass())
  IsComputerParanoid: boolean = true
  IsCurleyShuffle: boolean = false
  IsFlashLowPower: boolean = true
  IsCompEasyBonus: boolean = true
  IsFineDifficulty: boolean = false
  IsExplosiveHarvester: boolean = false
  IsHealthBar: boolean = true
  IsMCVDeploy: boolean = false
  IsAllyReveal: boolean = true
  IsSeparate: boolean = false
  IsTreeTarget: boolean = false
  IsMineAware: boolean = true
  IsTGrowth: boolean = true
  IsTSpread: boolean = true
  IsNamed: boolean = false
  IsAutoCrush: boolean = false
  IsSmartDefense: boolean = false
  IsScatter: boolean = false
  IsChronoKill: boolean = true
  ProneDamageBias: fixed = fixed(1, 2)
  QuakeDamagePercent: fixed = Fixed_From_ASCII('.33')
  QuakeChance: fixed = Fixed_From_ASCII('.2')
  GrowthRate: fixed = fixed(2)
  ShroudRate: fixed = fixed(4)
  CrateTime: fixed = fixed(10)
  TimerWarning: fixed = fixed(2)
  SonarTime: fixed = fixed(14)
  ChronoTime: fixed = fixed(3)
  ParaBombTime: fixed = fixed(14)
  ParaInfantryTime: fixed = fixed(2)
  ParaSaboteurTime: fixed = fixed(14)
  SpyTime: fixed = fixed(2)
  IronCurtainTime: fixed = fixed(14)
  GPSTime: fixed = fixed(1)
  NukeTime: fixed = fixed(14)
  SpeakDelay: fixed = fixed(2)
  DamageDelay: fixed = fixed(1)
  Gravity: number = 3
  GapShroudRadius: number = 10
  GapRegenInterval: fixed = Fixed_From_ASCII('.1')
  RadarJamRadius: number = 10 * CELL_LEPTON_W
  Incoming: number = MPH_IMMOBILE
  MinDamage: number = 1
  MaxDamage: number = 1000
  RepairStep: number = 5
  RepairPercent: fixed = fixed(1, 4)
  URepairStep: number = 5
  URepairPercent: fixed = fixed(1, 4)
  RepairRate: fixed = Fixed_From_ASCII('.016')
  ConditionGreen: fixed = fixed(1)
  ConditionYellow: fixed = fixed(1, 2)
  ConditionRed: fixed = fixed(1, 4)
  RandomAnimateTime: fixed = Fixed_From_ASCII('.083')
  BailCount: number = 28
  GoldValue: number = 35
  GemValue: number = 110
  AircraftMax: number = 100
  AnimMax: number = 100
  BuildingMax: number = 500
  BulletMax: number = 40
  FactoryMax: number = 20
  InfantryMax: number = 500
  OverlayMax: number = 1
  SmudgeMax: number = 1
  TeamMax: number = 60
  TeamTypeMax: number = 60
  TemplateMax: number = 1
  TerrainMax: number = 500
  TriggerMax: number = 60
  UnitMax: number = 500
  VesselMax: number = 100
  ProjectileMax: number = 20
  WeaponMax: number = 20
  WarheadMax: number = 20
  TrigTypeMax: number = 80
  CloseEnoughDistance: number = 0x0280
  StrayDistance: number = 0x0200
  CrushDistance: number = 0x0180
  CrateRadius: number = 0x0280
  HomingScatter: number = 0x0200
  BallisticScatter: number = 0x0100
  RefundPercent: fixed = fixed(1, 2)
  IronCurtainDuration: fixed = fixed(1, 2)
  BridgeStrength: number = 1000
  BuildSpeedBias: fixed = fixed(1)
  C4Delay: fixed = Fixed_From_ASCII('.03')
  RepairThreshhold: number = 1000
  PathDelay: fixed = Fixed_From_ASCII('.016')
  MovieTime: fixed = fixed(1, 4)
  ChronoTechLevel: number = 1
  TiberiumShortScan: number = 0x0600
  TiberiumLongScan: number = 0x2000

  Process(ini: CCINIClass): boolean {
    this.General(ini)
    this.MPlayer(ini)
    this.Recharge(ini)
    this.Heap_Maximums(ini)
    this.AI(ini)
    this.Powerups(ini)
    this.Land_Types(ini)
    this.Themes(ini)
    this.IQ(ini)
    this.Objects(ini)
    this.Difficulty(ini)
    return true
  }

  General(ini: CCINIClass): boolean {
    const GENERAL = 'General'
    const AFTERMATH = 'Aftermath'

    if (ini.Is_Present(AFTERMATH)) {
      G.NewUnitsEnabled = ini.Get_Int(AFTERMATH, 'NewUnitsEnabled', 0) !== 0
      G.MTankDistance = ini.Get_Int(AFTERMATH, 'MTankDistance', G.MTankDistance)
      G.QuakeUnitDamage = ini.Get_Fixed(AFTERMATH, 'QuakeUnitDamage', G.QuakeUnitDamage)
      G.QuakeBuildingDamage = ini.Get_Fixed(AFTERMATH, 'QuakeBuildingDamage', G.QuakeBuildingDamage)
      G.QuakeInfantryDamage = ini.Get_Int(AFTERMATH, 'QuakeInfantryDamage', G.QuakeInfantryDamage)
      G.QuakeDelay = ini.Get_Int(AFTERMATH, 'QuakeDelay', G.QuakeDelay)
      G.ChronoTankDuration = ini.Get_Fixed(AFTERMATH, 'ChronoTankDuration', G.ChronoTankDuration)
      G.CarrierLaunchDelay = ini.Get_Int(AFTERMATH, 'CarrierLaunchDelay', 120)
      G.EngineerDamage = ini.Get_Fixed(AFTERMATH, 'EngineerDamage', G.EngineerDamage)
      G.EngineerCaptureLevel = ini.Get_Fixed(AFTERMATH, 'EngineerCaptureLevel', G.EngineerCaptureLevel)
    }

    if (ini.Is_Present(GENERAL)) {
      this.TurboBoost = ini.Get_Fixed(GENERAL, 'TurboBoost', this.TurboBoost)
      this.BadgerBombCount = ini.Get_Int(GENERAL, 'BadgerBombCount', this.BadgerBombCount)
      this.IsCurleyShuffle = ini.Get_Bool(GENERAL, 'CurleyShuffle', this.IsCurleyShuffle)
      this.IsFlashLowPower = ini.Get_Bool(GENERAL, 'FlashLowPower', this.IsFlashLowPower)
      this.IsChronoKill = ini.Get_Bool(GENERAL, 'ChronoKillCargo', this.IsChronoKill)
      this.ChronoDuration = ini.Get_Fixed(GENERAL, 'ChronoDuration', this.ChronoDuration)
      this.IsFineDifficulty = ini.Get_Bool(GENERAL, 'FineDiffControl', this.IsFineDifficulty)
      this.WaterCrateChance = ini.Get_Fixed(GENERAL, 'WaterCrateChance', this.WaterCrateChance)
      this.SoloCrateMoney = ini.Get_Int(GENERAL, 'SoloCrateMoney', this.SoloCrateMoney)
      this.ParaBombTechLevel = ini.Get_Int(GENERAL, 'ParabombTech', this.ParaBombTechLevel)
      this.GPSTechLevel = ini.Get_Int(GENERAL, 'GPSTechLevel', this.GPSTechLevel)
      this.UnitCrateType = ini.Get_UnitType(GENERAL, 'UnitCrateType', this.UnitCrateType)
      // The original reads this one as a number and keeps its lowest bit, so 'yes' means no.
      this.IsExplosiveHarvester = (Fixed_To_Int(ini.Get_Fixed(GENERAL, 'OreExplosive', fixed(Number(this.IsExplosiveHarvester)))) & 1) !== 0
      this.GapRegenInterval = ini.Get_Fixed(GENERAL, 'GapRegenInterval', this.GapRegenInterval)
      this.TeamDelay = ini.Get_Fixed(GENERAL, 'TeamDelay', this.TeamDelay)
      this.CloakDelay = ini.Get_Fixed(GENERAL, 'SubmergeDelay', this.CloakDelay)
      this.GameSpeedBias = ini.Get_Fixed(GENERAL, 'GameSpeedBias', this.GameSpeedBias)
      this.NervousBias = ini.Get_Fixed(GENERAL, 'BaseBias', this.NervousBias)
      this.ExplosionSpread = ini.Get_Fixed(GENERAL, 'ExpSpread', this.ExplosionSpread)
      this.SupressRadius = ini.Get_Lepton(GENERAL, 'FireSupress', this.SupressRadius)
      this.ParaInfantryTechLevel = ini.Get_Int(GENERAL, 'ParaTech', this.ParaInfantryTechLevel)
      this.SpyPlaneTechLevel = ini.Get_Int(GENERAL, 'SpyPlaneTech', this.SpyPlaneTechLevel)
      this.SilverCrate = ini.Get_CrateType(GENERAL, 'SilverCrate', this.SilverCrate)
      this.WoodCrate = ini.Get_CrateType(GENERAL, 'WoodCrate', this.WoodCrate)
      this.WaterCrate = ini.Get_CrateType(GENERAL, 'WaterCrate', this.WaterCrate)
      this.CrateMinimum = ini.Get_Int(GENERAL, 'CrateMinimum', this.CrateMinimum)
      this.CrateMaximum = ini.Get_Int(GENERAL, 'CrateMaximum', this.CrateMaximum)
      this.IsScatter = ini.Get_Bool(GENERAL, 'PlayerScatter', this.IsScatter)
      this.IsSmartDefense = ini.Get_Bool(GENERAL, 'PlayerReturnFire', this.IsSmartDefense)
      this.IsAutoCrush = ini.Get_Bool(GENERAL, 'PlayerAutoCrush', this.IsAutoCrush)
      this.IsNamed = ini.Get_Bool(GENERAL, 'NamedCivilians', this.IsNamed)
      this.IsTGrowth = ini.Get_Bool(GENERAL, 'OreGrows', this.IsTGrowth)
      this.IsTSpread = ini.Get_Bool(GENERAL, 'OreSpreads', this.IsTSpread)
      this.IsMineAware = ini.Get_Bool(GENERAL, 'MineAware', this.IsMineAware)
      this.IsTreeTarget = ini.Get_Bool(GENERAL, 'TreeTargeting', this.IsTreeTarget)
      this.IsSeparate = ini.Get_Bool(GENERAL, 'SeparateAircraft', this.IsSeparate)
      this.DropZoneRadius = ini.Get_Lepton(GENERAL, 'DropZoneRadius', this.DropZoneRadius)
      this.MessageDelay = ini.Get_Fixed(GENERAL, 'MessageDelay', this.MessageDelay)
      this.SavourDelay = ini.Get_Fixed(GENERAL, 'SavourDelay', this.SavourDelay)
      this.AVMineDamage = ini.Get_Int(GENERAL, 'AVMineDamage', this.AVMineDamage)
      this.APMineDamage = ini.Get_Int(GENERAL, 'APMineDamage', this.APMineDamage)
      this.BaseDefenseDelay = ini.Get_Fixed(GENERAL, 'BaseDefenseDelay', this.BaseDefenseDelay)
      this.SuspendPriority = ini.Get_Int(GENERAL, 'SuspendPriority', this.SuspendPriority)
      this.SuspendDelay = ini.Get_Fixed(GENERAL, 'SuspendDelay', this.SuspendDelay)
      this.SurvivorFraction = ini.Get_Fixed(GENERAL, 'SurvivorRate', this.SurvivorFraction)
      this.RadarJamRadius = ini.Get_Lepton(GENERAL, 'RadarJamRadius', this.RadarJamRadius)
      this.ReloadRate = ini.Get_Fixed(GENERAL, 'ReloadRate', this.ReloadRate)
      this.RandomAnimateTime = ini.Get_Fixed(GENERAL, 'IdleActionFrequency', this.RandomAnimateTime)
      this.BuildupTime = ini.Get_Fixed(GENERAL, 'BuildupTime', this.BuildupTime)
      this.OreDumpRate = ini.Get_Int(GENERAL, 'OreTruckRate', this.OreDumpRate)
      this.AtomDamage = ini.Get_Int(GENERAL, 'AtomDamage', this.AtomDamage)
      this.BailCount = ini.Get_Int(GENERAL, 'BailCount', this.BailCount)
      this.BallisticScatter = ini.Get_Lepton(GENERAL, 'BallisticScatter', this.BallisticScatter)
      this.BridgeStrength = ini.Get_Int(GENERAL, 'BridgeStrength', this.BridgeStrength)
      this.BuildSpeedBias = ini.Get_Fixed(GENERAL, 'BuildSpeed', this.BuildSpeedBias)
      this.ConditionGreen = fixed(1)
      this.ConditionRed = ini.Get_Fixed(GENERAL, 'ConditionRed', this.ConditionRed)
      this.ConditionYellow = ini.Get_Fixed(GENERAL, 'ConditionYellow', this.ConditionYellow)
      this.CrateRadius = ini.Get_Lepton(GENERAL, 'CrateRadius', this.CrateRadius)
      this.CrushDistance = ini.Get_Lepton(GENERAL, 'Crush', this.CrushDistance)
      this.DamageDelay = ini.Get_Fixed(GENERAL, 'DamageDelay', this.DamageDelay)
      this.GapShroudRadius = ini.Get_Int(GENERAL, 'GapRadius', this.GapShroudRadius)
      this.GemValue = ini.Get_Int(GENERAL, 'GemValue', this.GemValue)
      this.GoldValue = ini.Get_Int(GENERAL, 'GoldValue', this.GoldValue)
      this.Gravity = ini.Get_Int(GENERAL, 'Gravity', this.Gravity)
      this.GrowthRate = ini.Get_Fixed(GENERAL, 'GrowthRate', this.GrowthRate)
      this.HomingScatter = ini.Get_Lepton(GENERAL, 'HomingScatter', this.HomingScatter)
      this.Incoming = ini.Get_MPHType(GENERAL, 'Incoming', MPH_IMMOBILE)
      this.IronCurtainDuration = ini.Get_Fixed(GENERAL, 'IronCurtain', this.IronCurtainDuration)
      this.IsAllyReveal = ini.Get_Bool(GENERAL, 'AllyReveal', this.IsAllyReveal)
      this.IsHealthBar = ini.Get_Bool(GENERAL, 'EnemyHealth', this.IsHealthBar)
      this.IsMCVDeploy = ini.Get_Bool(GENERAL, 'MCVUndeploy', this.IsMCVDeploy)
      this.MaxDamage = ini.Get_Int(GENERAL, 'MaxDamage', this.MaxDamage)
      this.MinDamage = ini.Get_Int(GENERAL, 'MinDamage', this.MinDamage)
      this.ProneDamageBias = ini.Get_Fixed(GENERAL, 'ProneDamage', this.ProneDamageBias)
      this.QuakeDamagePercent = ini.Get_Fixed(GENERAL, 'QuakeDamage', this.QuakeDamagePercent)
      this.QuakeChance = ini.Get_Fixed(GENERAL, 'QuakeChance', this.QuakeChance)
      this.RefundPercent = ini.Get_Fixed(GENERAL, 'RefundPercent', this.RefundPercent)
      this.RepairPercent = ini.Get_Fixed(GENERAL, 'RepairPercent', this.RepairPercent)
      this.RepairStep = ini.Get_Int(GENERAL, 'RepairStep', this.RepairStep)
      this.URepairPercent = ini.Get_Fixed(GENERAL, 'URepairPercent', this.URepairPercent)
      this.URepairStep = ini.Get_Int(GENERAL, 'URepairStep', this.URepairStep)
      this.RepairRate = ini.Get_Fixed(GENERAL, 'RepairRate', this.RepairRate)
      this.ShroudRate = ini.Get_Fixed(GENERAL, 'ShroudRate', this.ShroudRate)
      this.SpeakDelay = ini.Get_Fixed(GENERAL, 'SpeakDelay', this.SpeakDelay)
      this.StrayDistance = ini.Get_Lepton(GENERAL, 'Stray', this.StrayDistance)
      this.CloseEnoughDistance = ini.Get_Lepton(GENERAL, 'CloseEnough', this.CloseEnoughDistance)
      this.TimerWarning = ini.Get_Fixed(GENERAL, 'TimerWarning', this.TimerWarning)
      this.MovieTime = ini.Get_Fixed(GENERAL, 'MovieTime', this.MovieTime)
      this.C4Delay = ini.Get_Fixed(GENERAL, 'C4Delay', this.C4Delay)
      this.ChronoTechLevel = ini.Get_Int(GENERAL, 'ChronoTechLevel', this.ChronoTechLevel)
      this.CrateTime = ini.Get_Fixed(GENERAL, 'CrateRegen', this.CrateTime)
      this.VortexRange = ini.Get_Lepton(GENERAL, 'VortexRange', this.VortexRange)
      // Without an entry this scales what the last file left, so it shrinks with each file that has this section.
      this.VortexSpeed = _Scale_To_256(ini.Get_Int(GENERAL, 'VortexSpeed', this.VortexSpeed))
      this.VortexDamage = ini.Get_Int(GENERAL, 'VortexDamage', this.VortexDamage)
      this.VortexChance = ini.Get_Fixed(GENERAL, 'VortexChance', this.VortexChance)

      ChronalVortex.Set_Range(Math.trunc(this.VortexRange / CELL_LEPTON_W))
      ChronalVortex.Set_Speed(this.VortexSpeed)
      ChronalVortex.Set_Damage(this.VortexDamage)

      return true
    }
    return false
  }

  MPlayer(ini: CCINIClass): boolean {
    const MPLAYER = 'MultiplayerDefaults'
    if (ini.Is_Present(MPLAYER)) {
      this.MPDefaultMoney = ini.Get_Int(MPLAYER, 'Money', this.MPDefaultMoney)
      this.MPMaxMoney = ini.Get_Int(MPLAYER, 'MaxMoney', this.MPMaxMoney)
      this.IsMPShadowGrow = ini.Get_Bool(MPLAYER, 'ShadowGrow', this.IsMPShadowGrow)
      this.IsMPBasesOn = ini.Get_Bool(MPLAYER, 'Bases', this.IsMPBasesOn)
      this.IsMPTiberiumGrow = ini.Get_Bool(MPLAYER, 'OreGrows', this.IsMPTiberiumGrow)
      this.IsMPCrates = ini.Get_Bool(MPLAYER, 'Crates', this.IsMPCrates)
      this.IsMPCaptureTheFlag = ini.Get_Bool(MPLAYER, 'CaptureTheFlag', this.IsMPCaptureTheFlag)
      return true
    }
    return false
  }

  Recharge(ini: CCINIClass): boolean {
    const RECHARGE = 'Recharge'
    if (ini.Is_Present(RECHARGE)) {
      this.SonarTime = ini.Get_Fixed(RECHARGE, 'Sonar', this.SonarTime)
      this.ChronoTime = ini.Get_Fixed(RECHARGE, 'Chrono', this.ChronoTime)
      this.ParaBombTime = ini.Get_Fixed(RECHARGE, 'ParaBomb', this.ParaBombTime)
      this.ParaInfantryTime = ini.Get_Fixed(RECHARGE, 'Paratrooper', this.ParaInfantryTime)
      this.SpyTime = ini.Get_Fixed(RECHARGE, 'SpyPlane', this.SpyTime)
      this.IronCurtainTime = ini.Get_Fixed(RECHARGE, 'IronCurtain', this.IronCurtainTime)
      this.GPSTime = ini.Get_Fixed(RECHARGE, 'GPS', this.GPSTime)
      this.NukeTime = ini.Get_Fixed(RECHARGE, 'Nuke', this.NukeTime)
      return true
    }
    return false
  }

  Heap_Maximums(ini: CCINIClass): boolean {
    /*
    **	Heap maximum values.
    */
    const MAXIMUMS = 'Maximums'
    if (ini.Is_Present(MAXIMUMS)) {
      this.MaxPlayers = ini.Get_Int(MAXIMUMS, 'Players', this.MaxPlayers)
      this.AircraftMax = ini.Get_Int(MAXIMUMS, 'Aircraft', this.AircraftMax)
      this.AnimMax = ini.Get_Int(MAXIMUMS, 'Anim', this.AnimMax)
      this.BuildingMax = ini.Get_Int(MAXIMUMS, 'Building', this.BuildingMax)
      this.BulletMax = ini.Get_Int(MAXIMUMS, 'Bullet', this.BulletMax)
      this.FactoryMax = ini.Get_Int(MAXIMUMS, 'Factory', this.FactoryMax)
      this.InfantryMax = ini.Get_Int(MAXIMUMS, 'Infantry', this.InfantryMax)
      this.OverlayMax = ini.Get_Int(MAXIMUMS, 'Overlay', this.OverlayMax)
      this.SmudgeMax = ini.Get_Int(MAXIMUMS, 'Smudge', this.SmudgeMax)
      this.TeamMax = ini.Get_Int(MAXIMUMS, 'Team', this.TeamMax)
      this.TeamTypeMax = ini.Get_Int(MAXIMUMS, 'TeamType', this.TeamTypeMax)
      this.TemplateMax = ini.Get_Int(MAXIMUMS, 'Template', this.TemplateMax)
      this.TerrainMax = ini.Get_Int(MAXIMUMS, 'Terrain', this.TerrainMax)
      this.TriggerMax = ini.Get_Int(MAXIMUMS, 'Trigger', this.TriggerMax)
      this.UnitMax = ini.Get_Int(MAXIMUMS, 'Unit', this.UnitMax)
      this.VesselMax = ini.Get_Int(MAXIMUMS, 'Vessel', this.VesselMax)
      this.ProjectileMax = ini.Get_Int(MAXIMUMS, 'Projectile', this.ProjectileMax)
      this.WeaponMax = ini.Get_Int(MAXIMUMS, 'Weapon', this.WeaponMax)
      this.WarheadMax = ini.Get_Int(MAXIMUMS, 'Warhead', this.WarheadMax)
      this.TrigTypeMax = ini.Get_Int(MAXIMUMS, 'TrigType', this.TrigTypeMax)
    }

    /*
    **	Any heaps that use the maximums that were just loaded, must
    **	be initialized as necessary.
    */
    Warheads.Set_Heap(this.WarheadMax)
    for (const name of [
      'SA', 'HE', 'AP', 'Fire', 'HollowPoint', 'Super', 'Organic', 'Nuke', 'Mechanical',
    ]) WarheadTypeClass.New(name)

    Weapons.Set_Heap(this.WeaponMax)
    for (const name of [
      'Colt45', 'ZSU-23', 'Vulcan', 'Maverick', 'Camera', 'FireballLauncher', 'Sniper', 'ChainGun', 'Pistol', 'M1Carbine', 'Dragon',
      'Hellfire', 'Grenade', '75mm', '90mm', '105mm', '120mm', 'TurretGun', 'MammothTusk', '155mm', 'M60mg', 'Napalm', 'TeslaZap', 'Nike',
      '8Inch', 'Stinger', 'TorpTube', '2Inch', 'DepthCharge', 'ParaBomb', 'DogJaw', 'Heal', 'SCUD', 'Flamer', 'RedEye', 'Mandible',
      'PortaTesla', 'GoodWrench', 'SubSCUD', 'TTankZap', 'APTusk', 'Democharge', 'AirAssault',
    ]) WeaponTypeClass.New(name)

    return true
  }

  AI(ini: CCINIClass): boolean {
    const AI = 'AI'
    if (ini.Is_Present(AI)) {
      this.AttackInterval = ini.Get_Fixed(AI, 'AttackInterval', this.AttackInterval)
      this.AttackDelay = ini.Get_Fixed(AI, 'AttackDelay', this.AttackDelay)
      this.PatrolTime = ini.Get_Fixed(AI, 'PatrolScan', this.PatrolTime)
      this.RepairThreshhold = ini.Get_Int(AI, 'CreditReserve', this.RepairThreshhold)
      this.PathDelay = ini.Get_Fixed(AI, 'PathDelay', this.PathDelay)
      this.TiberiumShortScan = ini.Get_Lepton(AI, 'OreNearScan', this.TiberiumShortScan)
      this.TiberiumLongScan = ini.Get_Lepton(AI, 'OreFarScan', this.TiberiumLongScan)
      this.AutocreateTime = ini.Get_Fixed(AI, 'AutocreateTime', this.AutocreateTime)
      this.InfantryReserve = ini.Get_Int(AI, 'InfantryReserve', this.InfantryReserve)
      this.InfantryBaseMult = ini.Get_Int(AI, 'InfantryBaseMult', this.InfantryBaseMult)
      this.PowerSurplus = ini.Get_Int(AI, 'PowerSurplus', this.PowerSurplus)
      this.BaseSizeAdd = ini.Get_Int(AI, 'BaseSizeAdd', this.BaseSizeAdd)
      this.RefineryRatio = ini.Get_Fixed(AI, 'RefineryRatio', this.RefineryRatio)
      this.RefineryLimit = ini.Get_Int(AI, 'RefineryLimit', this.RefineryLimit)
      this.BarracksRatio = ini.Get_Fixed(AI, 'BarracksRatio', this.BarracksRatio)
      this.BarracksLimit = ini.Get_Int(AI, 'BarracksLimit', this.BarracksLimit)
      this.WarRatio = ini.Get_Fixed(AI, 'WarRatio', this.WarRatio)
      this.WarLimit = ini.Get_Int(AI, 'WarLimit', this.WarLimit)
      this.DefenseRatio = ini.Get_Fixed(AI, 'DefenseRatio', this.DefenseRatio)
      this.DefenseLimit = ini.Get_Int(AI, 'DefenseLimit', this.DefenseLimit)
      this.AARatio = ini.Get_Fixed(AI, 'AARatio', this.AARatio)
      this.AALimit = ini.Get_Int(AI, 'AALimit', this.AALimit)
      this.TeslaRatio = ini.Get_Fixed(AI, 'TeslaRatio', this.TeslaRatio)
      this.TeslaLimit = ini.Get_Int(AI, 'TeslaLimit', this.TeslaLimit)
      this.HelipadRatio = ini.Get_Fixed(AI, 'HelipadRatio', this.HelipadRatio)
      this.HelipadLimit = ini.Get_Int(AI, 'HelipadLimit', this.HelipadLimit)
      this.AirstripRatio = ini.Get_Fixed(AI, 'AirstripRatio', this.AirstripRatio)
      this.AirstripLimit = ini.Get_Int(AI, 'AirstripLimit', this.AirstripLimit)
      this.IsCompEasyBonus = ini.Get_Bool(AI, 'CompEasyBonus', this.IsCompEasyBonus)
      this.IsComputerParanoid = ini.Get_Bool(AI, 'Paranoid', this.IsComputerParanoid)
      this.PowerEmergencyFraction = ini.Get_Fixed(AI, 'PowerEmergency', this.PowerEmergencyFraction)
      return true
    }
    return false
  }

  Powerups(ini: CCINIClass): boolean {
    const POWERUPS = 'Powerups'
    if (ini.Is_Present(POWERUPS)) {
      for (let crate = CRATE_FIRST; crate < CRATE_COUNT; crate++) {
        const [share, anim, data] = Tokens(ini.Get_String(POWERUPS, CrateNames[crate]!, '0,NONE'))

        /*
        **	Share odds.
        */
        if (share !== undefined) CrateShares[crate] = atoi(strtrim(share))

        /*
        **	Animation to use.
        */
        if (anim !== undefined) CrateAnims[crate] = Anim_From_Name(strtrim(anim))

        /*
        **	Optional data number.
        */
        if (data !== undefined) {
          CrateData[crate] = /[.%]/.test(data) ? Int_Times_Fixed(256, Fixed_From_ASCII(data)) : atoi(strtrim(data))
        }
      }
      return true
    }
    return false
  }

  Land_Types(ini: CCINIClass): boolean {
    /*
    **	Fetch the movement characteristic data for terrain types.
    */
    const _lands = ['Clear', 'Road', 'Water', 'Rock', 'Wall', 'Ore', 'Beach', 'Rough', 'River']
    for (let land = LAND_FIRST; land < LAND_COUNT; land++) {
      const section = _lands[land]!
      const gptr = Ground[land]!

      if (ini.Is_Present(section)) {
        gptr.Cost[SPEED_FOOT] = Sub_Saturate(ini.Get_Fixed(section, 'Foot', fixed(1)), fixed(1))
        gptr.Cost[SPEED_TRACK] = Sub_Saturate(ini.Get_Fixed(section, 'Track', fixed(1)), fixed(1))
        gptr.Cost[SPEED_WHEEL] = Sub_Saturate(ini.Get_Fixed(section, 'Wheel', fixed(1)), fixed(1))
        gptr.Cost[SPEED_WINGED] = Sub_Saturate(fixed(1), fixed(1))
        gptr.Cost[SPEED_FLOAT] = Sub_Saturate(ini.Get_Fixed(section, 'Float', fixed(1)), fixed(1))
        gptr.Build = ini.Get_Bool(section, 'Buildable', false)
      }
    }
    return true
  }

  Themes(ini: CCINIClass): boolean {
    const THEMECONTROL = 'ThemeControl'

    if (ini.Is_Present(THEMECONTROL)) {
      for (let theme = THEME_FIRST; theme < THEME_COUNT; theme++) {
        if (ini.Is_Present(THEMECONTROL, Theme.Base_Name(theme))) {
          let scen = 1
          let owners = HOUSEF_ALLIES | HOUSEF_SOVIET | HOUSEF_OTHERS

          const [scenario, owner] = Tokens(ini.Get_String(THEMECONTROL, Theme.Base_Name(theme), ''))
          if (scenario !== undefined) scen = atoi(scenario)
          if (owner !== undefined) owners = Owner_From_Name(owner)

          Theme.Set_Theme_Data(theme, scen, owners)
        }
      }
      return true
    }
    return false
  }

  IQ(ini: CCINIClass): boolean {
    const IQCONTROL = 'IQ'
    if (ini.Is_Present(IQCONTROL)) {
      this.MaxIQ = ini.Get_Int(IQCONTROL, 'MaxIQLevels', this.MaxIQ)
      this.IQSuperWeapons = ini.Get_Int(IQCONTROL, 'SuperWeapons', this.IQSuperWeapons)
      this.IQProduction = ini.Get_Int(IQCONTROL, 'Production', this.IQProduction)
      this.IQGuardArea = ini.Get_Int(IQCONTROL, 'GuardArea', this.IQGuardArea)
      this.IQRepairSell = ini.Get_Int(IQCONTROL, 'RepairSell', this.IQRepairSell)
      this.IQCrush = ini.Get_Int(IQCONTROL, 'AutoCrush', this.IQCrush)
      this.IQScatter = ini.Get_Int(IQCONTROL, 'Scatter', this.IQScatter)
      this.IQContentScan = ini.Get_Int(IQCONTROL, 'ContentScan', this.IQContentScan)
      this.IQAircraft = ini.Get_Int(IQCONTROL, 'Aircraft', this.IQAircraft)
      this.IQHarvester = ini.Get_Int(IQCONTROL, 'Harvester', this.IQHarvester)
      this.IQSellBack = ini.Get_Int(IQCONTROL, 'SellBack', this.IQSellBack)

      return true
    }
    return false
  }

  Objects(ini: CCINIClass): boolean {
    /*
    **	Fetch the game object values from the rules file.
    */
    for (const warhead of Warheads.ActivePointers) warhead.Read_INI(ini)
    for (const bullet of BulletTypes.ActivePointers) bullet.Read_INI(ini)
    for (const weapon of Weapons.ActivePointers) weapon.Read_INI(ini)
    for (const unit of UnitTypes.ActivePointers) unit.Read_INI(ini)
    for (const infantry of InfantryTypes.ActivePointers) infantry.Read_INI(ini)
    for (const vessel of VesselTypes.ActivePointers) vessel.Read_INI(ini)
    for (const aircraft of AircraftTypes.ActivePointers) aircraft.Read_INI(ini)
    for (const building of BuildingTypes.ActivePointers) building.Read_INI(ini)

    /*
    **	Fetch the house attribute override values.
    */
    for (let house = HOUSE_FIRST; house < HOUSE_COUNT; house++) {
      HouseTypeClass.As_Reference(house).Read_INI(ini)
    }

    /*
    **	Fetch the mission control values.
    */
    for (let mission = MISSION_FIRST; mission < MISSION_COUNT; mission++) {
      const miss = MissionControl[mission]!
      miss.Mission = mission
      miss.Read_INI(ini)
    }

    return true
  }

  Difficulty(ini: CCINIClass): boolean {
    Difficulty_Get(ini, this.Diff[DIFF_EASY]!, 'Easy')
    Difficulty_Get(ini, this.Diff[DIFF_NORMAL]!, 'Normal')
    Difficulty_Get(ini, this.Diff[DIFF_HARD]!, 'Difficult')
    return true
  }
}
