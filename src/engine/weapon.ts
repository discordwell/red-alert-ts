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

// Translated to TypeScript and changed: WEAPON.CPP and WEAPON.H.

import {
  ArmorName, BulletTypeClass, CCINIClass, WarheadTypeClass, Weapons, ANIM_NONE, ARMOR_COUNT, ARMOR_FIRST, ARMOR_NONE, BULLET_NONE, MPH_IMMOBILE, THREAT_AIR, THREAT_BOATS, THREAT_BUILDINGS, THREAT_INFANTRY,
  THREAT_NORMAL, THREAT_VEHICLES, VOC_NONE, WARHEAD_NONE, WEAPON_NONE,
} from './all.ts'

export class WeaponTypeClass {
  ID: number = 0
  IniName: string = ''
  IsTurboBoosted: boolean = false
  IsSupressed: boolean = false
  IsCamera: boolean = false
  IsElectric: boolean = false
  Burst: number = 0
  Bullet: BulletTypeClass | null = null
  Attack: number = 0
  MaxSpeed: number = 0
  WarheadPtr: WarheadTypeClass | null = null
  ROF: number = 0
  Range: number = 0 // LEPTON
  Sound: number = 0
  Anim: number = 0

  static New(name: string): WeaponTypeClass | null {
    const object = Weapons.Allocate()
    if (object === null) return null
    object.Construct_WeaponType(name)
    return object
  }

  Delete(): void {
    this.Destruct_WeaponType()
    Weapons.Free(this)
  }

  /** The C++ forgets IsTurboBoosted here. The heap has cleared it. */
  Construct_WeaponType(name: string): void {
    this.ID = Weapons.ID(this)
    this.IniName = name
    this.IsSupressed = false
    this.IsCamera = false
    this.IsElectric = false
    this.Burst = 1
    this.Bullet = null
    this.Attack = 0
    this.MaxSpeed = MPH_IMMOBILE
    this.WarheadPtr = null
    this.ROF = 0
    this.Range = 0
    this.Sound = VOC_NONE
    this.Anim = ANIM_NONE
  }

  Destruct_WeaponType(): void {
    this.IniName = ''
    this.Bullet = null
    this.WarheadPtr = null
  }

  Name(): string {
    return this.IniName
  }

  Read_INI(ini: CCINIClass): boolean {
    if (ini.Is_Present(this.Name())) {
      this.IsSupressed = ini.Get_Bool(this.Name(), 'Supress', this.IsSupressed)
      this.Burst = ini.Get_Int(this.Name(), 'Burst', this.Burst)
      this.Attack = ini.Get_Int(this.Name(), 'Damage', this.Attack)
      this.MaxSpeed = ini.Get_MPHType(this.Name(), 'Speed', this.MaxSpeed)
      this.ROF = ini.Get_Int(this.Name(), 'ROF', this.ROF)
      this.Range = ini.Get_Lepton(this.Name(), 'Range', this.Range)
      this.Sound = ini.Get_VocType(this.Name(), 'Report', this.Sound)
      this.Anim = ini.Get_AnimType(this.Name(), 'Anim', this.Anim)
      this.IsCamera = ini.Get_Bool(this.Name(), 'Camera', this.IsCamera)
      this.IsElectric = ini.Get_Bool(this.Name(), 'Charges', this.IsElectric)
      this.IsTurboBoosted = ini.Get_Bool(this.Name(), 'TurboBoost', this.IsTurboBoosted)

      let wtype = this.WarheadPtr !== null ? this.WarheadPtr.ID : WARHEAD_NONE
      wtype = ini.Get_WarheadType(this.Name(), 'Warhead', wtype)
      if (wtype !== WARHEAD_NONE) {
        this.WarheadPtr = WarheadTypeClass.As_Pointer(wtype)
      } else {
        this.WarheadPtr = null
      }

      let btype = this.Bullet !== null ? this.Bullet.ID : BULLET_NONE
      btype = ini.Get_BulletType(this.Name(), 'Projectile', btype)
      if (btype !== BULLET_NONE) {
        this.Bullet = BulletTypeClass.As_Reference(btype)
      } else {
        this.Bullet = null
      }

      return true
    }
    return false
  }

  static As_Pointer(weapon: number): WeaponTypeClass | null {
    if (weapon !== WEAPON_NONE) {
      return Weapons.Ptr(weapon)
    }
    return null
  }

  Allowed_Threats(): number {
    let threat = THREAT_NORMAL
    if (this.Bullet!.IsAntiAircraft) {
      threat = threat | THREAT_AIR
    }
    if (this.Bullet!.IsAntiGround) {
      threat = threat | THREAT_INFANTRY | THREAT_VEHICLES | THREAT_BOATS | THREAT_BUILDINGS
    }
    return threat
  }

  Is_Wall_Destroyer(): boolean {
    return this.WarheadPtr !== null && this.WarheadPtr.IsWallDestroyer
  }
}

export function Weapon_From_Name(name: string | null): number {
  if (!name) return WEAPON_NONE

  for (let index = 0; index < Weapons.Count(); index++) {
    if (Weapons.Ptr(index).Name().toLowerCase() === name.toLowerCase()) {
      return Weapons.Ptr(index).ID
    }
  }

  return WEAPON_NONE
}

export function Armor_From_Name(name: string | null): number {
  if (!name) return ARMOR_NONE

  for (let index = ARMOR_FIRST; index < ARMOR_COUNT; index++) {
    if (ArmorName[index]!.toLowerCase() === name.toLowerCase()) {
      return index
    }
  }

  return ARMOR_NONE
}
