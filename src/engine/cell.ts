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

// Translated to TypeScript and changed: CELL.CPP and its header.

import { BuildingClass, FootClass, InfantryClass, ObjectClass, TechnoClass, TerrainClass, UnitClass, Untranslated, VesselClass, type CCPtr } from './all.ts'

export class CellClass {
  ID: number = 0
  IsPlot: boolean = false
  IsCursorHere: boolean = false
  IsMapped: boolean = false
  IsVisible: boolean = false
  IsWaypoint: boolean = false
  IsRadarCursor: boolean = false
  IsFlagged: boolean = false
  IsToShroud: boolean = false
  Zones: Uint8Array = new Uint8Array(4)
  Jammed: number = 0
  Trigger: CCPtr = -1
  TType: number = 0
  TIcon: number = 0
  Overlay: number = 0
  OverlayData: number = 0
  Smudge: number = 0
  SmudgeData: number = 0
  Owner: number = 0
  InfType: number = 0
  OccupierPtr: ObjectClass | null = null
  Overlapper: (ObjectClass | null)[] = Array.from({ length: 6 }, () => null)
  Flag: number = 0
  Land: number = 0

  Can_Tiberium_Germinate(): boolean {
    throw new Untranslated('CellClass::Can_Tiberium_Germinate')
  }

  Can_Tiberium_Grow(): boolean {
    throw new Untranslated('CellClass::Can_Tiberium_Grow')
  }

  Can_Tiberium_Spread(): boolean {
    throw new Untranslated('CellClass::Can_Tiberium_Spread')
  }

  Is_Bridge_Here(): boolean {
    throw new Untranslated('CellClass::Is_Bridge_Here')
  }

  What_Am_I(): number {
    throw new Untranslated('CellClass::What_Am_I')
  }

  Cell_Building(): BuildingClass | null {
    throw new Untranslated('CellClass::Cell_Building')
  }

  Cell_Number(): number {
    throw new Untranslated('CellClass::Cell_Number')
  }

  Cell_Coord(): number {
    throw new Untranslated('CellClass::Cell_Coord')
  }

  Closest_Free_Spot(_coord: number, _any?: boolean): number {
    throw new Untranslated('CellClass::Closest_Free_Spot')
  }

  Free_Spot(): number {
    throw new Untranslated('CellClass::Free_Spot')
  }

  Adjacent_Cell(_face: number): CellClass {
    throw new Untranslated('CellClass::Adjacent_Cell')
  }

  Cell_Infantry(): InfantryClass | null {
    throw new Untranslated('CellClass::Cell_Infantry')
  }

  Land_Type(): number {
    throw new Untranslated('CellClass::Land_Type')
  }

  Cell_Find_Object(_rtti: number): ObjectClass | null {
    throw new Untranslated('CellClass::Cell_Find_Object')
  }

  Cell_Object(_x?: number, _y?: number): ObjectClass | null {
    throw new Untranslated('CellClass::Cell_Object')
  }

  Cell_Occupier(): ObjectClass | null {
    throw new Untranslated('CellClass::Cell_Occupier')
  }

  Fetch_Occupier(): ObjectClass | null {
    throw new Untranslated('CellClass::Fetch_Occupier')
  }

  As_Target(): number {
    throw new Untranslated('CellClass::As_Target')
  }

  Cell_Techno(_x?: number, _y?: number): TechnoClass | null {
    throw new Untranslated('CellClass::Cell_Techno')
  }

  Cell_Terrain(): TerrainClass | null {
    throw new Untranslated('CellClass::Cell_Terrain')
  }

  Cell_Unit(): UnitClass | null {
    throw new Untranslated('CellClass::Cell_Unit')
  }

  Cell_Vessel(): VesselClass | null {
    throw new Untranslated('CellClass::Cell_Vessel')
  }

  Goodie_Check(_object: FootClass | null): boolean {
    throw new Untranslated('CellClass::Goodie_Check')
  }

  Is_Clear_To_Build(_loco?: number): boolean {
    throw new Untranslated('CellClass::Is_Clear_To_Build')
  }

  Is_Clear_To_Move(_loco: number, _ignoreinfantry: boolean, _ignorevehicles: boolean, _zone?: number, _check?: number): boolean {
    throw new Untranslated('CellClass::Is_Clear_To_Move')
  }

  Is_Spot_Free(_spot_index: number): boolean {
    throw new Untranslated('CellClass::Is_Spot_Free')
  }

  Cell_Color(_override?: boolean): number {
    throw new Untranslated('CellClass::Cell_Color')
  }

  Clear_Icon(): number {
    throw new Untranslated('CellClass::Clear_Icon')
  }

  static Spot_Index(_coord: number): number {
    throw new Untranslated('CellClass::Spot_Index')
  }

  Occupy_Down(_object: ObjectClass | null): void {
    throw new Untranslated('CellClass::Occupy_Down')
  }

  Occupy_Up(_object: ObjectClass | null): void {
    throw new Untranslated('CellClass::Occupy_Up')
  }

  Overlap_Down(_object: ObjectClass | null): void {
    throw new Untranslated('CellClass::Overlap_Down')
  }

  Overlap_Up(_object: ObjectClass | null): void {
    throw new Untranslated('CellClass::Overlap_Up')
  }

  Flag_Place(_house: number): boolean {
    throw new Untranslated('CellClass::Flag_Place')
  }

  Flag_Remove(): boolean {
    throw new Untranslated('CellClass::Flag_Remove')
  }

  Should_Save(): boolean {
    throw new Untranslated('CellClass::Should_Save')
  }

  Draw_It(_x: number, _y: number, _objects?: boolean): void {
    throw new Untranslated('CellClass::Draw_It')
  }

  Redraw_Objects(_forced?: boolean): void {
    throw new Untranslated('CellClass::Redraw_Objects')
  }

  Shimmer(): void {
    throw new Untranslated('CellClass::Shimmer')
  }

  Grow_Tiberium(): boolean {
    throw new Untranslated('CellClass::Grow_Tiberium')
  }

  Spread_Tiberium(_forced?: boolean): boolean {
    throw new Untranslated('CellClass::Spread_Tiberium')
  }

  Tiberium_Adjust(_pregame?: boolean): number {
    throw new Untranslated('CellClass::Tiberium_Adjust')
  }

  Wall_Update(): void {
    throw new Untranslated('CellClass::Wall_Update')
  }

  Concrete_Calc(): void {
    throw new Untranslated('CellClass::Concrete_Calc')
  }

  Recalc_Attributes(): void {
    throw new Untranslated('CellClass::Recalc_Attributes')
  }

  Reduce_Tiberium(_levels: number): number {
    throw new Untranslated('CellClass::Reduce_Tiberium')
  }

  Reduce_Wall(_damage: number): number {
    throw new Untranslated('CellClass::Reduce_Wall')
  }

  Incoming(_threat?: number, _forced?: boolean, _nokidding?: boolean): void {
    throw new Untranslated('CellClass::Incoming')
  }

  Adjust_Threat(_house: number, _threat_value: number): void {
    throw new Untranslated('CellClass::Adjust_Threat')
  }
}
