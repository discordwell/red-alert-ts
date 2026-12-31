// What judge/port.ts loads to show the game: the other side of tools/original/picture/picture.cpp, with the same options.
//
//   -pages file         for each tick: its number (32 bits), the palette (768 bytes, 0 to 63) and the page (640 x 400 bytes), as Map.Render leaves them.
//                       The screens between two missions have a page for each sixtieth of a second, with numbers that count down from -1
//   -every 10           only each tenth tick
//   -pixel "77 100 50"  a fault to plant: this pixel of this tick has another colour

import { openSync, writeSync } from 'node:fs'
import '../src/browser/draw/all.ts'
import { Manage_Messages } from '../src/browser/draw/msglist.ts'
import { Show_Who_Was_Responsible } from '../src/browser/draw/egos.ts'
import { Announce, FADE_PALETTE_FAST, FADE_PALETTE_SLOW, Fade_To, Score_Screen } from '../src/browser/draw/score.ts'
import { GamePalette, SeenBuff } from '../src/browser/draw/shared.ts'
import { Map_Selection, MapCoords } from '../src/browser/page/mapsel.ts'
import { ColorCycle, CurrentPalette, PaletteClass } from '../src/browser/remap-palette.ts'
import {
  FrameTimer, G, GScreenClass, HOUSE_USSR, Interludes, KN_BACKSPACE, KN_D, KN_E, KN_G, KN_J, KN_LMOUSE, KN_RETURN, KN_U, Keyboard, Map, NUMFAMENAMES, RESFACTOR, Scen, Set_System_Ticks, SystemTicks, TXT_SCENARIO_WON,
  type Fame,
} from '../src/engine/all.ts'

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
  /** The page of the last screen between two missions. */
  private turn = 0
  /** What the player does there, one thing in each three sixtieths of a second, over and over. */
  private readonly hand: (() => void)[] = []
  private start_of_hand = 0
  private done = 0
  private readonly fame: Fame[] = Array.from({ length: NUMFAMENAMES }, () => ({ name: '', score: 0, level: 0, side: 0 }))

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
    if (tick % this.every === 0) this.page(tick)
  }

  private page(tick: number): void {
    if (this.file === null) return
    this.record.writeInt32LE(tick)
    const [at, x, y] = this.pixel
    if (tick === at) this.record[4 + COLORS + y! * WIDTH + x!]! ^= 1
    writeSync(this.file, this.record)
  }

  /** NEXT: what Do_Win shows behind a mission that was won, before it loads the next one. The same hand as in judge.cpp writes a name and clicks. */
  screens(spot: number): void {
    const { IsSkipScore, IsOneTimeOnly, IsEndOfGame, IsNoMapSel, Scenario } = Scen
    const has_map = !IsOneTimeOnly && !IsEndOfGame && !IsNoMapSel
    const point = (x: number, y: number) => ([Keyboard.MouseX, Keyboard.MouseY] = [x, y])
    const press = (key: number, release: boolean) =>
      key === KN_LMOUSE ? Keyboard.Put_Mouse_Message(key, Keyboard.MouseX, Keyboard.MouseY, release) : Keyboard.Put_Key_Message(key, release)
    if (has_map) {
      const [x, y] = MapCoords[Number(G.PlayerPtr!.Class === HOUSE_USSR)]![Scenario]![spot]!
      this.hand.push(() => point(RESFACTOR * x + 8, RESFACTOR * y + 8))
    }
    for (const key of [KN_J, KN_U, KN_D, KN_G, KN_E, KN_BACKSPACE, KN_RETURN, KN_LMOUSE]) this.hand.push(() => press(key, false), () => press(key, true))
    this.start_of_hand = this.turn

    if (!IsSkipScore || G.AntsEnabled) this.show(Announce(TXT_SCENARIO_WON, () => false))
    if (!IsSkipScore) this.show(Score_Screen(this.fame, () => {}))
    if (IsEndOfGame && !IsOneTimeOnly) this.show(Show_Who_Was_Responsible())
    if (has_map && this.show(Map_Selection(() => {})) !== spot) throw new Error(`the hand did not find spot ${spot}`)
  }

  /** The next mission is there, or the game is over. */
  arrive(): void {
    if (G.GameActive) Map.Render()
    this.show(G.GameActive ? Fade_To(GamePalette, FADE_PALETTE_FAST) : Fade_To(new PaletteClass(), FADE_PALETTE_SLOW))
    this.hand.length = 0
    this.done = 0
    ;[Keyboard.MouseX, Keyboard.MouseY] = [240, 200]
    Keyboard.Clear()
  }

  private show<T>(screen: Generator<unknown, T>): T {
    for (;;) {
      const step = screen.next()
      if (step.done) return step.value
      this.waiting = true
      this.take()
      this.page(--this.turn)
      this.clock++
      for (; this.done < Math.floor((this.start_of_hand - this.turn) / 3); this.done++) this.hand[this.done % this.hand.length]!()
    }
  }

  /** The tick is over, and was shown for as long as the player's settings say, or an atom bomb takes to turn the screen white and back. */
  wait(): void {
    const white = Interludes.reduce((sum, { What, Time }) => sum + (What === 'Shake' ? 0 : Time), 0)
    const shown = Math.max(FrameTimer, 1)
    this.clock += Math.max(shown, white)
    Set_System_Ticks(SystemTicks + Math.max(0, white - shown))
    this.colors.Cycle(GamePalette, this.clock)
  }
}
