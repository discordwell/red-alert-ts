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

// Translated to TypeScript and changed: DOOR.CPP and its header.

import { StageClass, Untranslated } from './all.ts'

export class DoorClass {
  Control: StageClass = new StageClass()
  Stages: number = 0
  State: number = 0
  IsToRedraw: boolean = false

  Time_To_Redraw(): boolean {
    throw new Untranslated('DoorClass::Time_To_Redraw')
  }

  Clear_Redraw_Flag(): void {
    throw new Untranslated('DoorClass::Clear_Redraw_Flag')
  }

  AI(): void {
    throw new Untranslated('DoorClass::AI')
  }

  Door_Stage(): number {
    throw new Untranslated('DoorClass::Door_Stage')
  }

  Is_Door_Opening(): boolean {
    throw new Untranslated('DoorClass::Is_Door_Opening')
  }

  Is_Door_Closing(): boolean {
    throw new Untranslated('DoorClass::Is_Door_Closing')
  }

  Open_Door(_rate: number, _stages: number): boolean {
    throw new Untranslated('DoorClass::Open_Door')
  }

  Close_Door(_rate: number, _stages: number): boolean {
    throw new Untranslated('DoorClass::Close_Door')
  }

  Is_Door_Open(): boolean {
    throw new Untranslated('DoorClass::Is_Door_Open')
  }

  Is_Door_Closed(): boolean {
    throw new Untranslated('DoorClass::Is_Door_Closed')
  }

  Is_Ready_To_Open(): boolean {
    throw new Untranslated('DoorClass::Is_Ready_To_Open')
  }
}
