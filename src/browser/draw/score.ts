/*
**	Command & Conquer Red Alert(tm)
**	Copyright 2025 Electronic Arts Inc.
**
**	This program is free software: you can redistribute it and/or modify
**	it under the terms of the GNU General Public License as published by
**	the Free Software Foundation, either version 3 of the License, or
**	(at your option) any later version.
**
**	This program is distributed in the hope that it will be useful,
**	but WITHOUT ANY WARRANTY; without even the implied warranty of
**	MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
**	GNU General Public License for more details.
**
**	You should have received a copy of the GNU General Public License
**	along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

// Translated to TypeScript and changed: SCORE.CPP, the screens after a mission and after a skirmish. What they count is in the engine's score.ts.
//
// The original waits inside of these functions. Here each screen is a generator, and the caller goes on with it once in every sixtieth of a second,
// shows SeenBuff in the colours of CurrentPalette, and hands the keys and clicks to Keyboard as in the game. The screen is over when the generator
// is. The graphs of the small screen, with soldiers and Tanya, are left out: at 640 by 400 the original does not show them.

import {
  BLACK, Enter_Hall_Of_Fame, GREEN, KN_LCTRL, KN_Q, Keyboard, LTBLUE, Lepton_To_Pixel, Load_Alloc_Data, MOUSE_NORMAL, Map, NUMFAMENAMES, Options, PCOLOR_RED,
  RESFACTOR, Score, Session, TBLACK, THEME_NONE, TIMER_SECOND, TPF_CENTER, TPF_DROPSHADOW, TPF_USE_GRAD_PAL, TPF_VCR, TXT_SCENARIO_WON, TXT_ALLIES, TXT_BATTLES_WON, TXT_CLICK_CONTINUE, TXT_COMMANDER, TXT_KILLS_COLON, TXT_SCORE_BUIL,
  TXT_SCORE_CASU, TXT_SCORE_EFFI, TXT_SCORE_ENDCRED, TXT_SCORE_LEAD, TXT_SCORE_TIME, TXT_SCORE_TIMEFORMAT1, TXT_SCORE_TIMEFORMAT2, TXT_SCORE_TOP,
  TXT_SCORE_TOTA, TXT_SOVIET, Text_String, Theme, WHITE, WINDOW_MAIN, type Fame,
} from '../../engine/all.ts'
import { Read_PCX_File } from '../../formats/cps.ts'
import { Animate_Frame, Get_Animation_Frame_Count, Open_Animation } from '../../formats/wsa.ts'
import { Interpolate_2X_Scale } from '../blit.ts'
import { Set_Font_Palette_Range } from '../drawbuff-font.ts'
import { CurrentPalette, PaletteClass } from '../remap-palette.ts'
import {
  CC_Draw_Shape, ColorRemaps, Fancy_Text_Print, Font, GamePalette, GraphicBufferClass, HidPage, SHAPE_WIN_REL, ScoreFontPtr, SeenBuff, Set_Font, Set_Logic_Page, sprintf,
} from './shared.ts'

/** Plays a sound of the archives once, at a volume from 0 to 255. */
export type PlaySample = (name: string, volume: number) => void

/** What the player sees between two missions. The caller goes on with it once in every sixtieth of a second. */
export type Screen = Generator<void, void>
type FontPalette = ArrayLike<number>

export const FADE_PALETTE_FAST = 7
export const FADE_PALETTE_MEDIUM = 15
export const FADE_PALETTE_SLOW = 30

const SIZEGBAR = 118
const HALLFAME_X = 11
const HALLFAME_Y = 120
const MAX_FAMENAME_LENGTH = 11
const MAXSCOREOBJS = 8

const KA_BACKSPACE = 8
const KA_RETURN = 13

const _bluepal = [0xC0, 0xC1, 0xC1, 0xC3, 0xC2, 0xC5, 0xC3, 0xC7, 0xC4, 0xC9, 0xCA, 0xCB, 0xCC, 0xCD, 0xC0, 0xCF]
const _greenpal = [0x70, 0x71, 0x7C, 0x73, 0x7D, 0x75, 0x7E, 0x77, 0x7F, 0x79, 0x7A, 0x7B, 0x7C, 0x7D, 0x7C, 0x7F]
const _redpal = [0xD0, 0xD1, 0xD7, 0xD3, 0xD9, 0xD5, 0xDA, 0xD7, 0xDB, 0xD9, 0xDA, 0xDB, 0xDC, 0xDD, 0xD6, 0xDF]
const _yellowpal = [0x0, 0x0, 0xEC, 0x0, 0xEB, 0x0, 0xEA, 0x0, 0xE9, 0x0, 0x0, 0x0, 0x0, 0x0, 0xED, 0x0]
const _whitepal = new Uint8Array(16).fill(0x0F)

const BlackPalette = new PaletteClass()
const ScorePalette = new PaletteClass()

/** Sixtieths of a second that the screen has let go by. */
let TickCount = 0
/** The player skips the screen, with Ctrl and Q. */
let ControlQ = false
/** A text was being written when the objects last moved. */
let StillUpdating = false
let Play_Sample: PlaySample = () => {}

const Set_Font_Palette = (palette: FontPalette): void => Set_Font_Palette_Range(palette, 0, 15)

/** Copies a part of HidPage to the same place on the screen. */
const Restore = (x: number, y: number, width: number, height: number): void => HidPage.Blit(SeenBuff, x, y, x, y, width, height)

/** Something on the screen that changes by itself. Update returns whether it stays. */
interface ScoreAnimClass {
  Update(): boolean
}

const ScoreObjs: (ScoreAnimClass | null)[] = Array.from({ length: MAXSCOREOBJS }, () => null)

/** When all places are taken, the object is never shown. */
function Alloc_Object(obj: ScoreAnimClass): void {
  const place = ScoreObjs.indexOf(null)
  if (place !== -1) ScoreObjs[place] = obj
}

function Animate_Score_Objs(): void {
  ScoreObjs.forEach((obj, index) => {
    if (obj && !obj.Update()) ScoreObjs[index] = null
  })
  StillUpdating = ScoreObjs.some((obj) => obj instanceof ScorePrintClass)
}

/** A picture that moves, with a sound at each step if it has one. */
class ScoreTimeClass implements ScoreAnimClass {
  private Stage = 0
  private Due = 0
  private readonly XPos: number
  private readonly YPos: number
  private readonly Shape: Uint8Array | null
  private readonly MaxStage: number
  private readonly TimerReset: number
  private readonly Sound: string | null

  constructor(xpos: number, ypos: number, shape: Uint8Array | null, maxval: number, xtimer: number, sound: string | null = null) {
    this.XPos = xpos * RESFACTOR
    this.YPos = ypos * RESFACTOR
    this.Shape = shape
    this.MaxStage = maxval
    this.TimerReset = xtimer
    this.Sound = sound
  }

  Update(): boolean {
    if (TickCount >= this.Due) {
      this.Due = TickCount + this.TimerReset
      if (++this.Stage >= this.MaxStage) this.Stage = 0
      if (this.Sound) Play_Sample(this.Sound, Options.Normalize_Volume(130))
      CC_Draw_Shape(this.Shape, this.Stage, this.XPos, this.YPos, WINDOW_MAIN, SHAPE_WIN_REL)
    }
    return true
  }
}

/** A text that is written letter by letter, the newest in white. */
class ScorePrintClass implements ScoreAnimClass {
  private Stage = 0
  private Due = 0
  private readonly Text: string
  private readonly XPos: number
  private readonly YPos: number
  private readonly Palette: FontPalette

  constructor(string: string | number, xpos: number, ypos: number, palette: FontPalette) {
    this.Text = typeof string === 'number' ? Text_String(string) : string
    this.XPos = xpos * RESFACTOR
    this.YPos = ypos * RESFACTOR
    this.Palette = palette
  }

  Update(): boolean {
    if (TickCount < this.Due) return true
    this.Due = TickCount + 1

    const { Text, Stage, YPos } = this
    const pos = this.XPos + Stage * (6 * RESFACTOR)
    // print the letter properly
    if (Stage) {
      Set_Font_Palette(this.Palette)
      HidPage.Print(Text[Stage - 1]!, pos - 6 * RESFACTOR, YPos, TBLACK, TBLACK)
      Restore(pos - 6 * RESFACTOR, YPos - RESFACTOR, 7 * RESFACTOR, 8 * RESFACTOR)
    }
    if (Stage === Text.length) return false

    Set_Font_Palette(_whitepal)
    SeenBuff.Print(Text[Stage]!, pos, YPos - 1, TBLACK, TBLACK)
    SeenBuff.Print(Text[Stage]!, pos, YPos + 1, TBLACK, TBLACK)
    SeenBuff.Print(Text[Stage]!, pos + 1, YPos, TBLACK, TBLACK)
    this.Stage++
    return true
  }
}

/** A letter of the player's name. At 320 by 200 it came down from large to small. */
class ScoreScaleClass implements ScoreAnimClass {
  private readonly Letter: string
  private readonly XPos: number
  private readonly YPos: number
  private readonly Palette: FontPalette

  constructor(letter: string, xpos: number, ypos: number, palette: FontPalette) {
    this.Letter = letter
    this.XPos = xpos * RESFACTOR
    this.YPos = ypos * RESFACTOR
    this.Palette = palette
  }

  Update(): boolean {
    Set_Font_Palette(this.Palette)
    HidPage.Print(this.Letter, this.XPos, this.YPos, TBLACK, TBLACK)
    Restore(this.XPos, this.YPos, 6 * RESFACTOR, 6 * RESFACTOR)
    return false
  }
}

function* Call_Back_Delay(time: number): Screen {
  time = Math.min(Math.max(time, 0), 60)

  if (!ControlQ && Keyboard.Down(KN_LCTRL) && Keyboard.Down(KN_Q)) {
    ControlQ = true
    Keyboard.Clear()
  }

  const end = TickCount + (ControlQ ? 1 : time)
  do {
    Animate_Score_Objs()
    if (!ControlQ) yield
    TickCount++
  } while (TickCount < end)
}

/** The end of a mission, written over the map for three seconds, and for as long as somebody speaks. Then the screen is empty: here the films came. */
export function* Announce(text: number, Is_Speaking: () => boolean): Screen {
  const page = Set_Logic_Page(SeenBuff)
  if (text === TXT_SCENARIO_WON) {
    Map.Flag_To_Redraw(true)
    Map.Render()
  }
  const x = Map.TacPixelX + (Lepton_To_Pixel(Map.TacLeptonWidth) >> 1)
  Fancy_Text_Print(text, x, 90 * RESFACTOR, ColorRemaps[PCOLOR_RED]!, TBLACK, TPF_CENTER | TPF_VCR | TPF_USE_GRAD_PAL | TPF_DROPSHADOW)
  Set_Logic_Page(page)
  for (let left = 3 * TIMER_SECOND; left > 0 || Is_Speaking(); left--) yield
  SeenBuff.Clear()
}

/** Waits until all texts are written. */
function* Wait_For_Text(): Screen {
  while (StillUpdating) yield* Call_Back_Delay(1)
}

/** PaletteClass::Set with a time in sixtieths of a second. */
export function* Fade_To(palette: PaletteClass, time: number): Screen {
  const original = new PaletteClass(CurrentPalette)
  for (let timer = time; timer > 0; timer--) {
    palette.Set(time, timer, original)
    yield
  }
  palette.Set()
}

/** Every screen begins and ends like this. */
function* Run(play: PlaySample, body: () => Screen): Screen {
  const oldfont = Font.FontPtr
  const oldfontxspacing = Font.FontXSpacing

  Play_Sample = play
  ControlQ = false
  Font.FontXSpacing = 0
  Map.Override_Mouse_Shape(MOUSE_NORMAL)
  SeenBuff.Clear()
  HidPage.Clear()
  Set_Logic_Page(SeenBuff)
  BlackPalette.Set()

  yield* body()

  Keyboard.Clear()
  ScoreObjs.fill(null)
  Theme.Queue_Song(THEME_NONE)
  yield* Fade_To(BlackPalette, FADE_PALETTE_FAST)
  SeenBuff.Clear()
  GamePalette.Set()

  Set_Font(oldfont)
  Font.FontXSpacing = oldfontxspacing
}

/**
 * The screen after a mission that was won. Also counts, with Score.Presentation of the engine.
 *
 * @param hallfame The best scores, NUMFAMENAMES of them, which the caller keeps from one time to the next. The new one is put in.
 */
export function* Score_Screen(hallfame: Fame[], play: PlaySample): Screen {
  yield* Run(play, () => Presentation(hallfame))
  // The original fades to black a second time.
  BlackPalette.Set()
  yield* Fade_To(BlackPalette, FADE_PALETTE_FAST)
  GamePalette.Set()
}

function* Presentation(hallfame: Fame[]): Screen {
  Score.Presentation()
  const { House: house, Minutes, Leadership, Economy, Points, Total, Credits, GKilled, CKilled, NKilled, GBKilled, CBKilled, NBKilled } = Score.Result!

  /*
  ** Load the background for the score screen
  */
  const yellowptr = Load_Alloc_Data('BAR3BHR.SHP')
  const redptr = Load_Alloc_Data('BAR3RHR.SHP')
  const background = Read_PCX_File(Load_Alloc_Data(house ? 'SOVBACKH.PCX' : 'ALIBACKH.PCX')!, ScorePalette.Data)!
  Set_Font(ScoreFontPtr)
  new GraphicBufferClass(background.Width, background.Height, background.Pixels).Blit(HidPage)
  ScorePalette.Data.forEach((gun, index, data) => (data[index] = Math.min(63, gun + Math.trunc((gun * 30) / 100))))
  HidPage.Blit(SeenBuff)
  yield* Fade_To(ScorePalette, FADE_PALETTE_FAST)
  Play_Sample('COUNTRY4.AUD', Options.Normalize_Volume(150))

  /*
  ** Background's up, so now load various shapes and animations
  */
  Alloc_Object(new ScoreTimeClass(238, 2, Load_Alloc_Data('TIMEHR.SHP'), 30, 4))
  Alloc_Object(new ScoreTimeClass(4, 89, Load_Alloc_Data('HISC1-HR.SHP'), 10, 4))
  Alloc_Object(new ScoreTimeClass(4, 180, Load_Alloc_Data('HISC2-HR.SHP'), 10, 4))

  /* Now display the stuff */
  Alloc_Object(new ScorePrintClass(TXT_SCORE_TIME, 204, 9, _greenpal))
  Alloc_Object(new ScorePrintClass(TXT_SCORE_LEAD, 164, 26, _greenpal))
  Alloc_Object(new ScorePrintClass(TXT_SCORE_EFFI, 164, 38, _greenpal))
  Alloc_Object(new ScorePrintClass(TXT_SCORE_TOTA, 164, 50, _greenpal))
  Play_Sample('SFX4.AUD', Options.Normalize_Volume(150))
  yield* Call_Back_Delay(13)

  Keyboard.Clear()
  for (let i = 0; i <= 130; i++) {
    Set_Font_Palette(_greenpal)
    Count_Up_Print('%3d%%', Math.trunc((Leadership * i) / 100), Leadership, 244, 26)
    if (i >= 30) {
      Count_Up_Print('%3d%%', Math.trunc((Economy * (i - 30)) / 100), Economy, 244, 38)
    }
    Print_Minutes(Minutes)
    yield* Call_Back_Delay(1)
    Play_Sample('BEEPY6.AUD', Options.Normalize_Volume(100))
    if (i >= 30 && i >= Leadership && i - 30 >= Economy) break
  }
  Count_Up_Print('%3d%%', Leadership, Leadership, 244, 26)
  Count_Up_Print('%3d%%', Economy, Economy, 244, 38)

  const points = sprintf('x %5d', Points)
  Alloc_Object(new ScorePrintClass(points, 274, 26, _greenpal))
  Alloc_Object(new ScorePrintClass(points, 274, 38, _greenpal))
  yield* Call_Back_Delay(8)
  SeenBuff.Draw_Line(274 * RESFACTOR, 48 * RESFACTOR, 313 * RESFACTOR, 48 * RESFACTOR, WHITE)
  yield* Call_Back_Delay(1)
  SeenBuff.Draw_Line(274 * RESFACTOR, 48 * RESFACTOR, 313 * RESFACTOR, 48 * RESFACTOR, GREEN)

  Alloc_Object(new ScorePrintClass(sprintf('%5d', Total), 286, 50, _greenpal))

  yield* Call_Back_Delay(60)

  if (house) yield* Show_Credits(house, Credits, _greenpal)

  yield* Call_Back_Delay(60)

  /*
  ** Show stats on # of units killed. The player's side comes first.
  */
  const [us, uspal, them, thempal] = house ? [TXT_SOVIET, _redpal, TXT_ALLIES, _bluepal] : [TXT_ALLIES, _bluepal, TXT_SOVIET, _redpal]
  Play_Sample('SFX4.AUD', Options.Normalize_Volume(150))
  Alloc_Object(new ScorePrintClass(TXT_SCORE_CASU, 144, 78, _greenpal))
  yield* Call_Back_Delay(9)
  Alloc_Object(new ScorePrintClass(us, 135, 90, uspal))
  Alloc_Object(new ScorePrintClass(them, 135, 102, thempal))
  yield* Call_Back_Delay(6)

  Set_Font_Palette(_redpal)
  yield* Do_GDI_Graph(house, yellowptr, redptr, GKilled + CKilled, NKilled, 89)

  /*
  ** Print out stats on buildings destroyed
  */
  Play_Sample('SFX4.AUD', Options.Normalize_Volume(150))
  Alloc_Object(new ScorePrintClass(TXT_SCORE_BUIL, 144, 126, _greenpal))
  yield* Call_Back_Delay(9)
  Alloc_Object(new ScorePrintClass(us, 135, 138, uspal))
  Alloc_Object(new ScorePrintClass(them, 135, 150, thempal))
  yield* Call_Back_Delay(7)
  yield* Do_GDI_Graph(house, yellowptr, redptr, GBKilled + CBKilled, NBKilled, 137)

  yield* Wait_For_Text()

  Keyboard.Clear()

  if (!house) yield* Show_Credits(house, Credits, _greenpal)

  /*
  ** Hall of fame display and processing
  */
  Play_Sample('SFX4.AUD', Options.Normalize_Volume(150))
  Alloc_Object(new ScorePrintClass(TXT_SCORE_TOP, 28, 110, _greenpal))
  yield* Call_Back_Delay(9)

  const index = Enter_Hall_Of_Fame(hallfame, Score.Result!)

  for (let i = 0; i < NUMFAMENAMES; i++) {
    const { name, score, level, side } = hallfame[i]!
    const pal = side ? _redpal : _bluepal
    const y = HALLFAME_Y + i * 8
    Alloc_Object(new ScorePrintClass(name, HALLFAME_X, y, pal))
    if (score) {
      Alloc_Object(new ScorePrintClass(String(score), HALLFAME_X + 6 * 14, y, pal))
      Alloc_Object(new ScorePrintClass(level < 20 ? String(level) : '**', HALLFAME_X + 6 * 11, y, pal))
      yield* Call_Back_Delay(13)
    }
  }
  yield* Wait_For_Text()

  /*
  ** If the player's on the hall of fame, have him enter his name now
  */
  Keyboard.Clear()

  if (index !== -1) {
    const fame = hallfame[index]!
    fame.name = ''
    yield* Input_Name(fame, HALLFAME_X, HALLFAME_Y + index * 8, fame.side ? _redpal : _bluepal)
  } else {
    Alloc_Object(new ScorePrintClass(TXT_CLICK_CONTINUE, 149, 190, _yellowpal))
    ControlQ = false
    yield* Cycle_Wait_Click(true)
  }
}

/** Waits for a key or a click, but not for the first third of a second. */
function* Cycle_Wait_Click(cycle: boolean): Screen {
  let counter = 0
  let minclicks = 20

  Keyboard.Clear()
  while (minclicks || (!Keyboard.Check() && !ControlQ)) {
    yield* Call_Back_Delay(1)
    if (minclicks) {
      minclicks--
      Keyboard.Clear()
    }

    if (cycle) {
      counter = (counter + 1) & 7
      if (counter === 0 && Options.IsPaletteScroll) {
        const rgb = ScorePalette.Get_Color(233)
        ScorePalette.Data.copyWithin(233 * 3, 234 * 3, 238 * 3)
        ScorePalette.Set_Color(237, rgb)
        ScorePalette.Set()
      }
    }
  }
  Keyboard.Clear()
}

/** Two bars, one for each side, and beside them the numbers. */
function* Do_GDI_Graph(house: number, yellowptr: unknown, redptr: unknown, gkilled: number, nkilled: number, ypos: number): Screen {
  const xpos = 174
  if (house) {
    ;[gkilled, nkilled] = [nkilled, gkilled]
    ;[yellowptr, redptr] = [redptr, yellowptr]
  }

  let maxval = Math.max(gkilled, nkilled) || 1
  let gdikilled = Math.trunc((gkilled * SIZEGBAR) / maxval)
  let nodkilled = Math.trunc((nkilled * SIZEGBAR) / maxval)
  if (maxval < 20) {
    gdikilled = gkilled * 5
    nodkilled = nkilled * 5
  }
  maxval = Math.max(gdikilled, nodkilled) || 1

  // Draw the white-flash shape on the hidpage
  Set_Logic_Page(HidPage)
  HidPage.Fill_Rect(0, 0, 124 * RESFACTOR, 9 * RESFACTOR, TBLACK)
  CC_Draw_Shape(redptr, 119, 0, 0, WINDOW_MAIN, SHAPE_WIN_REL)
  Set_Logic_Page(SeenBuff)

  function* Bar(shape: unknown, length: number, killed: number, y: number): Screen {
    for (let i = 1; i <= length; i++) {
      if (i !== length) {
        CC_Draw_Shape(shape, i, xpos * RESFACTOR, y * RESFACTOR, WINDOW_MAIN, SHAPE_WIN_REL)
      } else {
        HidPage.Blit(SeenBuff, 0, 0, xpos * RESFACTOR, y * RESFACTOR, (3 + length) * RESFACTOR, 8 * RESFACTOR)
      }

      Count_Up_Print('%d', Math.trunc((i * killed) / maxval), killed, 297, y + 2)
      Play_Sample('BEEPY6.AUD', Options.Normalize_Volume(150))
      yield* Call_Back_Delay(2)
    }

    /*
    ** Make sure accurate count is printed at end
    */
    CC_Draw_Shape(shape, length, xpos * RESFACTOR, y * RESFACTOR, WINDOW_MAIN, SHAPE_WIN_REL)
    Count_Up_Print('%d', killed, killed, 297, y + 2)
    yield* Call_Back_Delay(40)
  }

  Set_Font_Palette(house ? _redpal : _bluepal)
  yield* Bar(yellowptr, gdikilled, gkilled, ypos)
  Set_Font_Palette(house ? _bluepal : _redpal)
  yield* Bar(redptr, nodkilled, nkilled, ypos + 12)
}

/** Counts up the money that was left at the end of the mission. */
function* Show_Credits(house: number, credits: number, pal: FontPalette): Screen {
  const [credsy, credpx, credpy, credty] = house ? [58, 236, 74, 62] : [173, 228, 189 - 12, 179 - 12]

  Alloc_Object(new ScorePrintClass(TXT_SCORE_ENDCRED, 182, credty, pal))
  yield* Call_Back_Delay(15)

  const creds = new ScoreTimeClass(276, credsy, Load_Alloc_Data(house ? 'CREDSUHR.SHP' : 'CREDSAHR.SHP'), 32, 2, 'CLOCK1.AUD')
  Alloc_Object(creds)
  const minval = Math.trunc(credits / 100)

  /*
  ** Print out total credits left at end of scenario
  */
  let i = -50
  do {
    let add = 5
    if (credits - i > 100) add += 15
    if (credits - i > 500) add += 30
    if (credits - i > 1000) add += Math.trunc(credits / 40)
    if (add < minval) add = minval
    i = Math.max(i + add, 0)

    Set_Font_Palette(pal)
    Count_Up_Print('%d', i, credits, credpx, credpy)
    yield* Call_Back_Delay(2)
  } while (i < credits)

  const place = ScoreObjs.indexOf(creds)
  if (place !== -1) ScoreObjs[place] = null
}

function Print_Minutes(minutes: number): void {
  let str: string
  if (minutes >= 60) {
    if (Math.trunc(minutes / 60) > 9) minutes = 9 * 60 + 59
    str = sprintf(Text_String(TXT_SCORE_TIMEFORMAT1), Math.trunc(minutes / 60), minutes % 60)
  } else {
    str = sprintf(Text_String(TXT_SCORE_TIMEFORMAT2), minutes)
  }
  SeenBuff.Print(str, 275 * RESFACTOR, 9 * RESFACTOR, TBLACK, TBLACK)
}

function Count_Up_Print(str: string, percent: number, maxval: number, xpos: number, ypos: number): void {
  SeenBuff.Print(sprintf(str, Math.min(percent, maxval)), xpos * RESFACTOR, ypos * RESFACTOR, TBLACK, BLACK)
}

/** Lets the player write his name into the hall of fame. */
function* Input_Name(fame: Fame, xpos: number, ypos: number, pal: FontPalette): Screen {
  const str: string[] = []
  const last = MAX_FAMENAME_LENGTH - 2
  let key = 0
  let index = 0

  /*
  ** Ready the hidpage so it can restore background under zoomed letters
  */
  SeenBuff.Blit(HidPage)

  /*
  ** Put a copy of the high score area on a spare area of the hidpage, so
  ** we can use it to restore the letter's background instead of filling
  ** with black.
  */
  HidPage.Blit(HidPage, 0, 100 * RESFACTOR, 0, 0, 100 * RESFACTOR, 100 * RESFACTOR)

  const Erase = (at: number): void => {
    const x = (xpos + at * 6) * RESFACTOR
    HidPage.Blit(SeenBuff, x, (ypos - 100) * RESFACTOR, x, ypos * RESFACTOR, 6 * RESFACTOR, 6 * RESFACTOR)
    HidPage.Blit(HidPage, x, (ypos - 100) * RESFACTOR, x, ypos * RESFACTOR, 6 * RESFACTOR, 6 * RESFACTOR)
  }

  const Animate_Cursor = Cursor(ypos)
  do {
    yield
    TickCount++
    Animate_Score_Objs()
    Animate_Cursor(index)
    if (Keyboard.Check()) {
      key = Keyboard.To_ASCII(Keyboard.Get()) & 0xFF

      if (index === last) Keyboard.Clear()

      /*
      ** If they hit 'backspace' when they're on the last letter,
      ** turn it into a space instead.
      */
      if (key === KA_BACKSPACE && index === last && str[index] && str[index] !== ' ') key = 32

      if (key === KA_BACKSPACE) {
        if (index) {
          str.length = --index
          Erase(index)
        }
      } else if (key !== KA_RETURN) {
        const letter = String.fromCharCode(key).toUpperCase()
        if (letter >= ' ' && letter <= '~') {
          Erase(index)
          str[index] = letter

          Play_Sample('KEYSTROK.AUD', Options.Normalize_Volume(150))
          Alloc_Object(new ScoreScaleClass(letter, xpos + index * 6, ypos, pal))
          yield* Call_Back_Delay(1)

          if (index < last) index++
        }
      }
      fame.name = str.join('')
    }
  } while (key !== KA_RETURN)
}

/** As the last player left them. */
let _lastpos = 0
let _state = false

/** The line under the letter that comes next. It blinks. */
function Cursor(ypos: number): (pos: number) => void {
  let _due = 0
  const y = (ypos + 6) * RESFACTOR

  return (pos) => {
    // If they moved the cursor, erase old one and force state=0, to make green draw right away
    if (pos !== _lastpos) {
      const x = (HALLFAME_X + _lastpos * 6) * RESFACTOR
      HidPage.Blit(SeenBuff, x, y - 100 * RESFACTOR, x, y, 6 * RESFACTOR, 1 * RESFACTOR)
      _lastpos = pos
      _state = false
    }
    SeenBuff.Draw_Line((HALLFAME_X + pos * 6) * RESFACTOR, y, (HALLFAME_X + pos * 6 + 5) * RESFACTOR, y, _state ? LTBLUE : TBLACK)
    if (TickCount >= _due) {
      _state = !_state
      _due = TickCount + 5
    }
  }
}

/** The screen after a skirmish: all of them that were played one after the other. The engine has counted them, and moved the columns, before. */
export function Multi_Score_Screen(play: PlaySample): Screen {
  return Run(play, Multi_Presentation)
}

function* Multi_Presentation(): Screen {
  const pseudoseenbuff = new GraphicBufferClass(320, 200)
  // The right half of each pixel takes the colour of the next one.
  const next = Uint8Array.from({ length: 256 * 256 }, (_, index) => index >> 8)
  const Show_Frame = (frame: number): void => {
    Animate_Frame(anim, pseudoseenbuff.Buffer, 320, frame)
    Interpolate_2X_Scale(pseudoseenbuff, SeenBuff, next, true)
  }

  /*
  ** Display the background animation
  */
  const anim = Open_Animation(Load_Alloc_Data('MLTIPLYR.WSA')!, ScorePalette.Data)
  Show_Frame(1)
  yield* Fade_To(ScorePalette, FADE_PALETTE_FAST)
  for (let frame = 1; frame < Get_Animation_Frame_Count(anim); frame++) {
    Show_Frame(frame)
    yield* Call_Back_Delay(2)
  }

  Set_Font(ScoreFontPtr)

  Alloc_Object(new ScorePrintClass(TXT_SCORE_TOP, 130, 13, _greenpal))
  yield* Call_Back_Delay(5)
  Alloc_Object(new ScorePrintClass(TXT_COMMANDER, 27, 31, _greenpal))
  yield* Call_Back_Delay(10)
  Alloc_Object(new ScorePrintClass(TXT_BATTLES_WON, 126, 31, _greenpal))
  yield* Call_Back_Delay(13)
  Alloc_Object(new ScorePrintClass(TXT_KILLS_COLON, 249, 31, _greenpal))
  yield* Call_Back_Delay(6)

  let y = 41
  for (const { Name, Wins, Kills, Color } of Session.Score) {
    if (!Name) continue

    const { FontRemap } = ColorRemaps[Color]!
    const remap = [0, 0, FontRemap[14]!, 0, FontRemap[13]!, 0, FontRemap[12]!, 0, FontRemap[11]!, 0, 0, 0, 0, 0, FontRemap[15]!, 0]

    Alloc_Object(new ScorePrintClass(Name, 15, y, remap))
    yield* Call_Back_Delay(20)

    Alloc_Object(new ScorePrintClass(String(Wins), 118, y, remap))
    yield* Call_Back_Delay(6)

    // The last of the four columns is not shown.
    for (let k = 0; k < Math.min(Session.CurGame, Kills.length - 1); k++) {
      if (Kills[k]! >= 0) {
        Alloc_Object(new ScorePrintClass(String(Kills[k]), 225 + 24 * k, y, remap))
        yield* Call_Back_Delay(6)
      }
    }
    y += 12
  }

  Alloc_Object(new ScorePrintClass(TXT_CLICK_CONTINUE, 109, 190, _yellowpal))
  yield* Cycle_Wait_Click(false)
}
