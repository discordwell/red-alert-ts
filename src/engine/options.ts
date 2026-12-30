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

// Translated to TypeScript and changed: OPTIONS.CPP and its header.

import { Untranslated, type Ref, type fixed } from './all.ts'

export class OptionsClass {
  GameSpeed: number = 0
  ScrollRate: number = 0
  Volume: fixed = 0
  ScoreVolume: fixed = 0
  MultiScoreVolume: fixed = 0
  Brightness: fixed = 0
  Tint: fixed = 0
  Saturation: fixed = 0
  Contrast: fixed = 0
  AutoScroll: boolean = false
  IsScoreRepeat: boolean = false
  IsScoreShuffle: boolean = false
  IsPaletteScroll: boolean = false
  KeyForceMove1: number = 0
  KeyForceMove2: number = 0
  KeyForceAttack1: number = 0
  KeyForceAttack2: number = 0
  KeySelect1: number = 0
  KeySelect2: number = 0
  KeyScatter: number = 0
  KeyStop: number = 0
  KeyGuard: number = 0
  KeyNext: number = 0
  KeyPrevious: number = 0
  KeyFormation: number = 0
  KeyHome1: number = 0
  KeyHome2: number = 0
  KeyBase: number = 0
  KeyResign: number = 0
  KeyAlliance: number = 0
  KeyBookmark1: number = 0
  KeyBookmark2: number = 0
  KeyBookmark3: number = 0
  KeyBookmark4: number = 0
  KeySelectView: number = 0
  KeyRepair: number = 0
  KeyRepairOn: number = 0
  KeyRepairOff: number = 0
  KeySell: number = 0
  KeySellOn: number = 0
  KeySellOff: number = 0
  KeyMap: number = 0
  KeySidebarUp: number = 0
  KeySidebarDown: number = 0
  KeyOption1: number = 0
  KeyOption2: number = 0
  KeyScrollLeft: number = 0
  KeyScrollRight: number = 0
  KeyScrollUp: number = 0
  KeyScrollDown: number = 0
  KeyQueueMove1: number = 0
  KeyQueueMove2: number = 0
  KeyTeam1: number = 0
  KeyTeam2: number = 0
  KeyTeam3: number = 0
  KeyTeam4: number = 0
  KeyTeam5: number = 0
  KeyTeam6: number = 0
  KeyTeam7: number = 0
  KeyTeam8: number = 0
  KeyTeam9: number = 0
  KeyTeam10: number = 0

  One_Time(): void {
    throw new Untranslated('OptionsClass::One_Time')
  }

  Process(): void {
    throw new Untranslated('OptionsClass::Process')
  }

  Fixup_Palette(): void {
    throw new Untranslated('OptionsClass::Fixup_Palette')
  }

  Set_Shuffle(_on: number): void {
    throw new Untranslated('OptionsClass::Set_Shuffle')
  }

  Set_Repeat(_on: number): void {
    throw new Untranslated('OptionsClass::Set_Repeat')
  }

  Set_Score_Volume(_volume: fixed, _feedback: boolean): void {
    throw new Untranslated('OptionsClass::Set_Score_Volume')
  }

  Set_Sound_Volume(_volume: fixed, _feedback: boolean): void {
    throw new Untranslated('OptionsClass::Set_Sound_Volume')
  }

  Set_Brightness(_brightness: fixed): void {
    throw new Untranslated('OptionsClass::Set_Brightness')
  }

  Get_Brightness(): fixed {
    throw new Untranslated('OptionsClass::Get_Brightness')
  }

  Set_Saturation(_color: fixed): void {
    throw new Untranslated('OptionsClass::Set_Saturation')
  }

  Get_Saturation(): fixed {
    throw new Untranslated('OptionsClass::Get_Saturation')
  }

  Set_Contrast(_contrast: fixed): void {
    throw new Untranslated('OptionsClass::Set_Contrast')
  }

  Get_Contrast(): fixed {
    throw new Untranslated('OptionsClass::Get_Contrast')
  }

  Set_Tint(_tint: fixed): void {
    throw new Untranslated('OptionsClass::Set_Tint')
  }

  Get_Tint(): fixed {
    throw new Untranslated('OptionsClass::Get_Tint')
  }

  Normalize_Delay(_delay: number): number {
    throw new Untranslated('OptionsClass::Normalize_Delay')
  }

  Normalize_Volume(_volume: number): number {
    throw new Untranslated('OptionsClass::Normalize_Volume')
  }

  Load_Settings(): void {
    throw new Untranslated('OptionsClass::Load_Settings')
  }

  Save_Settings(): void {
    throw new Untranslated('OptionsClass::Save_Settings')
  }

  Set_Void(): void {
    throw new Untranslated('OptionsClass::Set')
  }

  Adjust_Palette(_oldpal: unknown, _newpal: Ref<unknown>, _brightness: fixed, _color: fixed, _tint: fixed, _contrast: fixed): void {
    throw new Untranslated('OptionsClass::Adjust_Palette')
  }
}

export const Options = new OptionsClass()
