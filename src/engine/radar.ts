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

// Translated to TypeScript and changed: RADAR.CPP and its header.

import { DisplayClass, HouseClass, Untranslated, type Ref } from './all.ts'

export class RadarClass extends DisplayClass {
  RadX: number = 0
  RadOffX: number = 0
  RadY: number = 0
  RadOffY: number = 0
  RadWidth: number = 0
  RadHeight: number = 0
  RadIWidth: number = 0
  RadIHeight: number = 0
  RadPWidth: number = 0
  RadPHeight: number = 0
  IsToRedraw_Radar: boolean = false
  RadarCursorRedraw: boolean = false
  DoesRadarExist: boolean = false
  IsRadarActive: boolean = false
  IsRadarActivating: boolean = false
  IsRadarDeactivating: boolean = false
  IsRadarJammed: boolean = false
  IsPulseActive: boolean = false
  RadarPulseFrame: number = 0
  SpecialRadarFrame: number = 0
  RadarAnimFrame: number = 0
  RadarX: number = 0
  RadarY: number = 0
  RadarCellWidth: number = 0
  RadarCellHeight: number = 0
  RadarCell: number = 0
  BaseX: number = 0
  BaseY: number = 0
  RadarWidth: number = 0
  RadarHeight: number = 0
  IsZoomed: boolean = false
  IsPlayerNames: boolean = false
  IsHouseSpy: boolean = false
  ZoomFactor: number = 0
  SpyingOn: number = 0
  PixelPtr: number = 0
  PixelStack: Int16Array = new Int16Array(400)

  override One_Time(): void {
    throw new Untranslated('RadarClass::One_Time')
  }

  override Init_Clear(): void {
    throw new Untranslated('RadarClass::Init_Clear')
  }

  override Flag_Cell(_cell: number): void {
    throw new Untranslated('RadarClass::Flag_Cell')
  }

  override Map_Cell(_cell: number, _house: HouseClass | null): boolean {
    throw new Untranslated('RadarClass::Map_Cell')
  }

  Jam_Cell(_cell: number, _house: HouseClass | null): boolean {
    throw new Untranslated('RadarClass::Jam_Cell')
  }

  UnJam_Cell(_cell: number, _house: HouseClass | null): boolean {
    throw new Untranslated('RadarClass::UnJam_Cell')
  }

  override Click_Cell_Calc(_x: number, _y: number): number {
    throw new Untranslated('RadarClass::Click_Cell_Calc')
  }

  override AI(_input: Ref<number>, _x: number, _y: number): void {
    throw new Untranslated('RadarClass::AI')
  }

  override Draw_It(_complete?: boolean): void {
    throw new Untranslated('RadarClass::Draw_It')
  }

  override Refresh_Cells(_cell: number, _list: Int16Array | null): void {
    throw new Untranslated('RadarClass::Refresh_Cells')
  }

  override Set_Map_Dimensions(_x: number, _y: number, _w: number, _h: number): void {
    throw new Untranslated('RadarClass::Set_Map_Dimensions')
  }

  override Set_Tactical_Position(_coord: number): void {
    throw new Untranslated('RadarClass::Set_Tactical_Position')
  }

  Zoom_Mode(_cell: number): void {
    throw new Untranslated('RadarClass::Zoom_Mode')
  }

  Click_In_Radar(_x: Ref<number>, _y: Ref<number>, _change?: boolean): number {
    throw new Untranslated('RadarClass::Click_In_Radar')
  }

  Cell_XY_To_Radar_Pixel(_cellx: number, _celly: number, _x: Ref<number>, _y: Ref<number>): void {
    throw new Untranslated('RadarClass::Cell_XY_To_Radar_Pixel')
  }

  Is_Zoomable(): boolean {
    throw new Untranslated('RadarClass::Is_Zoomable')
  }

  Set_Radar_Position(_cell: number): void {
    throw new Untranslated('RadarClass::Set_Radar_Position')
  }

  Radar_Position(): number {
    throw new Untranslated('RadarClass::Radar_Position')
  }

  Radar_Activate(_control: number): boolean {
    throw new Untranslated('RadarClass::Radar_Activate')
  }

  Plot_Radar_Pixel(_cell: number): void {
    throw new Untranslated('RadarClass::Plot_Radar_Pixel')
  }

  Radar_Pixel(_cell: number): void {
    throw new Untranslated('RadarClass::Radar_Pixel')
  }

  Coord_To_Radar_Pixel(_coord: number, _x: Ref<number>, _y: Ref<number>): void {
    throw new Untranslated('RadarClass::Coord_To_Radar_Pixel')
  }

  Cursor_Cell(_cell: number, _value: number): void {
    throw new Untranslated('RadarClass::Cursor_Cell')
  }

  Mark_Radar(_x1: number, _y1: number, _x2: number, _y2: number, _value: number, _barlen: number): void {
    throw new Untranslated('RadarClass::Mark_Radar')
  }

  Radar_Cursor(_forced?: number): void {
    throw new Untranslated('RadarClass::Radar_Cursor')
  }

  Render_Terrain(_cell: number, _x: number, _y: number, _size: number): void {
    throw new Untranslated('RadarClass::Render_Terrain')
  }

  Cell_On_Radar(_cell: number): boolean {
    throw new Untranslated('RadarClass::Cell_On_Radar')
  }

  Render_Infantry(_cell: number, _x: number, _y: number, _size: number): void {
    throw new Untranslated('RadarClass::Render_Infantry')
  }

  Render_Overlay(_cell: number, _x: number, _y: number, _size: number): void {
    throw new Untranslated('RadarClass::Render_Overlay')
  }

  Radar_Anim(): void {
    throw new Untranslated('RadarClass::Radar_Anim')
  }

  Is_Radar_Active(): boolean {
    throw new Untranslated('RadarClass::Is_Radar_Active')
  }

  Is_Radar_Existing(): boolean {
    throw new Untranslated('RadarClass::Is_Radar_Existing')
  }

  Player_Names(_on: boolean): void {
    throw new Untranslated('RadarClass::Player_Names')
  }

  Is_Player_Names(): number {
    throw new Untranslated('RadarClass::Is_Player_Names')
  }

  Spying_On_House(): boolean {
    throw new Untranslated('RadarClass::Spying_On_House')
  }

  Draw_Names(): void {
    throw new Untranslated('RadarClass::Draw_Names')
  }

  Draw_House_Info(): boolean {
    throw new Untranslated('RadarClass::Draw_House_Info')
  }

  Is_Zoomed(): number {
    throw new Untranslated('RadarClass::Is_Zoomed')
  }

  Get_Jammed(): boolean {
    throw new Untranslated('RadarClass::Get_Jammed')
  }

  Set_Jammed(_jam: boolean): void {
    throw new Untranslated('RadarClass::Set_Jammed')
  }

  Spy_Next_House(): boolean {
    throw new Untranslated('RadarClass::Spy_Next_House')
  }

  Activate_Pulse(): void {
    throw new Untranslated('RadarClass::Activate_Pulse')
  }
}
