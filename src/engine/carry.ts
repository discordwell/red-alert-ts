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

// Translated to TypeScript and changed: CARRY.CPP and its header, with the functions of LINK.CPP that the list of these objects needs.

import {
  BuildingClass, Cell_Coord, Coord_Cell, HOUSE_NONE, InfantryClass, RTTI_BUILDING, RTTI_INFANTRY, RTTI_NONE, RTTI_UNIT, RTTI_VESSEL, TechnoClass,
  UnitClass, VesselClass, BuildingTypes, G, InfantryTypes, UnitTypes, VesselTypes,
} from './all.ts'

/** An object that a mission hands on to a later one. `G.Carryover` is the first of their list. */
export class CarryoverClass {
  Next: CarryoverClass | null = null
  Prev: CarryoverClass | null = null

  RTTI: number = RTTI_NONE

  /** The object type that is to be carried over: a UnitType, InfantryType, StructType or VesselType, depending on the RTTI value. */
  Type = 0

  Cell = 0
  Strength = 0
  House: number = HOUSE_NONE

  constructor(techno: TechnoClass | null = null) {
    if (techno !== null) {
      this.RTTI = techno.What_Am_I()

      switch (this.RTTI) {
        case RTTI_UNIT:
          this.Type = UnitTypes.Raw_Ptr((techno as UnitClass).Class).Type
          break

        case RTTI_BUILDING:
          this.Type = BuildingTypes.Raw_Ptr((techno as BuildingClass).Class).Type
          break

        case RTTI_INFANTRY:
          this.Type = InfantryTypes.Raw_Ptr((techno as InfantryClass).Class).Type
          break

        case RTTI_VESSEL:
          this.Type = VesselTypes.Raw_Ptr((techno as VesselClass).Class).Type
          break

        default:
          break
      }

      this.House = techno.Owner()
      this.Strength = techno.Strength
      this.Cell = Coord_Cell(techno.Coord)
    }
  }

  /** Puts the object on the map. As in the original it always returns false. */
  Create(): boolean {
    let techno: TechnoClass | null = null

    switch (this.RTTI) {
      case RTTI_UNIT:
        techno = UnitClass.New(this.Type, this.House)
        break

      case RTTI_INFANTRY:
        techno = InfantryClass.New(this.Type, this.House)
        break

      case RTTI_BUILDING:
        techno = BuildingClass.New(this.Type, this.House)
        break

      case RTTI_VESSEL:
        techno = VesselClass.New(this.Type, this.House)
        break
    }

    if (techno !== null) {
      const oldscen = G.ScenarioInit !== 0 // A bool in the C++ too, so more than 1 comes back as 1.
      techno.Strength = this.Strength
      if (this.RTTI === RTTI_INFANTRY) {
        G.ScenarioInit = 0
      }
      techno.Unlimbo(Cell_Coord(this.Cell))
      if (this.RTTI === RTTI_INFANTRY) {
        G.ScenarioInit = oldscen ? 1 : 0
      }
    }

    return false
  }

  Get_Next(): CarryoverClass | null {
    return this.Next
  }

  Head_Of_List(): CarryoverClass {
    let link: CarryoverClass = this
    while (link.Prev !== null) {
      link = link.Prev
      if (link === this) break // Safety check
    }
    return link
  }

  Tail_Of_List(): CarryoverClass {
    let link: CarryoverClass = this
    while (link.Next !== null) {
      link = link.Next
      if (link === this) break // Safety check
    }
    return link
  }

  /** Puts this object at the end of the list that `list` is in. Returns the head of the list. */
  Add_Tail(list: CarryoverClass): CarryoverClass {
    const ptr = list.Tail_Of_List()

    ptr.Next = this
    this.Prev = ptr
    this.Next = null

    return this.Head_Of_List()
  }

  /** Takes this object out of its list. Returns the head of what is left. */
  Remove(): CarryoverClass | null {
    const head = this.Head_Of_List()
    const tail = this.Tail_Of_List()

    if (this.Prev !== null) {
      this.Prev.Next = this.Next
    }
    if (this.Next !== null) {
      this.Next.Prev = this.Prev
    }
    this.Prev = null
    this.Next = null

    if (head === this) {
      if (tail === this) {
        return null
      }
      return tail.Head_Of_List()
    }
    return head
  }
}
