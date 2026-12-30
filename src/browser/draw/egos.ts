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

// Translated to TypeScript and changed: EGOS.CPP, the names of those who made the game. At the end of a campaign they roll over pictures. Names and pictures
// are in the game's own files. As with the screens of score.ts, the caller goes on with it once in every sixtieth of a second.

import {
  GadgetClass, KN_ESC, Keyboard, Load_Alloc_Data, Options, PCOLOR_DIALOG_BLUE, PCOLOR_GREEN, RESFACTOR, TBLACK, THEME_CREDITS, TIMER_SECOND, TPF_6PT_GRAD,
  TPF_CENTER, TPF_DROPSHADOW, TPF_NOSHADOW, TPF_RIGHT, TPF_USE_GRAD_PAL, TXT_NONE, Theme, fixed,
} from '../../engine/all.ts'
import { Read_PCX_File } from '../../formats/cps.ts'
import { Fade_To, type Screen } from './score.ts'
import {
  CCPalette, ColorRemaps, Fancy_Text_Print, Get_Color_Scheme, GraphicBufferClass, HidPage, PaletteClass, SeenBuff, Set_Logic_Page, String_Pixel_Width,
} from './shared.ts'

/** For so many frames a picture is shown. */
const FRAME_DELAY = 150
/** So many frames it takes to come and to go. */
const FADE_DELAY = 37
/** Sixtieths of a second to a frame. In each the names move by one line. */
const SPEED = 3
/** A new picture is copied in four parts, one in each frame. */
const CHUNK_HEIGHT = 50 * RESFACTOR

const SlideNames = [
  'AFTR_HI', 'ALY1', 'APC_HI', 'APHI0049', 'BNHI0020', 'DCHI0040', 'FRHI0166', 'LAB', 'LANDSBRG', 'MAHI0107', 'MIG_HI', 'MTFACTHI', 'NEEDLE', 'SOV2', 'SPY',
  'STALIN', 'TENT',
]

const CR = 13
const LF = 10
const TAB = 9
const SPACE = 32

/** A line of text, or a part of one. */
class EgoClass {
  private readonly XPos: number
  private YPos: number
  private readonly Text: string
  private readonly Flags: number

  constructor(x: number, y: number, text: string, flags: number) {
    this.XPos = x
    this.YPos = y
    this.Text = text
    this.Flags = flags
  }

  /** Returns whether it is beyond the upper edge of the screen. */
  Scroll(distance: number): boolean {
    this.YPos -= distance
    return this.YPos < -20
  }

  Render(): void {
    if (this.YPos < HidPage.Get_Height() && this.YPos > -16) {
      Fancy_Text_Print(this.Text, this.XPos, this.YPos, Get_Color_Scheme(), TBLACK, this.Flags)
    }
  }

  /** Takes it from the page, with what lies behind it. */
  Wipe(background: GraphicBufferClass): void {
    const width = String_Pixel_Width(this.Text)
    let x = this.XPos
    if (this.Flags & TPF_RIGHT) x -= width
    else if (this.Flags & TPF_CENTER) x -= width >> 1
    background.Blit(HidPage, x - 1, this.YPos, x - 1, this.YPos, width + 2, 7 * RESFACTOR + 1)
  }
}

/**
 * Takes the file apart. Two spaces or a tab end a text. One that begins before column 40 and ends behind it is centered. The others stand to the left and to
 * the right of the middle.
 */
function Read_Credits(credits: Uint8Array): EgoClass[] {
  const list: EgoClass[] = []
  const y = SeenBuff.Get_Height() + 2
  let line = 0
  let column = 0

  for (let at = 0; at < credits.length; ) {
    let ch = credits[at++]!
    if (ch === CR) {
      line++
      column = 0
    } else if (ch === SPACE) {
      column++
    } else if (ch === TAB) {
      column = (column + 8) & ~7
    } else if (ch !== LF) {
      /*
      ** Found new string. Work out where it ends so we know how to treat it.
      */
      const start = at - 1
      let parse = start
      let endcolumn = column
      let lastchar = ch
      for (let gotendstr = false; !gotendstr; ) {
        ch = credits[parse++]!
        if (ch === TAB || ch === LF || ch === CR) gotendstr = true
        else {
          if (ch === SPACE && lastchar === SPACE) gotendstr = true
          endcolumn++
        }
        if (parse >= credits.length) return list // The last line, if nothing ends it, is not shown.
        lastchar = ch
      }

      /*
      ** Strip off any trailing space. What ends a line behind it is then read once more, and leaves a line empty.
      */
      if (credits[parse - 2] === SPACE) {
        parse--
        endcolumn -= 2
      }

      let flags = TPF_6PT_GRAD | TPF_USE_GRAD_PAL | TPF_DROPSHADOW
      let x: number
      if (column < 40 && endcolumn > 40) {
        flags |= TPF_CENTER
        x = SeenBuff.Get_Width() / 2
      } else if (column < 40) {
        flags |= TPF_RIGHT
        x = Math.trunc((endcolumn * SeenBuff.Get_Width()) / 80)
      } else {
        x = Math.trunc((column * SeenBuff.Get_Width()) / 80)
      }
      list.push(new EgoClass(x, y + line * 8 * RESFACTOR, String.fromCharCode(...credits.subarray(start, parse - 1)), flags))

      at = parse
      column += parse - start
      if (ch === CR) {
        line++
        column = 0
      } else if (ch === TAB) {
        column = (column + 7) & ~7
      }
    }
  }
  return list
}

interface SlideType {
  readonly Page: GraphicBufferClass
  readonly Palette: PaletteClass
}

function Load_Slide(name: string): SlideType {
  const Palette = new PaletteClass()
  const Page = new GraphicBufferClass(SeenBuff.Get_Width(), SeenBuff.Get_Height())
  const file = Load_Alloc_Data(`${name}.PCX`)
  const picture = file && Read_PCX_File(file, Palette.Data)
  // What the screen keeps of a color. The rest comes from the C++ shifting signed bytes, and would spoil every fade.
  Palette.Data.forEach((gun, index, data) => (data[index] = gun & 63))
  if (picture) new GraphicBufferClass(picture.Width, picture.Height, picture.Pixels).Blit(Page)
  return { Page, Palette }
}

/** Shows the names until the last one has gone, or the player presses Escape. */
export function* Show_Who_Was_Responsible(): Screen {
  const credits = Load_Alloc_Data('CREDITS.TXT')
  if (credits === null) return

  /*
  ** Initialise the text printing system.
  */
  const remap = ColorRemaps[PCOLOR_GREEN]!
  GadgetClass.Set_Color_Scheme(remap)
  Fancy_Text_Print(TXT_NONE, 0, 0, Get_Color_Scheme(), TBLACK, TPF_CENTER | TPF_6PT_GRAD | TPF_USE_GRAD_PAL | TPF_NOSHADOW)

  const EgoList = Read_Credits(credits)

  /*
  ** Work out which palette entries the font needs so we dont fade those colors.
  */
  const PaletteLUT = new Uint8Array(256).fill(1)
  const { Color, Shadow, Background, Corners, Highlight, Bright, Underline, Bar, Box } = remap
  for (const color of [...remap.FontRemap.subarray(10), Color, Shadow, Background, Corners, Highlight, Bright, Underline, Bar, Box]) PaletteLUT[color] = 0
  const Without_Picture = (palette: PaletteClass): void => palette.Data.forEach((_, index, data) => {
    if (PaletteLUT[Math.trunc(index / 3)]) data[index] = 0
  })

  Theme.Stop()

  const BlackPalette = new PaletteClass()
  yield* Fade_To(BlackPalette, TIMER_SECOND * 2)

  /*
  **  The palette holds both the colors of the font and those of the slide.
  */
  const ComboPalette = new PaletteClass(Load_Alloc_Data('EGOPAL.PAL')!)
  Without_Picture(ComboPalette)

  SeenBuff.Clear()
  HidPage.Clear()
  CCPalette.Assign(ComboPalette)
  CCPalette.Set()

  const slides = SlideNames.map(Load_Slide)
  /** What lies behind the names. It is black until the first picture comes. */
  const BackgroundPage = new GraphicBufferClass(SeenBuff.Get_Width(), SeenBuff.Get_Height())

  /** The picture frame number is used to trigger blitting and fading events. */
  function Slide_Show(slide: SlideType, frame: number): void {
    const Copy = (from: GraphicBufferClass, to: { Blit: unknown } & Parameters<GraphicBufferClass['Blit']>[0], part: number): void =>
      from.Blit(to, 0, part * CHUNK_HEIGHT, 0, part * CHUNK_HEIGHT, SeenBuff.Get_Width(), CHUNK_HEIGHT)
    if (frame >= 1 && frame <= 4) Copy(slide.Page, BackgroundPage, frame - 1)
    if (frame >= 5 && frame <= 8) Copy(BackgroundPage, HidPage, frame - 5)

    if (frame === 9) {
      ComboPalette.Data.forEach((_, index, data) => {
        if (PaletteLUT[Math.trunc(index / 3)]) data[index] = slide.Palette.Data[index]!
      })
    }

    const step = Math.trunc(255 / FADE_DELAY)
    if (frame > 10 && frame < FADE_DELAY + 10) {
      /*
      ** Fade up the picture in the background. The text colors never fade.
      */
      const palette = new PaletteClass(CCPalette)
      palette.Adjust(step * (frame - 10), ComboPalette, PaletteLUT)
      palette.Set()
      if (frame === FADE_DELAY + 9) CCPalette.Assign(palette)
    }

    if (frame > FRAME_DELAY && frame < FRAME_DELAY + FADE_DELAY) {
      /*
      ** Fade down the picture in the background.
      */
      const palette = new PaletteClass(CCPalette)
      if (frame === FRAME_DELAY + FADE_DELAY - 1) {
        Without_Picture(palette)
        CCPalette.Assign(palette)
      } else {
        palette.Adjust(step * (frame - FRAME_DELAY), null, PaletteLUT)
      }
      palette.Set()
    }
  }

  Keyboard.Clear()
  const oldpage = Set_Logic_Page(HidPage)

  /*
  ** Start any old song.
  */
  const oldvolume = Options.ScoreVolume
  if (oldvolume === 0) Options.Set_Score_Volume(fixed(4, 10), false)
  Theme.Queue_Song(THEME_CREDITS)

  let time = 0
  let frame = 0
  let picture_frame = 0
  let slide_number = 0

  /** Kills any spare time. A key ends the waiting. */
  function* Wait_For_Frame(): Screen {
    for (; time < frame * SPEED && !Keyboard.Check(); time++) yield
  }

  /*
  ** Main scrolling loop.
  */
  let key = 0
  while (EgoList.length > 0) {
    frame++

    /*
    ** Update the slideshow frame and switch to the next picture if its time.
    */
    picture_frame++
    if (picture_frame > FRAME_DELAY + 50) {
      slide_number = (slide_number + 1) % slides.length
      picture_frame = 0
    }
    Slide_Show(slides[slide_number]!, picture_frame)

    /*
    ** Scroll the text. If any text goes off the top then delete that object. Those before it in the list then wait for the next frame.
    */
    for (let i = EgoList.length - 1; i >= 0; i--) {
      EgoList[i]!.Wipe(BackgroundPage)
      if (EgoList[i]!.Scroll(1)) {
        EgoList.splice(i, 1)
        break
      }
    }
    for (let i = EgoList.length - 1; i >= 0; i--) EgoList[i]!.Render()

    if (frame > 1000 && !Theme.Still_Playing()) Theme.Queue_Song(THEME_CREDITS)

    yield* Wait_For_Frame()

    /*
    ** Blit all but the top and bottom of the hid page. This is beacuse the text print doesn't
    ** clip vertically and looks ugly when it suddenly appears and disappears.
    */
    HidPage.Blit(SeenBuff, 0, 8 * RESFACTOR, 0, 8 * RESFACTOR, SeenBuff.Get_Width(), SeenBuff.Get_Height() - 16 * RESFACTOR)

    key = Keyboard.Check() ? Keyboard.Get() : 0
    if (key === KN_ESC) break
  }

  if (key === KN_ESC) {
    Theme.Fade_Out()
    yield* Fade_To(BlackPalette, TIMER_SECOND * 2)
  } else {
    /*
    ** Wait for the picture to fade down
    */
    while (picture_frame <= FADE_DELAY + FRAME_DELAY) {
      if (picture_frame < FRAME_DELAY && picture_frame > 10 + FADE_DELAY) picture_frame = FRAME_DELAY
      frame++
      picture_frame++
      Slide_Show(slides[slide_number]!, picture_frame)
      yield* Wait_For_Frame()
    }
  }

  SeenBuff.Clear()
  Set_Logic_Page(oldpage)
  GadgetClass.Set_Color_Scheme(ColorRemaps[PCOLOR_DIALOG_BLUE]!)
  Theme.Stop()
  Options.Set_Score_Volume(oldvolume, false)
}
