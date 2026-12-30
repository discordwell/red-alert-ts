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

// Translated to TypeScript and changed: TEMPLATE.CPP and its header.

import {
  MAP_CELL_W, MARK_DOWN, MARK_UP, OVERLAY_NONE, RTTI_TEMPLATE, SMUDGE_NONE, TEMPLATE_CLEAR1, TEMPLATE_NONE,
  Cell_Coord, Coord_Cell, G, Map, ObjectClass, TemplateTypeClass, TemplateTypes, Templates, type CCPtr,
} from './all.ts'
import { Get_Icon_Set_Map } from '../formats/iconset.ts'

export class TemplateClass extends ObjectClass {
  /** Set while a template that went onto the map is deleted, so that this does not lift it from the map again. */
  private static noup = false

  Class: CCPtr = -1

  static override Init(): void {
    Templates.Free_All()
  }

  override Mark(mark: number): boolean {
    const iset = this.Get_Image_Data() as Uint8Array | null
    if (iset !== null && super.Mark(mark)) {
      const map = Get_Icon_Set_Map(iset)
      const Class = this.Class_Of()

      for (let y = 0; y < Class.Height; y++) {
        for (let x = 0; x < Class.Width; x++) {
          const cell = ((Coord_Cell(this.Coord) + y * MAP_CELL_W + x) << 16) >> 16
          if (Map.In_Radar(cell)) {
            const cellptr = Map.Array[cell]!
            const number = y * Class.Width + x

            /*
            **	Determine if this logical icon actually maps to a real icon. If no real
            **	icon is associated with this logical position, then don't do any action
            **	since none is required.
            */
            const real = map[number] !== 0xFF

            if (real) {
              /*
              **	Lift the terrain object from the map.
              */
              if (mark === MARK_UP && !TemplateClass.noup) {
                if (cellptr.TType === Class.Type && cellptr.TIcon === number) {
                  cellptr.TType = TEMPLATE_NONE
                  cellptr.TIcon = 0
                }
              }

              /*
              **	Place the terrain object down.
              */
              if (mark === MARK_DOWN) {
                if (Class.Type === TEMPLATE_CLEAR1) {
                  cellptr.TType = TEMPLATE_NONE
                  cellptr.TIcon = 0
                } else {
                  cellptr.TType = Class.Type
                  cellptr.TIcon = number & 0xFF
                }

                /*
                **	Make sure that no overlays or smudges exist after
                **	placing the template down.
                */
                cellptr.Smudge = SMUDGE_NONE
                cellptr.SmudgeData = 0
                cellptr.Overlay = OVERLAY_NONE
                cellptr.OverlayData = 0
              }

              cellptr.Redraw_Objects()
              cellptr.Recalc_Attributes()
            }
          }
        }
      }

      /*
      **	When marking this template down onto the map, the map template numbers are update
      **	but the template is removed from existence. Make sure that the deletion of the
      **	template object doesn't also lift the template numbers up from the map.
      */
      if (mark === MARK_DOWN) {
        TemplateClass.noup = true
        this.Delete()
        TemplateClass.noup = false
      }
      return true
    }
    return false
  }

  /**
   * C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Templates.Avail() first.
   * A template that went onto the map has been deleted again, and is returned all the same.
   */
  static New(type: number, pos: number = -1): TemplateClass | null {
    const object = Templates.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Template(type, pos)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Template()
    this.IsActive = false
    Templates.Free(this)
  }

  Construct_Template(type: number, pos: number = -1): void {
    this.Construct_Object(RTTI_TEMPLATE, Templates.ID(this))
    this.Class = TemplateTypes.ID(TemplateTypes.Ptr(type))
    if (pos !== -1) {
      this.Unlimbo(Cell_Coord(pos))
    }
  }

  Destruct_Template(): void {
    if (G.GameActive) this.Limbo()
    this.Class = -1
    this.Destruct_Object()
  }

  // Of template.h.

  override Class_Of(): TemplateTypeClass {
    return TemplateTypes.Raw_Ptr(this.Class)
  }

  override Draw_It(_arg0: number, _arg1: number, _arg2: number): void {}
}
