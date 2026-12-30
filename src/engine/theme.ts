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

// Translated to TypeScript and changed: THEME.CPP and its header.

import {
  G, GAME_NORMAL, HOUSEF_ALLIES, HOUSEF_NONE, HOUSEF_SOVIET, HOUSEF_SPAIN, Is_Available, Options, Scen, Session, Sim_Random_Pick, TIMER_SECOND, Text_String,
  THEME_COUNT, THEME_FIRST, THEME_LAST, THEME_NONE, THEME_PICK_ANOTHER, THEME_QUIET,
  TXT_THEME_BIGF, TXT_THEME_CRUS, TXT_THEME_FAC1, TXT_THEME_FAC2, TXT_THEME_HELL, TXT_THEME_RUN1, TXT_THEME_SMSH, TXT_THEME_TREN, TXT_THEME_WORK,
  TXT_THEME_AWAIT, TXT_THEME_DENSE_R, TXT_THEME_FOGGER1A, TXT_THEME_MUD1A, TXT_THEME_RADIO2, TXT_THEME_ROLLOUT, TXT_THEME_SNAKE, TXT_THEME_TERMINAT,
  TXT_THEME_TWIN, TXT_THEME_VECTOR1A, TXT_THEME_MAP, TXT_THEME_SCORE, TXT_THEME_INTRO, TXT_THEME_CREDITS, TXT_THEME_2ND_HAND, TXT_THEME_ARAZOID,
  TXT_THEME_BACKSTAB, TXT_THEME_CHAOS2, TXT_THEME_SHUT_IT, TXT_THEME_TWINMIX1, TXT_THEME_UNDER3, TXT_THEME_VR2, TXT_THEME_BOG, TXT_THEME_FLOAT_V2,
  TXT_THEME_GLOOM, TXT_THEME_GRNDWIRE, TXT_THEME_RPT, TXT_THEME_SEARCH, TXT_THEME_TRACTION, TXT_THEME_WASTELND,
} from './all.ts'

/** What the music needs of the sound library. A voice is a number, and -1 is none. */
export interface ThemePlayer {
  /** Starts the song of a file. Returns its voice, or -1. */
  File_Stream_Sample_Vol(filename: string, volume: number): number
  Sample_Status(handle: number): boolean
  Stop_Sample(handle: number): void
  /** Lets a song fade within so many ticks. */
  Fade_Sample(handle: number, ticks: number): void
  /** The volume of all music, 0 to 255. */
  Set_Score_Vol(volume: number): void
  Sound_Callback(): void
}

interface ThemeControl {
  /** Filename of score. */
  readonly Name: string
  /** Text number for full score name. */
  readonly Fullname: number
  /** Scenario when it first becomes available. */
  Scenario: number
  /** Duration of theme in seconds. */
  readonly Duration: number
  /** Allowed in normal game play? */
  Normal: boolean
  /** Always repeat this score? */
  readonly Repeat: boolean
  /** Is the score available? */
  Available: boolean
  /** What houses are allowed to play this theme (bit field)? */
  Owner: number
}

const Themes: readonly (readonly [string, number, number, number, boolean, boolean, boolean, number])[] = [
  ['BIGF226M', TXT_THEME_BIGF, 0, 307, true, false, true, HOUSEF_ALLIES],
  ['CRUS226M', TXT_THEME_CRUS, 0, 222, true, false, true, HOUSEF_SOVIET],
  ['FAC1226M', TXT_THEME_FAC1, 0, 271, true, false, true, HOUSEF_ALLIES],
  ['FAC2226M', TXT_THEME_FAC2, 0, 328, true, false, true, HOUSEF_SOVIET],
  ['HELL226M', TXT_THEME_HELL, 0, 375, true, false, true, HOUSEF_ALLIES],
  ['RUN1226M', TXT_THEME_RUN1, 0, 312, true, false, true, HOUSEF_SOVIET],
  ['SMSH226M', TXT_THEME_SMSH, 0, 272, true, false, true, HOUSEF_ALLIES],
  ['TREN226M', TXT_THEME_TREN, 0, 312, true, false, true, HOUSEF_SOVIET],
  ['WORK226M', TXT_THEME_WORK, 0, 277, true, false, true, HOUSEF_ALLIES],
  ['AWAIT', TXT_THEME_AWAIT, 0, 259, true, false, true, HOUSEF_ALLIES],
  ['DENSE_R', TXT_THEME_DENSE_R, 0, 294, true, false, true, HOUSEF_ALLIES],
  ['FOGGER1A', TXT_THEME_FOGGER1A, 0, 297, true, false, true, HOUSEF_ALLIES],
  ['MUD1A', TXT_THEME_MUD1A, 0, 280, true, false, true, HOUSEF_ALLIES],
  ['RADIO2', TXT_THEME_RADIO2, 0, 237, true, false, true, HOUSEF_ALLIES],
  ['ROLLOUT', TXT_THEME_ROLLOUT, 0, 227, true, false, true, HOUSEF_ALLIES],
  ['SNAKE', TXT_THEME_SNAKE, 0, 277, true, false, true, HOUSEF_ALLIES],
  ['TERMINAT', TXT_THEME_TERMINAT, 0, 310, true, false, true, HOUSEF_ALLIES],
  ['TWIN', TXT_THEME_TWIN, 0, 229, true, false, true, HOUSEF_ALLIES],
  ['VECTOR1A', TXT_THEME_VECTOR1A, 0, 252, true, false, true, HOUSEF_ALLIES],
  ['MAP', TXT_THEME_MAP, 0, 63, false, true, true, HOUSEF_NONE],
  ['SCORE', TXT_THEME_SCORE, 0, 106, false, true, true, HOUSEF_NONE],
  ['INTRO', TXT_THEME_INTRO, 0, 205, false, true, true, HOUSEF_NONE],
  ['CREDITS', TXT_THEME_CREDITS, 0, 163, false, true, true, HOUSEF_NONE],
  ['2ND_HAND', TXT_THEME_2ND_HAND, 0, 268, true, false, true, HOUSEF_ALLIES | HOUSEF_SPAIN],
  ['ARAZOID', TXT_THEME_ARAZOID, 0, 257, true, false, true, HOUSEF_SOVIET | HOUSEF_SPAIN],
  ['BACKSTAB', TXT_THEME_BACKSTAB, 0, 278, true, false, true, HOUSEF_ALLIES | HOUSEF_SPAIN],
  ['CHAOS2', TXT_THEME_CHAOS2, 0, 250, true, false, true, HOUSEF_SOVIET | HOUSEF_SPAIN],
  ['SHUT_IT', TXT_THEME_SHUT_IT, 0, 261, true, false, true, HOUSEF_ALLIES | HOUSEF_SPAIN],
  ['TWINMIX1', TXT_THEME_TWINMIX1, 0, 222, true, false, true, HOUSEF_SOVIET | HOUSEF_SPAIN],
  ['UNDER3', TXT_THEME_UNDER3, 0, 246, true, false, true, HOUSEF_ALLIES | HOUSEF_SPAIN],
  ['VR2', TXT_THEME_VR2, 0, 255, true, false, true, HOUSEF_SOVIET | HOUSEF_SPAIN],
  ['BOG', TXT_THEME_BOG, 0, 212, true, false, true, HOUSEF_ALLIES | HOUSEF_SPAIN],
  ['FLOAT_V2', TXT_THEME_FLOAT_V2, 0, 274, true, false, true, HOUSEF_SOVIET | HOUSEF_SPAIN],
  ['GLOOM', TXT_THEME_GLOOM, 0, 236, true, false, true, HOUSEF_ALLIES | HOUSEF_SPAIN],
  ['GRNDWIRE', TXT_THEME_GRNDWIRE, 0, 228, true, false, true, HOUSEF_SOVIET | HOUSEF_SPAIN],
  ['RPT', TXT_THEME_RPT, 0, 275, true, false, true, HOUSEF_ALLIES | HOUSEF_SPAIN],
  ['SEARCH', TXT_THEME_SEARCH, 0, 276, true, false, true, HOUSEF_SOVIET | HOUSEF_SPAIN],
  ['TRACTION', TXT_THEME_TRACTION, 0, 237, true, false, true, HOUSEF_ALLIES | HOUSEF_SPAIN],
  ['WASTELND', TXT_THEME_WASTELND, 0, 242, true, false, true, HOUSEF_SOVIET | HOUSEF_SPAIN],
]

/** Which song plays, and which comes next. Nothing of the game depends on it. */
export class ThemeClass {
  /** Handle to current score. */
  private Current: number = -1
  /** Score number currently being played. */
  private Score: number = THEME_NONE
  /** Score to play next. */
  private Pending: number = THEME_NONE

  /**
   * Plays the songs. The browser sets it when it has sound and SCORES.MIX is there: C++ `ScoresPresent && !Debug_Quiet`.
   * Without the songs it must stay null, since Next_Song searches until it finds one.
   */
  Player: ThemePlayer | null = null

  private static readonly _themes: readonly ThemeControl[] = Themes.map(
    ([Name, Fullname, Scenario, Duration, Normal, Repeat, Available, Owner]) => ({ Name, Fullname, Scenario, Duration, Normal, Repeat, Available, Owner }),
  )

  /** The sound library, or null when there is nothing to play with. */
  private Sound(): ThemePlayer | null {
    return G.SampleType ? this.Player : null
  }

  /** Fetches the base filename for the theme specified. */
  Base_Name(theme: number): string {
    if (theme !== THEME_NONE) {
      return ThemeClass._themes[theme]!.Name
    }
    return 'No theme'
  }

  /** The name of the song as the player reads it. */
  Full_Name(theme: number): string | null {
    if (theme >= THEME_FIRST && theme < THEME_COUNT) {
      return Text_String(ThemeClass._themes[theme]!.Fullname)
    }
    return null
  }

  /** Starts the next song when the last one has ended. */
  AI(): void {
    const sound = this.Sound()
    if (sound !== null) {
      if (Options.ScoreVolume !== 0 && !this.Still_Playing() && this.Pending !== THEME_NONE) {
        /*
        **	If the pending song needs to be picked, then pick it now.
        */
        if (this.Pending === THEME_PICK_ANOTHER) {
          this.Pending = this.Next_Song(this.Score)
        }

        /*
        **	Start the song playing and then flag it so that a new song will
        **	be picked when this one ends.
        */
        this.Play_Song(this.Pending)
        this.Pending = THEME_PICK_ANOTHER
      }
      sound.Sound_Callback()
    }
  }

  /** Calculates the next song number to play. */
  Next_Song(theme: number): number {
    if (
      theme === THEME_NONE || theme === THEME_PICK_ANOTHER || (theme !== THEME_QUIET && !ThemeClass._themes[theme]!.Repeat && !Options.IsScoreRepeat)
    ) {
      if (Options.IsScoreShuffle) {
        /*
        **	Shuffle the theme, but never pick the same theme that was just
        **	playing.
        */
        const Is_Another = (index: number): boolean => index !== theme && this.Is_Allowed(index)
        if (!Themes.some((_, index) => Is_Another(index))) return theme // With a single song the original searches forever.
        let newtheme: number
        do {
          newtheme = Sim_Random_Pick(THEME_FIRST, THEME_LAST)
        } while (!Is_Another(newtheme))
        theme = newtheme
      } else {
        /*
        **	Sequential score playing.
        */
        do {
          theme++
          if (theme > THEME_LAST) {
            theme = THEME_FIRST
          }
        } while (!this.Is_Allowed(theme))
      }
    }
    return theme
  }

  /** Queues the song to be played as soon as the current one has faded. */
  Queue_Song(theme: number): void {
    /*
    **	If there is no score file present, or no sound driver, or sounds have been
    **	specifically turned off, then abort.
    */
    const sound = this.Sound()
    if (sound === null) return

    /*
    **	If the current score volumne is set to silent, then there is no need to play the
    **	specified theme.
    */
    if (Options.ScoreVolume === 0) return

    /*
    **	If the pending theme is available to be set and the specified theme is valid, then
    **	set the queued theme accordingly.
    */
    if (this.Pending === THEME_NONE || this.Pending === THEME_PICK_ANOTHER || theme === THEME_NONE || theme === THEME_QUIET) {
      this.Pending = theme
      if (this.Still_Playing()) {
        sound.Fade_Sample(this.Current, TIMER_SECOND)
      }
    }
  }

  /** Starts the specified theme playing NOW. */
  Play_Song(theme: number): number {
    const sound = this.Sound()
    if (sound !== null && Options.ScoreVolume !== 0) {
      this.Stop()
      this.Score = theme
      if (theme !== THEME_NONE && theme !== THEME_QUIET) {
        this.Current = sound.File_Stream_Sample_Vol(ThemeClass.Theme_File_Name(theme), 0xFF)
      }
    }
    return this.Current
  }

  private static Theme_File_Name(theme: number): string {
    if (theme >= THEME_FIRST && theme < THEME_COUNT) {
      return `${ThemeClass._themes[theme]!.Name}.AUD`
    }

    return ''
  }

  /** Length of the song, in seconds. */
  Track_Length(theme: number): number {
    if (theme >>> 0 < THEME_COUNT) {
      return ThemeClass._themes[theme]!.Duration
    }
    return 0
  }

  Stop(): void {
    const sound = this.Sound()
    if (sound !== null && this.Current !== -1) {
      sound.Stop_Sample(this.Current)
      this.Current = -1
      this.Score = THEME_NONE
      this.Pending = THEME_NONE
    }
  }

  /** Stops the song, and lets it start again later. */
  Suspend(): void {
    const sound = this.Sound()
    if (sound !== null && this.Current !== -1) {
      sound.Stop_Sample(this.Current)
      this.Current = -1
      this.Pending = this.Score
      this.Score = THEME_NONE
    }
  }

  Still_Playing(): boolean {
    const sound = this.Sound()
    if (sound !== null && this.Current !== -1) {
      return sound.Sample_Status(this.Current)
    }
    return false
  }

  What_Is_Playing(): number {
    return this.Score
  }

  /** Whether the song may be played now, in this mission and for this house. */
  Is_Allowed(index: number): boolean {
    if (index >>> 0 >= THEME_COUNT) return true
    const theme = ThemeClass._themes[index]!

    /*
    **	If the theme is not present, then it certainly isn't allowed.
    */
    if (!theme.Available) return false

    /*
    **	Only normal themes (playable during battle) are considered allowed.
    */
    if (!theme.Normal) return false

    /*
    **	If the theme is not allowed to be played by the player's house, then don't allow
    **	it. If the player's house hasn't yet been determined, then presume this test
    **	passes.
    */
    if (G.PlayerPtr !== null && ((1 << G.PlayerPtr.ActLike) & theme.Owner) === 0) return false

    /*
    **	If the scenario doesn't allow this theme yet, then return the failure flag. The
    **	scenario check only makes sense for solo play.
    */
    if (Session.Type === GAME_NORMAL && Scen.Scenario < theme.Scenario) return false

    /*
    **	Since all tests passed, return with the "is allowed" flag.
    */
    return true
  }

  Is_Regular(theme: number): boolean {
    return theme !== THEME_NONE && ThemeClass._themes[theme]!.Normal
  }

  Max_Themes(): number {
    return THEME_COUNT
  }

  Fade_Out(): void {
    this.Queue_Song(THEME_QUIET)
  }

  /** Determines the theme number from the name specified. */
  From_Name(name: string | null): number {
    if (name) {
      /*
      **	First search for an exact name match with the filename
      **	of the theme. This is guaranteed to be unique.
      */
      for (let theme = THEME_FIRST; theme < THEME_COUNT; theme++) {
        if (ThemeClass._themes[theme]!.Name.toUpperCase() === name.toUpperCase()) {
          return theme
        }
      }

      /*
      **	If the filename scan failed to find a match, then scan for
      **	a substring within the full name of the score. This might
      **	yield a match, but is not guaranteed to be unique.
      */
      for (let theme = THEME_FIRST; theme < THEME_COUNT; theme++) {
        if (Text_String(ThemeClass._themes[theme]!.Fullname).includes(name)) {
          return theme
        }
      }
    }

    return THEME_NONE
  }

  /** Scans all scores for availability. */
  static Scan(): void {
    for (let theme = THEME_FIRST; theme < THEME_COUNT; theme++) {
      ThemeClass._themes[theme]!.Available = Is_Available(ThemeClass.Theme_File_Name(theme))
    }
  }

  /** Set the theme data for scenario and owner. */
  Set_Theme_Data(theme: number, scenario: number, owners: number): void {
    if (theme !== THEME_NONE) {
      const control = ThemeClass._themes[theme]!
      control.Normal = true
      control.Scenario = scenario
      control.Owner = owners
    }
  }
}
