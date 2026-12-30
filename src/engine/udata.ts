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

// Translated to TypeScript and changed: UDATA.CPP, and UnitTypeClass of TYPE.H.

import {
  ANIM_ANT_DEATH, ANIM_ART_EXP1, ANIM_FBALL1, ANIM_FRAG1, DIR_MAX, DIR_N, MISSION_GUARD, MISSION_HARVEST, MISSION_HUNT, MZONE_CRUSHER, REMAP_ALTERNATE,
  REMAP_NORMAL, RTTI_UNITTYPE, SPEED_TRACK, SPEED_WHEEL, TXT_APC, TXT_ARTY, TXT_CHRONOTANK, TXT_DEMOTRUCK, TXT_HARVESTER, TXT_HTANK, TXT_JEEP, TXT_LTANK,
  TXT_MAD, TXT_MCV, TXT_MGG, TXT_MINE_LAYER, TXT_MRJ, TXT_MTANK, TXT_MTANK2, TXT_NONE, TXT_PHASETRANSPORT, TXT_TESLATANK, TXT_TRUCK, TXT_V2_LAUNCHER,
  UNIT_ANT1, UNIT_ANT2, UNIT_ANT3, UNIT_APC, UNIT_ARTY, UNIT_CHRONOTANK, UNIT_COUNT, UNIT_DEMOTRUCK, UNIT_FIRST, UNIT_HARVESTER, UNIT_HTANK, UNIT_JEEP,
  UNIT_LTANK, UNIT_MAD, UNIT_MCV, UNIT_MGG, UNIT_MINELAYER, UNIT_MRJ, UNIT_MTANK, UNIT_MTANK2, UNIT_NONE, UNIT_PHASE, UNIT_TESLATANK, UNIT_TRUCK,
  UNIT_V2_LAUNCHER,
  CCINIClass, Cell_Coord, Dir_To_32, HouseClass, HouseTypes, ObjectClass, Random_Pick, TechnoTypeClass, UnitClass, UnitTypes,
  type AnimType, type MissionType, type Ref, type RemapType, type UnitType,
} from './all.ts'
import { Get_Build_Frame_Height, Get_Build_Frame_Width } from '../formats/keyframe.ts'
import { MixFileClass } from '../formats/mixfile.ts'

/*
**	The unit types, in the order of the parameters of Construct_UnitType. The rows:
**	  type, name, ininame, explosion, remap;
**	  vertical offset, then the primary and the secondary weapon along the turret and beside it;
**	  goodie, nominal, crusher, harvest, stealthy, insignificant, turret, radar, fire anim, lock turret, gigundo, animating, jammer, gapper;
**	  rotation stages, turret offset, order.
*/
type UnitTypeParameters = Readonly<Parameters<UnitTypeClass['Construct_UnitType']>>

// V2 rocket launcher
const UnitV2Launcher: UnitTypeParameters = [
  UNIT_V2_LAUNCHER, TXT_V2_LAUNCHER, 'V2RL', ANIM_FRAG1, REMAP_NORMAL,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  true, false, true, false, false, false, false, false, false, false, true, false, false, false,
  32, 0, MISSION_HUNT,
]

// Light tank
const UnitLTank: UnitTypeParameters = [
  UNIT_LTANK, TXT_LTANK, '1TNK', ANIM_FRAG1, REMAP_NORMAL,
  0x0020, 0x00C0, 0x0000, 0x0000, 0x0000,
  true, false, true, false, false, false, true, false, false, false, false, false, false, false,
  32, 0, MISSION_HUNT,
]

// Heavy tank
const UnitMTank: UnitTypeParameters = [
  UNIT_MTANK, TXT_MTANK, '3TNK', ANIM_FRAG1, REMAP_NORMAL,
  0x0040, 0x0080, 0x0018, 0x0080, 0x0018,
  true, false, true, false, false, false, true, false, false, false, true, false, false, false,
  32, 0, MISSION_HUNT,
]

// Medium tank
const UnitMTank2: UnitTypeParameters = [
  UNIT_MTANK2, TXT_MTANK2, '2TNK', ANIM_FRAG1, REMAP_NORMAL,
  0x0030, 0x00C0, 0x0000, 0x00C0, 0x0000,
  true, false, true, false, false, false, true, false, false, false, true, false, false, false,
  32, 0, MISSION_HUNT,
]

// Mastadon tank
const UnitHTank: UnitTypeParameters = [
  UNIT_HTANK, TXT_HTANK, '4TNK', ANIM_ART_EXP1, REMAP_NORMAL,
  0x0020, 0x00C0, 0x0028, 0x0008, 0x0040,
  true, false, true, false, false, false, true, false, false, false, true, false, false, false,
  32, 0, MISSION_HUNT,
]

// Mobile Radar Jammer
const UnitMRJammer: UnitTypeParameters = [
  UNIT_MRJ, TXT_MRJ, 'MRJ', ANIM_FRAG1, REMAP_NORMAL,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, false, true, false, true, false, false, true, false, false, false, false, true, false,
  32, 0, MISSION_HUNT,
]

// Mobile Gap Generator
const UnitMGG: UnitTypeParameters = [
  UNIT_MGG, TXT_MGG, 'MGG', ANIM_FRAG1, REMAP_NORMAL,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, false, true, false, false, false, false, true, false, false, true, false, false, true,
  32, 0, MISSION_HUNT,
]

// Artillery
const UnitArty: UnitTypeParameters = [
  UNIT_ARTY, TXT_ARTY, 'ARTY', ANIM_ART_EXP1, REMAP_NORMAL,
  0x0040, 0x0060, 0x0000, 0x0000, 0x0000,
  true, false, false, false, false, false, false, false, false, false, false, false, false, false,
  32, 0, MISSION_HUNT,
]

// Harvester
const UnitHarvester: UnitTypeParameters = [
  UNIT_HARVESTER, TXT_HARVESTER, 'HARV', ANIM_FBALL1, REMAP_ALTERNATE,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  true, true, true, true, false, false, false, false, false, false, true, false, false, false,
  32, 0, MISSION_HARVEST,
]

// Mobile construction vehicle
const UnitMCV: UnitTypeParameters = [
  UNIT_MCV, TXT_MCV, 'MCV', ANIM_FBALL1, REMAP_ALTERNATE,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  true, false, true, false, false, false, false, false, false, false, true, false, false, false,
  32, 0, MISSION_HUNT,
]

// Jeep (hummer)
const UnitJeep: UnitTypeParameters = [
  UNIT_JEEP, TXT_JEEP, 'JEEP', ANIM_FRAG1, REMAP_NORMAL,
  0x0030, 0x0030, 0x0000, 0x0030, 0x0000,
  true, false, false, false, false, false, true, false, false, false, false, false, false, false,
  32, 0, MISSION_HUNT,
]

// Armored personnel carrier
const UnitAPC: UnitTypeParameters = [
  UNIT_APC, TXT_APC, 'APC', ANIM_FRAG1, REMAP_NORMAL,
  0x0030, 0x0030, 0x0000, 0x0030, 0x0000,
  true, false, true, false, false, false, false, false, false, false, false, false, false, false,
  32, 0, MISSION_HUNT,
]

// Mine laying truck
const UnitMineLayer: UnitTypeParameters = [
  UNIT_MINELAYER, TXT_MINE_LAYER, 'MNLY', ANIM_FRAG1, REMAP_NORMAL,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  true, false, true, false, false, false, false, false, false, false, false, false, false, false,
  32, 0, MISSION_HUNT,
]

// Convoy Truck
const UnitConvoyTruck: UnitTypeParameters = [
  UNIT_TRUCK, TXT_TRUCK, 'TRUK', ANIM_FRAG1, REMAP_NORMAL,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, false, false, false, false, false, false, false, false, false, false, false, false, false,
  32, 0, MISSION_GUARD,
]

// Warrior ant
const UnitAnt1: UnitTypeParameters = [
  UNIT_ANT1, TXT_NONE, 'ANT1', ANIM_ANT_DEATH, REMAP_NORMAL,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, true, false, false, false, true, false, false, false, false, true, false, false, false,
  8, 0, MISSION_HUNT,
]

const UnitAnt2: UnitTypeParameters = [
  UNIT_ANT2, TXT_NONE, 'ANT2', ANIM_ANT_DEATH, REMAP_NORMAL,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, true, false, false, false, true, false, false, false, false, true, false, false, false,
  8, 0, MISSION_HUNT,
]

const UnitAnt3: UnitTypeParameters = [
  UNIT_ANT3, TXT_NONE, 'ANT3', ANIM_ANT_DEATH, REMAP_NORMAL,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, true, false, false, false, true, false, false, false, false, true, false, false, false,
  8, 0, MISSION_HUNT,
]

// Chrono Tank
const UnitChrono: UnitTypeParameters = [
  UNIT_CHRONOTANK, TXT_CHRONOTANK, 'CTNK', ANIM_FRAG1, REMAP_NORMAL,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, false, true, false, false, false, false, false, false, false, true, false, false, false,
  32, 0, MISSION_HUNT,
]

// Tesla Tank
const UnitTesla: UnitTypeParameters = [
  UNIT_TESLATANK, TXT_TESLATANK, 'TTNK', ANIM_FRAG1, REMAP_NORMAL,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, false, true, false, true, false, false, true, false, false, true, false, true, false,
  32, 0, MISSION_HUNT,
]

// M.A.D. Tank
const UnitMAD: UnitTypeParameters = [
  UNIT_MAD, TXT_MAD, 'QTNK', ANIM_FRAG1, REMAP_NORMAL,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, false, true, false, false, false, false, false, false, false, true, false, false, false,
  32, 0, MISSION_HUNT,
]

// Demolition Truck
const UnitDemoTruck: UnitTypeParameters = [
  UNIT_DEMOTRUCK, TXT_DEMOTRUCK, 'DTRK', ANIM_FRAG1, REMAP_NORMAL,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, false, false, false, false, false, false, false, false, false, false, false, false, false,
  32, 0, MISSION_GUARD,
]

const UnitPhase: UnitTypeParameters = [
  UNIT_PHASE, TXT_PHASETRANSPORT, 'STNK', ANIM_FRAG1, REMAP_NORMAL,
  0x0030, 0x0030, 0x0000, 0x0030, 0x0000,
  false, false, true, false, false, false, true, false, false, false, true, false, false, false,
  32, 0, MISSION_HUNT,
]

/** By the 32nd of the body's direction: how many pixels the dish of the mobile gap generator lies from the center. */
const _adjust: readonly (readonly [number, number])[] = [
  [1, 2], [-1, 1], [-2, 0], [-3, 0], [-3, 1], [-4, -1], [-4, -1], [-5, -2],
  [-5, -3], [-5, -3], [-3, -3], [-3, -4], [-3, -4], [-3, -5], [-2, -5], [-1, -5],
  [0, -5], [1, -6], [2, -5], [3, -5], [4, -5], [6, -4], [6, -3], [6, -3],
  [6, -3], [5, -1], [5, -1], [4, 0], [3, 0], [2, 0], [2, 1], [1, 2],
]

export class UnitTypeClass extends TechnoTypeClass {
  IsCrateGoodie: boolean = false
  IsCrusher: boolean = false
  IsToHarvest: boolean = false
  IsRadarEquipped: boolean = false
  IsFireAnim: boolean = false
  IsLockTurret: boolean = false
  IsGigundo: boolean = false
  IsAnimating: boolean = false
  IsJammer: boolean = false
  IsGapper: boolean = false
  IsNoFireWhileMoving: boolean = false
  Type: number = 0
  TurretOffset: number = 0
  Mission: number = 0
  Explosion: number = 0
  MaxSize: number = 0

  /*
  **	This is the list of animation stages to use when the harvester
  **	is to dump its load into the refinery. The offsets are based from the
  **	start of the dump animation.
  */
  static readonly Harvester_Dump_List: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 6, 5, 4, 3, 2, 1, 0]
  static readonly Harvester_Load_List: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7, 0]
  static readonly Harvester_Load_Count = 8

  /** C++ new: null when the heap is full. */
  static New(...unit: UnitTypeParameters): UnitTypeClass | null {
    const object = UnitTypes.Allocate()
    if (object === null) return null
    object.Construct_UnitType(...unit)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_UnitType()
    UnitTypes.Free(this)
  }

  Construct_UnitType(
    type: UnitType, name: number, ininame: string, exp: AnimType, remap: RemapType,
    verticaloffset: number, primaryoffset: number, primarylateral: number, secondaryoffset: number, secondarylateral: number,
    is_goodie: boolean, is_nominal: boolean, is_crusher: boolean, is_harvest: boolean, is_stealthy: boolean, is_insignificant: boolean,
    is_turret_equipped: boolean, is_radar_equipped: boolean, is_fire_anim: boolean, is_lock_turret: boolean, is_gigundo: boolean,
    is_animating: boolean, is_jammer: boolean, is_gapper: boolean,
    rotation: number, toffset: number, order: MissionType,
  ): void {
    this.Construct_TechnoType(
      RTTI_UNITTYPE,
      type,
      name,
      ininame,
      remap,
      verticaloffset,
      primaryoffset,
      primarylateral,
      secondaryoffset,
      secondarylateral,
      is_nominal,
      is_stealthy,
      true,
      true,
      is_insignificant,
      false,
      false,
      is_turret_equipped,
      true,
      true,
      rotation,
      SPEED_TRACK,
    )
    this.IsCrateGoodie = is_goodie
    this.IsCrusher = is_crusher
    this.IsToHarvest = is_harvest
    this.IsRadarEquipped = is_radar_equipped
    this.IsFireAnim = is_fire_anim
    this.IsLockTurret = is_lock_turret
    this.IsGigundo = is_gigundo
    this.IsAnimating = is_animating
    this.IsJammer = is_jammer
    this.IsGapper = is_gapper
    this.IsNoFireWhileMoving = false
    this.Type = type
    this.TurretOffset = (toffset << 24) >> 24
    this.Mission = order
    this.Explosion = exp
    this.MaxSize = 0

    /*
    **	Forced unit overrides from the default.
    */
    this.Speed = SPEED_WHEEL
  }

  Destruct_UnitType(): void {
    this.Destruct_TechnoType()
  }

  static Init_Heap(): void {
    /*
    **	These unit type class objects must be allocated in the exact order that they
    **	are specified in the UnitType enumeration. This is necessary because the heap
    **	allocation block index serves double duty as the type number index.
    */
    for (const unit of [
      UnitHTank, UnitMTank, UnitMTank2, UnitLTank, UnitAPC, UnitMineLayer, UnitJeep, UnitHarvester, UnitArty, UnitMRJammer, UnitMGG, UnitMCV, UnitV2Launcher,
      UnitConvoyTruck, UnitAnt1, UnitAnt2, UnitAnt3, UnitChrono, UnitTesla, UnitMAD, UnitDemoTruck, UnitPhase,
    ]) {
      UnitTypeClass.New(...unit)
    }
  }

  static From_Name(name: string | null): UnitType {
    if (name !== null) {
      for (let classid = UNIT_FIRST; classid < UNIT_COUNT; classid++) {
        if (UnitTypeClass.As_Reference(classid).IniName.toLowerCase() === name.toLowerCase()) {
          return classid
        }
      }
    }
    return UNIT_NONE
  }

  static As_Reference(type: UnitType): UnitTypeClass {
    return UnitTypes.Ptr(type)
  }

  static Init(_theater: number): void {}

  static override One_Time(): void {
    for (let index = UNIT_FIRST; index < UNIT_COUNT; index++) {
      const uclass = UnitTypeClass.As_Reference(index)
      let largest = 0

      /*
      **	Fetch the supporting data files for the unit.
      */
      uclass.CameoData = MixFileClass.Retrieve(`${uclass.Graphic_Name()}ICON.SHP`)

      /*
      **	Fetch a pointer to the unit's shape data.
      */
      const ptr = MixFileClass.Retrieve(`${uclass.Graphic_Name()}.SHP`)
      uclass.ImageData = ptr
      if (ptr !== null) {
        largest = Math.max(largest, Get_Build_Frame_Width(ptr))
        largest = Math.max(largest, Get_Build_Frame_Height(ptr))
      }

      uclass.MaxSize = Math.max(largest, 8)
    }

    /*
    **	Load any custom shapes at this time.
    */
    TechnoTypeClass.WakeShapes ??= MixFileClass.Retrieve('WAKE.SHP')
    TechnoTypeClass.TurretShapes ??= MixFileClass.Retrieve('TURR.SHP')
    TechnoTypeClass.SamShapes ??= MixFileClass.Retrieve('SSAM.SHP')
    TechnoTypeClass.MGunShapes ??= MixFileClass.Retrieve('MGUN.SHP')
  }

  override Read_INI(ini: CCINIClass): boolean {
    if (super.Read_INI(ini)) {
      this.IsNoFireWhileMoving = ini.Get_Bool(this.IniName, 'NoMovingFire', this.IsNoFireWhileMoving)
      this.Speed = ini.Get_Bool(this.IniName, 'Tracked', this.Speed === SPEED_TRACK) ? SPEED_TRACK : SPEED_WHEEL

      /*
      **	If this unit can drive over walls, then mark it as recognizing the crusher zone.
      */
      if (this.MZone < MZONE_CRUSHER && this.IsCrusher) {
        this.MZone = MZONE_CRUSHER
      }
      return true
    }
    return false
  }

  override Dimensions(width: Ref<number>, height: Ref<number>): void {
    width.Value = this.MaxSize - ((this.MaxSize / 4) | 0)
    width.Value = Math.min(width.Value, 48)
    height.Value = this.MaxSize - ((this.MaxSize / 4) | 0)
    height.Value = Math.min(height.Value, 48)
  }

  override Create_And_Place(cell: number, house: number): boolean {
    const unit = UnitClass.New(this.Type, house)
    if (unit !== null) {
      return unit.Unlimbo(Cell_Coord(cell), Random_Pick(DIR_N, DIR_MAX))
    }
    return false
  }

  override Create_One_Of(house: HouseClass | null): ObjectClass | null {
    return UnitClass.New(this.Type, HouseTypes.Raw_Ptr(house!.Class).House)
  }

  override Max_Pips(): number {
    if (this.Type === UNIT_HARVESTER) {
      return 7
    }

    if (this.Type === UNIT_MINELAYER) {
      return this.MaxAmmo
    }
    return this.Max_Passengers()
  }

  Turret_Adjust(dir: number, x: Ref<number>, y: Ref<number>): void {
    let index = 0
    switch (this.Type) {
      case UNIT_JEEP:
        y.Value -= 4
        break

      case UNIT_MGG:
        index = Dir_To_32(dir)
        x.Value += _adjust[index]![0]
        y.Value += _adjust[index]![1]
        break

      default:
        break
    }
  }
}
