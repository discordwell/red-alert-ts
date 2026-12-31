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

// Translated to TypeScript and changed: CRATE.CPP and its header.

import {
  CDTimerClass, Int_Times_Fixed, OVERLAY_NONE, OVERLAY_STEEL_CRATE, OVERLAY_WATER_CRATE, OVERLAY_WOOD_CRATE, OverlayClass, Percent_Chance,
  Random_Pick, SPEED_FLOAT, SPEED_FOOT, SPEED_TRACK, TICKS_PER_MINUTE, G, Map, Rule, type Ref,
} from './all.ts'

/** Keeps track of one crate on the map. */
export class CrateClass {
  Timer = new CDTimerClass()
  Cell = -1

  Init(): void {
    this.Make_Invalid()
  }

  Remove_It(): boolean {
    if (this.Is_Valid()) {
      CrateClass.Get_Crate(this.Cell)
      this.Make_Invalid()
      return true
    }
    return false
  }

  Create_Crate(cell: number): boolean {
    /*
    **	Remove any existing crate that this crate class is tracking.
    */
    this.Remove_It()

    /*
    **	Try to place a new crate at the cell specified.
    */
    const place = { Value: cell }
    if (CrateClass.Put_Crate(place)) {
      this.Cell = place.Value
      this.Timer.Set(Random_Pick(Int_Times_Fixed(TICKS_PER_MINUTE / 2, Rule.CrateTime), Int_Times_Fixed(TICKS_PER_MINUTE * 2, Rule.CrateTime)))
      this.Timer.Start()
      return true
    }
    return false
  }

  Is_Here(cell: number): boolean {
    return this.Is_Valid() && cell === this.Cell
  }

  Is_Expired(): boolean {
    return this.Is_Valid() && this.Timer.Value() === 0
  }

  Is_Valid(): boolean {
    return this.Cell !== -1
  }

  /** Puts a crate on the map. Where the cell is taken, it picks others until one is free, and `cell` becomes that one. */
  static Put_Crate(cell: Ref<number>): boolean {
    const old = G.ScenarioInit
    G.ScenarioInit = 0

    if (Map.In_Radar(cell.Value)) {
      let cellptr = Map.Array[cell.Value]!

      let rounds = 0
      while (cellptr.Overlay !== OVERLAY_NONE && !cellptr.Is_Clear_To_Build(SPEED_FLOAT) && !cellptr.Is_Clear_To_Build(SPEED_FOOT)) {
        if (++rounds > 1000) break // There is no place for the kind that the rules allow. The original never came back.
        cell.Value = Map.Pick_Random_Location()

        if (Percent_Chance(Int_Times_Fixed(100, Rule.WaterCrateChance))) {
          cell.Value = Map.Nearby_Location(cell.Value, SPEED_FLOAT)
        } else {
          cell.Value = Map.Nearby_Location(cell.Value, SPEED_TRACK)
        }
        cellptr = Map.Array[cell.Value]!
      }

      if (cellptr.Is_Clear_To_Build(SPEED_FLOAT)) {
        OverlayClass.New(OVERLAY_WATER_CRATE, cell.Value)
      } else {
        OverlayClass.New(OVERLAY_WOOD_CRATE, cell.Value)
      }
      G.ScenarioInit = old
      return true
    }

    G.ScenarioInit = old
    return false
  }

  static Get_Crate(cell: number): boolean {
    if (Map.In_Radar(cell)) {
      const cellptr = Map.Array[cell]!

      if (cellptr.Overlay === OVERLAY_WOOD_CRATE ||
        cellptr.Overlay === OVERLAY_STEEL_CRATE ||
        cellptr.Overlay === OVERLAY_WATER_CRATE) {

        cellptr.Overlay = OVERLAY_NONE
        cellptr.OverlayData = 0
        cellptr.Redraw_Objects()
        return true
      }
    }
    return false
  }

  Make_Invalid(): void {
    this.Cell = -1
    this.Timer.Stop()
  }
}
