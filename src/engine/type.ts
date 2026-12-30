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

// Translated to TypeScript and changed: TYPE.CPP and its header.

import { BuildingClass, CCINIClass, HouseClass, ObjectClass, Untranslated, WeaponTypeClass, type Ref } from './all.ts'

export class AbstractTypeClass {
  RTTI: number = 0
  ID: number = 0
  IniName: string = ''
  FullName: number = 0

  What_Am_I(): number {
    throw new Untranslated('AbstractTypeClass::What_Am_I')
  }

  As_Target(): number {
    throw new Untranslated('AbstractTypeClass::As_Target')
  }

  Coord_Fixup(_coord: number): number {
    throw new Untranslated('AbstractTypeClass::Coord_Fixup')
  }

  Full_Name(): number {
    throw new Untranslated('AbstractTypeClass::Full_Name')
  }

  Name(): string {
    throw new Untranslated('AbstractTypeClass::Name')
  }

  Set_Name(_buf: string): void {
    throw new Untranslated('AbstractTypeClass::Set_Name')
  }

  Get_Ownable(): number {
    throw new Untranslated('AbstractTypeClass::Get_Ownable')
  }

  Construct_AbstractType(_rtti: number, _id: number, _name: number, _ini: string): void {
    throw new Untranslated('AbstractTypeClass::AbstractTypeClass')
  }

  Destruct_AbstractType(): void {
    throw new Untranslated('AbstractTypeClass::~AbstractTypeClass')
  }
}

export class ObjectTypeClass extends AbstractTypeClass {
  GraphicName: string = ''
  IsCrushable: boolean = false
  IsStealthy: boolean = false
  IsSelectable: boolean = false
  IsLegalTarget: boolean = false
  IsInsignificant: boolean = false
  IsImmune: boolean = false
  IsSentient: boolean = false
  IsFootprint: boolean = false
  Armor: number = 0
  MaxStrength: number = 0
  ImageData: unknown = null // const void *
  DimensionData: unknown = null // Rect *
  RadarIcon: unknown = null // const void *

  static One_Time(): void {
    throw new Untranslated('ObjectTypeClass::One_Time')
  }

  Is_Foot(): boolean {
    throw new Untranslated('ObjectTypeClass::Is_Foot')
  }

  Graphic_Name(): string {
    throw new Untranslated('ObjectTypeClass::Graphic_Name')
  }

  Max_Pips(): number {
    throw new Untranslated('ObjectTypeClass::Max_Pips')
  }

  Dimensions(_width: Ref<number>, _height: Ref<number>): void {
    throw new Untranslated('ObjectTypeClass::Dimensions')
  }

  Create_And_Place(_arg0: number, _arg1?: number): boolean {
    throw new Untranslated('ObjectTypeClass::Create_And_Place')
  }

  Cost_Of(): number {
    throw new Untranslated('ObjectTypeClass::Cost_Of')
  }

  Time_To_Build(): number {
    throw new Untranslated('ObjectTypeClass::Time_To_Build')
  }

  Create_One_Of(_arg0: HouseClass | null): ObjectClass | null {
    throw new Untranslated('ObjectTypeClass::Create_One_Of')
  }

  Occupy_List(_placement?: boolean): readonly number[] {
    throw new Untranslated('ObjectTypeClass::Occupy_List')
  }

  Overlap_List_Void(): readonly number[] {
    throw new Untranslated('ObjectTypeClass::Overlap_List')
  }

  Who_Can_Build_Me(_intheory: boolean, _legal: boolean, _house: number): BuildingClass | null {
    throw new Untranslated('ObjectTypeClass::Who_Can_Build_Me')
  }

  Get_Cameo_Data(): unknown {
    throw new Untranslated('ObjectTypeClass::Get_Cameo_Data')
  }

  Get_Image_Data(): unknown {
    throw new Untranslated('ObjectTypeClass::Get_Image_Data')
  }

  Get_Radar_Data(): unknown {
    throw new Untranslated('ObjectTypeClass::Get_Radar_Data')
  }

  Construct_ObjectType(_rtti: number, _id: number, _is_sentient: boolean, _is_stealthy: boolean, _is_selectable: boolean, _is_legal_target: boolean, _is_insignificant: boolean, _is_immune: boolean, _is_footprint: boolean, _fullname: number, _name: string): void {
    throw new Untranslated('ObjectTypeClass::ObjectTypeClass')
  }

  Destruct_ObjectType(): void {
    throw new Untranslated('ObjectTypeClass::~ObjectTypeClass')
  }
}

export class TechnoTypeClass extends ObjectTypeClass {
  Remap: number = 0
  IsDoubleOwned: boolean = false
  IsInvisible: boolean = false
  IsLeader: boolean = false
  IsScanner: boolean = false
  IsNominal: boolean = false
  IsTheater: boolean = false
  IsTurretEquipped: boolean = false
  IsRepairable: boolean = false
  IsCrew: boolean = false
  IsRemappable: boolean = false
  IsCloakable: boolean = false
  IsSelfHealing: boolean = false
  IsExploding: boolean = false
  MZone: number = 0
  ThreatRange: number = 0
  MaxPassengers: number = 0
  SightRange: number = 0
  Cost: number = 0
  Level: number = 0
  Prerequisite: number = 0
  Risk: number = 0
  Reward: number = 0
  MaxSpeed: number = 0
  Speed: number = 0
  MaxAmmo: number = 0
  Ownable: number = 0
  CameoData: unknown = null // const void *
  Rotation: number = 0
  ROT: number = 0
  PrimaryWeapon: WeaponTypeClass | null = null
  SecondaryWeapon: WeaponTypeClass | null = null
  VerticalOffset: number = 0
  PrimaryOffset: number = 0
  PrimaryLateral: number = 0
  SecondaryOffset: number = 0
  SecondaryLateral: number = 0
  Points: number = 0

  Is_Two_Shooter(): boolean {
    throw new Untranslated('TechnoTypeClass::Is_Two_Shooter')
  }

  Legal_Placement(_pos: number): number {
    throw new Untranslated('TechnoTypeClass::Legal_Placement')
  }

  Raw_Cost(): number {
    throw new Untranslated('TechnoTypeClass::Raw_Cost')
  }

  Max_Passengers(): number {
    throw new Untranslated('TechnoTypeClass::Max_Passengers')
  }

  Repair_Cost(): number {
    throw new Untranslated('TechnoTypeClass::Repair_Cost')
  }

  Repair_Step(): number {
    throw new Untranslated('TechnoTypeClass::Repair_Step')
  }

  override Get_Cameo_Data(): unknown {
    throw new Untranslated('TechnoTypeClass::Get_Cameo_Data')
  }

  override Cost_Of(): number {
    throw new Untranslated('TechnoTypeClass::Cost_Of')
  }

  override Time_To_Build(): number {
    throw new Untranslated('TechnoTypeClass::Time_To_Build')
  }

  override Get_Ownable(): number {
    throw new Untranslated('TechnoTypeClass::Get_Ownable')
  }

  Read_INI(_ini: CCINIClass): boolean {
    throw new Untranslated('TechnoTypeClass::Read_INI')
  }

  Construct_TechnoType(_rtti: number, _id: number, _name: number, _ininame: string, _remap: number, _verticaloffset: number, _primaryoffset: number, _primarylateral: number, _secondaryoffset: number, _secondarylateral: number, _is_nominal: boolean, _is_stealthy: boolean, _is_selectable: boolean, _is_legal_target: boolean, _is_insignificant: boolean, _is_immune: boolean, _is_theater: boolean, _is_turret_equipped: boolean, _is_remappable: boolean, _is_footprint: boolean, _rotation: number, _speed: number): void {
    throw new Untranslated('TechnoTypeClass::TechnoTypeClass')
  }

  Destruct_TechnoType(): void {
    throw new Untranslated('TechnoTypeClass::~TechnoTypeClass')
  }
}
