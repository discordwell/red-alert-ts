// The page on which a person plays: files, menu, game and what comes between two missions.

import {
  G, GAME_NORMAL, Init_Game, Keyboard, Lepton_To_Pixel, Main_Game, Map, NUMFAMENAMES, Next_Mission, Options, PCOLOR_RED, Play_Again, Scen, Session, TBLACK, THEME_NONE, TIMER_SECOND,
  TPF_CENTER, TPF_DROPSHADOW, TPF_USE_GRAD_PAL, TPF_VCR, TXT_SCENARIO_LOST, TXT_SCENARIO_WON, Theme, type Fame,
} from '../../engine/all.ts'
import { Manage_Messages } from '../draw/msglist.ts'
import { Multi_Score_Screen, Score_Screen } from '../draw/score.ts'
import { ColorRemaps, Fancy_Text_Print, GamePalette, SeenBuff, Set_Logic_Page } from '../draw/shared.ts'
import { Attach_Input, Follow_Mouse } from '../input.ts'
import { ColorCycle } from '../remap-palette.ts'
import { PlayerFolder } from './files.ts'
import { LoopClass } from './loop.ts'
import { Fade_To, Map_Selection } from './mapsel.ts'
import { Main_Menu, type GameChoice } from './menu.ts'
import { Restate_Mission, Special_Dialog } from './options.ts'
import { Ask, Make, Tell } from './panel.ts'
import { PageSound } from './sound.ts'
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
})
const sound = new PageSound(() => loop.TickCount)
const Play_Sample = (name: string, volume: number): void => sound.Play(name, volume)

const FADE_PALETTE_MEDIUM = 15
/** Where the browser keeps the best scores. */
const FAME = 'red-alert-ts fame'

async function Main(): Promise<void> {
  await folder.Load().catch(() => {}) // A browser that keeps nothing asks for the files each time.
  if (FILES_ADDRESS !== '' && folder.Missing().length > 0) await folder.Fetch(FILES_ADDRESS).catch(console.error)
  for (let missing = folder.Missing(); missing.length > 0; missing = folder.Missing()) await Choose_Files(missing)
  if (!Init_Game(folder)) throw new Error('A MIX file is damaged.')
  sound.Start_Music()
  document.querySelector('#loading')!.remove()

  const view = new ViewClass(canvas)
  Follow_Mouse(canvas, Keyboard)
  const Picture = (now: number): void => {
    requestAnimationFrame(Picture)
    if (loop.Advance(now)) view.Show(loop.TickCount, loop.IsPointing)
  }
  requestAnimationFrame(Picture)
  document.addEventListener('visibilitychange', () => sound.Hold(document.hidden))

  if (DEVELOPMENT) Object.assign(window, { Engine: await import('../../engine/all.ts'), loop })

  for (;;) {
    const choice = await Main_Menu()
    if (choice !== 'files') await Play(choice)
    else if (await Change_Files()) return location.reload()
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

/** Main_Game of the original, from the choice of a game to its end. */
async function Play(choice: GameChoice): Promise<void> {
  // The original takes the seed from the clock.
  G.CustomSeed = 1 + Math.floor(Math.random() * 0x7ffffffe)
  if (!Main_Game(choice.Name, choice.Difficulty)) {
    await Tell('This mission does not load', [])
    return
  }
  await Begin()
  while (G.GameActive) {
    switch (await With_Input(() => loop.Run())) {
      case 'dialog':
        await Special_Dialog(folder)
        break
      case 'restarted':
        await Begin()
        break
      case 'won':
        await Won()
        break
      case 'lost':
        await Lost()
        break
      case 'over':
        if (Session.Type !== GAME_NORMAL) await Skirmish_Over()
        break
    }
  }
  Theme.Queue_Song(THEME_NONE)
}

/** A mission is loaded: its map appears, and the briefing on top of it. */
async function Begin(): Promise<void> {
  await loop.Show(Fade_To(GamePalette, FADE_PALETTE_MEDIUM))
  await Restate_Mission()
}

/** The keys and the mouse belong to the game while it runs, and not to the page. */
async function With_Input<T>(what: () => Promise<T>): Promise<T> {
  Keyboard.Clear()
  const Detach = Attach_Input(canvas, Keyboard)
  document.body.classList.add('playing')
  const result = await what()
  document.body.classList.remove('playing')
  Detach()
  Keyboard.Held.clear()
  Keyboard.Clear()
  return result
}

/** Announces the end over the map, for three seconds. */
async function Announce(text: number): Promise<void> {
  const page = Set_Logic_Page(SeenBuff)
  const x = Map.TacPixelX + (Lepton_To_Pixel(Map.TacLeptonWidth) >> 1)
  Fancy_Text_Print(text, x, 180, ColorRemaps[PCOLOR_RED]!, TBLACK, TPF_CENTER | TPF_VCR | TPF_USE_GRAD_PAL | TPF_DROPSHADOW)
  Set_Logic_Page(page)
  await loop.Wait(TIMER_SECOND * 3)
  while (sound.Is_Speaking()) await loop.Wait(1)
}

async function Won(): Promise<void> {
  if (!Scen.IsSkipScore) {
    await Announce(TXT_SCENARIO_WON)
    const fame = Read_Fame()
    await With_Input(() => loop.Show(Score_Screen(fame, Play_Sample)))
    localStorage.setItem(FAME, JSON.stringify(fame))
  }
  const chosen = Scen.IsOneTimeOnly || Scen.IsEndOfGame || Scen.IsNoMapSel || G.AntsEnabled
  Next_Mission(chosen ? 0 : await With_Input(() => loop.Show(Map_Selection(Play_Sample))))
  if (G.GameActive) await Begin()
}

/** The best scores, which the original keeps in HALLFAME.DAT. */
function Read_Fame(): Fame[] {
  const kept = localStorage.getItem(FAME)
  return kept === null ? Array.from({ length: NUMFAMENAMES }, () => ({ name: '', score: 0, level: 0, side: 0 })) : (JSON.parse(kept) as Fame[])
}

async function Lost(): Promise<void> {
  await Announce(TXT_SCENARIO_LOST)
  const again = await Ask('Play this mission again?', [], [{ Value: 'yes', Label: 'Yes' }, { Value: 'no', Label: 'No' }])
  Play_Again(again === 'yes')
  if (G.GameActive) await Begin()
}

async function Skirmish_Over(): Promise<void> {
  if (loop.IsLeft) return
  await Announce(loop.IsWon ? TXT_SCENARIO_WON : TXT_SCENARIO_LOST)
  await With_Input(() => loop.Show(Multi_Score_Screen(Play_Sample)))
}

Main().catch((error: unknown) => {
  console.error(error)
  void Tell('Something went wrong', [String(error)])
})
