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

// Translated to TypeScript and changed: BASE.CPP and its header.

import {
  BuildingClass, BuildingTypeClass, CCINIClass, Coord_Cell, HOUSE_NONE, RTTI_BUILDING, STRUCT_NONE, BuildingTypes, G, HouseTypes, Map,
  type ObjectClass,
} from './all.ts'

/** A building that belongs to the base of the computer, and its cell. */
export class BaseNodeClass {
  Type: number
  Cell: number

  constructor(building: number, cell: number) {
    this.Type = building
    this.Cell = cell
  }
}

/** The pre-built base of the computer in a mission: what it builds, and builds again, in this order. */
export class BaseClass {
  Nodes: BaseNodeClass[] = []
  House = 0

  Init(): void {
    this.House = HOUSE_NONE
    this.Nodes.length = 0
  }

  Is_Built(index: number): boolean {
    return this.Get_Building(index) !== null
  }

  Get_Building(index: number): BuildingClass | null {
    const node = this.Nodes[index]!
    const cellptr = Map.Array[node.Cell]!

    /*
    ** Check the location on the map where this building should be; if it's
    ** there, return a pointer to it.
    */
    const obj: (ObjectClass | null)[] = [cellptr.Cell_Building()]
    for (const overlapper of cellptr.Overlapper) {
      if (overlapper !== null) {
        obj.push(overlapper)
      }
    }

    for (const it of obj) {
      if (it !== null &&
        Coord_Cell(it.Coord) === node.Cell &&
        it.What_Am_I() === RTTI_BUILDING &&
        BuildingTypes.Raw_Ptr((it as BuildingClass).Class).Type === node.Type) {

        return it as BuildingClass
      }
    }

    return null
  }

  Is_Node(obj: BuildingClass): boolean {
    return this.Get_Node_Building(obj) !== null
  }

  Get_Node_Building(obj: BuildingClass): BaseNodeClass | null {
    for (const node of this.Nodes) {
      if (BuildingTypes.Raw_Ptr(obj.Class).Type === node.Type && Coord_Cell(obj.Coord) === node.Cell) {
        return node
      }
    }
    return null
  }

  Get_Node_Int(index: number): BaseNodeClass {
    return this.Nodes[index]!
  }

  Get_Node_Cell(cell: number): BaseNodeClass | null {
    for (const node of this.Nodes) {
      if (cell === node.Cell) {
        return node
      }
    }
    return null
  }

  /** The first building of the list that does not stand, of this type or of any. */
  Next_Buildable(type: number = STRUCT_NONE): BaseNodeClass | null {
    for (let i = 0; i < this.Nodes.length; i++) {
      const node = this.Nodes[i]!

      /*
      ** For STRUCT_NONE, return the first hole found
      */
      if (type === STRUCT_NONE) {
        if (!this.Is_Built(i)) {
          return node
        }
      } else {
        /*
        ** For a "real" building type, return the first hold for that type
        */
        if (node.Type === type && !this.Is_Built(i)) {
          return node
        }
      }
    }

    return null
  }

  Read_INI(ini: CCINIClass): void {
    /*
    **	First, determine the house of the human player, and set the Base's house
    **	accordingly.
    */
    this.House = ini.Get_HousesType(BaseClass.INI_Name(), 'Player', HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House)

    /*
    **	Read the number of buildings that will go into the base node list
    */
    const count = ini.Get_Int(BaseClass.INI_Name(), 'Count', 0)

    /*
    **	Read each entry in turn, in the same order they were written out.
    */
    for (let i = 0; i < count; i++) {
      /*
      ** Get an INI entry: the type of the building and its cell. As strtok does, this passes over empty parts.
      */
      const uname = `${i}`.padStart(3, '0')
      const [type = '', cell = ''] = ini.Get_String(BaseClass.INI_Name(), uname, null, 128).split(',').filter((part) => part !== '')

      this.Nodes.push(new BaseNodeClass(BuildingTypeClass.From_Name(type), (Number.parseInt(cell, 10) << 16) >> 16))
    }
  }

  static INI_Name(): string {
    return 'Base'
  }
}
