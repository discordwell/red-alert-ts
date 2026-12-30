// The dialog behind the button at the top left and the Escape key: what GOPTIONS.CPP, GAMEDLG.CPP, SOUNDDLG.CPP and VISUDLG.CPP of the
// original offer.

import {
  CCINIClass, EventClass_DESTRUCT, EventClass_GAMESPEED, EventClass_Int, EventClass_Type, G, GAME_NORMAL, Int_Times_Fixed, Is_Film_Available, Load_Alloc_Data, MOUSE_NORMAL, Map, Options,
  OptionsClass, OutList, Queue_Exit, SDLG_NONE, SDLG_SURRENDER, Scen, Session, THEME_COUNT, THEME_PICK_ANOTHER, TXT_NONE, Theme, fixed,
} from '../../engine/all.ts'
import { FilePipe } from '../../formats/pipe.ts'
import { Comfort, Set_Comfort } from '../comfort.ts'
import type { PlayerFolder } from './files.ts'
import type { MoviesClass } from './movie.ts'
import { Load_Dialog, Save_Dialog } from './games.ts'
import { Ask, Choice, Labelled, Make, Slider, Tell, type AnswerType } from './panel.ts'

const SPEEDS = OptionsClass.MAX_SPEED_SETTING - 1
const SCROLLS = OptionsClass.MAX_SCROLL_SETTING - 1

/** The written briefing. If there is a film of it, the player is asked for that too. Returns whether he wants it. */
export async function Restate_Mission(is_film: boolean): Promise<boolean> {
  const text = Scen.BriefingText.replaceAll('@', '\n') // An @ begins a new line.
  if (is_film) return text === '' || (await Ask('Briefing', [text], [{ Value: 'resume', Label: 'Resume', IsEscape: true }, { Value: 'film', Label: 'Film' }])) === 'film'
  if (text !== '') await Tell('Briefing', [text])
  return false
}

/** What the player sees changes at once: VISUDLG.CPP. */
function Visual_Controls(): HTMLElement[] {
  const Gauge = (name: string, value: fixed, changed: (value: fixed) => void): HTMLElement =>
    Labelled(name, Slider(Int_Times_Fixed(256, value), 256, (now) => changed(fixed(now, 256))))
  return [
    Gauge('Brightness', Options.Get_Brightness(), (value) => Options.Set_Brightness(value)),
    Gauge('Colour', Options.Get_Saturation(), (value) => Options.Set_Saturation(value)),
    Gauge('Contrast', Options.Get_Contrast(), (value) => Options.Set_Contrast(value)),
    Gauge('Tint', Options.Get_Tint(), (value) => Options.Set_Tint(value)),
  ]
}

/** What the player hears changes at once. */
function Sound_Controls(): HTMLElement[] {
  const controls = [Labelled('Sound', Slider(Int_Times_Fixed(256, Options.Volume), 256, (value) => Options.Set_Sound_Volume(fixed(value, 256), true)))]
  if (Theme.Player === null) return controls

  const songs = Choice([['', ''], ...Array.from({ length: THEME_COUNT }, (_, theme) => theme)
    .filter((theme) => Theme.Is_Allowed(theme)).map((theme) => [String(theme), Theme.Full_Name(theme)!] as const)], String(Theme.What_Is_Playing()))
  songs.addEventListener('change', () => void (songs.value !== '' && Theme.Queue_Song(Number(songs.value))))
  const shuffle = Make('input', { type: 'checkbox', checked: Options.IsScoreShuffle, onchange: () => Options.Set_Shuffle(shuffle.checked) })
  const repeat = Make('input', { type: 'checkbox', checked: Options.IsScoreRepeat, onchange: () => Options.Set_Repeat(repeat.checked) })
  return [
    ...controls,
    Labelled('Music', Slider(Int_Times_Fixed(256, Options.ScoreVolume), 256, (value) => {
      Options.Set_Score_Volume(fixed(value, 256), true)
      if (Session.Type !== GAME_NORMAL) Options.MultiScoreVolume = Options.ScoreVolume
      // A skirmish begins without music, and a song that is chosen then does not start. The original has a button for that.
      Theme.AI()
      if (value === 0 || Theme.Still_Playing()) return
      if (songs.value === '') songs.selectedIndex = 1
      Theme.Queue_Song(Number(songs.value))
    })),
    Labelled('Play a song', songs), Labelled('In any order', shuffle), Labelled('Repeat the song', repeat),
  ]
}

/** The speed is a rule of the game, so it changes by an order. In a skirmish only the file gets the new one at once, as in the original. */
async function Set_Speed(speed: number, folder: PlayerFolder): Promise<void> {
  const old = Options.GameSpeed
  if (speed !== old) OutList.Add(EventClass_Int(EventClass_GAMESPEED, speed))
  Options.GameSpeed = speed
  await Save_Settings(folder)
  if (Session.Type !== GAME_NORMAL) Options.GameSpeed = old
}

/** Writes REDALERT.INI, with what the file held before. */
export function Save_Settings(folder: PlayerFolder): Promise<void> {
  const ini = new CCINIClass()
  const file = Load_Alloc_Data('REDALERT.INI')
  if (file !== null) ini.Load(file)
  Options.Save_Settings(ini)
  // The original writes 0.039 as 0.39, so what was quiet is loud at the next start, and it reads its own Brightness and Contrast as if the player had set them.
  const Put_Setting = (name: string, value: fixed): void =>
    void ini.Put_String('Options', name, (Math.ceil((Int_Times_Fixed(256, value) * 1000) / 256) / 1000).toFixed(3))
  Put_Setting('Volume', Options.Volume)
  if (Session.Type === GAME_NORMAL) Put_Setting('ScoreVolume', Options.ScoreVolume)
  Put_Setting('MultiplayerScoreVolume', Options.MultiScoreVolume)
  Put_Setting('Brightness', Options.Get_Brightness())
  Put_Setting('Contrast', Options.Get_Contrast())
  Put_Setting('Color', Options.Get_Saturation())
  Put_Setting('Tint', Options.Get_Tint())
  // SessionClass::Write_MultiPlayer_Settings
  ini.Put_String('MultiPlayer', 'Handle', Session.Handle)
  ini.Put_Int('MultiPlayer', 'Color', Session.PrefColor)
  ini.Put_Int('MultiPlayer', 'Side', Session.House)
  const pipe = new FilePipe()
  ini.Save(pipe)
  return folder.Write('REDALERT.INI', pipe.Result())
}

/**
 * The Escape key would leave the full screen, but the game needs it for its options. Browsers that lend it to the page let go when it is held down. Firefox and
 * Safari do not lend it.
 */
const { keyboard } = navigator as { keyboard?: { lock(keys: string[]): Promise<void> } }
async function Set_Full_Screen(on: boolean): Promise<void> {
  if (!on) return document.exitFullscreen()
  await document.documentElement.requestFullscreen()
  await keyboard?.lock(['Escape'])
}

const Is_Full_Screen = (): boolean => document.fullscreenElement !== null
let full_screen: HTMLInputElement | null = null
document.addEventListener('fullscreenchange', () => {
  if (full_screen !== null) full_screen.checked = Is_Full_Screen()
})

/** Nothing where there is no full screen, as on an iPhone. */
export function Full_Screen_Control(): HTMLElement | '' {
  if (!document.fullscreenEnabled) return ''
  const control = (full_screen = Make('input', { type: 'checkbox', checked: Is_Full_Screen(), onchange: () => void Set_Full_Screen(control.checked) }))
  return Labelled('Full screen', control, keyboard === undefined ? 'Escape ends it, so use space for the options' : '')
}

function Comfort_Controls(): HTMLElement {
  const Switch = (name: keyof typeof Comfort, label: string, note: string): HTMLElement => {
    const box = Make('input', { type: 'checkbox', checked: Comfort[name], onchange: () => Set_Comfort(name, box.checked) })
    return Make('label', { className: 'switch' }, box, Make('span', {}, label, Make('small', {}, note)))
  }
  return Make('fieldset', {}, Make('legend', {}, 'Not in the game of 1996'),
    Switch('IsArrowScroll', 'Arrow keys scroll the map', 'Up and down no longer move the sidebar.'),
    Switch('IsWheelScroll', 'The wheel moves the sidebar', 'The column under the pointer.'),
    Switch('IsMouseHeld', 'The mouse stays in the window', 'For playing beside a second screen. The browser says for a moment that Escape frees the mouse. It also opens these options.'),
    Switch('IsFilmFilled', 'Films without black lines', 'In 1996 every second line stayed black.'),
    Switch('IsPauseAway', 'Pause while another window is in use', 'It is silent then. The click that brings you back gives no order.'))
}

const Sure = async (question: string, yes: string): Promise<boolean> =>
  (await Ask(question, [], [{ Value: 'yes', Label: yes }, { Value: 'no', Label: 'Cancel', IsEscape: true }])) === 'yes'

/** Shows the dialog that the game asked for, while it stands still. */
export async function Special_Dialog(folder: PlayerFolder, movies: MoviesClass): Promise<void> {
  Map.Help_Text(TXT_NONE)
  Map.Override_Mouse_Shape(MOUSE_NORMAL, false)

  if (G.SpecialDialog === SDLG_SURRENDER) {
    if (await Sure('Give up?', 'Give up')) OutList.Add(EventClass_Type(EventClass_DESTRUCT))
  } else await Options_Dialog(folder, movies)

  Map.Revert_Mouse_Shape()
  G.SpecialDialog = SDLG_NONE
}

async function Options_Dialog(folder: PlayerFolder, movies: MoviesClass): Promise<void> {
  const mission = Session.Type === GAME_NORMAL
  const answers: AnswerType<'resume' | 'save' | 'load' | 'briefing' | 'restart' | 'resign' | 'quit'>[] = [
    { Value: 'resume', Label: 'Resume', IsEscape: true }, { Value: 'save', Label: 'Save' }, { Value: 'load', Label: 'Load' },
    ...(mission ? [{ Value: 'briefing', Label: 'Briefing' }, { Value: 'restart', Label: 'Restart' }] as const : [{ Value: 'resign', Label: 'Give up' }] as const),
    { Value: 'quit', Label: 'Leave' },
  ]
  for (;;) {
    const speed = Slider(SPEEDS - Options.GameSpeed, SPEEDS)
    const scrolling = Slider(SCROLLS - Options.ScrollRate, SCROLLS)
    const answer = await Ask('Options', [
      Labelled('Speed', speed), Labelled('Scrolling', scrolling), Full_Screen_Control(), ...Sound_Controls(), ...Visual_Controls(), Comfort_Controls(),
    ], answers)
    Options.ScrollRate = SCROLLS - scrolling.valueAsNumber
    await Set_Speed(SPEEDS - speed.valueAsNumber, folder)
    if (answer === 'resume') return
    if (answer === 'briefing') {
      if (!(await Restate_Mission(Is_Film_Available(Scen.BriefMovie)))) return
      await movies.Play(Scen.BriefMovie)
      Map.Flag_To_Redraw(true)
      Theme.Queue_Song(THEME_PICK_ANOTHER)
      return
    }
    if (answer === 'save') await Save_Dialog()
    if (answer === 'load' && (await Load_Dialog())) return
    if (answer === 'restart' && (await Sure('Start this mission again?', 'Restart'))) {
      G.PlayerRestarts = true
      return
    }
    if (answer === 'resign' && (await Sure('Give up?', 'Give up'))) {
      OutList.Add(EventClass_Type(EventClass_DESTRUCT))
      return
    }
    if (answer === 'quit' && (await Sure('Leave the game?', 'Leave'))) {
      Queue_Exit()
      return
    }
  }
}
