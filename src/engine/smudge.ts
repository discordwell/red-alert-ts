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

// Translated to TypeScript and changed: SMUDGE.CPP and its header.

import {
  HOUSE_NONE, MAP_CELL_W, MARK_DOWN, OVERLAY_NONE, RTTI_SMUDGE, SMUDGE_CRATER1, SMUDGE_NONE, SPEED_TRACK,
  CCINIClass, CellClass, Cell_Coord, Coord_Cell, G, Map, ObjectClass, OverlayTypeClass, SmudgeTypeClass, SmudgeTypes, Smudges, type CCPtr,
} from './all.ts'

export class SmudgeClass extends ObjectClass {
  private static ToOwn: number = HOUSE_NONE

  Class: CCPtr = -1

  /**
   * C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Smudges.Avail() first.
   * A smudge that went onto the map has been deleted again, and is returned all the same.
   */
  static New(type: number, pos: number = -1, house: number = HOUSE_NONE): SmudgeClass | null {
    const object = Smudges.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Smudge(type, pos, house)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Smudge()
    this.IsActive = false
    Smudges.Free(this)
  }

  /** `pos` is a COORDINATE, or -1 for a smudge that stays off the map. */
  Construct_Smudge(type: number, pos: number = -1, house: number = HOUSE_NONE): void {
    this.Construct_Object(RTTI_SMUDGE, Smudges.ID(this))
    this.Class = SmudgeTypes.ID(SmudgeTypes.Ptr(type))
    if (pos !== -1) {
      SmudgeClass.ToOwn = house
      if (!this.Unlimbo(pos)) {
        this.Delete()
      } else {
        SmudgeClass.ToOwn = HOUSE_NONE
      }
    }
  }

  Destruct_Smudge(): void {
    if (G.GameActive) this.Limbo()
    this.Class = -1
    this.Destruct_Object()
  }

  static override Init(): void {
    Smudges.Free_All()
  }

  override Mark(mark: number): boolean {
    if (super.Mark(mark)) {
      if (mark === MARK_DOWN) {
        const origin = Coord_Cell(this.Coord)
        const Class = this.Class_Of()

        for (let w = 0; w < Class.Width; w++) {
          for (let h = 0; h < Class.Height; h++) {
            const newcell = ((origin + w + h * MAP_CELL_W) << 16) >> 16
            if (Map.In_Radar(newcell)) {
              const cell = Map.Array[newcell]!

              if (Class.IsBib) {
                cell.Smudge = Class.Type
                cell.SmudgeData = (w + h * Class.Width) & 0xFF
                cell.Owner = SmudgeClass.ToOwn
              } else {
                if (cell.Is_Clear_To_Move(SPEED_TRACK, true, true)) {
                  if (Class.IsCrater && cell.Smudge !== SMUDGE_NONE && SmudgeTypeClass.As_Reference(cell.Smudge).IsCrater) {
                    cell.SmudgeData = (cell.SmudgeData + 1) & 0xFF
                    cell.SmudgeData = Math.min(cell.SmudgeData, 4)
                  }

                  if (cell.Smudge === SMUDGE_NONE) {
                    /*
                    **	Special selection of a crater that starts as close to the
                    **	specified coordinate as possible.
                    */
                    if (Class.IsCrater) {
                      cell.Smudge = SMUDGE_CRATER1 + CellClass.Spot_Index(this.Coord)
                    } else {
                      cell.Smudge = Class.Type
                    }
                    cell.SmudgeData = 0
                  }
                }
              }

              /*
              **	Flag everything that might be overlapping this cell to redraw itself.
              */
              cell.Redraw_Objects()
            }
          }
        }

        /*
        **	Whether it was successful in placing, or not, delete the smudge object. It isn't
        **	needed once the map has been updated with the proper smudge data. Fake this object
        **	as if it were never placed down!
        */
        Map.Overlap_Up(Coord_Cell(this.Coord), this)
        this.IsDown = false
        this.IsInLimbo = true
        this.Delete()
        return true
      }
    }
    return false
  }

  Disown(cell: number): void {
    const Class = this.Class_Of()
    if (Class.IsBib) {
      for (let w = 0; w < Class.Width; w++) {
        for (let h = 0; h < Class.Height; h++) {
          const cellptr = Map.Array[((cell + w + h * MAP_CELL_W) << 16) >> 16]!

          if (cellptr.Overlay === OVERLAY_NONE || !OverlayTypeClass.As_Reference(cellptr.Overlay).IsWall) {
            cellptr.Smudge = SMUDGE_NONE
            cellptr.SmudgeData = 0
            if (!cellptr.IsFlagged) {
              cellptr.Owner = HOUSE_NONE
            }
            cellptr.Redraw_Objects()
          }
        }
      }
    }
  }

  static Read_INI(ini: CCINIClass): void {
    const len = ini.Entry_Count(SmudgeClass.INI_Name())
    for (let index = 0; index < len; index++) {
      const entry = ini.Get_Entry(SmudgeClass.INI_Name(), index)!

      const buf = ini.Get_String(SmudgeClass.INI_Name(), entry, null, 128)
      const tokens = buf.split(',').filter((token) => token !== '') // strtok skips empty ones
      const smudge = SmudgeTypeClass.From_Name(tokens[0] ?? '')
      if (smudge !== SMUDGE_NONE) {
        if (tokens[1] !== undefined) {
          let data = 0
          const cell = (parseInt(tokens[1], 10) << 16) >> 16
          if (tokens[2] !== undefined) data = parseInt(tokens[2], 10) | 0
          SmudgeClass.New(smudge, Cell_Coord(cell))
          const cellptr = Map.Array[cell]!
          if (cellptr.Smudge === smudge && data !== 0) {
            cellptr.SmudgeData = data & 0xFF
          }
        }
      }
    }
  }

  // Of smudge.h.

  static INI_Name(): string {
    return 'SMUDGE'
  }

  override Class_Of(): SmudgeTypeClass {
    return SmudgeTypes.Raw_Ptr(this.Class)
  }

  override Draw_It(_arg0: number, _arg1: number, _arg2: number): void {}
}
