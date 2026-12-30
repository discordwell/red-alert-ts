// What judge/port.ts loads to show the game: the other side of tools/original/picture/picture.cpp, with the same options.
//
//   -pages file         for each tick: its number (32 bits), the palette (768 bytes, 0 to 63) and the page (640 x 400 bytes), as Map.Render leaves them
//   -every 10           only each tenth tick
//   -input file         the mouse and the keys, a line for each, sorted by tick. They come before the game reads its input:
//                         77 MOUSE x y     the pointer moves
//                         77 LEFT x y      a button goes down, LEFTUP x y: it goes up. RIGHT and RIGHTUP the same
//                         77 KEY code      a key, as KN_... of src/engine/keyboard.ts, with the bits for shift and so on
//   -pixel "77 100 50"  a fault to plant: this pixel of this tick has another colour

import { openSync, readFileSync, writeSync } from 'node:fs'
import '../src/browser/draw/all.ts'
import { Manage_Messages } from '../src/browser/draw/msglist.ts'
import { GamePalette, SeenBuff } from '../src/browser/draw/shared.ts'
import { ColorCycle, CurrentPalette } from '../src/browser/remap-palette.ts'
import { FrameTimer, G, GScreenClass, KN_LMOUSE, KN_RMOUSE, KN_RLSE_BIT, Keyboard, SDLG_NONE } from '../src/engine/all.ts'

export const WIDTH = 640
export const HEIGHT = 400
export const COLORS = 768
/** The bytes that each tick takes in the file of pages. */
export const RECORD = 4 + COLORS + WIDTH * HEIGHT

export class Shown {
  private readonly file: number | null
  private readonly every: number
  private readonly input: { tick: number; kind: string; x: number; y: number }[]
  private readonly pixel: number[]
  private readonly record = Buffer.alloc(RECORD)
  private readonly colors = new ColorCycle()
  /** Sixtieths of a second. The clock goes on by the length of each tick, as in the original's build. */
  private clock = 0

  constructor(options: Record<string, string>) {
    this.file = options.pages === undefined ? null : openSync(options.pages, 'w')
    this.every = Number(options.every ?? 1)
    this.pixel = options.pixel?.split(' ').map(Number) ?? []
    const lines = options.input === undefined ? [] : readFileSync(options.input, 'utf8').split('\n').filter((line) => /^\s*\d/.test(line))
    this.input = lines.map((line) => {
      const [tick, kind, x, y] = line.trim().split(/\s+/)
      return { tick: Number(tick), kind: kind!, x: Number(x), y: Number(y) }
    })
    // Where the original's build has the pointer at the start: it does not scroll there
    Keyboard.MouseX = 240
    Keyboard.MouseY = 200

    const Render = GScreenClass.prototype.Render
    const page = this.record.subarray(4 + COLORS)
    const palette = this.record.subarray(4, 4 + COLORS)
    GScreenClass.prototype.Render = function (this: GScreenClass): void {
      Render.call(this)
      SeenBuff.To_Buffer(0, 0, WIDTH, HEIGHT, page)
      palette.set(CurrentPalette.Data)
    }
  }

  /** The mission is loaded. The original fades to its colours here. */
  start(): void {
    GamePalette.Set()
  }

  /** Before the game reads its input. */
  read(tick: number): void {
    for (; this.input[0] && this.input[0].tick <= tick; this.input.shift()) {
      const { kind, x, y } = this.input[0]
      if (kind === 'KEY') {
        Keyboard.Put(x)
        continue
      }
      Keyboard.MouseX = x
      Keyboard.MouseY = y
      if (kind === 'MOUSE') continue
      const key = kind.startsWith('LEFT') ? KN_LMOUSE : KN_RMOUSE
      const up = kind.endsWith('UP')
      if (up) Keyboard.Held.delete(key)
      else Keyboard.Held.add(key)
      Keyboard.Put(up ? key | KN_RLSE_BIT : key)
      Keyboard.Put(x)
      Keyboard.Put(y)
    }
  }

  /** Behind the game's logic. The page is the one that Render left before it. */
  write(tick: number): void {
    G.SpecialDialog = SDLG_NONE // nobody is there to answer a dialog
    Manage_Messages(this.clock)
    if (this.file === null || tick % this.every !== 0) return
    this.record.writeInt32LE(tick)
    const [at, x, y] = this.pixel
    if (tick === at) this.record[4 + COLORS + y! * WIDTH + x!]! ^= 1
    writeSync(this.file, this.record)
  }

  /** The tick is over, and is shown for as long as the player's settings say. */
  wait(): void {
    for (let i = 0; i < FrameTimer; i++) this.colors.Cycle(GamePalette, ++this.clock)
    this.colors.Cycle(GamePalette, this.clock)
  }
}
