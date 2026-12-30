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

// Translated to TypeScript and changed: the first three classes of TYPE.H, whose functions are in ABSTRACT.CPP, OBJECT.CPP and TECHNO.CPP.

import {
  AircraftTypeClass, BuildingClass, BuildingTypes, Buildings, CCINIClass, HouseClass, HouseTypes, Houses, InfantryTypeClass, Int_Times_Fixed, Map, NameIDOverride, NameOverride,
  ObjectClass, Rect_Is_Valid, Retrieve, Rule, Session, Shape_Dimensions, WeaponTypeClass, fixed,
  ARMOR_NONE, GAME_NORMAL, HOUSEF_ALLIES, HOUSEF_OTHERS, HOUSEF_SOVIET, MISSION_DECONSTRUCTION, MPH_IMMOBILE, MZONE_DESTROYER, MZONE_NORMAL, MZONE_WATER, REFRESH_EOL,
  RTTI_AIRCRAFTTYPE, RTTI_BUILDINGTYPE, RTTI_INFANTRYTYPE, RTTI_UNITTYPE, RTTI_VESSELTYPE, SPEED_FLOAT, STRUCTF_NONE, STRUCT_AIRSTRIP, STRUCT_HELIPAD, STRUCT_KENNEL, TARGET_MANTISSA, TICKS_PER_MINUTE, WEAPON_NONE,
  type Rect, type Ref,
} from './all.ts'

/** What strncpy and a closing zero leave of a text in a field of `size` bytes. */
const Fit = (text: string, size: number): string => text.slice(0, size - 1)

export abstract class AbstractTypeClass {
  RTTI: number = 0
  ID: number = 0
  IniName: string = '' // char[24]
  FullName: number = 0

  Construct_AbstractType(rtti: number, id: number, name: number, ini: string): void {
    this.RTTI = rtti
    this.ID = id
    this.FullName = name
    this.IniName = Fit(ini, 24)
  }

  Destruct_AbstractType(): void {}

  What_Am_I(): number {
    return this.RTTI
  }

  /** Build_Target of DEFINES.H, written out. */
  As_Target(): number {
    return (this.RTTI << TARGET_MANTISSA) | (this.ID & 0xFFFFFF)
  }

  Coord_Fixup(coord: number): number {
    return coord
  }

  /** The number of a text. Below zero it is a name of NameOverride, counted from -1. */
  Full_Name(): number {
    for (let index = 0; index < NameOverride.length; index++) {
      if (NameIDOverride[index] === (this.RTTI + 1) * 100 + this.ID) {
        return -(index + 1)
      }
    }
    return this.FullName
  }

  Name(): string {
    return this.IniName
  }

  Set_Name(buf: string): void {
    this.IniName = Fit(buf, 24)
  }

  Get_Ownable(): number {
    return HOUSEF_ALLIES | HOUSEF_SOVIET | HOUSEF_OTHERS
  }
}

const Single_Cell: readonly number[] = [0, REFRESH_EOL]
const No_Cell: readonly number[] = [REFRESH_EOL]

export abstract class ObjectTypeClass extends AbstractTypeClass {
  GraphicName: string = '' // char[256]
  IsCrushable: boolean = false
  IsStealthy: boolean = false
  IsSelectable: boolean = false
  IsLegalTarget: boolean = false
  IsInsignificant: boolean = false
  IsImmune: boolean = false
  IsSentient: boolean = false
  IsFootprint: boolean = false
  Armor: number = 0
  MaxStrength: number = 0 // unsigned short
  ImageData: unknown = null // const void *
  /** By the frame: the rectangle that its pixels fill, seen from the middle of the picture. For animations the engine makes the list, else drawing does. */
  DimensionData: (Rect | undefined)[] | null = null
  RadarIcon: unknown = null // const void *

  static SelectShapes: unknown = null // const void *
  static PipShapes: unknown = null // const void *

  Construct_ObjectType(
    rtti: number, id: number, is_sentient: boolean, is_stealthy: boolean, is_selectable: boolean, is_legal_target: boolean, is_insignificant: boolean,
    is_immune: boolean, is_footprint: boolean, name: number, ini: string,
  ): void {
    this.Construct_AbstractType(rtti, id, name, ini)
    this.IsCrushable = false
    this.IsStealthy = is_stealthy
    this.IsSelectable = is_selectable
    this.IsLegalTarget = is_legal_target
    this.IsInsignificant = is_insignificant
    this.IsImmune = is_immune
    this.IsSentient = is_sentient
    this.IsFootprint = is_footprint
    this.Armor = ARMOR_NONE
    this.MaxStrength = 0
    this.ImageData = null
    this.RadarIcon = null
  }

  Destruct_ObjectType(): void {}

  static One_Time(): void {
    ObjectTypeClass.SelectShapes = Retrieve('SELECT.SHP')
    ObjectTypeClass.PipShapes = Retrieve('PIPS.SHP')
  }

  Is_Foot(): boolean {
    return this.RTTI === RTTI_INFANTRYTYPE || this.RTTI === RTTI_UNITTYPE || this.RTTI === RTTI_VESSELTYPE || this.RTTI === RTTI_AIRCRAFTTYPE
  }

  Graphic_Name(): string {
    if (this.GraphicName !== '') return this.GraphicName
    return this.Name()
  }

  Max_Pips(): number {
    return 0
  }

  Dimensions(width: Ref<number>, height: Ref<number>): void {
    width.Value = 10
    height.Value = 10
  }

  abstract Create_And_Place(cell: number, house?: number): boolean

  Cost_Of(): number {
    return 0
  }

  Time_To_Build(): number {
    return 0
  }

  abstract Create_One_Of(house: HouseClass | null): ObjectClass | null

  Occupy_List(_placement = false): readonly number[] {
    return Single_Cell
  }

  Overlap_List_Void(): readonly number[] {
    return No_Cell
  }

  /** The building of `house` in which this can be made: the primary one, or else the last that fits. */
  Who_Can_Build_Me(intheory: boolean, legal: boolean, house: number): BuildingClass | null {
    let anybuilding: BuildingClass | null = null

    for (let index = 0; index < Buildings.Count(); index++) {
      const building = Buildings.Ptr(index)

      if (
        !building.IsInLimbo &&
        HouseTypes.Raw_Ptr(Houses.Raw_Ptr(building.House).Class).House === house &&
        BuildingTypes.Raw_Ptr(building.Class).ToBuild === this.RTTI &&
        building.Mission !== MISSION_DECONSTRUCTION && building.MissionQueue !== MISSION_DECONSTRUCTION &&
        ((1 << building.ActLike) & this.Get_Ownable()) !== 0 &&
        (!legal || Houses.Raw_Ptr(building.House).Can_Build_Objecttype_Housestype(this, building.ActLike)) &&
        (intheory || !building.In_Radio_Contact())
      ) {
        const type = BuildingTypes.Raw_Ptr(building.Class).Type

        // Only kennels make dogs, and only barracks make men.
        if (this.What_Am_I() === RTTI_INFANTRYTYPE) {
          if ((this as unknown as InfantryTypeClass).IsDog) {
            if (type === STRUCT_KENNEL) {
              if (building.IsLeader) return building
              anybuilding = building
            }
          } else {
            if (type !== STRUCT_KENNEL) {
              if (building.IsLeader) return building
              anybuilding = building
            }
          }
        } else {
          // Helipads make helicopters, and airstrips make what has fixed wings.
          if (this.What_Am_I() === RTTI_AIRCRAFTTYPE) {
            const air = this as unknown as AircraftTypeClass
            if ((type === STRUCT_HELIPAD && !air.IsFixedWing) || (type === STRUCT_AIRSTRIP && air.IsFixedWing)) {
              if (building.IsLeader) return building
              anybuilding = building
            }
          } else {
            if (building.IsLeader) return building
            anybuilding = building
          }
        }
      }
    }
    return anybuilding
  }

  Get_Cameo_Data(): unknown {
    return null
  }

  Get_Image_Data(): unknown {
    return this.ImageData
  }

  Get_Radar_Data(): unknown {
    return this.RadarIcon
  }

  /** What DimensionData holds for this frame, measured if it was not yet. The C++ has these lines at each use. */
  Frame_Dimensions(shapefile: unknown, shapenum: number): Rect {
    const known = this.DimensionData![shapenum]
    if (Rect_Is_Valid(known)) return known
    return (this.DimensionData![shapenum] = Shape_Dimensions(shapefile, shapenum))
  }
}

/** A percentage as a number from 0 to 255. */
function _Scale_To_256(val: number): number {
  val = Math.min(val, 100)
  val = Math.max(val, 0)
  val = Math.trunc((val * 256) / 100)
  val = Math.min(val, 255)
  return val
}

export abstract class TechnoTypeClass extends ObjectTypeClass {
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
  ThreatRange: number = 0 // LEPTON
  MaxPassengers: number = 0
  SightRange: number = 0
  Cost: number = 0
  /** Unsigned in the C++: the -1 of what nobody may build is 0xFFFFFFFF here, above every tech level. */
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

  static WakeShapes: Uint8Array | null = null
  static TurretShapes: Uint8Array | null = null
  static SamShapes: Uint8Array | null = null
  static MGunShapes: Uint8Array | null = null

  Construct_TechnoType(
    rtti: number, id: number, name: number, ininame: string, remap: number, verticaloffset: number, primaryoffset: number, primarylateral: number,
    secondaryoffset: number, secondarylateral: number, is_nominal: boolean, is_stealthy: boolean, is_selectable: boolean, is_legal_target: boolean,
    is_insignificant: boolean, is_immune: boolean, is_theater: boolean, is_turret_equipped: boolean, is_remappable: boolean, is_footprint: boolean,
    rotation: number, speed: number,
  ): void {
    this.Construct_ObjectType(rtti, id, true, is_stealthy, is_selectable, is_legal_target, is_insignificant, is_immune, is_footprint, name, ininame)
    this.Remap = remap
    this.IsDoubleOwned = false
    this.IsInvisible = false
    this.IsLeader = false
    this.IsScanner = false
    this.IsNominal = is_nominal
    this.IsTheater = is_theater
    this.IsTurretEquipped = is_turret_equipped
    this.IsCrew = false
    this.IsRepairable = true
    this.IsRemappable = is_remappable
    this.IsCloakable = false
    this.IsSelfHealing = false
    this.IsExploding = false
    this.MZone = MZONE_NORMAL
    this.ThreatRange = 0
    this.MaxPassengers = 0
    this.SightRange = 0
    this.Cost = 0
    this.Level = 0xFFFFFFFF
    this.Prerequisite = STRUCTF_NONE
    this.Risk = 0
    this.Reward = 0
    this.MaxSpeed = MPH_IMMOBILE
    this.Speed = speed
    this.MaxAmmo = -1
    this.Ownable = 0
    this.CameoData = null
    this.Rotation = rotation
    this.ROT = 0
    this.PrimaryWeapon = null
    this.SecondaryWeapon = null
    this.VerticalOffset = verticaloffset
    this.PrimaryOffset = primaryoffset
    this.PrimaryLateral = primarylateral
    this.SecondaryOffset = secondaryoffset
    this.SecondaryLateral = secondarylateral
    this.Points = 0
  }

  Destruct_TechnoType(): void {}

  Is_Two_Shooter(): boolean {
    return this.PrimaryWeapon !== null && (this.PrimaryWeapon === this.SecondaryWeapon || this.PrimaryWeapon.Burst > 1)
  }

  Legal_Placement(pos: number): number {
    if (pos === -1) return 0

    const offset = this.Occupy_List(true)
    const build = this.What_Am_I() === RTTI_BUILDINGTYPE

    for (let index = 0; offset[index] !== REFRESH_EOL; index++) {
      const cell = ((pos + offset[index]!) << 16) >> 16
      if (!Map.In_Radar(cell)) return 0
      if (build) {
        if (!Map.Array[cell]!.Is_Clear_To_Build(this.Speed)) {
          return 0
        }
      } else {
        if (!Map.Array[cell]!.Is_Clear_To_Move(this.Speed, false, false)) {
          return 0
        }
      }
    }
    return 1
  }

  Raw_Cost(): number {
    return this.Cost
  }

  Max_Passengers(): number {
    return this.MaxPassengers
  }

  /**
   * A mine has less strength than a step repairs, and the original divides by zero. No click gives that order: a mine is whole or gone. Here it costs nothing.
   */
  Repair_Cost(): number {
    if (this.Is_Foot()) {
      return Int_Times_Fixed((this.Raw_Cost() / Math.trunc(this.MaxStrength / Rule.URepairStep)) | 0, Rule.URepairPercent)
    }
    return Int_Times_Fixed((this.Raw_Cost() / Math.trunc(this.MaxStrength / Rule.RepairStep)) | 0, Rule.RepairPercent)
  }

  Repair_Step(): number {
    if (this.Is_Foot()) {
      return Rule.URepairStep
    }
    return Rule.RepairStep
  }

  override Get_Cameo_Data(): unknown {
    return this.CameoData
  }

  override Cost_Of(): number {
    return this.Cost
  }

  override Time_To_Build(): number {
    return Int_Times_Fixed(Int_Times_Fixed(this.Cost, Rule.BuildSpeedBias), fixed(TICKS_PER_MINUTE, 1000))
  }

  override Get_Ownable(): number {
    if (this.IsDoubleOwned && Session.Type !== GAME_NORMAL) {
      return this.Ownable | HOUSEF_SOVIET | HOUSEF_ALLIES
    }
    return this.Ownable
  }

  Read_INI(ini: CCINIClass): boolean {
    if (ini.Is_Present(this.Name())) {
      const id = (this.RTTI + 1) * 100 + this.ID

      const buffer = ini.Get_String(this.Name(), 'Name', '', 256)
      if (buffer.length > 0) {
        for (let index = 0; index < NameOverride.length; index++) {
          if (NameIDOverride[index] === 0) {
            NameOverride[index] = buffer
            NameIDOverride[index] = id
            break
          }
        }
      }

      this.IsDoubleOwned = ini.Get_Bool(this.Name(), 'DoubleOwned', this.IsDoubleOwned)
      this.ThreatRange = ini.Get_Lepton(this.Name(), 'GuardRange', this.ThreatRange)
      this.IsExploding = ini.Get_Bool(this.Name(), 'Explodes', this.IsExploding)
      this.PrimaryWeapon = WeaponTypeClass.As_Pointer(ini.Get_WeaponType(this.Name(), 'Primary', this.PrimaryWeapon !== null ? this.PrimaryWeapon.ID : WEAPON_NONE))
      this.SecondaryWeapon = WeaponTypeClass.As_Pointer(ini.Get_WeaponType(this.Name(), 'Secondary', this.SecondaryWeapon !== null ? this.SecondaryWeapon.ID : WEAPON_NONE))
      this.IsCloakable = ini.Get_Bool(this.Name(), 'Cloakable', this.IsCloakable)
      this.IsCrushable = ini.Get_Bool(this.Name(), 'Crushable', this.IsCrushable)
      this.IsScanner = ini.Get_Bool(this.Name(), 'Sensors', this.IsScanner)
      this.Armor = ini.Get_ArmorType(this.Name(), 'Armor', this.Armor)
      this.Prerequisite = ini.Get_Buildings(this.Name(), 'Prerequisite', this.Prerequisite)
      this.MaxStrength = ini.Get_Int(this.Name(), 'Strength', this.MaxStrength) & 0xFFFF
      this.SightRange = ini.Get_Int(this.Name(), 'Sight', this.SightRange)
      this.Level = ini.Get_Int(this.Name(), 'TechLevel', this.Level | 0) >>> 0
      this.MaxSpeed = _Scale_To_256(ini.Get_Int(this.Name(), 'Speed', Int_Times_Fixed(100, fixed(this.MaxSpeed, 256))))
      this.Cost = ini.Get_Int(this.Name(), 'Cost', this.Cost)
      this.MaxAmmo = ini.Get_Int(this.Name(), 'Ammo', this.MaxAmmo)
      this.Risk = this.Reward = this.Points = ini.Get_Int(this.Name(), 'Points', this.Points)
      this.Ownable = ini.Get_Owners(this.Name(), 'Owner', this.Ownable)
      this.IsCrew = ini.Get_Bool(this.Name(), 'Crewed', this.IsCrew)
      this.IsRepairable = ini.Get_Bool(this.Name(), 'Repairable', this.IsRepairable)
      this.IsInvisible = ini.Get_Bool(this.Name(), 'Invisible', this.IsInvisible)
      this.IsSelfHealing = ini.Get_Bool(this.Name(), 'SelfHealing', this.IsSelfHealing)
      this.ROT = ini.Get_Int(this.Name(), 'ROT', this.ROT)
      this.MaxPassengers = ini.Get_Int(this.Name(), 'Passengers', this.MaxPassengers)
      // The C++ gives GraphicName as the default too, but Get_String empties the buffer first. So a section without Image ends an earlier one.
      this.GraphicName = ini.Get_String(this.Name(), 'Image', '', 256)

      this.IsLeader = false
      if (this.PrimaryWeapon !== null && this.PrimaryWeapon.Attack > 0) {
        this.IsLeader = true
      }

      if (this.PrimaryWeapon !== null && this.PrimaryWeapon.WarheadPtr !== null && this.PrimaryWeapon.WarheadPtr.IsWallDestroyer) {
        this.MZone = MZONE_DESTROYER
      }
      if (this.Speed === SPEED_FLOAT) {
        this.MZone = MZONE_WATER
      }

      return true
    }
    return false
  }
}
