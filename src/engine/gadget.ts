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

// Translated to TypeScript and changed: GADGET.CPP and its header.

import { Untranslated, type Ref } from './all.ts'

export class LinkClass {
  Next: LinkClass | null = null
  Prev: LinkClass | null = null

  Get_Next(): LinkClass | null {
    throw new Untranslated('LinkClass::Get_Next')
  }

  Get_Prev(): LinkClass | null {
    throw new Untranslated('LinkClass::Get_Prev')
  }

  Add(_object: LinkClass): LinkClass {
    throw new Untranslated('LinkClass::Add')
  }

  Add_Tail(_object: LinkClass): LinkClass {
    throw new Untranslated('LinkClass::Add_Tail')
  }

  Add_Head(_object: LinkClass): LinkClass {
    throw new Untranslated('LinkClass::Add_Head')
  }

  Head_Of_List(): LinkClass {
    throw new Untranslated('LinkClass::Head_Of_List')
  }

  Tail_Of_List(): LinkClass {
    throw new Untranslated('LinkClass::Tail_Of_List')
  }

  Zap(): void {
    throw new Untranslated('LinkClass::Zap')
  }

  Remove(): LinkClass | null {
    throw new Untranslated('LinkClass::Remove')
  }
}

export class GadgetClass extends LinkClass {
  X: number = 0
  Y: number = 0
  Width: number = 0
  Height: number = 0
  IsToRepaint: boolean = false
  IsSticky: boolean = false
  IsDisabled: boolean = false
  Flags: number = 0

  Input(): number {
    throw new Untranslated('GadgetClass::Input')
  }

  Draw_All(_forced?: boolean): void {
    throw new Untranslated('GadgetClass::Draw_All')
  }

  Delete_List(): void {
    throw new Untranslated('GadgetClass::Delete_List')
  }

  Extract_Gadget(_id: number): ControlClass | null {
    throw new Untranslated('GadgetClass::Extract_Gadget')
  }

  Flag_List_To_Redraw(): void {
    throw new Untranslated('GadgetClass::Flag_List_To_Redraw')
  }

  override Remove(): GadgetClass | null {
    throw new Untranslated('GadgetClass::Remove')
  }

  override Get_Next(): GadgetClass | null {
    throw new Untranslated('GadgetClass::Get_Next')
  }

  override Get_Prev(): GadgetClass | null {
    throw new Untranslated('GadgetClass::Get_Prev')
  }

  Disable(): void {
    throw new Untranslated('GadgetClass::Disable')
  }

  Enable(): void {
    throw new Untranslated('GadgetClass::Enable')
  }

  Get_ID(): number {
    throw new Untranslated('GadgetClass::Get_ID')
  }

  Flag_To_Redraw(): void {
    throw new Untranslated('GadgetClass::Flag_To_Redraw')
  }

  Peer_To_Peer(_arg0: number, _arg1: Ref<number>, _arg2: ControlClass): void {
    throw new Untranslated('GadgetClass::Peer_To_Peer')
  }

  Set_Focus(): void {
    throw new Untranslated('GadgetClass::Set_Focus')
  }

  Clear_Focus(): void {
    throw new Untranslated('GadgetClass::Clear_Focus')
  }

  Has_Focus(): boolean {
    throw new Untranslated('GadgetClass::Has_Focus')
  }

  Is_List_To_Redraw(): number {
    throw new Untranslated('GadgetClass::Is_List_To_Redraw')
  }

  Is_To_Redraw(): boolean {
    throw new Untranslated('GadgetClass::Is_To_Redraw')
  }

  Set_Position(_x: number, _y: number): void {
    throw new Untranslated('GadgetClass::Set_Position')
  }

  Draw_Me(_forced?: number): number {
    throw new Untranslated('GadgetClass::Draw_Me')
  }

  static Set_Color_Scheme(_scheme: unknown): void {
    throw new Untranslated('GadgetClass::Set_Color_Scheme')
  }

  static Get_Color_Scheme(): unknown {
    throw new Untranslated('GadgetClass::Get_Color_Scheme')
  }

  Sticky_Process(_flags: number): void {
    throw new Untranslated('GadgetClass::Sticky_Process')
  }

  Action(_flags: number, _key: Ref<number>): number {
    throw new Untranslated('GadgetClass::Action')
  }

  Clicked_On(_key: Ref<number>, _flags: number, _x: number, _y: number): number {
    throw new Untranslated('GadgetClass::Clicked_On')
  }
}

export class ControlClass extends GadgetClass {
  ID: number = 0
  Peer: GadgetClass | null = null

  Make_Peer(_gadget: GadgetClass): void {
    throw new Untranslated('ControlClass::Make_Peer')
  }

  override Draw_Me(_forced?: number): number {
    throw new Untranslated('ControlClass::Draw_Me')
  }

  override Get_ID(): number {
    throw new Untranslated('ControlClass::Get_ID')
  }

  override Action(_flags: number, _key: Ref<number>): number {
    throw new Untranslated('ControlClass::Action')
  }
}

export class ToggleClass extends ControlClass {
  IsPressed: boolean = false
  IsOn: boolean = false
  IsToggleType: boolean = false

  Turn_On(): void {
    throw new Untranslated('ToggleClass::Turn_On')
  }

  Turn_Off(): void {
    throw new Untranslated('ToggleClass::Turn_Off')
  }

  override Action(_flags: number, _key: Ref<number>): number {
    throw new Untranslated('ToggleClass::Action')
  }
}

export class ShapeButtonClass extends ToggleClass {
  ReflectButtonState: boolean = false
  ShapeData: unknown = null // const void *

  override Draw_Me(_forced?: number): number {
    throw new Untranslated('ShapeButtonClass::Draw_Me')
  }

  Set_Shape(_data: unknown): void {
    throw new Untranslated('ShapeButtonClass::Set_Shape')
  }

  Get_Shape_Data(): unknown {
    throw new Untranslated('ShapeButtonClass::Get_Shape_Data')
  }
}
