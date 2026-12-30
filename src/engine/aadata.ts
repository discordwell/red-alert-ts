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

// Translated to TypeScript and changed: AADATA.CPP, and AircraftTypeClass of TYPE.H.

import {
  AIRCRAFT_BADGER, AIRCRAFT_COUNT, AIRCRAFT_FIRST, AIRCRAFT_HIND, AIRCRAFT_LONGBOW, AIRCRAFT_MIG, AIRCRAFT_NONE, AIRCRAFT_TRANSPORT, AIRCRAFT_U2,
  AIRCRAFT_YAK, MAP_CELL_W, MISSION_HUNT, REFRESH_EOL, REMAP_NORMAL, RTTI_AIRCRAFTTYPE, SPEED_WINGED, STRUCT_AIRSTRIP, STRUCT_HELIPAD, STRUCT_NONE,
  TXT_BADGER, TXT_HELI, TXT_MIG, TXT_ORCA, TXT_TRANS, TXT_U2, TXT_YAK,
  AircraftClass, AircraftTypes, HouseClass, HouseTypes, ObjectClass, TechnoTypeClass,
  type AircraftType, type MissionType, type Ref, type StructType,
} from './all.ts'
import { MixFileClass } from '../formats/mixfile.ts'

/*
**	The aircraft types, in the order of the parameters of Construct_AircraftType. The rows:
**	  type, name, ininame;
**	  vertical offset, then the primary weapon along the centerline and beside it;
**	  fixed wing, rotor, custom rotor, landable, stealthy, selectable, legal target, insignificant, immune;
**	  building to land at, landing speed, rotation stages, order.
*/
type AircraftTypeParameters = Readonly<Parameters<AircraftTypeClass['Construct_AircraftType']>>

// Badger bomber
const BadgerPlane: AircraftTypeParameters = [
  AIRCRAFT_BADGER, TXT_BADGER, 'BADR',
  0x0000, 0x0000, 0x0000,
  true, false, false, false, true, false, true, false, false,
  STRUCT_NONE, 0xFF, 16, MISSION_HUNT,
]

// Photo recon plane.
const U2Plane: AircraftTypeParameters = [
  AIRCRAFT_U2, TXT_U2, 'U2',
  0x0000, 0x0000, 0x0000,
  true, false, false, false, true, false, true, false, false,
  STRUCT_NONE, 0xFF, 16, MISSION_HUNT,
]

// Mig attack aircraft.
const MigPlane: AircraftTypeParameters = [
  AIRCRAFT_MIG, TXT_MIG, 'MIG',
  0x0000, 0x0020, 0x0020,
  true, false, false, false, true, true, true, false, false,
  STRUCT_AIRSTRIP, 0xC0, 16, MISSION_HUNT,
]

// Yak attack aircraft.
const YakPlane: AircraftTypeParameters = [
  AIRCRAFT_YAK, TXT_YAK, 'YAK',
  0x0000, 0x0020, 0x0020,
  true, false, false, false, true, true, true, false, false,
  STRUCT_AIRSTRIP, 0xFF, 16, MISSION_HUNT,
]

// Transport helicopter.
const TransportHeli: AircraftTypeParameters = [
  AIRCRAFT_TRANSPORT, TXT_TRANS, 'TRAN',
  0x0000, 0x0000, 0x0000,
  false, true, true, true, true, true, true, false, false,
  STRUCT_NONE, 0xFF, 32, MISSION_HUNT,
]

// Longbow attack helicopter
const AttackHeli: AircraftTypeParameters = [
  AIRCRAFT_LONGBOW, TXT_HELI, 'HELI',
  0x0000, 0x0040, 0x0000,
  false, true, false, false, true, true, true, false, false,
  STRUCT_HELIPAD, 0xFF, 32, MISSION_HUNT,
]

// Hind
const OrcaHeli: AircraftTypeParameters = [
  AIRCRAFT_HIND, TXT_ORCA, 'HIND',
  0x0000, 0x0040, 0x0000,
  false, true, false, false, true, true, true, false, false,
  STRUCT_HELIPAD, 0xFF, 32, MISSION_HUNT,
]

const _occupy: readonly number[] = [0, REFRESH_EOL]
const _overlap: readonly number[] = [
  -(MAP_CELL_W - 1), -MAP_CELL_W, -(MAP_CELL_W + 1), -1, 1, MAP_CELL_W - 1, MAP_CELL_W, MAP_CELL_W + 1, REFRESH_EOL,
]

export class AircraftTypeClass extends TechnoTypeClass {
  IsFixedWing: boolean = false
  IsLandable: boolean = false
  IsRotorEquipped: boolean = false
  IsRotorCustom: boolean = false
  Type: number = 0
  Mission: number = 0
  Building: number = 0
  LandingSpeed: number = 0

  static LRotorData: Uint8Array | null = null
  static RRotorData: Uint8Array | null = null

  /** C++ new: null when the heap is full. */
  static New(...aircraft: AircraftTypeParameters): AircraftTypeClass | null {
    const object = AircraftTypes.Allocate()
    if (object === null) return null
    object.Construct_AircraftType(...aircraft)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_AircraftType()
    AircraftTypes.Free(this)
  }

  Construct_AircraftType(
    airtype: AircraftType, name: number, ininame: string,
    verticaloffset: number, primaryoffset: number, primarylateral: number,
    is_fixedwing: boolean, is_rotorequipped: boolean, is_rotorcustom: boolean, is_landable: boolean, is_stealthy: boolean,
    is_selectable: boolean, is_legal_target: boolean, is_insignificant: boolean, is_immune: boolean,
    building: StructType, landingspeed: number, rotation: number, deforder: MissionType,
  ): void {
    this.Construct_TechnoType(
      RTTI_AIRCRAFTTYPE,
      airtype,
      name,
      ininame,
      REMAP_NORMAL,
      verticaloffset,
      primaryoffset,
      primarylateral,
      primaryoffset,
      primarylateral,
      false,
      is_stealthy,
      is_selectable,
      is_legal_target,
      is_insignificant,
      is_immune,
      false,
      false,
      true,
      true,
      rotation,
      SPEED_WINGED,
    )
    this.IsFixedWing = is_fixedwing
    this.IsLandable = is_landable
    this.IsRotorEquipped = is_rotorequipped
    this.IsRotorCustom = is_rotorcustom
    this.Type = airtype
    this.Mission = deforder
    this.Building = building
    this.LandingSpeed = landingspeed

    /*
    **	Forced aircraft overrides from the default.
    */
    this.Speed = SPEED_WINGED
  }

  Destruct_AircraftType(): void {
    this.Destruct_TechnoType()
  }

  static Init_Heap(): void {
    /*
    **	These aircraft type class objects must be allocated in the exact order that they
    **	are specified in the AircraftType enumeration. This is necessary because the heap
    **	allocation block index serves double duty as the type number index.
    */
    for (const aircraft of [TransportHeli, BadgerPlane, U2Plane, MigPlane, YakPlane, AttackHeli, OrcaHeli]) {
      AircraftTypeClass.New(...aircraft)
    }
  }

  static From_Name(name: string | null): AircraftType {
    if (name !== null) {
      for (let classid = AIRCRAFT_FIRST; classid < AIRCRAFT_COUNT; classid++) {
        if (AircraftTypeClass.As_Reference(classid).IniName.toLowerCase() === name.toLowerCase()) {
          return classid
        }
      }
    }
    return AIRCRAFT_NONE
  }

  static As_Reference(aircraft: AircraftType): AircraftTypeClass {
    return AircraftTypes.Ptr(aircraft)
  }

  static Init(_theater: number): void {}

  static override One_Time(): void {
    for (let index = AIRCRAFT_FIRST; index < AIRCRAFT_COUNT; index++) {
      const uclass = AircraftTypeClass.As_Reference(index)

      /*
      **	Fetch the supporting data files for the unit.
      */
      uclass.CameoData = MixFileClass.Retrieve(`${uclass.Graphic_Name()}ICON.SHP`)

      /*
      **	Generic shape for all houses load method.
      */
      uclass.ImageData = MixFileClass.Retrieve(`${uclass.Graphic_Name()}.SHP`)
    }

    AircraftTypeClass.LRotorData = MixFileClass.Retrieve('LROTOR.SHP')
    AircraftTypeClass.RRotorData = MixFileClass.Retrieve('RROTOR.SHP')
  }

  override Dimensions(width: Ref<number>, height: Ref<number>): void {
    if (this.Type === AIRCRAFT_BADGER) {
      width.Value = 56
      height.Value = 56
    } else {
      width.Value = 21
      height.Value = 20
    }
  }

  override Create_And_Place(_cell: number, _house: number): boolean {
    return false
  }

  override Create_One_Of(house: HouseClass | null): ObjectClass | null {
    return AircraftClass.New(this.Type, HouseTypes.Raw_Ptr(house!.Class).House)
  }

  override Occupy_List(_placement = false): readonly number[] {
    return _occupy
  }

  override Overlap_List_Void(): readonly number[] {
    return _overlap
  }

  override Max_Pips(): number {
    if (this.PrimaryWeapon !== null) {
      return 5
    }
    return this.Max_Passengers()
  }
}
