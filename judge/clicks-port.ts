// What judge/port.ts loads to be played with mouse and keyboard: the other side of -clicks and -given in tools/original/judge.cpp.

import { readFileSync, writeFileSync } from 'node:fs'
import * as ra from '../src/engine/all.ts'

const { CurrentObject, KN_LMOUSE, KN_RMOUSE, Keyboard, Map, OutList, Process_Input } = ra

const Names = Object.entries(ra).filter(([name, value]) => name.startsWith('EventClass_') && typeof value === 'number')
const cell = (value: number): number => (value << 16) >> 16

/** The values of an order, as judge.cpp writes them. */
function Values({ Type, Data: d }: ra.EventClass): number[] {
  switch (Type) {
    case ra.EventClass_MEGAMISSION: return [d.Whom, d.Mission, d.Target, d.Destination]
    case ra.EventClass_MEGAMISSION_F: return [d.Whom, d.Mission, d.Target, d.Destination, d.Speed, d.MaxSpeed]
    case ra.EventClass_IDLE: case ra.EventClass_SCATTER: case ra.EventClass_PRIMARY: case ra.EventClass_REPAIR: case ra.EventClass_SELL: return [d.Whom]
    case ra.EventClass_ARCHIVE: return [d.Whom, d.Where]
    case ra.EventClass_ALLY: case ra.EventClass_GAMESPEED: return [d.Value]
    case ra.EventClass_SELLCELL: return [cell(d.Value)]
    case ra.EventClass_PRODUCE: return [d.Type, d.ID]
    case ra.EventClass_SUSPEND: case ra.EventClass_ABANDON: return [d.Type]
    case ra.EventClass_PLACE: return [d.Type, cell(d.ID)]
    case ra.EventClass_SPECIAL_PLACE: return [d.ID, d.Cell]
    case ra.EventClass_ANIMATION: return [d.AnimWhat, d.AnimOwner, d.AnimWhere]
    default: return []
  }
}

export class Clicks {
  private readonly lines: string[][]
  private readonly given: string | undefined
  private step = -1
  private next = 0
  private seen = 0
  private orders = 0
  private text = ''

  constructor(clicks: string, given: string | undefined) {
    this.lines = readFileSync(clicks, 'utf8').trim().split('\n').map((line) => line.split(' '))
    this.given = given
    // Where the original's build has the pointer at the start
    Keyboard.MouseX = 240
    Keyboard.MouseY = 200
    // The original writes behind the input and before the picture. The class gets it, since a saved game holds the fields of Map.
    const { Render } = ra.GScreenClass.prototype
    const input = () => this.input()
    ra.GScreenClass.prototype.Render = function (this: ra.GScreenClass): void {
      input()
      Render.call(this)
    }
  }

  /** The next sixtieth of a second, with what the player does in it. */
  read(): void {
    for (this.step++; Number(this.lines[this.next]?.[0]) <= this.step; this.next++) {
      const [, what, a, b] = this.lines[this.next]!
      const key = Number(a)
      if (what === 'move') {
        Keyboard.MouseX = key
        Keyboard.MouseY = Number(b)
        continue
      }
      if (what === 'down') Keyboard.Held.add(key)
      else Keyboard.Held.delete(key)
      if (key === KN_LMOUSE || key === KN_RMOUSE) Keyboard.Put_Mouse_Message(key, Keyboard.MouseX, Keyboard.MouseY, what === 'up')
      else Keyboard.Put_Key_Message(key, what === 'up')
    }
  }

  private input(): void {
    for (; this.orders < OutList.Count; this.orders++) {
      const order = OutList.At(this.orders)
      const name = Names.find(([, value]) => value === order.Type)![0].slice('EventClass_'.length)
      this.text += `${[this.step, name, ...Values(order).map((value) => value | 0)].join(' ')}\n`
    }
    if (this.seen === this.next) return
    this.seen = this.next
    const { DesiredTacticalCoord, CurrentMouseShape, IsRubberBand, IsRepairMode, IsSellMode } = Map
    this.text += `${this.step} sees view=${DesiredTacticalCoord | 0} pointer=${CurrentMouseShape} band=${Number(IsRubberBand)} repair=${Number(IsRepairMode)} sell=${Number(IsSellMode)} `
    this.text += `selected=${CurrentObject.map((object) => object.As_Target() | 0).join(',')}\n`
  }

  /** Behind Queue_AI. */
  tick(): void {
    this.orders = 0
    ra.G.SpecialDialog = ra.SDLG_NONE // The options, which nobody can close.
  }

  /** The tick is over. The original waits, and goes on reading its input. */
  wait(): void {
    for (let left = ra.FrameTimer; --left > 0; ) {
      this.read()
      Process_Input()
    }
  }

  end(): void {
    if (this.given !== undefined) writeFileSync(this.given, this.text)
  }
}
