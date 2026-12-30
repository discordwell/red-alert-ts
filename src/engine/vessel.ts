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

// Translated to TypeScript and changed: VESSEL.CPP and its header.

import { BulletClass, CCINIClass, CDTimerClass, DriveClass, FacingClass, ObjectClass, ObjectTypeClass, RadioClass, TechnoClass, Untranslated, Vessels, type CCPtr, type Ref } from './all.ts'

export class VesselClass extends DriveClass {
  Class: CCPtr = -1
  IsToSelfRepair: boolean = false
  IsSelfRepairing: boolean = false
  DoorShutCountDown: CDTimerClass = new CDTimerClass()
  PulseCountDown: CDTimerClass = new CDTimerClass()
  SecondaryFacing: FacingClass = new FacingClass()

  static override Init(): void {
    throw new Untranslated('VesselClass::Init')
  }

  override Class_Of(): ObjectTypeClass {
    throw new Untranslated('VesselClass::Class_Of')
  }

  Zone_Check_Type(): number {
    throw new Untranslated('VesselClass::Zone_Check_Type')
  }

  Shape_Number(): number {
    throw new Untranslated('VesselClass::Shape_Number')
  }

  Rotation_AI(): void {
    throw new Untranslated('VesselClass::Rotation_AI')
  }

  Combat_AI(): void {
    throw new Untranslated('VesselClass::Combat_AI')
  }

  Edge_Of_World_AI(): boolean {
    throw new Untranslated('VesselClass::Edge_Of_World_AI')
  }

  Repair_AI(): void {
    throw new Untranslated('VesselClass::Repair_AI')
  }

  override Turret_Facing(): number {
    throw new Untranslated('VesselClass::Turret_Facing')
  }

  override Start_Driver(_headto: Ref<number>): boolean {
    throw new Untranslated('VesselClass::Start_Driver')
  }

  override Mission_Retreat(): number {
    throw new Untranslated('VesselClass::Mission_Retreat')
  }

  override Mission_Unload(): number {
    throw new Untranslated('VesselClass::Mission_Unload')
  }

  LST_Open_Door(): void {
    throw new Untranslated('VesselClass::LST_Open_Door')
  }

  LST_Close_Door(): void {
    throw new Untranslated('VesselClass::LST_Close_Door')
  }

  override Fire_Coord(_which: number): number {
    throw new Untranslated('VesselClass::Fire_Coord')
  }

  override Can_Enter_Cell(_cell: number, _from?: number): number {
    throw new Untranslated('VesselClass::Can_Enter_Cell')
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('VesselClass::Draw_It')
  }

  override Overlap_List_Bool(_redraw?: boolean): readonly number[] {
    throw new Untranslated('VesselClass::Overlap_List')
  }

  override Desired_Load_Dir(_passenger: ObjectClass | null, _moveto: Ref<number>): number {
    throw new Untranslated('VesselClass::Desired_Load_Dir')
  }

  override Receive_Message(_from: RadioClass | null, _message: number, _param: Ref<number>): number {
    throw new Untranslated('VesselClass::Receive_Message')
  }

  override AI(): void {
    throw new Untranslated('VesselClass::AI')
  }

  override Per_Cell_Process(_why: number): void {
    throw new Untranslated('VesselClass::Per_Cell_Process')
  }

  override Assign_Destination(_target: number): void {
    throw new Untranslated('VesselClass::Assign_Destination')
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(_damage: Ref<number>, _distance: number, _warhead: number, _source?: TechnoClass | null, _forced?: boolean): number {
    throw new Untranslated('VesselClass::Take_Damage')
  }

  override Can_Fire(_target: number, _which: number): number {
    throw new Untranslated('VesselClass::Can_Fire')
  }

  override Enter_Idle_Mode(_initial?: boolean): void {
    throw new Untranslated('VesselClass::Enter_Idle_Mode')
  }

  override What_Action_Object(_object: ObjectClass | null): number {
    throw new Untranslated('VesselClass::What_Action')
  }

  override What_Action_Cell(_cell: number): number {
    throw new Untranslated('VesselClass::What_Action')
  }

  override Active_Click_With_Actiontype_Cell(_action: number, _cell: number): void {
    throw new Untranslated('VesselClass::Active_Click_With')
  }

  override Active_Click_With_Actiontype_Object(_action: number, _object: ObjectClass | null): void {
    throw new Untranslated('VesselClass::Active_Click_With')
  }

  override Greatest_Threat(_threat: number): number {
    throw new Untranslated('VesselClass::Greatest_Threat')
  }

  override Is_Allowed_To_Recloak(): boolean {
    throw new Untranslated('VesselClass::Is_Allowed_To_Recloak')
  }

  override Fire_At(_target: number, _which?: number): BulletClass | null {
    throw new Untranslated('VesselClass::Fire_At')
  }

  static Read_INI(_ini: CCINIClass): void {
    throw new Untranslated('VesselClass::Read_INI')
  }

  static INI_Name(): string {
    throw new Untranslated('VesselClass::INI_Name')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Vessels.Avail() first. */
  static New(classid: number, house: number): VesselClass | null {
    const object = Vessels.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Vessel(classid, house)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Vessel()
    this.IsActive = false
    Vessels.Free(this)
  }

  Construct_Vessel(_classid: number, _house: number): void {
    throw new Untranslated('VesselClass::VesselClass')
  }

  Destruct_Vessel(): void {
    throw new Untranslated('VesselClass::~VesselClass')
  }
}
