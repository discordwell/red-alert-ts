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

// Translated to TypeScript and changed: IDATA.CPP and its header.

import {
  CCINIClass, Cell_Coord, DoInfoStruct, G, HouseClass, HouseTypes, InfantryClass, InfantryTypes, Map, ObjectClass, Retrieve, Rule, TechnoTypeClass,
  RemapCiv2, RemapCiv4, RemapCiv5, RemapCiv6, RemapCiv7, RemapCiv8, RemapCiv9, RemapCiv10, DIR_E, HOUSE_NONE, REFRESH_EOL, REMAP_NORMAL,
  RTTI_INFANTRYTYPE, SPEED_FOOT,
  INFANTRY_C1, INFANTRY_C2, INFANTRY_C3, INFANTRY_C4, INFANTRY_C5, INFANTRY_C6, INFANTRY_C7, INFANTRY_C8, INFANTRY_C9, INFANTRY_C10, INFANTRY_CHAN,
  INFANTRY_COUNT, INFANTRY_DELPHI, INFANTRY_DOG, INFANTRY_E1, INFANTRY_E2, INFANTRY_E3, INFANTRY_E4, INFANTRY_EINSTEIN, INFANTRY_FIRST,
  INFANTRY_GENERAL, INFANTRY_MECHANIC, INFANTRY_MEDIC, INFANTRY_NONE, INFANTRY_RENOVATOR, INFANTRY_SHOCK, INFANTRY_SPY, INFANTRY_TANYA,
  INFANTRY_THIEF,
  PIP_CIVILIAN, PIP_COMMANDO, PIP_ENGINEER, PIP_FULL,
  TXT_C1, TXT_C2, TXT_C3, TXT_C4, TXT_C5, TXT_C6, TXT_C7, TXT_C8, TXT_C9, TXT_C10, TXT_CHAN, TXT_CIVILIAN, TXT_DELPHI, TXT_E1, TXT_E2, TXT_E3,
  TXT_E4, TXT_E6, TXT_E7, TXT_E8, TXT_EINSTEIN, TXT_GENERAL, TXT_GUARD_DOG, TXT_MECHANIC, TXT_MEDIC, TXT_SHOCKTROOPER, TXT_THIEF,
  type Ref,
} from './all.ts'

/** The frames of each action, in the order of DoType: the first frame, the number of frames, and the frames from one facing to the next. */
function Do_Controls(rows: readonly (readonly [number, number, number])[]): readonly DoInfoStruct[] {
  return rows.map(([Frame, Count, Jump]) => ({ Frame, Count, Jump }))
}

const DogDoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [0, 1, 1], // DO_STAND_GUARD
  [0, 1, 1], // DO_PRONE
  [8, 6, 6], // DO_WALK
  [104, 14, 14], // DO_FIRE_WEAPON
  [0, 0, 0], // DO_LIE_DOWN
  [56, 6, 6], // DO_CRAWL
  [0, 0, 0], // DO_GET_UP
  [104, 14, 14], // DO_FIRE_PRONE
  [216, 18, 0], // DO_IDLE1
  [216, 18, 0], // DO_IDLE2
  [235, 7, 0], // DO_GUN_DEATH
  [242, 9, 0], // DO_EXPLOSION_DEATH
  [242, 9, 0], // DO_EXPLOSION2_DEATH
  [242, 9, 0], // DO_GRENADE_DEATH
  [251, 14, 0], // DO_FIRE_DEATH
  [0, 1, 0], // DO_GESTURE1
  [0, 1, 0], // DO_SALUTE1
  [0, 1, 0], // DO_GESTURE2
  [0, 1, 0], // DO_SALUTE2
  [106, 12, 14], // DO_DOG_MAUL
])

const E1DoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [8, 1, 1], // DO_STAND_GUARD
  [192, 1, 8], // DO_PRONE
  [16, 6, 6], // DO_WALK
  [64, 8, 8], // DO_FIRE_WEAPON
  [128, 2, 2], // DO_LIE_DOWN
  [144, 4, 4], // DO_CRAWL
  [176, 2, 2], // DO_GET_UP
  [192, 6, 8], // DO_FIRE_PRONE
  [256, 16, 0], // DO_IDLE1
  [272, 16, 0], // DO_IDLE2
  [382 - 94, 8, 0], // DO_GUN_DEATH
  [398 - 94, 8, 0], // DO_EXPLOSION_DEATH
  [398 - 94, 8, 0], // DO_EXPLOSION2_DEATH
  [406 - 94, 12, 0], // DO_GRENADE_DEATH
  [418 - 94, 18, 0], // DO_FIRE_DEATH
  [436 - 94, 3, 3], // DO_GESTURE1
  [460 - 94, 3, 3], // DO_SALUTE1
  [484 - 94, 3, 3], // DO_GESTURE2
  [508 - 94, 3, 3], // DO_SALUTE2
  [0, 0, 0], // DO_DOG_MAUL
])

const E2DoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [8, 1, 1], // DO_STAND_GUARD
  [288, 1, 12], // DO_PRONE
  [16, 6, 6], // DO_WALK
  [64, 20, 20], // DO_FIRE_WEAPON
  [224, 2, 2], // DO_LIE_DOWN
  [240, 4, 4], // DO_CRAWL
  [272, 2, 2], // DO_GET_UP
  [288, 8, 12], // DO_FIRE_PRONE
  [384, 16, 0], // DO_IDLE1
  [400, 16, 0], // DO_IDLE2
  [510 - 94, 8, 0], // DO_GUN_DEATH
  [526 - 94, 8, 0], // DO_EXPLOSION_DEATH
  [526 - 94, 8, 0], // DO_EXPLOSION2_DEATH
  [534 - 94, 12, 0], // DO_GRENADE_DEATH
  [546 - 94, 18, 0], // DO_FIRE_DEATH
  [564 - 94, 3, 3], // DO_GESTURE1
  [588 - 94, 3, 3], // DO_SALUTE1
  [612 - 94, 3, 3], // DO_GESTURE2
  [636 - 94, 3, 3], // DO_SALUTE2
  [0, 0, 0], // DO_DOG_MAUL
])

const E3DoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [8, 1, 1], // DO_STAND_GUARD
  [192, 1, 10], // DO_PRONE
  [16, 6, 6], // DO_WALK
  [64, 8, 8], // DO_FIRE_WEAPON
  [128, 2, 2], // DO_LIE_DOWN
  [144, 4, 4], // DO_CRAWL
  [176, 2, 2], // DO_GET_UP
  [192, 10, 10], // DO_FIRE_PRONE
  [272, 16, 0], // DO_IDLE1
  [288, 16, 0], // DO_IDLE2
  [398 - 94, 8, 0], // DO_GUN_DEATH
  [414 - 94, 8, 0], // DO_EXPLOSION_DEATH
  [414 - 94, 8, 0], // DO_EXPLOSION2_DEATH
  [422 - 94, 12, 0], // DO_GRENADE_DEATH
  [434 - 94, 18, 0], // DO_FIRE_DEATH
  [452 - 94, 3, 3], // DO_GESTURE1
  [476 - 94, 3, 3], // DO_SALUTE1
  [500 - 94, 3, 3], // DO_GESTURE2
  [524 - 94, 3, 3], // DO_SALUTE2
  [0, 0, 0], // DO_DOG_MAUL
])

const E4DoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [8, 1, 1], // DO_STAND_GUARD
  [256, 1, 16], // DO_PRONE
  [16, 6, 6], // DO_WALK
  [64, 16, 16], // DO_FIRE_WEAPON
  [192, 2, 2], // DO_LIE_DOWN
  [208, 4, 4], // DO_CRAWL
  [240, 2, 2], // DO_GET_UP
  [256, 16, 16], // DO_FIRE_PRONE
  [384, 16, 0], // DO_IDLE1
  [400, 16, 0], // DO_IDLE2
  [510 - 94, 8, 0], // DO_GUN_DEATH
  [526 - 94, 8, 0], // DO_EXPLOSION_DEATH
  [526 - 94, 8, 0], // DO_EXPLOSION2_DEATH
  [534 - 94, 12, 0], // DO_GRENADE_DEATH
  [546 - 94, 18, 0], // DO_FIRE_DEATH
  [564 - 94, 3, 3], // DO_GESTURE1
  [588 - 94, 3, 3], // DO_SALUTE1
  [612 - 94, 3, 3], // DO_GESTURE2
  [636 - 94, 3, 3], // DO_SALUTE2
  [0, 0, 0], // DO_DOG_MAUL
])

const E6DoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [8, 1, 1], // DO_STAND_GUARD
  [82, 1, 4], // DO_PRONE
  [16, 6, 6], // DO_WALK
  [0, 0, 0], // DO_FIRE_WEAPON
  [67, 2, 2], // DO_LIE_DOWN
  [82, 4, 4], // DO_CRAWL
  [114, 2, 2], // DO_GET_UP
  [0, 0, 0], // DO_FIRE_PRONE
  [130, 16, 0], // DO_IDLE1
  [130, 16, 0], // DO_IDLE2
  [146, 8, 0], // DO_GUN_DEATH
  [154, 8, 0], // DO_EXPLOSION_DEATH
  [162, 8, 0], // DO_EXPLOSION2_DEATH
  [162, 12, 0], // DO_GRENADE_DEATH
  [182, 18, 0], // DO_FIRE_DEATH
  [200, 3, 3], // DO_GESTURE1
  [224, 3, 3], // DO_SALUTE1
  [200, 3, 3], // DO_GESTURE2
  [224, 3, 3], // DO_SALUTE2
  [0, 0, 0], // DO_DOG_MAUL
])

const E7DoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [0, 1, 1], // DO_STAND_GUARD
  [128, 1, 4], // DO_PRONE
  [8, 6, 6], // DO_WALK
  [56, 7, 7], // DO_FIRE_WEAPON
  [113, 2, 2], // DO_LIE_DOWN
  [128, 4, 4], // DO_CRAWL
  [161, 2, 2], // DO_GET_UP
  [176, 7, 7], // DO_FIRE_PRONE
  [232, 17, 0], // DO_IDLE1
  [249, 13, 0], // DO_IDLE2
  [262, 8, 0], // DO_GUN_DEATH
  [270, 8, 0], // DO_EXPLOSION_DEATH
  [278, 8, 0], // DO_EXPLOSION2_DEATH
  [286, 12, 0], // DO_GRENADE_DEATH
  [298, 18, 0], // DO_FIRE_DEATH
  [0, 1, 0], // DO_GESTURE1
  [0, 1, 0], // DO_SALUTE1
  [0, 1, 0], // DO_GESTURE2
  [0, 1, 0], // DO_SALUTE2
  [0, 0, 0], // DO_DOG_MAUL
])

const SpyDoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [8, 1, 1], // DO_STAND_GUARD
  [144, 1, 4], // DO_PRONE
  [16, 6, 6], // DO_WALK
  [64, 8, 8], // DO_FIRE_WEAPON
  [128, 2, 2], // DO_LIE_DOWN
  [144, 4, 4], // DO_CRAWL
  [176, 2, 2], // DO_GET_UP
  [192, 8, 8], // DO_FIRE_PRONE
  [256, 14, 0], // DO_IDLE1
  [270, 18, 0], // DO_IDLE2
  [288, 8, 0], // DO_GUN_DEATH
  [296, 8, 0], // DO_EXPLOSION_DEATH
  [304, 8, 0], // DO_EXPLOSION2_DEATH
  [312, 12, 0], // DO_GRENADE_DEATH
  [324, 18, 0], // DO_FIRE_DEATH
  [0, 1, 0], // DO_GESTURE1
  [0, 1, 0], // DO_SALUTE1
  [0, 1, 0], // DO_GESTURE2
  [0, 1, 0], // DO_SALUTE2
  [0, 0, 0], // DO_DOG_MAUL
])

const E9DoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [8, 1, 1], // DO_STAND_GUARD
  [72, 1, 4], // DO_PRONE
  [8, 6, 6], // DO_WALK
  [0, 0, 0], // DO_FIRE_WEAPON
  [56, 2, 2], // DO_LIE_DOWN
  [72, 4, 4], // DO_CRAWL
  [108, 2, 2], // DO_GET_UP
  [0, 0, 0], // DO_FIRE_PRONE
  [120, 19, 0], // DO_IDLE1
  [120, 19, 0], // DO_IDLE2
  [139, 8, 0], // DO_GUN_DEATH
  [147, 8, 0], // DO_EXPLOSION_DEATH
  [155, 8, 0], // DO_EXPLOSION2_DEATH
  [163, 12, 0], // DO_GRENADE_DEATH
  [175, 18, 0], // DO_FIRE_DEATH
  [0, 1, 0], // DO_GESTURE1
  [0, 1, 0], // DO_SALUTE1
  [0, 1, 0], // DO_GESTURE2
  [0, 1, 0], // DO_SALUTE2
  [0, 0, 0], // DO_DOG_MAUL
])

const MedicDoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [0, 1, 1], // DO_STAND_GUARD
  [130, 1, 4], // DO_PRONE
  [8, 6, 6], // DO_WALK
  [56, 28, 0], // DO_FIRE_WEAPON
  [114, 2, 2], // DO_LIE_DOWN
  [130, 4, 4], // DO_CRAWL
  [162, 2, 2], // DO_GET_UP
  [56, 28, 0], // DO_FIRE_PRONE
  [178, 15, 0], // DO_IDLE1
  [178, 15, 0], // DO_IDLE2
  [193, 8, 0], // DO_GUN_DEATH
  [210, 8, 0], // DO_EXPLOSION_DEATH
  [202, 8, 0], // DO_EXPLOSION2_DEATH
  [217, 12, 0], // DO_GRENADE_DEATH
  [229, 18, 0], // DO_FIRE_DEATH
  [0, 1, 0], // DO_GESTURE1
  [0, 1, 0], // DO_SALUTE1
  [0, 1, 0], // DO_GESTURE2
  [0, 1, 0], // DO_SALUTE2
  [0, 0, 0], // DO_DOG_MAUL
])

const GeneralDoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [0, 1, 1], // DO_STAND_GUARD
  [104, 1, 4], // DO_PRONE
  [8, 6, 6], // DO_WALK
  [56, 4, 4], // DO_FIRE_WEAPON
  [88, 2, 2], // DO_LIE_DOWN
  [104, 4, 4], // DO_CRAWL
  [136, 2, 2], // DO_GET_UP
  [152, 4, 4], // DO_FIRE_PRONE
  [184, 26, 0], // DO_IDLE1
  [184, 26, 0], // DO_IDLE2
  [210, 8, 0], // DO_GUN_DEATH
  [226, 8, 0], // DO_EXPLOSION_DEATH
  [218, 8, 0], // DO_EXPLOSION2_DEATH
  [234, 12, 0], // DO_GRENADE_DEATH
  [246, 18, 0], // DO_FIRE_DEATH
  [0, 1, 0], // DO_GESTURE1
  [0, 1, 0], // DO_SALUTE1
  [0, 1, 0], // DO_GESTURE2
  [0, 1, 0], // DO_SALUTE2
  [0, 0, 0], // DO_DOG_MAUL
])

const CivilianDoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [0, 1, 1], // DO_STAND_GUARD
  [0, 1, 1], // DO_PRONE
  [56, 6, 6], // DO_WALK
  [205 - 85, 4, 4], // DO_FIRE_WEAPON
  [0, 1, 1], // DO_LIE_DOWN
  [8, 6, 6], // DO_CRAWL
  [0, 1, 1], // DO_GET_UP
  [205 - 85, 4, 4], // DO_FIRE_PRONE
  [189 - 85, 10, 0], // DO_IDLE1
  [199 - 85, 6, 0], // DO_IDLE2
  [152, 8, 0], // DO_GUN_DEATH
  [160, 8, 0], // DO_EXPLOSION_DEATH
  [160, 8, 0], // DO_EXPLOSION2_DEATH
  [168, 12, 0], // DO_GRENADE_DEATH
  [180, 18, 0], // DO_FIRE_DEATH
  [0, 1, 0], // DO_GESTURE1
  [0, 1, 0], // DO_SALUTE1
  [0, 1, 0], // DO_GESTURE2
  [0, 1, 0], // DO_SALUTE2
  [0, 0, 0], // DO_DOG_MAUL
])

const EinsteinDoControls = Do_Controls([
  [0, 1, 1], // DO_STAND_READY
  [0, 1, 1], // DO_STAND_GUARD
  [0, 1, 1], // DO_PRONE
  [56, 6, 6], // DO_WALK
  [205 - 92, 4, 4], // DO_FIRE_WEAPON
  [0, 1, 1], // DO_LIE_DOWN
  [8, 6, 6], // DO_CRAWL
  [0, 1, 1], // DO_GET_UP
  [0, 0, 0], // DO_FIRE_PRONE
  [104, 16, 0], // DO_IDLE1
  [104, 16, 0], // DO_IDLE2
  [212 - 92, 8, 0], // DO_GUN_DEATH
  [220 - 92, 8, 0], // DO_EXPLOSION_DEATH
  [228 - 92, 12, 0], // DO_EXPLOSION2_DEATH
  [228 - 92, 12, 0], // DO_GRENADE_DEATH
  [240 - 92, 17, 0], // DO_FIRE_DEATH
  [0, 1, 0], // DO_GESTURE1
  [0, 1, 0], // DO_SALUTE1
  [0, 1, 0], // DO_GESTURE2
  [0, 1, 0], // DO_SALUTE2
  [0, 0, 0], // DO_DOG_MAUL
])

const _list: readonly number[] = [0, REFRESH_EOL]

export class InfantryTypeClass extends TechnoTypeClass {
  IsFemale: boolean = false
  IsCrawling: boolean = false
  IsCapture: boolean = false
  IsFraidyCat: boolean = false
  IsCivilian: boolean = false
  IsBomber: boolean = false
  IsDog: boolean = false
  IsRemapOverride: boolean = false
  Type: number = 0
  Pip: number = 0
  DoControls: readonly DoInfoStruct[] = []
  FireLaunch: number = 0
  ProneLaunch: number = 0
  OverrideRemap: unknown = null // const unsigned char *

  /** C++ new: null when the heap is full. */
  static New(
    type: number, name: number, ininame: string, verticaloffset: number, primaryoffset: number, is_female: boolean, is_crawling: boolean, is_civilian: boolean,
    is_remap_override: boolean, is_nominal: boolean, is_theater: boolean, pip: number, control: readonly DoInfoStruct[], firelaunch: number, pronelaunch: number,
    override_remap: unknown,
  ): InfantryTypeClass | null {
    const object = InfantryTypes.Allocate()
    if (object === null) return null
    object.Construct_InfantryType(
      type, name, ininame, verticaloffset, primaryoffset, is_female, is_crawling, is_civilian, is_remap_override, is_nominal, is_theater, pip, control, firelaunch,
      pronelaunch, override_remap,
    )
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_InfantryType()
    InfantryTypes.Free(this)
  }

  Construct_InfantryType(
    type: number, name: number, ininame: string, verticaloffset: number, primaryoffset: number, is_female: boolean, is_crawling: boolean, is_civilian: boolean,
    is_remap_override: boolean, is_nominal: boolean, is_theater: boolean, pip: number, control: readonly DoInfoStruct[], firelaunch: number, pronelaunch: number,
    override_remap: unknown,
  ): void {
    this.Construct_TechnoType(
      RTTI_INFANTRYTYPE,
      type,
      name,
      ininame,
      REMAP_NORMAL,
      verticaloffset,
      primaryoffset,
      0x0000, // primarylateral
      0x0000, // secondaryoffset
      0x0000, // secondarylateral
      is_nominal,
      true, // is_stealthy
      true, // is_selectable
      true, // is_legal_target
      false, // is_insignificant
      false, // is_immune
      is_theater,
      false, // is_turret_equipped
      true, // is_remappable
      true, // is_footprint
      8, // rotation
      SPEED_FOOT,
    )
    this.IsFemale = is_female
    this.IsCrawling = is_crawling
    this.IsCapture = false
    this.IsFraidyCat = false
    this.IsCivilian = is_civilian
    this.IsBomber = false
    this.IsDog = false
    this.IsRemapOverride = is_remap_override
    this.Type = type
    this.Pip = pip
    this.DoControls = control
    this.FireLaunch = firelaunch
    this.ProneLaunch = pronelaunch
    this.OverrideRemap = override_remap

    // Forced infantry overrides from the default.
    this.IsCrushable = true
    this.IsScanner = true
    this.IsRepairable = false
    this.IsCrew = false
    this.Speed = SPEED_FOOT
  }

  Destruct_InfantryType(): void {
    this.Destruct_TechnoType()
  }

  /** The types in the order of InfantryType, since the place in the heap is the number of the type. */
  static Init_Heap(): void {
    // type, name, ininame, verticaloffset, primaryoffset, is_female, is_crawling, is_civilian, is_remap_override, is_nominal, is_theater, pip, control,
    // firelaunch, pronelaunch, override_remap
    InfantryTypeClass.New(INFANTRY_E1, TXT_E1, 'E1', 0x0035, 0x0010, false, true, false, false, false, false, PIP_FULL, E1DoControls, 2, 2, null)
    InfantryTypeClass.New(INFANTRY_E2, TXT_E2, 'E2', 0x0035, 0x0010, false, true, false, false, false, false, PIP_FULL, E2DoControls, 14, 6, null)
    InfantryTypeClass.New(INFANTRY_E3, TXT_E3, 'E3', 0x0035, 0x0010, false, true, false, false, false, false, PIP_FULL, E3DoControls, 3, 3, null)
    InfantryTypeClass.New(INFANTRY_E4, TXT_E4, 'E4', 0x0035, 0x0010, false, true, false, false, false, false, PIP_FULL, E4DoControls, 2, 0, null)
    InfantryTypeClass.New(INFANTRY_RENOVATOR, TXT_E6, 'E6', 0x0035, 0x0010, false, false, false, false, false, false, PIP_ENGINEER, E6DoControls, 3, 3, null)
    InfantryTypeClass.New(INFANTRY_TANYA, TXT_E7, 'E7', 0x0035, 0x0010, false, true, false, false, false, false, PIP_COMMANDO, E7DoControls, 2, 2, null)
    InfantryTypeClass.New(INFANTRY_SPY, TXT_E8, 'SPY', 0x0035, 0x0010, false, false, false, false, false, false, PIP_ENGINEER, SpyDoControls, 3, 3, null)
    InfantryTypeClass.New(INFANTRY_THIEF, TXT_THIEF, 'THF', 0x0035, 0x0010, false, false, false, false, false, false, PIP_ENGINEER, E9DoControls, 3, 3, null)
    InfantryTypeClass.New(INFANTRY_MEDIC, TXT_MEDIC, 'MEDI', 0x0035, 0x0010, false, true, false, false, false, false, PIP_ENGINEER, MedicDoControls, 25, 25, null)
    InfantryTypeClass.New(INFANTRY_GENERAL, TXT_GENERAL, 'GNRL', 0x0035, 0x0010, false, true, false, false, false, false, PIP_ENGINEER, GeneralDoControls, 2, 2, null)
    InfantryTypeClass.New(INFANTRY_DOG, TXT_GUARD_DOG, 'DOG', 0x0015, 0x0010, false, false, false, false, false, false, PIP_FULL, DogDoControls, 1, 1, null)
    InfantryTypeClass.New(INFANTRY_C1, TXT_C1, 'C1', 0x0035, 0x0010, false, false, true, false, true, false, PIP_CIVILIAN, CivilianDoControls, 2, 0, null)
    InfantryTypeClass.New(INFANTRY_C2, TXT_C2, 'C2', 0x0035, 0x0010, false, false, true, true, true, false, PIP_CIVILIAN, CivilianDoControls, 2, 0, RemapCiv2)
    InfantryTypeClass.New(INFANTRY_C3, TXT_C3, 'C3', 0x0035, 0x0010, true, false, true, false, true, false, PIP_CIVILIAN, CivilianDoControls, 2, 0, null)
    InfantryTypeClass.New(INFANTRY_C4, TXT_C4, 'C4', 0x0035, 0x0010, true, false, true, true, true, false, PIP_CIVILIAN, CivilianDoControls, 2, 0, RemapCiv4)
    InfantryTypeClass.New(INFANTRY_C5, TXT_C5, 'C5', 0x0035, 0x0010, false, false, true, true, true, false, PIP_CIVILIAN, CivilianDoControls, 2, 0, RemapCiv5)
    InfantryTypeClass.New(INFANTRY_C6, TXT_C6, 'C6', 0x0035, 0x0010, false, false, true, true, true, false, PIP_CIVILIAN, CivilianDoControls, 2, 0, RemapCiv6)
    InfantryTypeClass.New(INFANTRY_C7, TXT_C7, 'C7', 0x0035, 0x0010, false, false, true, true, true, false, PIP_CIVILIAN, CivilianDoControls, 2, 0, RemapCiv7)
    InfantryTypeClass.New(INFANTRY_C8, TXT_C8, 'C8', 0x0035, 0x0010, false, false, true, true, true, false, PIP_CIVILIAN, CivilianDoControls, 2, 0, RemapCiv8)
    InfantryTypeClass.New(INFANTRY_C9, TXT_C9, 'C9', 0x0035, 0x0010, false, false, true, true, true, false, PIP_CIVILIAN, CivilianDoControls, 2, 0, RemapCiv9)
    InfantryTypeClass.New(INFANTRY_C10, TXT_C10, 'C10', 0x0035, 0x0010, false, false, true, true, true, false, PIP_ENGINEER, CivilianDoControls, 2, 0, RemapCiv10)
    InfantryTypeClass.New(INFANTRY_EINSTEIN, TXT_EINSTEIN, 'EINSTEIN', 0x0035, 0x0010, false, false, true, false, true, false, PIP_ENGINEER, EinsteinDoControls, 0, 0, null)
    InfantryTypeClass.New(INFANTRY_DELPHI, TXT_DELPHI, 'DELPHI', 0x0035, 0x0010, false, false, true, false, true, false, PIP_ENGINEER, CivilianDoControls, 2, 0, null)
    InfantryTypeClass.New(INFANTRY_CHAN, TXT_CHAN, 'CHAN', 0x0035, 0x0010, false, false, true, false, true, false, PIP_ENGINEER, EinsteinDoControls, 2, 0, null)
    InfantryTypeClass.New(INFANTRY_SHOCK, TXT_SHOCKTROOPER, 'SHOK', 0x0035, 0x0010, false, true, false, false, false, false, PIP_FULL, E4DoControls, 2, 0, null)
    InfantryTypeClass.New(INFANTRY_MECHANIC, TXT_MECHANIC, 'MECH', 0x0035, 0x0010, false, true, false, false, false, false, PIP_ENGINEER, MedicDoControls, 25, 25, null)
  }

  override Create_One_Of(house: HouseClass | null): ObjectClass | null {
    return InfantryClass.New(this.Type, HouseTypes.Raw_Ptr(house!.Class).House)
  }

  override Create_And_Place(cell: number, house: number = HOUSE_NONE): boolean {
    const i = InfantryClass.New(this.Type, house)
    if (i !== null) {
      const coord = Map.Array[cell]!.Closest_Free_Spot(Cell_Coord(cell))
      if (coord !== 0) {
        return i.Unlimbo(coord, DIR_E)
      } else {
        i.Delete()
      }
    }
    return false
  }

  override Occupy_List(_placement: boolean = false): readonly number[] {
    return _list
  }

  static From_Name(name: string | null): number {
    if (name !== null) {
      for (let classid = INFANTRY_FIRST; classid < INFANTRY_COUNT; classid++) {
        if (InfantryTypeClass.As_Reference(classid).IniName.toLowerCase() === name.toLowerCase()) {
          return classid
        }
      }
    }
    return INFANTRY_NONE
  }

  static override One_Time(): void {
    for (let index = INFANTRY_FIRST; index < INFANTRY_COUNT; index++) {
      const uclass = InfantryTypeClass.As_Reference(index)

      // Generic shape for all houses load method.
      uclass.ImageData = Retrieve(`${uclass.Graphic_Name()}.SHP`)

      // The small build image icon sized shapes are always generic.
      uclass.CameoData = Retrieve(`${uclass.Graphic_Name().slice(0, 4)}ICON.SHP`)
    }
  }

  override Full_Name(): number {
    if (G.Debug_Map || !this.IsNominal || Rule.IsNamed || this.Type === INFANTRY_C10 || this.Type === INFANTRY_DELPHI || this.Type === INFANTRY_EINSTEIN) {
      return super.Full_Name()
    }
    return TXT_CIVILIAN
  }

  static As_Reference(type: number): InfantryTypeClass {
    return InfantryTypes.Ptr(type)
  }

  static Init(_theater: number): void {}

  override Read_INI(ini: CCINIClass): boolean {
    if (super.Read_INI(ini)) {
      this.IsFraidyCat = ini.Get_Bool(this.Name(), 'Fraidycat', this.IsFraidyCat)
      this.IsCapture = ini.Get_Bool(this.Name(), 'Infiltrate', this.IsCapture)
      this.IsBomber = ini.Get_Bool(this.Name(), 'C4', this.IsBomber)
      this.IsDog = ini.Get_Bool(this.Name(), 'IsCanine', this.IsDog)
      if (this.IsBomber) this.IsCapture = true
      if (this.IsDog) this.IsLeader = false
      return true
    }
    return false
  }

  override Dimensions(width: Ref<number>, height: Ref<number>): void {
    width.Value = 14
    height.Value = 20
  }
}
