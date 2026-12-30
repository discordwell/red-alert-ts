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

// Translated to TypeScript and changed: OBJECT.CPP and its header.

import { AbstractClass, BuildingClass, HouseClass, ObjectTypeClass, RadioClass, TechnoClass, TriggerClass, Untranslated, type CCPtr, type Ref, type fixed } from './all.ts'

export class ObjectClass extends AbstractClass {
  IsDown: boolean = false
  IsToDamage: boolean = false
  IsToDisplay: boolean = false
  IsInLimbo: boolean = false
  IsSelected: boolean = false
  IsAnimAttached: boolean = false
  IsFalling: boolean = false
  Riser: number = 0
  Next: ObjectClass | null = null
  Trigger: CCPtr = -1
  Strength: number = 0

  static Init(): void {
    throw new Untranslated('ObjectClass::Init')
  }

  Is_Players_Army(): boolean {
    throw new Untranslated('ObjectClass::Is_Players_Army')
  }

  Get_Image_Data(): unknown {
    throw new Untranslated('ObjectClass::Get_Image_Data')
  }

  What_Action_Object(_arg0: ObjectClass | null): number {
    throw new Untranslated('ObjectClass::What_Action')
  }

  What_Action_Cell(_arg0: number): number {
    throw new Untranslated('ObjectClass::What_Action')
  }

  In_Which_Layer(): number {
    throw new Untranslated('ObjectClass::In_Which_Layer')
  }

  Is_Infantry(): boolean {
    throw new Untranslated('ObjectClass::Is_Infantry')
  }

  Is_Foot(): boolean {
    throw new Untranslated('ObjectClass::Is_Foot')
  }

  Is_Techno(): boolean {
    throw new Untranslated('ObjectClass::Is_Techno')
  }

  Get_Ownable(): number {
    throw new Untranslated('ObjectClass::Get_Ownable')
  }

  Class_Of(): ObjectTypeClass {
    throw new Untranslated('ObjectClass::Class_Of')
  }

  override Name(): string {
    throw new Untranslated('ObjectClass::Name')
  }

  Full_Name(): number {
    throw new Untranslated('ObjectClass::Full_Name')
  }

  Can_Repair(): boolean {
    throw new Untranslated('ObjectClass::Can_Repair')
  }

  Can_Demolish(): boolean {
    throw new Untranslated('ObjectClass::Can_Demolish')
  }

  Can_Player_Fire(): boolean {
    throw new Untranslated('ObjectClass::Can_Player_Fire')
  }

  Can_Player_Move(): boolean {
    throw new Untranslated('ObjectClass::Can_Player_Move')
  }

  Docking_Coord(): number {
    throw new Untranslated('ObjectClass::Docking_Coord')
  }

  override Target_Coord(): number {
    throw new Untranslated('ObjectClass::Target_Coord')
  }

  override Center_Coord(): number {
    throw new Untranslated('ObjectClass::Center_Coord')
  }

  Render_Coord(): number {
    throw new Untranslated('ObjectClass::Render_Coord')
  }

  Sort_Y(): number {
    throw new Untranslated('ObjectClass::Sort_Y')
  }

  Fire_Coord(_which: number): number {
    throw new Untranslated('ObjectClass::Fire_Coord')
  }

  Exit_Coord(): number {
    throw new Untranslated('ObjectClass::Exit_Coord')
  }

  Limbo(): boolean {
    throw new Untranslated('ObjectClass::Limbo')
  }

  Unlimbo(_arg0: number, _facing?: number): boolean {
    throw new Untranslated('ObjectClass::Unlimbo')
  }

  Detach_Target_Bool(_target: number, _all?: boolean): void {
    throw new Untranslated('ObjectClass::Detach')
  }

  Detach_All(_all?: boolean): void {
    throw new Untranslated('ObjectClass::Detach_All')
  }

  Record_The_Kill(_arg0: TechnoClass | null): void {
    throw new Untranslated('ObjectClass::Record_The_Kill')
  }

  Paradrop(_coord: number): boolean {
    throw new Untranslated('ObjectClass::Paradrop')
  }

  Attach_Trigger(_trigger: TriggerClass | null): boolean {
    throw new Untranslated('ObjectClass::Attach_Trigger')
  }

  Do_Shimmer(): void {
    throw new Untranslated('ObjectClass::Do_Shimmer')
  }

  Exit_Object(_arg0: TechnoClass | null): number {
    throw new Untranslated('ObjectClass::Exit_Object')
  }

  Render(_forced: boolean): boolean {
    throw new Untranslated('ObjectClass::Render')
  }

  Occupy_List(_placement?: boolean): readonly number[] {
    throw new Untranslated('ObjectClass::Occupy_List')
  }

  Overlap_List_Bool(_redraw?: boolean): readonly number[] {
    throw new Untranslated('ObjectClass::Overlap_List')
  }

  Health_Ratio(): fixed {
    throw new Untranslated('ObjectClass::Health_Ratio')
  }

  Draw_It(_x: number, _y: number, _arg2: number): void {
    throw new Untranslated('ObjectClass::Draw_It')
  }

  Hidden(): void {
    throw new Untranslated('ObjectClass::Hidden')
  }

  Look(_incremental?: boolean): void {
    throw new Untranslated('ObjectClass::Look')
  }

  Mark(_arg0?: number): boolean {
    throw new Untranslated('ObjectClass::Mark')
  }

  Mark_For_Redraw(): void {
    throw new Untranslated('ObjectClass::Mark_For_Redraw')
  }

  Active_Click_With_Actiontype_Object(_arg0: number, _arg1: ObjectClass | null): void {
    throw new Untranslated('ObjectClass::Active_Click_With')
  }

  Active_Click_With_Actiontype_Cell(_arg0: number, _arg1: number): void {
    throw new Untranslated('ObjectClass::Active_Click_With')
  }

  Clicked_As_Target(_arg0?: number): void {
    throw new Untranslated('ObjectClass::Clicked_As_Target')
  }

  Select(): boolean {
    throw new Untranslated('ObjectClass::Select')
  }

  Unselect(): void {
    throw new Untranslated('ObjectClass::Unselect')
  }

  In_Range_Coordinate_Int(_arg0: number, _arg1?: number): boolean {
    throw new Untranslated('ObjectClass::In_Range')
  }

  Weapon_Range(_arg0?: number): number {
    throw new Untranslated('ObjectClass::Weapon_Range')
  }

  Take_Damage_Int_Int_Warheadtype_Techno_Bool(_damage: Ref<number>, _distance: number, _warhead: number, _source?: TechnoClass | null, _forced?: boolean): number {
    throw new Untranslated('ObjectClass::Take_Damage')
  }

  Scatter(_arg0: number, _forced?: boolean, _nokidding?: boolean): void {
    throw new Untranslated('ObjectClass::Scatter')
  }

  Catch_Fire(): boolean {
    throw new Untranslated('ObjectClass::Catch_Fire')
  }

  Fire_Out(): void {
    throw new Untranslated('ObjectClass::Fire_Out')
  }

  Value(): number {
    throw new Untranslated('ObjectClass::Value')
  }

  Get_Mission(): number {
    throw new Untranslated('ObjectClass::Get_Mission')
  }

  Per_Cell_Process(_arg0: number): void {
    throw new Untranslated('ObjectClass::Per_Cell_Process')
  }

  Who_Can_Build_Me(_intheory: boolean, _legal: boolean): BuildingClass | null {
    throw new Untranslated('ObjectClass::Who_Can_Build_Me')
  }

  Receive_Message(_from: RadioClass | null, _message: number, _param: Ref<number>): number {
    throw new Untranslated('ObjectClass::Receive_Message')
  }

  Revealed(_house: HouseClass | null): boolean {
    throw new Untranslated('ObjectClass::Revealed')
  }

  Repair(_arg0: number): void {
    throw new Untranslated('ObjectClass::Repair')
  }

  Sell_Back(_arg0: number): void {
    throw new Untranslated('ObjectClass::Sell_Back')
  }

  override AI(): void {
    throw new Untranslated('ObjectClass::AI')
  }

  Move(_arg0: number): void {
    throw new Untranslated('ObjectClass::Move')
  }

  Construct_Object(_rtti: number, _id: number): void {
    throw new Untranslated('ObjectClass::ObjectClass')
  }

  Destruct_Object(): void {
    throw new Untranslated('ObjectClass::~ObjectClass')
  }
}
