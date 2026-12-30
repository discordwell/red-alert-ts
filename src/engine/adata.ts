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

// Translated to TypeScript and changed: ADATA.CPP and its header.

import { HouseClass, ObjectClass, ObjectTypeClass, Untranslated, type fixed } from './all.ts'

export class AnimTypeClass extends ObjectTypeClass {
  IsNormalized: boolean = false
  IsGroundLayer: boolean = false
  IsTranslucent: boolean = false
  IsWhiteTrans: boolean = false
  IsFlameThrower: boolean = false
  IsScorcher: boolean = false
  IsCraterForming: boolean = false
  IsSticky: boolean = false
  IsTheater: boolean = false
  Type: number = 0
  Size: number = 0
  Biggest: number = 0
  Damage: fixed = 0
  Delay: number = 0
  Start: number = 0
  LoopStart: number = 0
  LoopEnd: number = 0
  Stages: number = 0
  Loops: number = 0
  Sound: number = 0
  ChainTo: number = 0

  static Init_Heap(): void {
    throw new Untranslated('AnimTypeClass::Init_Heap')
  }

  static As_Reference(_type: number): AnimTypeClass {
    throw new Untranslated('AnimTypeClass::As_Reference')
  }

  static Init(_theater: number): void {
    throw new Untranslated('AnimTypeClass::Init')
  }

  static override One_Time(): void {
    throw new Untranslated('AnimTypeClass::One_Time')
  }

  override Create_And_Place(_arg0: number, _arg1?: number): boolean {
    throw new Untranslated('AnimTypeClass::Create_And_Place')
  }

  override Create_One_Of(_arg0: HouseClass | null): ObjectClass | null {
    throw new Untranslated('AnimTypeClass::Create_One_Of')
  }
}
