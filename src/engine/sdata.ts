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

// Translated to TypeScript and changed: SDATA.CPP and its header.

import {
  Cell_Coord, G, HouseClass, MAP_CELL_W, ObjectClass, ObjectTypeClass, REFRESH_EOL, Retrieve, RTTI_SMUDGETYPE, SMUDGE_BIB1, SMUDGE_BIB2, SMUDGE_BIB3,
  SMUDGE_COUNT, SMUDGE_CRATER1, SMUDGE_CRATER2, SMUDGE_CRATER3, SMUDGE_CRATER4, SMUDGE_CRATER5, SMUDGE_CRATER6, SMUDGE_FIRST, SMUDGE_NONE,
  SMUDGE_SCORCH1, SMUDGE_SCORCH2, SMUDGE_SCORCH3, SMUDGE_SCORCH4, SMUDGE_SCORCH5, SMUDGE_SCORCH6, SmudgeClass, SmudgeTypes, Theaters, TXT_BIB,
  TXT_CRATER, TXT_SCORCH, Untranslated,
} from './all.ts'

/** The arguments of the constructor for each type, in the order of SmudgeType, which is the order of Init_Heap. */
const Types: readonly Parameters<SmudgeTypeClass['Construct_SmudgeType']>[] = [
  // smudge, ininame, fullname, width, height, isbib, iscrater
  [SMUDGE_CRATER1, 'CR1', TXT_CRATER, 1, 1, false, true],
  [SMUDGE_CRATER2, 'CR2', TXT_CRATER, 1, 1, false, true],
  [SMUDGE_CRATER3, 'CR3', TXT_CRATER, 1, 1, false, true],
  [SMUDGE_CRATER4, 'CR4', TXT_CRATER, 1, 1, false, true],
  [SMUDGE_CRATER5, 'CR5', TXT_CRATER, 1, 1, false, true],
  [SMUDGE_CRATER6, 'CR6', TXT_CRATER, 1, 1, false, true],
  [SMUDGE_SCORCH1, 'SC1', TXT_SCORCH, 1, 1, false, false],
  [SMUDGE_SCORCH2, 'SC2', TXT_SCORCH, 1, 1, false, false],
  [SMUDGE_SCORCH3, 'SC3', TXT_SCORCH, 1, 1, false, false],
  [SMUDGE_SCORCH4, 'SC4', TXT_SCORCH, 1, 1, false, false],
  [SMUDGE_SCORCH5, 'SC5', TXT_SCORCH, 1, 1, false, false],
  [SMUDGE_SCORCH6, 'SC6', TXT_SCORCH, 1, 1, false, false],
  [SMUDGE_BIB1, 'BIB1', TXT_BIB, 4, 2, true, false],
  [SMUDGE_BIB2, 'BIB2', TXT_BIB, 3, 2, true, false],
  [SMUDGE_BIB3, 'BIB3', TXT_BIB, 2, 2, true, false],
]

/** One list for all types: the next call of Occupy_List writes over it. */
const _occupy: number[] = new Array(4 * 4).fill(0)

export class SmudgeTypeClass extends ObjectTypeClass {
  Type: number = 0
  Width: number = 0
  Height: number = 0
  IsCrater: boolean = false
  IsBib: boolean = false

  Construct_SmudgeType(
    smudge: number, ininame: string, fullname: number, width: number, height: number, isbib: boolean, iscrater: boolean,
  ): void {
    this.Construct_ObjectType(RTTI_SMUDGETYPE, smudge, false, true, false, false, true, true, false, fullname, ininame)
    this.Type = smudge
    this.Width = width
    this.Height = height
    this.IsCrater = iscrater
    this.IsBib = isbib
  }

  Destruct_SmudgeType(): void {
    this.Destruct_ObjectType()
  }

  /** C++ new: null when the heap is full. */
  static New(...type: Parameters<SmudgeTypeClass['Construct_SmudgeType']>): SmudgeTypeClass | null {
    const object = SmudgeTypes.Allocate()
    if (object === null) return null
    object.Construct_SmudgeType(...type)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_SmudgeType()
    SmudgeTypes.Free(this)
  }

  /** The place in the heap is also the number of the type. */
  static Init_Heap(): void {
    for (const type of Types) SmudgeTypeClass.New(...type)
  }

  static From_Name(name: string | null): number {
    if (name !== null) {
      for (let index: number = SMUDGE_FIRST; index < SMUDGE_COUNT; index++) {
        if (SmudgeTypeClass.As_Reference(index).IniName.toUpperCase() === name.toUpperCase()) return index
      }
    }
    return SMUDGE_NONE
  }

  override Occupy_List(_placement?: boolean): readonly number[] {
    let ptr = 0
    for (let x = 0; x < this.Width; x++) {
      for (let y = 0; y < this.Height; y++) {
        _occupy[ptr++] = x + y * MAP_CELL_W
      }
    }
    _occupy[ptr] = REFRESH_EOL
    return _occupy
  }

  override Overlap_List_Void(): readonly number[] {
    return this.Occupy_List()
  }

  static Init(theater: number): void {
    if (theater !== G.LastTheater) {
      for (let index: number = SMUDGE_FIRST; index < SMUDGE_COUNT; index++) {
        const smudge = SmudgeTypeClass.As_Reference(index)
        smudge.ImageData = Retrieve(`${smudge.IniName}.${Theaters[theater]!.Suffix}`)
      }
    }
  }

  override Create_And_Place(cell: number, _house?: number): boolean {
    return SmudgeClass.New(this.Type, Cell_Coord(cell)) !== null
  }

  override Create_One_Of(_house: HouseClass | null): ObjectClass | null {
    return SmudgeClass.New(this.Type, -1)
  }

  Draw_It(_x: number, _y: number, _data: number): void {
    throw new Untranslated('SmudgeTypeClass::Draw_It')
  }

  static override One_Time(): void {}

  static As_Reference(type: number): SmudgeTypeClass {
    return SmudgeTypes.Ptr(type)
  }
}
