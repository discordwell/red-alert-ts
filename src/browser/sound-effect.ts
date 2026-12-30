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

// Translated to TypeScript and changed: the sound effects of AUDIO.CPP.

import { CELL_LEPTON_W, Cell_X, Coord_Cell, Coord_XCell, Distance, Lepton_To_Cell, type CELL, type COORDINATE } from '../engine/coord.ts'
import { HOUSEF_ALLIES, HOUSE_NONE, MAP_CELL_W, VOC_COUNT, VOC_NONE } from '../engine/defines.ts'
import { Fixed_Minus, Fixed_Times, Int_Times_Fixed, Sub_Saturate, fixed } from '../engine/fixed.ts'
import type { Sample, SoundClass } from './sound.ts'

/** What the sounds need to know of the game. */
export interface SoundGame {
  /** Options.Volume, for all but the music. */
  readonly Volume: fixed
  /** PlayerPtr->ActLike. */
  readonly ActLike: number
  /** The view of the player: Map.TacticalCoord, Map.TacLeptonWidth and Map.In_View. */
  readonly TacticalCoord: COORDINATE
  readonly TacLeptonWidth: number
  In_View(cell: CELL): boolean
  /** The sound in a file of the archives, or null. The same name gives the same object. */
  Retrieve(name: string): Sample | null
}

/** The sound has a version for each side, and more than one voice for each. */
const IN_VAR = true

/** For each VocType its file and its priority. */
const SoundEffectName: readonly (readonly [Name: string, Priority: number, Where?: boolean])[] = [
  ['GIRLOKAY', 20], ['GIRLYEAH', 20], ['GUYOKAY1', 20], ['GUYYEAH1', 20], ['MINELAY1', 5, IN_VAR], ['ACKNO', 20, IN_VAR], ['AFFIRM1', 20, IN_VAR],
  ['AWAIT1', 20, IN_VAR], ['EAFFIRM1', 20], ['EENGIN1', 20], ['NOPROB', 20, IN_VAR], ['READY', 20, IN_VAR], ['REPORT1', 20, IN_VAR],
  ['RITAWAY', 20, IN_VAR], ['ROGER', 20, IN_VAR], ['UGOTIT', 20, IN_VAR], ['VEHIC1', 20, IN_VAR], ['YESSIR1', 20, IN_VAR], ['DEDMAN1', 10],
  ['DEDMAN2', 10], ['DEDMAN3', 10], ['DEDMAN4', 10], ['DEDMAN5', 10], ['DEDMAN6', 10], ['DEDMAN7', 10], ['DEDMAN8', 10], ['DEDMAN10', 10],
  ['CHRONO2', 5], ['CANNON1', 1], ['CANNON2', 1], ['IRONCUR9', 10], ['EMOVOUT1', 20], ['SONPULSE', 10], ['SANDBAG2', 5], ['MINEBLO1', 5],
  ['CHUTE1', 1], ['DOGY1', 5], ['DOGW5', 10], ['DOGG5P', 10], ['FIREBL3', 1], ['FIRETRT1', 1], ['GRENADE1', 1], ['GUN11', 1], ['GUN13', 1],
  ['EYESSIR1', 20], ['GUN27', 1], ['HEAL2', 1], ['HYDROD1', 1], ['INVUL2', 1], ['KABOOM1', 1], ['KABOOM12', 1], ['KABOOM15', 1], ['SPLASH9', 5],
  ['KABOOM22', 1], ['AACANON3', 1], ['TANDETH1', 10], ['MGUNINF1', 1], ['MISSILE1', 1], ['MISSILE6', 1], ['MISSILE7', 1], ['x', 1], ['PILLBOX1', 1],
  ['RABEEP1', 1], ['RAMENU1', 1], ['SILENCER', 1], ['TANK5', 1], ['TANK6', 1], ['TORPEDO1', 1], ['TURRET1', 1], ['TSLACHG2', 10], ['TESLA1', 10],
  ['SQUISHY2', 10], ['SCOLDY1', 10], ['RADARON2', 20], ['RADARDN1', 10], ['PLACBLDG', 10], ['KABOOM30', 1], ['KABOOM25', 10], ['x', 10],
  ['DOGW7', 10], ['DOGW3PX', 10], ['CRMBLE2', 10], ['CASHUP1', 10], ['CASHDN1', 10], ['BUILD5', 10], ['BLEEP9', 10], ['BLEEP6', 10], ['BLEEP5', 10],
  ['BLEEP17', 10], ['BLEEP13', 10], ['BLEEP12', 10], ['BLEEP11', 10], ['H2OBOMB2', 10], ['CASHTURN', 10], ['TUFFGUY1', 20], ['ROKROLL1', 20],
  ['LAUGH1', 20], ['CMON1', 20], ['BOMBIT1', 20], ['GOTIT1', 20], ['KEEPEM1', 20], ['ONIT1', 20], ['LEFTY1', 20], ['YEAH1', 20], ['YES1', 20],
  ['YO1', 20], ['WALLKIL2', 5], ['x', 10], ['GUN5', 5], ['SUBSHOW1', 5], ['EINAH1', 20], ['EINOK1', 20], ['EINYES1', 20], ['MINE1', 10],
  ['SCOMND1', 20], ['SYESSIR1', 20], ['SINDEED1', 20], ['SONWAY1', 20], ['SKING1', 20], ['MRESPON1', 20], ['MYESSIR1', 20], ['MAFFIRM1', 20],
  ['MMOVOUT1', 20], ['BEEPSLCT', 10], ['SYEAH1', 20], ['ANTDIE', 20], ['ANTBITE', 20], ['SMOUT1', 20], ['SOKAY1', 20], ['x', 20], ['SWHAT1', 20],
  ['SAFFIRM1', 20], ['STAVCMDR', 20], ['STAVCRSE', 20], ['STAVYES', 20], ['STAVMOV', 20], ['BUZZY1', 20], ['RAMBO1', 20], ['RAMBO2', 20],
  ['RAMBO3', 20], ['MYES1', 20], ['MHOWDY1', 20], ['MRISE1', 20], ['MHUH1', 20], ['MHEAR1', 20], ['MLAFF1', 20], ['MBOSS1', 20], ['MYEEHAW1', 20],
  ['MHOTDIG1', 20], ['MWRENCH1', 20], ['JBURN1', 20], ['JCHRGE1', 20], ['JCRISP1', 20], ['JDANCE1', 20], ['JJUICE1', 20], ['JJUMP1', 20],
  ['JLIGHT1', 20], ['JPOWER1', 20], ['JSHOCK1', 20], ['JYES1', 20], ['CHROTNK1', 20], ['FIXIT1', 20], ['MADCHRG2', 20], ['MADEXPLO', 20],
  ['SHKTROP1', 20],
]

export function Voc_From_Name(name: string): number {
  return SoundEffectName.findIndex(([own]) => own.toUpperCase() === name.toUpperCase())
}

export function Voc_Name(voc: number): string {
  return voc === VOC_NONE ? 'none' : SoundEffectName[voc]![0]
}

/** Sound_Effect with a place: it grows quieter with the distance from the view, and comes from its side. */
export function Sound_Effect_Coord(sound: SoundClass, game: SoundGame, voc: number, coord: COORDINATE, variation = 1, house = HOUSE_NONE): void {
  let volume = fixed(1)
  let pan_value = 0
  const cell_pos = Coord_Cell(coord)
  if (coord !== 0 && !game.In_View(cell_pos)) {
    const distance = Math.trunc(Distance(coord, game.TacticalCoord) / CELL_LEPTON_W)
    volume = Fixed_Minus(fixed(1), Sub_Saturate(fixed(distance, 128 + 64), fixed(1)))

    pan_value = Cell_X(cell_pos) - (Coord_XCell(game.TacticalCoord) + Math.trunc(Lepton_To_Cell(game.TacLeptonWidth) / 2))
    if (Math.abs(pan_value) > Lepton_To_Cell(Math.trunc(game.TacLeptonWidth / 2))) {
      pan_value = Math.max(-0x7fff, Math.min(0x7fff, Math.trunc((pan_value * 0x8000) / (MAP_CELL_W >> 2))))
    } else {
      pan_value = 0
    }
  }
  Sound_Effect(sound, game, voc, volume, variation, pan_value, house)
}

/** Returns the voice, or -1 when nothing is played. */
export function Sound_Effect(
  sound: SoundClass, game: SoundGame, voc: number, volume = fixed(1), variation = 1, pan_value = 0, house = HOUSE_NONE,
): number {
  // Triggers of some missions hold a number with rubbish above it. A VocType has 16 bits in the original, so it never sees that. (The SDL port crashes there.)
  voc = (voc << 16) >> 16
  if (game.Volume === 0 || voc === VOC_NONE) return -1
  volume = Fixed_Times(volume, game.Volume)

  const [name, priority, where] = SoundEffectName[voc]!
  let ext = 'AUD'
  if (where === IN_VAR) {
    if (house === HOUSE_NONE) house = game.ActLike
    const odd = variation % 2 !== 0
    ext = ((1 << house) & HOUSEF_ALLIES) !== 0 ? 'V' : 'R'
    ext += variation < 0 ? (odd ? '00' : '02') : odd ? '01' : '03'
  }

  const ptr = game.Retrieve(`${name}.${ext}`)
  if (ptr === null) return -1
  volume = Sub_Saturate(volume, fixed(1))
  return sound.Play_Sample(ptr, Int_Times_Fixed(priority, volume), Int_Times_Fixed(256, volume), pan_value)
}
