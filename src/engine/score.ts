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

// Translated to TypeScript and changed: SCORE.CPP and its header.

import { TTimerClass, Untranslated } from './all.ts'

export class ScoreClass {
  Score: number = 0
  NKilled: number = 0
  GKilled: number = 0
  CKilled: number = 0
  NBKilled: number = 0
  GBKilled: number = 0
  CBKilled: number = 0
  NHarvested: number = 0
  GHarvested: number = 0
  CHarvested: number = 0
  ElapsedTime: number = 0
  RealTime: TTimerClass = new TTimerClass()
  ChangingGun: unknown = null // unsigned char *

  Init(): void {
    throw new Untranslated('ScoreClass::Init')
  }

  Presentation(): void {
    throw new Untranslated('ScoreClass::Presentation')
  }

  ScoreDelay(_ticks: number): void {
    throw new Untranslated('ScoreClass::ScoreDelay')
  }

  Pulse_Bar_Graph(): void {
    throw new Untranslated('ScoreClass::Pulse_Bar_Graph')
  }

  Print_Graph_Title(_arg0: number, _arg1: number): void {
    throw new Untranslated('ScoreClass::Print_Graph_Title')
  }

  Print_Minutes(_minutes: number): void {
    throw new Untranslated('ScoreClass::Print_Minutes')
  }

  Count_Up_Print(_str: string, _percent: number, _max: number, _xpos: number, _ypos: number): void {
    throw new Untranslated('ScoreClass::Count_Up_Print')
  }

  Show_Credits(_house: number, _pal: unknown): void {
    throw new Untranslated('ScoreClass::Show_Credits')
  }

  Do_GDI_Graph(_yellowptr: unknown, _redptr: unknown, _gdikilled: number, _nodkilled: number, _ypos: number): void {
    throw new Untranslated('ScoreClass::Do_GDI_Graph')
  }

  Do_Nod_Casualties_Graph(): void {
    throw new Untranslated('ScoreClass::Do_Nod_Casualties_Graph')
  }

  Do_Nod_Buildings_Graph(): void {
    throw new Untranslated('ScoreClass::Do_Nod_Buildings_Graph')
  }

  Input_Name(_str: string, _xpos: number, _ypos: number, _pal: unknown): void {
    throw new Untranslated('ScoreClass::Input_Name')
  }
}

export function Multi_Score_Presentation(): void {
  throw new Untranslated('Multi_Score_Presentation')
}

export function Call_Back_Delay(_time: number): void {
  throw new Untranslated('Call_Back_Delay')
}

export function Alloc_Object(_obj: unknown): number {
  throw new Untranslated('Alloc_Object')
}
