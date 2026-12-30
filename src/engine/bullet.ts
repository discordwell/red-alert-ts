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

// Translated to TypeScript and changed: BULLET.CPP and its header.

import { FacingClass, FlyClass, FuseClass, ObjectClass, ObjectTypeClass, TechnoClass, Untranslated, type CCPtr, type Ref } from './all.ts'

export class BulletClass extends ObjectClass {
  Fly = new FlyClass()
  Fuse = new FuseClass()
  Class: CCPtr = -1
  Payback: TechnoClass | null = null
  PrimaryFacing: FacingClass = new FacingClass()
  IsInaccurate: boolean = false
  IsToAnimate: boolean = false
  IsLocked: boolean = false
  TarCom: number = 0
  MaxSpeed: number = 0
  Warhead: number = 0

  static override Init(): void {
    throw new Untranslated('BulletClass::Init')
  }

  Is_Forced_To_Explode(_coord: Ref<number>): boolean {
    throw new Untranslated('BulletClass::Is_Forced_To_Explode')
  }

  Bullet_Explodes(_forced: boolean): void {
    throw new Untranslated('BulletClass::Bullet_Explodes')
  }

  Shape_Number(): number {
    throw new Untranslated('BulletClass::Shape_Number')
  }

  override In_Which_Layer(): number {
    throw new Untranslated('BulletClass::In_Which_Layer')
  }

  override Sort_Y(): number {
    throw new Untranslated('BulletClass::Sort_Y')
  }

  Assign_Target(_target: number): void {
    throw new Untranslated('BulletClass::Assign_Target')
  }

  override Unlimbo(_arg0: number, _facing?: unknown): boolean {
    throw new Untranslated('BulletClass::Unlimbo')
  }

  override Class_Of(): ObjectTypeClass {
    throw new Untranslated('BulletClass::Class_Of')
  }

  override Detach_Target_Bool(_target: number, _all: boolean): void {
    throw new Untranslated('BulletClass::Detach')
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('BulletClass::Draw_It')
  }

  override Mark(_mark?: number): boolean {
    throw new Untranslated('BulletClass::Mark')
  }

  override AI(): void {
    throw new Untranslated('BulletClass::AI')
  }

  override Occupy_List(_arg0?: boolean): Int16Array | null {
    throw new Untranslated('BulletClass::Occupy_List')
  }

  Overlap_List_Void(): Int16Array | null {
    throw new Untranslated('BulletClass::Overlap_List')
  }

  override Target_Coord(): number {
    throw new Untranslated('BulletClass::Target_Coord')
  }
}
