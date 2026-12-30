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

// Translated to TypeScript and changed: FLY.CPP and its header.

import { Untranslated, type Ref } from './all.ts'

export class FlyClass {
  SpeedAccum: number = 0
  SpeedAdd: number = 0

  Fly_Speed(_speed: number, _maximum: number): void {
    throw new Untranslated('FlyClass::Fly_Speed')
  }

  Physics(_coord: Ref<number>, _facing: unknown): number {
    throw new Untranslated('FlyClass::Physics')
  }

  Get_Speed(): number {
    throw new Untranslated('FlyClass::Get_Speed')
  }
}
