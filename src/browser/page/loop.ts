// The time of the game. The engine never sees the clock: it is told when a sixtieth of a second has gone by.

import { FrameTimer, G, Interludes, Process_Input, SDLG_NONE, Scen, Set_System_Ticks, SoundQueue, SystemTicks, Tick } from '../../engine/all.ts'
import { Scroll_By_Arrows } from '../comfort.ts'
import { Show_Interludes } from '../draw/interlude.ts'

/** Why the game stands still: the original waits here for the player, inside Main_Game, Do_Win, Do_Lose and Do_Restart. */
export type StopType = 'dialog' | 'won' | 'lost' | 'restarted' | 'over' | 'film'

/** Later than this the game does not catch up, but goes on from now, as the original does on a slow machine. */
const MOST_AT_ONCE = 6
/** By so much of a sixtieth a picture may come early or late. */
const CLOSE = 0.05

export class LoopClass {
  /** Counts sixtieths of a second, also while the game stands still. */
  TickCount = 0
  /** How a skirmish ended, or that the player left it. A mission says so by itself, with Scen.Waits. */
  IsWon = false
  IsLeft = false
  /** No time goes by. */
  IsPaused = false

  private readonly After: () => void
  private Stopped: ((why: StopType) => void) | null = null
  private Failed: ((error: unknown) => void) | null = null
  private Screen: (() => void) | null = null
  /** The screen shakes, or turns white. Until it is over the game stands still. */
  private Interlude: Generator<void, void> | null = null
  private IsScreenPointing = false
  /** Why the game stops when the tick is over. */
  private Why: StopType | null = null
  /** How many sixtieths the tick is still to be shown. */
  private Left = 0
  private Last: number | null = null

  /** `after` runs behind each sixtieth of a second: sound, and colours that move. */
  constructor(after: () => void) {
    this.After = after
  }

  get IsRunning(): boolean {
    return this.Stopped !== null
  }

  get IsInterrupted(): boolean {
    return this.Interlude !== null
  }

  /** The player has the pointer, in the game or on the map between two missions. */
  get IsPointing(): boolean {
    return this.Stopped !== null || this.IsScreenPointing
  }

  /** Lets the game go on, until it has to wait for the player. */
  Run(): Promise<StopType> {
    this.Left = 0
    this.Interlude = null
    return new Promise((resolve, reject) => {
      this.Stopped = resolve
      this.Failed = reject
    })
  }

  /** Shows a screen that goes on by a step in each sixtieth of a second, until it is over. A step yields true while the player has the pointer. */
  Show<T>(screen: Generator<boolean | void, T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.Failed = reject
      this.Screen = () => {
        const step = screen.next()
        this.IsScreenPointing = step.value === true
        if (!step.done) return
        this.Screen = null
        resolve(step.value)
      }
    })
  }

  /** An error ends the game or the screen. Returns whether anybody waited for that, and heard of it. */
  Fail(error: unknown): boolean {
    const is_heard = this.Stopped !== null || this.Screen !== null
    this.Stopped = this.Screen = null
    if (is_heard) this.Failed?.(error)
    return is_heard
  }

  /**
   * Comes with each picture of the browser. Returns whether any time has gone by. The clock of the screen is not quite this one, and browsers round it. So a
   * picture that comes almost on time is on time, or a screen of 60 pictures a second shows two steps in one of them and none in the next.
   */
  Advance(now: number): boolean {
    if (this.IsPaused) this.Last = now
    this.Last ??= now
    const passed = ((now - this.Last) * 60) / 1000
    const near = Math.round(passed)
    const is_close = Math.abs(passed - near) < CLOSE
    let due = is_close ? near : Math.floor(passed)
    if (due <= 0) return false
    this.Last = is_close ? now : this.Last + (due * 1000) / 60
    for (due = Math.min(due, MOST_AT_ONCE); due > 0; due--) this.Step()
    return true
  }

  /**
   * One sixtieth of a second. The first one of a tick is Main_Loop itself. In the others the original waits in Sync_Delay, where it goes on asking for keys and
   * clicks and scrolls the view. At the highest speed it waits for nothing, and here a tick then takes a single sixtieth.
   */
  Step(): void {
    this.TickCount++
    if (this.Interlude !== null) {
      this.Left--
      Set_System_Ticks(SystemTicks + 1)
      if (this.Interlude.next().done) this.End_Tick()
    } else if (this.IsRunning) {
      Scroll_By_Arrows()
      if (--this.Left > 0) Process_Input()
      else this.Play()
    }
    this.Screen?.()
    this.After()
  }

  private Play(): void {
    let restarted = false
    const over = Tick(undefined, () => {
      this.IsWon = G.PlayerWins
      this.IsLeft = !G.PlayerWins && !G.PlayerLoses
      restarted = !G.PlayerWins && !G.PlayerLoses && G.PlayerRestarts
    })
    this.Left = FrameTimer
    if (Scen.Waits !== '') this.Why = Scen.Waits
    else if (over) this.Why = 'over'
    else if (restarted) this.Why = 'restarted'
    else if (G.SpecialDialog !== SDLG_NONE) this.Why = 'dialog'
    else if (SoundQueue.some(({ What }) => What === 'Play_Movie')) this.Why = 'film' // It may also have come in a tick that ends with one of the others.
    if (Interludes.length === 0) this.End_Tick()
    else {
      this.Interlude = Show_Interludes()
      this.Interlude.next()
    }
  }

  private End_Tick(): void {
    this.Interlude = null
    const why = this.Why
    this.Why = null
    if (why !== null) this.Stop(why)
  }

  private Stop(why: StopType): void {
    this.Stopped?.(why)
    this.Stopped = null
  }
}
