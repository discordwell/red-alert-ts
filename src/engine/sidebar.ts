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

// Translated to TypeScript and changed: SIDEBAR.CPP and its header.

import {
  EventClass_ABANDON, EventClass_Int_Cell, EventClass_PLACE, EventClass_PRODUCE, EventClass_Rtti_Int, EventClass_SPECIAL_PLACE, EventClass_SUSPEND, G, GAME_NORMAL,
  GadgetClass_LEFTPRESS, GadgetClass_LEFTUP, GadgetClass_RIGHTPRESS, HOUSE_NONE, ICON_PIXEL_W, KN_BUTTON, MOUSE_NORMAL, REFRESH_SIDEBAR, RESFACTOR, RTTI_AIRCRAFT,
  RTTI_BUILDING, RTTI_BUILDINGTYPE, RTTI_INFANTRY, RTTI_INFANTRYTYPE, RTTI_NONE, RTTI_SPECIAL, RTTI_UNIT, RTTI_VESSEL, SIDEBAR_WID, SPC_ANY, SPC_COUNT, SPC_FIRST,
  SPC_NONE, SPC_SONAR_PULSE, TXT_NONE, VOC_SCOLD, VOX_BUILDING, VOX_CANCELED, VOX_CONSTRUCTION, VOX_NEW_CONSTRUCT, VOX_NO_FACTORY, VOX_SELECT_TARGET, VOX_SUSPENDED,
  VOX_TRAINING, VOX_UNIT_READY, BuildType, ControlClass, Coord_Cell, Factories, Fetch_Techno_Type, GadgetClass, HouseTypes, Int_Times_Fixed, Map, OutList, PowerClass,
  RadarClass, Retrieve, Session, ShapeButtonClass, Sound_Effect_Voctype_Fixed_Int_Short_Housestype, Speak, SpecialWeaponFile, SpecialWeaponHelp, StageClass,
  Unselect_All, Untranslated, type BuildingClass, type ObjectTypeClass, type Ref,
} from './all.ts'

// ButtonNumberType. The buttons of the side strips have their own numbers.
const BUTTON_REPAIR = 101
const BUTTON_UPGRADE = 103
const BUTTON_ZOOM = 105

// SidebarClass::SideBarClassEnums: places in pixels of the 320x200 screen.
const SIDE_X = 320 - 80
const SIDE_Y = 7 + 70
const SIDE_WIDTH = SIDEBAR_WID
const SIDE_HEIGHT = 200 - (7 + 70)
const TOP_HEIGHT = 13
const COLUMN_ONE_X = 320 - 80 + 8
const COLUMN_ONE_Y = SIDE_Y + TOP_HEIGHT
const COLUMN_TWO_X = 320 - 80 + 8 + (80 - 16) / 2 + 3
const COLUMN_TWO_Y = 7 + 70 + 13
const COLUMNS = 2

// SidebarClass::StripClass::SideBarGeneralEnums.
const BUTTON_UP = 200
const BUTTON_DOWN = 210
const BUTTON_SELECT = 220
const MAX_BUILDABLES = 75
const OBJECT_HEIGHT = 24
const OBJECT_WIDTH = 32
const MAX_VISIBLE = 4
const SCROLL_RATE = 12
const UP_X_OFFSET = 2
const UP_Y_OFFSET = MAX_VISIBLE * OBJECT_HEIGHT + 1
const DOWN_X_OFFSET = 18
const DOWN_Y_OFFSET = UP_Y_OFFSET

/** By HousesType, up to HOUSE_BAD: what stands at the end of the names of the sidebar's pictures. */
const sidebarnames = ['NA', 'NA', 'US', 'NA', 'US', 'NA', 'NA', 'NA', 'NA', 'US']

/** By HousesType, up to HOUSE_BAD. */
const stripnames = [
  'stripna.shp', 'stripna.shp', 'stripus.shp', 'stripna.shp', 'stripus.shp', 'stripna.shp', 'stripna.shp', 'stripna.shp', 'stripna.shp', 'stripus.shp',
]

/** SidebarClass::StripClass::SelectClass: the button of one place in a strip, where the player starts, stops and places what is built there. */
export class SelectClass extends ControlClass {
  Strip: StripClass | null = null
  Index: number = 0

  constructor() {
    super(0, 0, 0, (OBJECT_WIDTH - 1) * RESFACTOR, OBJECT_HEIGHT * RESFACTOR, GadgetClass_LEFTPRESS | GadgetClass_RIGHTPRESS | GadgetClass_LEFTUP)
  }

  Set_Owner(strip: StripClass, index: number): void {
    this.Strip = strip
    this.Index = index
    this.X = strip.X
    this.Y = strip.Y + index * OBJECT_HEIGHT * RESFACTOR
  }

  override Action(flags: number, key: Ref<number>): number {
    const strip = this.Strip!
    const player = G.PlayerPtr!
    const index = strip.TopIndex + this.Index
    const otype = strip.Buildables[index]!.BuildableType
    const oid = strip.Buildables[index]!.BuildableID
    const fnumber = strip.Buildables[index]!.Factory
    const scheme = GadgetClass.Get_Color_Scheme()

    let choice: ObjectTypeClass | null = null
    let spc = SPC_NONE

    /*
    **	Determine the factory number that would apply to objects of the type
    **	the mouse is currently addressing. This doesn't mean that the factory number
    **	fetched is actually producing the indicated object, merely that that particular
    **	kind of factory is specified by the "genfactory" value. This can be used to see
    **	if the factory type is currently busy or not.
    */
    let factory = player.Fetch_Factory(otype)

    Map.Override_Mouse_Shape(MOUSE_NORMAL)

    if (index < strip.BuildableCount) {
      if (otype !== RTTI_SPECIAL) {
        choice = Fetch_Techno_Type(otype, oid)
      } else {
        spc = oid
      }

      if (fnumber !== -1) {
        factory = Factories.Raw_Ptr(fnumber)
      }
    } else {
      Map.Help_Text(TXT_NONE)
    }

    if (spc !== SPC_NONE) {
      /*
      **	Display the help text if the mouse is over the button.
      */
      if (flags & GadgetClass_LEFTUP) {
        Map.Help_Text(SpecialWeaponHelp[spc]!, this.X, this.Y, scheme.Color, true)
        flags &= ~GadgetClass_LEFTUP
      }

      /*
      **	A right mouse button signals "cancel".  If we are in targeting
      ** mode then we don't want to be any more.
      */
      if (flags & GadgetClass_RIGHTPRESS) {
        Map.IsTargettingMode = SPC_NONE
      }
      /*
      **	A left mouse press signal "activate".  If our weapon type is
      ** available then we should activate it.
      */
      if (flags & GadgetClass_LEFTPRESS) {
        if (spc >>> 0 < SPC_COUNT) {
          if (player.SuperWeapon[spc]!.Is_Ready()) {
            if (spc !== SPC_SONAR_PULSE) {
              Map.IsTargettingMode = spc
              Unselect_All()
              Speak(VOX_SELECT_TARGET)
            } else {
              OutList.Add(EventClass_Int_Cell(EventClass_SPECIAL_PLACE, SPC_SONAR_PULSE, 0))
            }
          } else {
            player.SuperWeapon[spc]!.Impatient_Click()
          }
        }
      }
    } else {
      if (choice !== null) {
        /*
        **	Display the help text if the mouse is over the button.
        */
        if (flags & GadgetClass_LEFTUP) {
          Map.Help_Text(choice.Full_Name(), this.X, this.Y, scheme.Color, true)
          Map.Set_Cost(Int_Times_Fixed(choice.Cost_Of(), player.CostBias))
          flags &= ~GadgetClass_LEFTUP
        }

        /*
        **	A right mouse button signals "cancel".
        */
        if (flags & GadgetClass_RIGHTPRESS) {
          /*
          **	If production is in progress, put it on hold. If production is already
          **	on hold, then abandon it. Money will be refunded, the factory
          **	manager deleted, and the object under construction is returned to
          **	the free pool.
          */
          if (factory !== null) {
            /*
            **	Cancels placement mode if the sidebar factory is abandoned or
            **	suspended.
            */
            if (Map.PendingObjectPtr && Map.PendingObjectPtr.Is_Techno()) {
              Map.PendingObjectPtr = null
              Map.PendingObject = null
              Map.PendingHouse = HOUSE_NONE
              Map.Set_Cursor_Shape(null)
            }

            if (!factory.Is_Building()) {
              Speak(VOX_CANCELED)
              OutList.Add(EventClass_Rtti_Int(EventClass_ABANDON, otype, oid))
            } else {
              Speak(VOX_SUSPENDED)
              OutList.Add(EventClass_Rtti_Int(EventClass_SUSPEND, otype, oid))
              Map.Column[0]!.IsToRedraw = true
              Map.Column[1]!.IsToRedraw = true
            }
          }
        }

        if (flags & GadgetClass_LEFTPRESS) {
          /*
          **	If there is already a factory attached to this strip but the player didn't click
          **	on the icon that has the attached factory, then say that the factory is busy and
          **	ignore the click.
          */
          if (fnumber === -1 && factory !== null) {
            Speak(VOX_NO_FACTORY)
            super.Action(flags, key)
            return 1
          }

          if (factory !== null) {
            /*
            **	If this object is currently being built, then give a scold sound and text and then
            **	bail.
            */
            if (factory.Is_Building()) {
              Speak(VOX_NO_FACTORY)
            } else {
              /*
              **	If production has completed, then attempt to have the object exit
              **	the factory or go into placement mode.
              */
              if (factory.Has_Completed()) {
                const pending = factory.Get_Object()
                if (!pending && factory.Get_Special_Item()) {
                  Map.IsTargettingMode = SPC_ANY
                } else {
                  const builder = pending!.Who_Can_Build_Me(false, false)
                  if (!builder) {
                    OutList.Add(EventClass_Rtti_Int(EventClass_ABANDON, otype, oid))
                    Speak(VOX_NO_FACTORY)
                  } else {
                    /*
                    **	If the completed object is a building, then change the
                    **	game state into building placement mode. This fact is
                    **	not transmitted to any linked computers until the moment
                    **	the building is actually placed down.
                    */
                    if (pending!.What_Am_I() === RTTI_BUILDING) {
                      player.Manual_Place(builder, pending as BuildingClass)
                    } else {
                      /*
                      **	For objects that can leave the factory under their own
                      **	power, queue this event and process through normal house
                      **	production channels.
                      */
                      OutList.Add(EventClass_Rtti_Int(EventClass_PLACE, otype, -1))
                    }
                  }
                }
              } else {
                if (player.Is_Hack_Prevented(otype, oid)) {
                  // Eva scolds the player here.
                } else {
                  /*
                  **	The factory must have been in a suspended state. Resume construction
                  **	normally.
                  */
                  if (otype === RTTI_INFANTRYTYPE) {
                    Speak(VOX_TRAINING)
                  } else {
                    Speak(VOX_BUILDING)
                  }
                  OutList.Add(EventClass_Rtti_Int(EventClass_PRODUCE, strip.Buildables[index]!.BuildableType, strip.Buildables[index]!.BuildableID))
                }
              }
            }
          } else {
            if (player.Is_Hack_Prevented(otype, oid)) {
              // Eva scolds the player here.
            } else {
              /*
              **	If this side strip is already busy with production, then ignore the
              **	input and announce this fact.
              */
              if (otype === RTTI_INFANTRYTYPE) {
                Speak(VOX_TRAINING)
              } else {
                Speak(VOX_BUILDING)
              }
              OutList.Add(EventClass_Rtti_Int(EventClass_PRODUCE, strip.Buildables[index]!.BuildableType, strip.Buildables[index]!.BuildableID))
            }
          }
        }
      } else {
        flags = 0
      }
    }

    super.Action(flags, key)
    return 1
  }
}

/** SidebarClass::StripClass: one of the two columns, with what can be built and what is being built. */
export class StripClass {
  static readonly UpButton: ShapeButtonClass[] = Array.from({ length: COLUMNS }, () => new ShapeButtonClass())
  static readonly DownButton: ShapeButtonClass[] = Array.from({ length: COLUMNS }, () => new ShapeButtonClass())
  static readonly SelectButton: SelectClass[][] = Array.from({ length: COLUMNS }, () => Array.from({ length: MAX_VISIBLE }, () => new SelectClass()))

  /** Pictures: what fills an empty strip, the clock that shows the progress, and those of the special weapons. */
  static LogoShapes: Uint8Array | null = null
  static ClockShapes: Uint8Array | null = null
  static SpecialShapes: (Uint8Array | null)[] = Array.from({ length: SPC_COUNT }, () => null)

  Stage = new StageClass()

  /** The upper left corner of the strip, in pixels. */
  X: number = 0
  Y: number = 0

  /** The strip's place in Column. */
  ID: number = 0

  IsToRedraw: boolean = true

  /** Whether anything in this strip is in production. */
  IsBuilding: boolean = false

  IsScrollingDown: boolean = false
  IsScrolling: boolean = false

  /** The slot that flashes, or -1. */
  Flasher: number = -1

  /** The slot that is shown at the top. */
  TopIndex: number = 0

  /** How many slots there are still to scroll. Negative is up. */
  Scroller: number = 0

  /** How many pixels the strip has slid. */
  Slid: number = 0
  LastSlid: number = 0

  /** How many slots are in use. */
  BuildableCount: number = 0
  Buildables: BuildType[] = Array.from({ length: MAX_BUILDABLES }, () => new BuildType())

  constructor() {
    for (let index = 0; index < MAX_BUILDABLES; index++) {
      this.Buildables[index]!.BuildableID = 0
      this.Buildables[index]!.BuildableType = RTTI_NONE
      this.Buildables[index]!.Factory = -1
    }
  }

  One_Time(_id: number): void {
    StripClass.ClockShapes = Retrieve('CLOCK.SHP')

    for (let lp = SPC_FIRST; lp < SPC_COUNT; lp++) {
      StripClass.SpecialShapes[lp] = Retrieve(`${SpecialWeaponFile[lp]!}ICON.SHP`)
    }
  }

  Get_Special_Cameo(type: number): Uint8Array | null {
    if (type >>> 0 < SPC_COUNT) {
      return StripClass.SpecialShapes[type]!
    }
    return null
  }

  Init_Clear(): void {
    this.IsScrollingDown = false
    this.IsScrolling = false
    this.IsBuilding = false
    this.Flasher = -1
    this.TopIndex = 0
    this.Slid = 0
    this.BuildableCount = 0

    /*
    ** Since we're resetting the strips, clear out all the buildables & factory pointers.
    */
    for (let index = 0; index < MAX_BUILDABLES; index++) {
      this.Buildables[index]!.BuildableID = 0
      this.Buildables[index]!.BuildableType = RTTI_NONE
      this.Buildables[index]!.Factory = -1
    }
  }

  Init_IO(id: number): void {
    this.ID = id

    const up = StripClass.UpButton[id]!
    up.IsSticky = true
    up.ID = BUTTON_UP + id
    up.X = this.X + UP_X_OFFSET * RESFACTOR
    up.Y = this.Y + UP_Y_OFFSET * RESFACTOR
    up.Set_Shape(Retrieve('STRIPUP.SHP'))

    const down = StripClass.DownButton[id]!
    down.IsSticky = true
    down.ID = BUTTON_DOWN + id
    down.X = this.X + DOWN_X_OFFSET * RESFACTOR
    down.Y = this.Y + DOWN_Y_OFFSET * RESFACTOR

    /*
    ** Buttons are in a slightly different position in the new sidebar
    */
    up.Y--
    down.Y--

    down.Set_Shape(Retrieve('STRIPDN.SHP'))

    for (let index = 0; index < MAX_VISIBLE; index++) {
      const g = StripClass.SelectButton[id]![index]!
      g.ID = BUTTON_SELECT
      g.X = this.X
      g.Y = this.Y + OBJECT_HEIGHT * index * RESFACTOR
      g.Width = OBJECT_WIDTH * RESFACTOR
      g.Height = OBJECT_HEIGHT * RESFACTOR
      g.Set_Owner(this, index)
    }
  }

  /** The original also makes ClockTranslucentTable here, the colours through which the clock shows the picture under it. */
  Init_Theater(_theater: number): void {
    this.Reload_LogoShapes()
  }

  /** Sidebar art is dependent on the side of the player. */
  Reload_LogoShapes(): void {
    let houseloaded = 0

    if (G.PlayerPtr) {
      houseloaded = G.PlayerPtr.ActLike
    }
    StripClass.LogoShapes = Retrieve(stripnames[houseloaded]!)
  }

  Activate(): void {
    StripClass.UpButton[this.ID]!.Zap()
    Map.Add_A_Button(StripClass.UpButton[this.ID]!)

    StripClass.DownButton[this.ID]!.Zap()
    Map.Add_A_Button(StripClass.DownButton[this.ID]!)

    for (let index = 0; index < MAX_VISIBLE; index++) {
      StripClass.SelectButton[this.ID]![index]!.Zap()
      Map.Add_A_Button(StripClass.SelectButton[this.ID]![index]!)
    }
  }

  Deactivate(): void {
    Map.Remove_A_Button(StripClass.UpButton[this.ID]!)
    Map.Remove_A_Button(StripClass.DownButton[this.ID]!)
    for (let index = 0; index < MAX_VISIBLE; index++) {
      Map.Remove_A_Button(StripClass.SelectButton[this.ID]![index]!)
    }
  }

  /**
   * Returns whether the object is new in the list.
   *
   * Factory keeps what an entry removed by Recalc left there, as in the original. The original also lets a 76th entry through, which would run into
   * the memory behind the strip; there are never that many kinds.
   */
  Add(type: number, id: number): boolean {
    if (this.BuildableCount <= MAX_BUILDABLES) {
      for (let index = 0; index < this.BuildableCount; index++) {
        if (this.Buildables[index]!.BuildableType === type && this.Buildables[index]!.BuildableID === id) {
          return false
        }
      }
      if (!G.ScenarioInit && type !== RTTI_SPECIAL) {
        Speak(VOX_NEW_CONSTRUCT)
      }
      this.Buildables[this.BuildableCount]!.BuildableType = type
      this.Buildables[this.BuildableCount]!.BuildableID = id
      this.BuildableCount++
      this.IsToRedraw = true
      return true
    }
    return false
  }

  /** Asks for scrolling by one slot. AI does it. */
  Scroll(up: boolean): boolean {
    if (up) {
      if (!this.TopIndex) return false
      this.Scroller--
    } else {
      if (this.TopIndex + MAX_VISIBLE >= this.BuildableCount) return false
      this.Scroller++
    }
    return true
  }

  Flag_To_Redraw(): void {
    this.IsToRedraw = true
    Map.Flag_To_Redraw(false)
  }

  /** Scrolls, and lets out what is finished: vehicles, ships, aircraft and infantry leave the factory by an order that is given here. */
  AI(input: Ref<number>, _x: number, _y: number): boolean {
    let redraw = false

    /*
    **	If this is scroll button for this side strip, then scroll the strip as
    **	indicated.
    */
    if (input.Value === (StripClass.UpButton[this.ID]!.ID | KN_BUTTON)) {
      StripClass.UpButton[this.ID]!.IsPressed = false
      if (!this.Scroll(true)) {
        Sound_Effect_Voctype_Fixed_Int_Short_Housestype(VOC_SCOLD)
      }
    }
    if (input.Value === (StripClass.DownButton[this.ID]!.ID | KN_BUTTON)) {
      StripClass.DownButton[this.ID]!.IsPressed = false
      if (!this.Scroll(false)) {
        Sound_Effect_Voctype_Fixed_Int_Short_Housestype(VOC_SCOLD)
      }
    }

    /*
    **	Reflect the scroll desired direction/value into the scroll
    **	logic handler. This might result in up or down scrolling.
    */
    if (!this.IsScrolling && this.Scroller) {
      if (this.BuildableCount <= MAX_VISIBLE) {
        this.Scroller = 0
      } else {
        /*
        **	Top of list is moving toward lower ordered entries in the object list. It looks like
        **	the "window" to the object list is moving up even though the actual object images are
        **	scrolling downward.
        */
        if (this.Scroller < 0) {
          if (!this.TopIndex) {
            this.Scroller = 0
          } else {
            this.Scroller++
            this.IsScrollingDown = false
            this.IsScrolling = true
            this.TopIndex--
            this.Slid = 0
          }
        } else {
          if (this.TopIndex + MAX_VISIBLE >= this.BuildableCount) {
            this.Scroller = 0
          } else {
            this.Scroller--
            this.Slid = OBJECT_HEIGHT
            this.IsScrollingDown = true
            this.IsScrolling = true
          }
        }
      }
    }

    /*
    **	Scroll logic is handled here.
    */
    if (this.IsScrolling) {
      if (this.IsScrollingDown) {
        this.Slid -= SCROLL_RATE
        if (this.Slid <= 0) {
          this.IsScrolling = false
          this.Slid = 0
          this.TopIndex++
        }
      } else {
        this.Slid += SCROLL_RATE
        if (this.Slid >= OBJECT_HEIGHT) {
          this.IsScrolling = false
          this.Slid = 0
        }
      }
      redraw = true
    }

    /*
    **	Handle any flashing logic. Flashing occurs when the player selects an object
    **	and provides the visual feedback of a recognized and legal selection.
    */
    if (this.Flasher !== -1) {
      if (this.Stage.Graphic_Logic()) {
        redraw = true
        if (this.Stage.Fetch_Stage() >= 7) {
          this.Stage.Set_Rate(0)
          this.Stage.Set_Stage(0)
          this.Flasher = -1
        }
      }
    }

    /*
    **	Handle any building clock animation logic.
    */
    if (this.IsBuilding) {
      for (let index = 0; index < this.BuildableCount; index++) {
        const factoryid = this.Buildables[index]!.Factory

        if (factoryid !== -1) {
          const factory = Factories.Raw_Ptr(factoryid)

          if (factory && factory.Has_Changed()) {
            redraw = true
            if (factory.Has_Completed()) {
              /*
              **	Construction has been completed. Announce this fact to the player and
              **	try to get the object to automatically leave the factory. Buildings are
              **	the main exception to the ability to leave the factory under their own
              **	power.
              */
              const pending = factory.Get_Object()
              if (pending !== null) {
                switch (pending.What_Am_I()) {
                  case RTTI_VESSEL:
                  case RTTI_UNIT:
                  case RTTI_AIRCRAFT:
                    OutList.Add(EventClass_Rtti_Int(EventClass_PLACE, pending.What_Am_I(), -1))
                    Speak(VOX_UNIT_READY)
                    break

                  case RTTI_BUILDING:
                    Speak(VOX_CONSTRUCTION)
                    break

                  case RTTI_INFANTRY:
                    OutList.Add(EventClass_Rtti_Int(EventClass_PLACE, pending.What_Am_I(), -1))
                    Speak(VOX_UNIT_READY)
                    break
                }
              }
            }
          }
        }
      }
    }

    /*
    **	If any of the logic determined that this side strip needs to be redrawn, then
    **	set the redraw flag for this side strip.
    */
    if (redraw) {
      this.Flag_To_Redraw()
    }
    return redraw
  }

  Draw_It(_complete: boolean): void {
    throw new Untranslated('SidebarClass::StripClass::Draw_It')
  }

  /** Takes out what can no longer be built, not even in theory. Returns whether the list changed. */
  Recalc(): boolean {
    if (!this.BuildableCount) {
      return false
    }

    const player = G.PlayerPtr!

    /*
    **	Sweep through all objects listed in the sidebar. If any of those object can
    **	not be created -- even in theory -- then they must be removed form the sidebar and
    **	any current production must be abandoned.
    */
    let redraw = false
    for (let index = 0; index < this.BuildableCount; index++) {
      let ok: boolean
      const tech = Fetch_Techno_Type(this.Buildables[index]!.BuildableType, this.Buildables[index]!.BuildableID)
      if (tech !== null) {
        ok = tech.Who_Can_Build_Me(true, false, HouseTypes.Raw_Ptr(player.Class).House) !== null
      } else {
        if (this.Buildables[index]!.BuildableID >>> 0 < SPC_COUNT) {
          ok = player.SuperWeapon[this.Buildables[index]!.BuildableID]!.Is_Present()
        } else {
          ok = false
        }
      }

      if (!ok) {
        /*
        **	Removes this entry from the list. The last one stays behind the end, with its factory.
        */
        for (let next = index + 1; next < this.BuildableCount; next++) {
          Object.assign(this.Buildables[next - 1]!, this.Buildables[next]!)
        }
        this.TopIndex = 0
        this.IsToRedraw = true
        redraw = true
        this.BuildableCount--
        index--
      }
    }

    return redraw
  }

  /** Shows the progress of a factory at the object that it makes. Returns false if that is not in the list. */
  Factory_Link(factory: number, type: number, id: number): boolean {
    for (let index = 0; index < this.BuildableCount; index++) {
      if (this.Buildables[index]!.BuildableType === type && this.Buildables[index]!.BuildableID === id) {
        this.Buildables[index]!.Factory = factory
        this.IsBuilding = true
        /*
        ** Flag that all the icons on this strip need to be redrawn
        */
        this.Flag_To_Redraw()
        return true
      }
    }
    return false
  }

  Abandon_Production(factory: number): boolean {
    let noprod = true
    let abandon = false
    for (let index = 0; index < this.BuildableCount; index++) {
      if (this.Buildables[index]!.Factory === factory) {
        Factories.Raw_Ptr(factory).Abandon()
        this.Buildables[index]!.Factory = -1
        abandon = true
      } else {
        if (this.Buildables[index]!.Factory !== -1) {
          noprod = false
        }
      }
    }

    /*
    **	If there was a change to the strip, then flag the strip to be redrawn.
    */
    if (abandon) {
      this.Flag_To_Redraw()
    }

    /*
    **	If there is no production whatsoever on this strip, then flag it so.
    */
    if (noprod) {
      this.IsBuilding = false
    }
    return abandon
  }
}

/** SidebarClass::SBGadgetClass: the ground of the sidebar, where the pointer is always the arrow. */
export class SBGadgetClass extends GadgetClass {
  constructor() {
    super((SIDE_X + 8) * RESFACTOR, SIDE_Y * RESFACTOR, (SIDE_WIDTH - 1) * RESFACTOR - 1, (SIDE_HEIGHT - 1) * RESFACTOR, GadgetClass_LEFTUP)
  }

  override Action(_flags: number, _key: Ref<number>): number {
    Map.Help_Text(TXT_NONE)
    Map.Override_Mouse_Shape(MOUSE_NORMAL, false)
    return 1
  }
}

export class SidebarClass extends PowerClass {
  /** Pictures: the ground of the sidebar, in three parts from top to bottom. */
  static SidebarShape: Uint8Array | null = null
  static SidebarMiddleShape: Uint8Array | null = null
  static SidebarBottomShape: Uint8Array | null = null

  static readonly Repair = new ShapeButtonClass()
  static readonly Upgrade = new ShapeButtonClass()
  static readonly Zoom = new ShapeButtonClass()
  static readonly Background = new SBGadgetClass()

  /** What can be built: buildings on the left, all else on the right. */
  Column: StripClass[] = Array.from({ length: COLUMNS }, () => new StripClass())
  IsSidebarActive: boolean = false
  IsToRedraw_Sidebar: boolean = true
  IsRepairActive: boolean = false
  IsUpgradeActive: boolean = false
  IsDemolishActive: boolean = false

  constructor() {
    super()

    /*
    **	Set up the coordinates for the sidebar strips. These coordinates are for
    **	the upper left corner.
    */
    this.Column[0]!.X = COLUMN_ONE_X * RESFACTOR
    this.Column[0]!.Y = COLUMN_ONE_Y * RESFACTOR
    this.Column[1]!.X = COLUMN_TWO_X * RESFACTOR
    this.Column[1]!.Y = COLUMN_TWO_Y * RESFACTOR
  }

  /** The original also sets up WINDOW_SIDEBAR here, which cuts off the strips at the top and the bottom when they are drawn. */
  override One_Time(): void {
    super.One_Time()

    this.Column[0]!.One_Time(0)
    this.Column[1]!.One_Time(1)

    if (SidebarClass.SidebarShape === null) {
      SidebarClass.SidebarShape = Retrieve('SIDEBAR.SHP')
    }
  }

  override Init_Clear(): void {
    super.Init_Clear()

    this.IsToRedraw_Sidebar = true
    this.IsRepairActive = false
    this.IsUpgradeActive = false
    this.IsDemolishActive = false

    this.Column[0]!.Init_Clear()
    this.Column[1]!.Init_Clear()

    this.Activate(0)
  }

  override Init_IO(): void {
    super.Init_IO()

    const { Repair, Upgrade, Zoom } = SidebarClass

    Repair.IsSticky = true
    Repair.ID = BUTTON_REPAIR
    Repair.X = (0x1f2 / 2) * RESFACTOR
    Repair.Y = (0x96 / 2) * RESFACTOR
    Repair.IsPressed = false
    Repair.IsToggleType = true
    Repair.ReflectButtonState = true
    Repair.Set_Shape(Retrieve('REPAIR.SHP'))

    Upgrade.IsSticky = true
    Upgrade.ID = BUTTON_UPGRADE
    Upgrade.X = 0x21f
    Upgrade.Y = (0x96 / 2) * RESFACTOR
    Upgrade.IsPressed = false
    Upgrade.IsToggleType = true
    Upgrade.ReflectButtonState = true
    Upgrade.Set_Shape(Retrieve('SELL.SHP'))

    Zoom.IsSticky = true
    Zoom.ID = BUTTON_ZOOM
    Zoom.X = (0x24c / 2) * RESFACTOR
    Zoom.Y = (0x96 / 2) * RESFACTOR
    Zoom.IsPressed = false
    Zoom.Set_Shape(Retrieve('MAP.SHP'))

    if ((this.IsRadarActive && this.Is_Zoomable()) || Session.Type !== GAME_NORMAL) {
      Zoom.Enable()
    } else {
      Zoom.Disable()
    }
    this.Column[0]!.Init_IO(0)
    this.Column[1]!.Init_IO(1)

    /*
    ** If a game was loaded & the sidebar was enabled, pop it up now
    */
    if (this.IsSidebarActive) {
      this.IsSidebarActive = false
      this.Activate(1)
    }
  }

  override Init_Theater(theater: number): void {
    this.Reload_Sidebar()

    super.Init_Theater(theater)

    this.Column[0]!.Init_Theater(theater)
    this.Column[1]!.Init_Theater(theater)
  }

  /** The art of the player's side. */
  Reload_Sidebar(): void {
    let houseloaded = 0

    if (G.PlayerPtr) {
      houseloaded = G.PlayerPtr.ActLike
    }

    const side = sidebarnames[houseloaded]!
    SidebarClass.SidebarShape = Retrieve(`SIDE1${side}.SHP`)
    SidebarClass.SidebarMiddleShape = Retrieve(`SIDE2${side}.SHP`)
    SidebarClass.SidebarBottomShape = Retrieve(`SIDE3${side}.SHP`)

    this.Column[0]!.Reload_LogoShapes()
    this.Column[1]!.Reload_LogoShapes()
  }

  Which_Column(type: number): number {
    if (type === RTTI_BUILDINGTYPE || type === RTTI_BUILDING) {
      return 0
    }
    return 1
  }

  Factory_Link(factory: number, type: number, id: number): boolean {
    return this.Column[this.Which_Column(type)]!.Factory_Link(factory, type, id)
  }

  override Refresh_Cells(cell: number, list: readonly number[]): void {
    if (list[0] === REFRESH_SIDEBAR) {
      this.IsToRedraw_Sidebar = true
      this.Column[0]!.IsToRedraw = true
      this.Column[1]!.IsToRedraw = true
      this.Flag_To_Redraw(false)
    }
    super.Refresh_Cells(cell, list)
  }

  /** `control` is 0 for off, 1 for on, -1 for the other of the two. Returns what it was. */
  Activate_Repair(control: number): boolean {
    const old = this.IsRepairActive

    if (control === -1) {
      control = this.IsRepairActive ? 0 : 1
    }
    this.IsRepairActive = control === 1
    if (old !== this.IsRepairActive) {
      this.Flag_To_Redraw(false)
      this.IsToRedraw_Sidebar = true

      if (!this.IsRepairActive) {
        this.Help_Text(TXT_NONE)
        this.Set_Default_Mouse(MOUSE_NORMAL, false)
      }
    }
    return old
  }

  /** `control` as for Activate_Repair. */
  Activate_Upgrade(control: number): boolean {
    const old = this.IsUpgradeActive
    if (control === -1) {
      control = this.IsUpgradeActive ? 0 : 1
    }
    this.IsUpgradeActive = control === 1
    if (old !== this.IsUpgradeActive) {
      this.Flag_To_Redraw(false)
      this.IsToRedraw_Sidebar = true
      if (!this.IsUpgradeActive) {
        this.Set_Default_Mouse(MOUSE_NORMAL, false)
      }
    }
    return old
  }

  /** `control` as for Activate_Repair. */
  Activate_Demolish(control: number): boolean {
    const old = this.IsDemolishActive

    if (control === -1) {
      control = this.IsDemolishActive ? 0 : 1
    }
    this.IsDemolishActive = control === 1
    if (old !== this.IsDemolishActive) {
      this.Flag_To_Redraw(false)
      this.IsToRedraw_Sidebar = true
      if (!this.IsDemolishActive) {
        this.Set_Default_Mouse(MOUSE_NORMAL, false)
      }
    }
    return old
  }

  /** Returns whether the object is new in the sidebar. */
  Add(type: number, id: number): boolean {
    const column = this.Which_Column(type)

    if (this.Column[column]!.Add(type, id)) {
      this.Activate(1)
      this.IsToRedraw_Sidebar = true
      this.Flag_To_Redraw(false)
      return true
    }
    return false
  }

  /** Column -1 is both. */
  Scroll(up: boolean, column: number): boolean {
    if (column === -1) {
      let scr = false
      scr = this.Column[0]!.Scroll(up) || scr
      scr = this.Column[1]!.Scroll(up) || scr
      if (!scr) {
        Sound_Effect_Voctype_Fixed_Int_Short_Housestype(VOC_SCOLD)
      }
      if (scr) {
        this.IsToRedraw_Sidebar = true
        this.Flag_To_Redraw(false)
        return true
      }
      return false
    }

    if (this.Column[column]!.Scroll(up)) {
      this.Flag_To_Redraw(false)
      return true
    }
    return false
  }

  override Draw_It(_complete: boolean): void {
    throw new Untranslated('SidebarClass::Draw_It')
  }

  override AI(input: Ref<number>, x: number, y: number): void {
    this.Activate(1) // Force the sidebar always on in Win95 mode
    this.Column[0]!.AI(input, x, y)
    this.Column[1]!.AI(input, x, y)

    if (this.IsSidebarActive) {
      /*
      **	If there are any buildings in the payer's inventory, then allow the repair
      **	option.
      */
      if (G.PlayerPtr!.BScan) {
        this.Activate_Repair(1)
      } else {
        this.Activate_Repair(0)
      }

      if (input.Value === (BUTTON_REPAIR | KN_BUTTON)) {
        this.Repair_Mode_Control(-1)
      }

      if (input.Value === (BUTTON_ZOOM | KN_BUTTON)) {
        this.Zoom_Mode_Control()
      }

      if (input.Value === (BUTTON_UPGRADE | KN_BUTTON)) {
        this.Sell_Mode_Control(-1)
      }
    }

    if (!this.IsRepairMode && SidebarClass.Repair.IsOn) {
      SidebarClass.Repair.Turn_Off()
    }

    if (!this.IsSellMode && SidebarClass.Upgrade.IsOn) {
      SidebarClass.Upgrade.Turn_Off()
    }

    super.AI(input, x, y)
  }

  /** Takes out of both columns what can no longer be built. */
  Recalc(): void {
    let redraw = false

    redraw = this.Column[0]!.Recalc() || redraw
    redraw = this.Column[1]!.Recalc() || redraw

    if (redraw) {
      this.IsToRedraw_Sidebar = true
      this.Flag_To_Redraw(false)
    }
  }

  /** `control` is 0 for off, 1 for on, -1 for the other of the two. Returns what it was. */
  Activate(control: number): boolean {
    const old = this.IsSidebarActive

    if (Session.Play) return old

    /*
    **	Determine the new state of the sidebar.
    */
    switch (control) {
      case -1:
        this.IsSidebarActive = !this.IsSidebarActive
        break

      case 1:
        this.IsSidebarActive = true
        break

      default:
        this.IsSidebarActive = false
        break
    }

    /*
    **	Only if there is a change in the state of the sidebar will anything
    **	be done to change it.
    */
    if (this.IsSidebarActive !== old) {
      const { Repair, Upgrade, Zoom, Background } = SidebarClass

      /*
      **	If the sidebar is activated but was on the right side of the screen, then
      **	activate it on the left side of the screen.
      */
      if (this.IsSidebarActive) {
        this.Set_View_Dimensions(0, 8 * RESFACTOR, ((320 - SIDE_WIDTH) / ICON_PIXEL_W) * RESFACTOR)
        this.IsToRedraw_Sidebar = true
        this.Help_Text(TXT_NONE)
        Repair.Zap()
        this.Add_A_Button(Repair)
        Upgrade.Zap()
        this.Add_A_Button(Upgrade)
        Zoom.Zap()
        this.Add_A_Button(Zoom)
        this.Column[0]!.Activate()
        this.Column[1]!.Activate()
        Background.Zap()
        this.Add_A_Button(Background)
        RadarClass.RadarButton.Zap()
        this.Add_A_Button(RadarClass.RadarButton)
        PowerClass.PowerButton.Zap()
        this.Add_A_Button(PowerClass.PowerButton)
      } else {
        this.Help_Text(TXT_NONE)
        this.Set_View_Dimensions(0, 8 * RESFACTOR)
        this.Remove_A_Button(Repair)
        this.Remove_A_Button(Upgrade)
        this.Remove_A_Button(Zoom)
        this.Remove_A_Button(Background)
        this.Column[0]!.Deactivate()
        this.Column[1]!.Deactivate()
        this.Remove_A_Button(RadarClass.RadarButton)
        this.Remove_A_Button(PowerClass.PowerButton)
      }

      /*
      **	Since the sidebar status has changed, update the map so that the graphics
      **	will be rendered correctly.
      */
      this.Flag_To_Redraw(true)
    }

    return old
  }

  Abandon_Production(type: number, factory: number): boolean {
    return this.Column[this.Which_Column(type)]!.Abandon_Production(factory)
  }

  Zoom_Mode_Control(): void {
    /*
    ** If radar is active, cycle as follows:
    ** Zoomed => not zoomed
    ** not zoomed => player status (multiplayer only)
    ** player status => radar spying readout
    ** radar spying readout => zoomed
    */
    if (this.IsRadarActive) {
      if (this.Is_Zoomed() || Session.Type === GAME_NORMAL) {
        if (this.Is_Zoomed() || !this.Spy_Next_House()) {
          this.Zoom_Mode(Coord_Cell(this.TacticalCoord))
        }
      } else {
        if (!this.Spying_On_House() && !this.Is_Player_Names()) {
          this.Player_Names(true)
        } else {
          this.Player_Names(false)
          if (!this.Spy_Next_House()) {
            this.Zoom_Mode(Coord_Cell(this.TacticalCoord))
          }
        }
      }
    } else {
      if (Session.Type !== GAME_NORMAL) {
        this.Player_Names(!this.Is_Player_Names())
      }
    }
  }
}
