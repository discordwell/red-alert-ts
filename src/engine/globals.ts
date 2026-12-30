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

// Translated to TypeScript and changed: the globals of GLOBALS.CPP that the game's rules use.
// Heaps and single objects are constants. The plain variables are fields of G, since a module cannot assign to a variable of another one.
// Frame is in ftimer.ts, beside the timers that count from it. RandomNumber and NonCriticalRandomNumber are in random.ts.

import {
  MISSION_COUNT, HOUSE_COUNT, SPEED_NONE, THEATER_NONE, VOX_NONE, TFixedIHeapClass, CCINIClass, QueueClass, WWKeyboardClass, fixed, SDLG_NONE,
  AircraftClass, AircraftTypeClass, AnimClass, AnimTypeClass, BaseClass, BuildingClass, BuildingTypeClass, BulletClass, BulletTypeClass, ChronalVortexClass, CreditClass, EventClass, FactoryClass, HouseClass, HouseTypeClass, InfantryClass, InfantryTypeClass, LogicClass, MissionControlClass, MouseClass, OverlayClass, OverlayTypeClass, RulesClass, ScenarioClass, ScoreClass, SmudgeClass, SmudgeTypeClass, SpecialClass, TeamClass, TeamTypeClass, TemplateClass, TemplateTypeClass, TerrainClass, TerrainTypeClass, ThemeClass, TriggerClass, TriggerTypeClass, UnitClass, UnitTypeClass, VesselClass, VesselTypeClass, WarheadTypeClass, WeaponTypeClass,
  type CarryoverClass, type ObjectClass,
} from './all.ts'

export const Aircraft = new TFixedIHeapClass<AircraftClass>(() => new AircraftClass())
export const Anims = new TFixedIHeapClass<AnimClass>(() => new AnimClass())
export const Buildings = new TFixedIHeapClass<BuildingClass>(() => new BuildingClass())
export const Bullets = new TFixedIHeapClass<BulletClass>(() => new BulletClass())
export const Factories = new TFixedIHeapClass<FactoryClass>(() => new FactoryClass())
export const Houses = new TFixedIHeapClass<HouseClass>(() => new HouseClass())
export const Infantry = new TFixedIHeapClass<InfantryClass>(() => new InfantryClass())
export const Overlays = new TFixedIHeapClass<OverlayClass>(() => new OverlayClass())
export const Smudges = new TFixedIHeapClass<SmudgeClass>(() => new SmudgeClass())
export const Teams = new TFixedIHeapClass<TeamClass>(() => new TeamClass())
export const TeamTypes = new TFixedIHeapClass<TeamTypeClass>(() => new TeamTypeClass())
export const Templates = new TFixedIHeapClass<TemplateClass>(() => new TemplateClass())
export const Terrains = new TFixedIHeapClass<TerrainClass>(() => new TerrainClass())
export const Triggers = new TFixedIHeapClass<TriggerClass>(() => new TriggerClass())
export const Units = new TFixedIHeapClass<UnitClass>(() => new UnitClass())
export const Vessels = new TFixedIHeapClass<VesselClass>(() => new VesselClass())
export const TriggerTypes = new TFixedIHeapClass<TriggerTypeClass>(() => new TriggerTypeClass())
export const HouseTypes = new TFixedIHeapClass<HouseTypeClass>(() => new HouseTypeClass())
export const BuildingTypes = new TFixedIHeapClass<BuildingTypeClass>(() => new BuildingTypeClass())
export const AircraftTypes = new TFixedIHeapClass<AircraftTypeClass>(() => new AircraftTypeClass())
export const InfantryTypes = new TFixedIHeapClass<InfantryTypeClass>(() => new InfantryTypeClass())
export const BulletTypes = new TFixedIHeapClass<BulletTypeClass>(() => new BulletTypeClass())
export const AnimTypes = new TFixedIHeapClass<AnimTypeClass>(() => new AnimTypeClass())
export const UnitTypes = new TFixedIHeapClass<UnitTypeClass>(() => new UnitTypeClass())
export const VesselTypes = new TFixedIHeapClass<VesselTypeClass>(() => new VesselTypeClass())
export const TemplateTypes = new TFixedIHeapClass<TemplateTypeClass>(() => new TemplateTypeClass())
export const TerrainTypes = new TFixedIHeapClass<TerrainTypeClass>(() => new TerrainTypeClass())
export const OverlayTypes = new TFixedIHeapClass<OverlayTypeClass>(() => new OverlayTypeClass())
export const SmudgeTypes = new TFixedIHeapClass<SmudgeTypeClass>(() => new SmudgeTypeClass())
export const Weapons = new TFixedIHeapClass<WeaponTypeClass>(() => new WeaponTypeClass())
export const Warheads = new TFixedIHeapClass<WarheadTypeClass>(() => new WarheadTypeClass())

export const Rule = new RulesClass()
export const Scen = new ScenarioClass()
export const Logic = new LogicClass()
export const Theme = new ThemeClass()
export const Map = new MouseClass()
export const Score = new ScoreClass()
export const CreditDisplay = new CreditClass()
export const Special = new SpecialClass()
export const Base = new BaseClass()
export const ChronalVortex = new ChronalVortexClass()

export const RuleINI = new CCINIClass()
export const AftermathINI = new CCINIClass()
export const MissionControl = Array.from({ length: MISSION_COUNT }, () => new MissionControlClass())

/** The objects that the player has selected. */
export const CurrentObject: ObjectClass[] = []
const MAX_EVENTS = 64
/** Orders given in this tick, and orders that wait for theirs. */
export const OutList = new QueueClass<EventClass>(MAX_EVENTS)
export const DoList = new QueueClass<EventClass>(MAX_EVENTS * 64)

export const HouseTriggers: TriggerClass[][] = Array.from({ length: HOUSE_COUNT }, () => [])
export const MapTriggers: TriggerClass[] = []
export const LogicTriggers: TriggerClass[] = []

// The original has 10 places. A formation key pressed with a unit that has no team uses place 255 and writes past the end.
export const TeamMaxSpeed = new Int32Array(256)
export const TeamSpeed = new Int32Array(256)

/** Names that a mission gives to types, and the type each belongs to. */
export const NameOverride: (string | null)[] = Array.from({ length: 25 }, () => null)
export const NameIDOverride = new Int32Array(25)

/** Height of an aircraft in flight, in leptons (OBJECT.H). */
export const FLIGHT_LEVEL = 256

/** The queue of keys and clicks, and the pointer. The browser side fills it, and the game reads it at its own points. */
export const Keyboard = new WWKeyboardClass()
export const Get_Mouse_X = (): number => Keyboard.MouseX
export const Get_Mouse_Y = (): number => Keyboard.MouseY

export const G = {
  ScreenWidth: 640,
  ScreenHeight: 400,
  AllowVoice: true,
  SampleType: 1,
  GameInFocus: true,
  BreakoutAllowed: true,
  SpecialDialog: SDLG_NONE as number,
  Debug_Map: false,
  Debug_Unshroud: false,
  Debug_Flag: false,
  FormMove: false,
  FormSpeed: SPEED_NONE as number,
  FormMaxSpeed: 0,
  IsTanyaDead: false,
  SaveTanya: false,
  AntsEnabled: false,
  NewUnitsEnabled: false,
  SecretUnitsEnabled: false,
  // From here to EngineerCaptureLevel: what the constructor of RulesClass leaves. It runs after GLOBALS.CPP has set other values.
  MTankDistance: 30,
  CarrierLaunchDelay: 60,
  NewINIFormat: 0,
  TimeQuake: false,
  PendingTimeQuake: false,
  TimeQuakeCenter: 0,
  QuakeUnitDamage: fixed(0x80),
  QuakeBuildingDamage: fixed(0x40),
  QuakeInfantryDamage: 0,
  QuakeDelay: 120,
  ChronoTankDuration: fixed(0x300),
  EngineerDamage: fixed(1, 3),
  EngineerCaptureLevel: fixed(1, 4),
  UnitBuildPenalty: 100,
  SpeakQueue: VOX_NONE as number,
  PlayerPtr: null as HouseClass | null,
  PlayerWins: false,
  PlayerLoses: false,
  PlayerRestarts: false,
  PlayerAborts: false,
  PassedProximity: false,
  Whom: 0,
  /** Above zero while a mission is being set up. */
  ScenarioInit: 0,
  BuildLevel: 10,
  GameActive: false,
  LParam: 0,
  CurrentCell: 0,
  MapTriggerID: 0,
  LogicTriggerID: 0,
  Carryover: null as CarryoverClass | null,
  ScenarioCRC: 0,
  Seed: 0,
  CustomSeed: 0,
  LastTheater: THEATER_NONE as number,
  bAutoSonarPulse: false,
  bAftermathMultiplayer: false,
}
