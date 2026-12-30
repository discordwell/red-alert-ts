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

// Translated to TypeScript and changed: INFANTRY.CPP and its header.

import { BulletClass, CCINIClass, CDTimerClass, FootClass, ObjectClass, ObjectTypeClass, TechnoClass, Untranslated, Infantry, type CCPtr, type Ref } from './all.ts'

export class InfantryClass extends FootClass {
  Class: CCPtr = -1
  Doing: number = 0
  Comment: CDTimerClass = new CDTimerClass()
  IsTechnician: boolean = false
  IsStoked: boolean = false
  IsProne: boolean = false
  IsZoneCheat: boolean = false
  WasSelected: boolean = false
  Fear: number = 0

  static override Init(): void {
    throw new Untranslated('InfantryClass::Init')
  }

  override Assign_Destination(_arg0: number): void {
    throw new Untranslated('InfantryClass::Assign_Destination')
  }

  override Is_Ready_To_Random_Animate(): boolean {
    throw new Untranslated('InfantryClass::Is_Ready_To_Random_Animate')
  }

  override Get_Image_Data(): unknown {
    throw new Untranslated('InfantryClass::Get_Image_Data')
  }

  Shape_Number(): number {
    throw new Untranslated('InfantryClass::Shape_Number')
  }

  override Class_Of(): ObjectTypeClass {
    throw new Untranslated('InfantryClass::Class_Of')
  }

  override Full_Name(): number {
    throw new Untranslated('InfantryClass::Full_Name')
  }

  override Unlimbo(_coord: number, _facing: number): boolean {
    throw new Untranslated('InfantryClass::Unlimbo')
  }

  override Paradrop(_coord: number): boolean {
    throw new Untranslated('InfantryClass::Paradrop')
  }

  override Limbo(): boolean {
    throw new Untranslated('InfantryClass::Limbo')
  }

  override Detach_Target_Bool(_target: number, _all: boolean): void {
    throw new Untranslated('InfantryClass::Detach')
  }

  override Overlap_List_Bool(_redraw?: boolean): readonly number[] {
    throw new Untranslated('InfantryClass::Overlap_List')
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('InfantryClass::Draw_It')
  }

  override Response_Select(): void {
    throw new Untranslated('InfantryClass::Response_Select')
  }

  override Response_Move(): void {
    throw new Untranslated('InfantryClass::Response_Move')
  }

  override Response_Attack(): void {
    throw new Untranslated('InfantryClass::Response_Attack')
  }

  override Active_Click_With_Actiontype_Object(_action: number, _object: ObjectClass | null): void {
    throw new Untranslated('InfantryClass::Active_Click_With')
  }

  override Active_Click_With_Actiontype_Cell(_action: number, _cell: number): void {
    throw new Untranslated('InfantryClass::Active_Click_With')
  }

  override What_Action_Object(_object: ObjectClass | null): number {
    throw new Untranslated('InfantryClass::What_Action')
  }

  override What_Action_Cell(_cell: number): number {
    throw new Untranslated('InfantryClass::What_Action')
  }

  override Fire_At(_target: number, _which: number): BulletClass | null {
    throw new Untranslated('InfantryClass::Fire_At')
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(_damage: Ref<number>, _distance: number, _warhead: number, _source?: TechnoClass | null, _forced?: boolean): number {
    throw new Untranslated('InfantryClass::Take_Damage')
  }

  override Can_Fire(_target: number, _which: number): number {
    throw new Untranslated('InfantryClass::Can_Fire')
  }

  override Assign_Target(_arg0: number): void {
    throw new Untranslated('InfantryClass::Assign_Target')
  }

  Set_Occupy_Bit_Coordinate(_coord: number): void {
    throw new Untranslated('InfantryClass::Set_Occupy_Bit')
  }

  Set_Occupy_Bit_Cell_Int(_cell: number, _spot_index: number): void {
    throw new Untranslated('InfantryClass::Set_Occupy_Bit')
  }

  Clear_Occupy_Bit_Coordinate(_coord: number): void {
    throw new Untranslated('InfantryClass::Clear_Occupy_Bit')
  }

  Clear_Occupy_Bit_Cell_Int(_cell: number, _spot_index: number): void {
    throw new Untranslated('InfantryClass::Clear_Occupy_Bit')
  }

  override Stop_Driver(): boolean {
    throw new Untranslated('InfantryClass::Stop_Driver')
  }

  override Start_Driver(_coord: Ref<number>): boolean {
    throw new Untranslated('InfantryClass::Start_Driver')
  }

  override AI(): void {
    throw new Untranslated('InfantryClass::AI')
  }

  Fear_AI(): void {
    throw new Untranslated('InfantryClass::Fear_AI')
  }

  override Greatest_Threat(_threat: number): number {
    throw new Untranslated('InfantryClass::Greatest_Threat')
  }

  override Mission_Attack(): number {
    throw new Untranslated('InfantryClass::Mission_Attack')
  }

  Edge_Of_World_AI(): boolean {
    throw new Untranslated('InfantryClass::Edge_Of_World_AI')
  }

  Firing_AI(): void {
    throw new Untranslated('InfantryClass::Firing_AI')
  }

  Doing_AI(): void {
    throw new Untranslated('InfantryClass::Doing_AI')
  }

  Movement_AI(): void {
    throw new Untranslated('InfantryClass::Movement_AI')
  }

  static Read_INI(_ini: CCINIClass): void {
    throw new Untranslated('InfantryClass::Read_INI')
  }

  static INI_Name(): string {
    throw new Untranslated('InfantryClass::INI_Name')
  }

  Do_Action(_todo: number, _force?: boolean): boolean {
    throw new Untranslated('InfantryClass::Do_Action')
  }

  override Random_Animate(): boolean {
    throw new Untranslated('InfantryClass::Random_Animate')
  }

  override Can_Enter_Cell(_arg0: number, _arg1?: number): number {
    throw new Untranslated('InfantryClass::Can_Enter_Cell')
  }

  override Per_Cell_Process(_why: number): void {
    throw new Untranslated('InfantryClass::Per_Cell_Process')
  }

  override Enter_Idle_Mode(_initial?: boolean): void {
    throw new Untranslated('InfantryClass::Enter_Idle_Mode')
  }

  override Scatter(_threat: number, _forced?: boolean, _nokidding?: boolean): void {
    throw new Untranslated('InfantryClass::Scatter')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Infantry.Avail() first. */
  static New(classid: number, house: number): InfantryClass | null {
    const object = Infantry.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Infantry(classid, house)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Infantry()
    this.IsActive = false
    Infantry.Free(this)
  }

  Construct_Infantry(_classid: number, _house: number): void {
    throw new Untranslated('InfantryClass::InfantryClass')
  }

  Destruct_Infantry(): void {
    throw new Untranslated('InfantryClass::~InfantryClass')
  }
}
