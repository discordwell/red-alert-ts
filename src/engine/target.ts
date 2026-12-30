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

// Translated to TypeScript and changed: TARGET.CPP and its header, with Build_Target of DEFINES.H, Target_Legal of FUNCTION.H and
// the Distance between two targets of COORD.CPP.

import {
  Aircraft, AircraftTypeClass, Anims, AnimTypeClass, Buildings, BuildingTypeClass, Bullets, BulletTypeClass, Cell_Coord, Cell_X, Cell_Y, Coord_Cell, Coord_X, Coord_Y, Distance, Infantry, InfantryTypeClass, Map, Overlays, OverlayTypeClass, RTTI_AIRCRAFT, RTTI_AIRCRAFTTYPE, RTTI_ANIM, RTTI_BUILDING, RTTI_BUILDINGTYPE, RTTI_BULLET, RTTI_BULLETTYPE, RTTI_CELL, RTTI_INFANTRY, RTTI_INFANTRYTYPE, RTTI_NONE, RTTI_OVERLAY, RTTI_SMUDGE, RTTI_TEAM, RTTI_TEAMTYPE, RTTI_TEMPLATE, RTTI_TERRAIN, RTTI_TRIGGER, RTTI_TRIGGERTYPE, RTTI_UNIT, RTTI_UNITTYPE, RTTI_VESSEL, RTTI_VESSELTYPE, Smudges, SmudgeTypeClass, TARGET_MANTISSA, TARGET_NONE, Teams, TeamTypes, Terrains, TerrainTypeClass, Triggers, TriggerTypes, Units, UnitTypeClass, Vessels, VesselTypeClass, XY_Coord,
  type AbstractClass, type AbstractTypeClass, type AircraftClass, type AnimClass, type BuildingClass, type BulletClass, type CellClass, type InfantryClass, type ObjectClass, type TeamClass, type TeamTypeClass, type TechnoClass, type TechnoTypeClass, type TerrainClass, type TriggerClass, type TriggerTypeClass, type UnitClass, type VesselClass,
} from './all.ts'

/**
 * What an object aims at or goes to: the kind in the upper 8 bits, and in the lower 24 the place in the heap of that kind. TARGET_NONE is 0.
 *
 * For a cell the lower 24 bits hold Y and X with 12 bits each, in units of 16 leptons, so such a target can be any spot. Only TargetClass_Cell
 * puts the number of the cell there.
 */
export type TARGET = number

export const Build_Target = (kind: number, value: number): TARGET => (kind << TARGET_MANTISSA) | (value & 0xFFFFFF)
export const Target_Kind = (a: TARGET): number => a >>> TARGET_MANTISSA
export const Target_Value = (a: TARGET): number => a & 0xFFFFFF
export const Target_Legal = (target: TARGET): boolean => target !== TARGET_NONE

export const Is_Target_Team = (a: TARGET): boolean => Target_Kind(a) === RTTI_TEAM
export const Is_Target_TeamType = (a: TARGET): boolean => Target_Kind(a) === RTTI_TEAMTYPE
export const Is_Target_Trigger = (a: TARGET): boolean => Target_Kind(a) === RTTI_TRIGGER
export const Is_Target_TriggerType = (a: TARGET): boolean => Target_Kind(a) === RTTI_TRIGGERTYPE
export const Is_Target_Infantry = (a: TARGET): boolean => Target_Kind(a) === RTTI_INFANTRY
export const Is_Target_Bullet = (a: TARGET): boolean => Target_Kind(a) === RTTI_BULLET
export const Is_Target_Terrain = (a: TARGET): boolean => Target_Kind(a) === RTTI_TERRAIN
export const Is_Target_Cell = (a: TARGET): boolean => Target_Kind(a) === RTTI_CELL
export const Is_Target_Unit = (a: TARGET): boolean => Target_Kind(a) === RTTI_UNIT
export const Is_Target_Vessel = (a: TARGET): boolean => Target_Kind(a) === RTTI_VESSEL
export const Is_Target_Building = (a: TARGET): boolean => Target_Kind(a) === RTTI_BUILDING
export const Is_Target_Template = (a: TARGET): boolean => Target_Kind(a) === RTTI_TEMPLATE
export const Is_Target_Aircraft = (a: TARGET): boolean => Target_Kind(a) === RTTI_AIRCRAFT
export const Is_Target_Animation = (a: TARGET): boolean => Target_Kind(a) === RTTI_ANIM
export const Is_Target_Object = (a: TARGET): boolean =>
  Target_Kind(a) === RTTI_TERRAIN ||
  Target_Kind(a) === RTTI_UNIT ||
  Target_Kind(a) === RTTI_VESSEL ||
  Target_Kind(a) === RTTI_INFANTRY ||
  Target_Kind(a) === RTTI_BUILDING ||
  Target_Kind(a) === RTTI_AIRCRAFT

// These give the object also when it is no longer active. Only As_Object, and As_Techno through it, look at IsActive.
export const As_Trigger = (target: TARGET): TriggerClass | null => (Is_Target_Trigger(target) ? Triggers.Raw_Ptr(Target_Value(target)) : null)
export const As_Team = (target: TARGET): TeamClass | null => (Is_Target_Team(target) ? Teams.Raw_Ptr(Target_Value(target)) : null)
export const As_TeamType = (target: TARGET): TeamTypeClass | null => (Is_Target_TeamType(target) ? TeamTypes.Raw_Ptr(Target_Value(target)) : null)
export const As_Animation = (target: TARGET): AnimClass | null => (Is_Target_Animation(target) ? Anims.Raw_Ptr(Target_Value(target)) : null)
export const As_Bullet = (target: TARGET): BulletClass | null => (Is_Target_Bullet(target) ? Bullets.Raw_Ptr(Target_Value(target)) : null)
export const As_Aircraft = (target: TARGET): AircraftClass | null => (Is_Target_Aircraft(target) ? Aircraft.Raw_Ptr(Target_Value(target)) : null)

export function As_Techno(target: TARGET): TechnoClass | null {
  const obj = As_Object(target)

  if (obj && obj.Is_Techno()) {
    return obj as TechnoClass
  }
  return null
}

export function As_Object(target: TARGET): ObjectClass | null {
  const val = Target_Value(target)
  let object: ObjectClass | null = null
  switch (Target_Kind(target)) {
    case RTTI_INFANTRY:
      object = Infantry.Raw_Ptr(val)
      break

    case RTTI_UNIT:
      object = Units.Raw_Ptr(val)
      break

    case RTTI_VESSEL:
      object = Vessels.Raw_Ptr(val)
      break

    case RTTI_BUILDING:
      object = Buildings.Raw_Ptr(val)
      break

    case RTTI_AIRCRAFT:
      object = Aircraft.Raw_Ptr(val)
      break

    case RTTI_TERRAIN:
      object = Terrains.Raw_Ptr(val)
      break

    case RTTI_BULLET:
      object = Bullets.Raw_Ptr(val)
      break

    case RTTI_ANIM:
      object = Anims.Raw_Ptr(val)
      break

    default:
      break
  }

  /*
  **	Special check to ensure that a target value that references an
  **	invalid object will not be converted back into an object pointer.
  **	This condition is rare, but could occur in a network game if the
  **	object it refers to is destroyed between the time an event message
  **	is sent and when it is received.
  */
  if (object !== null && !object.IsActive) {
    object = null
  }

  return object
}

export const As_Unit = (target: TARGET): UnitClass | null => (Is_Target_Unit(target) ? Units.Raw_Ptr(Target_Value(target)) : null)
export const As_Vessel = (target: TARGET): VesselClass | null => (Is_Target_Vessel(target) ? Vessels.Raw_Ptr(Target_Value(target)) : null)
export const As_Infantry = (target: TARGET): InfantryClass | null => (Is_Target_Infantry(target) ? Infantry.Raw_Ptr(Target_Value(target)) : null)
export const As_Building = (target: TARGET): BuildingClass | null => (Is_Target_Building(target) ? Buildings.Raw_Ptr(Target_Value(target)) : null)

export const As_Cell = (target: TARGET): number => Coord_Cell(As_Coord(target))

export function As_Coord(target: TARGET): number {
  if (Target_Legal(target)) {
    /*
    **	Cell target values are handled as a special case.
    */
    if (Is_Target_Cell(target)) {
      const v = Target_Value(target)

      const x = ((v & 0x0FFF) << 4) + 0x0008
      const y = (((v >> 12) & 0x0FFF) << 4) + 0x0008
      return XY_Coord(x, y)
    }

    /*
    **	Normal targets correspond to game objects. Fetch the object pointer and then ask it
    **	for the center coordinate. Return the center coordinate as the target's coordinate.
    */
    const obj = As_Object(target)
    if (obj !== null) {
      return obj.Target_Coord()
    }
  }

  /*
  **	An unrecognized target value results in a null coordinate value.
  */
  return 0x00000000
}

export function As_Movement_Coord(target: TARGET): number {
  if (Target_Legal(target)) {
    /*
    **	The original takes the value for the number of a cell, which it is not (see As_Coord). Nothing calls this function.
    */
    if (Is_Target_Cell(target)) {
      return Cell_Coord((Target_Value(target) << 16) >> 16)
    }

    /*
    **	Normal targets correspond to game objects. Fetch the object pointer and then ask it
    **	for the center coordinate. Return the center coordinate as the target's coordinate.
    */
    const obj = As_Object(target)
    if (obj) {
      return obj.Docking_Coord()
    }
  }

  /*
  **	An unrecognized target value results in a null coordinate value.
  */
  return 0x00000000
}

/** C++ As_Target(CELL): the center of the cell. As_Coord gives it back 8 leptons further east and south than Cell_Coord. */
export function As_Target_Cell(cell: number): TARGET {
  let x = Cell_X(cell)
  let y = Cell_Y(cell)

  x <<= 4
  y <<= 4

  x += 0x0008
  y += 0x0008

  return Build_Target(RTTI_CELL, (y << 12) | x)
}

/** C++ As_Target(COORDINATE): the spot, to 16 leptons. */
export function As_Target_Coordinate(coord: number): TARGET {
  let x = Coord_X(coord)
  let y = Coord_Y(coord)

  x >>= 4
  y >>= 4

  return Build_Target(RTTI_CELL, (y << 12) | x)
}

export function As_TechnoType(target: TARGET): TechnoTypeClass | null {
  const val = Target_Value(target)
  switch (Target_Kind(target)) {
    case RTTI_INFANTRYTYPE:
      return InfantryTypeClass.As_Reference(val)

    case RTTI_UNITTYPE:
      return UnitTypeClass.As_Reference(val)

    case RTTI_VESSELTYPE:
      return VesselTypeClass.As_Reference(val)

    case RTTI_AIRCRAFTTYPE:
      return AircraftTypeClass.As_Reference(val)

    case RTTI_BUILDINGTYPE:
      return BuildingTypeClass.As_Reference(val)
  }
  return null
}

export function As_TriggerType(target: TARGET): TriggerTypeClass | null {
  if (Target_Kind(target) === RTTI_TRIGGERTYPE) {
    return TriggerTypes.Raw_Ptr(Target_Value(target))
  }
  return null
}

/** C++ Distance(TARGET, TARGET). */
export const Distance_Target = (target1: TARGET, target2: TARGET): number => Distance(As_Coord(target1), As_Coord(target2))

/**
 * How an order (EventClass) reads the targets in it. In C++ they are objects of this class around a TARGET. Here they are the TARGET itself, and
 * the methods take it as their argument.
 */
export class xTargetClass {
  static Is_Valid(target: TARGET): boolean {
    return Target_Kind(target) !== RTTI_NONE
  }

  /** The original takes the place of an object on the map for the number of a type. */
  static As_TypeClass(target: TARGET): AbstractTypeClass | null {
    switch (Target_Kind(target)) {
      case RTTI_TEAMTYPE:
        return TeamTypes.Raw_Ptr(Target_Value(target))

      case RTTI_TRIGGERTYPE:
        return TriggerTypes.Raw_Ptr(Target_Value(target))

      case RTTI_BULLETTYPE:
        return BulletTypeClass.As_Reference(Target_Value(target))

      case RTTI_OVERLAY:
        return OverlayTypeClass.As_Reference(Target_Value(target))

      case RTTI_SMUDGE:
        return SmudgeTypeClass.As_Reference(Target_Value(target))

      case RTTI_UNIT:
        return UnitTypeClass.As_Reference(Target_Value(target))

      case RTTI_VESSEL:
        return VesselTypeClass.As_Reference(Target_Value(target))

      case RTTI_BUILDING:
        return BuildingTypeClass.As_Reference(Target_Value(target))

      case RTTI_INFANTRY:
        return InfantryTypeClass.As_Reference(Target_Value(target))

      case RTTI_AIRCRAFT:
        return AircraftTypeClass.As_Reference(Target_Value(target))

      case RTTI_TERRAIN:
        return TerrainTypeClass.As_Reference(Target_Value(target))

      case RTTI_ANIM:
        return AnimTypeClass.As_Reference(Target_Value(target))

      default:
        break
    }
    return null
  }

  // Unlike the function As_Object above, the methods do not look at IsActive.
  static As_Abstract(target: TARGET): AbstractClass | null {
    switch (Target_Kind(target)) {
      case RTTI_TEAM:
        return Teams.Raw_Ptr(Target_Value(target))

      case RTTI_BULLET:
        return Bullets.Raw_Ptr(Target_Value(target))

      case RTTI_OVERLAY:
        return Overlays.Raw_Ptr(Target_Value(target))

      case RTTI_SMUDGE:
        return Smudges.Raw_Ptr(Target_Value(target))

      case RTTI_UNIT:
        return Units.Raw_Ptr(Target_Value(target))

      case RTTI_VESSEL:
        return Vessels.Raw_Ptr(Target_Value(target))

      case RTTI_BUILDING:
        return Buildings.Raw_Ptr(Target_Value(target))

      case RTTI_INFANTRY:
        return Infantry.Raw_Ptr(Target_Value(target))

      case RTTI_AIRCRAFT:
        return Aircraft.Raw_Ptr(Target_Value(target))

      case RTTI_TERRAIN:
        return Terrains.Raw_Ptr(Target_Value(target))

      case RTTI_ANIM:
        return Anims.Raw_Ptr(Target_Value(target))

      default:
        break
    }
    return null
  }

  static As_Techno(target: TARGET): TechnoClass | null {
    switch (Target_Kind(target)) {
      case RTTI_UNIT:
        return Units.Raw_Ptr(Target_Value(target))

      case RTTI_VESSEL:
        return Vessels.Raw_Ptr(Target_Value(target))

      case RTTI_BUILDING:
        return Buildings.Raw_Ptr(Target_Value(target))

      case RTTI_INFANTRY:
        return Infantry.Raw_Ptr(Target_Value(target))

      case RTTI_AIRCRAFT:
        return Aircraft.Raw_Ptr(Target_Value(target))

      default:
        break
    }
    return null
  }

  static As_Object(target: TARGET): ObjectClass | null {
    switch (Target_Kind(target)) {
      case RTTI_TERRAIN:
        return Terrains.Raw_Ptr(Target_Value(target))

      case RTTI_SMUDGE:
        return Smudges.Raw_Ptr(Target_Value(target))

      case RTTI_OVERLAY:
        return Overlays.Raw_Ptr(Target_Value(target))

      case RTTI_BULLET:
        return Bullets.Raw_Ptr(Target_Value(target))

      case RTTI_ANIM:
        return Anims.Raw_Ptr(Target_Value(target))

      case RTTI_UNIT:
        return Units.Raw_Ptr(Target_Value(target))

      case RTTI_VESSEL:
        return Vessels.Raw_Ptr(Target_Value(target))

      case RTTI_BUILDING:
        return Buildings.Raw_Ptr(Target_Value(target))

      case RTTI_INFANTRY:
        return Infantry.Raw_Ptr(Target_Value(target))

      case RTTI_AIRCRAFT:
        return Aircraft.Raw_Ptr(Target_Value(target))

      default:
        break
    }
    return null
  }

  static As_Cell(target: TARGET): CellClass | null {
    if (Target_Kind(target) === RTTI_CELL) {
      return Map.Array[(Target_Value(target) << 16) >> 16]!
    }
    return null
  }

  /*
  **	Helper routines to combine testing for, and fetching a pointer to, the
  **	type of object indicated.
  */
  static As_TriggerType(target: TARGET): TriggerTypeClass | null {
    return Target_Kind(target) === RTTI_TRIGGERTYPE ? (xTargetClass.As_TypeClass(target) as TriggerTypeClass) : null
  }

  static As_TeamType(target: TARGET): TeamTypeClass | null {
    return Target_Kind(target) === RTTI_TEAMTYPE ? (xTargetClass.As_TypeClass(target) as TeamTypeClass) : null
  }

  static As_Terrain(target: TARGET): TerrainClass | null {
    return Target_Kind(target) === RTTI_TERRAIN ? (xTargetClass.As_Abstract(target) as TerrainClass) : null
  }

  static As_Bullet(target: TARGET): BulletClass | null {
    return Target_Kind(target) === RTTI_BULLET ? (xTargetClass.As_Abstract(target) as BulletClass) : null
  }

  static As_Anim(target: TARGET): AnimClass | null {
    return Target_Kind(target) === RTTI_ANIM ? (xTargetClass.As_Abstract(target) as AnimClass) : null
  }

  static As_Team(target: TARGET): TeamClass | null {
    return Target_Kind(target) === RTTI_TEAM ? (xTargetClass.As_Abstract(target) as TeamClass) : null
  }

  static As_Infantry(target: TARGET): InfantryClass | null {
    return Target_Kind(target) === RTTI_INFANTRY ? (xTargetClass.As_Techno(target) as InfantryClass) : null
  }

  static As_Unit(target: TARGET): UnitClass | null {
    return Target_Kind(target) === RTTI_UNIT ? (xTargetClass.As_Techno(target) as UnitClass) : null
  }

  static As_Building(target: TARGET): BuildingClass | null {
    return Target_Kind(target) === RTTI_BUILDING ? (xTargetClass.As_Techno(target) as BuildingClass) : null
  }

  static As_Aircraft(target: TARGET): AircraftClass | null {
    return Target_Kind(target) === RTTI_AIRCRAFT ? (xTargetClass.As_Techno(target) as AircraftClass) : null
  }

  static As_Vessel(target: TARGET): VesselClass | null {
    return Target_Kind(target) === RTTI_VESSEL ? (xTargetClass.As_Techno(target) as VesselClass) : null
  }
}

/** C++ TargetClass(): not valid, but not TARGET_NONE either, so Target_Legal takes it for a target. */
export const TargetClass_Void = (): TARGET => Build_Target(RTTI_NONE, (1 << TARGET_MANTISSA) - 1)
/** C++ TargetClass(RTTIType, int). */
export const TargetClass_Rtti_Int = (rtti: number, id: number): TARGET => Build_Target(rtti, id)
/** C++ TargetClass(CELL). The value is the number of the cell, not a spot as As_Target_Cell gives it, and nothing converts it later. */
export const TargetClass_Cell = (cell: number): TARGET => Build_Target(RTTI_CELL, cell)
/** C++ TargetClass(AbstractClass const *) and TargetClass(AbstractTypeClass const *). For null the C++ sets only the kind; the value is 0 here. */
export const TargetClass_Object = (ptr: AbstractClass | AbstractTypeClass | null): TARGET => (ptr !== null ? Build_Target(ptr.RTTI, ptr.ID) : TARGET_NONE)
/** C++ TargetClass(CellClass const *). For null as above. */
export const TargetClass_CellClass = (ptr: CellClass | null): TARGET => (ptr !== null ? Build_Target(RTTI_CELL, ptr.ID) : TARGET_NONE)
