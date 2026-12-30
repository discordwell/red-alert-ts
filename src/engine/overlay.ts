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

// Translated to TypeScript and changed: OVERLAY.CPP and its header.

import {
  GAME_NORMAL, HOUSE_NONE, LAND_TIBERIUM, MAP_CELL_TOTAL, MAP_CELL_W, MARK_DOWN, MZONE_CRUSHER, MZONE_NORMAL, OVERLAY_NONE, OVERLAY_STEEL_CRATE, OVERLAY_WATER_CRATE, OVERLAY_WOOD_CRATE, RTTI_OVERLAY,
  SPEED_FLOAT, SPEED_TRACK,
  Buildings, CCINIClass, Cell_Coord, Coord_Cell, Distance, G, Map, ObjectClass, OverlayTypeClass, OverlayTypes, Overlays, Session, type CCPtr,
} from './all.ts'
import { LCWStraw } from '../formats/lcw.ts'
import { BufferStraw } from '../formats/straw.ts'

/** Gives the cell of a wall to the owner of the nearest building. */
function Own_Wall(cell: number): void {
  let owner = HOUSE_NONE as number
  let distance = 0x7FFFFFFF
  for (let index = 0; index < Buildings.Count(); index++) {
    const building = Buildings.Ptr(index)
    const newdist = Distance(building.Center_Coord(), Cell_Coord(cell))
    if (newdist < distance) {
      distance = newdist
      owner = building.Owner()
    }
  }
  Map.Array[cell]!.Owner = owner
}

export class OverlayClass extends ObjectClass {
  /**
   * This is used to control the marking process of the overlay. If this is
   * set to a valid house number, then the cell that the overlay is marked down
   * upon will be flagged as being owned by the specified house.
   */
  private static ToOwn: number = HOUSE_NONE

  Class: CCPtr = -1

  static override Init(): void {
    Overlays.Free_All()
  }

  /**
   * C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Overlays.Avail() first.
   * An overlay that went onto the map has been deleted again, and is returned all the same.
   */
  static New(type: number, pos: number = -1, house: number = HOUSE_NONE): OverlayClass | null {
    const object = Overlays.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Overlay(type, pos, house)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Overlay()
    this.IsActive = false
    Overlays.Free(this)
  }

  Construct_Overlay(type: number, pos: number = -1, house: number = HOUSE_NONE): void {
    this.Construct_Object(RTTI_OVERLAY, Overlays.ID(this))
    this.Class = OverlayTypes.ID(OverlayTypes.Ptr(type))
    if (pos !== -1) {
      OverlayClass.ToOwn = house
      this.Unlimbo(Cell_Coord(pos))
      OverlayClass.ToOwn = HOUSE_NONE
    }
  }

  Destruct_Overlay(): void {
    if (G.GameActive) this.Limbo()
    this.Class = -1
    this.Destruct_Object()
  }

  override Mark(mark: number): boolean {
    if (super.Mark(mark)) {
      if (mark === MARK_DOWN) {
        const cell = Coord_Cell(this.Coord)
        const cellptr = Map.Array[cell]!
        const Class = this.Class_Of()

        /*
        **	Walls have special logic when they are marked down.
        */
        if (Class.IsWall) {
          if (cellptr.Is_Clear_To_Build()) {
            cellptr.Overlay = Class.Type
            cellptr.OverlayData = 0
            cellptr.Redraw_Objects()
            cellptr.Wall_Update()
            // The C++ passes the numbers of zones, not their flags MZONEF_. So a wall that can be crushed resets no zone, and any other only the normal one.
            Map.Zone_Reset(Class.IsCrushable ? MZONE_NORMAL : MZONE_NORMAL | MZONE_CRUSHER)

            /*
            **	Flag ownership of the cell if the 'global' ownership flag indicates that this
            **	is necessary for the overlay.
            */
            if (OverlayClass.ToOwn !== HOUSE_NONE) {
              cellptr.Owner = OverlayClass.ToOwn
            }
          } else {
            this.Delete()
            return false
          }
        } else {
          let clear = false
          if (!G.ScenarioInit) {
            if (Class.Type === OVERLAY_WATER_CRATE) {
              clear = cellptr.Is_Clear_To_Move(SPEED_FLOAT, false, false)
            } else {
              if (Class.Type === OVERLAY_STEEL_CRATE || Class.Type === OVERLAY_WOOD_CRATE) {
                clear = cellptr.Is_Clear_To_Move(SPEED_TRACK, false, false)
              } else {
                clear = cellptr.Is_Clear_To_Move(SPEED_TRACK, true, true)
              }
            }
          } else {
            clear = true
          }

          if ((G.ScenarioInit || cellptr.Overlay === OVERLAY_NONE) && clear) {
            cellptr.Overlay = Class.Type
            cellptr.OverlayData = 0

            cellptr.Redraw_Objects()
            if (Class.Land === LAND_TIBERIUM) {
              cellptr.OverlayData = 1
              cellptr.Tiberium_Adjust()
            }
          }
        }

        /*
        **	*****  Is this really needed?
        */
        cellptr.Recalc_Attributes()

        /*
        **	Remove the overlay and make sure the system thinks it was never placed down!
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

  static Read_INI(ini: CCINIClass): void {
    if (G.NewINIFormat > 1) {
      const staging_buffer = new Uint8Array(32000)
      const len = ini.Get_UUBlock('OverlayPack', staging_buffer)

      if (len > 0) {
        const bpipe = new BufferStraw(staging_buffer.subarray(0, len))
        const uncomp = new LCWStraw(LCWStraw.DECOMPRESS)
        uncomp.Get_From(bpipe)

        const byte = new Uint8Array(1)
        for (let cell = 0; cell < MAP_CELL_TOTAL; cell++) {
          uncomp.Get(byte)
          const classid = (byte[0]! << 24) >> 24

          if (classid !== OVERLAY_NONE) {
            if (Session.Type === GAME_NORMAL || !OverlayTypeClass.As_Reference(classid).IsCrate) {
              /*
              **	Don't allow placement of overlays on the top or bottom rows of
              **	the map.
              */
              if (cell >= MAP_CELL_W && cell <= MAP_CELL_TOTAL - MAP_CELL_W) {
                OverlayClass.New(classid, cell)

                // Assign house ownership to cells with walls in 'em.
                if (OverlayTypeClass.As_Reference(classid).IsWall) {
                  Own_Wall(cell)
                }
              }
            }
          }
        }
      }
    }

    if (G.NewINIFormat < 2 || ini.Is_Present('Overlay')) {
      const len = ini.Entry_Count(OverlayClass.INI_Name())
      for (let index = 0; index < len; index++) {
        const entry = ini.Get_Entry(OverlayClass.INI_Name(), index)!
        const cell = (parseInt(entry, 10) << 16) >> 16
        const classid = ini.Get_OverlayType(OverlayClass.INI_Name(), entry, OVERLAY_NONE)

        /*
        **	Don't allow placement of crates in the multiplayer scenarios.
        */
        if (classid !== OVERLAY_NONE && (Session.Type === GAME_NORMAL || !OverlayTypeClass.As_Reference(classid).IsCrate)) {
          /*
          **	Don't allow placement of overlays on the top or bottom rows of
          **	the map.
          */
          if (cell >= MAP_CELL_W && cell <= MAP_CELL_TOTAL - MAP_CELL_W) {
            OverlayClass.New(classid, cell)

            // Assign house ownership to cells with walls in 'em.
            if (OverlayTypeClass.As_Reference(classid).IsWall) {
              Own_Wall(cell)
            }
          }
        }
      }
    }
  }

  // Of overlay.h.

  static INI_Name(): string {
    return 'OVERLAY'
  }

  override Class_Of(): OverlayTypeClass {
    return OverlayTypes.Raw_Ptr(this.Class)
  }

  override Draw_It(_arg0: number, _arg1: number, _arg2: number): void {}
}
