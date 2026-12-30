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

// Translated to TypeScript and changed: TERRAIN.CPP and its header.

import {
  ANIM_BURN_BIG, ANIM_BURN_MED, ANIM_SMOKE_M, ARMOR_WOOD, DIR_N, MAP_CELL_TOTAL, MARK_CHANGE, MARK_DOWN, MARK_UP, MOVE_NO, MOVE_OK, MZONEF_CRUSHER, MZONEF_DESTROYER, MZONEF_NORMAL, REFRESH_EOL, RESULT_DESTROYED,
  RESULT_NONE, RTTI_TERRAIN, SPEED_FLOAT, TERRAIN_MINE, TERRAIN_NONE, TICKS_PER_MINUTE, WARHEAD_FIRE, WARHEAD_SA,
  AnimClass, As_Cell, CCINIClass, Cell_Coord, Coord_Add, Coord_Cell, Frame, G, Int_Times_Fixed, Map, ObjectClass, Rule, Scen, Shorten_Attached_Anims, StageClass, TechnoClass, TerrainTypeClass, TerrainTypes,
  Terrains, Untranslated, XY_Coord, type CCPtr, type Ref,
} from './all.ts'
import { Get_Build_Frame_Count } from '../formats/keyframe.ts'

/** Flag.Occupy.Monolith of a cell. */
const MONOLITH = 0x40

export class TerrainClass extends ObjectClass {
  Stage = new StageClass()
  Class: CCPtr = -1
  IsOnFire: boolean = false
  IsCrumbling: boolean = false

  /**
   * C++ new: null when the heap is full. The C++ then does not evaluate the arguments: where one draws a random number, the caller asks Terrains.Avail() first.
   * An object that the constructor has deleted again is returned all the same.
   */
  static New(type: number, cell: number): TerrainClass | null {
    const object = Terrains.Allocate()
    if (object === null) return null
    object.IsActive = true
    object.Construct_Terrain(type, cell)
    return object
  }

  /** C++ delete. */
  override Delete(): void {
    this.Destruct_Terrain()
    this.IsActive = false
    Terrains.Free(this)
  }

  Construct_Terrain(type: number, cell: number): void {
    this.Construct_Object(RTTI_TERRAIN, Terrains.ID(this))
    this.Class = TerrainTypes.ID(TerrainTypes.Ptr(type))
    this.IsOnFire = false
    this.IsCrumbling = false

    this.Strength = this.Class_Of().MaxStrength
    if (cell !== -1) {
      if (!this.Unlimbo(Cell_Coord(cell))) {
        this.Delete()
      }
    }
    this.Stage.Set_Rate(0) // turn off animation
  }

  Destruct_Terrain(): void {
    if (G.GameActive && this.Class !== -1) {
      this.Limbo()
    }
    this.Destruct_Object()
  }

  override Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage: Ref<number>, distance: number, warhead: number, source: TechnoClass | null, forced = false): number {
    let res = RESULT_NONE

    /*
    **	Small arms can never destroy a terrain element.
    */
    if ((!this.IsOnFire || warhead === WARHEAD_FIRE) && warhead !== WARHEAD_SA && !this.Class_Of().IsImmune) {
      res = super.Take_Damage_Int_Int_Warheadtype_Techno_Bool(damage, distance, warhead, source, forced)

      if (damage.Value !== 0 && warhead === WARHEAD_FIRE) {
        this.Catch_Fire()
      }

      /*
      **	If the terrain object is destroyed by this damage, then only remove it if it
      **	currently isn't on fire and isn't in the process of crumbling.
      */
      if (res === RESULT_DESTROYED) {
        /*
        **	Remove this terrain object from the targeting computers of all other
        **	game objects. No use beating a dead horse.
        */
        this.Detach_All()

        if (this.IsOnFire) {
          /*
          **	Attached flame animation should be shortened as much as possible so that
          **	crumbling can begin soon.
          */
          Shorten_Attached_Anims(this)
        } else {
          this.Start_To_Crumble()
        }
      }
    }
    return res
  }

  override Mark(mark: number = MARK_CHANGE): boolean {
    if (super.Mark(mark)) {
      const cell = Coord_Cell(this.Coord)

      switch (mark) {
        case MARK_UP:
          Map.Pick_Up(cell, this)
          break

        case MARK_DOWN:
          Map.Place_Down(cell, this)
          break

        default:
          Map.Refresh_Cells(cell, this.Overlap_List_Bool(true))
          Map.Refresh_Cells(cell, this.Occupy_List())
          break
      }
      return true
    }
    return false
  }

  override Draw_It(_x: number, _y: number, _window: number): void {
    throw new Untranslated('TerrainClass::Draw_It')
  }

  static override Init(): void {
    Terrains.Free_All()
  }

  override Can_Enter_Cell(cell: number, _facing?: number): number {
    if (cell >>> 0 >= MAP_CELL_TOTAL) return MOVE_NO

    const offset = this.Occupy_List() // Cell offset list.
    for (let index = 0; offset[index] !== REFRESH_EOL; index++) {
      const cellptr = Map.Array[((cell + offset[index]!) << 16) >> 16]!
      if (this.Class_Of().IsWaterBased) {
        if (!cellptr.Is_Clear_To_Build(SPEED_FLOAT)) {
          return MOVE_NO
        }
      } else {
        if (!cellptr.Is_Clear_To_Build()) {
          return MOVE_NO
        }
      }
    }
    return MOVE_OK
  }

  override Catch_Fire(): boolean {
    if (!this.IsCrumbling && !this.IsOnFire && this.Class_Of().Armor === ARMOR_WOOD) {
      let anim = AnimClass.New(ANIM_BURN_BIG, Coord_Add(this.Sort_Y(), 0xFFB00000 | 0))
      if (anim !== null) {
        anim.Attach_To(this)
      }
      anim = AnimClass.New(ANIM_BURN_MED, Coord_Add(this.Sort_Y(), 0xFF200000 | 0), 15)
      if (anim !== null) {
        anim.Attach_To(this)
      }
      this.IsOnFire = true
      return true
    }
    return false
  }

  override Fire_Out(): void {
    if (this.IsOnFire) {
      this.IsOnFire = false
      if (!this.IsCrumbling && this.Strength === 0) {
        this.Detach_All()
        this.Mark()
        this.Start_To_Crumble()
        AnimClass.New(ANIM_SMOKE_M, Coord_Add(this.Coord, this.Class_Of().CenterBase))
      }
    }
  }

  override AI(): void {
    super.AI()

    if (this.Class_Of().Type === TERRAIN_MINE && Frame % Int_Times_Fixed(TICKS_PER_MINUTE, Rule.GrowthRate) === 0) {
      Map.Array[As_Cell(this.As_Target())]!.Spread_Tiberium(true)
    }
    if (this.Stage.Graphic_Logic()) {
      this.Mark()

      /*
      **	If the terrain object is in the process of crumbling, then when at the
      **	last stage of the crumbling animation, delete the terrain object.
      */
      const shapefile = this.Class_Of().Get_Image_Data() as Uint8Array | null
      if (this.IsCrumbling && shapefile !== null && this.Stage.Fetch_Stage() === Get_Build_Frame_Count(shapefile) - 1) {
        this.Delete()

        Map.Zone_Reset(MZONEF_NORMAL | MZONEF_CRUSHER | MZONEF_DESTROYER)
      }
    }
  }

  override Unlimbo(coord: number, dir: number = DIR_N): boolean {
    if (this.Class_Of().Theater & (1 << Scen.Theater)) {
      return super.Unlimbo(coord, dir)
    }
    return false
  }

  Start_To_Crumble(): void {
    if (!this.IsCrumbling) {
      this.IsCrumbling = true
      this.Stage.Set_Rate(2)
      this.Stage.Set_Stage(0)
    }
  }

  override Limbo(): boolean {
    if (!this.IsInLimbo) {
      const cell = Coord_Cell(this.Coord)
      Map.Array[cell]!.Flag &= ~MONOLITH
    }
    return super.Limbo()
  }

  override Center_Coord(): number {
    return Coord_Add(this.Coord, this.Class_Of().CenterBase)
  }

  Radar_Icon(_cell: number): unknown {
    throw new Untranslated('TerrainClass::Radar_Icon')
  }

  override Target_Coord(): number {
    return Coord_Add(XY_Coord(0, -this.Height), this.Sort_Y())
  }

  static Read_INI(ini: CCINIClass): void {
    const len = ini.Entry_Count(TerrainClass.INI_Name())

    for (let index = 0; index < len; index++) {
      const entry = ini.Get_Entry(TerrainClass.INI_Name(), index)!
      const terrain = ini.Get_TerrainType(TerrainClass.INI_Name(), entry, TERRAIN_NONE)
      const cell = (parseInt(entry, 10) << 16) >> 16

      if (terrain !== TERRAIN_NONE) {
        TerrainClass.New(terrain, cell)
      }
    }
  }

  // Of terrain.h.

  override Class_Of(): TerrainTypeClass {
    return TerrainTypes.Raw_Ptr(this.Class)
  }

  override Render_Coord(): number {
    return this.Coord
  }

  override Sort_Y(): number {
    return Coord_Add(this.Coord, this.Class_Of().CenterBase)
  }

  override Clicked_As_Target(_arg0?: number): void {}

  static INI_Name(): string {
    return 'TERRAIN'
  }
}
