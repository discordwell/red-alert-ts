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

// Translated to TypeScript and changed: CCINI.CPP and its header, with Get_Fixed and Put_Fixed of INI.CPP.
// INIClass in src/formats/ini.ts does the loading, the saving, the digest and Get_Unique_ID.

import { INIClass } from '../formats/ini.ts'
import {
  ANIM_NONE, Anim_From_Name, Anim_Name, Armor_From_Name, ArmorName, As_ASCII, BULLET_COUNT, BULLET_FIRST, BULLET_NONE, BuildingTypeClass, BulletTypeClass,
  CELL_LEPTON_W, CrateNames, Crate_From_Name, Fixed_From_ASCII, HOUSEF_ALLIES, HOUSEF_SOVIET, HOUSE_COUNT, HOUSE_FIRST, HouseTypeClass, Int_Times_Fixed,
  OverlayTypeClass, Owner_From_Name, STRUCT_COUNT, STRUCT_FIRST, STRUCT_NONE, SourceName, Source_From_Name, TerrainTypeClass, Theaters, Theater_From_Name,
  Theme, TriggerTypeClass, UNIT_NONE, UnitTypeClass, VOC_NONE, VQName, VQ_COUNT, VQ_FIRST, VQ_NONE, Voc_From_Name, Voc_Name, WARHEAD_COUNT, WARHEAD_FIRST,
  WARHEAD_NONE, WEAPON_NONE, WarheadTypeClass, WeaponTypeClass, Weapon_From_Name, fixed,
  type AnimType, type ArmorType, type BulletType, type CrateType, type HousesType, type LEPTON, type MPHType, type OverlayType, type SourceType,
  type TerrainType, type TheaterType, type ThemeType, type UnitType, type VQType, type VocType, type WarheadType, type WeaponType,
} from './all.ts'

// all.ts does not list const.ts, so its tables reach the other files through this one.
export * from './const.ts'

const stricmp = (a: string, b: string): number => (a.toLowerCase() === b.toLowerCase() ? 0 : 1)

/** The parts that strtok finds: without the empty ones. */
const Tokens = (text: string): string[] => text.split(',').filter((token) => token !== '')

function _Scale_To_256(val: number): number {
  val = Math.max(Math.min(val, 100), 0)
  return Math.min(Math.trunc((val * 256) / 100), 255)
}

/**
 * The INI database with the types of the game.
 *
 * The Get functions differ in what they do with a name that they do not know: some return the default, others none.
 */
export class CCINIClass extends INIClass {
  /** The C++ returns false only when it runs out of memory. */
  override Put_String(section: string, entry: string, string: string): boolean {
    super.Put_String(section, entry, string)
    return true
  }

  Get_Fixed(section: string, entry: string, defvalue: fixed): fixed {
    const buffer = this.Get_String(section, entry, '')
    return buffer !== '' ? Fixed_From_ASCII(buffer) : defvalue
  }

  Put_Fixed(section: string, entry: string, value: fixed): boolean {
    return this.Put_String(section, entry, As_ASCII(value))
  }

  /** A distance, written in cells. */
  Get_Lepton(section: string, entry: string, defvalue: LEPTON): LEPTON {
    const result = this.Get_Fixed(section, entry, fixed(defvalue, CELL_LEPTON_W))
    return Int_Times_Fixed(CELL_LEPTON_W, result) & 0xFFFF
  }

  Put_Lepton(section: string, entry: string, value: LEPTON): boolean {
    return this.Put_Fixed(section, entry, fixed(value, CELL_LEPTON_W))
  }

  /** A speed, written as 0 to 100. */
  Get_MPHType(section: string, entry: string, defvalue: MPHType): MPHType {
    const val = this.Get_Int(section, entry, Math.trunc((defvalue * 100) / 256))
    return _Scale_To_256(val)
  }

  Put_MPHType(section: string, entry: string, value: MPHType): boolean {
    this.Put_Int(section, entry, Math.trunc((value * 100) / 256))
    return true
  }

  /** Houses, one bit for each. */
  Get_Owners(section: string, entry: string, defvalue: number): number {
    let ownable = defvalue
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') {
      ownable = 0
      for (const name of Tokens(buffer)) ownable |= Owner_From_Name(name)
    }
    return ownable
  }

  Put_Owners(section: string, entry: string, value: number): boolean {
    const names: string[] = []
    if ((value & HOUSEF_ALLIES) === HOUSEF_ALLIES) {
      names.push('allies')
      value &= ~HOUSEF_ALLIES
    }
    if ((value & HOUSEF_SOVIET) === HOUSEF_SOVIET) {
      names.push('soviet')
      value &= ~HOUSEF_SOVIET
    }
    for (let house = HOUSE_FIRST; house < HOUSE_COUNT; house++) {
      if ((value & (1 << house)) !== 0) names.push(HouseTypeClass.As_Reference(house).Name())
    }
    if (names.length > 0) return this.Put_String(section, entry, names.join(','))
    return true
  }

  Get_ArmorType(section: string, entry: string, defvalue: ArmorType): ArmorType {
    return Armor_From_Name(this.Get_String(section, entry, ArmorName[defvalue]!))
  }

  Put_ArmorType(section: string, entry: string, value: ArmorType): boolean {
    return this.Put_String(section, entry, ArmorName[value]!)
  }

  Get_VocType(section: string, entry: string, defvalue: VocType): VocType {
    return Voc_From_Name(this.Get_String(section, entry, Voc_Name(defvalue)))
  }

  Put_VocType(section: string, entry: string, value: VocType): boolean {
    if (value === VOC_NONE) return this.Put_String(section, entry, '<none>')
    return this.Put_String(section, entry, Voc_Name(value))
  }

  Get_AnimType(section: string, entry: string, defvalue: AnimType): AnimType {
    return Anim_From_Name(this.Get_String(section, entry, Anim_Name(defvalue)))
  }

  Put_AnimType(section: string, entry: string, value: AnimType): boolean {
    if (value === ANIM_NONE) return this.Put_String(section, entry, '<none>')
    return this.Put_String(section, entry, Anim_Name(value))
  }

  Get_UnitType(section: string, entry: string, defvalue: UnitType): UnitType {
    let def = '<none>'
    if (defvalue !== UNIT_NONE) def = UnitTypeClass.As_Reference(defvalue).Name()
    return UnitTypeClass.From_Name(this.Get_String(section, entry, def))
  }

  Put_UnitType(section: string, entry: string, value: UnitType): boolean {
    if (value === UNIT_NONE) return this.Put_String(section, entry, '<none>')
    return this.Put_String(section, entry, UnitTypeClass.As_Reference(value).Name())
  }

  Get_WeaponType(section: string, entry: string, defvalue: WeaponType): WeaponType {
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') return Weapon_From_Name(buffer)
    return defvalue
  }

  Put_WeaponType(section: string, entry: string, value: WeaponType): boolean {
    if (value === WEAPON_NONE) return this.Put_String(section, entry, '<none>')
    return this.Put_String(section, entry, WeaponTypeClass.As_Pointer(value)!.Name())
  }

  Get_WarheadType(section: string, entry: string, defvalue: WarheadType): WarheadType {
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') {
      for (let wh = WARHEAD_FIRST; wh < WARHEAD_COUNT; wh++) {
        if (stricmp(WarheadTypeClass.As_Pointer(wh)!.Name(), buffer) === 0) return wh
      }
    }
    return defvalue
  }

  Put_WarheadType(section: string, entry: string, value: WarheadType): boolean {
    if (value === WARHEAD_NONE) return this.Put_String(section, entry, '<none>')
    return this.Put_String(section, entry, WarheadTypeClass.As_Pointer(value)!.Name())
  }

  Get_OverlayType(section: string, entry: string, defvalue: OverlayType): OverlayType {
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') return OverlayTypeClass.From_Name(buffer)
    return defvalue
  }

  Put_OverlayType(section: string, entry: string, value: OverlayType): boolean {
    return this.Put_String(section, entry, OverlayTypeClass.As_Reference(value).Name())
  }

  Get_BulletType(section: string, entry: string, defvalue: BulletType): BulletType {
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') {
      for (let proj = BULLET_FIRST; proj < BULLET_COUNT; proj++) {
        if (stricmp(BulletTypeClass.As_Reference(proj).Name(), buffer) === 0) return proj
      }
    }
    return defvalue
  }

  Put_BulletType(section: string, entry: string, value: BulletType): boolean {
    if (value === BULLET_NONE) return this.Put_String(section, entry, '<none>')
    return this.Put_String(section, entry, BulletTypeClass.As_Reference(value).Name())
  }

  Get_HousesType(section: string, entry: string, defvalue: HousesType): HousesType {
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') return HouseTypeClass.From_Name(buffer)
    return defvalue
  }

  Put_HousesType(section: string, entry: string, value: HousesType): boolean {
    return this.Put_String(section, entry, HouseTypeClass.As_Reference(value).Name())
  }

  Get_VQType(section: string, entry: string, defvalue: VQType): VQType {
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') {
      for (let vq = VQ_FIRST; vq < VQ_COUNT; vq++) {
        if (stricmp(buffer, VQName[vq]!) === 0) return vq
      }
    }
    return defvalue
  }

  Put_VQType(section: string, entry: string, value: VQType): boolean {
    if (value === VQ_NONE) return this.Put_String(section, entry, '<none>')
    return this.Put_String(section, entry, VQName[value]!)
  }

  Get_TheaterType(section: string, entry: string, defvalue: TheaterType): TheaterType {
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') return Theater_From_Name(buffer)
    return defvalue
  }

  Put_TheaterType(section: string, entry: string, value: TheaterType): boolean {
    return this.Put_String(section, entry, Theaters[value]!.Name)
  }

  Get_TriggerType(section: string, entry: string): TriggerTypeClass | null {
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') return TriggerTypeClass.From_Name(buffer)
    return null
  }

  Put_TriggerType(section: string, entry: string, value: TriggerTypeClass | null): boolean {
    return this.Put_String(section, entry, value!.Name())
  }

  Get_ThemeType(section: string, entry: string, defvalue: ThemeType): ThemeType {
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') return Theme.From_Name(buffer)
    return defvalue
  }

  Put_ThemeType(section: string, entry: string, value: ThemeType): boolean {
    return this.Put_String(section, entry, Theme.Base_Name(value))
  }

  Get_SourceType(section: string, entry: string, defvalue: SourceType): SourceType {
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') return Source_From_Name(buffer)
    return defvalue
  }

  Put_SourceType(section: string, entry: string, value: SourceType): boolean {
    return this.Put_String(section, entry, SourceName[value]!)
  }

  Get_CrateType(section: string, entry: string, defvalue: CrateType): CrateType {
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') return Crate_From_Name(buffer)
    return defvalue
  }

  Put_CrateType(section: string, entry: string, value: CrateType): boolean {
    return this.Put_String(section, entry, CrateNames[value]!)
  }

  Get_TerrainType(section: string, entry: string, defvalue: TerrainType): TerrainType {
    const buffer = this.Get_String(section, entry, '')
    if (buffer !== '') return TerrainTypeClass.From_Name(Tokens(buffer)[0] ?? '')
    return defvalue
  }

  Put_TerrainType(section: string, entry: string, value: TerrainType): boolean {
    return this.Put_String(section, entry, TerrainTypeClass.As_Reference(value).Name())
  }

  /** Buildings, one bit for each. There is room for 32: building 32 takes the bit of building 0, and so on. */
  Get_Buildings(section: string, entry: string, defvalue: number): number {
    const buffer = this.Get_String(section, entry, '')
    if (buffer === '') return defvalue
    let pre = 0
    for (const token of Tokens(buffer)) {
      const building = BuildingTypeClass.From_Name(token)
      if (building !== STRUCT_NONE) pre |= 1 << building
    }
    return pre
  }

  Put_Buildings(section: string, entry: string, value: number): boolean {
    const names: string[] = []
    const maxi = Math.min(32, STRUCT_COUNT)
    for (let index = STRUCT_FIRST; index < maxi; index++) {
      if ((value & (1 << index)) !== 0) names.push(BuildingTypeClass.As_Reference(index).IniName)
    }
    return this.Put_String(section, entry, names.join(','))
  }
}
