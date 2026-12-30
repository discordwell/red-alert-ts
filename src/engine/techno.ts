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

// Translated to TypeScript and changed: TECHNO.CPP and its header.

import { BuildingClass, BulletClass, CDTimerClass, CargoClass, CrewClass, DoorClass, FacingClass, FlasherClass, HouseClass, ObjectClass, RadioClass, StageClass, TechnoTypeClass, Untranslated, type CCPtr, type Ref, type fixed } from './all.ts'

export class TechnoClass extends RadioClass {
  static readonly BodyShape = [0, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
  Flasher = new FlasherClass()
  Stage = new StageClass()
  Cargo = new CargoClass()
  Door = new DoorClass()
  Crew: CrewClass = new CrewClass()
  IsUseless: boolean = false
  IsTickedOff: boolean = false
  IsCloakable: boolean = false
  IsLeader: boolean = false
  IsALoaner: boolean = false
  IsLocked: boolean = false
  IsInRecoilState: boolean = false
  IsTethered: boolean = false
  IsOwnedByPlayer: boolean = false
  IsDiscoveredByPlayer: boolean = false
  IsDiscoveredByComputer: boolean = false
  IsALemon: boolean = false
  IsSecondShot: boolean = false
  ArmorBias: fixed = 0
  FirepowerBias: fixed = 0
  IdleTimer: CDTimerClass = new CDTimerClass()
  IronCurtainCountDown: CDTimerClass = new CDTimerClass()
  SpiedBy: number = 0
  ArchiveTarget: number = 0
  House: CCPtr = -1
  Cloak: number = 0
  CloakingDevice: StageClass = new StageClass()
  CloakDelay: CDTimerClass = new CDTimerClass()
  TarCom: number = 0
  SuspendedTarCom: number = 0
  PrimaryFacing: FacingClass = new FacingClass()
  Arm: CDTimerClass = new CDTimerClass()
  Ammo: number = 0
  PurchasePrice: number = 0

  Is_Allowed_To_Retaliate(_source: TechnoClass | null): boolean {
    throw new Untranslated('TechnoClass::Is_Allowed_To_Retaliate')
  }

  Can_Teleport_Here(_cell: number): boolean {
    throw new Untranslated('TechnoClass::Can_Teleport_Here')
  }

  Is_In_Same_Zone(_cell: number): boolean {
    throw new Untranslated('TechnoClass::Is_In_Same_Zone')
  }

  override Is_Players_Army(): boolean {
    throw new Untranslated('TechnoClass::Is_Players_Army')
  }

  Combat_Damage(_which?: number): number {
    throw new Untranslated('TechnoClass::Combat_Damage')
  }

  Is_Ready_To_Cloak(): boolean {
    throw new Untranslated('TechnoClass::Is_Ready_To_Cloak')
  }

  How_Many_Survivors(): number {
    throw new Untranslated('TechnoClass::How_Many_Survivors')
  }

  Turret_Facing(): number {
    throw new Untranslated('TechnoClass::Turret_Facing')
  }

  Nearby_Location(_from?: TechnoClass | null): number {
    throw new Untranslated('TechnoClass::Nearby_Location')
  }

  Techno_Type_Class(): TechnoTypeClass | null {
    throw new Untranslated('TechnoClass::Techno_Type_Class')
  }

  Is_Visible_On_Radar(): boolean {
    throw new Untranslated('TechnoClass::Is_Visible_On_Radar')
  }

  Anti_Air(): number {
    throw new Untranslated('TechnoClass::Anti_Air')
  }

  Anti_Armor(): number {
    throw new Untranslated('TechnoClass::Anti_Armor')
  }

  Anti_Infantry(): number {
    throw new Untranslated('TechnoClass::Anti_Infantry')
  }

  Time_To_Build(): number {
    throw new Untranslated('TechnoClass::Time_To_Build')
  }

  What_Weapon_Should_I_Use(_target: number): number {
    throw new Untranslated('TechnoClass::What_Weapon_Should_I_Use')
  }

  override What_Action_Cell(_cell: number): number {
    throw new Untranslated('TechnoClass::What_Action')
  }

  override What_Action_Object(_target: ObjectClass | null): number {
    throw new Untranslated('TechnoClass::What_Action')
  }

  Find_Docking_Bay(_b: number, _friendly: boolean): BuildingClass | null {
    throw new Untranslated('TechnoClass::Find_Docking_Bay')
  }

  Find_Exit_Cell(_techno: TechnoClass | null): number {
    throw new Untranslated('TechnoClass::Find_Exit_Cell')
  }

  override Fire_Coord(_which: number): number {
    throw new Untranslated('TechnoClass::Fire_Coord')
  }

  Desired_Load_Dir(_arg0: ObjectClass | null, _moveto: Ref<number>): number {
    throw new Untranslated('TechnoClass::Desired_Load_Dir')
  }

  Fire_Direction(): number {
    throw new Untranslated('TechnoClass::Fire_Direction')
  }

  override Owner(): number {
    throw new Untranslated('TechnoClass::Owner')
  }

  Crew_Type(): number {
    throw new Untranslated('TechnoClass::Crew_Type')
  }

  override Can_Player_Fire(): boolean {
    throw new Untranslated('TechnoClass::Can_Player_Fire')
  }

  override Can_Player_Move(): boolean {
    throw new Untranslated('TechnoClass::Can_Player_Move')
  }

  Is_Allowed_To_Recloak(): boolean {
    throw new Untranslated('TechnoClass::Is_Allowed_To_Recloak')
  }

  override Can_Repair(): boolean {
    throw new Untranslated('TechnoClass::Can_Repair')
  }

  Is_Weapon_Equipped(): boolean {
    throw new Untranslated('TechnoClass::Is_Weapon_Equipped')
  }

  Tiberium_Load(): fixed {
    throw new Untranslated('TechnoClass::Tiberium_Load')
  }

  Pip_Count(): number {
    throw new Untranslated('TechnoClass::Pip_Count')
  }

  Rearm_Delay(_second?: boolean, _which?: number): number {
    throw new Untranslated('TechnoClass::Rearm_Delay')
  }

  Refund_Amount(): number {
    throw new Untranslated('TechnoClass::Refund_Amount')
  }

  Risk(): number {
    throw new Untranslated('TechnoClass::Risk')
  }

  Threat_Range(_control: number): number {
    throw new Untranslated('TechnoClass::Threat_Range')
  }

  override Value(): number {
    throw new Untranslated('TechnoClass::Value')
  }

  override Get_Ownable(): number {
    throw new Untranslated('TechnoClass::Get_Ownable')
  }

  override Clicked_As_Target(_count?: number): void {
    throw new Untranslated('TechnoClass::Clicked_As_Target')
  }

  override Select(): boolean {
    throw new Untranslated('TechnoClass::Select')
  }

  Response_Select(): void {
    throw new Untranslated('TechnoClass::Response_Select')
  }

  Response_Move(): void {
    throw new Untranslated('TechnoClass::Response_Move')
  }

  Response_Attack(): void {
    throw new Untranslated('TechnoClass::Response_Attack')
  }

  Player_Assign_Mission(_order: number, _target?: number, _destination?: number): void {
    throw new Untranslated('TechnoClass::Player_Assign_Mission')
  }

  Area_Modify(_cell: number): fixed {
    throw new Untranslated('TechnoClass::Area_Modify')
  }

  Made_A_Kill(): number {
    throw new Untranslated('TechnoClass::Made_A_Kill')
  }

  Base_Is_Attacked(_enemy: TechnoClass | null): void {
    throw new Untranslated('TechnoClass::Base_Is_Attacked')
  }

  Kill_Cargo(_source: TechnoClass | null): void {
    throw new Untranslated('TechnoClass::Kill_Cargo')
  }

  override Record_The_Kill(_source: TechnoClass | null): void {
    throw new Untranslated('TechnoClass::Record_The_Kill')
  }

  Target_Something_Nearby(_threat?: number): boolean {
    throw new Untranslated('TechnoClass::Target_Something_Nearby')
  }

  Stun(): void {
    throw new Untranslated('TechnoClass::Stun')
  }

  override In_Range_Coordinate_Int(_coord: number, _which?: number): boolean {
    throw new Untranslated('TechnoClass::In_Range')
  }

  In_Range_Target_Int(_target: number, _which?: number): boolean {
    throw new Untranslated('TechnoClass::In_Range')
  }

  In_Range_Object_Int(_target: ObjectClass | null, _which?: number): boolean {
    throw new Untranslated('TechnoClass::In_Range')
  }

  Death_Announcement(_source?: TechnoClass | null): void {
    throw new Untranslated('TechnoClass::Death_Announcement')
  }

  Can_Fire(_target: number, _which?: number): number {
    throw new Untranslated('TechnoClass::Can_Fire')
  }

  Greatest_Threat(_threat: number): number {
    throw new Untranslated('TechnoClass::Greatest_Threat')
  }

  Assign_Target(_target: number): void {
    throw new Untranslated('TechnoClass::Assign_Target')
  }

  override Override_Mission(_mission: number, _tarcom: number, _navcom: number): void {
    throw new Untranslated('TechnoClass::Override_Mission')
  }

  override Restore_Mission(): boolean {
    throw new Untranslated('TechnoClass::Restore_Mission')
  }

  Fire_At(_target: number, _which?: number): BulletClass | null {
    throw new Untranslated('TechnoClass::Fire_At')
  }

  override Weapon_Range(_which: number): number {
    throw new Untranslated('TechnoClass::Weapon_Range')
  }

  Captured(_newowner: HouseClass | null): boolean {
    throw new Untranslated('TechnoClass::Captured')
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(_damage: Ref<number>, _distance: number, _warhead: number, _source?: TechnoClass | null, _forced?: boolean): number {
    throw new Untranslated('TechnoClass::Take_Damage')
  }

  Evaluate_Cell(_method: number, _mask: number, _cell: number, _range: number, _object: unknown, _value: Ref<number>, _zone?: number): boolean {
    throw new Untranslated('TechnoClass::Evaluate_Cell')
  }

  Evaluate_Object(_method: number, _mask: number, _range: number, _object: TechnoClass | null, _value: Ref<number>, _zone?: number): boolean {
    throw new Untranslated('TechnoClass::Evaluate_Object')
  }

  Evaluate_Just_Cell(_cell: number): number {
    throw new Untranslated('TechnoClass::Evaluate_Just_Cell')
  }

  Electric_Zap(_target: number, _which: number, _target_coord?: number, _remap?: unknown): boolean {
    throw new Untranslated('TechnoClass::Electric_Zap')
  }

  Renovate(): void {
    throw new Untranslated('TechnoClass::Renovate')
  }

  override AI(): void {
    throw new Untranslated('TechnoClass::AI')
  }

  override Revealed(_house: HouseClass | null): boolean {
    throw new Untranslated('TechnoClass::Revealed')
  }

  override Receive_Message(_from: RadioClass | null, _message: number, _param: Ref<number>): number {
    throw new Untranslated('TechnoClass::Receive_Message')
  }

  Cloaking_AI(): void {
    throw new Untranslated('TechnoClass::Cloaking_AI')
  }

  Remap_Table(): unknown {
    throw new Untranslated('TechnoClass::Remap_Table')
  }

  Visual_Character(_raw?: boolean): number {
    throw new Untranslated('TechnoClass::Visual_Character')
  }

  Techno_Draw_Object(_shapefile: unknown, _shapenum: number, _x: number, _y: number, _window: number, _rotation?: number, _scale?: number): void {
    throw new Untranslated('TechnoClass::Techno_Draw_Object')
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('TechnoClass::Draw_It')
  }

  Draw_Pips(_x: number, _y: number, _window: number): void {
    throw new Untranslated('TechnoClass::Draw_Pips')
  }

  override Hidden(): void {
    throw new Untranslated('TechnoClass::Hidden')
  }

  override Mark(_mark?: number): boolean {
    throw new Untranslated('TechnoClass::Mark')
  }

  override Exit_Object(_arg0: TechnoClass | null): number {
    throw new Untranslated('TechnoClass::Exit_Object')
  }

  Do_Uncloak(): void {
    throw new Untranslated('TechnoClass::Do_Uncloak')
  }

  Do_Cloak(): void {
    throw new Untranslated('TechnoClass::Do_Cloak')
  }

  override Do_Shimmer(): void {
    throw new Untranslated('TechnoClass::Do_Shimmer')
  }

  Is_Ready_To_Random_Animate(): boolean {
    throw new Untranslated('TechnoClass::Is_Ready_To_Random_Animate')
  }

  Random_Animate(): boolean {
    throw new Untranslated('TechnoClass::Random_Animate')
  }

  Assign_Destination(_target: number): void {
    throw new Untranslated('TechnoClass::Assign_Destination')
  }

  override Per_Cell_Process(_why: number): void {
    throw new Untranslated('TechnoClass::Per_Cell_Process')
  }

  Enter_Idle_Mode(_initial?: boolean): void {
    throw new Untranslated('TechnoClass::Enter_Idle_Mode')
  }

  override Look(_incremental?: boolean): void {
    throw new Untranslated('TechnoClass::Look')
  }

  override Unlimbo(_arg0: number, _facing?: number): boolean {
    throw new Untranslated('TechnoClass::Unlimbo')
  }

  override Detach_Target_Bool(_target: number, _all: boolean): void {
    throw new Untranslated('TechnoClass::Detach')
  }

  Construct_Techno(_rtti: number, _id: number, _house?: number): void {
    throw new Untranslated('TechnoClass::TechnoClass')
  }

  Destruct_Techno(): void {
    throw new Untranslated('TechnoClass::~TechnoClass')
  }
}
