// The page on which a person plays: files, menu, game and what comes between two missions.

import {
  G, GAME_NORMAL, Init_Game, Is_Available, Keyboard, Lepton_To_Pixel, Main_Game, Map, Next_Mission, Options, PCOLOR_RED, Play_Again, Scen, Score, Session, TBLACK, THEME_NONE, TIMER_SECOND,
  TPF_CENTER, TPF_DROPSHADOW, TPF_USE_GRAD_PAL, TPF_VCR, TXT_SCENARIO_LOST, TXT_SCENARIO_WON, Text_String, Theme,
} from '../../engine/all.ts'
import { ColorRemaps, Fancy_Text_Print, GamePalette, SeenBuff, Set_Logic_Page } from '../draw/shared.ts'
import { Attach_Input } from '../input.ts'
import { ColorCycle } from '../remap-palette.ts'
import { PlayerFolder } from './files.ts'
import { LoopClass } from './loop.ts'
import { Main_Menu, type GameChoice } from './menu.ts'
import { Restate_Mission, Special_Dialog } from './options.ts'
import { Ask, Make, Tell } from './panel.ts'
import { PageSound } from './sound.ts'
import { ViewClass } from './view.ts'

/** Set by tools/page.ts --data, for tests: the address of a folder with the game's files. What is built for players has none. */
declare const DEVELOPMENT_DATA: string | null

const canvas = document.querySelector('canvas')!
const folder = new PlayerFolder()
const cycle = new ColorCycle()
const loop = new LoopClass(() => {
  sound.Call_Back()
  if (Options.IsPaletteScroll) cycle.Cycle(GamePalette, loop.TickCount)
})
const sound = new PageSound(() => loop.TickCount)

async function Main(): Promise<void> {
  if (DEVELOPMENT_DATA !== null) await folder.Fetch(DEVELOPMENT_DATA)
  else await folder.Load().catch(() => {}) // A browser that keeps nothing asks for the files each time.
  for (let missing = folder.Missing(); missing.length > 0; missing = folder.Missing()) await Choose_Files(missing)
  if (!Init_Game(folder)) throw new Error('A MIX file is damaged.')
  sound.Start_Music()

  const view = new ViewClass(canvas)
  const Picture = (now: number): void => {
    requestAnimationFrame(Picture)
    if (loop.Advance(now)) view.Show(loop.TickCount, loop.IsRunning)
  }
  requestAnimationFrame(Picture)
  document.addEventListener('visibilitychange', () => sound.Hold(document.hidden))

  if (DEVELOPMENT_DATA !== null) Object.assign(window, { Engine: await import('../../engine/all.ts'), loop })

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
  await Restate_Mission()
  while (G.GameActive) {
    switch (await Run()) {
      case 'dialog':
        await Special_Dialog(folder)
        break
      case 'restarted':
        await Restate_Mission()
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

/** The keys and the mouse belong to the game only while it runs. */
async function Run(): ReturnType<LoopClass['Run']> {
  Keyboard.Clear()
  const Detach = Attach_Input(canvas, Keyboard)
  document.body.classList.add('playing')
  const why = await loop.Run()
  document.body.classList.remove('playing')
  Detach()
  Keyboard.Held.clear()
  Keyboard.Clear()
  return why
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
    Score.Presentation()
    await Score_Screen()
    Theme.Queue_Song(THEME_NONE)
  }
  Next_Mission(Scen.IsOneTimeOnly || Scen.IsEndOfGame || Scen.IsNoMapSel ? 0 : await Map_Selection())
  if (G.GameActive) await Restate_Mission()
}

async function Lost(): Promise<void> {
  await Announce(TXT_SCENARIO_LOST)
  const again = await Ask('Play this mission again?', [], [{ Value: 'yes', Label: 'Yes' }, { Value: 'no', Label: 'No' }])
  Play_Again(again === 'yes')
  if (G.GameActive) await Restate_Mission()
}

async function Skirmish_Over(): Promise<void> {
  if (loop.IsLeft) return
  await Announce(loop.IsWon ? TXT_SCENARIO_WON : TXT_SCENARIO_LOST)
  const players = Session.Score.filter(({ Name }) => Name !== '')
  await Tell('The skirmish is over', [Table(['Player', 'Won', 'Kills'], players.map(({ Name, Wins, Kills }) => [Name, Wins, Math.max(0, Kills[Session.CurGame]!)]))])
}

/** Which mission comes next, where the original shows a map with a spot for each. */
async function Map_Selection(): Promise<number> {
  const number = String(Scen.Scenario + 1).padStart(2, '0')
  const names = ['A', 'B', 'C'].filter((variation) => Is_Available(`${Scen.ScenarioName.slice(0, 3)}${number}${Scen.ScenarioName[5]}${variation}.INI`))
  if (names.length < 2) return 0
  return Number(await Ask('Which way next?', [], names.map((name, index) => ({ Value: String(index), Label: name }))))
}

async function Score_Screen(): Promise<void> {
  const result = Score.Result!
  await Tell('Mission accomplished', [Table(['', ''], [
    ['Time', `${Math.trunc(result.Minutes / 60)}:${String(result.Minutes % 60).padStart(2, '0')}`], ['Leadership', `${result.Leadership}%`],
    ['Economy', `${result.Economy}%`], ['Total', result.Total], ['Credits', result.Credits],
  ])])
}

const Table = (heads: string[], rows: (string | number)[][]): HTMLTableElement => Make('table', {},
  Make('tr', {}, ...heads.map((head) => Make('th', {}, head))), ...rows.map((row) => Make('tr', {}, ...row.map((cell) => Make('td', {}, String(cell))))))

Main().catch((error: unknown) => {
  console.error(error)
  void Tell('Something went wrong', [String(error)])
})
