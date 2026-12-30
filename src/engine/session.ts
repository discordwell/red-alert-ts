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

// Translated to TypeScript and changed: what a game of one person needs of SESSION.CPP, and the list of messages of MSGLIST.CPP. The settings of
// modem and network, the phone book, the packets and the recording of a game are left out.

import { INIClass } from '../formats/ini.ts'
import {
  Find_Files, GAME_NORMAL, HOUSE_GOOD, HOUSE_USSR, Load_Alloc_Data, PCOLOR_FIRST, Sound_Effect, VOC_INCOMING_MESSAGE,
} from './all.ts'

/** A line of text over the map. */
export interface MessageType {
  /** For which message it is, given by whoever adds it. The game of one person always gives 0. */
  readonly ID: number
  readonly Text: string
  /** PlayerColorType and TextPrintType. */
  readonly Color: number
  readonly Style: number
  /** How long it is shown, in sixtieths of a second by the clock on the wall. -1 is for ever. */
  readonly Timeout: number
}

const MAX_NUM_MESSAGES = 14

/**
 * The messages that the game has for the player, the oldest first. The engine knows neither the clock nor the font. So whoever shows them takes them
 * off when their time is up, which is MessageListClass::Manage, and breaks the long ones, which Add_Message does in the original.
 */
export class MessageListClass {
  readonly List: MessageType[] = []
  MaxMessages = MAX_NUM_MESSAGES

  /** The place of the messages on the screen, which the original also takes here, belongs to whoever shows them. */
  Init(max_msg: number): void {
    this.List.length = 0
    this.MaxMessages = Math.min(max_msg, MAX_NUM_MESSAGES)
  }

  Reset(): void {
    this.List.length = 0
  }

  Num_Messages(): number {
    return this.List.length
  }

  /** The original crashes without a text. */
  Add_Message(name: string | null, id: number, txt: string | null, color: number, style: number, timeout: number): boolean {
    if (txt === null) return false

    /*
    **	Combine the name & message text, if there's a name given
    */
    const message = name !== null ? `${name}:${txt}` : txt

    /*
    **	Remove the top-most message if we're about to exceed the max allowed
    */
    if (this.MaxMessages > 0 && this.List.length + 1 > this.MaxMessages) {
      this.List.shift()
    }

    Sound_Effect(VOC_INCOMING_MESSAGE)
    this.List.push({ ID: id, Text: message, Color: color, Style: style, Timeout: timeout })
    return true
  }
}

export const MAX_MULTI_NAMES = 8
export const MAX_MULTI_GAMES = 4
const MPLAYER_NAME_MAX = 12
const DESCRIP_MAX = 44

/** An entry on the score screen of the skirmishes. */
export class MPlayerScoreType {
  Name = ''
  Wins = 0
  /** In each of the last four games. -1 is for a game without this player. */
  readonly Kills = new Int32Array(MAX_MULTI_GAMES)
  Color = 0
}

/** What Session holds of each player who is not the computer. In a skirmish it is one. */
export interface NodeNameType {
  Name: string
  Player: { House: number; Color: number; ID: number; ProcessTime: number }
}

/** A map for a skirmish. */
export class MultiMission {
  readonly Filename: string
  readonly ScenarioDescription: string
  readonly IsOfficial: boolean

  constructor(filename: string, description: string, official: boolean) {
    this.Filename = filename
    this.ScenarioDescription = description.slice(0, DESCRIP_MAX - 1)
    this.IsOfficial = official
  }
}

export class SessionClass {
  Type: number = GAME_NORMAL

  Options = {
    /** The place of the map in Scenarios. */
    ScenarioIndex: 0,
    Bases: 0,
    Credits: 0,
    Tiberium: 0,
    Goodies: 0,
    Ghosts: 0,
    UnitCount: 0,
    AIPlayers: 0,
  }

  /** The player's name, preferred colour, colour and house in a skirmish. */
  Handle = ''
  PrefColor: number = PCOLOR_FIRST
  ColorIdx: number = PCOLOR_FIRST
  House: number = HOUSE_GOOD
  /** Whether the player sees everything: after losing a skirmish. */
  ObiWan = false

  MaxPlayers = 8
  NumPlayers = 0

  /** An order of a game against others waits this many ticks. */
  MaxAhead = 5
  FrameSendRate = 3
  DesiredFrameRate = 0

  Scenarios: MultiMission[] = []
  ScenarioIsOfficial = false

  Messages = new MessageListClass()

  readonly Score: readonly MPlayerScoreType[] = Array.from({ length: MAX_MULTI_NAMES }, () => new MPlayerScoreType())
  GamesPlayed = 0
  NumScores = 0
  Winner = 0
  CurGame = 0

  Players: NodeNameType[] = []

  /** Playing a recorded game and recording one. This build of the original cannot record, so neither ever happens. */
  readonly Play: boolean = false
  readonly Record: boolean = false

  One_Time(): void {
    this.Read_MultiPlayer_Settings()
    this.Read_Scenario_Descriptions()
  }

  Read_MultiPlayer_Settings(): void {
    const ini = new INIClass()
    const file = Load_Alloc_Data('REDALERT.INI')
    if (file !== null && ini.Load(file)) {
      // Get the player's last-used Handle
      this.Handle = ini.Get_String('MultiPlayer', 'Handle', 'Noname', MPLAYER_NAME_MAX)

      // Get the player's last-used Color
      this.PrefColor = ini.Get_Int('MultiPlayer', 'Color', 0)

      const iSide = ini.Get_Int('MultiPlayer', 'Side', HOUSE_USSR)
      this.House = Math.max(2, Math.min(6, iSide))
    }
  }

  Read_Scenario_Descriptions(): void {
    // Clear the scenario description lists
    this.Scenarios.length = 0

    /*
    **	Fetch the main multiplayer scenario packet data, any scenario packet lists that lie in the folder, and those of the expansions.
    */
    for (const name of ['MISSIONS.PKT', ...Find_Files('', '.PKT'), 'CSTRIKE.PKT', 'AFTMATH.PKT']) {
      const file = Load_Alloc_Data(name)
      if (file !== null) {
        const ini = new INIClass()
        ini.Load(file)
        const count = ini.Entry_Count('Missions')
        for (let index = 0; index < count; index++) {
          const fname = ini.Get_Entry('Missions', index)!
          this.Scenarios.push(new MultiMission(fname, ini.Get_String('Missions', fname, '', 128), true))
        }
      }
    }

    /*
    ** Scan the current directory for any loose .MPR files and build the appropriate entries
    **  into the scenario list list
    */
    for (const name of Find_Files('', '.MPR')) {
      const ini = new INIClass()
      ini.Load(Load_Alloc_Data(name)!)
      this.Scenarios.push(new MultiMission(name, ini.Get_String('Basic', 'Name', 'No Name', 128), ini.Get_Bool('Basic', 'Official', false)))
    }
  }
}

export const Session = new SessionClass()

const Is_Digit = (text: string, index: number): boolean => /^\d/.test(text.slice(index))

// Determine if a mission is from counterstrike or aftermath, or either.
// Multiplayer maps >24, with a numerical name, are Counterstrike.
// Multiplayer maps with an alphabetical name, like SCMJGEA.INI, are Aftermath.

export function Is_Mission_Counterstrike(file_name: string): boolean {
  let scenario_number: string | undefined

  if (Is_Digit(file_name, 5)) {
    scenario_number = /^SCM(\d{1,3})/.exec(file_name)?.[1]
  } else {
    if (!Is_Digit(file_name, 3) || !Is_Digit(file_name, 4)) {
      return false
    }

    scenario_number = /^SCM(\d{1,2})/.exec(file_name)?.[1]
  }
  return Number(scenario_number ?? 0) > 24
}

export function Is_Mission_Aftermath(file_name: string): boolean {
  if (!file_name.toLowerCase().startsWith('scm')) return false

  if (Is_Digit(file_name, 5)) {
    return false
  }

  return !Is_Digit(file_name, 3) || !Is_Digit(file_name, 4)
}
