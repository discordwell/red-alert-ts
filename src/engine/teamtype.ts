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

// Translated to TypeScript and changed: TEAMTYPE.CPP and its header.

import { AbstractTypeClass, CCINIClass, HouseClass, TeamClass, TechnoTypeClass, Untranslated, TeamTypes, type CCPtr } from './all.ts'

export class TeamMissionClass {
  Mission: number = 0
  Data: number = 0

  Draw_It(_index: number, _x: number, _y: number, _width: number, _height: number, _selected: boolean, _flags: number): void {
    throw new Untranslated('TeamMissionClass::Draw_It')
  }
}

export class TeamMemberClass {
  Quantity: number = 0
  Class: TechnoTypeClass | null = null
}

export class TeamTypeClass extends AbstractTypeClass {
  IsActive: boolean = false
  IsRoundAbout: boolean = false
  IsSuicide: boolean = false
  IsAutocreate: boolean = false
  IsPrebuilt: boolean = false
  IsReinforcable: boolean = false
  IsTransient: boolean = false
  RecruitPriority: number = 0
  InitNum: number = 0
  MaxAllowed: number = 0
  Fear: number = 0
  House: number = 0
  Trigger: CCPtr = -1
  Origin: number = 0
  Number: number = 0
  MissionCount: number = 0
  MissionList: TeamMissionClass[] = Array.from({ length: 20 }, () => new TeamMissionClass())
  ClassCount: number = 0
  Members: TeamMemberClass[] = Array.from({ length: 5 }, () => new TeamMemberClass())

  static Init(): void {
    throw new Untranslated('TeamTypeClass::Init')
  }

  Build_INI_Entry(_buffer: string): void {
    throw new Untranslated('TeamTypeClass::Build_INI_Entry')
  }

  static Read_INI(_ini: CCINIClass): void {
    throw new Untranslated('TeamTypeClass::Read_INI')
  }

  Fill_In(_name: string, _entry: string): void {
    throw new Untranslated('TeamTypeClass::Fill_In')
  }

  static INI_Name(): string {
    throw new Untranslated('TeamTypeClass::INI_Name')
  }

  static As_Pointer(_name: string): TeamTypeClass | null {
    throw new Untranslated('TeamTypeClass::As_Pointer')
  }

  Create_One_Of(): TeamClass | null {
    throw new Untranslated('TeamTypeClass::Create_One_Of')
  }

  Destroy_All_Of(): void {
    throw new Untranslated('TeamTypeClass::Destroy_All_Of')
  }

  Detach_Target_Bool(_target: number, _all?: boolean): void {
    throw new Untranslated('TeamTypeClass::Detach')
  }

  Draw_It(_index: number, _x: number, _y: number, _width: number, _height: number, _selected: boolean, _flags: number): void {
    throw new Untranslated('TeamTypeClass::Draw_It')
  }

  static Name_From_Mission(_order: number): string {
    throw new Untranslated('TeamTypeClass::Name_From_Mission')
  }

  static Mission_From_Name(_name: string): number {
    throw new Untranslated('TeamTypeClass::Mission_From_Name')
  }

  static Suggested_New_Team(_house: HouseClass | null, _atypes: number, _utypes: number, _itypes: number, _vtypes: number, _alerted: boolean): TeamTypeClass | null {
    throw new Untranslated('TeamTypeClass::Suggested_New_Team')
  }

  static From_Name(_name: string): TeamTypeClass | null {
    throw new Untranslated('TeamTypeClass::From_Name')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks TeamTypes.Avail() first. */
  static New(): TeamTypeClass | null {
    const object = TeamTypes.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_TeamType()
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_TeamType()
    this.IsActive = false
    TeamTypes.Free(this)
  }

  Construct_TeamType(): void {
    throw new Untranslated('TeamTypeClass::TeamTypeClass')
  }

  Destruct_TeamType(): void {
    throw new Untranslated('TeamTypeClass::~TeamTypeClass')
  }
}

export function TeamMission_Needs(_tmtype: number): number {
  throw new Untranslated('TeamMission_Needs')
}
