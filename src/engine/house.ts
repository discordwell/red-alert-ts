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

import { BuildingClass, BuildingTypeClass, CCINIClass, CDTimerClass, FactoryClass, FootClass, ObjectClass, ObjectTypeClass, RegionClass, SuperClass, TeamTypeClass, TechnoClass, TechnoTypeClass, UnitClass, UnitTrackerClass, Untranslated, ZoneInfoType, Houses, type CCPtr, type fixed } from './all.ts'

export class HouseStaticClass {
  IQ: number = 0
  TechLevel: number = 0
  Allies: number = 0
  MaxUnit: number = 0
  MaxBuilding: number = 0
  MaxInfantry: number = 0
  MaxVessel: number = 0
  MaxAircraft: number = 0
  InitialCredits: number = 0
  Edge: number = 0
}

export class HouseClass {
  RTTI: number = 0
  ID: number = 0
  Class: CCPtr = -1
  Difficulty: number = 0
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
  ActLike: number = 0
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
  State: number = 0
  SuperWeapon: SuperClass[] = Array.from({ length: 8 }, () => new SuperClass())
  JustBuiltStructure: number = 0
  JustBuiltInfantry: number = 0
  JustBuiltUnit: number = 0
  JustBuiltAircraft: number = 0
  JustBuiltVessel: number = 0
  Blockage: number = 0
  RepairTimer: CDTimerClass = new CDTimerClass()
  AlertTime: CDTimerClass = new CDTimerClass()
  BorrowedTime: CDTimerClass = new CDTimerClass()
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
  CreditsSpent: number = 0
  HarvestedCredits: number = 0
  StolenBuildingsCredits: number = 0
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
  AircraftFactory: number = 0
  InfantryFactory: number = 0
  UnitFactory: number = 0
  VesselFactory: number = 0
  BuildingFactory: number = 0
  FlagLocation: number = 0
  FlagHome: number = 0
  UnitsKilled: Uint32Array = new Uint32Array(20)
  UnitsLost: number = 0
  BuildingsKilled: Uint32Array = new Uint32Array(20)
  BuildingsLost: number = 0
  WhoLastHurtMe: number = 0
  Center: number = 0
  Radius: number = 0
  ZoneInfo: ZoneInfoType[] = Array.from({ length: 5 }, () => new ZoneInfoType())
  LATime: number = 0
  LAType: number = 0
  LAZone: number = 0
  LAEnemy: number = 0
  ToCapture: number = 0
  RadarSpied: number = 0
  PointTotal: number = 0
  PreferredTarget: number = 0
  BQuantity: Int32Array = new Int32Array(84)
  UQuantity: Int32Array = new Int32Array(14)
  IQuantity: Int32Array = new Int32Array(24)
  AQuantity: Int32Array = new Int32Array(7)
  VQuantity: Int32Array = new Int32Array(5)
  Attack: CDTimerClass = new CDTimerClass()
  Enemy: number = 0
  AITimer: CDTimerClass = new CDTimerClass()
  UnitToTeleport: number = 0
  BuildStructure: number = 0
  BuildUnit: number = 0
  BuildInfantry: number = 0
  BuildAircraft: number = 0
  BuildVessel: number = 0
  Regions: RegionClass[] = Array.from({ length: 1156 }, () => new RegionClass())
  NukeDest: number = 0
  Allies: number = 0
  DamageTime: CDTimerClass = new CDTimerClass()
  TeamTime: CDTimerClass = new CDTimerClass()
  TriggerTime: CDTimerClass = new CDTimerClass()
  SpeakAttackDelay: CDTimerClass = new CDTimerClass()
  SpeakPowerDelay: CDTimerClass = new CDTimerClass()
  SpeakMoneyDelay: CDTimerClass = new CDTimerClass()
  SpeakMaxedDelay: CDTimerClass = new CDTimerClass()
  RemapColor: number = 0
  IniName: string = ''

  Random_Cell_In_Zone(_zone: number): number {
    throw new Untranslated('HouseClass::Random_Cell_In_Zone')
  }

  static Computer_Paranoid(): void {
    throw new Untranslated('HouseClass::Computer_Paranoid')
  }

  Is_Allowed_To_Ally(_house: number): boolean {
    throw new Untranslated('HouseClass::Is_Allowed_To_Ally')
  }

  Do_All_To_Hunt(): void {
    throw new Untranslated('HouseClass::Do_All_To_Hunt')
  }

  Super_Weapon_Handler(): void {
    throw new Untranslated('HouseClass::Super_Weapon_Handler')
  }

  Factory_Counter(_rtti: number): Int32Array | null {
    throw new Untranslated('HouseClass::Factory_Counter')
  }

  Factory_Count(_rtti: number): number {
    throw new Untranslated('HouseClass::Factory_Count')
  }

  Assign_Handicap(_handicap: number): number {
    throw new Untranslated('HouseClass::Assign_Handicap')
  }

  Find_Juicy_Target(_coord: number): number {
    throw new Untranslated('HouseClass::Find_Juicy_Target')
  }

  Where_To_Go(_object: FootClass | null): number {
    throw new Untranslated('HouseClass::Where_To_Go')
  }

  Zone_Cell(_zone: number): number {
    throw new Untranslated('HouseClass::Zone_Cell')
  }

  Which_Zone_Coordinate(_coord: number): number {
    throw new Untranslated('HouseClass::Which_Zone')
  }

  Which_Zone_Object(_object: ObjectClass | null): number {
    throw new Untranslated('HouseClass::Which_Zone')
  }

  Which_Zone_Cell(_cell: number): number {
    throw new Untranslated('HouseClass::Which_Zone')
  }

  Find_Cell_In_Zone(_techno: TechnoClass | null, _zone: number): number {
    throw new Untranslated('HouseClass::Find_Cell_In_Zone')
  }

  Begin_Production_Rttitype_Int(_type: number, _id: number): number {
    throw new Untranslated('HouseClass::Begin_Production')
  }

  Suspend_Production(_type: number): number {
    throw new Untranslated('HouseClass::Suspend_Production')
  }

  Abandon_Production(_type: number): number {
    throw new Untranslated('HouseClass::Abandon_Production')
  }

  Place_Object(_type: number, _cell: number): boolean {
    throw new Untranslated('HouseClass::Place_Object')
  }

  Manual_Place(_builder: BuildingClass | null, _object: BuildingClass | null): boolean {
    throw new Untranslated('HouseClass::Manual_Place')
  }

  Special_Weapon_AI(_id: number): void {
    throw new Untranslated('HouseClass::Special_Weapon_AI')
  }

  Place_Special_Blast(_id: number, _cell: number): boolean {
    throw new Untranslated('HouseClass::Place_Special_Blast')
  }

  Flag_Attach_Cell_Bool(_cell: number, _set_home?: boolean): boolean {
    throw new Untranslated('HouseClass::Flag_Attach')
  }

  Flag_Attach_Unit_Bool(_object: UnitClass | null, _set_home?: boolean): boolean {
    throw new Untranslated('HouseClass::Flag_Attach')
  }

  Flag_Remove(_target: number, _set_home?: boolean): boolean {
    throw new Untranslated('HouseClass::Flag_Remove')
  }

  Init_Data(_color: number, _house: number, _credits: number): void {
    throw new Untranslated('HouseClass::Init_Data')
  }

  Find_Build_Location(_building: BuildingClass | null): number {
    throw new Untranslated('HouseClass::Find_Build_Location')
  }

  Find_Building(_type: number, _zone?: number): BuildingClass | null {
    throw new Untranslated('HouseClass::Find_Building')
  }

  Name(): string {
    throw new Untranslated('HouseClass::Name')
  }

  Fire_Sale(): boolean {
    throw new Untranslated('HouseClass::Fire_Sale')
  }

  Is_Hack_Prevented(_rtti: number, _value: number): boolean {
    throw new Untranslated('HouseClass::Is_Hack_Prevented')
  }

  Is_No_YakMig(): boolean {
    throw new Untranslated('HouseClass::Is_No_YakMig')
  }

  Expert_AI(): number {
    throw new Untranslated('HouseClass::Expert_AI')
  }

  Production_Begun(_rtti: TechnoClass | null): void {
    throw new Untranslated('HouseClass::Production_Begun')
  }

  Sell_Wall(_cell: number): void {
    throw new Untranslated('HouseClass::Sell_Wall')
  }

  Flag_To_Die(): boolean {
    throw new Untranslated('HouseClass::Flag_To_Die')
  }

  Flag_To_Win(): boolean {
    throw new Untranslated('HouseClass::Flag_To_Win')
  }

  Flag_To_Lose(): boolean {
    throw new Untranslated('HouseClass::Flag_To_Lose')
  }

  Make_Ally_Housestype(_house: number): void {
    throw new Untranslated('HouseClass::Make_Ally')
  }

  Make_Ally_Object(_object: ObjectClass | null): void {
    throw new Untranslated('HouseClass::Make_Ally')
  }

  Make_Enemy_Housestype(_house: number): void {
    throw new Untranslated('HouseClass::Make_Enemy')
  }

  Make_Enemy_Object(_object: ObjectClass | null): void {
    throw new Untranslated('HouseClass::Make_Enemy')
  }

  Is_Ally_Housestype(_house: number): boolean {
    throw new Untranslated('HouseClass::Is_Ally')
  }

  Is_Ally_House(_house: HouseClass | null): boolean {
    throw new Untranslated('HouseClass::Is_Ally')
  }

  Is_Ally_Object(_object: ObjectClass | null): boolean {
    throw new Untranslated('HouseClass::Is_Ally')
  }

  AI(): void {
    throw new Untranslated('HouseClass::AI')
  }

  Can_Build_Rttitype_Int_Housestype(_rtti: number, _type: number, _house: number): boolean {
    throw new Untranslated('HouseClass::Can_Build')
  }

  Fetch_Factory(_rtti: number): FactoryClass | null {
    throw new Untranslated('HouseClass::Fetch_Factory')
  }

  Set_Factory(_rtti: number, _factory: FactoryClass | null): void {
    throw new Untranslated('HouseClass::Set_Factory')
  }

  Can_Build_Objecttype_Housestype(_type: ObjectTypeClass | null, _house: number): boolean {
    throw new Untranslated('HouseClass::Can_Build')
  }

  Get_Quantity_Aircrafttype(_aircraft: number): number {
    throw new Untranslated('HouseClass::Get_Quantity')
  }

  Get_Quantity_Structtype(_building: number): number {
    throw new Untranslated('HouseClass::Get_Quantity')
  }

  Remap_Table(_blushing?: boolean, _remap?: number): unknown {
    throw new Untranslated('HouseClass::Remap_Table')
  }

  Suggest_New_Object(_objectype: number, _kennel?: boolean): TechnoTypeClass | null {
    throw new Untranslated('HouseClass::Suggest_New_Object')
  }

  Suggest_New_Building(): BuildingTypeClass | null {
    throw new Untranslated('HouseClass::Suggest_New_Building')
  }

  Recalc_Center(): void {
    throw new Untranslated('HouseClass::Recalc_Center')
  }

  Does_Enemy_Building_Exist(_arg0: number): boolean {
    throw new Untranslated('HouseClass::Does_Enemy_Building_Exist')
  }

  Harvested(_tiberium: number): void {
    throw new Untranslated('HouseClass::Harvested')
  }

  Stole(_worth: number): void {
    throw new Untranslated('HouseClass::Stole')
  }

  Available_Money(): number {
    throw new Untranslated('HouseClass::Available_Money')
  }

  Spend_Money(_money: number): void {
    throw new Untranslated('HouseClass::Spend_Money')
  }

  Refund_Money(_money: number): void {
    throw new Untranslated('HouseClass::Refund_Money')
  }

  Attacked(): void {
    throw new Untranslated('HouseClass::Attacked')
  }

  Adjust_Power(_adjust: number): void {
    throw new Untranslated('HouseClass::Adjust_Power')
  }

  Adjust_Drain(_adjust: number): void {
    throw new Untranslated('HouseClass::Adjust_Drain')
  }

  Update_Spied_Power_Plants(): void {
    throw new Untranslated('HouseClass::Update_Spied_Power_Plants')
  }

  Adjust_Capacity(_adjust: number, _inanger?: boolean): number {
    throw new Untranslated('HouseClass::Adjust_Capacity')
  }

  Power_Fraction(): fixed {
    throw new Untranslated('HouseClass::Power_Fraction')
  }

  Tiberium_Fraction(): fixed {
    throw new Untranslated('HouseClass::Tiberium_Fraction')
  }

  Begin_Production_Void(): void {
    throw new Untranslated('HouseClass::Begin_Production')
  }

  Suggested_New_Team(_alertcheck?: boolean): TeamTypeClass | null {
    throw new Untranslated('HouseClass::Suggested_New_Team')
  }

  Adjust_Threat(_region: number, _threat: number): void {
    throw new Untranslated('HouseClass::Adjust_Threat')
  }

  Tracking_Remove(_techno: TechnoClass | null): void {
    throw new Untranslated('HouseClass::Tracking_Remove')
  }

  Tracking_Add(_techno: TechnoClass | null): void {
    throw new Untranslated('HouseClass::Tracking_Add')
  }

  Active_Remove(_techno: TechnoClass | null): void {
    throw new Untranslated('HouseClass::Active_Remove')
  }

  Active_Add(_techno: TechnoClass | null): void {
    throw new Untranslated('HouseClass::Active_Add')
  }

  Check_Attack(): number {
    throw new Untranslated('HouseClass::Check_Attack')
  }

  Check_Build_Power(): number {
    throw new Untranslated('HouseClass::Check_Build_Power')
  }

  Check_Build_Defense(): number {
    throw new Untranslated('HouseClass::Check_Build_Defense')
  }

  Check_Build_Offense(): number {
    throw new Untranslated('HouseClass::Check_Build_Offense')
  }

  Check_Build_Income(): number {
    throw new Untranslated('HouseClass::Check_Build_Income')
  }

  Check_Fire_Sale(): number {
    throw new Untranslated('HouseClass::Check_Fire_Sale')
  }

  Check_Build_Engineer(): number {
    throw new Untranslated('HouseClass::Check_Build_Engineer')
  }

  Check_Raise_Money(): number {
    throw new Untranslated('HouseClass::Check_Raise_Money')
  }

  Check_Raise_Power(): number {
    throw new Untranslated('HouseClass::Check_Raise_Power')
  }

  Check_Lower_Power(): number {
    throw new Untranslated('HouseClass::Check_Lower_Power')
  }

  AI_Attack(_urgency: number): boolean {
    throw new Untranslated('HouseClass::AI_Attack')
  }

  AI_Build_Power(_urgency: number): boolean {
    throw new Untranslated('HouseClass::AI_Build_Power')
  }

  AI_Build_Defense(_urgency: number): boolean {
    throw new Untranslated('HouseClass::AI_Build_Defense')
  }

  AI_Build_Offense(_urgency: number): boolean {
    throw new Untranslated('HouseClass::AI_Build_Offense')
  }

  AI_Build_Income(_urgency: number): boolean {
    throw new Untranslated('HouseClass::AI_Build_Income')
  }

  AI_Fire_Sale(_urgency: number): boolean {
    throw new Untranslated('HouseClass::AI_Fire_Sale')
  }

  AI_Build_Engineer(_urgency: number): boolean {
    throw new Untranslated('HouseClass::AI_Build_Engineer')
  }

  AI_Raise_Money(_urgency: number): boolean {
    throw new Untranslated('HouseClass::AI_Raise_Money')
  }

  AI_Raise_Power(_urgency: number): boolean {
    throw new Untranslated('HouseClass::AI_Raise_Power')
  }

  AI_Lower_Power(_urgency: number): boolean {
    throw new Untranslated('HouseClass::AI_Lower_Power')
  }

  Can_Make_Money(): boolean {
    throw new Untranslated('HouseClass::Can_Make_Money')
  }

  static Init(): void {
    throw new Untranslated('HouseClass::Init')
  }

  static One_Time(): void {
    throw new Untranslated('HouseClass::One_Time')
  }

  static As_Pointer(_house: number): HouseClass | null {
    throw new Untranslated('HouseClass::As_Pointer')
  }

  static Recalc_Attributes(): void {
    throw new Untranslated('HouseClass::Recalc_Attributes')
  }

  static Read_INI(_ini: CCINIClass): void {
    throw new Untranslated('HouseClass::Read_INI')
  }

  static Read_Flag_INI(_buffer: string): void {
    throw new Untranslated('HouseClass::Read_Flag_INI')
  }

  static Write_Flag_INI(_buffer: string): void {
    throw new Untranslated('HouseClass::Write_Flag_INI')
  }

  Detach_Target_Bool(_target: number, _all: boolean): void {
    throw new Untranslated('HouseClass::Detach')
  }

  Clobber_All(): void {
    throw new Untranslated('HouseClass::Clobber_All')
  }

  Blowup_All(): void {
    throw new Untranslated('HouseClass::Blowup_All')
  }

  MPlayer_Defeated(): void {
    throw new Untranslated('HouseClass::MPlayer_Defeated')
  }

  Tally_Score(): void {
    throw new Untranslated('HouseClass::Tally_Score')
  }

  Silo_Redraw_Check(_oldtib: number, _oldcap: number): void {
    throw new Untranslated('HouseClass::Silo_Redraw_Check')
  }

  AI_Building(): number {
    throw new Untranslated('HouseClass::AI_Building')
  }

  AI_Unit(): number {
    throw new Untranslated('HouseClass::AI_Unit')
  }

  AI_Vessel(): number {
    throw new Untranslated('HouseClass::AI_Vessel')
  }

  AI_Infantry(): number {
    throw new Untranslated('HouseClass::AI_Infantry')
  }

  AI_Aircraft(): number {
    throw new Untranslated('HouseClass::AI_Aircraft')
  }

  QuantityB(_index: number): number {
    throw new Untranslated('HouseClass::QuantityB')
  }

  QuantityU(_index: number): number {
    throw new Untranslated('HouseClass::QuantityU')
  }

  QuantityI(_index: number): number {
    throw new Untranslated('HouseClass::QuantityI')
  }

  QuantityA(_index: number): number {
    throw new Untranslated('HouseClass::QuantityA')
  }

  QuantityV(_index: number): number {
    throw new Untranslated('HouseClass::QuantityV')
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
