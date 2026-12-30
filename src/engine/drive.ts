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

// Translated to TypeScript and changed: DRIVE.CPP and its header.

import { CDTimerClass, FootClass, PathType, Untranslated, type Ref } from './all.ts'

export class DriveClass extends FootClass {
  IsHarvesting: boolean = false
  IsMoebius: boolean = false
  MoebiusCountDown: CDTimerClass = new CDTimerClass()
  MoebiusCell: number = 0
  IsTurretLockedDown: boolean = false
  IsOnShortTrack: boolean = false
  SpeedAccum: number = 0
  TrackNumber: number = 0
  TrackIndex: number = 0

  Teleport_To(_cell: number): boolean {
    throw new Untranslated('DriveClass::Teleport_To')
  }

  override Response_Select(): void {
    throw new Untranslated('DriveClass::Response_Select')
  }

  override Response_Move(): void {
    throw new Untranslated('DriveClass::Response_Move')
  }

  override Response_Attack(): void {
    throw new Untranslated('DriveClass::Response_Attack')
  }

  override Scatter(_threat: number, _forced?: boolean, _nokidding?: boolean): void {
    throw new Untranslated('DriveClass::Scatter')
  }

  override Limbo(): boolean {
    throw new Untranslated('DriveClass::Limbo')
  }

  Do_Turn(_dir: number): void {
    throw new Untranslated('DriveClass::Do_Turn')
  }

  Overrun_Square(_arg0: number, _arg1?: boolean): void {
    throw new Untranslated('DriveClass::Overrun_Square')
  }

  override Assign_Destination(_target: number): void {
    throw new Untranslated('DriveClass::Assign_Destination')
  }

  override Per_Cell_Process(_why: number): void {
    throw new Untranslated('DriveClass::Per_Cell_Process')
  }

  Ok_To_Move(_arg0: number): boolean {
    throw new Untranslated('DriveClass::Ok_To_Move')
  }

  override AI(): void {
    throw new Untranslated('DriveClass::AI')
  }

  Force_Track(_track: number, _coord: number): void {
    throw new Untranslated('DriveClass::Force_Track')
  }

  override Stop_Driver(): boolean {
    throw new Untranslated('DriveClass::Stop_Driver')
  }

  Mark_Track(_headto: number, _type: number): void {
    throw new Untranslated('DriveClass::Mark_Track')
  }

  override Fixup_Path(_path: PathType | null): void {
    throw new Untranslated('DriveClass::Fixup_Path')
  }

  While_Moving(): boolean {
    throw new Untranslated('DriveClass::While_Moving')
  }

  Start_Of_Move(): boolean {
    throw new Untranslated('DriveClass::Start_Of_Move')
  }

  Lay_Track(): void {
    throw new Untranslated('DriveClass::Lay_Track')
  }

  Smooth_Turn(_adj: number, _dir: Ref<number>): number {
    throw new Untranslated('DriveClass::Smooth_Turn')
  }

  Construct_Drive(_rtti: number, _id: number, _house: number): void {
    throw new Untranslated('DriveClass::DriveClass')
  }

  Destruct_Drive(): void {
    throw new Untranslated('DriveClass::~DriveClass')
  }
}
