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

// Translated to TypeScript and changed: TERRAIN.CPP and its header.

import { CCINIClass, ObjectClass, ObjectTypeClass, StageClass, TechnoClass, Untranslated, type CCPtr, type Ref } from './all.ts'

export class TerrainClass extends ObjectClass {
  Stage = new StageClass()
  Class: CCPtr = -1
  IsOnFire: boolean = false
  IsCrumbling: boolean = false

  static override Init(): void {
    throw new Untranslated('TerrainClass::Init')
  }

  Start_To_Crumble(): void {
    throw new Untranslated('TerrainClass::Start_To_Crumble')
  }

  override Class_Of(): ObjectTypeClass {
    throw new Untranslated('TerrainClass::Class_Of')
  }

  override Center_Coord(): number {
    throw new Untranslated('TerrainClass::Center_Coord')
  }

  override Render_Coord(): number {
    throw new Untranslated('TerrainClass::Render_Coord')
  }

  override Sort_Y(): number {
    throw new Untranslated('TerrainClass::Sort_Y')
  }

  override Target_Coord(): number {
    throw new Untranslated('TerrainClass::Target_Coord')
  }

  override Unlimbo(_coord: number, _dir?: unknown): boolean {
    throw new Untranslated('TerrainClass::Unlimbo')
  }

  override Limbo(): boolean {
    throw new Untranslated('TerrainClass::Limbo')
  }

  override Can_Enter_Cell(_cell: number, _facing?: number): number {
    throw new Untranslated('TerrainClass::Can_Enter_Cell')
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('TerrainClass::Draw_It')
  }

  override Mark(_mark?: number): boolean {
    throw new Untranslated('TerrainClass::Mark')
  }

  Radar_Icon(_cell: number): unknown {
    throw new Untranslated('TerrainClass::Radar_Icon')
  }

  override Clicked_As_Target(_arg0: number): void {
    throw new Untranslated('TerrainClass::Clicked_As_Target')
  }

  override Fire_Out(): void {
    throw new Untranslated('TerrainClass::Fire_Out')
  }

  override Catch_Fire(): boolean {
    throw new Untranslated('TerrainClass::Catch_Fire')
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(_damage: Ref<number>, _distance: number, _warhead: number, _source: TechnoClass | null, _forced?: boolean): number {
    throw new Untranslated('TerrainClass::Take_Damage')
  }

  override AI(): void {
    throw new Untranslated('TerrainClass::AI')
  }

  static Read_INI(_ini: CCINIClass): void {
    throw new Untranslated('TerrainClass::Read_INI')
  }

  static INI_Name(): string {
    throw new Untranslated('TerrainClass::INI_Name')
  }
}
