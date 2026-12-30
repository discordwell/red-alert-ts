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

// Translated to TypeScript and changed: what a game of one person needs of SESSION.CPP.

import { GAME_NORMAL, Untranslated } from './all.ts'

/** What the game asks of MSGLIST.CPP. The browser side shows the texts. */
export class MessageListClass {
  Add_Message(_name: string | null, _id: number, _txt: string | null, _color: number, _style: number, _timeout: number): boolean {
    throw new Untranslated('MessageListClass::Add_Message')
  }

  Manage(): boolean {
    throw new Untranslated('MessageListClass::Manage')
  }
}

export class SessionClass {
  Type: number = GAME_NORMAL
  Play = false
  Record = false
  MaxPlayers = 8
  NumPlayers = 0
  MaxAhead = 0
  DesiredFrameRate = 0
  House = 0
  ColorIdx = 0
  GamesPlayed = 0
  CurGame = 0
  Options = { Bases: 0, Credits: 0, Tiberium: 0, Goodies: 0, AIPlayers: 0, UnitCount: 0 }
  Messages = new MessageListClass()
  Players: { Name: string; Player: { Color: number; House: number; ID: number } }[] = []
}

export const Session = new SessionClass()
