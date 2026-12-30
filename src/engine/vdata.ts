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

// Translated to TypeScript and changed: VDATA.CPP, and VesselTypeClass of TYPE.H.

import {
  ANIM_FBALL1, DIR_MAX, DIR_N, DIR_S, MAP_CELL_W, MISSION_GUARD, REFRESH_EOL, REMAP_NORMAL, RTTI_VESSELTYPE, SPEED_FLOAT, TXT_CA, TXT_CARRIER, TXT_DD,
  TXT_MISSILESUB, TXT_PT, TXT_SS, TXT_TRANSPORT, VESSEL_CA, VESSEL_CARRIER, VESSEL_COUNT, VESSEL_DD, VESSEL_FIRST, VESSEL_MISSILESUB, VESSEL_NONE,
  VESSEL_PT, VESSEL_SS, VESSEL_TRANSPORT,
  Cell_Coord, HouseClass, HouseTypes, Normal_Move_Point, ObjectClass, Random_Pick, TechnoTypeClass, VesselClass, VesselTypes, XY_Coord,
  type AnimType, type Ref, type VesselType,
} from './all.ts'
import { MixFileClass } from '../formats/mixfile.ts'

/*
**	The vessel types, in the order of the parameters of Construct_VesselType. The rows:
**	  type, name, ininame, explosion;
**	  vertical offset, then the primary and the secondary weapon along the turret and beside it;
**	  only eight facings, nominal, turret;
**	  rotation stages, turret offset.
*/
type VesselTypeParameters = Readonly<Parameters<VesselTypeClass['Construct_VesselType']>>

// Submarine
const VesselSubmarine: VesselTypeParameters = [
  VESSEL_SS, TXT_SS, 'SS', ANIM_FBALL1,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, true, false,
  8, 14,
]

// Destroyer
const VesselDestroyer: VesselTypeParameters = [
  VESSEL_DD, TXT_DD, 'DD', ANIM_FBALL1,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, true, true,
  8, 14,
]

// Cruiser
const VesselCruiser: VesselTypeParameters = [
  VESSEL_CA, TXT_CA, 'CA', ANIM_FBALL1,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, true, true,
  8, 14,
]

// Transport
const VesselTransport: VesselTypeParameters = [
  VESSEL_TRANSPORT, TXT_TRANSPORT, 'LST', ANIM_FBALL1,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, true, false,
  0, 0,
]

// Gun Boat
const VesselPTBoat: VesselTypeParameters = [
  VESSEL_PT, TXT_PT, 'PT', ANIM_FBALL1,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, true, true,
  8, 14,
]

// Missile Submarine
const VesselMissileSubmarine: VesselTypeParameters = [
  VESSEL_MISSILESUB, TXT_MISSILESUB, 'MSUB', ANIM_FBALL1,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, true, false,
  8, 14,
]

// Transport
const VesselCarrier: VesselTypeParameters = [
  VESSEL_CARRIER, TXT_CARRIER, 'CARR', ANIM_FBALL1,
  0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
  false, true, false,
  0, 0,
]

const _ship: readonly number[] = [
  -3, -2, -1, 1, 2, 3,
  -MAP_CELL_W, -(MAP_CELL_W + 1), -(MAP_CELL_W - 1), -(MAP_CELL_W + 2), -(MAP_CELL_W - 2),
  MAP_CELL_W, MAP_CELL_W + 1, MAP_CELL_W - 1, MAP_CELL_W + 2, MAP_CELL_W - 2,
  REFRESH_EOL,
]

export class VesselTypeClass extends TechnoTypeClass {
  IsPieceOfEight: boolean = false
  Type: number = 0
  TurretOffset: number = 0
  Mission: number = 0
  Explosion: number = 0
  MaxSize: number = 0

  /** C++ new: null when the heap is full. */
  static New(...vessel: VesselTypeParameters): VesselTypeClass | null {
    const object = VesselTypes.Allocate()
    if (object === null) return null
    object.Construct_VesselType(...vessel)
    return object
  }

  /** C++ delete. */
  Delete(): void {
    this.Destruct_VesselType()
    VesselTypes.Free(this)
  }

  Construct_VesselType(
    type: VesselType, name: number, ininame: string, exp: AnimType,
    verticaloffset: number, primaryoffset: number, primarylateral: number, secondaryoffset: number, secondarylateral: number,
    is_eight: boolean, is_nominal: boolean, is_turret_equipped: boolean,
    rotation: number, toffset: number,
  ): void {
    this.Construct_TechnoType(
      RTTI_VESSELTYPE,
      type,
      name,
      ininame,
      REMAP_NORMAL,
      verticaloffset,
      primaryoffset,
      primarylateral,
      secondaryoffset,
      secondarylateral,
      is_nominal,
      false,
      true,
      true,
      false,
      false,
      false,
      is_turret_equipped,
      true,
      true,
      rotation,
      SPEED_FLOAT,
    )
    this.IsPieceOfEight = is_eight
    this.Type = type
    this.TurretOffset = (toffset << 24) >> 24
    this.Mission = MISSION_GUARD
    this.Explosion = exp
    this.MaxSize = 0

    /*
    **	Forced vessel overrides from the default.
    */
    this.IsCrew = false
    this.Speed = SPEED_FLOAT
    this.IsScanner = true
  }

  Destruct_VesselType(): void {
    this.Destruct_TechnoType()
  }

  static Init_Heap(): void {
    /*
    **	These vessel type class objects must be allocated in the exact order that they
    **	are specified in the VesselType enumeration. This is necessary because the heap
    **	allocation block index serves double duty as the type number index.
    */
    for (const vessel of [
      VesselSubmarine, VesselDestroyer, VesselCruiser, VesselTransport, VesselPTBoat, VesselMissileSubmarine, VesselCarrier,
    ]) {
      VesselTypeClass.New(...vessel)
    }
  }

  static From_Name(name: string | null): VesselType {
    if (name !== null) {
      for (let classid = VESSEL_FIRST; classid < VESSEL_COUNT; classid++) {
        if (VesselTypeClass.As_Reference(classid).IniName.toLowerCase() === name.toLowerCase()) {
          return classid
        }
      }
    }
    return VESSEL_NONE
  }

  static As_Reference(type: VesselType): VesselTypeClass {
    return VesselTypes.Ptr(type)
  }

  static Init(_theater: number): void {}

  static override One_Time(): void {
    for (let index = VESSEL_FIRST; index < VESSEL_COUNT; index++) {
      const uclass = VesselTypeClass.As_Reference(index)
      // Level is unsigned in the C++, so -1 is its highest value.
      if ((uclass.Level | 0) !== -1 || index === VESSEL_CARRIER) {
        /*
        **	Fetch the supporting data files for the unit.
        */
        uclass.CameoData = MixFileClass.Retrieve(`${uclass.Graphic_Name()}ICON.SHP`)
      }

      /*
      **	Fetch a pointer to the unit's shape data.
      */
      uclass.ImageData = MixFileClass.Retrieve(`${uclass.Graphic_Name()}.SHP`)

      uclass.MaxSize = 26
    }
  }

  override Dimensions(width: Ref<number>, height: Ref<number>): void {
    width.Value = 48
    height.Value = 48
  }

  override Create_And_Place(cell: number, house: number): boolean {
    const unit = VesselClass.New(this.Type, house)
    if (unit !== null) {
      return unit.Unlimbo(Cell_Coord(cell), Random_Pick(DIR_N, DIR_MAX))
    }
    return false
  }

  override Create_One_Of(house: HouseClass | null): ObjectClass | null {
    return VesselClass.New(this.Type, HouseTypes.Raw_Ptr(house!.Class).House)
  }

  override Max_Pips(): number {
    return this.Max_Passengers()
  }

  override Overlap_List_Void(): readonly number[] {
    return _ship
  }

  Turret_Adjust(dir: number, x: Ref<number>, y: Ref<number>): void {
    // Two shorts in the C++, packed as Normal_Move_Point takes them.
    let point = XY_Coord(x.Value, y.Value)

    switch (this.Type) {
      case VESSEL_CA:
        point = Normal_Move_Point(point, dir, 22)
        x.Value = (point << 16) >> 16
        y.Value = (point >> 16) - 4
        break

      case VESSEL_PT:
        point = Normal_Move_Point(point, dir, 14)
        x.Value = (point << 16) >> 16
        y.Value = (point >> 16) + 1
        break

      case VESSEL_DD:
        point = Normal_Move_Point(point, dir + DIR_S, 8)
        x.Value = (point << 16) >> 16
        y.Value = (point >> 16) - 4
        break
    }
  }
}
