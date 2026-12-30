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

// Translated to TypeScript and changed: BBDATA.CPP and its class in TYPE.H.

import { BulletTypes, CCINIClass, HouseClass, ObjectClass, ObjectTypeClass, Retrieve, BULLET_COUNT, BULLET_FIRST, RTTI_BULLETTYPE, TXT_NONE } from './all.ts'

export class BulletTypeClass extends ObjectTypeClass {
  IsHigh: boolean = false
  IsShadow: boolean = false
  IsArcing: boolean = false
  IsDropping: boolean = false
  IsInvisible: boolean = false
  IsProximityArmed: boolean = false
  IsFlameEquipped: boolean = false
  IsFueled: boolean = false
  IsFaceless: boolean = false
  IsInaccurate: boolean = false
  IsTranslucent: boolean = false
  IsAntiAircraft: boolean = false
  IsAntiGround: boolean = false
  IsAntiSub: boolean = false
  IsDegenerate: boolean = false
  IsSubSurface: boolean = false
  IsParachuted: boolean = false
  IsGigundo: boolean = false
  Type: number = 0
  ROT: number = 0 // unsigned char
  Arming: number = 0
  Tumble: number = 0

  static New(name: string): BulletTypeClass | null {
    const object = BulletTypes.Allocate()
    if (object === null) return null
    object.Construct_BulletType(name)
    return object
  }

  Delete(): void {
    this.Destruct_BulletType()
    BulletTypes.Free(this)
  }

  Construct_BulletType(name: string): void {
    this.Construct_ObjectType(RTTI_BULLETTYPE, BulletTypes.ID(this), true, true, false, false, true, true, false, TXT_NONE, name)
    this.IsHigh = false
    this.IsShadow = true
    this.IsArcing = false
    this.IsDropping = false
    this.IsInvisible = false
    this.IsProximityArmed = false
    this.IsFlameEquipped = false
    this.IsFueled = false
    this.IsFaceless = true
    this.IsInaccurate = false
    this.IsTranslucent = false
    this.IsAntiAircraft = false
    this.IsAntiGround = true
    this.IsAntiSub = false
    this.IsDegenerate = false
    this.IsSubSurface = false
    this.IsParachuted = false
    this.IsGigundo = false
    this.Type = this.ID
    this.ROT = 0
    this.Arming = 0
    this.Tumble = 0
  }

  Destruct_BulletType(): void {}

  /** In the order of BulletType, since the place in the heap is also the number of the type. */
  static Init_Heap(): void {
    BulletTypeClass.New('Invisible') // BULLET_INVISIBLE
    BulletTypeClass.New('Cannon') // BULLET_CANNON
    BulletTypeClass.New('Ack') // BULLET_ACK
    BulletTypeClass.New('Torpedo') // BULLET_TORPEDO
    BulletTypeClass.New('FROG') // BULLET_FROG
    BulletTypeClass.New('HeatSeeker') // BULLET_HEAT_SEEKER
    BulletTypeClass.New('LaserGuided') // BULLET_LASER_GUIDED
    BulletTypeClass.New('Lobbed') // BULLET_LOBBED
    BulletTypeClass.New('Bomblet') // BULLET_BOMBLET
    BulletTypeClass.New('Ballistic') // BULLET_BALLISTIC
    BulletTypeClass.New('Parachute') // BULLET_PARACHUTE
    BulletTypeClass.New('Fireball') // BULLET_FIREBALL
    BulletTypeClass.New('LeapDog') // BULLET_DOG
    BulletTypeClass.New('Catapult') // BULLET_CATAPULT
    BulletTypeClass.New('AAMissile') // BULLET_AAMISSILE
    BulletTypeClass.New('GPSSatellite') // BULLET_GPS_SATELLITE
    BulletTypeClass.New('NukeUp') // BULLET_NUKE_UP
    BulletTypeClass.New('NukeDown') // BULLET_NUKE_DOWN
  }

  static As_Reference(type: number): BulletTypeClass {
    return BulletTypes.Ptr(type)
  }

  static Init(_theater: number): void {}

  /** Loads the pictures. */
  static override One_Time(): void {
    for (let index = BULLET_FIRST; index < BULLET_COUNT; index++) {
      const bullet = BulletTypeClass.As_Reference(index)

      if (!bullet.IsInvisible) {
        bullet.ImageData = Retrieve(`${bullet.GraphicName}.SHP`)
      }
    }
  }

  Read_INI(ini: CCINIClass): boolean {
    if (ini.Is_Present(this.Name())) {
      this.Arming = ini.Get_Int(this.Name(), 'Arm', this.Arming)
      this.ROT = ini.Get_Int(this.Name(), 'ROT', this.ROT) & 0xFF
      this.Tumble = ini.Get_Int(this.Name(), 'Frames', this.Tumble)
      this.IsHigh = ini.Get_Bool(this.Name(), 'High', this.IsHigh)
      this.IsShadow = ini.Get_Bool(this.Name(), 'Shadow', this.IsShadow)
      this.IsArcing = ini.Get_Bool(this.Name(), 'Arcing', this.IsArcing)
      this.IsDropping = ini.Get_Bool(this.Name(), 'Dropping', this.IsDropping)
      this.IsInvisible = ini.Get_Bool(this.Name(), 'Inviso', this.IsInvisible)
      this.IsProximityArmed = ini.Get_Bool(this.Name(), 'Proximity', this.IsProximityArmed)
      this.IsFlameEquipped = ini.Get_Bool(this.Name(), 'Animates', this.IsFlameEquipped)
      this.IsFueled = ini.Get_Bool(this.Name(), 'Ranged', this.IsFueled)
      this.IsInaccurate = ini.Get_Bool(this.Name(), 'Inaccuate', this.IsInaccurate) // Spelled so in the C++. "Inaccurate" in the rules has no effect.
      this.IsAntiAircraft = ini.Get_Bool(this.Name(), 'AA', this.IsAntiAircraft)
      this.IsAntiGround = ini.Get_Bool(this.Name(), 'AG', this.IsAntiGround)
      this.IsAntiSub = ini.Get_Bool(this.Name(), 'ASW', this.IsAntiSub)
      this.IsDegenerate = ini.Get_Bool(this.Name(), 'Degenerates', this.IsDegenerate)
      this.IsSubSurface = ini.Get_Bool(this.Name(), 'UnderWater', this.IsSubSurface)
      this.IsParachuted = ini.Get_Bool(this.Name(), 'Parachuted', this.IsParachuted)
      this.IsFaceless = !ini.Get_Bool(this.Name(), 'Rotates', !this.IsFaceless)
      this.IsTranslucent = ini.Get_Bool(this.Name(), 'Translucent', this.IsTranslucent)
      this.IsGigundo = ini.Get_Bool(this.Name(), 'Gigundo', this.IsGigundo)
      this.GraphicName = ini.Get_String(this.Name(), 'Image', 'none', 256)
      return true
    }
    return false
  }

  override Create_And_Place(_cell: number, _house?: number): boolean {
    return false
  }

  override Create_One_Of(_house: HouseClass | null): ObjectClass | null {
    return null
  }
}
