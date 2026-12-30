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

// Translated to TypeScript and changed: CCINI.CPP and its header.

import { TriggerTypeClass, Untranslated } from './all.ts'

export class CCINIClass {
  IsDigestPresent: boolean = false
  Digest: Uint8Array = new Uint8Array(20)

  Get_Buildings(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_Buildings')
  }

  Get_UnitType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_UnitType')
  }

  Get_AnimType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_AnimType')
  }

  Get_ArmorType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_ArmorType')
  }

  Get_BulletType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_BulletType')
  }

  Get_HousesType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_HousesType')
  }

  Get_Lepton(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_Lepton')
  }

  Get_MPHType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_MPHType')
  }

  Get_OverlayType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_OverlayType')
  }

  Get_SourceType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_SourceType')
  }

  Get_TerrainType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_TerrainType')
  }

  Get_TheaterType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_TheaterType')
  }

  Get_ThemeType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_ThemeType')
  }

  Get_TriggerType(_section: string, _entry: string): TriggerTypeClass | null {
    throw new Untranslated('CCINIClass::Get_TriggerType')
  }

  Get_VQType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_VQType')
  }

  Get_VocType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_VocType')
  }

  Get_WarheadType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_WarheadType')
  }

  Get_WeaponType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_WeaponType')
  }

  Get_Owners(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_Owners')
  }

  Get_CrateType(_section: string, _entry: string, _defvalue: number): number {
    throw new Untranslated('CCINIClass::Get_CrateType')
  }

  Put_Buildings(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_Buildings')
  }

  Put_AnimType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_AnimType')
  }

  Put_UnitType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_UnitType')
  }

  Put_ArmorType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_ArmorType')
  }

  Put_BulletType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_BulletType')
  }

  Put_HousesType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_HousesType')
  }

  Put_Lepton(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_Lepton')
  }

  Put_MPHType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_MPHType')
  }

  Put_VQType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_VQType')
  }

  Put_OverlayType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_OverlayType')
  }

  Put_Owners(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_Owners')
  }

  Put_SourceType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_SourceType')
  }

  Put_TerrainType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_TerrainType')
  }

  Put_TheaterType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_TheaterType')
  }

  Put_ThemeType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_ThemeType')
  }

  Put_TriggerType(_section: string, _entry: string, _value: TriggerTypeClass | null): boolean {
    throw new Untranslated('CCINIClass::Put_TriggerType')
  }

  Put_VocType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_VocType')
  }

  Put_WarheadType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_WarheadType')
  }

  Put_WeaponType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_WeaponType')
  }

  Put_CrateType(_section: string, _entry: string, _value: number): boolean {
    throw new Untranslated('CCINIClass::Put_CrateType')
  }

  Get_Unique_ID(): number {
    throw new Untranslated('CCINIClass::Get_Unique_ID')
  }

  Calculate_Message_Digest(): void {
    throw new Untranslated('CCINIClass::Calculate_Message_Digest')
  }

  Invalidate_Message_Digest(): void {
    throw new Untranslated('CCINIClass::Invalidate_Message_Digest')
  }
}
