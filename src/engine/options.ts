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
// The palette follows from the settings here. The browser adjusts it, as nothing of the game depends on it.

import {
  CCINIClass, Fixed_From_ASCII, Fixed_Minus, Fixed_Over, Fixed_Plus, Fixed_Times, GAME_NORMAL, Int_Times_Fixed, Session, Sound_Effect, Sub_Saturate, Theme,
  Untranslated, VOC_BEEP, _1_2, _1_4, fixed, From_Virtual_Key, To_Virtual_Key,
  KN_0, KN_1, KN_2, KN_3, KN_4, KN_5, KN_6, KN_7, KN_8, KN_9, KN_A, KN_B, KN_DOWN, KN_E, KN_ESC, KN_E_HOME, KN_F, KN_F10, KN_F11, KN_F12, KN_F9,
  KN_G, KN_H, KN_HOME, KN_LALT, KN_LCTRL, KN_LSHIFT, KN_N, KN_NONE, KN_Q, KN_R, KN_RALT, KN_RCTRL, KN_RSHIFT, KN_S, KN_SPACE, KN_T, KN_U, KN_UP,
  KN_X, KN_Y,
} from './all.ts'

const OPTIONS = 'Options'
const HotkeyName = 'WinHotkeys'

/** The settings of keys, in the order of the file. */
const Hotkeys = [
  'KeyForceMove1', 'KeyForceMove2', 'KeyForceAttack1', 'KeyForceAttack2', 'KeySelect1', 'KeySelect2', 'KeyScatter', 'KeyStop', 'KeyGuard', 'KeyNext',
  'KeyPrevious', 'KeyFormation', 'KeyHome1', 'KeyHome2', 'KeyBase', 'KeyResign', 'KeyAlliance', 'KeyBookmark1', 'KeyBookmark2', 'KeyBookmark3',
  'KeyBookmark4', 'KeySelectView', 'KeyRepair', 'KeyRepairOn', 'KeyRepairOff', 'KeySell', 'KeySellOn', 'KeySellOff', 'KeyMap', 'KeySidebarUp',
  'KeySidebarDown', 'KeyOption1', 'KeyOption2', 'KeyScrollLeft', 'KeyScrollRight', 'KeyScrollUp', 'KeyScrollDown', 'KeyQueueMove1', 'KeyQueueMove2',
  'KeyTeam1', 'KeyTeam2', 'KeyTeam3', 'KeyTeam4', 'KeyTeam5', 'KeyTeam6', 'KeyTeam7', 'KeyTeam8', 'KeyTeam9', 'KeyTeam10',
] as const

/** Those whose name in the file is another one. */
const HotkeyEntry: Partial<Record<(typeof Hotkeys)[number], string>> = { KeyRepair: 'KeyRepairToggle', KeySell: 'KeySellToggle', KeyMap: 'KeyMapToggle' }

const _adjust = [
  [2, 2, 1, 1, 1, 1, 1, 1],
  [3, 3, 3, 2, 2, 2, 1, 1],
  [5, 4, 4, 3, 3, 2, 2, 1],
  [7, 6, 5, 4, 4, 4, 3, 2],
]

/** What the player has set. GameSpeed is part of the game: Normalize_Delay turns it into the length of animations. */
export class OptionsClass {
  static readonly MAX_SCROLL_SETTING = 7
  static readonly MAX_SPEED_SETTING = 7

  /**
   * This is actually the delay between game frames expressed as 1/60 of
   * a second. The default value is 3.
   */
  GameSpeed: number = 3
  /** Distance to scroll. */
  ScrollRate: number = 3
  /** Volume for sound effects. */
  Volume: fixed = Fixed_From_ASCII('.40')
  /** Volume for scores. */
  ScoreVolume: fixed = Fixed_From_ASCII('.25')
  /** Volume for scores during multiplayer games. */
  MultiScoreVolume: fixed = Fixed_From_ASCII('0')
  Brightness: fixed = fixed(1, 2)
  /** Hue. */
  Tint: fixed = fixed(1, 2)
  Saturation: fixed = fixed(1, 2)
  Contrast: fixed = fixed(1, 2)
  /** Does map autoscroll? */
  AutoScroll: boolean = true
  /** Score should repeat? */
  IsScoreRepeat: boolean = false
  /** Score list should shuffle? */
  IsScoreShuffle: boolean = false
  /** Allow palette scrolling? */
  IsPaletteScroll: boolean = true

  KeyForceMove1: number = KN_LALT
  KeyForceMove2: number = KN_RALT
  KeyForceAttack1: number = KN_LCTRL
  KeyForceAttack2: number = KN_RCTRL
  KeySelect1: number = KN_LSHIFT
  KeySelect2: number = KN_RSHIFT
  KeyScatter: number = KN_X
  KeyStop: number = KN_S
  KeyGuard: number = KN_G
  KeyNext: number = KN_N
  KeyPrevious: number = KN_B
  KeyFormation: number = KN_F
  KeyHome1: number = KN_HOME
  KeyHome2: number = KN_E_HOME
  KeyBase: number = KN_H
  KeyResign: number = KN_R
  KeyAlliance: number = KN_A
  KeyBookmark1: number = KN_F9
  KeyBookmark2: number = KN_F10
  KeyBookmark3: number = KN_F11
  KeyBookmark4: number = KN_F12
  KeySelectView: number = KN_E
  KeyRepair: number = KN_T
  KeyRepairOn: number = KN_NONE
  KeyRepairOff: number = KN_NONE
  KeySell: number = KN_Y
  KeySellOn: number = KN_NONE
  KeySellOff: number = KN_NONE
  KeyMap: number = KN_U
  KeySidebarUp: number = KN_UP
  KeySidebarDown: number = KN_DOWN
  KeyOption1: number = KN_ESC
  KeyOption2: number = KN_SPACE
  KeyScrollLeft: number = KN_NONE
  KeyScrollRight: number = KN_NONE
  KeyScrollUp: number = KN_NONE
  KeyScrollDown: number = KN_NONE
  KeyQueueMove1: number = KN_Q
  KeyQueueMove2: number = KN_Q
  KeyTeam1: number = KN_1
  KeyTeam2: number = KN_2
  KeyTeam3: number = KN_3
  KeyTeam4: number = KN_4
  KeyTeam5: number = KN_5
  KeyTeam6: number = KN_6
  KeyTeam7: number = KN_7
  KeyTeam8: number = KN_8
  KeyTeam9: number = KN_9
  KeyTeam10: number = KN_0

  /** This performs any one time initialization for the options class. */
  One_Time(): void {
    Theme.Player?.Set_Score_Vol(Int_Times_Fixed(256, this.ScoreVolume))
  }

  Process(): void {}

  /** Controls the play shuffle setting. */
  Set_Shuffle(on: boolean): void {
    this.IsScoreShuffle = on
  }

  /** Controls the score repeat option. */
  Set_Repeat(on: boolean): void {
    this.IsScoreRepeat = on
  }

  /** Sets the global score volume to that specified. With `feedback` it can be heard. */
  Set_Score_Volume(volume: fixed, feedback: boolean): void {
    this.ScoreVolume = Sub_Saturate(volume, fixed(1))
    Theme.Player?.Set_Score_Vol(Int_Times_Fixed(256, this.ScoreVolume))
    if (feedback && !Theme.Still_Playing()) {
      Sound_Effect(VOC_BEEP, this.ScoreVolume)
    }
  }

  /** Sets the sound effects volume level. With `feedback` it can be heard. */
  Set_Sound_Volume(volume: fixed, feedback: boolean): void {
    this.Volume = Sub_Saturate(volume, fixed(1))
    if (feedback) {
      Sound_Effect(VOC_BEEP)
    }
  }

  /** Keeps the middle half of the range: 0 becomes 1/4 and 1 becomes 3/4. */
  Set_Brightness(brightness: fixed): void {
    this.Brightness = Fixed_Plus(_1_4, Fixed_Times(_1_2, brightness))
  }

  Get_Brightness(): fixed {
    return Fixed_Over(Fixed_Minus(this.Brightness, _1_4), _1_2)
  }

  Set_Saturation(color: fixed): void {
    this.Saturation = color
  }

  Get_Saturation(): fixed {
    return this.Saturation
  }

  /** Keeps the middle half of the range, as Set_Brightness does. */
  Set_Contrast(contrast: fixed): void {
    this.Contrast = Fixed_Plus(_1_4, Fixed_Times(_1_2, contrast))
  }

  Get_Contrast(): fixed {
    return Fixed_Over(Fixed_Minus(this.Contrast, _1_4), _1_2)
  }

  Set_Tint(tint: fixed): void {
    this.Tint = tint
  }

  Get_Tint(): fixed {
    return this.Tint
  }

  Adjust_Palette(_oldpal: unknown, _newpal: unknown, _brightness: fixed, _color: fixed, _tint: fixed, _contrast: fixed): void {
    throw new Untranslated('OptionsClass::Adjust_Palette')
  }

  /** Reads the options from REDALERT.INI. Whoever has the file hands it over; without one the settings stay as they are. */
  Load_Settings(ini: CCINIClass = new CCINIClass()): void {
    /*
    **	Read in the Options values
    */
    this.GameSpeed = ini.Get_Int(OPTIONS, 'GameSpeed', this.GameSpeed) >>> 0
    this.ScrollRate = ini.Get_Int(OPTIONS, 'ScrollRate', this.ScrollRate)
    this.Set_Brightness(ini.Get_Fixed(OPTIONS, 'Brightness', this.Brightness))
    this.Set_Sound_Volume(ini.Get_Fixed(OPTIONS, 'Volume', this.Volume), false)
    this.Set_Score_Volume(ini.Get_Fixed(OPTIONS, 'ScoreVolume', this.ScoreVolume), false)
    this.MultiScoreVolume = ini.Get_Fixed(OPTIONS, 'MultiplayerScoreVolume', this.MultiScoreVolume)
    this.Set_Contrast(ini.Get_Fixed(OPTIONS, 'Contrast', this.Contrast))
    this.Set_Saturation(ini.Get_Fixed(OPTIONS, 'Color', this.Saturation))
    this.Set_Tint(ini.Get_Fixed(OPTIONS, 'Tint', this.Tint))
    this.AutoScroll = ini.Get_Bool(OPTIONS, 'AutoScroll', this.AutoScroll)
    this.Set_Repeat(ini.Get_Bool(OPTIONS, 'IsScoreRepeat', this.IsScoreRepeat))
    this.Set_Shuffle(ini.Get_Bool(OPTIONS, 'IsScoreShuffle', this.IsScoreShuffle))
    this.IsPaletteScroll = ini.Get_Bool(OPTIONS, 'PaletteScroll', this.IsPaletteScroll)

    // Until 2026-12-30 this port wrote its own numbers here. They tell themselves by the control key.
    if (ini.Get_Int(HotkeyName, 'KeyForceAttack1', KN_NONE) === KN_LCTRL) return
    for (const key of Hotkeys) {
      this[key] = From_Virtual_Key(ini.Get_Int(HotkeyName, HotkeyEntry[key] ?? key, To_Virtual_Key(this[key])))
    }
  }

  /**
   * Writes the options into REDALERT.INI. `ini` is the file as it was: it may contain entries that are not
   * written here, and they are carried over. Whoever has the file stores it.
   */
  Save_Settings(ini: CCINIClass): void {
    /*
    **	Save Options settings
    */
    ini.Put_Int(OPTIONS, 'GameSpeed', this.GameSpeed)
    ini.Put_Int(OPTIONS, 'ScrollRate', this.ScrollRate)
    ini.Put_Fixed(OPTIONS, 'Brightness', this.Brightness)
    ini.Put_Fixed(OPTIONS, 'Volume', this.Volume)
    //	Save only when non-multiplayer.
    if (Session.Type === GAME_NORMAL) ini.Put_Fixed(OPTIONS, 'ScoreVolume', this.ScoreVolume)
    ini.Put_Fixed(OPTIONS, 'MultiplayerScoreVolume', this.MultiScoreVolume)
    ini.Put_Fixed(OPTIONS, 'Contrast', this.Contrast)
    ini.Put_Fixed(OPTIONS, 'Color', this.Saturation)
    ini.Put_Fixed(OPTIONS, 'Tint', this.Tint)
    ini.Put_Bool(OPTIONS, 'AutoScroll', this.AutoScroll)
    ini.Put_Bool(OPTIONS, 'IsScoreRepeat', this.IsScoreRepeat)
    ini.Put_Bool(OPTIONS, 'IsScoreShuffle', this.IsScoreShuffle)
    ini.Put_Bool(OPTIONS, 'PaletteScroll', this.IsPaletteScroll)

    for (const key of Hotkeys) {
      ini.Put_Int(HotkeyName, HotkeyEntry[key] ?? key, To_Virtual_Key(this[key]))
    }
  }

  /**
   * Sets options based on current settings, after a fresh scenario load.
   *
   * As in the original, brightness and contrast go through Set_Brightness and Set_Contrast once more, though they already have.
   * So each mission, and each load of the file, moves them halfway to the middle.
   */
  Set_Void(): void {
    this.Set_Brightness(this.Brightness)
    this.Set_Contrast(this.Contrast)
    this.Set_Saturation(this.Saturation)
    this.Set_Tint(this.Tint)
    this.Set_Sound_Volume(this.Volume, false)
    this.Set_Score_Volume(this.ScoreVolume, false)
    this.Set_Repeat(this.IsScoreRepeat)
    this.Set_Shuffle(this.IsScoreShuffle)
  }

  /**
   * Normalizes delay factor to keep rate constant.
   *
   * This routine is used to adjust delay factors that MUST be synchronized on all machines
   * but should maintain a speed as close to constant as possible. Building animations are
   * a good example of this.
   */
  Normalize_Delay(delay: number): number {
    if (delay) {
      if (delay < 5) {
        delay = _adjust[delay - 1]![this.GameSpeed]!
      } else {
        // GameSpeed is unsigned, and so is the division.
        delay = (Math.imul(delay, 8) >>> 0) / (this.GameSpeed + 1) | 0
      }
    }
    return delay
  }

  Fixup_Palette(): void {
    throw new Untranslated('OptionsClass::Fixup_Palette')
  }

  /** Convert to a real volume value. */
  Normalize_Volume(volume: number): number {
    return Int_Times_Fixed(volume, this.Volume)
  }
}

export const Options = new OptionsClass()
