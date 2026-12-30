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

// Translated to TypeScript and changed: VORTEX.CPP and its header.

import { ObjectClass, Untranslated } from './all.ts'

export class ChronalVortexClass {
  Position: number = 0
  AnimateDir: number = 0
  AnimateFrame: number = 0
  Animate: number = 0
  State: number = 0
  VortexRemapTables: unknown = null // unsigned char[16][256]
  LightningRemap: Uint8Array = new Uint8Array(256)
  Active: boolean = false
  StartShutdown: boolean = false
  StartHiding: boolean = false
  Hidden: boolean = false
  Theater: number = 0
  LastAttackFrame: number = 0
  ZapFrame: number = 0
  TargetObject: number = 0
  TargetDistance: number = 0
  HiddenFrame: number = 0
  XDir: number = 0
  YDir: number = 0
  DesiredXDir: number = 0
  DesiredYDir: number = 0
  Range: number = 0
  Speed: number = 0
  Damage: number = 0
  RenderBuffer: unknown = null // GraphicBufferClass *

  Detach_Target(_target: number): void {
    throw new Untranslated('ChronalVortexClass::Detach')
  }

  Appear(_coordinate: number): void {
    throw new Untranslated('ChronalVortexClass::Appear')
  }

  Disappear(): void {
    throw new Untranslated('ChronalVortexClass::Disappear')
  }

  AI(): void {
    throw new Untranslated('ChronalVortexClass::AI')
  }

  Render(): void {
    throw new Untranslated('ChronalVortexClass::Render')
  }

  Set_Redraw(): void {
    throw new Untranslated('ChronalVortexClass::Set_Redraw')
  }

  Setup_Remap_Tables(_theater: number): void {
    throw new Untranslated('ChronalVortexClass::Setup_Remap_Tables')
  }

  Is_Active(): boolean {
    throw new Untranslated('ChronalVortexClass::Is_Active')
  }

  Set_Target(_target: ObjectClass | null): void {
    throw new Untranslated('ChronalVortexClass::Set_Target')
  }

  Stop(): void {
    throw new Untranslated('ChronalVortexClass::Stop')
  }

  Get_Range(): number {
    throw new Untranslated('ChronalVortexClass::Get_Range')
  }

  Get_Speed(): number {
    throw new Untranslated('ChronalVortexClass::Get_Speed')
  }

  Get_Damage(): number {
    throw new Untranslated('ChronalVortexClass::Get_Damage')
  }

  Set_Range(_range: number): void {
    throw new Untranslated('ChronalVortexClass::Set_Range')
  }

  Set_Speed(_speed: number): void {
    throw new Untranslated('ChronalVortexClass::Set_Speed')
  }

  Set_Damage(_damage: number): void {
    throw new Untranslated('ChronalVortexClass::Set_Damage')
  }

  Build_Fading_Table(_palette: unknown, _dest: unknown, _color: number, _frac: number): void {
    throw new Untranslated('ChronalVortexClass::Build_Fading_Table')
  }

  Coordinate_Remap(_inbuffer: unknown, _x: number, _y: number, _width: number, _height: number, _remap_table: unknown): void {
    throw new Untranslated('ChronalVortexClass::Coordinate_Remap')
  }

  Attack(): void {
    throw new Untranslated('ChronalVortexClass::Attack')
  }

  Zap_Target(): void {
    throw new Untranslated('ChronalVortexClass::Zap_Target')
  }

  Movement(): void {
    throw new Untranslated('ChronalVortexClass::Movement')
  }

  Hide(): void {
    throw new Untranslated('ChronalVortexClass::Hide')
  }

  Show(): void {
    throw new Untranslated('ChronalVortexClass::Show')
  }
}

export function Coordinate_Remap(_inbuffer: unknown, _x: number, _y: number, _width: number, _height: number, _remap_table: unknown): void {
  throw new Untranslated('Coordinate_Remap')
}
