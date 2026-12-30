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

// Translated to TypeScript and changed: ABSTRACT.CPP and its header. AbstractTypeClass of ABSTRACT.CPP is in type.ts.

import {
  As_Building, As_Coord, Build_Target, BuildingTypes, Coord_Cell, Direction, Direction_Cell, Distance, FACING_NONE, HOUSE_NONE, MOVE_OK, Untranslated,
} from './all.ts'

/** The base class of all game objects that exist on the battlefield. */
export class AbstractClass {
  /** The kind of object, and its place in the heap of that kind. */
  RTTI: number = 0
  ID: number = 0
  /** For vehicles the center, for buildings the upper left corner. */
  Coord: number = 0
  /** Above the ground, in leptons. */
  Height: number = 0
  IsActive: boolean = false

  Name(): string {
    return ''
  }

  Owner(): number {
    return HOUSE_NONE
  }

  As_Target(): number {
    return Build_Target(this.RTTI, this.ID)
  }

  What_Am_I(): number {
    return this.RTTI
  }

  Center_Coord(): number {
    return this.Coord
  }

  Target_Coord(): number {
    return this.Coord
  }

  Direction_Abstract(object: AbstractClass | null): number {
    return Direction(this.Center_Coord(), object!.Target_Coord())
  }

  Direction_Coordinate(coord: number): number {
    return Direction(this.Center_Coord(), coord)
  }

  Direction_Target(target: number): number {
    return Direction(this.Center_Coord(), As_Coord(target))
  }

  Direction_Cell(cell: number): number {
    return Direction_Cell(Coord_Cell(this.Center_Coord()), cell)
  }

  Distance_Target(target: number): number {
    /*
    **	Should subtract a fudge-factor distance for building targets.
    */
    const obj = As_Building(target)
    let dist = this.Distance_Coordinate(As_Coord(target))

    /*
    ** If the object is a building the adjust it by the average radius
    ** of the object.
    */
    if (obj) {
      const type = BuildingTypes.Deref(obj.Class)!
      dist -= (type.Width() + type.Height()) * (0x100 / 4)
      if (dist < 0) dist = 0
    }

    /*
    ** Return the distance to the target
    */
    return dist
  }

  Distance_Coordinate(coord: number): number {
    return Distance(this.Center_Coord(), coord)
  }

  Distance_Abstract(object: AbstractClass | null): number {
    return Distance(this.Center_Coord(), object!.Target_Coord())
  }

  Can_Enter_Cell(_cell: number, _facing: number = FACING_NONE): number {
    return MOVE_OK
  }

  AI(): void {}

  /** C++ delete, through a pointer to any class. Each class with a heap has its own. */
  Delete(): void {
    throw new Untranslated('AbstractClass::operator delete')
  }

  Construct_Abstract(rtti: number, id: number): void {
    this.RTTI = rtti
    this.ID = id
    this.Coord = 0xFFFFFFFF | 0
    this.Height = 0
  }

  Destruct_Abstract(): void {}
}
