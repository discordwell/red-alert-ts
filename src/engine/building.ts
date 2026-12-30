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

// Translated to TypeScript and changed: BUILDING.CPP and its header.

import { AnimControlType, CCINIClass, CDTimerClass, HouseClass, ObjectClass, ObjectTypeClass, RadioClass, TechnoClass, Untranslated, Buildings, type CCPtr, type Ref } from './all.ts'

export class BuildingClass extends TechnoClass {
  Class: CCPtr = -1
  Factory: CCPtr = -1
  ActLike: number = 0
  IsToRebuild: boolean = false
  IsToRepair: boolean = false
  IsAllowedToSell: boolean = false
  IsReadyToCommence: boolean = false
  IsRepairing: boolean = false
  IsWrenchVisible: boolean = false
  IsGoingToBlow: boolean = false
  IsSurvivorless: boolean = false
  IsCharging: boolean = false
  IsCharged: boolean = false
  IsCaptured: boolean = false
  IsJamming: boolean = false
  IsJammed: boolean = false
  HasFired: boolean = false
  HasOpened: boolean = false
  CountDown: CDTimerClass = new CDTimerClass()
  BState: number = 0
  QueueBState: number = 0
  WhoLastHurtMe: number = 0
  WhomToRepay: number = 0
  LastStrength: number = 0
  AnimToTrack: number = 0
  PlacementDelay: CDTimerClass = new CDTimerClass()

  static override Init(): void {
    throw new Untranslated('BuildingClass::Init')
  }

  Target_Scan(): number {
    throw new Untranslated('BuildingClass::Target_Scan')
  }

  Fetch_Anim_Control(): AnimControlType | null {
    throw new Untranslated('BuildingClass::Fetch_Anim_Control')
  }

  override Value(): number {
    throw new Untranslated('BuildingClass::Value')
  }

  override Get_Image_Data(): unknown {
    throw new Untranslated('BuildingClass::Get_Image_Data')
  }

  override How_Many_Survivors(): number {
    throw new Untranslated('BuildingClass::How_Many_Survivors')
  }

  override Turret_Facing(): number {
    throw new Untranslated('BuildingClass::Turret_Facing')
  }

  override Find_Exit_Cell(_techno: TechnoClass | null): number {
    throw new Untranslated('BuildingClass::Find_Exit_Cell')
  }

  override Crew_Type(): number {
    throw new Untranslated('BuildingClass::Crew_Type')
  }

  override Pip_Count(): number {
    throw new Untranslated('BuildingClass::Pip_Count')
  }

  override Can_Player_Move(): boolean {
    throw new Untranslated('BuildingClass::Can_Player_Move')
  }

  override What_Action_Object(_target: ObjectClass | null): number {
    throw new Untranslated('BuildingClass::What_Action')
  }

  override What_Action_Cell(_cell: number): number {
    throw new Untranslated('BuildingClass::What_Action')
  }

  override Can_Demolish(): boolean {
    throw new Untranslated('BuildingClass::Can_Demolish')
  }

  override Class_Of(): ObjectTypeClass {
    throw new Untranslated('BuildingClass::Class_Of')
  }

  override Fire_Direction(): number {
    throw new Untranslated('BuildingClass::Fire_Direction')
  }

  override Overlap_List_Bool(_redraw?: boolean): readonly number[] {
    throw new Untranslated('BuildingClass::Overlap_List')
  }

  Shape_Number(): number {
    throw new Untranslated('BuildingClass::Shape_Number')
  }

  Power_Output(): number {
    throw new Untranslated('BuildingClass::Power_Output')
  }

  Check_Point(_cp: number): number {
    throw new Untranslated('BuildingClass::Check_Point')
  }

  override Target_Coord(): number {
    throw new Untranslated('BuildingClass::Target_Coord')
  }

  override Docking_Coord(): number {
    throw new Untranslated('BuildingClass::Docking_Coord')
  }

  override Center_Coord(): number {
    throw new Untranslated('BuildingClass::Center_Coord')
  }

  override Sort_Y(): number {
    throw new Untranslated('BuildingClass::Sort_Y')
  }

  override Exit_Coord(): number {
    throw new Untranslated('BuildingClass::Exit_Coord')
  }

  override Detach_Target_Bool(_target: number, _all: boolean): void {
    throw new Untranslated('BuildingClass::Detach')
  }

  override Detach_All(_all?: boolean): void {
    throw new Untranslated('BuildingClass::Detach_All')
  }

  Grand_Opening(_captured?: boolean): void {
    throw new Untranslated('BuildingClass::Grand_Opening')
  }

  Update_Buildables(): void {
    throw new Untranslated('BuildingClass::Update_Buildables')
  }

  override Can_Enter_Cell(_cell: number, _arg1?: number): number {
    throw new Untranslated('BuildingClass::Can_Enter_Cell')
  }

  override Unlimbo(_arg0: number, _dir?: number): boolean {
    throw new Untranslated('BuildingClass::Unlimbo')
  }

  override Limbo(): boolean {
    throw new Untranslated('BuildingClass::Limbo')
  }

  override Remap_Table(): unknown {
    throw new Untranslated('BuildingClass::Remap_Table')
  }

  override Exit_Object(_base: TechnoClass | null): number {
    throw new Untranslated('BuildingClass::Exit_Object')
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('BuildingClass::Draw_It')
  }

  override Mark(_mark?: number): boolean {
    throw new Untranslated('BuildingClass::Mark')
  }

  override Fire_Out(): void {
    throw new Untranslated('BuildingClass::Fire_Out')
  }

  Begin_Mode(_bstate: number): void {
    throw new Untranslated('BuildingClass::Begin_Mode')
  }

  override Active_Click_With_Actiontype_Object(_action: number, _object: ObjectClass | null): void {
    throw new Untranslated('BuildingClass::Active_Click_With')
  }

  override Active_Click_With_Actiontype_Cell(_action: number, _cell: number): void {
    throw new Untranslated('BuildingClass::Active_Click_With')
  }

  override Death_Announcement(_source?: TechnoClass | null): void {
    throw new Untranslated('BuildingClass::Death_Announcement')
  }

  override Can_Fire(_arg0: number, _which: number): number {
    throw new Untranslated('BuildingClass::Can_Fire')
  }

  override Greatest_Threat(_threat: number): number {
    throw new Untranslated('BuildingClass::Greatest_Threat')
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(_damage: Ref<number>, _distance: number, _warhead: number, _source?: TechnoClass | null, _forced?: boolean): number {
    throw new Untranslated('BuildingClass::Take_Damage')
  }

  override Captured(_newowner: HouseClass | null): boolean {
    throw new Untranslated('BuildingClass::Captured')
  }

  Update_Radar_Spied(): void {
    throw new Untranslated('BuildingClass::Update_Radar_Spied')
  }

  Charging_AI(): void {
    throw new Untranslated('BuildingClass::Charging_AI')
  }

  Rotation_AI(): void {
    throw new Untranslated('BuildingClass::Rotation_AI')
  }

  Factory_AI(): void {
    throw new Untranslated('BuildingClass::Factory_AI')
  }

  Repair_AI(): void {
    throw new Untranslated('BuildingClass::Repair_AI')
  }

  Animation_AI(): void {
    throw new Untranslated('BuildingClass::Animation_AI')
  }

  override Revealed(_house: HouseClass | null): boolean {
    throw new Untranslated('BuildingClass::Revealed')
  }

  override Repair(_control: number): void {
    throw new Untranslated('BuildingClass::Repair')
  }

  override Sell_Back(_control: number): void {
    throw new Untranslated('BuildingClass::Sell_Back')
  }

  override Receive_Message(_from: RadioClass | null, _message: number, _param: Ref<number>): number {
    throw new Untranslated('BuildingClass::Receive_Message')
  }

  override AI(): void {
    throw new Untranslated('BuildingClass::AI')
  }

  override Assign_Target(_target: number): void {
    throw new Untranslated('BuildingClass::Assign_Target')
  }

  Toggle_Primary(): boolean {
    throw new Untranslated('BuildingClass::Toggle_Primary')
  }

  Flush_For_Placement(_techno: TechnoClass | null, _cell: number): boolean {
    throw new Untranslated('BuildingClass::Flush_For_Placement')
  }

  override Mission_Unload(): number {
    throw new Untranslated('BuildingClass::Mission_Unload')
  }

  override Mission_Repair(): number {
    throw new Untranslated('BuildingClass::Mission_Repair')
  }

  override Mission_Attack(): number {
    throw new Untranslated('BuildingClass::Mission_Attack')
  }

  override Mission_Harvest(): number {
    throw new Untranslated('BuildingClass::Mission_Harvest')
  }

  override Mission_Guard(): number {
    throw new Untranslated('BuildingClass::Mission_Guard')
  }

  override Mission_Construction(): number {
    throw new Untranslated('BuildingClass::Mission_Construction')
  }

  override Mission_Deconstruction(): number {
    throw new Untranslated('BuildingClass::Mission_Deconstruction')
  }

  override Mission_Missile(): number {
    throw new Untranslated('BuildingClass::Mission_Missile')
  }

  override Enter_Idle_Mode(_initial?: boolean): void {
    throw new Untranslated('BuildingClass::Enter_Idle_Mode')
  }

  Remove_Gap_Effect(): void {
    throw new Untranslated('BuildingClass::Remove_Gap_Effect')
  }

  static Read_INI(_ini: CCINIClass): void {
    throw new Untranslated('BuildingClass::Read_INI')
  }

  static INI_Name(): string {
    throw new Untranslated('BuildingClass::INI_Name')
  }

  Drop_Debris(_source?: number): void {
    throw new Untranslated('BuildingClass::Drop_Debris')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Buildings.Avail() first. */
  static New(type: number, house: number): BuildingClass | null {
    const object = Buildings.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Building(type, house)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Building()
    this.IsActive = false
    Buildings.Free(this)
  }

  Construct_Building(_type: number, _house: number): void {
    throw new Untranslated('BuildingClass::BuildingClass')
  }

  Destruct_Building(): void {
    throw new Untranslated('BuildingClass::~BuildingClass')
  }
}
