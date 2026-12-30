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

// Translated to TypeScript and changed: DISPLAY.CPP and its header.

import { LAYER_COUNT, LayerClass, CCINIClass, HouseClass, MapClass, ObjectClass, ObjectTypeClass, TechnoClass, Untranslated, type Ref } from './all.ts'

export class DisplayClass extends MapClass {
  /** The objects on the map by height. The order of the ground layer is part of the game. */
  static readonly Layer = Array.from({ length: LAYER_COUNT }, () => new LayerClass<ObjectClass>())
  TacticalCoord: number = 0
  TacLeptonWidth: number = 0
  TacLeptonHeight: number = 0
  ZoneCell: number = 0
  ZoneOffset: number = 0
  CursorSize: Int16Array | null = null
  ProximityCheck: boolean = false
  PendingObjectPtr: ObjectClass | null = null
  PendingObject: ObjectTypeClass | null = null
  PendingHouse: number = 0
  TacPixelX: number = 0
  TacPixelY: number = 0
  DesiredTacticalCoord: number = 0
  IsToRedraw_Display: boolean = false
  IsRepairMode: boolean = false
  IsSellMode: boolean = false
  IsTargettingMode: number = 0
  IsRubberBand: boolean = false
  IsTentative: boolean = false
  IsShadowPresent: boolean = false
  BandX: number = 0
  BandY: number = 0
  NewX: number = 0
  NewY: number = 0

  Read_INI(_ini: CCINIClass): void {
    throw new Untranslated('DisplayClass::Read_INI')
  }

  override One_Time(): void {
    throw new Untranslated('DisplayClass::One_Time')
  }

  override Init_Clear(): void {
    throw new Untranslated('DisplayClass::Init_Clear')
  }

  override Init_IO(): void {
    throw new Untranslated('DisplayClass::Init_IO')
  }

  override Init_Theater(_theater: number): void {
    throw new Untranslated('DisplayClass::Init_Theater')
  }

  override AI(_input: Ref<number>, _x: number, _y: number): void {
    throw new Untranslated('DisplayClass::AI')
  }

  override Draw_It(_complete?: boolean): void {
    throw new Untranslated('DisplayClass::Draw_It')
  }

  All_To_Look(_units_only?: boolean): void {
    throw new Untranslated('DisplayClass::All_To_Look')
  }

  Constrained_Look(_coord: number, _distance: number): void {
    throw new Untranslated('DisplayClass::Constrained_Look')
  }

  Shroud_Cell(_cell: number): void {
    throw new Untranslated('DisplayClass::Shroud_Cell')
  }

  Encroach_Shadow(): void {
    throw new Untranslated('DisplayClass::Encroach_Shadow')
  }

  Center_Map(_center?: number): void {
    throw new Untranslated('DisplayClass::Center_Map')
  }

  Map_Cell(_cell: number, _house: HouseClass | null): boolean {
    throw new Untranslated('DisplayClass::Map_Cell')
  }

  Click_Cell_Calc(_x: number, _y: number): number {
    throw new Untranslated('DisplayClass::Click_Cell_Calc')
  }

  Help_Text(_arg0: number, _arg1?: number, _arg2?: number, _arg3?: number, _arg4?: boolean): void {
    throw new Untranslated('DisplayClass::Help_Text')
  }

  Get_Mouse_Shape(): number {
    throw new Untranslated('DisplayClass::Get_Mouse_Shape')
  }

  Scroll_Map(_facing: number, _distance: Ref<number>, _really: boolean): boolean {
    throw new Untranslated('DisplayClass::Scroll_Map')
  }

  Refresh_Cells(_cell: number, _list: readonly number[]): void {
    throw new Untranslated('DisplayClass::Refresh_Cells')
  }

  Set_View_Dimensions(_x: number, _y: number, _width?: number, _height?: number): void {
    throw new Untranslated('DisplayClass::Set_View_Dimensions')
  }

  Put_Place_Back(_arg0: TechnoClass | null): void {
    throw new Untranslated('DisplayClass::Put_Place_Back')
  }

  Cursor_Mark(_pos: number, _on: boolean): void {
    throw new Untranslated('DisplayClass::Cursor_Mark')
  }

  Set_Cursor_Shape(_list: readonly number[]): void {
    throw new Untranslated('DisplayClass::Set_Cursor_Shape')
  }

  Set_Cursor_Pos(_pos?: number): number {
    throw new Untranslated('DisplayClass::Set_Cursor_Pos')
  }

  Get_Occupy_Dimensions(_w: Ref<number>, _h: Ref<number>, _list: readonly number[]): void {
    throw new Untranslated('DisplayClass::Get_Occupy_Dimensions')
  }

  Set_Tactical_Position(_coord: number): void {
    throw new Untranslated('DisplayClass::Set_Tactical_Position')
  }

  Refresh_Band(): void {
    throw new Untranslated('DisplayClass::Refresh_Band')
  }

  Select_These(_coord1: number, _coord2: number): void {
    throw new Untranslated('DisplayClass::Select_These')
  }

  Pixel_To_Coord(_x: number, _y: number): number {
    throw new Untranslated('DisplayClass::Pixel_To_Coord')
  }

  Coord_To_Pixel(_coord: number, _x: Ref<number>, _y: Ref<number>): boolean {
    throw new Untranslated('DisplayClass::Coord_To_Pixel')
  }

  Push_Onto_TacMap(_source: Ref<number>, _dest: Ref<number>): boolean {
    throw new Untranslated('DisplayClass::Push_Onto_TacMap')
  }

  Remove(_object: ObjectClass | null, _layer: number): void {
    throw new Untranslated('DisplayClass::Remove')
  }

  Submit(_object: ObjectClass | null, _layer: number): void {
    throw new Untranslated('DisplayClass::Submit')
  }

  Calculated_Cell(_dir: number, _waypoint?: number, _cell?: number, _loco?: number, _zonecheck?: boolean, _mzone?: number): number {
    throw new Untranslated('DisplayClass::Calculated_Cell')
  }

  In_View(_cell: number): boolean {
    throw new Untranslated('DisplayClass::In_View')
  }

  Passes_Proximity_Check(_object: ObjectTypeClass | null, _house: number, _list: readonly number[], _trycell: number): boolean {
    throw new Untranslated('DisplayClass::Passes_Proximity_Check')
  }

  Cell_Object(_cell: number, _x?: number, _y?: number): ObjectClass | null {
    throw new Untranslated('DisplayClass::Cell_Object')
  }

  Next_Object(_object: ObjectClass | null): ObjectClass | null {
    throw new Untranslated('DisplayClass::Next_Object')
  }

  Prev_Object(_object: ObjectClass | null): ObjectClass | null {
    throw new Untranslated('DisplayClass::Prev_Object')
  }

  Cell_Shadow(_cell: number): number {
    throw new Untranslated('DisplayClass::Cell_Shadow')
  }

  Text_Overlap_List(_text: string, _x: number, _y: number): readonly number[] {
    throw new Untranslated('DisplayClass::Text_Overlap_List')
  }

  Is_Spot_Free(_coord: number): boolean {
    throw new Untranslated('DisplayClass::Is_Spot_Free')
  }

  Closest_Free_Spot(_coord: number, _any?: boolean): number {
    throw new Untranslated('DisplayClass::Closest_Free_Spot')
  }

  Sell_Mode_Control(_control: number): void {
    throw new Untranslated('DisplayClass::Sell_Mode_Control')
  }

  Repair_Mode_Control(_control: number): void {
    throw new Untranslated('DisplayClass::Repair_Mode_Control')
  }

  Flag_Cell(_cell: number): void {
    throw new Untranslated('DisplayClass::Flag_Cell')
  }

  Is_Cell_Flagged(_cell: number): boolean {
    throw new Untranslated('DisplayClass::Is_Cell_Flagged')
  }

  Compute_Start_Pos(): void {
    throw new Untranslated('DisplayClass::Compute_Start_Pos')
  }

  Mouse_Right_Press(): void {
    throw new Untranslated('DisplayClass::Mouse_Right_Press')
  }

  Mouse_Left_Press(_x: number, _y: number): void {
    throw new Untranslated('DisplayClass::Mouse_Left_Press')
  }

  Mouse_Left_Up(_cell: number, _shadow: boolean, _object: ObjectClass | null, _action: number, _wsmall?: boolean): void {
    throw new Untranslated('DisplayClass::Mouse_Left_Up')
  }

  Mouse_Left_Held(_x: number, _y: number): void {
    throw new Untranslated('DisplayClass::Mouse_Left_Held')
  }

  Mouse_Left_Release(_cell: number, _x: number, _y: number, _object: ObjectClass | null, _action: number, _wsmall?: boolean): void {
    throw new Untranslated('DisplayClass::Mouse_Left_Release')
  }

  Redraw_Icons(): void {
    throw new Untranslated('DisplayClass::Redraw_Icons')
  }

  Redraw_OIcons(): void {
    throw new Untranslated('DisplayClass::Redraw_OIcons')
  }

  Redraw_Shadow(): void {
    throw new Untranslated('DisplayClass::Redraw_Shadow')
  }

  Good_Reinforcement_Cell(_outcell: number, _incell: number, _loco: number, _zone: number, _mzone: number): boolean {
    throw new Untranslated('DisplayClass::Good_Reinforcement_Cell')
  }
}
