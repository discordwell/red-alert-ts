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

// Translated to TypeScript and changed: FOOT.CPP and its header.

import { CDTimerClass, HouseClass, ObjectClass, PathType, RadioClass, TechnoClass, Untranslated, type CCPtr, type Ref, type fixed } from './all.ts'

export class FootClass extends TechnoClass {
  IsScanLimited: boolean = false
  IsInitiated: boolean = false
  IsNewNavCom: boolean = false
  IsPlanningToLook: boolean = false
  IsDeploying: boolean = false
  IsFiring: boolean = false
  IsRotating: boolean = false
  IsDriving: boolean = false
  IsUnloading: boolean = false
  IsFormationMove: boolean = false
  IsNavQueueLoop: boolean = false
  IsScattering: boolean = false
  Speed: number = 0
  SpeedBias: fixed = 0
  XFormOffset: number = 0
  YFormOffset: number = 0
  NavCom: number = 0
  SuspendedNavCom: number = 0
  NavQueue: Int32Array = new Int32Array(10)
  Team: CCPtr = -1
  Group: number = 0
  Member: FootClass | null = null
  Path: Int32Array = new Int32Array(12)
  PathThreshhold: number = 0
  PathDelay: CDTimerClass = new CDTimerClass()
  TryTryAgain: number = 0
  BaseAttackTimer: CDTimerClass = new CDTimerClass()
  FormationSpeed: number = 0
  FormationMaxSpeed: number = 0
  HeadToCoord: number = 0

  Basic_Path(): boolean {
    throw new Untranslated('FootClass::Basic_Path')
  }

  override Receive_Message(_from: RadioClass | null, _message: number, _param: Ref<number>): number {
    throw new Untranslated('FootClass::Receive_Message')
  }

  override Can_Demolish(): boolean {
    throw new Untranslated('FootClass::Can_Demolish')
  }

  Is_Recruitable(_house?: HouseClass | null): boolean {
    throw new Untranslated('FootClass::Is_Recruitable')
  }

  Is_On_Priority_Mission(): boolean {
    throw new Untranslated('FootClass::Is_On_Priority_Mission')
  }

  override Sort_Y(): number {
    throw new Untranslated('FootClass::Sort_Y')
  }

  Likely_Coord(): number {
    throw new Untranslated('FootClass::Likely_Coord')
  }

  Head_To_Coord(): number {
    throw new Untranslated('FootClass::Head_To_Coord')
  }

  Start_Driver(_headto: Ref<number>): boolean {
    throw new Untranslated('FootClass::Start_Driver')
  }

  Stop_Driver(): boolean {
    throw new Untranslated('FootClass::Stop_Driver')
  }

  override Assign_Destination(_target: number): void {
    throw new Untranslated('FootClass::Assign_Destination')
  }

  Is_Allowed_To_Leave_Map(): boolean {
    throw new Untranslated('FootClass::Is_Allowed_To_Leave_Map')
  }

  override Unlimbo(_arg0: number, _dir?: number): boolean {
    throw new Untranslated('FootClass::Unlimbo')
  }

  override Mark(_mark?: number): boolean {
    throw new Untranslated('FootClass::Mark')
  }

  override Active_Click_With_Actiontype_Object(_action: number, _object: ObjectClass | null): void {
    throw new Untranslated('FootClass::Active_Click_With')
  }

  override Active_Click_With_Actiontype_Cell(_action: number, _cell: number): void {
    throw new Untranslated('FootClass::Active_Click_With')
  }

  override Stun(): void {
    throw new Untranslated('FootClass::Stun')
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(_damage: Ref<number>, _distance: number, _warhead: number, _source?: TechnoClass | null, _forced?: boolean): number {
    throw new Untranslated('FootClass::Take_Damage')
  }

  override Death_Announcement(_source?: TechnoClass | null): void {
    throw new Untranslated('FootClass::Death_Announcement')
  }

  override AI(): void {
    throw new Untranslated('FootClass::AI')
  }

  override Sell_Back(_control: number): void {
    throw new Untranslated('FootClass::Sell_Back')
  }

  Offload_Tiberium_Bail(): number {
    throw new Untranslated('FootClass::Offload_Tiberium_Bail')
  }

  override Greatest_Threat(_method: number): number {
    throw new Untranslated('FootClass::Greatest_Threat')
  }

  override Detach_Target_Bool(_target: number, _all: boolean): void {
    throw new Untranslated('FootClass::Detach')
  }

  override Detach_All(_all?: boolean): void {
    throw new Untranslated('FootClass::Detach_All')
  }

  override Mission_Retreat(): number {
    throw new Untranslated('FootClass::Mission_Retreat')
  }

  override Mission_Enter(): number {
    throw new Untranslated('FootClass::Mission_Enter')
  }

  override Mission_Move(): number {
    throw new Untranslated('FootClass::Mission_Move')
  }

  override Mission_Capture(): number {
    throw new Untranslated('FootClass::Mission_Capture')
  }

  override Mission_Attack(): number {
    throw new Untranslated('FootClass::Mission_Attack')
  }

  override Mission_Guard(): number {
    throw new Untranslated('FootClass::Mission_Guard')
  }

  override Mission_Hunt(): number {
    throw new Untranslated('FootClass::Mission_Hunt')
  }

  override Mission_Guard_Area(): number {
    throw new Untranslated('FootClass::Mission_Guard_Area')
  }

  Handle_Navigation_List(): void {
    throw new Untranslated('FootClass::Handle_Navigation_List')
  }

  Queue_Navigation_List(_target: number): void {
    throw new Untranslated('FootClass::Queue_Navigation_List')
  }

  Clear_Navigation_List(): void {
    throw new Untranslated('FootClass::Clear_Navigation_List')
  }

  override Per_Cell_Process(_why: number): void {
    throw new Untranslated('FootClass::Per_Cell_Process')
  }

  Approach_Target(): void {
    throw new Untranslated('FootClass::Approach_Target')
  }

  Fixup_Path(_arg0: PathType | null): void {
    throw new Untranslated('FootClass::Fixup_Path')
  }

  Set_Speed(_speed: number): void {
    throw new Untranslated('FootClass::Set_Speed')
  }

  override Can_Enter_Cell(_cell: number, _from?: number): number {
    throw new Untranslated('FootClass::Can_Enter_Cell')
  }

  Optimize_Moves(_path: PathType | null, _threshhold: number): number {
    throw new Untranslated('FootClass::Optimize_Moves')
  }

  override Override_Mission(_mission: number, _tarcom: number, _navcom: number): void {
    throw new Untranslated('FootClass::Override_Mission')
  }

  override Restore_Mission(): boolean {
    throw new Untranslated('FootClass::Restore_Mission')
  }

  Adjust_Dest(_cell: number): number {
    throw new Untranslated('FootClass::Adjust_Dest')
  }

  Safety_Point(_src: number, _dst: number, _start: number, _max: number): number {
    throw new Untranslated('FootClass::Safety_Point')
  }

  Rescue_Mission(_tarcom: number): number {
    throw new Untranslated('FootClass::Rescue_Mission')
  }

  Passable_Cell(_cell: number, _face: number, _threat: number, _threshhold: number): number {
    throw new Untranslated('FootClass::Passable_Cell')
  }

  Find_Path(_dest: number, _final_moves: Int32Array | null, _maxlen: number, _threshhold: number): PathType | null {
    throw new Untranslated('FootClass::Find_Path')
  }

  Debug_Draw_Map(_txt: string, _start: number, _dest: number, _pause: boolean): void {
    throw new Untranslated('FootClass::Debug_Draw_Map')
  }

  Debug_Draw_Path(_path: PathType | null): void {
    throw new Untranslated('FootClass::Debug_Draw_Path')
  }

  Follow_Edge(_start: number, _target: number, _path: PathType | null, _search: number, _olddir: number, _threat: number, _threat_stage: number, _max_cells: number, _threshhold: number): boolean {
    throw new Untranslated('FootClass::Follow_Edge')
  }

  Register_Cell(_path: PathType | null, _cell: number, _dir: number, _cost: number, _threshhold: number): boolean {
    throw new Untranslated('FootClass::Register_Cell')
  }

  Unravel_Loop(_path: PathType | null, _cell: Ref<number>, _dir: Ref<number>, _sx: number, _sy: number, _dx: number, _dy: number, _threshhold: number): boolean {
    throw new Untranslated('FootClass::Unravel_Loop')
  }

  Construct_Foot(_rtti: number, _id: number, _house: number): void {
    throw new Untranslated('FootClass::FootClass')
  }

  Destruct_Foot(): void {
    throw new Untranslated('FootClass::~FootClass')
  }
}
