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

// Translated to TypeScript and changed: HDATA.CPP and its header.

import { AbstractTypeClass, CCINIClass, Untranslated, HouseTypes, type fixed } from './all.ts'

export class HouseTypeClass extends AbstractTypeClass {
  House: number = 0
  Suffix: string = ''
  Lemon: number = 0
  RemapColor: number = 0
  Prefix: number = 0
  FirepowerBias: fixed = 0
  GroundspeedBias: fixed = 0
  AirspeedBias: fixed = 0
  ArmorBias: fixed = 0
  ROFBias: fixed = 0
  CostBias: fixed = 0
  BuildSpeedBias: fixed = 0

  Remap_Table(): unknown {
    throw new Untranslated('HouseTypeClass::Remap_Table')
  }

  static From_Name(_name: string): number {
    throw new Untranslated('HouseTypeClass::From_Name')
  }

  static As_Reference(_house: number): HouseTypeClass {
    throw new Untranslated('HouseTypeClass::As_Reference')
  }

  static One_Time(): void {
    throw new Untranslated('HouseTypeClass::One_Time')
  }

  static Init_Heap(): void {
    throw new Untranslated('HouseTypeClass::Init_Heap')
  }

  Read_INI(_ini: CCINIClass): boolean {
    throw new Untranslated('HouseTypeClass::Read_INI')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks HouseTypes.Avail() first. */
  static New(house: number, ini: string, fullname: number, ext: string, lemon: number, remapcolor: number, prefix: number): HouseTypeClass | null {
    const object = HouseTypes.Allocate()
    if (object === null) return null
    object.Construct_HouseType(house, ini, fullname, ext, lemon, remapcolor, prefix)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_HouseType()
    HouseTypes.Free(this)
  }

  Construct_HouseType(_house: number, _ini: string, _fullname: number, _ext: string, _lemon: number, _remapcolor: number, _prefix: number): void {
    throw new Untranslated('HouseTypeClass::HouseTypeClass')
  }

  Destruct_HouseType(): void {
    throw new Untranslated('HouseTypeClass::~HouseTypeClass')
  }
}
