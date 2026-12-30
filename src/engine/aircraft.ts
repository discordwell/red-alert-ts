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

// Translated to TypeScript and changed: AIRCRAFT.CPP and its header.

import { BulletClass, CCINIClass, CDTimerClass, FacingClass, FlyClass, FootClass, ObjectClass, ObjectTypeClass, RadioClass, TechnoClass, Untranslated, Aircraft, type CCPtr, type Ref } from './all.ts'

export class AircraftClass extends FootClass {
  Fly = new FlyClass()
  Class: CCPtr = -1
  SecondaryFacing: FacingClass = new FacingClass()
  Passenger: boolean = false
  IsLanding: boolean = false
  IsTakingOff: boolean = false
  IsHoming: boolean = false
  IsHovering: boolean = false
  Jitter: number = 0
  SightTimer: CDTimerClass = new CDTimerClass()
  AttacksRemaining: number = 0

  static override Init(): void {
    throw new Untranslated('AircraftClass::Init')
  }

  override Mission_Attack(): number {
    throw new Untranslated('AircraftClass::Mission_Attack')
  }

  override Mission_Unload(): number {
    throw new Untranslated('AircraftClass::Mission_Unload')
  }

  override Mission_Hunt(): number {
    throw new Untranslated('AircraftClass::Mission_Hunt')
  }

  override Mission_Retreat(): number {
    throw new Untranslated('AircraftClass::Mission_Retreat')
  }

  override Mission_Move(): number {
    throw new Untranslated('AircraftClass::Mission_Move')
  }

  override Mission_Enter(): number {
    throw new Untranslated('AircraftClass::Mission_Enter')
  }

  override Mission_Guard(): number {
    throw new Untranslated('AircraftClass::Mission_Guard')
  }

  override Mission_Guard_Area(): number {
    throw new Untranslated('AircraftClass::Mission_Guard_Area')
  }

  override Assign_Destination(_target: number): void {
    throw new Untranslated('AircraftClass::Assign_Destination')
  }

  Process_Take_Off(): boolean {
    throw new Untranslated('AircraftClass::Process_Take_Off')
  }

  Process_Landing(): boolean {
    throw new Untranslated('AircraftClass::Process_Landing')
  }

  Process_Fly_To(_slowdown: boolean, _dest: number): number {
    throw new Untranslated('AircraftClass::Process_Fly_To')
  }

  override In_Which_Layer(): number {
    throw new Untranslated('AircraftClass::In_Which_Layer')
  }

  override Turret_Facing(): number {
    throw new Untranslated('AircraftClass::Turret_Facing')
  }

  Shape_Number(): number {
    throw new Untranslated('AircraftClass::Shape_Number')
  }

  override Can_Enter_Cell(_cell: number, _facing?: number): number {
    throw new Untranslated('AircraftClass::Can_Enter_Cell')
  }

  override Class_Of(): ObjectTypeClass {
    throw new Untranslated('AircraftClass::Class_Of')
  }

  override What_Action_Object(_target: ObjectClass | null): number {
    throw new Untranslated('AircraftClass::What_Action')
  }

  override What_Action_Cell(_cell: number): number {
    throw new Untranslated('AircraftClass::What_Action')
  }

  override Desired_Load_Dir(_passenger: ObjectClass | null, _moveto: Ref<number>): number {
    throw new Untranslated('AircraftClass::Desired_Load_Dir')
  }

  override Pip_Count(): number {
    throw new Untranslated('AircraftClass::Pip_Count')
  }

  Good_Fire_Location(_target: number): number {
    throw new Untranslated('AircraftClass::Good_Fire_Location')
  }

  Cell_Seems_Ok(_cell: number, _landing?: boolean): boolean {
    throw new Untranslated('AircraftClass::Cell_Seems_Ok')
  }

  Pose_Dir(): number {
    throw new Untranslated('AircraftClass::Pose_Dir')
  }

  Good_LZ(): number {
    throw new Untranslated('AircraftClass::Good_LZ')
  }

  override Fire_Direction(): number {
    throw new Untranslated('AircraftClass::Fire_Direction')
  }

  override Can_Fire(_target: number, _which: number): number {
    throw new Untranslated('AircraftClass::Can_Fire')
  }

  override Per_Cell_Process(_why: number): void {
    throw new Untranslated('AircraftClass::Per_Cell_Process')
  }

  Is_LZ_Clear(_target: number): boolean {
    throw new Untranslated('AircraftClass::Is_LZ_Clear')
  }

  New_LZ(_oldlz: number): number {
    throw new Untranslated('AircraftClass::New_LZ')
  }

  override Sort_Y(): number {
    throw new Untranslated('AircraftClass::Sort_Y')
  }

  override Unlimbo(_arg0: number, _facing?: number): boolean {
    throw new Untranslated('AircraftClass::Unlimbo')
  }

  override Look(_incremental?: boolean): void {
    throw new Untranslated('AircraftClass::Look')
  }

  Draw_Rotors(_x: number, _y: number, _window: number): void {
    throw new Untranslated('AircraftClass::Draw_Rotors')
  }

  override Exit_Object(_arg0: TechnoClass | null): number {
    throw new Untranslated('AircraftClass::Exit_Object')
  }

  override Overlap_List_Bool(_redraw?: boolean): readonly number[] {
    throw new Untranslated('AircraftClass::Overlap_List')
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('AircraftClass::Draw_It')
  }

  override Set_Speed(_speed: number): void {
    throw new Untranslated('AircraftClass::Set_Speed')
  }

  override Active_Click_With_Actiontype_Object(_action: number, _object: ObjectClass | null): void {
    throw new Untranslated('AircraftClass::Active_Click_With')
  }

  override Active_Click_With_Actiontype_Cell(_action: number, _cell: number): void {
    throw new Untranslated('AircraftClass::Active_Click_With')
  }

  override Player_Assign_Mission(_mission: number, _target?: number, _destination?: number): void {
    throw new Untranslated('AircraftClass::Player_Assign_Mission')
  }

  override Response_Select(): void {
    throw new Untranslated('AircraftClass::Response_Select')
  }

  override Response_Move(): void {
    throw new Untranslated('AircraftClass::Response_Move')
  }

  override Response_Attack(): void {
    throw new Untranslated('AircraftClass::Response_Attack')
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(_damage: Ref<number>, _distance: number, _warhead: number, _source: TechnoClass | null, _forced?: boolean): number {
    throw new Untranslated('AircraftClass::Take_Damage')
  }

  override Fire_At(_target: number, _which: number): BulletClass | null {
    throw new Untranslated('AircraftClass::Fire_At')
  }

  Landing_Takeoff_AI(): boolean {
    throw new Untranslated('AircraftClass::Landing_Takeoff_AI')
  }

  Edge_Of_World_AI(): boolean {
    throw new Untranslated('AircraftClass::Edge_Of_World_AI')
  }

  Movement_AI(): void {
    throw new Untranslated('AircraftClass::Movement_AI')
  }

  Rotation_AI(): void {
    throw new Untranslated('AircraftClass::Rotation_AI')
  }

  Paradrop_Cargo(): number {
    throw new Untranslated('AircraftClass::Paradrop_Cargo')
  }

  override AI(): void {
    throw new Untranslated('AircraftClass::AI')
  }

  override Enter_Idle_Mode(_initial?: boolean): void {
    throw new Untranslated('AircraftClass::Enter_Idle_Mode')
  }

  override Receive_Message(_from: RadioClass | null, _message: number, _param: Ref<number>): number {
    throw new Untranslated('AircraftClass::Receive_Message')
  }

  override Scatter(_threat: number, _forced?: boolean, _nokidding?: boolean): void {
    throw new Untranslated('AircraftClass::Scatter')
  }

  static Read_INI(_ini: CCINIClass): void {
    throw new Untranslated('AircraftClass::Read_INI')
  }

  static INI_Name(): string {
    throw new Untranslated('AircraftClass::INI_Name')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Aircraft.Avail() first. */
  static New(classid: number, house: number): AircraftClass | null {
    const object = Aircraft.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Aircraft(classid, house)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Aircraft()
    this.IsActive = false
    Aircraft.Free(this)
  }

  Construct_Aircraft(_classid: number, _house: number): void {
    throw new Untranslated('AircraftClass::AircraftClass')
  }

  Destruct_Aircraft(): void {
    throw new Untranslated('AircraftClass::~AircraftClass')
  }
}
