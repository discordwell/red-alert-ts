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

import { CCINIClass, Untranslated, type fixed } from './all.ts'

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

export class RulesClass {
  TurboBoost: fixed = 0
  AttackInterval: fixed = 0
  AttackDelay: fixed = 0
  PowerEmergencyFraction: fixed = 0
  BadgerBombCount: number = 0
  AirstripRatio: fixed = 0
  AirstripLimit: number = 0
  HelipadRatio: fixed = 0
  HelipadLimit: number = 0
  TeslaRatio: fixed = 0
  TeslaLimit: number = 0
  AARatio: fixed = 0
  AALimit: number = 0
  DefenseRatio: fixed = 0
  DefenseLimit: number = 0
  WarRatio: fixed = 0
  WarLimit: number = 0
  BarracksRatio: fixed = 0
  BarracksLimit: number = 0
  RefineryLimit: number = 0
  RefineryRatio: fixed = 0
  BaseSizeAdd: number = 0
  PowerSurplus: number = 0
  InfantryReserve: number = 0
  InfantryBaseMult: number = 0
  ChronoDuration: fixed = 0
  WaterCrateChance: fixed = 0
  SoloCrateMoney: number = 0
  GPSTechLevel: number = 0
  UnitCrateType: number = 0
  PatrolTime: fixed = 0
  TeamDelay: fixed = 0
  CloakDelay: fixed = 0
  GameSpeedBias: fixed = 0
  NervousBias: fixed = 0
  VortexRange: number = 0
  VortexSpeed: number = 0
  VortexDamage: number = 0
  VortexChance: fixed = 0
  ExplosionSpread: fixed = 0
  SupressRadius: number = 0
  ParaInfantryTechLevel: number = 0
  SpyPlaneTechLevel: number = 0
  ParaBombTechLevel: number = 0
  MaxIQ: number = 0
  IQSuperWeapons: number = 0
  IQProduction: number = 0
  IQGuardArea: number = 0
  IQRepairSell: number = 0
  IQCrush: number = 0
  IQScatter: number = 0
  IQContentScan: number = 0
  IQAircraft: number = 0
  IQHarvester: number = 0
  IQSellBack: number = 0
  SilverCrate: number = 0
  WoodCrate: number = 0
  WaterCrate: number = 0
  CrateMinimum: number = 0
  CrateMaximum: number = 0
  LZScanRadius: number = 0
  MPDefaultMoney: number = 0
  MPMaxMoney: number = 0
  IsMPShadowGrow: boolean = false
  IsMPBasesOn: boolean = false
  IsMPTiberiumGrow: boolean = false
  IsMPCrates: boolean = false
  IsMPAIPlayers: boolean = false
  IsMPCaptureTheFlag: boolean = false
  DropZoneRadius: number = 0
  MessageDelay: fixed = 0
  SavourDelay: fixed = 0
  AVMineDamage: number = 0
  APMineDamage: number = 0
  MaxPlayers: number = 0
  BaseDefenseDelay: fixed = 0
  SuspendPriority: number = 0
  SuspendDelay: fixed = 0
  SurvivorFraction: fixed = 0
  ReloadRate: fixed = 0
  AutocreateTime: fixed = 0
  BuildupTime: fixed = 0
  OreDumpRate: number = 0
  AtomDamage: number = 0
  Diff: DifficultyClass[] = Array.from({ length: 3 }, () => new DifficultyClass())
  IsComputerParanoid: boolean = false
  IsCurleyShuffle: boolean = false
  IsFlashLowPower: boolean = false
  IsCompEasyBonus: boolean = false
  IsFineDifficulty: boolean = false
  IsExplosiveHarvester: boolean = false
  IsHealthBar: boolean = false
  IsMCVDeploy: boolean = false
  IsAllyReveal: boolean = false
  IsSeparate: boolean = false
  IsTreeTarget: boolean = false
  IsMineAware: boolean = false
  IsTGrowth: boolean = false
  IsTSpread: boolean = false
  IsNamed: boolean = false
  IsAutoCrush: boolean = false
  IsSmartDefense: boolean = false
  IsScatter: boolean = false
  IsChronoKill: boolean = false
  ProneDamageBias: fixed = 0
  QuakeDamagePercent: fixed = 0
  QuakeChance: fixed = 0
  GrowthRate: fixed = 0
  ShroudRate: fixed = 0
  CrateTime: fixed = 0
  TimerWarning: fixed = 0
  SonarTime: fixed = 0
  ChronoTime: fixed = 0
  ParaBombTime: fixed = 0
  ParaInfantryTime: fixed = 0
  ParaSaboteurTime: fixed = 0
  SpyTime: fixed = 0
  IronCurtainTime: fixed = 0
  GPSTime: fixed = 0
  NukeTime: fixed = 0
  SpeakDelay: fixed = 0
  DamageDelay: fixed = 0
  Gravity: number = 0
  GapShroudRadius: number = 0
  GapRegenInterval: fixed = 0
  RadarJamRadius: number = 0
  Incoming: number = 0
  MinDamage: number = 0
  MaxDamage: number = 0
  RepairStep: number = 0
  RepairPercent: fixed = 0
  URepairStep: number = 0
  URepairPercent: fixed = 0
  RepairRate: fixed = 0
  ConditionGreen: fixed = 0
  ConditionYellow: fixed = 0
  ConditionRed: fixed = 0
  RandomAnimateTime: fixed = 0
  BailCount: number = 0
  GoldValue: number = 0
  GemValue: number = 0
  AircraftMax: number = 0
  AnimMax: number = 0
  BuildingMax: number = 0
  BulletMax: number = 0
  FactoryMax: number = 0
  InfantryMax: number = 0
  OverlayMax: number = 0
  SmudgeMax: number = 0
  TeamMax: number = 0
  TeamTypeMax: number = 0
  TemplateMax: number = 0
  TerrainMax: number = 0
  TriggerMax: number = 0
  UnitMax: number = 0
  VesselMax: number = 0
  ProjectileMax: number = 0
  WeaponMax: number = 0
  WarheadMax: number = 0
  TrigTypeMax: number = 0
  CloseEnoughDistance: number = 0
  StrayDistance: number = 0
  CrushDistance: number = 0
  CrateRadius: number = 0
  HomingScatter: number = 0
  BallisticScatter: number = 0
  RefundPercent: fixed = 0
  IronCurtainDuration: fixed = 0
  BridgeStrength: number = 0
  BuildSpeedBias: fixed = 0
  C4Delay: fixed = 0
  RepairThreshhold: number = 0
  PathDelay: fixed = 0
  MovieTime: fixed = 0
  ChronoTechLevel: number = 0
  TiberiumShortScan: number = 0
  TiberiumLongScan: number = 0

  Process(_file: CCINIClass): boolean {
    throw new Untranslated('RulesClass::Process')
  }

  General(_ini: CCINIClass): boolean {
    throw new Untranslated('RulesClass::General')
  }

  MPlayer(_ini: CCINIClass): boolean {
    throw new Untranslated('RulesClass::MPlayer')
  }

  Recharge(_ini: CCINIClass): boolean {
    throw new Untranslated('RulesClass::Recharge')
  }

  Heap_Maximums(_ini: CCINIClass): boolean {
    throw new Untranslated('RulesClass::Heap_Maximums')
  }

  AI(_ini: CCINIClass): boolean {
    throw new Untranslated('RulesClass::AI')
  }

  Powerups(_ini: CCINIClass): boolean {
    throw new Untranslated('RulesClass::Powerups')
  }

  Land_Types(_ini: CCINIClass): boolean {
    throw new Untranslated('RulesClass::Land_Types')
  }

  Themes(_ini: CCINIClass): boolean {
    throw new Untranslated('RulesClass::Themes')
  }

  IQ(_ini: CCINIClass): boolean {
    throw new Untranslated('RulesClass::IQ')
  }

  Objects(_ini: CCINIClass): boolean {
    throw new Untranslated('RulesClass::Objects')
  }

  Difficulty(_ini: CCINIClass): boolean {
    throw new Untranslated('RulesClass::Difficulty')
  }
}
