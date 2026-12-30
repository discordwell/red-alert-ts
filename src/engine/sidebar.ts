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

// Translated to TypeScript and changed: SIDEBAR.CPP and its header.

import { BuildType, PowerClass, StageClass, Untranslated, type Ref } from './all.ts'

export class StripClass {
  Stage = new StageClass()
  X: number = 0
  Y: number = 0
  ID: number = 0
  IsToRedraw: boolean = false
  IsBuilding: boolean = false
  IsScrollingDown: boolean = false
  IsScrolling: boolean = false
  Flasher: number = 0
  TopIndex: number = 0
  Scroller: number = 0
  Slid: number = 0
  LastSlid: number = 0
  BuildableCount: number = 0
  Buildables: BuildType[] = Array.from({ length: 75 }, () => new BuildType())

  Add(_type: number, _ID: number): boolean {
    throw new Untranslated('SidebarClass::StripClass::Add')
  }

  Abandon_Production(_factory: number): boolean {
    throw new Untranslated('SidebarClass::StripClass::Abandon_Production')
  }

  Scroll(_up: boolean): boolean {
    throw new Untranslated('SidebarClass::StripClass::Scroll')
  }

  AI(_input: Ref<number>, _x: number, _y: number): boolean {
    throw new Untranslated('SidebarClass::StripClass::AI')
  }

  Draw_It(_complete: boolean): void {
    throw new Untranslated('SidebarClass::StripClass::Draw_It')
  }

  One_Time(_id: number): void {
    throw new Untranslated('SidebarClass::StripClass::One_Time')
  }

  Init_Clear(): void {
    throw new Untranslated('SidebarClass::StripClass::Init_Clear')
  }

  Init_IO(_id: number): void {
    throw new Untranslated('SidebarClass::StripClass::Init_IO')
  }

  Init_Theater(_theater: number): void {
    throw new Untranslated('SidebarClass::StripClass::Init_Theater')
  }

  Reload_LogoShapes(): void {
    throw new Untranslated('SidebarClass::StripClass::Reload_LogoShapes')
  }

  Recalc(): boolean {
    throw new Untranslated('SidebarClass::StripClass::Recalc')
  }

  Activate(): void {
    throw new Untranslated('SidebarClass::StripClass::Activate')
  }

  Deactivate(): void {
    throw new Untranslated('SidebarClass::StripClass::Deactivate')
  }

  Flag_To_Redraw(): void {
    throw new Untranslated('SidebarClass::StripClass::Flag_To_Redraw')
  }

  Factory_Link(_factory: number, _type: number, _id: number): boolean {
    throw new Untranslated('SidebarClass::StripClass::Factory_Link')
  }

  Get_Special_Cameo(_type: number): unknown {
    throw new Untranslated('SidebarClass::StripClass::Get_Special_Cameo')
  }
}

export class SidebarClass extends PowerClass {
  Column: StripClass[] = Array.from({ length: 2 }, () => new StripClass())
  IsSidebarActive: boolean = false
  IsToRedraw_Sidebar: boolean = false
  IsRepairActive: boolean = false
  IsUpgradeActive: boolean = false
  IsDemolishActive: boolean = false

  override One_Time(): void {
    throw new Untranslated('SidebarClass::One_Time')
  }

  override Init_Clear(): void {
    throw new Untranslated('SidebarClass::Init_Clear')
  }

  override Init_IO(): void {
    throw new Untranslated('SidebarClass::Init_IO')
  }

  override Init_Theater(_theater: number): void {
    throw new Untranslated('SidebarClass::Init_Theater')
  }

  Reload_Sidebar(): void {
    throw new Untranslated('SidebarClass::Reload_Sidebar')
  }

  override AI(_input: Ref<number>, _x: number, _y: number): void {
    throw new Untranslated('SidebarClass::AI')
  }

  override Draw_It(_complete: boolean): void {
    throw new Untranslated('SidebarClass::Draw_It')
  }

  override Refresh_Cells(_cell: number, _list: readonly number[]): void {
    throw new Untranslated('SidebarClass::Refresh_Cells')
  }

  Zoom_Mode_Control(): void {
    throw new Untranslated('SidebarClass::Zoom_Mode_Control')
  }

  Abandon_Production(_type: number, _factory: number): boolean {
    throw new Untranslated('SidebarClass::Abandon_Production')
  }

  Activate(_control: number): boolean {
    throw new Untranslated('SidebarClass::Activate')
  }

  Add(_type: number, _ID: number): boolean {
    throw new Untranslated('SidebarClass::Add')
  }

  Sidebar_Click(_input: Ref<number>, _x: number, _y: number): boolean {
    throw new Untranslated('SidebarClass::Sidebar_Click')
  }

  Recalc(): void {
    throw new Untranslated('SidebarClass::Recalc')
  }

  Factory_Link(_factory: number, _type: number, _id: number): boolean {
    throw new Untranslated('SidebarClass::Factory_Link')
  }

  Scroll(_up: boolean, _column: number): boolean {
    throw new Untranslated('SidebarClass::Scroll')
  }

  Activate_Repair(_control: number): boolean {
    throw new Untranslated('SidebarClass::Activate_Repair')
  }

  Activate_Upgrade(_control: number): boolean {
    throw new Untranslated('SidebarClass::Activate_Upgrade')
  }

  Activate_Demolish(_control: number): boolean {
    throw new Untranslated('SidebarClass::Activate_Demolish')
  }

  Which_Column(_type: number): number {
    throw new Untranslated('SidebarClass::Which_Column')
  }
}
