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

// Translated to TypeScript and changed: TEAM.CPP and its header.

import { AbstractClass, CDTimerClass, FootClass, HouseClass, TechnoClass, Untranslated, TeamTypeClass, Teams, type CCPtr, type Ref } from './all.ts'

export class TeamClass extends AbstractClass {
  Class: CCPtr = -1
  House: CCPtr = -1
  IsForcedActive: boolean = false
  IsHasBeen: boolean = false
  IsFullStrength: boolean = false
  IsUnderStrength: boolean = false
  IsReforming: boolean = false
  IsLagging: boolean = false
  IsAltered: boolean = false
  JustAltered: boolean = false
  IsMoving: boolean = false
  IsNextMission: boolean = false
  IsLeaveMap: boolean = false
  Suspended: boolean = false
  Zone: number = 0
  ClosestMember: number = 0
  MissionTarget: number = 0
  Target: number = 0
  Total: number = 0
  Risk: number = 0
  Formation: number = 0
  SuspendTimer: CDTimerClass = new CDTimerClass()
  Trigger: CCPtr = -1
  CurrentMission: number = 0
  TimeOut: CDTimerClass = new CDTimerClass()
  Member: FootClass | null = null
  Quantity: Uint8Array = new Uint8Array(5)

  static Init(): void {
    throw new Untranslated('TeamClass::Init')
  }

  static Suspend_Teams(_priority: number, _house: HouseClass | null): void {
    throw new Untranslated('TeamClass::Suspend_Teams')
  }

  Is_Empty(): boolean {
    throw new Untranslated('TeamClass::Is_Empty')
  }

  Has_Entered_Map(): boolean {
    throw new Untranslated('TeamClass::Has_Entered_Map')
  }

  Force_Active(): void {
    throw new Untranslated('TeamClass::Force_Active')
  }

  Remove(_arg0: FootClass | null, _typeindex?: number): boolean {
    throw new Untranslated('TeamClass::Remove')
  }

  Detach_Target_Bool(_target: number, _all: boolean): void {
    throw new Untranslated('TeamClass::Detach')
  }

  override AI(): void {
    throw new Untranslated('TeamClass::AI')
  }

  Took_Damage(_obj: FootClass | null, _result: number, _source: TechnoClass | null): void {
    throw new Untranslated('TeamClass::Took_Damage')
  }

  Add(_arg0: FootClass | null): boolean {
    throw new Untranslated('TeamClass::Add')
  }

  Can_Add(_obj: FootClass | null, _typeindex: Ref<number>): boolean {
    throw new Untranslated('TeamClass::Can_Add')
  }

  Assign_Mission_Target(_new_target: number): void {
    throw new Untranslated('TeamClass::Assign_Mission_Target')
  }

  Is_Leaving_Map(): boolean {
    throw new Untranslated('TeamClass::Is_Leaving_Map')
  }

  Scan_Limit(): void {
    throw new Untranslated('TeamClass::Scan_Limit')
  }

  TMission_Formation(): number {
    throw new Untranslated('TeamClass::TMission_Formation')
  }

  TMission_Attack(): number {
    throw new Untranslated('TeamClass::TMission_Attack')
  }

  TMission_Spy(): number {
    throw new Untranslated('TeamClass::TMission_Spy')
  }

  TMission_Follow(): number {
    throw new Untranslated('TeamClass::TMission_Follow')
  }

  TMission_Loop(): number {
    throw new Untranslated('TeamClass::TMission_Loop')
  }

  TMission_Load(): number {
    throw new Untranslated('TeamClass::TMission_Load')
  }

  TMission_Unload(): number {
    throw new Untranslated('TeamClass::TMission_Unload')
  }

  TMission_Invulnerable(): number {
    throw new Untranslated('TeamClass::TMission_Invulnerable')
  }

  TMission_Set_Global(): number {
    throw new Untranslated('TeamClass::TMission_Set_Global')
  }

  TMission_Patrol(): number {
    throw new Untranslated('TeamClass::TMission_Patrol')
  }

  TMission_Deploy(): number {
    throw new Untranslated('TeamClass::TMission_Deploy')
  }

  Coordinate_Regroup(): boolean {
    throw new Untranslated('TeamClass::Coordinate_Regroup')
  }

  Coordinate_Attack(): void {
    throw new Untranslated('TeamClass::Coordinate_Attack')
  }

  Coordinate_Move(): void {
    throw new Untranslated('TeamClass::Coordinate_Move')
  }

  Coordinate_Conscript(_unit: FootClass | null): boolean {
    throw new Untranslated('TeamClass::Coordinate_Conscript')
  }

  Coordinate_Do(): void {
    throw new Untranslated('TeamClass::Coordinate_Do')
  }

  Calc_Center(_center: Ref<number>, _obj_center: Ref<number>): void {
    throw new Untranslated('TeamClass::Calc_Center')
  }

  Recruit(_typeindex: number): number {
    throw new Untranslated('TeamClass::Recruit')
  }

  Is_A_Member(_who: unknown): boolean {
    throw new Untranslated('TeamClass::Is_A_Member')
  }

  Lagging_Units(): boolean {
    throw new Untranslated('TeamClass::Lagging_Units')
  }

  Fetch_A_Leader(): FootClass | null {
    throw new Untranslated('TeamClass::Fetch_A_Leader')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Teams.Avail() first. */
  static New(team?: TeamTypeClass | null, owner?: HouseClass | null): TeamClass | null {
    const object = Teams.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Team(team, owner)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Team()
    this.IsActive = false
    Teams.Free(this)
  }

  Construct_Team(_team?: TeamTypeClass | null, _owner?: HouseClass | null): void {
    throw new Untranslated('TeamClass::TeamClass')
  }

  Destruct_Team(): void {
    throw new Untranslated('TeamClass::~TeamClass')
  }
}
