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

// Translated to TypeScript and changed: TAB.CPP, the picture of the bar at the top.

import {
  BLACK, G, Int_Times_Fixed, Map, PCOLOR_GREY, RESFACTOR, Retrieve, Rule, Scen, SidebarClass, TBLACK, TICKS_PER_MINUTE, TPF_BRIGHT_COLOR, TPF_CENTER,
  TPF_METAL12, TPF_NOSHADOW, TPF_USE_GRAD_PAL, TXT_TAB_BUTTON_CONTROLS, TXT_TAB_SIDEBAR, TabClass, WINDOW_MAIN,
} from '../../engine/all.ts'
import { CC_Draw_Shape, ColorRemaps, Fancy_Text_Print, LogicPage, MetalScheme, SHAPE_NORMAL } from './shared.ts'

const EVA_WIDTH = 80
const TAB_HEIGHT = 8

TabClass.prototype.Draw_It = function (this: TabClass, complete = false): void {
  SidebarClass.prototype.Draw_It.call(this, complete)

  /*
  **	Redraw the top bar imagery if flagged to do so or if the entire display needs
  **	to be redrawn.
  */
  if (complete || this.IsToRedraw_Tab) {
    const page = LogicPage
    const width = G.ScreenWidth
    const rightx = width - 1
    const tab_height = TAB_HEIGHT * RESFACTOR
    const TabShape = Retrieve('TABS.SHP')

    page.Fill_Rect(0, 0, rightx, tab_height - 1, BLACK)

    CC_Draw_Shape(TabShape, 0, 0, 0, WINDOW_MAIN, SHAPE_NORMAL)
    TabClass.Draw_Credits_Tab()
    page.Draw_Line(0, tab_height - RESFACTOR, rightx, tab_height - RESFACTOR, BLACK)
    Fancy_Text_Print(TXT_TAB_BUTTON_CONTROLS, (EVA_WIDTH / 2) * RESFACTOR, 0, MetalScheme, TBLACK, TPF_METAL12 | TPF_CENTER | TPF_USE_GRAD_PAL)
    if (!this.IsSidebarActive) {
      CC_Draw_Shape(TabShape, 0, width - EVA_WIDTH * RESFACTOR, 0, WINDOW_MAIN, SHAPE_NORMAL)
      Fancy_Text_Print(
        TXT_TAB_SIDEBAR, width - (EVA_WIDTH / 2) * RESFACTOR, 0, ColorRemaps[PCOLOR_GREY]!, TBLACK,
        TPF_METAL12 | TPF_NOSHADOW | TPF_CENTER | TPF_BRIGHT_COLOR,
      )
    }
  }
  this.Credits.Graphic_Logic(complete || this.IsToRedraw_Tab)
  this.IsToRedraw_Tab = false
}

TabClass.Draw_Credits_Tab = function (): void {
  const TabShape = Retrieve('TABS.SHP')

  CC_Draw_Shape(TabShape, Map.MoneyFlashTimer.Value() > 1 ? 8 : 6, (320 - EVA_WIDTH) * RESFACTOR, 0, WINDOW_MAIN, SHAPE_NORMAL)

  if (Scen.MissionTimer.Is_Active()) {
    const light = Scen.MissionTimer.Value() < Int_Times_Fixed(TICKS_PER_MINUTE, Rule.TimerWarning) || Map.FlasherTimer.Value() > 0
    CC_Draw_Shape(TabShape, light ? 4 : 2, 320, 0, WINDOW_MAIN, SHAPE_NORMAL)
  }
}

/** The left tab, pressed, while the menu behind it is open. The original also takes the right one, but shows this one. */
TabClass.Hilite_Tab = function (tab: number): void {
  const xpos = tab ? (320 - EVA_WIDTH) * RESFACTOR : 0

  CC_Draw_Shape(Retrieve('TABS.SHP'), 1, xpos, 0, WINDOW_MAIN, SHAPE_NORMAL)
  Fancy_Text_Print(
    TXT_TAB_BUTTON_CONTROLS, (EVA_WIDTH / 2) * RESFACTOR, 0, { ...MetalScheme, Color: 128 + 6 }, TBLACK, TPF_METAL12 | TPF_CENTER | TPF_USE_GRAD_PAL,
  )
}
