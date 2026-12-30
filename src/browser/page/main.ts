// The page on which a person plays: files, menu, game and what comes between two missions.

import {
  Frame, G, GAME_NORMAL, Init_Game, KN_ESC, Keyboard, Main_Game, NUMFAMENAMES, Next_Mission, Options, Play_Again, Scen, Session, THEME_NONE, TIMER_MINUTE,
  TXT_SCENARIO_LOST, TXT_SCENARIO_WON, Theme, type Fame,
} from '../../engine/all.ts'
import { Is_Paused } from '../comfort.ts'
import { Show_Who_Was_Responsible } from '../draw/egos.ts'
import { Manage_Messages } from '../draw/msglist.ts'
import { Announce, FADE_PALETTE_FAST, FADE_PALETTE_MEDIUM, Fade_To, Multi_Score_Screen, Score_Screen } from '../draw/score.ts'
import { GamePalette } from '../draw/shared.ts'
import { Attach_Input } from '../input.ts'
import { ColorCycle } from '../remap-palette.ts'
import { PlayerFolder } from './files.ts'
import { Go_Back, Keep_By_Itself, Keep_From_Now_On, Keep_In_Play, Kept_Times, Load_Dialog, Remember_Unplayed, Take_In_Left } from './games.ts'
import { LoopClass } from './loop.ts'
import { Map_Selection } from './mapsel.ts'
import { Main_Menu, type GameChoice } from './menu.ts'
import { Restate_Mission, Special_Dialog } from './options.ts'
import { Ask, Make, Tell } from './panel.ts'
import { PageSound } from './sound.ts'
import { Keep_For_Good } from './storage.ts'
import { ViewClass } from './view.ts'

/** Set by tools/page.ts --files: an address with the game's files, or nothing. */
declare const FILES_ADDRESS: string
/** Whether tools/page.ts --serve made this page, for whoever works on it. */
declare const DEVELOPMENT: boolean

const canvas = document.querySelector('canvas')!
const folder = new PlayerFolder()
const cycle = new ColorCycle()
const loop = new LoopClass(() => {
  sound.Call_Back()
  if (loop.IsRunning) Manage_Messages(loop.TickCount)
  if (loop.IsRunning && Options.IsPaletteScroll) cycle.Cycle(GamePalette, loop.TickCount)
  if (loop.IsRunning && loop.TickCount % (2 * TIMER_MINUTE) === 0) Keep_In_Play()
})
const sound = new PageSound(() => loop.TickCount)
const Play_Sample = (name: string, volume: number): void => sound.Play(name, volume)

/** Where the browser keeps the best scores. */
const FAME = 'red-alert-ts fame'

async function Main(): Promise<void> {
  await folder.Load().catch(() => {}) // A browser that keeps nothing asks for the files each time.
  if (FILES_ADDRESS !== '' && folder.Missing().length > 0) await folder.Fetch(FILES_ADDRESS).catch(console.error)
  for (let missing = folder.Missing(); missing.length > 0; missing = folder.Missing()) await Choose_Files(missing)
  if (!Init_Game(folder)) throw new Error('A MIX file is damaged.')
  Remember_Unplayed()
  void Take_In_Left()
  void Keep_For_Good()
  sound.Start_Music()
  document.querySelector('#loading')!.remove()

  const view = new ViewClass(canvas)
  const Picture = (now: number): void => {
    if (loop.IsPaused !== Is_Paused()) {
      loop.IsPaused = !loop.IsPaused
      document.body.classList.toggle('paused', loop.IsPaused)
      sound.Hold(loop.IsPaused)
    }
    // Many screens show more than 60 pictures a second, and the pointer follows the hand in each.
    try {
      if (loop.Advance(now) || (loop.IsPointing && view.Pointer.HasMoved)) view.Show(loop.TickCount, loop.IsPointing)
    } catch (error) {
      if (!loop.Fail(error)) throw error
    }
    requestAnimationFrame(Picture) // Last, so that an error of which nobody hears ends it.
  }
  requestAnimationFrame(Picture)
  document.addEventListener('visibilitychange', () => {
    sound.Hold(document.hidden || Is_Paused())
    if (document.hidden && !failed) void Keep_By_Itself(true)
  })
  addEventListener('pagehide', () => void (failed || Keep_By_Itself(true))) // One that was hidden closes. Others may have thrown away what it saved then.
  // Held down, as browsers ask for to leave the full screen, Escape would open and close the options all the time. So would the space key.
  addEventListener('keydown', (event) => {
    if (!event.repeat || (event.key !== 'Escape' && !(event.key === ' ' && event.target instanceof HTMLButtonElement))) return
    event.preventDefault()
    event.stopImmediatePropagation()
  }, { capture: true })
  // Where the browser does not lend it to the page, the Escape key ends the full screen and does nothing else. The player asked for the options with it.
  document.addEventListener('fullscreenchange', () => void (document.fullscreenElement === null && loop.IsRunning && Keyboard.Put_Key_Message(KN_ESC)))
  addEventListener('beforeunload', (event) => void (G.GameActive && !failed && event.preventDefault())) // Or the game would be lost.

  if (DEVELOPMENT) Object.assign(window, { Engine: await import('../../engine/all.ts'), loop })

  for (;;) {
    document.body.classList.remove('in-game')
    const choice = await Main_Menu(folder)
    if (choice === 'files') {
      if (await Change_Files()) return location.reload()
      continue
    }
    document.body.classList.add('in-game')
    if (choice === 'credits') {
      await Credits()
      Theme.Queue_Song(THEME_NONE)
    } else if (choice === 'load') {
      if (await Load_Dialog()) await Play()
    } else if (await Start(choice)) await Play()
  }
}

async function Choose_Files(missing: string[]): Promise<void> {
  const kept = folder.Names
  const some = Make('input', { type: 'file', multiple: true })
  const all = Make('input', { type: 'file', webkitdirectory: true })
  await Ask('The game’s files', [
    Make('p', {}, 'This page plays with your own copy of the game. Choose its folder, or its MIX files. They stay in this browser and are sent nowhere.'),
    Make('p', {}, kept.length > 0 ? `Still missing: ${missing.join(', ')}` : 'It needs REDALERT.MIX and MAIN.MIX, or the files that these contain.'),
    Make('label', { className: 'setting' }, Make('span', {}, 'A folder'), all),
    Make('label', { className: 'setting' }, Make('span', {}, 'Files'), some),
  ], [{ Value: 'ok', Label: 'Use these' }])
  await folder.Add([...Array.from(all.files!), ...Array.from(some.files!)])
}

/** Returns whether the page has to start again. */
async function Change_Files(): Promise<boolean> {
  const answer = await Ask('The game’s files', [Make('p', {}, folder.Names.sort().join(', '))], [
    { Value: 'back', Label: 'Back', IsEscape: true }, { Value: 'forget', Label: 'Remove them all' },
  ])
  if (answer === 'forget') await folder.Forget()
  return answer === 'forget'
}

/** Returns whether the game is there. */
async function Start(choice: GameChoice): Promise<boolean> {
  // The original takes the seed from the clock.
  G.CustomSeed = 1 + Math.floor(Math.random() * 0x7ffffffe)
  if (Main_Game(choice.Name, choice.Difficulty)) {
    await Begin()
    return true
  }
  await Tell('This mission does not load', [])
  return false
}

/** The loop of Main_Game, from one dialog to the next until the player leaves. */
async function Play(): Promise<void> {
  while (G.GameActive) {
    GamePalette.Set() // A game that was loaded may have others.
    await Play_On().catch(Stopped_By)
  }
  Theme.Queue_Song(THEME_NONE)
}

/** To the next dialog. */
async function Play_On(): Promise<void> {
  // A game may have been saved by itself behind its end.
  switch (Scen.Waits || (await With_Input(() => loop.Run()))) {
    case 'dialog':
      setTimeout(() => void Keep_By_Itself(), 50) // The dialog is there by then, and the game stands still.
      return Special_Dialog(folder)
    case 'restarted':
      return Begin()
    case 'won':
      return Won()
    case 'lost':
      return Lost()
    case 'over':
      if (Session.Type !== GAME_NORMAL) await Skirmish_Over()
  }
}

/** An error in the game. It goes on from where it was saved, or ends. */
async function Stopped_By(error: unknown): Promise<void> {
  failed = true // What is left of the game is not saved over the last good state.
  console.error(error)
  const Ago = (time: number): string => {
    const seconds = Math.max(1, Math.round((Date.now() - time) / 1000))
    const [count, unit] = seconds < 100 ? [seconds, 'second'] : [Math.round(seconds / 60), 'minute']
    return `${count} ${unit}${count === 1 ? '' : 's'}`
  }
  const times = Kept_Times()
  const answer = await Ask('The game stopped', [
    'There is a fault in this page, and the game cannot go on from here.', ...(times.length > 0 ? [' It was saved by itself, and can go on from there.'] : []), Report(error),
  ], [...times.map((time) => ({ Value: String(time), Label: `Go on from ${Ago(time)} ago` })), { Value: 'leave', Label: 'Leave the game' }])
  Go_Back(answer === 'leave' ? null : Number(answer))
  failed = false
}

/** With these numbers and the player's clicks the error comes again. */
function Report(error: unknown): HTMLElement {
  const where = G.CustomSeed === 0 ? '' : `${Scen.ScenarioName}, seed ${G.CustomSeed}, tick ${Frame}\n\n`
  // Chromium has the message in the stack too, the others do not.
  const lines = error instanceof Error ? (error.stack ?? '').replace(String(error), '').trim().split('\n').slice(0, 20) : []
  return Make('details', {}, Make('summary', {}, 'For whoever mends it'), [`${where}${error}`, ...lines].join('\n'))
}

/** A mission is loaded: its map appears, and the briefing on top of it. The maps of skirmishes hold briefings of other missions, which nobody is to see. */
async function Begin(time = FADE_PALETTE_MEDIUM): Promise<void> {
  await loop.Show(Fade_To(GamePalette, time))
  Keep_From_Now_On()
  if (Session.Type === GAME_NORMAL) await Restate_Mission()
}

/** The keys and the mouse belong to the game while it runs, and not to the page. */
async function With_Input<T>(what: () => Promise<T>): Promise<T> {
  Keyboard.Clear()
  const Detach = Attach_Input(canvas, Keyboard)
  document.body.classList.add('playing')
  try {
    return await what()
  } finally {
    document.body.classList.remove('playing')
    Detach()
    Keyboard.Held.clear()
    Keyboard.Clear()
  }
}

const Credits = (): Promise<void> => With_Input(() => loop.Show(Show_Who_Was_Responsible()))

const Say_The_End = (text: number): Promise<void> => loop.Show(Announce(text, () => sound.Is_Speaking()))

async function Won(): Promise<void> {
  if (!Scen.IsSkipScore || G.AntsEnabled) await Say_The_End(TXT_SCENARIO_WON)
  if (!Scen.IsSkipScore) {
    const fame = Read_Fame()
    await With_Input(() => loop.Show(Score_Screen(fame, Play_Sample)))
    try {
      localStorage.setItem(FAME, JSON.stringify(fame))
    } catch {} // The player lets this page keep nothing.
    Scen.IsSkipScore = true // Whoever closes the page now and comes back has the map before him, and not the same score a second time.
  }
  if (Scen.IsEndOfGame && !Scen.IsOneTimeOnly) await Credits()
  const chosen = Scen.IsOneTimeOnly || Scen.IsEndOfGame || Scen.IsNoMapSel || G.AntsEnabled
  Next_Mission(chosen ? 0 : await With_Input(() => loop.Show(Map_Selection(Play_Sample))))
  if (G.GameActive) await Begin(FADE_PALETTE_FAST)
}

/** The best scores, which the original keeps in HALLFAME.DAT. */
function Read_Fame(): Fame[] {
  try {
    const kept = localStorage.getItem(FAME)
    if (kept !== null) return JSON.parse(kept) as Fame[]
  } catch {}
  return Array.from({ length: NUMFAMENAMES }, () => ({ name: '', score: 0, level: 0, side: 0 }))
}

async function Lost(): Promise<void> {
  await Say_The_End(TXT_SCENARIO_LOST)
  const again = await Ask('Play this mission again?', [], [{ Value: 'yes', Label: 'Yes' }, { Value: 'no', Label: 'No' }])
  Play_Again(again === 'yes')
  if (G.GameActive) await Begin(FADE_PALETTE_FAST)
}

async function Skirmish_Over(): Promise<void> {
  if (loop.IsLeft) return
  await Say_The_End(loop.IsWon ? TXT_SCENARIO_WON : TXT_SCENARIO_LOST)
  await With_Input(() => loop.Show(Multi_Score_Screen(Play_Sample)))
}

/** An error outside of a game. */
async function Failed(error: unknown): Promise<void> {
  console.error(error)
  failed = true
  await Tell('Something went wrong', ['There is a fault in this page.', Report(error)], 'Start again')
  location.reload()
}

let failed = false
addEventListener('error', ({ error }) => void (loop.Fail(error) || Failed(error)))
Main().catch(Failed)
