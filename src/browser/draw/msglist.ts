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

// Translated to TypeScript and changed: MSGLIST.CPP and TXTLABEL.CPP, the lines of text at the top of the field. The line in which a player
// writes to the others is left out with the games against them.

import { ICON_PIXEL_W, Lepton_To_Cell, Map, MessageListClass, RESFACTOR, Session, TBLACK, type MessageType } from '../../engine/all.ts'
import { ColorRemaps, HiddenPage, Simple_Text_Print, String_Pixel_Width } from './shared.ts'

/** From one line to the next. */
const HEIGHT = 7 * RESFACTOR

/** How many characters of the text go into one line behind the name. */
function Fitting(name: string | null, txt: string, color: number, style: number): number {
  const width = Lepton_To_Cell(Map.TacLeptonWidth) * ICON_PIXEL_W - 8
  const prefix = name === null ? '' : `${name}:`

  Simple_Text_Print(null, 0, 0, ColorRemaps[color]!, TBLACK, style)
  if (String_Pixel_Width(prefix + txt) < width) return txt.length
  for (let i = 1; i < txt.length; i++) {
    if (String_Pixel_Width(prefix + txt.slice(0, i)) >= width) return Math.max(i - 1, 1)
  }
  return txt.length
}

const Add_Message = MessageListClass.prototype.Add_Message

/** Breaks a message that is too long into several. */
MessageListClass.prototype.Add_Message = function (
  this: MessageListClass, name: string | null, id: number, txt: string | null, color: number, style: number, timeout: number,
): boolean {
  if (txt === null) return false
  const length = Fitting(name, txt, color, style)
  const added = Add_Message.call(this, name, id, txt.slice(0, length), color, style, timeout)
  if (length < txt.length) this.Add_Message(name, id, txt.slice(length), color, style, timeout)
  return added
}

/** When each message goes away. */
const Ends = new WeakMap<MessageType, number>()

/**
 * MessageListClass::Manage, and what Main_Loop does with its answer: takes off the messages whose time is up. To be called once for each tick,
 * with a clock that counts sixtieths of a second.
 */
export function Manage_Messages(tickcount: number): void {
  const { List } = Session.Messages
  let changed = false
  for (let index = 0; index < List.length; ) {
    const message = List[index]!
    if (!Ends.has(message)) Ends.set(message, message.Timeout === -1 ? Infinity : tickcount + message.Timeout)
    if (tickcount > Ends.get(message)!) {
      List.splice(index, 1)
      changed = true
    } else {
      index++
    }
  }
  if (changed) {
    HiddenPage.Clear()
    Map.Flag_To_Redraw(true)
  }
}

/** MessageListClass::Draw */
export function Draw_Messages(): void {
  Session.Messages.List.forEach((message, index) => {
    Simple_Text_Print(message.Text, Map.TacPixelX, Map.TacPixelY + index * HEIGHT, ColorRemaps[message.Color]!, TBLACK, message.Style)
  })
}
