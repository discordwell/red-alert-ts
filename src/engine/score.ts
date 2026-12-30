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
// The screens are the browser's: how they are drawn, what they play, the wait for a click, the input of a name and the file of the best scores.

import {
  DIFF_EASY, DIFF_HARD, DIFF_NORMAL, G, HOUSE_BAD, HOUSE_GREECE, HOUSE_SPAIN, HOUSE_UKRAINE, HOUSE_USSR, HouseClass, HouseTypes, Int_Times_Fixed, Logic,
  Scen, Session, THEME_SCORE, TIMER_MINUTE, Theme, Untranslated, fixed, type LayerClass, type ObjectClass,
} from './all.ts'

/** What the score screen shows of a mission. */
export interface ScoreResult {
  /** 0 for the allies, 1 for the soviets. */
  readonly House: number
  readonly Scenario: number
  readonly Minutes: number
  /** In percent, at most 150. */
  readonly Leadership: number
  readonly Economy: number
  readonly Points: number
  readonly Total: number
  readonly Credits: number
  readonly NKilled: number
  readonly GKilled: number
  readonly CKilled: number
  readonly NBKilled: number
  readonly GBKilled: number
  readonly CBKilled: number
}

/** A line in the hall of fame. A score of 0 is a line without an entry. */
export interface Fame {
  name: string
  score: number
  /** Number of the mission. */
  level: number
  /** 0 for the allies, 1 for the soviets. */
  side: number
}

export const NUMFAMENAMES = 7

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
  /** In sixtieths of a second at the normal speed: it grows by 4 with each tick. */
  ElapsedTime: number = 0

  /** Of the last mission that was won. Init leaves it alone, since the next mission starts before the browser can show it. */
  Result: ScoreResult | null = null

  Init(): void {
    this.Score = 0
    this.NKilled = 0
    this.GKilled = 0
    this.CKilled = 0
    this.NBKilled = 0
    this.GBKilled = 0
    this.CBKilled = 0
    this.NHarvested = 0
    this.GHarvested = 0
    this.CHarvested = 0
    this.ElapsedTime = 0
  }

  /**
   * Main routine to display score. This is the part that counts; the browser shows its Result. When the player leaves that screen,
   * the browser calls Theme.Queue_Song(THEME_NONE), as the original does at the end.
   */
  Presentation(): void {
    const player = G.PlayerPtr!
    const playerhouse = HouseTypes.Raw_Ptr(player.Class).House
    const house = playerhouse === HOUSE_USSR || playerhouse === HOUSE_UKRAINE ? 1 : 0

    Theme.Queue_Song(THEME_SCORE)

    const minutes = Math.trunc((this.ElapsedTime >>> 0) / TIMER_MINUTE) + 1

    /*
    **	Determine leadership rating.
    */
    const logic = Logic as unknown as LayerClass<ObjectClass> // Plain Logic will do once LogicClass has its base on main.
    let leadership = 0
    for (let index = 0; index < logic.Count(); index++) {
      const owner = logic.Objects[index]!.Owner()
      if (house && (owner === HOUSE_USSR || owner === HOUSE_BAD || owner === HOUSE_UKRAINE)) {
        leadership++
      } else {
        if (!house && owner === HOUSE_GREECE) {
          leadership++
        }
      }
    }
    let uspoints = 0

    for (let hous = HOUSE_SPAIN; hous <= HOUSE_BAD; hous++) {
      const hows = HouseClass.As_Pointer(hous)!
      if (hous === HOUSE_USSR || hous === HOUSE_BAD || hous === HOUSE_UKRAINE) {
        this.NKilled += hows.UnitsLost
        this.NBKilled += hows.BuildingsLost
      } else {
        this.GKilled += hows.UnitsLost
        this.GBKilled += hows.BuildingsLost
      }
      if (player.Is_Ally_Housestype(hous)) {
        uspoints += hows.PointTotal
      }
    }

    /*
    **	Bias the base score upward according to the difficulty level.
    */
    switch (player.Difficulty) {
      case DIFF_EASY:
        uspoints += 500
        break

      case DIFF_NORMAL:
        uspoints += 1500
        break

      case DIFF_HARD:
        uspoints += 3500
        break
    }

    if (!leadership) leadership++
    leadership = Int_Times_Fixed(100, fixed(leadership, house ? this.NKilled + this.NBKilled + leadership : this.GKilled + this.GBKilled + leadership))
    leadership = Math.min(150, leadership)

    /*
    **	Determine economy rating.
    */
    let economy = Int_Times_Fixed(100, fixed(
      player.Available_Money() + 1 + player.StolenBuildingsCredits,
      player.HarvestedCredits + player.Control.InitialCredits + 1,
    ))
    economy = Math.min(economy, 150)

    let total = Math.trunc(Math.imul(uspoints, leadership) / 100) + Math.trunc(Math.imul(uspoints, economy) / 100)
    if (total < -9999) total = -9999
    total = Math.min(total, 99999)

    this.Result = {
      House: house, Scenario: Scen.Scenario, Minutes: minutes, Leadership: leadership, Economy: economy, Points: uspoints, Total: total,
      Credits: player.Available_Money(), NKilled: this.NKilled, GKilled: this.GKilled, CKilled: this.CKilled, NBKilled: this.NBKilled,
      GBKilled: this.GBKilled, CBKilled: this.CBKilled,
    }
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

/**
 * Puts the score of a mission into the hall of fame, and returns its line, or -1. The name is left for the player to enter.
 * In the original it is a part of ScoreClass::Presentation.
 */
export function Enter_Hall_Of_Fame(hallfame: Fame[], result: ScoreResult): number {
  /*
  ** If the player's score is good enough to bump someone off the list,
  ** remove their data, move everyone down a notch, and set index = where
  ** their info goes. The original empties the last line first if it is not worse, so any score above 0 enters.
  */
  const last = hallfame[NUMFAMENAMES - 1]!
  if (last.score >= result.Total) last.score = 0
  const index = hallfame.findIndex((fame) => result.Total > fame.score)
  if (index === -1) return -1
  hallfame.splice(index, 0, { name: '', score: result.Total, level: result.Scenario, side: result.House })
  hallfame.length = NUMFAMENAMES
  return index
}

/** The score of a game against others. This moves the columns; the browser shows them. */
export function Multi_Score_Presentation(): void {
  /*
  ** Move all the scores over a notch if there's more games than can be
  ** shown (which is known by Session.CurGame == MAX_MULTI_GAMES-1);
  */
  for (const { Kills } of Session.Score) {
    if (Session.CurGame === Kills.length - 1) {
      for (let k = 0; k < Kills.length - 1; k++) {
        Kills[k] = Kills[k + 1]!
      }
    }
  }
}

export function Call_Back_Delay(_time: number): void {
  throw new Untranslated('Call_Back_Delay')
}

export function Alloc_Object(_obj: unknown): number {
  throw new Untranslated('Alloc_Object')
}
