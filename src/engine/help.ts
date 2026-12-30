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

// Translated to TypeScript and changed: HELP.CPP and its header.

import { CDTimerClass, TabClass, Untranslated, type Ref } from './all.ts'

export class HelpClass extends TabClass {
  HelpX: number = 0
  HelpY: number = 0
  HelpWidth: number = 0
  IsRight: boolean = false
  Cost: number = 0
  X: number = 0
  Y: number = 0
  DrawX: number = 0
  DrawY: number = 0
  Width: number = 0
  Text: number = 0
  Color: number = 0
  CountDownTimer: CDTimerClass = new CDTimerClass()

  override Init_Clear(): void {
    throw new Untranslated('HelpClass::Init_Clear')
  }

  override Draw_It(_complete?: boolean): void {
    throw new Untranslated('HelpClass::Draw_It')
  }

  override AI(_input: Ref<number>, _x: number, _y: number): void {
    throw new Untranslated('HelpClass::AI')
  }

  override Scroll_Map(_facing: unknown, _distance: Ref<number>, _really: boolean): boolean {
    throw new Untranslated('HelpClass::Scroll_Map')
  }

  override Set_Tactical_Position(_coord: number): void {
    throw new Untranslated('HelpClass::Set_Tactical_Position')
  }

  override Help_Text(_text: number, _x?: number, _y?: number, _color?: number, _quick?: boolean): void {
    throw new Untranslated('HelpClass::Help_Text')
  }

  Set_Cost(_cost: number): void {
    throw new Untranslated('HelpClass::Set_Cost')
  }

  Overlap_List_Void(): Int16Array | null {
    throw new Untranslated('HelpClass::Overlap_List')
  }

  Set_Text(_text: number): void {
    throw new Untranslated('HelpClass::Set_Text')
  }
}
