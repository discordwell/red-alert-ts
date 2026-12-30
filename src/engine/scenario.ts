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

// Translated to TypeScript and changed: SCENARIO.CPP and its header.

import { CDTimerClass, RandomClass, TTimerClass, Untranslated, ObjectClass, type fixed, type Ref } from './all.ts'

export class ScenarioClass {
  RandomNumber: RandomClass = new RandomClass()
  Difficulty: number = 0
  CDifficulty: number = 0
  Timer: TTimerClass = new TTimerClass()
  Waypoint: Int16Array = new Int16Array(101)
  MissionTimer: CDTimerClass = new CDTimerClass()
  ShroudTimer: CDTimerClass = new CDTimerClass()
  Scenario: number = 0
  Theater: number = 0
  ScenarioName: string = ''
  Description: string = ''
  IntroMovie: number = 0
  BriefMovie: number = 0
  WinMovie: number = 0
  LoseMovie: number = 0
  ActionMovie: number = 0
  BriefingText: string = ''
  TransitTheme: number = 0
  PlayerHouse: number = 0
  CarryOverPercent: fixed = 0
  CarryOverMoney: number = 0
  CarryOverCap: number = 0
  Percent: number = 0
  GlobalFlags: boolean[] = Array.from({ length: 30 }, () => false)
  Views: Int16Array = new Int16Array(4)
  BridgeCount: number = 0
  CarryOverTimer: number = 0
  IsBridgeChanged: boolean = false
  IsGlobalChanged: boolean = false
  IsToCarryOver: boolean = false
  IsToInherit: boolean = false
  IsTanyaEvac: boolean = false
  IsFadingBW: boolean = false
  IsFadingColor: boolean = false
  IsEndOfGame: boolean = false
  IsInheritTimer: boolean = false
  IsNoSpyPlane: boolean = false
  IsSkipScore: boolean = false
  IsOneTimeOnly: boolean = false
  IsNoMapSel: boolean = false
  IsTruckCrate: boolean = false
  IsMoneyTiberium: boolean = false
  FadeTimer: CDTimerClass = new CDTimerClass()
  AutoSonarTimer: CDTimerClass = new CDTimerClass()
  bLocalProposesDraw: boolean = false
  bOtherProposesDraw: boolean = false

  Set_Scenario_Name_Int_Scenarioplayertype_Scenariodirtype_Scenariovartype(_scenario: number, _player: number, _dir?: number, _var?: number): void {
    throw new Untranslated('ScenarioClass::Set_Scenario_Name')
  }

  Set_Scenario_Name_Char(_name: string): void {
    throw new Untranslated('ScenarioClass::Set_Scenario_Name')
  }

  Set_Global_To(_global: number, _value: boolean): boolean {
    throw new Untranslated('ScenarioClass::Set_Global_To')
  }

  Do_BW_Fade(): void {
    throw new Untranslated('ScenarioClass::Do_BW_Fade')
  }

  Do_Fade_AI(): void {
    throw new Untranslated('ScenarioClass::Do_Fade_AI')
  }
}

export function Write_Scenario_INI(_root: string): void {
  throw new Untranslated('Write_Scenario_INI')
}

export function Read_Scenario_INI(_root: string, _fresh?: boolean): boolean {
  throw new Untranslated('Read_Scenario_INI')
}

export function Scan_Place_Object(_obj: ObjectClass | null, _cell: number): number {
  throw new Untranslated('Scan_Place_Object')
}

export function Assign_Houses(): void {
  throw new Untranslated('Assign_Houses')
}

export function Disect_Scenario_Name(_name: string, _scenario: Ref<number>, _player: Ref<number>, _dir: Ref<number>, _var: Ref<number>): void {
  throw new Untranslated('Disect_Scenario_Name')
}

export function Post_Load_Game(_load_net: number): void {
  throw new Untranslated('Post_Load_Game')
}

export function Read_Scenario(_root: string): boolean {
  throw new Untranslated('Read_Scenario')
}

export function Start_Scenario(_root: string, _briefing?: boolean): boolean {
  throw new Untranslated('Start_Scenario')
}

export function Clear_Scenario(): void {
  throw new Untranslated('Clear_Scenario')
}

export function Do_Lose(): void {
  throw new Untranslated('Do_Lose')
}

export function Do_Win(): void {
  throw new Untranslated('Do_Win')
}

export function Do_Restart(): void {
  throw new Untranslated('Do_Restart')
}

export function Fill_In_Data(): void {
  throw new Untranslated('Fill_In_Data')
}

export function Restate_Mission(_name: string, _button1: number, _button2: number): boolean {
  throw new Untranslated('Restate_Mission')
}

export function BGMessageBox(_text: string, _button1: number, _button2: number): boolean {
  throw new Untranslated('BGMessageBox')
}
