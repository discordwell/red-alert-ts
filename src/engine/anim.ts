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

// Translated to TypeScript and changed: ANIM.CPP and its header.

import { ObjectClass, ObjectTypeClass, StageClass, Untranslated, Anims, type CCPtr, type fixed } from './all.ts'

export class AnimClass extends ObjectClass {
  Stage = new StageClass()
  Class: CCPtr = -1
  xObject: number = 0
  OwnerHouse: number = 0
  Loops: number = 0
  IsToDelete: boolean = false
  IsBrandNew: boolean = false
  IsInvisible: boolean = false
  Delay: number = 0
  Accum: fixed = 0

  static override Init(): void {
    throw new Untranslated('AnimClass::Init')
  }

  Attach_To(_obj: ObjectClass | null): void {
    throw new Untranslated('AnimClass::Attach_To')
  }

  Make_Invisible(): void {
    throw new Untranslated('AnimClass::Make_Invisible')
  }

  static Do_Atom_Damage(_ownerhouse: number, _cell: number): void {
    throw new Untranslated('AnimClass::Do_Atom_Damage')
  }

  Can_Place_Here(_arg0: number): boolean {
    throw new Untranslated('AnimClass::Can_Place_Here')
  }

  override Mark(_mark?: number): boolean {
    throw new Untranslated('AnimClass::Mark')
  }

  override Render(_forced: boolean): boolean {
    throw new Untranslated('AnimClass::Render')
  }

  override Center_Coord(): number {
    throw new Untranslated('AnimClass::Center_Coord')
  }

  override Sort_Y(): number {
    throw new Untranslated('AnimClass::Sort_Y')
  }

  override In_Which_Layer(): number {
    throw new Untranslated('AnimClass::In_Which_Layer')
  }

  override Class_Of(): ObjectTypeClass {
    throw new Untranslated('AnimClass::Class_Of')
  }

  override Occupy_List(_arg0?: boolean): readonly number[] {
    throw new Untranslated('AnimClass::Occupy_List')
  }

  Overlap_List_Void(): readonly number[] {
    throw new Untranslated('AnimClass::Overlap_List')
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('AnimClass::Draw_It')
  }

  override AI(): void {
    throw new Untranslated('AnimClass::AI')
  }

  override Detach_Target_Bool(_target: number, _all: boolean): void {
    throw new Untranslated('AnimClass::Detach')
  }

  Middle(): void {
    throw new Untranslated('AnimClass::Middle')
  }

  Start(): void {
    throw new Untranslated('AnimClass::Start')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Anims.Avail() first. */
  static New(animnum: number, coord: number, timedelay?: number, loop?: number): AnimClass | null {
    const object = Anims.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Anim(animnum, coord, timedelay, loop)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Anim()
    this.IsActive = false
    Anims.Free(this)
  }

  Construct_Anim(_animnum: number, _coord: number, _timedelay?: number, _loop?: number): void {
    throw new Untranslated('AnimClass::AnimClass')
  }

  Destruct_Anim(): void {
    throw new Untranslated('AnimClass::~AnimClass')
  }
}

export function Shorten_Attached_Anims(_obj: ObjectClass | null): void {
  throw new Untranslated('Shorten_Attached_Anims')
}

export function Anim_From_Name(_name: string): number {
  throw new Untranslated('Anim_From_Name')
}
