// What judge/port.ts loads to show the game: the other side of tools/original/picture/picture.cpp, with the same options.
//
//   -pages file         for each tick: its number (32 bits), the palette (768 bytes, 0 to 63) and the page (640 x 400 bytes), as Map.Render leaves them
//   -every 10           only each tenth tick
//   -pixel "77 100 50"  a fault to plant: this pixel of this tick has another colour

import { openSync, writeSync } from 'node:fs'
import '../src/browser/draw/all.ts'
import { Manage_Messages } from '../src/browser/draw/msglist.ts'
import { GamePalette, SeenBuff } from '../src/browser/draw/shared.ts'
import { ColorCycle, CurrentPalette } from '../src/browser/remap-palette.ts'
import { FrameTimer, GScreenClass } from '../src/engine/all.ts'

export const WIDTH = 640
export const HEIGHT = 400
export const COLORS = 768
/** The bytes that each tick takes in the file of pages. */
export const RECORD = 4 + COLORS + WIDTH * HEIGHT

export class Shown {
  private readonly file: number | null
  private readonly every: number
  private readonly pixel: number[]
  private readonly record = Buffer.alloc(RECORD)
  private readonly colors = new ColorCycle()
  /** The tick has begun, and its page is not drawn yet. */
  private waiting = false
  /** The sixtieths of a second that are over: how long the ticks up to here were shown. */
  private clock = 0

  constructor(options: Record<string, string>) {
    this.file = options.pages === undefined ? null : openSync(options.pages, 'w')
    this.every = Number(options.every ?? 1)
    this.pixel = options.pixel?.split(' ').map(Number) ?? []
    const Render = GScreenClass.prototype.Render
    const take = () => this.take()
    GScreenClass.prototype.Render = function (this: GScreenClass): void {
      Render.call(this)
      take()
    }
  }

  /** Keeps what the player sees, if this is the first Render of the tick: the game's logic can call it again. */
  private take(): void {
    if (!this.waiting) return
    this.waiting = false
    SeenBuff.To_Buffer(0, 0, WIDTH, HEIGHT, this.record.subarray(4 + COLORS))
    this.record.set(CurrentPalette.Data, 4)
  }

  /** The mission is loaded. The original fades to its colours here. */
  start(): void {
    GamePalette.Set()
  }

  /** The tick begins. */
  begin(): void {
    this.waiting = true
  }

  /** Behind the game's logic. */
  write(tick: number): void {
    this.take() // a dialog kept the game from drawing
    Manage_Messages(this.clock + 1)
    if (this.file === null || tick % this.every !== 0) return
    this.record.writeInt32LE(tick)
    const [at, x, y] = this.pixel
    if (tick === at) this.record[4 + COLORS + y! * WIDTH + x!]! ^= 1
    writeSync(this.file, this.record)
  }

  /** The tick is over, and was shown for as long as the player's settings say. */
  wait(): void {
    this.clock += Math.max(FrameTimer, 1)
    this.colors.Cycle(GamePalette, this.clock)
  }
}
