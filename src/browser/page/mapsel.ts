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

// Translated to TypeScript and changed: MAPSEL.CPP, the map on which the player chooses where the next mission is.
// Next_Mission of the engine makes the name of the mission from the choice.

import {
  G, HOUSE_UKRAINE, HOUSE_USSR, HouseTypes, KN_LMOUSE, Keyboard, Load_Alloc_Data, MOUSE_CAN_ATTACK, MOUSE_NORMAL, Map, Options, RESFACTOR, Scen, TBLACK,
  THEME_MAP, TPF_6PT_GRAD, TPF_CENTER, TPF_DROPSHADOW, TXT_STAND_BY, Theme, WHITE,
} from '../../engine/all.ts'
import { Animate_Frame, Get_Animation_Frame_Count, Open_Animation } from '../../formats/wsa.ts'
import { Interpolate_2X_Scale } from '../blit.ts'
import { Fancy_Text_Print, GamePalette, Get_Color_Scheme, GraphicBufferClass, PaletteClass, SeenBuff, Set_Logic_Page } from '../draw/shared.ts'
import { BlackColor, CurrentPalette } from '../remap-palette.ts'

const FADE_PALETTE_FAST = 7
const STEP_RATE = 20
/** The colour of the spots, which pulses. */
const PULSE_COLOR = 254

/** By side and mission: the spots for the missions that may follow. */
const MapCoords: readonly (readonly (readonly [x: number, y: number])[])[][] = [
  [
    [[185, 123]], [[173, 112]], [[196, 100], [200, 112]], [[175, 113]], [[187, 91], [202, 93], [206, 105]], [[207, 161], [212, 172]], [[172, 92]],
    [[132, 119], [146, 125]], [[199, 73], [205, 86]], [[236, 114]], [[219, 64], [225, 76]], [[256, 69]], [[262, 77]], [[249, 97]],
  ],
  [
    [[178, 105]], [[163, 101], [163, 113]], [[160, 89]], [[142, 101], [142, 117]], [[212, 163]], [[155, 133], [171, 144]], [[216, 103]],
    [[132, 145], [154, 154]], [[122, 117]], [[117, 130]], [[99, 107], [109, 146]], [[134, 125]], [[32, 156], [46, 171]], [[108, 97]],
  ],
]

/** PaletteClass::Set with a time, as steps of a sixtieth of a second. */
export function* Fade_To(palette: PaletteClass, time: number): Generator<void, void> {
  const original = new PaletteClass(CurrentPalette)
  for (let timer = time; timer > 0; timer--) {
    palette.Set(time, timer, original)
    yield
  }
  palette.Set()
}

/**
 * Shows the map, and returns the place of the player's choice. The caller goes on with it once in every sixtieth of a second, as with the score screens
 * of draw/score.ts. The ants have no map.
 */
export function* Map_Selection(play: (name: string, volume: number) => void): Generator<void, number> {
  const { House } = HouseTypes.Raw_Ptr(G.PlayerPtr!.Class)
  const house = Number(House === HOUSE_USSR || House === HOUSE_UKRAINE)
  const spots = MapCoords[house]![Scen.Scenario]
  const picture = Load_Alloc_Data(`MS${house ? 'S' : 'A'}${String.fromCharCode(65 + Scen.Scenario)}.WSA`)
  if (spots === undefined || picture === null) return 0 // A mission of the player's own.
  const volume = Options.Normalize_Volume(170)

  Theme.Queue_Song(THEME_MAP)

  const mappalette = new PaletteClass()
  const anim = Open_Animation(picture, mappalette.Data)
  const pseudoseenbuff = new GraphicBufferClass(320, 200)
  // The right half of each pixel takes the colour of the next one.
  const table = Uint8Array.from({ length: 256 * 256 }, (_, index) => index >> 8)
  const Show_Frame = (frame: number): void => {
    Animate_Frame(anim, pseudoseenbuff.Buffer, 320, frame)
    Interpolate_2X_Scale(pseudoseenbuff, SeenBuff, table, true)
  }

  Keyboard.Clear()
  Map.Override_Mouse_Shape(MOUSE_NORMAL)
  SeenBuff.Clear()
  yield* Fade_To(mappalette, FADE_PALETTE_FAST)
  Show_Frame(1)

  play('MAPWIPE2.AUD', volume)
  for (let frame = 1; frame < Get_Animation_Frame_Count(anim); ) {
    Show_Frame(frame++)
    yield
    yield
    if (frame === 16) play('BLEEP11.AUD', volume)
    if (frame === 30) play('MAPWIPE5.AUD', volume)
    if (frame === 51) play('TONEY7.AUD', volume)
    if (frame === 61) play('BLEEP17.AUD', volume)
  }

  Keyboard.Clear()
  let selection = -1
  let pulse = 255
  let up = false
  for (let tick = 0; selection === -1; tick++) {
    if (tick % 10 === 0) {
      pulse += up ? STEP_RATE : -STEP_RATE
      if (up ? pulse > 150 : pulse < 0x20) {
        pulse = up ? 150 : 0x20
        up = !up
      }
      const color = GamePalette.Get_Color(WHITE)
      color.Adjust(pulse, BlackColor)
      mappalette.Set_Color(PULSE_COLOR, color)
      mappalette.Set()
    }
    yield

    const x = Math.trunc(Keyboard.Mouse_X() / RESFACTOR)
    const y = Math.trunc(Keyboard.Mouse_Y() / RESFACTOR)
    const choice = spots.findIndex(([left, top]) => x >= left && y >= top && x <= left + 11 && y <= top + 9)
    Map.Override_Mouse_Shape(choice === -1 ? MOUSE_NORMAL : MOUSE_CAN_ATTACK)
    if (Keyboard.Check() && Keyboard.Get() === KN_LMOUSE) {
      play(choice === -1 ? 'TONEY4.AUD' : 'TONEY10.AUD', volume)
      selection = choice
    }
  }

  Map.Override_Mouse_Shape(MOUSE_NORMAL)
  Keyboard.Clear()
  const page = Set_Logic_Page(SeenBuff)
  Fancy_Text_Print(TXT_STAND_BY, 160 * RESFACTOR, 190 * RESFACTOR, Get_Color_Scheme(), TBLACK, TPF_CENTER | TPF_6PT_GRAD | TPF_DROPSHADOW)
  Set_Logic_Page(page)
  yield
  Theme.Fade_Out()
  return selection
}
