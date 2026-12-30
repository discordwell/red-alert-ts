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

// Translated to TypeScript and changed: the tables of CONST.CPP.
// AdjacentCell, AdjacentCoord and Pixel2Lepton are in coord.ts, and the tables of the facings with their functions in facing.ts. The key of the
// MIX files is in src/formats/mixfile.ts. The codes that turn on cheats and the editor from the command line are left out.

import {
  ANIM_NONE, CC_EMBER_COLOR, CRATE_COUNT, LAND_COUNT, SPEED_COUNT, type AnimType, type fixed,
} from './all.ts'

/** By MissionType: the names of the orders, also in the mission files. */
export const Missions: readonly string[] = [
  'Sleep',
  'Attack',
  'Move',
  'QMove',
  'Retreat',
  'Guard',
  'Sticky',
  'Enter',
  'Capture',
  'Harvest',
  'Area Guard',
  'Return',
  'Stop',
  'Ambush',
  'Hunt',
  'Unload',
  'Sabotage',
  'Construction',
  'Selling',
  'Repair',
  'Rescue',
  'Missile',
  'Harmless',
]

/** By SpecialWeaponType: the number of the text that names it. */
export const SpecialWeaponHelp: readonly number[] = [
  465, // TXT_SONAR_PULSE
  468, // TXT_NUCLEAR_BOMB
  507, // TXT_CHRONOSHIFT
  408, // TXT_PARA_BOMB
  409, // TXT_PARA_INFANTRY
  414, // TXT_SPY_MISSION
  423, // TXT_INVUL
  467, // TXT_GPS_SATELLITE
]

/** By SpecialWeaponType: the file of its picture in the sidebar, without what comes behind the name. */
export const SpecialWeaponFile: readonly string[] = [
  'SONR',
  'ATOM',
  'WARP',
  'PBMB',
  'PINF',
  'CAM',
  'INFX',
  'GPSS',
]

/** By QuarryType: what a team can be sent to attack. */
export const QuarryName: readonly string[] = [
  'N/A',
  'Anything',
  'Buildings - any',
  'Harvesters',
  'Infantry',
  'Vehicles - any',
  'Ships - any',
  'Factories',
  'Base Defenses',
  'Base Threats',
  'Power Facilities',
  'Fake Buildings',
]

/** By FormationType. */
export const FormationName: readonly string[] = [
  'None',
  'Tight',
  'Loose',
  'Wedge North',
  'Wedge East',
  'Wedge South',
  'Wedge West',
  'Line N/S',
  'Line E/W',
]

/** By SourceType: where reinforcements come from. */
export const SourceName: readonly string[] = [
  'North',
  'East',
  'South',
  'West',
  'Air',
]

/** By ArmorType. */
export const ArmorName: readonly string[] = [
  'none',
  'wood',
  'light',
  'heavy',
  'concrete',
]

/** By VQType: the files of the films. */
export const VQName: readonly string[] = [
  'AAGUN',
  'MIG',
  'SFROZEN',
  'AIRFIELD',
  'BATTLE',
  'BMAP',
  'BOMBRUN',
  'DPTHCHRG',
  'GRVESTNE',
  'MONTPASS',
  'MTNKFACT',
  'CRONTEST',
  'OILDRUM',
  'ALLYEND',
  'RADRRAID',
  'SHIPYARD',
  'SHORBOMB',
  'SITDUCK',
  'SLNTSRVC',
  'SNOWBASE',
  'EXECUTE',
  'REDINTRO',
  'NUKESTOK',
  'V2ROCKET',
  'SEARCH',
  'BINOC',
  'ELEVATOR',
  'FROZEN',
  'MCV',
  'SHIPSINK',
  'SOVMCV',
  'TRINITY',
  'ALLYMORF',
  'APCESCPE',
  'BRDGTILT',
  'CRONFAIL',
  'STRAFE',
  'DESTROYR',
  'DOUBLE',
  'FLARE',
  'SNSTRAFE',
  'LANDING',
  'ONTHPRWL',
  'OVERRUN',
  'SNOWBOMB',
  'SOVCEMET',
  'TAKE_OFF',
  'TESLA',
  'SOVIET8',
  'SPOTTER',
  'ALLY1',
  'ALLY2',
  'ALLY4',
  'SOVFINAL',
  'ASSESS',
  'SOVIET10',
  'DUD',
  'MCV_LAND',
  'MCVBRDGE',
  'PERISCOP',
  'SHORBOM1',
  'SHORBOM2',
  'SOVBATL',
  'SOVTSTAR',
  'AFTRMATH',
  'SOVIET11',
  'MASASSLT',
  'ENGLISH',
  'SOVIET1',
  'SOVIET2',
  'SOVIET3',
  'SOVIET4',
  'SOVIET5',
  'SOVIET6',
  'SOVIET7',
  'PROLOG',
  'AVERTED',
  'COUNTDWN',
  'MOVINGIN',
  'ALLY10',
  'ALLY12',
  'ALLY5',
  'ALLY6',
  'ALLY8',
  'TANYA1',
  'TANYA2',
  'ALLY10B',
  'ALLY11',
  'ALLY14',
  'ALLY9',
  'SPY',
  'TOOFAR',
  'SOVIET12',
  'SOVIET13',
  'SOVIET9',
  'BEACHEAD',
  'SOVIET14',
  'SIZZLE',
  'SIZZLE2',
  'ANTEND',
  'ANTINTRO',
]

/** The places within a cell where infantry can stop, as coordinates within the cell. */
export const StoppingCoordAbs: readonly number[] = [
  0x00800080, // center
  0x00400040, // upper left
  0x004000C0, // upper right
  0x00C00040, // lower left
  0x00C000C0, // lower right
]

/*
**	What the rules say about each CrateType: how often it comes up beside the others, its animation, and a number of its own.
*/
export const CrateShares: number[] = [
  50, // CRATE_MONEY
  20, // CRATE_UNIT
  3, // CRATE_PARA_BOMB
  1, // CRATE_HEAL_BASE
  3, // CRATE_CLOAK
  5, // CRATE_EXPLOSION
  5, // CRATE_NAPALM
  20, // CRATE_SQUAD
  1, // CRATE_DARKNESS
  1, // CRATE_REVEAL
  3, // CRATE_SONAR
  10, // CRATE_ARMOR
  10, // CRATE_SPEED
  10, // CRATE_FIREPOWER
  1, // CRATE_ICBM
  1, // CRATE_TIMEQUAKE
  3, // CRATE_INVULN
  5, // CRATE_VORTEX
]
export const CrateAnims: AnimType[] = new Array<AnimType>(CRATE_COUNT).fill(ANIM_NONE)
export const CrateData: number[] = new Array<number>(CRATE_COUNT).fill(0)

/** By CrateType: the names in the rules. */
export const CrateNames: readonly string[] = [
  'Money',
  'Unit',
  'ParaBomb',
  'HealBase',
  'Cloak',
  'Explosion',
  'Napalm',
  'Squad',
  'Darkness',
  'Reveal',
  'Sonar',
  'Armor',
  'Speed',
  'Firepower',
  'ICBM',
  'TimeQuake',
  'Invulnerability',
  'ChronalVortex',
]

/** By LandType: its colour on the radar. */
export const GroundColor: readonly number[] = [
  141, // "Clear" terrain.
  141, // Road terrain.
  172, // Water.
  21, // Impassable rock.
  21, // Wall (blocks movement).
  158, // Tiberium field.
  141, // Beach terrain.
  141, // Rocky terrain.
  174, // Rocky riverbed.
]

/** The same for snow. */
export const SnowColor: readonly number[] = [
  141, // "Clear" terrain.
  141, // Road terrain.
  172, // Water.
  21, // Impassable rock.
  21, // Wall (blocks movement).
  158, // Tiberium field.
  141, // Beach terrain.
  141, // Rocky terrain.
  174, // Rocky riverbed.
]

/** GroundType of DEFINES.H. */
export class GroundType {
  /** By SpeedType: how fast it goes over this land. Zero means that it cannot. */
  Cost: fixed[] = new Array<fixed>(SPEED_COUNT).fill(0)
  Build: boolean = false
}

/** By LandType. RulesClass::Land_Types fills it. */
export const Ground: readonly GroundType[] = Array.from({ length: LAND_COUNT }, () => new GroundType())

/** TheaterDataType of DEFINES.H. */
export type TheaterDataType = { readonly Name: string; readonly Root: string; readonly Suffix: string }

/** By TheaterType. */
export const Theaters: readonly TheaterDataType[] = [
  { Name: 'TEMPERATE', Root: 'TEMPERAT', Suffix: 'TEM' },
  { Name: 'SNOW', Root: 'SNOW', Suffix: 'SNO' },
  { Name: 'INTERIOR', Root: 'INTERIOR', Suffix: 'INT' },
]

/*
**	Tables that give a picture other colours. A colour that is not named keeps itself.
*/
function Remap(changes: Readonly<Record<number, number>>): Uint8Array {
  const table = Uint8Array.from({ length: 256 }, (_, color) => color)
  for (const [color, other] of Object.entries(changes)) table[Number(color)] = other
  return table
}

export const RemapCiv2 = Remap({ 7: 209, 14: 12, 118: 187, 119: 188, 159: 209, 187: 167, 188: 13 })
export const RemapCiv4 = Remap({ 7: 187, 109: 118, 111: 119, 206: 188, 210: 182 })
export const RemapCiv5 = Remap({ 7: 109, 12: 131, 109: 177, 111: 178, 200: 111, 206: 111, 210: 182 })
export const RemapCiv6 = Remap({ 7: 120, 14: 238, 118: 236, 119: 206, 159: 111 })
export const RemapCiv7 = Remap({ 14: 131, 118: 157, 119: 212, 159: 7, 187: 118, 188: 119 })
export const RemapCiv8 = Remap({ 7: 182, 14: 131, 118: 215, 119: 7, 159: 182, 187: 198, 188: 199, 200: 111 })
export const RemapCiv9 = Remap({ 14: 7, 118: 163, 119: 165, 159: 200, 187: 111, 188: 13 })
export const RemapCiv10 = Remap({ 7: 137, 14: 15, 118: 129, 119: 131, 159: 137, 187: 163, 188: 165 })

/** Everything glows in one colour but the transparent 0 and black, which is 12. */
export const RemapEmber = Uint8Array.from({ length: 256 }, (_, color) => (color === 0 || color === 12 ? color : CC_EMBER_COLOR))
