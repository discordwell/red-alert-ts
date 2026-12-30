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

// Translated to TypeScript and changed: FACTORY.CPP and its header.

import { HouseClass, StageClass, TechnoClass, TechnoTypeClass, Untranslated, Factories } from './all.ts'

export class FactoryClass {
  Stage = new StageClass()
  RTTI: number = 0
  ID: number = 0
  IsActive: boolean = false
  IsSuspended: boolean = false
  IsDifferent: boolean = false
  Balance: number = 0
  OriginalBalance: number = 0
  Object: TechnoClass | null = null
  SpecialItem: number = 0
  House: HouseClass | null = null

  static Init(): void {
    throw new Untranslated('FactoryClass::Init')
  }

  Abandon(): boolean {
    throw new Untranslated('FactoryClass::Abandon')
  }

  Completed(): boolean {
    throw new Untranslated('FactoryClass::Completed')
  }

  Has_Changed(): boolean {
    throw new Untranslated('FactoryClass::Has_Changed')
  }

  Has_Completed(): boolean {
    throw new Untranslated('FactoryClass::Has_Completed')
  }

  Is_Building(): boolean {
    throw new Untranslated('FactoryClass::Is_Building')
  }

  Set_Technotype_House(_object: TechnoTypeClass, _house: HouseClass): boolean {
    throw new Untranslated('FactoryClass::Set')
  }

  Set_Int_House(_type: number, _house: HouseClass): boolean {
    throw new Untranslated('FactoryClass::Set')
  }

  Start(): boolean {
    throw new Untranslated('FactoryClass::Start')
  }

  Suspend(): boolean {
    throw new Untranslated('FactoryClass::Suspend')
  }

  Completion(): number {
    throw new Untranslated('FactoryClass::Completion')
  }

  Get_Object(): TechnoClass | null {
    throw new Untranslated('FactoryClass::Get_Object')
  }

  Get_Special_Item(): number {
    throw new Untranslated('FactoryClass::Get_Special_Item')
  }

  AI(): void {
    throw new Untranslated('FactoryClass::AI')
  }

  Set_Techno(_object: TechnoClass): void {
    throw new Untranslated('FactoryClass::Set')
  }

  Get_House(): HouseClass | null {
    throw new Untranslated('FactoryClass::Get_House')
  }

  Name(): string {
    throw new Untranslated('FactoryClass::Name')
  }

  Cost_Per_Tick(): number {
    throw new Untranslated('FactoryClass::Cost_Per_Tick')
  }

  /** C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Factories.Avail() first. */
  static New(): FactoryClass | null {
    const object = Factories.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Factory()
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_Factory()
    this.IsActive = false
    Factories.Free(this)
  }

  Construct_Factory(): void {
    throw new Untranslated('FactoryClass::FactoryClass')
  }

  Destruct_Factory(): void {
    throw new Untranslated('FactoryClass::~FactoryClass')
  }
}
