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

// Translated to TypeScript and changed: HDATA.CPP and its class in TYPE.H.

import {
  AbstractTypeClass, CCINIClass, HouseTypes, Untranslated, fixed,
  HOUSE_BAD, HOUSE_COUNT, HOUSE_ENGLAND, HOUSE_FIRST, HOUSE_FRANCE, HOUSE_GERMANY, HOUSE_GOOD, HOUSE_GREECE, HOUSE_JP, HOUSE_MULTI1, HOUSE_MULTI2, HOUSE_MULTI3, HOUSE_MULTI4, HOUSE_MULTI5, HOUSE_MULTI6, HOUSE_MULTI7,
  HOUSE_MULTI8, HOUSE_NEUTRAL, HOUSE_NONE, HOUSE_SPAIN, HOUSE_TURKEY, HOUSE_UKRAINE, HOUSE_USSR,
  PCOLOR_BLUE, PCOLOR_BROWN, PCOLOR_GOLD, PCOLOR_GREEN, PCOLOR_GREY, PCOLOR_LTBLUE, PCOLOR_ORANGE, PCOLOR_RED, RTTI_HOUSETYPE,
  TXT_BADGUY, TXT_CIVILIAN, TXT_ENGLAND, TXT_FRANCE, TXT_GERMANY, TXT_GOODGUY, TXT_GREECE, TXT_JP, TXT_SPAIN, TXT_TURKEY, TXT_UKRAINE, TXT_USSR,
} from './all.ts'

export class HouseTypeClass extends AbstractTypeClass {
  House: number = 0
  Suffix: string = ''
  Lemon: number = 0
  RemapColor: number = 0
  Prefix: number = 0 // char
  FirepowerBias: fixed = 0
  GroundspeedBias: fixed = 0
  AirspeedBias: fixed = 0
  ArmorBias: fixed = 0
  ROFBias: fixed = 0
  CostBias: fixed = 0
  BuildSpeedBias: fixed = 0

  static New(house: number, ini: string, fullname: number, ext: string, lemon: number, remapcolor: number, prefix: number): HouseTypeClass | null {
    const object = HouseTypes.Allocate()
    if (object === null) return null
    object.Construct_HouseType(house, ini, fullname, ext, lemon, remapcolor, prefix)
    return object
  }

  Delete(): void {
    this.Destruct_HouseType()
    HouseTypes.Free(this)
  }

  Construct_HouseType(house: number, ini: string, fullname: number, ext: string, lemon: number, remapcolor: number, prefix: number): void {
    this.Construct_AbstractType(RTTI_HOUSETYPE, house, fullname, ini)
    this.House = house
    this.Lemon = lemon
    this.RemapColor = remapcolor
    this.Prefix = prefix
    this.FirepowerBias = fixed(1)
    this.GroundspeedBias = fixed(1)
    this.AirspeedBias = fixed(1)
    this.ArmorBias = fixed(1)
    this.ROFBias = fixed(1)
    this.CostBias = fixed(1)
    this.BuildSpeedBias = fixed(1)
    this.Suffix = ext.slice(0, 3)
  }

  Destruct_HouseType(): void {}

  Remap_Table(): unknown {
    throw new Untranslated('HouseTypeClass::Remap_Table')
  }

  static From_Name(name: string | null): number {
    if (name !== null) {
      for (let house = HOUSE_FIRST; house < HOUSE_COUNT; house++) {
        if (HouseTypeClass.As_Reference(house).IniName.toLowerCase() === name.toLowerCase()) {
          return house
        }
      }
    }
    return HOUSE_NONE
  }

  static As_Reference(house: number): HouseTypeClass {
    return HouseTypes.Ptr(house)
  }

  static One_Time(): void {}

  /** In the order of HousesType, since the place in the heap is also the number of the house. */
  static Init_Heap(): void {
    const New = (house: number, ini: string, fullname: number, ext: string, lemon: number, remapcolor: number, prefix: string) =>
      HouseTypeClass.New(house, ini, fullname, ext, lemon, remapcolor, prefix.charCodeAt(0))
    New(HOUSE_SPAIN, 'Spain', TXT_SPAIN, 'SPN', 0, PCOLOR_GOLD, 'S')
    New(HOUSE_GREECE, 'Greece', TXT_GREECE, 'GRE', 0, PCOLOR_LTBLUE, 'G')
    New(HOUSE_USSR, 'USSR', TXT_USSR, 'RED', 0, PCOLOR_RED, 'U')
    New(HOUSE_ENGLAND, 'England', TXT_ENGLAND, 'ENG', 0, PCOLOR_GREEN, 'E')
    New(HOUSE_UKRAINE, 'Ukraine', TXT_UKRAINE, 'UKA', 0, PCOLOR_ORANGE, 'K')
    New(HOUSE_GERMANY, 'Germany', TXT_GERMANY, 'GER', 0, PCOLOR_GREY, 'G')
    New(HOUSE_FRANCE, 'France', TXT_FRANCE, 'FRA', 0, PCOLOR_BLUE, 'F')
    New(HOUSE_TURKEY, 'Turkey', TXT_TURKEY, 'TRK', 0, PCOLOR_BROWN, 'T')
    New(HOUSE_GOOD, 'GoodGuy', TXT_GOODGUY, 'GDI', 0, PCOLOR_LTBLUE, 'G')
    New(HOUSE_BAD, 'BadGuy', TXT_BADGUY, 'NOD', 0, PCOLOR_RED, 'B')
    New(HOUSE_NEUTRAL, 'Neutral', TXT_CIVILIAN, 'CIV', 0, PCOLOR_GOLD, 'C')
    New(HOUSE_JP, 'Special', TXT_JP, 'JP', 0, PCOLOR_GOLD, 'J')
    New(HOUSE_MULTI1, 'Multi1', TXT_CIVILIAN, 'MP1', 0, PCOLOR_GOLD, 'M')
    New(HOUSE_MULTI2, 'Multi2', TXT_CIVILIAN, 'MP2', 0, PCOLOR_LTBLUE, 'M')
    New(HOUSE_MULTI3, 'Multi3', TXT_CIVILIAN, 'MP3', 0, PCOLOR_RED, 'M')
    New(HOUSE_MULTI4, 'Multi4', TXT_CIVILIAN, 'MP4', 0, PCOLOR_GREEN, 'M')
    New(HOUSE_MULTI5, 'Multi5', TXT_CIVILIAN, 'MP5', 0, PCOLOR_ORANGE, 'M')
    New(HOUSE_MULTI6, 'Multi6', TXT_CIVILIAN, 'MP6', 0, PCOLOR_GREY, 'M')
    New(HOUSE_MULTI7, 'Multi7', TXT_CIVILIAN, 'MP7', 0, PCOLOR_BLUE, 'M')
    New(HOUSE_MULTI8, 'Multi8', TXT_CIVILIAN, 'MP8', 0, PCOLOR_BROWN, 'M')
  }

  Read_INI(ini: CCINIClass): boolean {
    if (ini.Is_Present(this.Name())) {
      this.FirepowerBias = ini.Get_Fixed(this.Name(), 'Firepower', this.FirepowerBias)
      this.GroundspeedBias = ini.Get_Fixed(this.Name(), 'Groundspeed', this.GroundspeedBias)
      this.AirspeedBias = ini.Get_Fixed(this.Name(), 'Airspeed', this.AirspeedBias)
      this.ArmorBias = ini.Get_Fixed(this.Name(), 'Armor', this.ArmorBias)
      this.ROFBias = ini.Get_Fixed(this.Name(), 'ROF', this.ROFBias)
      this.CostBias = ini.Get_Fixed(this.Name(), 'Cost', this.CostBias)
      this.BuildSpeedBias = ini.Get_Fixed(this.Name(), 'BuildTime', this.BuildSpeedBias)
      return true
    }
    return false
  }
}
