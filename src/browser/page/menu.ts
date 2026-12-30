// The choice of a mission or a skirmish.

import {
  CCINIClass, G, HOUSE_FRANCE, HOUSE_USSR, HouseTypeClass, Is_Available, Is_Film_Available, Load_Alloc_Data, Rule, Session, Special, Text_String, VQ_INTRO_MOVIE, VQ_SIZZLE,
  VQ_SIZZLE2,
} from '../../engine/all.ts'
import type { PlayerFolder } from './files.ts'
import { Full_Screen_Control, Save_Settings } from './options.ts'
import { Ask, Choice, Labelled, Make, Slider } from './panel.ts'

/** What Select_Game of the engine takes. A skirmish has no name; its settings are in Session. */
export interface GameChoice {
  readonly Name: string | null
  readonly Difficulty: number
}

const Sides = [['G', 'Allied'], ['U', 'Soviet'], ['A', 'Ants']] as const
/** By PlayerColorType. */
const Colours = ['Gold', 'Light blue', 'Red', 'Green', 'Orange', 'Grey', 'Blue', 'Brown']
/** From session.cpp: how many units a player may start with, without and with a base. */
const CountMin = [1, 0]
const CountMax = [50, 12]
const MPLAYER_BUILD_LEVEL_MAX = 10
const MPLAYER_NAME_MAX = 12

/** The second ant mission gives the player nobody: what is left of the first comes there. Started by itself it is lost at once. */
function Is_Only_Sequel(ini: CCINIClass): boolean {
  const player = `${ini.Get_String('Basic', 'Player', '')},`
  const has = (section: string): boolean =>
    Array.from({ length: ini.Entry_Count(section) }, (_, index) => ini.Get_String(section, ini.Get_Entry(section, index)!, '')).some((line) => line.startsWith(player))
  return ini.Get_Bool('Basic', 'ToInherit') && !['UNITS', 'INFANTRY', 'SHIPS'].some(has)
}

/** The missions in the player's files, by side. */
function Mission_Choice(): HTMLSelectElement {
  const groups = Sides.map(([letter, side]) => {
    const group = Make('optgroup', { label: side })
    for (let number = 1; number < 100; number++) {
      for (const direction of 'EW') {
        for (const variation of 'ABCD') {
          const file = `SC${letter}${String(number).padStart(2, '0')}${direction}${variation}.INI`
          if (!Is_Available(file)) continue
          const ini = new CCINIClass()
          ini.Load(Load_Alloc_Data(file)!)
          if (Is_Only_Sequel(ini)) continue
          const name = ini.Get_String('Basic', 'Name', '')
          const known = name !== '' && name !== '<none>' ? `: ${name}` : ''
          group.append(Make('option', { value: file }, `${side} ${number}${variation === 'A' ? '' : variation.toLowerCase()}${known}`))
        }
      }
    }
    return group
  })
  return Make('select', { id: 'mission' }, ...groups.filter((group) => group.childElementCount > 0))
}

/** The slider of the original has 3 steps, or 5 if the rules ask for it. */
function Difficulty_Choice(): HTMLSelectElement {
  const steps = Rule.IsFineDifficulty ? ['Easy', 'Rather easy', 'Normal', 'Rather hard', 'Hard'] : ['Easy', 'Normal', 'Hard']
  const each = Rule.IsFineDifficulty ? 1 : 2
  const choice = Choice(steps.map((name, index) => [String(index * each), name]), '2')
  choice.id = 'difficulty'
  return choice
}

/** A slider with its number beside it. */
function Counted(name: string, value: number, min: number, max: number, step = 1): { Row: HTMLElement; Input: HTMLInputElement } {
  const shown = Make('output', {}, String(value))
  const Input = Slider(value, max, (now) => void (shown.value = String(now)), min, step)
  return { Row: Labelled(name, Input, shown), Input }
}

const Checked = (name: string, checked: boolean): { Row: HTMLElement; Input: HTMLInputElement } => {
  const Input = Make('input', { type: 'checkbox', checked })
  return { Row: Labelled(name, Input), Input }
}

let missions: HTMLSelectElement
let difficulty: HTMLSelectElement
/** Once the engine has read the files. */
export function List_Missions(): void {
  missions = Mission_Choice()
  difficulty = Difficulty_Choice()
}

/** The films behind the button for them, one after the other. */
export const Intro = [VQ_INTRO_MOVIE, VQ_SIZZLE, VQ_SIZZLE2] as const

export async function Main_Menu(folder: PlayerFolder): Promise<GameChoice | 'files' | 'load' | 'credits' | 'intro'> {
  for (;;) {
    const answer = await Ask('Choose a mission', [Labelled('Mission', missions), Labelled('Difficulty', difficulty), Full_Screen_Control()], [
      { Value: 'mission', Label: 'Play' },
      ...(Session.Scenarios.length > 0 ? [{ Value: 'skirmish', Label: 'Skirmish' }] : []),
      { Value: 'load', Label: 'Load' },
      { Value: 'files', Label: 'Files' },
      ...(Intro.some(Is_Film_Available) ? [{ Value: 'intro', Label: 'Introduction' }] : []),
      ...(Is_Available('CREDITS.TXT') ? [{ Value: 'credits', Label: 'Credits' }] : []), // A click on the title in the original's menu.
    ])
    if (answer === 'files' || answer === 'load' || answer === 'credits' || answer === 'intro') return answer
    if (answer === 'mission') return { Name: missions.value, Difficulty: Number(difficulty.value) }
    const chosen = await Skirmish_Menu()
    if (chosen === null) continue
    await Save_Settings(folder)
    return { Name: null, Difficulty: chosen }
  }
}

/** Com_Scenario_Dialog of the original for a skirmish. Gives the difficulty, or null if the player went back. */
async function Skirmish_Menu(): Promise<number | null> {
  const { Options } = Session
  Special.IsCaptureTheFlag = Rule.IsMPCaptureTheFlag // The original asks for it only in games of several people.
  if (Options.AIPlayers === 0) {
    Options.Credits = Rule.MPDefaultMoney
    Options.Bases = Number(Rule.IsMPBasesOn)
    Options.Tiberium = Number(Rule.IsMPTiberiumGrow)
    Options.Goodies = Number(Rule.IsMPCrates)
    Options.AIPlayers = 1
    Options.UnitCount = Math.trunc((CountMax[Options.Bases]! + CountMin[Options.Bases]!) / 2)
    Special.IsShadowGrow = Rule.IsMPShadowGrow
    G.BuildLevel = MPLAYER_BUILD_LEVEL_MAX
    Session.ColorIdx = Session.PrefColor
  }

  const name = Make('input', { value: Session.Handle, maxLength: MPLAYER_NAME_MAX - 1 })
  // Like the original's field: what the game's fonts have, and no space in front.
  name.addEventListener('change', () => void (name.value = name.value.normalize('NFD').replace(/[^ -~]/g, '').trimStart()))
  const map = Choice(Session.Scenarios.map((scenario, index) => [String(index), scenario.ScenarioDescription]), String(Options.ScenarioIndex))
  const houses: [string, string][] = []
  for (let house = HOUSE_USSR; house <= HOUSE_FRANCE; house++) houses.push([String(house), Text_String(HouseTypeClass.As_Reference(house).Full_Name())])
  const country = Choice(houses, String(Session.House))
  const colour = Choice(Colours.map((name, index) => [String(index), name]), String(Session.ColorIdx))
  const players = Counted('Computer players', Options.AIPlayers, 1, Rule.MaxPlayers - 1)
  const credits = Counted('Credits', Options.Credits, 0, Rule.MPMaxMoney, 500)
  const level = Counted('Tech level', G.BuildLevel, 1, MPLAYER_BUILD_LEVEL_MAX)
  const units = Counted('Units', Options.UnitCount, CountMin[Options.Bases]!, CountMax[Options.Bases]!)
  const bases = Checked('Bases', Options.Bases !== 0)
  const ore = Checked('Ore grows', Options.Tiberium !== 0)
  const crates = Checked('Crates', Options.Goodies !== 0)
  const shroud = Checked('Shroud grows back', Special.IsShadowGrow)
  const difficulty = Difficulty_Choice()
  // As many units stay as many: half of 12 beside a base is half of 50 without one.
  bases.Input.addEventListener('change', () => {
    const now = Number(bases.Input.checked)
    const share = (units.Input.valueAsNumber - CountMin[1 - now]!) / (CountMax[1 - now]! - CountMin[1 - now]!)
    units.Input.min = String(CountMin[now]!)
    units.Input.max = String(CountMax[now]!)
    units.Input.valueAsNumber = CountMin[now]! + Math.round(share * (CountMax[now]! - CountMin[now]!))
    units.Input.dispatchEvent(new Event('input'))
  })

  const answer = await Ask('Skirmish', [
    Labelled('Name', name), Labelled('Map', map), Labelled('Country', country), Labelled('Colour', colour), players.Row, Labelled('Difficulty', difficulty), credits.Row,
    units.Row, level.Row, bases.Row, ore.Row, crates.Row, shroud.Row,
  ], [{ Value: 'play', Label: 'Play' }, { Value: 'back', Label: 'Back', IsEscape: true }])

  Session.Handle = name.value
  Options.ScenarioIndex = Number(map.value)
  Session.House = Number(country.value)
  Session.ColorIdx = Session.PrefColor = Number(colour.value)
  Options.AIPlayers = players.Input.valueAsNumber
  Options.Credits = credits.Input.valueAsNumber
  G.BuildLevel = level.Input.valueAsNumber
  Options.UnitCount = units.Input.valueAsNumber
  Options.Bases = Number(bases.Input.checked)
  Options.Tiberium = Number(ore.Input.checked)
  Options.Goodies = Number(crates.Input.checked)
  Special.IsShadowGrow = shroud.Input.checked
  return answer === 'play' ? Number(difficulty.value) : null
}
