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

// Translated to TypeScript and changed: SIDEBAR.CPP, the pictures of the sidebar and its two strips.

import {
  BLACK, CYCLE_COLOR_COUNT, CYCLE_COLOR_START, Factories, Fetch_Techno_Type, G, GREEN, ObjectTypeClass, PIP_HOLDING, PIP_READY, PowerClass, RESFACTOR,
  RTTI_SPECIAL, SIDEBAR_WID, SPC_COUNT, SidebarClass, StripClass, THEATER_NONE, WINDOW_MAIN, WINDOW_SIDEBAR,
} from '../../engine/all.ts'
import {
  Build_Translucent_Table, CC_Draw_Shape, Conquer_Build_Fading_Table, GamePalette, OriginalPalette, PaletteClass, SHAPE_CENTER, SHAPE_GHOST, SHAPE_NORMAL,
  SHAPE_WIN_REL, Set_Window,
} from './shared.ts'

const SIDE_X = 320 - 80
const SIDE_Y = 7 + 70
const TOP_HEIGHT = 13
const OBJECT_HEIGHT = 24
const MAX_VISIBLE = 4
const LEFT_EDGE_OFFSET = 2

// The strips are cut to this window while they scroll.
const WINDOW_X = (SIDE_X + 8) * RESFACTOR
const WINDOW_Y = (SIDE_Y + 1 + TOP_HEIGHT) * RESFACTOR - RESFACTOR
Set_Window(WINDOW_SIDEBAR, WINDOW_X, WINDOW_Y, SIDEBAR_WID * RESFACTOR, MAX_VISIBLE * OBJECT_HEIGHT * RESFACTOR)

/** The colours seen through the clock. */
const ClockTranslucentTable = new Uint8Array((1 + 1) * 256)

const Init_Theater = StripClass.prototype.Init_Theater
StripClass.prototype.Init_Theater = function (this: StripClass, theater: number): void {
  Init_Theater.call(this, theater)

  if (theater !== THEATER_NONE && theater !== G.LastTheater) {
    /*
    **	Make sure that remapping doesn't occur on the colors that cycle.
    */
    const pal = new PaletteClass(OriginalPalette)
    pal.Data.fill(0x3f, CYCLE_COLOR_START * 3, (CYCLE_COLOR_START + CYCLE_COLOR_COUNT) * 3)
    Build_Translucent_Table(pal, [[GREEN, BLACK, 100]], ClockTranslucentTable)

    Conquer_Build_Fading_Table(GamePalette, ClockTranslucentTable.subarray(256), BLACK, 100)
  }
}

SidebarClass.prototype.Draw_It = function (this: SidebarClass, complete: boolean): void {
  const { Repair, Upgrade, Zoom } = SidebarClass

  PowerClass.prototype.Draw_It.call(this, complete)

  if (this.IsSidebarActive) {
    if (this.IsToRedraw_Sidebar || complete) {
      /*
      **	Draw the outline box around the sidebar buttons.
      */
      const shape = complete ? 0 : 1

      /*
      ** The sidebar shape is too big in 640x400 so it needs to be drawn in three chunks.
      */
      CC_Draw_Shape(SidebarClass.SidebarShape, 0, SIDE_X * RESFACTOR, 8 * RESFACTOR, WINDOW_MAIN, SHAPE_WIN_REL)
      CC_Draw_Shape(SidebarClass.SidebarMiddleShape, shape, SIDE_X * RESFACTOR, (8 + 80) * RESFACTOR, WINDOW_MAIN, SHAPE_WIN_REL)
      CC_Draw_Shape(SidebarClass.SidebarBottomShape, shape, SIDE_X * RESFACTOR, (8 + 80 + 50) * RESFACTOR, WINDOW_MAIN, SHAPE_WIN_REL)

      Repair.Draw_Me(true)
      Upgrade.Draw_Me(true)
      Zoom.Draw_Me(true)
    }

    /*
    **	Draw the side strip elements by calling their respective draw functions.
    */
    this.Column[0]!.Draw_It(complete)
    this.Column[1]!.Draw_It(complete)
  }
  this.IsToRedraw_Sidebar = false
}

StripClass.prototype.Draw_It = function (this: StripClass, complete: boolean): void {
  if (!this.IsToRedraw && !complete) return
  this.IsToRedraw = false

  const player = G.PlayerPtr!

  /*
  **	Fills the background to the side strip. We shouldnt need to do this if the strip
  ** has a full complement of icons.
  */
  if (this.BuildableCount < MAX_VISIBLE) {
    CC_Draw_Shape(StripClass.LogoShapes, this.ID, this.X + 2 * RESFACTOR, this.Y, WINDOW_MAIN, SHAPE_WIN_REL | SHAPE_NORMAL)
  }

  /*
  **	Redraw the scroll buttons.
  */
  StripClass.UpButton[this.ID]!.Draw_Me(true)
  StripClass.DownButton[this.ID]!.Draw_Me(true)

  /*
  **	Loop through all the buildable objects that are visible in the strip and render
  **	them. Their Y offset may be adjusted if the strip is in the process of scrolling.
  */
  for (let i = 0; i < MAX_VISIBLE + (this.IsScrolling ? 1 : 0); i++) {
    const index = i + this.TopIndex
    if (index >= this.BuildableCount) break
    const { BuildableType, BuildableID, Factory } = this.Buildables[index]!

    let y = this.Y + i * OBJECT_HEIGHT * RESFACTOR - WINDOW_Y
    if (this.IsScrolling) {
      y -= (OBJECT_HEIGHT - this.Slid) * RESFACTOR
    }
    const x = this.X - WINDOW_X + LEFT_EDGE_OFFSET * RESFACTOR

    let shapefile: unknown
    let production = false
    let completed = false
    let stage = 0
    let darken = false
    const factory = Factory !== -1 && BuildableType !== RTTI_SPECIAL ? Factories.Raw_Ptr(Factory) : null

    if (BuildableType !== RTTI_SPECIAL) {
      shapefile = Fetch_Techno_Type(BuildableType, BuildableID)!.Get_Cameo_Data()
      if (factory) {
        production = true
        completed = factory.Has_Completed()
        stage = factory.Completion()
      } else {
        /*
        **	If there is already a factory producing this kind of object, then all
        **	objects of this type are displays in a disabled state.
        */
        darken = player.Fetch_Factory(BuildableType) !== null || player.Is_Hack_Prevented(BuildableType, BuildableID)
      }
    } else {
      const weapon = player.SuperWeapon[BuildableID]!
      shapefile = BuildableID >>> 0 < SPC_COUNT ? StripClass.SpecialShapes[BuildableID] : null
      production = true
      completed = weapon.Is_Ready()
      stage = weapon.Anim_Stage()
    }

    // The original also chooses colours for the player's side and for an object that flashes, and then draws without them.
    CC_Draw_Shape(shapefile, 0, x, y, WINDOW_SIDEBAR, SHAPE_NORMAL | SHAPE_WIN_REL)

    /*
    **	Darken this object because it cannot be produced or is otherwise
    **	unavailable.
    */
    if (darken) {
      CC_Draw_Shape(StripClass.ClockShapes, 0, x, y, WINDOW_SIDEBAR, SHAPE_NORMAL | SHAPE_WIN_REL | SHAPE_GHOST, null, ClockTranslucentTable)
    }

    /*
    **	Draw the overlapping clock shape if this is object is being constructed.
    **	If the object is completed, then display "Ready" with no clock shape.
    */
    if (production) {
      if (completed) {
        CC_Draw_Shape(ObjectTypeClass.PipShapes, PIP_READY, x + 15 * RESFACTOR, y + 4 * RESFACTOR, WINDOW_SIDEBAR, SHAPE_CENTER)
      } else {
        CC_Draw_Shape(StripClass.ClockShapes, stage + 1, x, y, WINDOW_SIDEBAR, SHAPE_NORMAL | SHAPE_WIN_REL | SHAPE_GHOST, null, ClockTranslucentTable)

        /*
        **	Display text showing that the construction is temporarily on hold.
        */
        if (factory && !factory.Is_Building()) {
          CC_Draw_Shape(ObjectTypeClass.PipShapes, PIP_HOLDING, x + 15 * RESFACTOR, y + 4 * RESFACTOR, WINDOW_SIDEBAR, SHAPE_CENTER)
        }
      }
    }
  }
}
