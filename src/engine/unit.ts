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

// Translated to TypeScript and changed: UNIT.CPP and its header.

import { BulletClass, CCINIClass, CDTimerClass, DriveClass, FacingClass, ObjectClass, ObjectTypeClass, RadioClass, TechnoClass, Untranslated, Units, type CCPtr, type Ref, type fixed } from './all.ts'

export class UnitClass extends DriveClass {
  Class: CCPtr = -1
  Flagged: number = 0
  IsDumping: boolean = false
  Gold: number = 0
  Gems: number = 0
  IsToScatter: boolean = false
  Tiberium: number = 0
  ShroudBits: number = 0
  ShroudCenter: number = 0
  Reload: CDTimerClass = new CDTimerClass()
  SecondaryFacing: FacingClass = new FacingClass()

  override Class_Of(): ObjectTypeClass {
    throw new Untranslated('UnitClass::Class_Of')
  }

  static override Init(): void {
    throw new Untranslated('UnitClass::Init')
  }

  Goto_Clear_Spot(): boolean {
    throw new Untranslated('UnitClass::Goto_Clear_Spot')
  }

  Try_To_Deploy(): boolean {
    throw new Untranslated('UnitClass::Try_To_Deploy')
  }

  override Scatter(_threat: number, _forced?: boolean, _nokidding?: boolean): void {
    throw new Untranslated('UnitClass::Scatter')
  }

  Tiberium_Check(_center: Ref<number>, _x: number, _y: number): boolean {
    throw new Untranslated('UnitClass::Tiberium_Check')
  }

  Flag_Attach_Housestype(_house: number): boolean {
    throw new Untranslated('UnitClass::Flag_Attach')
  }

  Flag_Remove(): boolean {
    throw new Untranslated('UnitClass::Flag_Remove')
  }

  Goto_Tiberium(_radius: number): boolean {
    throw new Untranslated('UnitClass::Goto_Tiberium')
  }

  Harvesting(): boolean {
    throw new Untranslated('UnitClass::Harvesting')
  }

  APC_Close_Door(): void {
    throw new Untranslated('UnitClass::APC_Close_Door')
  }

  APC_Open_Door(): void {
    throw new Untranslated('UnitClass::APC_Open_Door')
  }

  Should_Crush_It(_it: TechnoClass | null): boolean {
    throw new Untranslated('UnitClass::Should_Crush_It')
  }

  Credit_Load(): number {
    throw new Untranslated('UnitClass::Credit_Load')
  }

  override Turret_Facing(): number {
    throw new Untranslated('UnitClass::Turret_Facing')
  }

  Shape_Number(): number {
    throw new Untranslated('UnitClass::Shape_Number')
  }

  override Pip_Count(): number {
    throw new Untranslated('UnitClass::Pip_Count')
  }

  override Crew_Type(): number {
    throw new Untranslated('UnitClass::Crew_Type')
  }

  override Fire_Direction(): number {
    throw new Untranslated('UnitClass::Fire_Direction')
  }

  override Ok_To_Move(_facing: number): boolean {
    throw new Untranslated('UnitClass::Ok_To_Move')
  }

  override Can_Fire(_target: number, _which: number): number {
    throw new Untranslated('UnitClass::Can_Fire')
  }

  override Tiberium_Load(): fixed {
    throw new Untranslated('UnitClass::Tiberium_Load')
  }

  override Sort_Y(): number {
    throw new Untranslated('UnitClass::Sort_Y')
  }

  override Limbo(): boolean {
    throw new Untranslated('UnitClass::Limbo')
  }

  override Unlimbo(_arg0: number, _facing?: number): boolean {
    throw new Untranslated('UnitClass::Unlimbo')
  }

  override Overlap_List_Bool(_redraw?: boolean): readonly number[] {
    throw new Untranslated('UnitClass::Overlap_List')
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('UnitClass::Draw_It')
  }

  override What_Action_Cell(_cell: number): number {
    throw new Untranslated('UnitClass::What_Action')
  }

  override What_Action_Object(_object: ObjectClass | null): number {
    throw new Untranslated('UnitClass::What_Action')
  }

  override Active_Click_With_Actiontype_Object(_action: number, _object: ObjectClass | null): void {
    throw new Untranslated('UnitClass::Active_Click_With')
  }

  override Active_Click_With_Actiontype_Cell(_action: number, _cell: number): void {
    throw new Untranslated('UnitClass::Active_Click_With')
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(_damage: Ref<number>, _distance: number, _warhead: number, _source?: TechnoClass | null, _forced?: boolean): number {
    throw new Untranslated('UnitClass::Take_Damage')
  }

  override Fire_At(_target: number, _which?: number): BulletClass | null {
    throw new Untranslated('UnitClass::Fire_At')
  }

  override Start_Driver(_coord: Ref<number>): boolean {
    throw new Untranslated('UnitClass::Start_Driver')
  }

  override Greatest_Threat(_threat: number): number {
    throw new Untranslated('UnitClass::Greatest_Threat')
  }

  override Desired_Load_Dir(_passenger: ObjectClass | null, _moveto: Ref<number>): number {
    throw new Untranslated('UnitClass::Desired_Load_Dir')
  }

  override Receive_Message(_from: RadioClass | null, _message: number, _param: Ref<number>): number {
    throw new Untranslated('UnitClass::Receive_Message')
  }

  override AI(): void {
    throw new Untranslated('UnitClass::AI')
  }

  override Mission_Guard_Area(): number {
    throw new Untranslated('UnitClass::Mission_Guard_Area')
  }

  override Mission_Unload(): number {
    throw new Untranslated('UnitClass::Mission_Unload')
  }

  override Mission_Guard(): number {
    throw new Untranslated('UnitClass::Mission_Guard')
  }

  override Mission_Harvest(): number {
    throw new Untranslated('UnitClass::Mission_Harvest')
  }

  override Mission_Hunt(): number {
    throw new Untranslated('UnitClass::Mission_Hunt')
  }

  override Mission_Repair(): number {
    throw new Untranslated('UnitClass::Mission_Repair')
  }

  override Mission_Move(): number {
    throw new Untranslated('UnitClass::Mission_Move')
  }

  Rotation_AI(): void {
    throw new Untranslated('UnitClass::Rotation_AI')
  }

  Firing_AI(): void {
    throw new Untranslated('UnitClass::Firing_AI')
  }

  Reload_AI(): void {
    throw new Untranslated('UnitClass::Reload_AI')
  }

  Edge_Of_World_AI(): boolean {
    throw new Untranslated('UnitClass::Edge_Of_World_AI')
  }

  override Assign_Destination(_target: number): void {
    throw new Untranslated('UnitClass::Assign_Destination')
  }

  override Overrun_Square(_cell: number, _threaten?: boolean): void {
    throw new Untranslated('UnitClass::Overrun_Square')
  }

  override Approach_Target(): void {
    throw new Untranslated('UnitClass::Approach_Target')
  }

  override Offload_Tiberium_Bail(): number {
    throw new Untranslated('UnitClass::Offload_Tiberium_Bail')
  }

  override Enter_Idle_Mode(_initial?: boolean): void {
    throw new Untranslated('UnitClass::Enter_Idle_Mode')
  }

  override Can_Enter_Cell(_cell: number, _facing?: number): number {
    throw new Untranslated('UnitClass::Can_Enter_Cell')
  }

  override Per_Cell_Process(_why: number): void {
    throw new Untranslated('UnitClass::Per_Cell_Process')
  }

  Exit_Repair(): void {
    throw new Untranslated('UnitClass::Exit_Repair')
  }

  Shroud_Regen(): void {
    throw new Untranslated('UnitClass::Shroud_Regen')
  }

  static Read_INI(_ini: CCINIClass): void {
    throw new Untranslated('UnitClass::Read_INI')
  }

  static INI_Name(): string {
    throw new Untranslated('UnitClass::INI_Name')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Units.Avail() first. */
  static New(classid: number, house: number): UnitClass | null {
    const object = Units.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Unit(classid, house)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Unit()
    this.IsActive = false
    Units.Free(this)
  }

  Construct_Unit(_classid: number, _house: number): void {
    throw new Untranslated('UnitClass::UnitClass')
  }

  Destruct_Unit(): void {
    throw new Untranslated('UnitClass::~UnitClass')
  }
}
