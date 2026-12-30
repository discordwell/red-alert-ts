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

// Translated to TypeScript and changed: ADATA.CPP and its header.

import {
  ANIM_COUNT, ANIM_FIRST, ANIM_NONE,
  ANIM_FBALL1, ANIM_FBALL_FADE, ANIM_FRAG1, ANIM_VEH_HIT1, ANIM_VEH_HIT2, ANIM_VEH_HIT3, ANIM_ART_EXP1, ANIM_NAPALM1, ANIM_NAPALM2, ANIM_NAPALM3,
  ANIM_SMOKE_PUFF, ANIM_PIFF, ANIM_PIFFPIFF, ANIM_FIRE_SMALL, ANIM_FIRE_MED, ANIM_FIRE_MED2, ANIM_FIRE_TINY, ANIM_MUZZLE_FLASH, ANIM_SMOKE_M,
  ANIM_BURN_SMALL, ANIM_BURN_MED, ANIM_BURN_BIG, ANIM_ON_FIRE_SMALL, ANIM_ON_FIRE_MED, ANIM_ON_FIRE_BIG, ANIM_SAM_N, ANIM_SAM_NE, ANIM_SAM_E,
  ANIM_SAM_SE, ANIM_SAM_S, ANIM_SAM_SW, ANIM_SAM_W, ANIM_SAM_NW, ANIM_GUN_N, ANIM_GUN_NE, ANIM_GUN_E, ANIM_GUN_SE, ANIM_GUN_S, ANIM_GUN_SW,
  ANIM_GUN_W, ANIM_GUN_NW, ANIM_LZ_SMOKE, ANIM_CRATE_DEVIATOR, ANIM_CRATE_DOLLAR, ANIM_CRATE_EARTH, ANIM_CRATE_EMPULSE, ANIM_CRATE_INVUN,
  ANIM_CRATE_MINE, ANIM_CRATE_RAPID, ANIM_CRATE_STEALTH, ANIM_CRATE_MISSILE, ANIM_MOVE_FLASH, ANIM_OILFIELD_BURN, ANIM_ELECT_DIE, ANIM_PARACHUTE,
  ANIM_DOG_ELECT_DIE, ANIM_CORPSE1, ANIM_CORPSE2, ANIM_CORPSE3, ANIM_SPUTDOOR, ANIM_ATOM_BLAST, ANIM_CHRONO_BOX, ANIM_GPS_BOX, ANIM_INVUL_BOX,
  ANIM_PARA_BOX, ANIM_SONAR_BOX, ANIM_TWINKLE1, ANIM_TWINKLE2, ANIM_TWINKLE3, ANIM_FLAK, ANIM_WATER_EXP1, ANIM_WATER_EXP2, ANIM_WATER_EXP3,
  ANIM_CRATE_ARMOR, ANIM_CRATE_SPEED, ANIM_CRATE_FPOWER, ANIM_CRATE_TQUAKE, ANIM_PARA_BOMB, ANIM_MINE_EXP1, ANIM_ANT_DEATH, VOC_KABOOM25,
  VOC_KABOOM30, VOC_KABOOM12, VOC_KABOOM22, VOC_FIRE_EXPLODE, VOC_FIRE_LAUNCH, VOC_SPLASH, VOC_MINEBLOW, VOC_ANTDIE, VOC_NONE,
  AnimTypes, G, HouseClass, ObjectClass, ObjectTypeClass, RTTI_ANIMTYPE, Retrieve, Theaters, fixed,
} from './all.ts'

// Of CONQUER.H.
const TXT_NONE = 0

/** What the constructor is given for each type, in the order of AnimType. */
const Types: readonly Parameters<AnimTypeClass['Construct_AnimType']>[] = [
  // anim                name        size biggest theater normal white  scorch crater sticky ground trans  flame  damage        delay start   loopstart loopend stages loops  soundid           chainto
  [ANIM_FBALL1,         'FBALL1',   67,  6,      false,  true,  false, false, true,  false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_KABOOM25,     ANIM_NONE],
  [ANIM_FBALL_FADE,     'FB2',      24,  1,      false,  true,  false, false, false, false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_NONE,         ANIM_NONE],
  [ANIM_FRAG1,          'FRAG1',    45,  3,      false,  true,  false, false, true,  true,  true,  false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_KABOOM30,     ANIM_NONE],
  [ANIM_VEH_HIT1,       'VEH-HIT1', 30,  4,      false,  true,  false, false, true,  true,  false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_KABOOM25,     ANIM_NONE],
  [ANIM_VEH_HIT2,       'VEH-HIT2', 21,  1,      false,  true,  false, false, true,  true,  false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_KABOOM12,     ANIM_NONE],
  [ANIM_VEH_HIT3,       'VEH-HIT3', 19,  3,      false,  true,  false, false, false, true,  false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_KABOOM12,     ANIM_NONE],
  [ANIM_ART_EXP1,       'ART-EXP1', 41,  1,      false,  true,  false, false, true,  false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_KABOOM22,     ANIM_NONE],
  [ANIM_NAPALM1,        'NAPALM1',  21,  5,      false,  false, false, true,  false, false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_FIRE_EXPLODE, ANIM_NONE],
  [ANIM_NAPALM2,        'NAPALM2',  41,  5,      false,  false, false, true,  false, false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_FIRE_EXPLODE, ANIM_NONE],
  [ANIM_NAPALM3,        'NAPALM3',  78,  5,      false,  false, false, true,  false, false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_FIRE_LAUNCH,  ANIM_NONE],
  [ANIM_SMOKE_PUFF,     'SMOKEY',   24,  2,      false,  true,  false, false, false, false, false, true,  false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_NONE,         ANIM_NONE],
  [ANIM_PIFF,           'PIFF',     13,  1,      false,  true,  false, false, false, false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_NONE,         ANIM_NONE],
  [ANIM_PIFFPIFF,       'PIFFPIFF', 20,  2,      false,  true,  false, false, false, false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_NONE,         ANIM_NONE],
  [ANIM_FIRE_SMALL,     'FIRE3',    23,  0,      false,  false, false, false, false, false, true,  false, false, fixed(1, 32), 1,    0,      0,        -1,     -1,    2,     VOC_NONE,         ANIM_NONE],
  [ANIM_FIRE_MED,       'FIRE2',    23,  0,      false,  false, false, true,  false, false, true,  false, false, fixed(1, 16), 1,    0,      0,        -1,     -1,    3,     VOC_NONE,         ANIM_NONE],
  [ANIM_FIRE_MED2,      'FIRE1',    23,  0,      false,  false, false, true,  false, false, true,  false, false, fixed(1, 16), 1,    0,      0,        -1,     -1,    3,     VOC_NONE,         ANIM_NONE],
  [ANIM_FIRE_TINY,      'FIRE4',    7,   0,      false,  false, false, false, false, false, true,  false, false, fixed(1, 32), 1,    0,      0,        -1,     -1,    3,     VOC_NONE,         ANIM_NONE],
  [ANIM_MUZZLE_FLASH,   'GUNFIRE',  16,  0,      false,  false, false, false, false, false, true,  true,  false, 0,            1,    0,      0,        0,      1,     1,     VOC_NONE,         ANIM_NONE],
  [ANIM_SMOKE_M,        'SMOKE_M',  28,  30,     false,  true,  false, false, false, false, true,  false, false, 0,            1,    0,      67,       -1,     -1,    6,     VOC_NONE,         ANIM_NONE],
  /*
  **	Flammable object burning animations. Primarily used on trees and buildings.
  */
  [ANIM_BURN_SMALL,     'BURN-S',   11,  13,     false,  false, false, false, false, false, true,  false, false, fixed(1, 32), 2,    0,      30,       62,     -1,    4,     VOC_NONE,         ANIM_NONE],
  [ANIM_BURN_MED,       'BURN-M',   14,  13,     false,  false, false, false, false, false, true,  false, false, fixed(1, 16), 2,    0,      30,       62,     -1,    4,     VOC_NONE,         ANIM_NONE],
  [ANIM_BURN_BIG,       'BURN-L',   23,  13,     false,  false, false, true,  false, false, true,  false, false, fixed(1, 10), 2,    0,      30,       62,     -1,    4,     VOC_NONE,         ANIM_NONE],
  /*
  **	Flammable object burning animations that trail into smoke. Used for
  **	buildings and the gunboat.
  */
  [ANIM_ON_FIRE_SMALL,  'BURN-S',   11,  13,     false,  false, false, false, false, false, true,  false, false, fixed(1, 32), 2,    0,      30,       62,     -1,    4,     VOC_NONE,         ANIM_SMOKE_M],
  [ANIM_ON_FIRE_MED,    'BURN-M',   14,  13,     false,  false, false, false, false, false, true,  false, false, fixed(1, 16), 2,    0,      30,       62,     -1,    4,     VOC_NONE,         ANIM_ON_FIRE_SMALL],
  [ANIM_ON_FIRE_BIG,    'BURN-L',   23,  13,     false,  false, false, true,  false, false, true,  false, false, fixed(1, 10), 2,    0,      30,       62,     -1,    4,     VOC_NONE,         ANIM_ON_FIRE_MED],
  [ANIM_SAM_N,          'SAMFIRE',  55,  4,      false,  false, false, false, false, false, false, false, false, 0,            1,    18 * 0, 0,        0,      18,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_SAM_NE,         'SAMFIRE',  55,  130,    false,  false, false, false, false, false, false, false, false, 0,            1,    18 * 7, 0,        0,      18,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_SAM_E,          'SAMFIRE',  55,  112,    false,  false, false, false, false, false, false, false, false, 0,            1,    18 * 6, 0,        0,      18,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_SAM_SE,         'SAMFIRE',  55,  94,     false,  false, false, false, false, false, false, false, false, 0,            1,    18 * 5, 0,        0,      18,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_SAM_S,          'SAMFIRE',  55,  76,     false,  false, false, false, false, false, false, false, false, 0,            1,    18 * 4, 0,        0,      18,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_SAM_SW,         'SAMFIRE',  55,  58,     false,  false, false, false, false, false, false, false, false, 0,            1,    18 * 3, 0,        0,      18,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_SAM_W,          'SAMFIRE',  55,  40,     false,  false, false, false, false, false, false, false, false, 0,            1,    18 * 2, 0,        0,      18,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_SAM_NW,         'SAMFIRE',  55,  22,     false,  false, false, false, false, false, false, false, false, 0,            1,    18 * 1, 0,        0,      18,    0,     VOC_NONE,         ANIM_NONE],
  /*
  **	Mini-gun fire effect -- used by guard towers.
  */
  [ANIM_GUN_N,          'MINIGUN',  18,  0,      false,  false, false, false, false, false, false, false, false, 0,            1,    0,      0,        0,      6,     0,     VOC_NONE,         ANIM_NONE],
  [ANIM_GUN_NE,         'MINIGUN',  18,  0,      false,  false, false, false, false, false, false, false, false, 0,            1,    42,     0,        0,      6,     0,     VOC_NONE,         ANIM_NONE],
  [ANIM_GUN_E,          'MINIGUN',  18,  0,      false,  false, false, false, false, false, false, false, false, 0,            1,    36,     0,        0,      6,     0,     VOC_NONE,         ANIM_NONE],
  [ANIM_GUN_SE,         'MINIGUN',  18,  0,      false,  false, false, false, false, false, false, false, false, 0,            1,    30,     0,        0,      6,     0,     VOC_NONE,         ANIM_NONE],
  [ANIM_GUN_S,          'MINIGUN',  18,  0,      false,  false, false, false, false, false, false, false, false, 0,            1,    24,     0,        0,      6,     0,     VOC_NONE,         ANIM_NONE],
  [ANIM_GUN_SW,         'MINIGUN',  18,  0,      false,  false, false, false, false, false, false, false, false, 0,            1,    18,     0,        0,      6,     0,     VOC_NONE,         ANIM_NONE],
  [ANIM_GUN_W,          'MINIGUN',  18,  0,      false,  false, false, false, false, false, false, false, false, 0,            1,    12,     0,        0,      6,     0,     VOC_NONE,         ANIM_NONE],
  [ANIM_GUN_NW,         'MINIGUN',  18,  0,      false,  false, false, false, false, false, false, false, false, 0,            1,    6,      0,        0,      6,     0,     VOC_NONE,         ANIM_NONE],
  [ANIM_LZ_SMOKE,       'SMOKLAND', 32,  72,     false,  true,  false, false, false, false, true,  false, false, 0,            2,    0,      72,       91,     -1,    255,   VOC_NONE,         ANIM_NONE],
  [ANIM_CRATE_DEVIATOR, 'DEVIATOR', 48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CRATE_DOLLAR,   'DOLLAR',   48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CRATE_EARTH,    'EARTH',    48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CRATE_EMPULSE,  'EMPULSE',  48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CRATE_INVUN,    'INVUN',    48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CRATE_MINE,     'MINE',     48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CRATE_RAPID,    'RAPID',    48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CRATE_STEALTH,  'STEALTH2', 48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CRATE_MISSILE,  'MISSILE2', 48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_MOVE_FLASH,     'MOVEFLSH', 24,  0,      true,   true,  true,  false, false, false, true,  false, false, 0,            1,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_OILFIELD_BURN,  'FLMSPT',   42,  58,     false,  true,  false, false, false, false, true,  false, false, 0,            1,    0,      33,       99,     66,    65535, VOC_NONE,         ANIM_NONE],
  // Electrocution death anim from Tesla coil
  [ANIM_ELECT_DIE,      'ELECTRO',  16,  0,      true,   false, false, true,  false, false, true,  false, false, 0,            1,    0,      0,        3,      -1,    5,     VOC_NONE,         ANIM_FIRE_MED],
  [ANIM_PARACHUTE,      'PARACH',   32,  15,     false,  false, false, false, false, false, false, false, false, 0,            4,    0,      7,        -1,     -1,    15,    VOC_NONE,         ANIM_NONE],
  // Electrocution death anim from Tesla coil for dog
  [ANIM_DOG_ELECT_DIE,  'ELECTDOG', 17,  0,      false,  false, false, true,  false, false, true,  false, false, 0,            1,    0,      0,        3,      -1,    5,     VOC_NONE,         ANIM_FIRE_MED],
  [ANIM_CORPSE1,        'CORPSE1',  24,  1,      true,   true,  false, false, false, false, true,  true,  false, 0,            15,   0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CORPSE2,        'CORPSE2',  24,  1,      true,   true,  false, false, false, false, true,  true,  false, 0,            15,   0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CORPSE3,        'CORPSE3',  24,  1,      true,   true,  false, false, false, false, true,  true,  false, 0,            15,   0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_SPUTDOOR,       'SPUTDOOR', 42,  1,      false,  true,  false, false, false, false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_NONE,         ANIM_NONE],
  [ANIM_ATOM_BLAST,     'ATOMSFX',  72,  19,     false,  false, false, true,  true,  false, false, false, false, 0,            1,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CHRONO_BOX,     'CHRONBOX', 48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_GPS_BOX,        'GPSBOX',   48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_INVUL_BOX,      'INVULBOX', 48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_PARA_BOX,       'PARABOX',  48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_SONAR_BOX,      'SONARBOX', 48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_TWINKLE1,       'TWINKLE1', 8,   1,      false,  true,  false, false, false, false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_NONE,         ANIM_NONE],
  [ANIM_TWINKLE2,       'TWINKLE2', 8,   1,      false,  true,  false, false, false, false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_NONE,         ANIM_NONE],
  [ANIM_TWINKLE3,       'TWINKLE3', 8,   1,      false,  true,  false, false, false, false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_NONE,         ANIM_NONE],
  [ANIM_FLAK,           'FLAK',     8,   7,      false,  true,  false, false, false, false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_NONE,         ANIM_NONE],
  [ANIM_WATER_EXP1,     'H2O_EXP1', 64,  3,      false,  true,  false, false, false, false, true,  false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_SPLASH,       ANIM_NONE],
  [ANIM_WATER_EXP2,     'H2O_EXP2', 40,  3,      false,  true,  false, false, false, false, true,  false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_SPLASH,       ANIM_NONE],
  [ANIM_WATER_EXP3,     'H2O_EXP3', 32,  3,      false,  true,  false, false, false, false, true,  false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_SPLASH,       ANIM_NONE],
  [ANIM_CRATE_ARMOR,    'ARMOR',    48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CRATE_SPEED,    'SPEED',    48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CRATE_FPOWER,   'FPOWER',   48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_CRATE_TQUAKE,   'TQUAKE',   48,  0,      false,  true,  false, false, false, false, false, false, false, 0,            2,    0,      0,        0,      -1,    0,     VOC_NONE,         ANIM_NONE],
  [ANIM_PARA_BOMB,      'PARABOMB', 32,  8,      false,  false, false, false, false, false, false, false, false, 0,            4,    0,      7,        -1,     -1,    15,    VOC_NONE,         ANIM_NONE],
  [ANIM_MINE_EXP1,      'VEH-HIT2', 21,  1,      false,  true,  false, false, true,  false, false, false, false, 0,            1,    0,      0,        -1,     -1,    1,     VOC_MINEBLOW,     ANIM_NONE],
  [ANIM_ANT_DEATH,      'ANTDIE',   28,  1,      false,  true,  false, false, false, false, true,  true,  false, 0,            4,    0,      0,        -1,     -1,    1,     VOC_ANTDIE,       ANIM_NONE],
]

/** A kind of animation: how large it is, how fast and how often it runs, what it leaves on the ground and what follows it. */
export class AnimTypeClass extends ObjectTypeClass {
  /** It runs equally fast at each game speed. */
  IsNormalized: boolean = false
  /** It is sorted among the units on the ground, such as fire. */
  IsGroundLayer: boolean = false
  IsTranslucent: boolean = false
  /** It is drawn with the white translucent table. */
  IsWhiteTrans: boolean = false
  /** The jet of a flame thrower, which leaves scorch marks and small fires on its way. */
  IsFlameThrower: boolean = false
  /** It leaves a scorch mark. */
  IsScorcher: boolean = false
  /** It leaves a crater. */
  IsCraterForming: boolean = false
  /** It attaches itself to a unit at the same place. */
  IsSticky: boolean = false
  /** Its picture depends on the theater. */
  IsTheater: boolean = false
  /** AnimType. */
  Type: number = 0
  /** The longer side in pixels. It decides which cells are drawn again. */
  Size: number = 0
  /** The frame of the picture file that covers the most ground. Craters, scorch marks and fires appear with it. With 0 they appear at once. */
  Biggest: number = 0
  /** What an object that it is attached to loses in each tick. */
  Damage: fixed = 0
  /** Ticks for each stage. */
  Delay: number = 0
  /** The first frame in the picture file, which can hold several animations. */
  Start: number = 0
  /** Where a loop starts again, and where all but the last one end. An end of -1 becomes the number of stages. */
  LoopStart: number = 0
  LoopEnd: number = 0
  /** -1 until the first such animation starts. Then it is the number of frames in the picture file. */
  Stages: number = 0
  Loops: number = 0
  /** VocType: what is heard at the start. */
  Sound: number = 0
  /** AnimType: the animation that follows. */
  ChainTo: number = 0

  /** C++ new: null when the heap is full. */
  static New(...args: Parameters<AnimTypeClass['Construct_AnimType']>): AnimTypeClass | null {
    const object = AnimTypes.Allocate()
    if (object === null) return null
    object.Construct_AnimType(...args)
    return object
  }

  /** C++ delete. The destructor does nothing. */
  Delete(): void {
    AnimTypes.Free(this)
  }

  Construct_AnimType(
    anim: number, name: string, size: number, biggest: number, istheater: boolean, isnormal: boolean, iswhitetrans: boolean, isscorcher: boolean,
    iscrater: boolean, issticky: boolean, ground: boolean, istrans: boolean, isflame: boolean, damage: fixed, delaytime: number, start: number,
    loopstart: number, loopend: number, stages: number, loops: number, soundid: number, chainto: number,
  ): void {
    this.Construct_ObjectType(RTTI_ANIMTYPE, anim, true, true, false, false, true, true, false, TXT_NONE, name)
    this.IsNormalized = isnormal
    this.IsGroundLayer = ground
    this.IsTranslucent = istrans
    this.IsWhiteTrans = iswhitetrans
    this.IsFlameThrower = isflame
    this.IsScorcher = isscorcher
    this.IsCraterForming = iscrater
    this.IsSticky = issticky
    this.IsTheater = istheater
    this.Type = anim
    this.Size = size
    this.Biggest = biggest
    this.Damage = damage
    this.Delay = delaytime
    this.Start = start
    this.LoopStart = loopstart
    this.LoopEnd = loopend
    this.Stages = stages
    this.Loops = loops
    this.Sound = soundid
    this.ChainTo = chainto
  }

  static Init_Heap(): void {
    /*
    **	These anim type class objects must be allocated in the exact order that they
    **	are specified in the AnimType enumeration. This is necessary because the heap
    **	allocation block index serves double duty as the type number index.
    */
    for (const args of Types) AnimTypeClass.New(...args)
  }

  /** Fetches the pictures that are the same in all theaters. */
  static override One_Time(): void {
    for (let index = ANIM_FIRST; index < ANIM_COUNT; index++) {
      const anim = AnimTypeClass.As_Reference(index)
      if (!anim.IsTheater) {
        anim.ImageData = Retrieve(`${anim.IniName}.SHP`)
      }
    }
  }

  /** Fetches the pictures that depend on the theater, when it changes. */
  static Init(theater: number): void {
    if (theater !== G.LastTheater) {
      for (let index = ANIM_FIRST; index < ANIM_COUNT; index++) {
        const anim = AnimTypeClass.As_Reference(index)
        if (anim.IsTheater) {
          anim.ImageData = Retrieve(`${anim.IniName}.${Theaters[theater]!.Suffix}`)
        }
      }
    }
  }

  static As_Reference(type: number): AnimTypeClass {
    return AnimTypes.Ptr(type)
  }

  override Create_And_Place(_cell: number, _house?: number): boolean {
    return false
  }

  override Create_One_Of(_house: HouseClass | null): ObjectClass | null {
    return null
  }
}

/** The name by which scenario files know an animation, or an empty one for none. */
export function Anim_Name(anim: number): string {
  if (anim === ANIM_NONE) return ''
  return AnimTypeClass.As_Reference(anim).IniName
}
