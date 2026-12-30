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

// Translated to TypeScript and changed: what several files here draw with, under its C++ names. The pages, fonts, palettes and colours of
// GLOBALS.CPP, the text and boxes of DIALOG.CPP, and Init_Fonts and Init_Color_Remaps of INIT.CPP.
//
// Whatever is loaded from the game's files is null or empty until Map.One_Time has run, which Init_Game calls.

import {
  BLACK, BOXSTYLE_BORDER, BOXSTYLE_BOX, Frame, GScreenClass, GadgetClass, LTGREY, PCOLOR_COUNT, PCOLOR_DIALOG_BLUE, PCOLOR_GREY, PCOLOR_RED,
  PCOLOR_TYPE, Retrieve, TBLACK, TPF_3POINT, TPF_6POINT, TPF_6PT_GRAD, TPF_8POINT, TPF_BRIGHT_COLOR, TPF_CENTER, TPF_DROPSHADOW, TPF_EFNT,
  TPF_FULLSHADOW, TPF_LED, TPF_LIGHTSHADOW, TPF_MAP, TPF_MEDIUM_COLOR, TPF_METAL12, TPF_NOSHADOW, TPF_RIGHT, TPF_SCORE, TPF_TYPE, TPF_USE_GRAD_PAL,
  TPF_VCR, TXT_NONE, Text_String, WHITE, WINDOW_MAIN,
} from '../../engine/all.ts'
import { Load_Uncompress } from '../../formats/cps.ts'
import { Build_Frame, Get_Build_Frame_Height, Get_Build_Frame_Width } from '../../formats/keyframe.ts'
import { Char_Pixel_Width, Font, Set_Font, Set_Font_Palette_Range, String_Pixel_Width } from '../drawbuff-font.ts'
import { PaletteClass } from '../remap-palette.ts'
import {
  CC_Draw_Shape as Draw_Frame, Draw, GraphicBufferClass, GraphicViewPortClass, LogicPage, Set_Logic_Page, type ShapeFileType,
} from '../screen.ts'

export { SHAPE_CENTER, SHAPE_FADING, SHAPE_GHOST, SHAPE_NORMAL, SHAPE_PREDATOR, SHAPE_TRANS, SHAPE_WIN_REL } from '../blit-keyfbuf.ts'
export { Clip_Rect, type RectType } from '../drawbuff.ts'
export { Char_Pixel_Width, Font, Set_Font, String_Pixel_Width } from '../drawbuff-font.ts'
export { HSVClass, PaletteClass, RGBClass } from '../remap-palette.ts'
export * from '../remap.ts'
export {
  GraphicBufferClass, GraphicViewPortClass, LogicPage, Set_Logic_Page, Set_Window, WINDOWHEIGHT, WINDOWWIDTH, WINDOWX, WINDOWY, WindowList,
} from '../screen.ts'

const DKGREY = 13

export const HiddenPage = new GraphicBufferClass(640, 400)
export const VisiblePage = new GraphicBufferClass(640, 400)
/** Everything is drawn here. */
export const HidPage = new GraphicViewPortClass(HiddenPage, 0, 0, 640, 400)
/** What the player sees: a copy of HidPage, made when a drawing is complete. */
export const SeenBuff = new GraphicViewPortClass(VisiblePage, 0, 0, 640, 400)
Set_Logic_Page(SeenBuff)

/** The colours of the theater, with the player's settings for brightness and the like. The C++ also calls it InGamePalette. */
export const GamePalette = new PaletteClass()
/** The colours of the theater as they are in the file. */
export const OriginalPalette = new PaletteClass()
/** The colours of a picture outside the game. */
export const CCPalette = new PaletteClass()

export let Metal12FontPtr: Uint8Array | null = null
export let MapFontPtr: Uint8Array | null = null
export let Font6Ptr: Uint8Array | null = null
export let GradFont6Ptr: Uint8Array | null = null
export let EditorFont: Uint8Array | null = null
export let Font8Ptr: Uint8Array | null = null
export let Font3Ptr: Uint8Array | null = null
export let ScoreFontPtr: Uint8Array | null = null
export let FontLEDPtr: Uint8Array | null = null
export let VCRFontPtr: Uint8Array | null = null
export let TypeFontPtr: Uint8Array | null = null

function Init_Fonts(): void {
  Metal12FontPtr = Retrieve('12METFNT.FNT')
  MapFontPtr = Retrieve('HELP.FNT')
  Font6Ptr = Retrieve('6POINT.FNT')
  GradFont6Ptr = Retrieve('GRAD6FNT.FNT')
  EditorFont = Retrieve('EDITFNT.FNT')
  Font8Ptr = Retrieve('8POINT.FNT')
  Set_Font(Font8Ptr)
  Font3Ptr = Retrieve('3POINT.FNT')
  ScoreFontPtr = Retrieve('SCOREFNT.FNT')
  FontLEDPtr = Retrieve('LED.FNT')
  VCRFontPtr = Retrieve('VCR.FNT')
  TypeFontPtr = Retrieve('8POINT.FNT')
}

/** The colours of one player, or of one style of text and buttons. */
export class RemapControlType {
  /** Highlight (bright) color index. */
  BrightColor = 0
  /** Normal color index. */
  Color = 0
  /** Actual remap table. */
  readonly RemapTable = new Uint8Array(256)
  /** Remap table for gradient font. */
  readonly FontRemap = new Uint8Array(16)
  /** Color of shadowed edge of a raised button. */
  Shadow = 0
  /** Background fill color for buttons. */
  Background = 0
  /** Transition color between shadow and highlight. */
  Corners = 0
  /** Bright edge of raised button. */
  Highlight = 0
  /** Color for dialog box border. */
  Box = 0
  /** Color used for highlighted text. */
  Bright = 0
  /** Color for underlining dialog box titles. */
  Underline = 0
  /** Selected entry list box background color. */
  Bar = 0
}

/** The colours of each player, PCOLOR_GOLD and so on. */
export const ColorRemaps = Array.from({ length: PCOLOR_COUNT }, () => new RemapControlType())
export const MetalScheme = new RemapControlType()
export const GreyScheme = new RemapControlType()

/** C++ `GadgetClass::Get_Color_Scheme()`. The engine knows only one field of it. */
export const Get_Color_Scheme = (): RemapControlType => GadgetClass.Get_Color_Scheme() as RemapControlType

function Init_Color_Remaps(): void {
  /*
  **	Setup the remap tables.  PALETTE.CPS contains a special set of pixels in
  ** the upper-left corner.  Each row of 16 pixels is one range of colors.  The
  ** first row represents unity (the default color units are drawn in); rows
  ** after that are the remap colors.
  */
  const picture = Load_Uncompress(Retrieve('PALETTE.CPS')!)
  const Get_Pixel = (x: number, y: number) => picture[y * 320 + x]!

  ColorRemaps.forEach((scheme, pcolor) => {
    const ptr = scheme.RemapTable
    for (let color = 0; color < 256; color++) {
      ptr[color] = color
    }
    for (let index = 0; index < 16; index++) {
      ptr[Get_Pixel(index, 0)] = Get_Pixel(index, pcolor)
    }
    for (let index = 0; index < 6; index++) {
      scheme.FontRemap[10 + index] = Get_Pixel(2 + index, pcolor)
    }
    scheme.BrightColor = WHITE
    scheme.Color = Get_Pixel(4, pcolor)

    scheme.Shadow = Get_Pixel(10, pcolor)
    scheme.Background = Get_Pixel(9, pcolor)
    scheme.Corners = Get_Pixel(7, pcolor)
    scheme.Highlight = Get_Pixel(4, pcolor)
    scheme.Bright = Get_Pixel(0, pcolor)
    scheme.Underline = Get_Pixel(0, pcolor)
    scheme.Bar = Get_Pixel(6, pcolor)

    /*
    **	This must grab from column 4 because the multiplayer color dialog palette counts
    **	on this to be true.
    */
    scheme.Box = Get_Pixel(4, pcolor)
  })

  /*
  **	Now do the special dim grey scheme
  */
  const grey = ColorRemaps[PCOLOR_GREY]!.RemapTable
  for (let color = 0; color < 256; color++) {
    GreyScheme.RemapTable[color] = color
  }
  for (let index = 0; index < 6; index++) {
    GreyScheme.FontRemap[10 + index] = Get_Pixel(9 + index, PCOLOR_GREY)
  }
  GreyScheme.BrightColor = Get_Pixel(3, PCOLOR_GREY)
  GreyScheme.Color = Get_Pixel(7, PCOLOR_GREY)

  GreyScheme.Shadow = grey[Get_Pixel(15, PCOLOR_GREY)]!
  GreyScheme.Background = grey[Get_Pixel(14, PCOLOR_GREY)]!
  GreyScheme.Corners = grey[Get_Pixel(13, PCOLOR_GREY)]!
  GreyScheme.Highlight = grey[Get_Pixel(9, PCOLOR_GREY)]!
  GreyScheme.Bright = grey[Get_Pixel(5, PCOLOR_GREY)]!
  GreyScheme.Underline = grey[Get_Pixel(5, PCOLOR_GREY)]!
  GreyScheme.Bar = grey[Get_Pixel(11, PCOLOR_GREY)]!
  GreyScheme.Box = grey[Get_Pixel(11, PCOLOR_GREY)]!

  /*
  **	Set up the metallic remap table for the font that prints over the tabs
  */
  MetalScheme.RemapTable.fill(4)
  MetalScheme.BrightColor = MetalScheme.Shadow = MetalScheme.Corners = MetalScheme.Highlight = MetalScheme.Box = MetalScheme.Bright = MetalScheme.Bar = 4
  for (let color_counter = 0; color_counter < 16; color_counter++) {
    MetalScheme.FontRemap[color_counter] = color_counter
  }
  MetalScheme.FontRemap[1] = 128
  MetalScheme.FontRemap[2] = 12
  MetalScheme.FontRemap[3] = 13
  MetalScheme.FontRemap[4] = 14
  MetalScheme.Color = 128
  MetalScheme.Background = 0
  MetalScheme.Underline = 128

  /*
  **	Set up the font remap table for the mission briefing font
  */
  const type = ColorRemaps[PCOLOR_TYPE]!
  for (let colr = 0; colr < 16; colr++) {
    type.FontRemap[colr] = Get_Pixel(colr, PCOLOR_TYPE)
  }

  type.Shadow = 11
  type.Background = 10
  type.Corners = 10
  type.Highlight = 9
  type.Bright = 15
  type.Underline = 11
  type.Bar = 11
  type.Box = 10
  type.BrightColor = 15
  type.Color = 9

  GadgetClass.Set_Color_Scheme(ColorRemaps[PCOLOR_DIALOG_BLUE]!)
}

// Init_Game calls both of these before Map.One_Time. The classes of the map come behind this one, and may use the fonts and colours.
const One_Time = GScreenClass.prototype.One_Time
GScreenClass.prototype.One_Time = function (this: GScreenClass): void {
  Init_Color_Remaps()
  Init_Fonts()
  One_Time.call(this)
}

/** The unpacked frames of a shape file. */
class ShapeFile implements ShapeFileType {
  readonly Width: number
  readonly Height: number
  private readonly Data: Uint8Array
  private readonly Frames: (Uint8Array | null)[] = []

  constructor(data: Uint8Array) {
    this.Data = data
    this.Width = Get_Build_Frame_Width(data)
    this.Height = Get_Build_Frame_Height(data)
  }

  Build_Frame(shapenum: number): Uint8Array | null {
    const frame = this.Frames[shapenum]
    if (frame !== undefined) return frame
    return (this.Frames[shapenum] = Build_Frame(this.Data, shapenum, new Uint8Array(this.Width * this.Height)))
  }
}

/** By the MIX file and the place in it, since Retrieve gives another array each time. */
const ShapeFiles = new WeakMap<ArrayBufferLike, Map<number, ShapeFile>>()

function Shape_File(data: Uint8Array): ShapeFile {
  let files = ShapeFiles.get(data.buffer)
  if (!files) ShapeFiles.set(data.buffer, (files = new Map()))
  let file = files.get(data.byteOffset)
  if (!file) files.set(data.byteOffset, (file = new ShapeFile(data)))
  return file
}

/**
 * Draws a frame of a shape file onto the logic page, cut to a window. x and y count from the window's corner.
 *
 * @param shapefile The file as it is in the MIX file: what Get_Image_Data and Retrieve give.
 */
export function CC_Draw_Shape(
  shapefile: unknown, shapenum: number, x: number, y: number, window = WINDOW_MAIN, flags = 0,
  fadingdata: Uint8Array | null = null, ghostdata: Uint8Array | null = null, rotation?: number, scale?: number,
): void {
  if (!shapefile || shapenum === -1) return
  Draw.Frame = Frame
  Draw_Frame(Shape_File(shapefile as Uint8Array), shapenum, x, y, window, flags, fadingdata, ghostdata, rotation, scale)
}

export function Draw_Box(x: number, y: number, w: number, h: number, up: number, filled: boolean): void {
  const scheme = Get_Color_Scheme()

  // Filler, Shadow, Hilite, Corner colors
  const [Filler, Shadow, Highlight, Corner] = ([
    [scheme.Background, scheme.Highlight, scheme.Shadow, scheme.Corners], //	Down
    [scheme.Background, scheme.Shadow, scheme.Highlight, scheme.Corners], //	Raised
    [DKGREY, WHITE, BLACK, DKGREY], //	Disabled down
    [DKGREY, BLACK, LTGREY, DKGREY], //	Disabled up
    [BLACK, scheme.Box, scheme.Box, BLACK], //	List box
    [BLACK, scheme.Box, scheme.Box, BLACK], //	Dialog box
  ] as const)[up]!

  w--
  h--

  if (filled) {
    LogicPage.Fill_Rect(x, y, x + w, y + h, Filler)
  }

  switch (up) {
    case BOXSTYLE_BOX:
      LogicPage.Draw_Rect(x, y, x + w, y + h, Highlight)
      break

    case BOXSTYLE_BORDER:
      LogicPage.Draw_Rect(x + 1, y + 1, x + w - 1, y + h - 1, Highlight)
      break

    default:
      LogicPage.Draw_Line(x, y + h, x + w, y + h, Shadow)
      LogicPage.Draw_Line(x + w, y, x + w, y + h, Shadow)

      LogicPage.Draw_Line(x, y, x + w, y, Highlight)
      LogicPage.Draw_Line(x, y, x, y + h, Highlight)

      LogicPage.Put_Pixel(x, y + h, Corner)
      LogicPage.Put_Pixel(x + w, y, Corner)
      break
  }
}

export interface FormattedType {
  /** The text with a carriage return at the end of each line. */
  Text: string
  Lines: number
  Width: number
  Height: number
}

/** Breaks a text into lines of less than maxlinelen pixels, in the font that is set. It breaks at an @ too. */
export function Format_Window_String(string: string, maxlinelen: number): FormattedType {
  const text = [...string]
  let Lines = 0
  let Width = 0
  let Height = 0
  let at = 0

  // While there are more letters left divide the line up.
  while (text[at]) {
    let linelen = 0
    Height += Font.FontHeight + Font.FontYSpacing
    Lines++

    /*
    **	Look for special line break character and force a line break when it is
    **	discovered.
    */
    if (text[at] === '@') {
      text[at] = '\r'
    }

    // While the current line is less then the max length...
    while (linelen < maxlinelen && text[at] !== '\r' && text[at] && text[at] !== '@') {
      linelen += Char_Pixel_Width(text[at++]!.charCodeAt(0))
    }

    // if the line is to long...
    if (linelen >= maxlinelen) {
      /*
      **	Back up to an appropriate location to break.
      */
      while (text[at] !== ' ' && text[at] !== '\r' && text[at] !== '@' && at >= 0) {
        // The character behind the end of the text counts too.
        linelen -= Char_Pixel_Width((text[at--] ?? '\0').charCodeAt(0))
      }
    }

    /*
    **	Record the largest width of the worst case string.
    */
    if (linelen > Width) {
      Width = linelen
    }

    /*
    **	Force a break at the end of the line.
    */
    if (text[at]) {
      text[at++] = '\r'
    }
  }
  return { Text: text.join(''), Lines, Width, Height }
}

/** Prints a text, or only sets the font for it when there is none. back is the colour behind the letters, TBLACK for none. */
export function Simple_Text_Print(text: string | null, x: number, y: number, fore: RemapControlType | null, back: number, flag: number): void {
  let yspace = 0 // Y spacing adjustment for font.
  let xspace = 1 // Spacing adjustment for font.
  let font: Uint8Array | null = null // Font to use.

  if (fore === null) {
    fore = ColorRemaps[PCOLOR_RED]!
  }

  /*
  **	Init the font palette to the given background color
  */
  const fontpalette = new Uint8Array(16).fill(back) // Working font palette array.

  let forecolor = fore.Color

  /*
  **	A gradient font always requires special fixups for the palette
  */
  const point = flag & 0x000F
  if (point === TPF_VCR || point === TPF_6PT_GRAD || point === TPF_METAL12 || point === TPF_EFNT || point === TPF_TYPE) {
    /*
    **	If a gradient palette is specified, copy the remap table directly, otherwise
    **	use the foreground color as the entire font remap color.
    */
    if (flag & TPF_USE_GRAD_PAL) {
      fontpalette.set(fore.FontRemap)
      forecolor = fore.Color
      if (point === TPF_TYPE) {
        forecolor = fontpalette[1]!
      }
    } else {
      fontpalette.fill(fore.Color, 4)
      forecolor = fore.Color
    }

    /*
    **	Medium color: set all font colors to a medium value.  This flag
    **	overrides any gradient effects.
    */
    if (flag & TPF_MEDIUM_COLOR) {
      forecolor = fore.Color
      fontpalette.fill(fore.Color, 4)
    }

    /*
    **	Bright color: set all font colors to a bright value.  This flag
    **	overrides any gradient effects.
    */
    if (flag & TPF_BRIGHT_COLOR) {
      forecolor = fore.Bright
      fontpalette.fill(fore.BrightColor, 4)
    }
  }

  /*
  **	Change the current font if it differs from the font desired.
  */
  switch (point) {
    case TPF_SCORE:
      font = ScoreFontPtr
      break

    case TPF_METAL12:
      font = Metal12FontPtr
      break

    case TPF_MAP:
      font = MapFontPtr
      xspace -= 1
      break

    case TPF_VCR:
      font = VCRFontPtr
      break

    case TPF_6PT_GRAD:
      font = GradFont6Ptr
      xspace -= 1
      break

    case TPF_3POINT:
      xspace += 1
      font = Font3Ptr
      flag &= ~(TPF_DROPSHADOW | TPF_FULLSHADOW | TPF_NOSHADOW)
      break

    case TPF_6POINT:
      font = Font6Ptr
      xspace -= 1
      break

    case TPF_EFNT:
      font = EditorFont
      yspace += 1
      xspace -= 2
      break

    case TPF_8POINT:
      font = Font8Ptr
      xspace -= 2
      yspace -= 4
      break

    case TPF_LED:
      xspace -= 4
      font = FontLEDPtr
      break

    case TPF_TYPE:
      font = TypeFontPtr
      xspace -= 1
      break

    default:
      font = Font.FontPtr
      break
  }

  /*
  **	Change the current font palette according to the dropshadow flags.
  */
  switch (flag & (TPF_NOSHADOW | TPF_DROPSHADOW | TPF_FULLSHADOW | TPF_LIGHTSHADOW)) {
    /*
    **	The text is rendered plain.
    */
    case TPF_NOSHADOW:
      fontpalette[2] = back
      fontpalette[3] = back
      xspace -= 1
      yspace -= 2
      break

    /*
    **	The text is rendered with a simple
    **	drop shadow.
    */
    case TPF_DROPSHADOW:
      fontpalette[2] = BLACK
      fontpalette[3] = back
      xspace -= 1
      break

    /*
    **	Special engraved text look for the options
    **	dialog system.
    */
    case TPF_LIGHTSHADOW:
      fontpalette[2] = 14 * 16 + 7 + 1
      fontpalette[3] = back
      xspace -= 1
      break

    /*
    **	Each letter is surrounded by black. This is used
    **	when the text will be over a non-plain background.
    */
    case TPF_FULLSHADOW:
      fontpalette[2] = BLACK
      fontpalette[3] = BLACK
      xspace -= 1
      break
  }
  if (point !== TPF_TYPE) {
    fontpalette[0] = back
    fontpalette[1] = fore.Color
  }

  /*
  **	Set the font and spacing according to the values they should be.
  */
  Font.FontXSpacing = xspace
  Font.FontYSpacing = yspace
  Set_Font(font)
  Set_Font_Palette_Range(fontpalette, 0, 15)

  /*
  **	Display the (centered) message if there is one.
  */
  if (text) {
    switch (flag & (TPF_CENTER | TPF_RIGHT)) {
      case TPF_CENTER:
        x -= String_Pixel_Width(text) >> 1
        break

      case TPF_RIGHT:
        x -= String_Pixel_Width(text)
        break
    }

    if (x >= 0 && x < LogicPage.Width && y >= 0 && y < LogicPage.Height) {
      LogicPage.Print(text, x, y, forecolor, back)
    }
  }
}

/** What the game uses of the C library's sprintf: %d, %u, %ld, %02d, %s, %c and %%. */
export function sprintf(format: string, ...args: readonly (string | number)[]): string {
  let index = 0
  return format.replace(/%(0?)(\d*)l?([ducsxX%])/g, (_, zero: string, width: string, kind: string) => {
    if (kind === '%') return '%'
    const arg = args[index++] ?? ''
    const text = kind === 'c' ? String.fromCharCode(Number(arg)) : kind === 'x' ? Number(arg).toString(16) : kind === 'X' ? Number(arg).toString(16).toUpperCase() : String(arg)
    return text.padStart(Number(width), zero || ' ')
  })
}

/** Prints a text of the game by its number, or a string, with values put in as sprintf does. */
export function Fancy_Text_Print(
  text: number | string | null, x: number, y: number, fore: RemapControlType | null, back: number, flag: number, ...args: readonly (string | number)[]
): void {
  if (typeof text === 'number') text = text === TXT_NONE ? null : Text_String(text)
  Simple_Text_Print(text === null ? null : sprintf(text, ...args), x, y, fore, back, flag)
}

/** Prints a text that is no wider than width, with stops for its tabs. */
export function Conquer_Clip_Text_Print(
  text: string | null, x: number, y: number, fore: RemapControlType | null, back = TBLACK, flag = TPF_8POINT | TPF_DROPSHADOW, width = -1,
  tabs: readonly number[] | null = null,
): void {
  if (text === null) return

  // -1 is the greatest unsigned number.
  width >>>= 0

  /*
  **	Set the font and spacing characteristics according to the flag
  **	value passed in.
  */
  Simple_Text_Print(null, 0, 0, null, TBLACK, flag)

  let offset = 0
  let tab = 0
  const blocks = text.split('\t')
  for (const [index, block] of blocks.entries()) {
    if (offset >= width) break
    let processing = true
    if (block) {
      /*
      **	Scan forward until the end of the string is reached or the
      **	maximum width, whichever comes first.
      */
      let w = 0
      let end = 0
      do {
        w += Char_Pixel_Width(block.charCodeAt(end++))
      } while (end < block.length && offset + w < width)

      /*
      **	If the maximum width has been exceeded, then remove the last
      **	character and signal that further processing is not necessary.
      */
      if (offset + w >= width) {
        end--
        w -= Char_Pixel_Width(block.charCodeAt(end))
        processing = false
      }

      /*
      **	Print this text block and advance the offset accordingly.
      */
      Simple_Text_Print(block.slice(0, end), x + offset, y, fore, back, flag)
      offset += w
    }
    if (!processing || index === blocks.length - 1) break

    /*
    **	If a <TAB> was the terminator for this text block, then advance
    **	to the next tabstop.
    */
    if (tabs) {
      while (offset > tabs[tab]!) {
        tab++
      }
      offset = tabs[tab]!
    } else {
      // The original means the next multiple of 50, and writes (offset + 1 / 50 + 1) * 50.
      offset = (offset + 1) * 50
    }
  }
}

/** Prints a text in one colour. */
export function Plain_Text_Print(
  text: number | string | null, x: number, y: number, fore: number, back: number, flag: number, ...args: readonly (string | number)[]
): void {
  const scheme = new RemapControlType()
  scheme.FontRemap.fill(fore, 4)
  scheme.BrightColor = scheme.Color = scheme.Shadow = scheme.Background = scheme.Corners = scheme.Highlight = fore
  scheme.Box = scheme.Bright = scheme.Underline = scheme.Bar = fore
  Fancy_Text_Print(text, x, y, scheme, back, flag, ...args)
}
