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

// Translated to TypeScript and changed: GSCREEN.CPP and its header.
// Left out: the pages in memory (HidPage, ShadowPage). Whoever draws reads IsToRedraw and IsToUpdate.

import { DisplayClass, GadgetClass, Keyboard, THEATER_NONE, Untranslated, type Ref } from './all.ts'

export class GScreenClass {
  /** The buttons on the screen, each class of the map adds its own. */
  static Buttons: GadgetClass | null = null

  /** The whole screen has to be drawn again. */
  IsToRedraw: boolean = true
  /** Some part of it has to be drawn again. */
  IsToUpdate: boolean = true

  One_Time(): void {
    GScreenClass.Buttons = null
  }

  Init(theater: number = THEATER_NONE): void {
    this.Init_Clear()
    this.Init_IO()
    this.Init_Theater(theater)
  }

  Init_Clear(): void {
    this.IsToRedraw = true
  }

  Init_IO(): void {
    /*
    ** Reset the button list.  This means that any other elements of the map that need
    ** buttons must attach them after this routine is called!
    */
    GScreenClass.Buttons = null
  }

  Init_Theater(_theater: number): void {}

  /** The player's keys and clicks go through here in every tick. */
  Input(key: Ref<number>, x: Ref<number>, y: Ref<number>): void {
    key.Value = Keyboard.Check()

    x.Value = Keyboard.Mouse_X()
    y.Value = Keyboard.Mouse_Y()

    if (GScreenClass.Buttons !== null) {
      /*
      ** If any buttons need redrawing, they will do so in the Input routine.
      */
      if (GScreenClass.Buttons.Is_List_To_Redraw()) {
        this.Flag_To_Redraw(false)
      }

      key.Value = GScreenClass.Buttons.Input()
    } else {
      if (key.Value !== 0) {
        key.Value = Keyboard.Get()
      }
    }

    this.AI(key, x.Value, y.Value)
  }

  AI(_input: Ref<number>, _x: number, _y: number): void {}

  Add_A_Button(gadget: GadgetClass): void {
    /*
    **	If this gadget is already in the list, remove it before adding it in:
    **	- If 1st gadget in list, use Remove_A_Button to remove it, to reset the
    **	  value of 'Buttons' appropriately
    **	- Otherwise, just call the Remove function for that gadget to remove it
    **	  from any list it may be in
    */
    if (GScreenClass.Buttons === gadget) {
      this.Remove_A_Button(gadget)
    } else {
      gadget.Remove()
    }

    /*
    **	Now add the gadget to our list:
    **	- If there are not buttons, start the list with this one
    **	- Otherwise, add it to the tail of the existing list
    */
    if (GScreenClass.Buttons !== null) {
      gadget.Add_Tail(GScreenClass.Buttons)
    } else {
      GScreenClass.Buttons = gadget
    }
  }

  Remove_A_Button(gadget: GadgetClass): void {
    GScreenClass.Buttons = gadget.Remove()
  }

  Flag_To_Redraw(complete = false): void {
    this.IsToUpdate = true
    if (complete) {
      this.IsToRedraw = true
    }
  }

  /**
   * What drawing changes in the game, and nothing else. DisplayClass alone does it: the view moves to where it was sent, and clicks count from the view.
   * src/browser/draw/gscreen.ts puts the whole function in its place.
   */
  Render(): void {
    if (this.IsToUpdate || this.IsToRedraw) {
      DisplayClass.prototype.Draw_It.call(this as unknown as DisplayClass, this.IsToRedraw)
      this.IsToUpdate = false
      this.IsToRedraw = false
    }
  }

  Draw_It(_complete = false): void {}

  /** C++ `HidPage.Clear()`: the page that is drawn on becomes black. Without drawing there is none. */
  Clear_Page(): void {}

  /** C++ `SeenPage.Blit(HidPage)`: what was drawn and not shown yet is lost, such as a button that has just been pressed. */
  Take_Back_Page(): void {}

  Blit_Display(): void {
    throw new Untranslated('GScreenClass::Blit_Display')
  }

  // The four functions of the pointer have no body here in the C++. MouseClass has them.
  Set_Default_Mouse(_mouse: number, _wsmall: boolean): void {}

  Override_Mouse_Shape(_mouse: number, _wsmall: boolean): boolean {
    return false
  }

  Revert_Mouse_Shape(): void {}

  Mouse_Small(_wsmall: boolean): void {}
}
