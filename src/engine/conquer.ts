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

// Translated to TypeScript and changed: CONQUER.CPP, and Text_String of INLINE.H.
// The network, the recording of a game, the search for a CD and the editor are left out. CC_Draw_Shape, Color_Cycle and most of Play_Movie only show and
// belong to the browser side.

import { Build_Frame, Get_Build_Frame_Count, Get_Build_Frame_Height, Get_Build_Frame_Width } from '../formats/keyframe.ts'
import {
  Aircraft, AircraftTypeClass, Buildings, BuildingTypeClass, BuildingTypes, CELL_LEPTON_W, CRATE_COUNT, CRATE_FIRST, CRATE_MONEY, Cell_Coord, Cell_X,
  Cell_Y, ChronalVortex, Coord_Cell, Coord_Whole, CrateNames, CurrentObject, DIFF_EASY, DIFF_HARD, DIR_E, DIR_N, DIR_S, DIR_W, DisplayClass, Do_Lose,
  Do_Restart, Do_Win, EventClass_ALLY, EventClass_IDLE, EventClass_Int, EventClass_Mission, EventClass_SCATTER, EventClass_Target, FACING_E, FACING_N,
  FACING_NE, FACING_NONE, FACING_NW, FACING_S, FACING_SE, FACING_SW, FACING_W, FootClass, Frame, G, GAME_NORMAL, HOUSEF_ALLIES, HOUSEF_SOVIET,
  HOUSE_MULTI1, HOUSE_MULTI8, HOUSE_NONE, HouseTypeClass, HouseTypes, Houses, Infantry, InfantryTypeClass, InfantryTypes, Is_Film_Available, KN_0, KN_1, KN_2, KN_3, KN_4,
  KN_5, KN_6, KN_7, KN_8, KN_9, KN_ALT_BIT, KN_CTRL_BIT, KN_DOWN, KN_DOWNLEFT, KN_DOWNRIGHT, KN_LEFT, KN_NONE, KN_RIGHT, KN_SHIFT_BIT, KN_UP,
  KN_UPLEFT, KN_UPRIGHT, Keyboard, LAYER_GROUND, Logic, MAP_CELL_W, MARK_CHANGE, MISSION_GUARD_AREA, MPH_LIGHT_SPEED, Map, NameOverride, ObjectClass,
  Options, OutList, Queue_AI, Queue_Options, REFRESH_EOL, RESFACTOR, RTTI_AIRCRAFT, RTTI_AIRCRAFTTYPE, RTTI_BUILDING, RTTI_BUILDINGTYPE, RTTI_INFANTRY,
  RTTI_INFANTRYTYPE, RTTI_UNIT, RTTI_UNITTYPE, RTTI_VESSEL, RTTI_VESSELTYPE, SDLG_NONE, SOURCE_COUNT, SOURCE_FIRST, SOURCE_NONE, SPEED_WHEEL,
  STRUCT_CONST, Scen, Score, Select_Game, Session, Set_Frame, SoundQueue, SourceName, Speak_AI, SystemStrings, THEATER_COUNT, THEATER_FIRST, THEATER_NONE,
  THEME_NONE, THEME_PICK_ANOTHER, TICKS_PER_SECOND, TIMER_SECOND, TXT_NONE, TeamMaxSpeed, TeamSpeed, TechnoTypeClass, Theaters, Theme, UNIT_MCV,
  UnitTypeClass, UnitTypes, Units, VesselTypeClass, VesselTypes, Vessels, XY_Coord, type Ref,
} from './all.ts'

/**
 * Starts a game as Main_Game does: the first half of the body of its outer loop, up to the first tick. The parameters are those of Select_Game.
 * Then Tick plays it, until it returns true.
 */
export function Main_Game(name: string | null, difficulty: number): boolean {
  if (!Select_Game(name, difficulty)) return false

  G.ScenarioInit = 0 // Kludge.

  /*
  ** Initialise the color lookup tables for the chronal vortex
  */
  ChronalVortex.Stop()
  ChronalVortex.Setup_Remap_Tables(Scen.Theater)

  Keyboard.Clear()
  return true
}

/**
 * One tick, or one turn of the inner loop of Main_Game. Returns true when the game is over.
 *
 * The original opens a dialog here if G.SpecialDialog names one, and the game of one person stands still meanwhile. So whoever calls this shows the
 * dialog between two ticks and then sets G.SpecialDialog to SDLG_NONE. Giving up in SDLG_SURRENDER adds EventClass_Type(EventClass_DESTRUCT) to
 * OutList.
 */
export function Tick(input?: () => void, judge?: () => void): boolean {
  Interludes.length = 0 // Nobody may be there to show them.
  G.TimeQuake = G.PendingTimeQuake
  G.PendingTimeQuake = false
  return Main_Loop(input, judge)
}

/** Acts on a key that no button took. Sets `input` to KN_NONE when the key had a meaning. */
export function Keyboard_Process(input: Ref<number>): void {
  let obj: ObjectClass | null

  /*
  **	Don't do anything if there is not keyboard event.
  */
  if (input.Value === KN_NONE) {
    return
  }

  const plain = input.Value & ~(KN_SHIFT_BIT | KN_ALT_BIT | KN_CTRL_BIT | WWKEY_VK_BIT)
  const key = input.Value & ~WWKEY_VK_BIT

  /*
  **	Process prerecorded team selection. This will be an additive select
  **	if the SHIFT key is held down. It will create the team if the
  **	CTRL or ALT key is held down.
  */
  let action = 0

  if (input.Value & KN_SHIFT_BIT) action = 1
  if (input.Value & KN_ALT_BIT) action = 3
  if (input.Value & KN_CTRL_BIT) action = 2

  /*
  **	If the "N" key is pressed, then select the next object.
  */
  if (key !== 0 && key === Options.KeyNext) {
    if (action) {
      obj = Map.Prev_Object(CurrentObject.length ? CurrentObject[0]! : null)
    } else {
      obj = Map.Next_Object(CurrentObject.length ? CurrentObject[0]! : null)
    }
    if (obj !== null) {
      Unselect_All()
      obj.Select()
      Map.Center_Map()
      Map.Flag_To_Redraw(true)
    }
    input.Value = KN_NONE
  }
  if (key !== 0 && key === Options.KeyPrevious) {
    if (action) {
      obj = Map.Next_Object(CurrentObject.length ? CurrentObject[0]! : null)
    } else {
      obj = Map.Prev_Object(CurrentObject.length ? CurrentObject[0]! : null)
    }
    if (obj !== null) {
      Unselect_All()
      obj.Select()
      Map.Center_Map()
      Map.Flag_To_Redraw(true)
    }
    input.Value = KN_NONE
  }

  /*
  **	All selected units will go into idle mode.
  */
  if (key !== 0 && key === Options.KeyStop) {
    for (let index = 0; index < CurrentObject.length; index++) {
      const tech = CurrentObject[index]!

      if (tech.Can_Player_Move() || (tech.Can_Player_Fire() && tech.What_Am_I() !== RTTI_BUILDING)) {
        OutList.Add(EventClass_Target(EventClass_IDLE, tech.As_Target()))
      }
    }
    input.Value = KN_NONE
  }

  /*
  **	All selected units will attempt to go into guard area mode.
  */
  if (key !== 0 && key === Options.KeyGuard) {
    for (let index = 0; index < CurrentObject.length; index++) {
      const tech = CurrentObject[index]!

      if (tech.Can_Player_Move() && tech.Can_Player_Fire()) {
        OutList.Add(EventClass_Mission(tech.As_Target(), MISSION_GUARD_AREA))
      }
    }
    input.Value = KN_NONE
  }

  /*
  **	All selected units will attempt to scatter.
  */
  if (key !== 0 && key === Options.KeyScatter) {
    for (let index = 0; index < CurrentObject.length; index++) {
      const tech = CurrentObject[index]!

      if (tech.Can_Player_Move()) {
        OutList.Add(EventClass_Target(EventClass_SCATTER, tech.As_Target()))
      }
    }
    input.Value = KN_NONE
  }

  /*
  **	Center the map around the currently selected objects. If no
  **	objects are selected, then fall into the home case.
  */
  if (key !== 0 && (key === Options.KeyHome1 || key === Options.KeyHome2)) {
    if (CurrentObject.length) {
      Map.Center_Map()
      Map.Flag_To_Redraw(true)
      input.Value = KN_NONE
    } else {
      // The home case below looks at `key`, so in the original too nothing comes of this.
      input.Value = Options.KeyBase
    }
  }

  /*
  **	Center the map about the construction yard or construction vehicle
  **	if one is present.
  */
  if (key !== 0 && key === Options.KeyBase) {
    const player = G.PlayerPtr!
    Unselect_All()
    if (player.CurBuildings) {
      for (let index = 0; index < Buildings.Count(); index++) {
        const building = Buildings.Ptr(index)

        if (!building.IsInLimbo && Houses.Deref(building.House) === player && BuildingTypes.Raw_Ptr(building.Class).Type === STRUCT_CONST) {
          Unselect_All()
          building.Select()
          if (building.IsLeader) break
        }
      }
    }
    if (CurrentObject.length === 0 && player.CurUnits) {
      for (let index = 0; index < Units.Count(); index++) {
        const unit = Units.Ptr(index)

        if (!unit.IsInLimbo && Houses.Deref(unit.House) === player && UnitTypes.Raw_Ptr(unit.Class).Type === UNIT_MCV) {
          Unselect_All()
          unit.Select()
          break
        }
      }
    }
    if (CurrentObject.length) {
      Map.Center_Map()
    } else {
      if (player.Center !== 0) {
        Map.Center_Map(player.Center)
      }
    }
    Map.Flag_To_Redraw(true)
    input.Value = KN_NONE
  }

  /*
  ** Toggle the status of formation for the current team
  */
  if (key !== 0 && key === Options.KeyFormation) {
    Toggle_Formation()
    input.Value = KN_NONE
  }

  /*
  **	Handle making and breaking alliances.
  */
  if (key !== 0 && key === Options.KeyAlliance) {
    if (Session.Type !== GAME_NORMAL) {
      if (CurrentObject.length && !G.PlayerPtr!.IsDefeated) {
        if (CurrentObject[0]!.Owner() !== HouseTypes.Raw_Ptr(G.PlayerPtr!.Class).House) {
          OutList.Add(EventClass_Int(EventClass_ALLY, CurrentObject[0]!.Owner()))
        }
      }
    }
    input.Value = KN_NONE
  }

  /*
  **	Select all the units on the current display. This is equivalent to
  **	drag selecting the whole view.
  */
  if (key !== 0 && key === Options.KeySelectView) {
    Map.Select_These(0x00000000, XY_Coord(Map.TacLeptonWidth, Map.TacLeptonHeight))
    input.Value = KN_NONE
  }

  /*
  **	Toggles the repair state similarly to pressing the repair button.
  */
  if (key !== 0 && key === Options.KeyRepair) {
    Map.Repair_Mode_Control(-1)
    input.Value = KN_NONE
  }

  /*
  **	Toggles the sell state similarly to pressing the sell button.
  */
  if (key !== 0 && key === Options.KeySell) {
    Map.Sell_Mode_Control(-1)
    input.Value = KN_NONE
  }

  /*
  **	Toggles the map zoom mode similarly to pressing the map button.
  */
  if (key !== 0 && key === Options.KeyMap) {
    Map.Zoom_Mode_Control()
    input.Value = KN_NONE
  }

  /*
  **	Scrolls the sidebar up one slot.
  */
  if (key !== 0 && key === Options.KeySidebarUp) {
    Map.Scroll(true, -1)
    input.Value = KN_NONE
  }

  /*
  **	Scrolls the sidebar down one slot.
  */
  if (key !== 0 && key === Options.KeySidebarDown) {
    Map.Scroll(false, -1)
    input.Value = KN_NONE
  }

  /*
  **	Brings up the options dialog box.
  */
  if (key !== 0 && (key === Options.KeyOption1 || key === Options.KeyOption2)) {
    Map.Help_Text(TXT_NONE) // Turns off help text.
    Queue_Options()
    input.Value = KN_NONE
  }

  /*
  **	Scrolls the tactical map in the direction specified.
  */
  const distance = { Value: CELL_LEPTON_W }
  if (key !== 0 && key === Options.KeyScrollLeft) {
    Map.Scroll_Map(DIR_W, distance, true)
    input.Value = KN_NONE
  }
  if (key !== 0 && key === Options.KeyScrollRight) {
    Map.Scroll_Map(DIR_E, distance, true)
    input.Value = KN_NONE
  }
  if (key !== 0 && key === Options.KeyScrollUp) {
    Map.Scroll_Map(DIR_N, distance, true)
    input.Value = KN_NONE
  }
  if (key !== 0 && key === Options.KeyScrollDown) {
    Map.Scroll_Map(DIR_S, distance, true)
    input.Value = KN_NONE
  }

  /*
  **	Teams are handled by the 10 special team keys. The manual comparison
  **	to the KN numbers is because the Windows keyboard driver can vary
  **	the base code number for the key depending on the shift or alt key
  **	state!
  */
  const teams = [
    [Options.KeyTeam1, KN_1], [Options.KeyTeam2, KN_2], [Options.KeyTeam3, KN_3], [Options.KeyTeam4, KN_4], [Options.KeyTeam5, KN_5],
    [Options.KeyTeam6, KN_6], [Options.KeyTeam7, KN_7], [Options.KeyTeam8, KN_8], [Options.KeyTeam9, KN_9], [Options.KeyTeam10, KN_0],
  ]
  for (let team = 0; team < teams.length; team++) {
    if (input.Value !== 0 && teams[team]!.includes(plain)) {
      Handle_Team(team, action)
      input.Value = KN_NONE
    }
  }

  /*
  **	Handle the bookmark hotkeys.
  */
  const bookmarks = [Options.KeyBookmark1, Options.KeyBookmark2, Options.KeyBookmark3, Options.KeyBookmark4]
  for (let view = 0; view < bookmarks.length; view++) {
    if (input.Value !== 0 && plain === bookmarks[view]) {
      Handle_View(view, action)
      input.Value = KN_NONE
    }
  }
}

/** The bit of a key by its place on the board. The keyboard of the SDL port never sets it. */
const WWKEY_VK_BIT = 0x1000

/** What XFormOffset and YFormOffset hold while there is no formation. */
const NO_FORMATION = 0x80000000 | 0

export function Toggle_Formation(): void {
  let team = -1
  let minx = 0x7FFFFFFF
  let miny = 0x7FFFFFFF
  let maxx = 0
  let maxy = 0
  let setform = false
  const player = G.PlayerPtr

  /*
  ** Find the first selected object that is a member of a team, and
  ** register his group as the team we're using.  Once we find the team
  ** number, update the 'setform' flag to know whether we should be setting
  ** the formation's offsets, or clearing them.  If they currently have
  ** illegal offsets (as in 0x80000000), then we're setting.
  **
  ** An object without a team has 255 as its group, since that is an unsigned char, and not -1. So the original takes the first selected
  ** object in any case, and everything without a team makes a formation too.
  */
  for (const heap of [Units, Infantry, Vessels]) {
    for (let index = 0; team === -1 && index < heap.Count(); index++) {
      const obj: FootClass = heap.Ptr(index)
      if (!obj.IsInLimbo && Houses.Deref(obj.House) === player && obj.IsSelected) {
        team = obj.Group
        setform = obj.XFormOffset === NO_FORMATION
        TeamSpeed[team] = SPEED_WHEEL
        TeamMaxSpeed[team] = MPH_LIGHT_SPEED
      }
    }
  }

  if (team === -1) return
  /*
  ** Now that we have a team, let's go set (or clear) the formation offsets.
  */
  const Count = (obj: FootClass): void => {
    const xc = Cell_X(Coord_Cell(obj.Center_Coord()))
    const yc = Cell_Y(Coord_Cell(obj.Center_Coord()))
    if (xc < minx) minx = xc
    if (xc > maxx) maxx = xc
    if (yc < miny) miny = yc
    if (yc > maxy) maxy = yc
  }
  for (let index = 0; index < Units.Count(); index++) {
    const obj = Units.Ptr(index)
    if (!obj.IsInLimbo && Houses.Deref(obj.House) === player && obj.Group === team) {
      obj.Mark(MARK_CHANGE)
      if (setform) {
        Count(obj)
        const type = UnitTypes.Raw_Ptr(obj.Class)
        if (type.MaxSpeed < TeamMaxSpeed[team]!) {
          TeamMaxSpeed[team] = type.MaxSpeed
          TeamSpeed[team] = type.Speed
        }
      } else {
        obj.XFormOffset = obj.YFormOffset = NO_FORMATION
      }
    }
  }

  for (let index = 0; index < Infantry.Count(); index++) {
    const obj = Infantry.Ptr(index)
    if (!obj.IsInLimbo && Houses.Deref(obj.House) === player && obj.Group === team) {
      obj.Mark(MARK_CHANGE)
      if (setform) {
        Count(obj)
        const type = InfantryTypes.Raw_Ptr(obj.Class)
        if (type.MaxSpeed < TeamMaxSpeed[team]!) {
          TeamMaxSpeed[team] = type.MaxSpeed
        }
      } else {
        obj.XFormOffset = obj.YFormOffset = NO_FORMATION
      }
    }
  }

  for (let index = 0; index < Vessels.Count(); index++) {
    const obj = Vessels.Ptr(index)
    if (!obj.IsInLimbo && Houses.Deref(obj.House) === player && obj.Group === team) {
      obj.Mark(MARK_CHANGE)
      if (setform) {
        Count(obj)
        const type = VesselTypes.Raw_Ptr(obj.Class)
        if (type.MaxSpeed < TeamMaxSpeed[team]!) {
          TeamMaxSpeed[team] = type.MaxSpeed
        }
      } else {
        obj.XFormOffset = obj.YFormOffset = NO_FORMATION
      }
    }
  }

  /*
  ** All the units have been counted to find the bounding rectangle and
  ** center of the formation, or to clear their offsets.  Now, if we're to
  ** set them into formation, proceed to do so.  Otherwise, bail.
  */
  if (setform) {
    const centerx = (((maxx - minx) / 2) | 0) + minx
    const centery = (((maxy - miny) / 2) | 0) + miny

    for (const heap of [Units, Infantry, Vessels]) {
      for (let index = 0; index < heap.Count(); index++) {
        const obj: FootClass = heap.Ptr(index)
        if (!obj.IsInLimbo && Houses.Deref(obj.House) === player && obj.Group === team) {
          obj.XFormOffset = Cell_X(Coord_Cell(obj.Center_Coord())) - centerx
          obj.YFormOffset = Cell_Y(Coord_Cell(obj.Center_Coord())) - centery
        }
      }
    }
  }
}

/** Keeps speech and music going. The browser side plays them. */
export function Call_Back(): void {
  /*
  **	Music and speech maintenance
  */
  if (G.SampleType) {
    Theme.AI()
    Speak_AI()
  }
}

/** The name of a file in the language of the game. */
export const Language_Name = (basename: string): string => `${basename}.ENG`

/** SourceType by its name. */
export function Source_From_Name(name: string | null): number {
  if (name !== null) {
    for (let source = SOURCE_FIRST; source < SOURCE_COUNT; source++) {
      if (Same_Name(SourceName[source]!, name)) {
        return source
      }
    }
  }
  return SOURCE_NONE
}

export function Name_From_Source(source: number): string {
  if (source >>> 0 < SOURCE_COUNT) {
    return SourceName[source]!
  }
  return 'None'
}

/** TheaterType by its name. */
export function Theater_From_Name(name: string | null): number {
  if (name !== null) {
    for (let index = THEATER_FIRST; index < THEATER_COUNT; index++) {
      if (Same_Name(name, Theaters[index]!.Name)) {
        return index
      }
    }
  }
  return THEATER_NONE
}

/** C++ `stricmp(a, b) == 0`. */
const Same_Name = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase()

/** FacingType of an arrow key. */
export function KN_To_Facing(input: number): number {
  input &= ~(KN_ALT_BIT | KN_SHIFT_BIT | KN_CTRL_BIT)
  switch (input) {
    case KN_LEFT:
      return FACING_W

    case KN_RIGHT:
      return FACING_E

    case KN_UP:
      return FACING_N

    case KN_DOWN:
      return FACING_S

    case KN_UPLEFT:
      return FACING_NW

    case KN_UPRIGHT:
      return FACING_NE

    case KN_DOWNLEFT:
      return FACING_SW

    case KN_DOWNRIGHT:
      return FACING_SE
  }
  return FACING_NONE
}

/** How long the current tick is shown, in sixtieths of a second. The original waits so long in Sync_Delay. It changes nothing in the game. */
export let FrameTimer = 0

/** The original's system clock, in sixtieths of a second. Process_Input counts it, since whoever waits for the next tick calls that in each of them. */
export let SystemTicks = 0

export function Set_System_Ticks(value: number): void {
  SystemTicks = value
}

/**
 * What the player does: buttons, clicks and keys. Main_Loop asks for it once in each tick. The original asks again and again while it waits for the
 * next tick, in Sync_Delay, and so may whoever waits here: an order that is given then carries the number of the next tick.
 */
export function Process_Input(): void {
  SystemTicks++
  if (G.SpecialDialog === SDLG_NONE && G.GameInFocus) {
    const input = { Value: KN_NONE as number }
    Map.Input(input, { Value: 0 }, { Value: 0 })
    if (input.Value) {
      Keyboard_Process(input)
    }

    Map.Render()
  }
}

/**
 * One tick without drawing and without waiting. Tick calls it. Returns true when the game is over.
 *
 * `input` is called where the original reads what the player does, and `judge` where the comparison with the original looks at the state.
 */
export function Main_Loop(input?: () => void, judge?: () => void): boolean {
  if (!G.GameActive) return !G.GameActive

  /*
  **	If there is no theme playing, but it looks like one is required, then start one
  **	playing. This is usually the symptom of there being no transition score.
  */
  if (G.SampleType && Theme.What_Is_Playing() === THEME_NONE) {
    Theme.Queue_Song(THEME_PICK_ANOTHER)
  }

  /*
  **	Setup the timer so that the Main_Loop function processes at the correct rate.
  */
  if (Options.GameSpeed !== 0) {
    FrameTimer = Options.GameSpeed + (G.PlayerPtr!.Difficulty === DIFF_EASY ? 1 : 0) - (G.PlayerPtr!.Difficulty === DIFF_HARD ? 1 : 0)
  } else {
    FrameTimer = Options.GameSpeed + (G.PlayerPtr!.Difficulty === DIFF_EASY ? 1 : 0)
  }

  input?.()
  Process_Input()

  /*
  ** Sort the map's ground layer by y-coordinate value.  This is done
  ** outside the IsToRedraw check, for the purposes of game sync'ing
  ** between machines; this way, all machines will sort the Map's
  ** layer in the same way, and any processing done that's based on
  ** the order of this layer will remain in sync.
  */
  DisplayClass.Layer[LAYER_GROUND]!.Sort()

  /*
  **	AI logic operations are performed here.
  */
  Logic.AI()
  G.TimeQuake = false
  if (!G.PendingTimeQuake) {
    G.TimeQuakeCenter = 0
  }

  /*
  **	Process all commands that are ready to be processed.
  */
  Queue_AI()

  judge?.()

  /*
  **	Keep track of elapsed time in the game.
  */
  Score.ElapsedTime += TIMER_SECOND / TICKS_PER_SECOND

  Call_Back()

  /*
  **	Check for player wins or loses according to global event flag.
  */
  if (G.PlayerWins) {
    G.PlayerLoses = false
    G.PlayerWins = false
    G.PlayerRestarts = false
    Map.Help_Text(TXT_NONE)
    Do_Win()
    return !G.GameActive
  }
  if (G.PlayerLoses) {
    G.PlayerWins = false
    G.PlayerLoses = false
    G.PlayerRestarts = false
    Map.Help_Text(TXT_NONE)
    Do_Lose()
    return !G.GameActive
  }
  if (G.PlayerRestarts) {
    G.PlayerWins = false
    G.PlayerLoses = false
    G.PlayerRestarts = false
    Map.Help_Text(TXT_NONE)
    Do_Restart()
    return !G.GameActive
  }

  /*
  **	The frame logic has been completed. Increment the frame
  **	counter.
  */
  Set_Frame(Frame + 1)

  return !G.GameActive
}

/** Asks for a film, if the player has it. The engine does not wait for its end: see SoundQueue. */
export function Play_Movie(name: number): void {
  if (Session.Type !== GAME_NORMAL || !Is_Film_Available(name)) return
  Theme.Queue_Song(THEME_NONE)
  SoundQueue.push({ What: 'Play_Movie', name })
}

/** Causes all selected objects to become unselected. */
export function Unselect_All(): void {
  while (CurrentObject.length) {
    CurrentObject[0]!.Unselect()
  }
}

const LTGREEN = 4

/**
 * The pictures of an object for the zoomed radar: the width and height in cells, and then for each frame and each cell zoomfactor * zoomfactor
 * pixels. Null without a shape file.
 */
export function Get_Radar_Icon(shapedata: unknown, shapenum: number, frames: number, zoomfactor: number): Uint8Array | null {
  const _offx = [0, 0, -1, 1, 0, -1, 1, -1, 1]
  const _offy = [0, 0, -1, 1, 0, -1, 1, -1, 1]

  /*
  **	If there is no shape file, then there can be no radar icon imagery.
  */
  const shapefile = shapedata as Uint8Array | null
  if (shapefile === null) return null

  /*
  ** Get the pixel width and height of the frame we built.  This will
  ** be used to extract icons and build pixels.
  */
  const pixel_width = Get_Build_Frame_Width(shapefile)
  const pixel_height = Get_Build_Frame_Height(shapefile)

  /*
  ** Find the width and height in icons, adjust these by half an
  ** icon because the artists may be sloppy and miss the edge of an
  ** icon one way or the other.
  */
  const icon_width = ((pixel_width + 12) / 24) | 0
  const icon_height = ((pixel_height + 12) / 24) | 0

  /*
  ** If we have been told to build as many frames as possible, then
  ** find out how many frames there are to build.
  */
  if (frames === -1) frames = Get_Build_Frame_Count(shapefile)

  const retval = new Uint8Array(icon_width * icon_height * 9 * frames + 2)
  let buffer = 0
  retval[buffer++] = icon_width
  retval[buffer++] = icon_height
  const val = (24 / zoomfactor) | 0

  for (let framelp = 0; framelp < frames; framelp++) {
    /*
    ** Build the current frame.  If the frame can not be built then we
    ** just need to skip past this set of icons and try to build the
    ** next frame.
    */
    const ptr = Build_Frame(shapefile, shapenum + framelp, new Uint8Array(pixel_width * pixel_height))
    if (ptr !== null) {
      /*
      ** Loop through the icon width and the icon height building icons
      ** into the buffer pointer.  When the getx or gety falls outside of
      ** the width and height of the shape, just insert transparent pixels.
      */
      for (let icony = 0; icony < icon_height; icony++) {
        for (let iconx = 0; iconx < icon_width; iconx++) {
          for (let y = 0; y < zoomfactor; y++) {
            for (let x = 0; x < zoomfactor; x++) {
              const getx = iconx * 24 + x * val + ((zoomfactor / 2) | 0)
              const gety = icony * 24 + y * val + ((zoomfactor / 2) | 0)
              let pixel = 0
              if (getx < pixel_width && gety < pixel_height) {
                for (let lp = 0; lp < 9; lp++) {
                  // Outside of the picture the original reads what lies beside it in memory.
                  pixel = ptr[(gety - _offy[lp]!) * pixel_width + getx - _offx[lp]!] ?? 0
                  if (pixel === LTGREEN) pixel = 0
                  if (pixel) {
                    break
                  }
                }
              }
              retval[buffer++] = pixel
            }
          }
        }
      }
    } else {
      buffer += icon_width * icon_height * 9
    }
  }
  return retval
}

/**
 * The smallest rectangle around the pixels of a frame, seen from the middle of the picture. What an object overlaps comes from it, and with that when
 * the player first sees it.
 */
export function Shape_Dimensions(shapedata: unknown, shapenum: number): { X: number; Y: number; Width: number; Height: number } {
  const rect = { X: 0, Y: 0, Width: 0, Height: 0 }

  const shapefile = shapedata as Uint8Array | null
  if (shapefile === null || shapenum < 0 || shapenum > Get_Build_Frame_Count(shapefile)) {
    return rect
  }

  const width = Get_Build_Frame_Width(shapefile)
  const height = Get_Build_Frame_Height(shapefile)
  const shape = Build_Frame(shapefile, shapenum, new Uint8Array(width * height))
  if (shape === null) return rect

  let xlimit = width - 1
  const ylimit = height - 1

  /*
  **	Find top edge of the shape.
  */
  for (let y = 0; y <= ylimit; y++) {
    for (let x = 0; x <= xlimit; x++) {
      if (shape[y * width + x] !== 0) {
        rect.Y = y
        rect.X = x
        y = ylimit + 1
        break
      }
    }
  }

  /*
  **	Find bottom edge of the shape.
  */
  for (let y = ylimit; y >= rect.Y; y--) {
    for (let x = xlimit; x >= 0; x--) {
      if (shape[y * width + x] !== 0) {
        rect.Height = y - rect.Y + 1
        xlimit = x
        y = rect.Y - 1
        break
      }
    }
  }

  /*
  **	Find left edge of the shape.
  */
  for (let x = 0; x < rect.X; x++) {
    for (let y = rect.Y; y < rect.Y + rect.Height; y++) {
      if (shape[y * width + x] !== 0) {
        rect.X = x
        x = rect.X
        break
      }
    }
  }

  /*
  **	Find the right edge of the shape.
  */
  for (let x = width - 1; x >= xlimit; x--) {
    for (let y = rect.Y; y < rect.Y + rect.Height; y++) {
      if (shape[y * width + x] !== 0) {
        rect.Width = x - rect.X + 1
        x = xlimit - 1
        break
      }
    }
  }

  /*
  **	Normalize the rectangle around the center of the shape.
  */
  rect.X -= (width / 2) | 0
  rect.Y -= (height / 2) | 0

  /*
  **	Return with the minimum rectangle that encloses the shape.
  */
  return rect
}

/** The type of an object by RTTIType and number, for what the player can build. */
export function Fetch_Techno_Type(type: number, id: number): TechnoTypeClass | null {
  switch (type) {
    case RTTI_UNITTYPE:
    case RTTI_UNIT:
      return UnitTypeClass.As_Reference(id)

    case RTTI_VESSELTYPE:
    case RTTI_VESSEL:
      return VesselTypeClass.As_Reference(id)

    case RTTI_BUILDINGTYPE:
    case RTTI_BUILDING:
      return BuildingTypeClass.As_Reference(id)

    case RTTI_INFANTRYTYPE:
    case RTTI_INFANTRY:
      return InfantryTypeClass.As_Reference(id)

    case RTTI_AIRCRAFTTYPE:
    case RTTI_AIRCRAFT:
      return AircraftTypeClass.As_Reference(id)
  }
  return null
}

/** Selects or makes one of the player's ten teams. `action`: 0 selects it, 1 adds it to the selection, 2 makes it of what is selected, 3 also shows it. */
export function Handle_Team(team: number, action = 0): void {
  const Select_Members = (heap: { Count(): number; Ptr(index: number): FootClass }): void => {
    for (let index = 0; index < heap.Count(); index++) {
      const obj = heap.Ptr(index)
      if (!obj.IsInLimbo && obj.Group === team && Houses.Raw_Ptr(obj.House).IsPlayerControl) {
        if (!obj.IsSelected) {
          obj.Select()
          G.AllowVoice = false
        }
      }
    }
  }

  G.AllowVoice = true
  switch (action) {
    /*
    **	Toggle the team selection. If the team is selected, then merely unselect it. If the
    **	team is not selected, then unselect all others before selecting this team.
    */
    case 3:
    case 0:
      /*
      **	If a non team member is currently selected, then deselect all objects
      **	before selecting this team.
      */
      if (CurrentObject.length) {
        if (CurrentObject[0]!.Is_Foot() && (CurrentObject[0] as FootClass).Group !== team) {
          Unselect_All()
        }
      }
      Select_Members(Vessels)
      Select_Members(Units)
      Select_Members(Infantry)
      Select_Members(Aircraft)

      /*
      **	Center the map around the team if the ALT key was pressed too.
      */
      if (action === 3) {
        Map.Center_Map()
        Map.Flag_To_Redraw(true)
      }
      break

    /*
    **	Additive selection of team.
    */
    case 1:
      Select_Members(Units)
      Select_Members(Vessels)
      Select_Members(Infantry)
      Select_Members(Aircraft)
      break

    /*
    **	Create the team.
    */
    case 2:
      TeamSpeed[team] = SPEED_WHEEL
      TeamMaxSpeed[team] = MPH_LIGHT_SPEED
      for (let index = 0; index < Units.Count(); index++) {
        const obj = Units.Ptr(index)
        if (!obj.IsInLimbo && Houses.Raw_Ptr(obj.House).IsPlayerControl) {
          if (obj.Group === team) obj.Group = 0xFF
          if (obj.IsSelected) {
            obj.Group = team
            obj.Mark(MARK_CHANGE)
            const type = UnitTypes.Raw_Ptr(obj.Class)
            if (type.MaxSpeed < TeamMaxSpeed[team]!) {
              TeamMaxSpeed[team] = type.MaxSpeed
              TeamSpeed[team] = type.Speed
            }
          }
        }
      }

      for (let index = 0; index < Vessels.Count(); index++) {
        const obj = Vessels.Ptr(index)
        if (!obj.IsInLimbo && Houses.Raw_Ptr(obj.House).IsPlayerControl) {
          if (obj.Group === team) obj.Group = 0xFF
          if (obj.IsSelected) {
            obj.Group = team
            obj.Mark(MARK_CHANGE)
            const type = VesselTypes.Raw_Ptr(obj.Class)
            if (type.MaxSpeed < TeamMaxSpeed[team]!) {
              TeamMaxSpeed[team] = type.MaxSpeed
              TeamSpeed[team] = type.Speed
            }
          }
        }
      }

      for (let index = 0; index < Infantry.Count(); index++) {
        const obj = Infantry.Ptr(index)
        if (!obj.IsInLimbo && Houses.Raw_Ptr(obj.House).IsPlayerControl) {
          if (obj.Group === team) obj.Group = 0xFF
          if (obj.IsSelected) {
            obj.Group = team
            obj.Mark(MARK_CHANGE)
            const type = InfantryTypes.Raw_Ptr(obj.Class)
            if (type.MaxSpeed < TeamMaxSpeed[team]!) {
              TeamMaxSpeed[team] = type.MaxSpeed
            }
          }
        }
      }
      for (let index = 0; index < Aircraft.Count(); index++) {
        const obj = Aircraft.Ptr(index)
        if (!obj.IsInLimbo && Houses.Raw_Ptr(obj.House).IsPlayerControl) {
          if (obj.Group === team) obj.Group = 0xFF
          if (obj.IsSelected) {
            obj.Group = team
            obj.Mark(MARK_CHANGE)
          }
        }
      }

      for (let index = 0; index < Units.Count(); index++) {
        const obj = Units.Ptr(index)
        if (!obj.IsInLimbo && Houses.Raw_Ptr(obj.House).IsPlayerControl && obj.Group === team && obj.IsSelected) {
          /*
          ** When a team is first created, they're created without a
          ** formation offset, so they will not be created in
          ** formation.  Later, if they're assigned a formation, the
          ** XFormOffset & YFormOffset numbers will change to valid
          ** offsets, and they'll be formationed.
          */
          obj.XFormOffset = obj.YFormOffset = NO_FORMATION
        }
      }

      for (let index = 0; index < Infantry.Count(); index++) {
        const obj = Infantry.Ptr(index)
        if (!obj.IsInLimbo && Houses.Raw_Ptr(obj.House).IsPlayerControl) {
          if (obj.Group === team) obj.Group = 0xFF
          if (obj.IsSelected) obj.Group = team
          if (obj.Group === team && obj.IsSelected) {
            obj.XFormOffset = obj.YFormOffset = NO_FORMATION
          }
        }
      }
      break
  }
  G.AllowVoice = true
}

/** Goes to one of the player's four bookmarks, or with an `action` above 0 sets it to the current view. */
export function Handle_View(view: number, action = 0): void {
  if (view >>> 0 < Scen.Views.length) {
    if (action === 0) {
      Map.Set_Tactical_Position(Coord_Whole(Cell_Coord(Scen.Views[view]! - MAP_CELL_W * 4 * RESFACTOR - 5 * RESFACTOR)))

      Map.Flag_To_Redraw(true)
    } else {
      Scen.Views[view] = Coord_Cell(Map.TacticalCoord) + MAP_CELL_W * 4 * RESFACTOR + 5 * RESFACTOR
    }
  }
}

/** Everything lies in the folder of the game, so no CD is ever missing. The build of the original that is compared here thinks so too. */
export const Force_CD_Available = (_cd: number): boolean => true

/** CrateType by its name. */
export function Crate_From_Name(name: string | null): number {
  if (name !== null) {
    for (let crate = CRATE_FIRST; crate < CRATE_COUNT; crate++) {
      if (Same_Name(name, CrateNames[crate]!)) return crate
    }
  }
  return CRATE_MONEY
}

/** The bit of a house, or the bits of a side, by its name. */
export function Owner_From_Name(text: string): number {
  let ownable = 0
  if (Same_Name(text, 'soviet')) {
    ownable |= HOUSEF_SOVIET
  } else {
    if (Same_Name(text, 'allies') || Same_Name(text, 'allied')) {
      ownable |= HOUSEF_ALLIES
    } else {
      const h = HouseTypeClass.From_Name(text)
      if (h !== HOUSE_NONE && (h < HOUSE_MULTI1 || h > HOUSE_MULTI8)) {
        ownable |= 1 << h
      }
    }
  }
  return ownable
}

/**
 * What the original stops the game for in the middle of a tick: the screen jumps up or down in each of so many sixtieths of a second, or its colours turn
 * white in that time, or come back. The browser shows it when the tick is over, and the next one waits for the end.
 */
export const Interludes: { readonly What: 'Shake' | 'White' | 'Back'; readonly Time: number }[] = []

export function Shake_The_Screen(shakes: number): void {
  Map.Take_Back_Page()
  Interludes.push({ What: 'Shake', Time: shakes + shakes })
}

/** Copies a list of cells with the mark of its end, but no more than `len` entries. */
export function List_Copy(source: readonly number[], len: number, dest: number[]): void {
  for (let index = 0; index < len; index++) {
    dest[index] = source[index]!
    if (dest[index] === REFRESH_EOL) break
  }
}

/** Both expansions count as installed. Their files may be missing all the same. */
export const Is_Counterstrike_Installed = (): boolean => true
export const Is_Aftermath_Installed = (): boolean => true

/**
 * A text by its number: TXT_ in defines.ts, or below zero a name that a mission gave to an object. One byte is one character. The texts of the
 * original's debugging screen, from 1000 on, are left out.
 */
export function Text_String(string: number): string {
  if (string < 0 && Math.abs(string) < NameOverride.length) {
    return NameOverride[-(string + 1)] ?? ''
  }
  return Extract_String(SystemStrings, string)
}

/** SDLLIB/dipthong.cpp. A table of texts starts with the place of each. */
function Extract_String(data: Uint8Array | null, string: number): string {
  if (data === null || string < 0) return ''
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)

  // The first text starts where the table ends. The original gives NULL for a number behind it.
  const numstrings = view.getUint16(0, true) >> 1
  if (string >= numstrings) return ''

  const start = view.getUint16(string * 2, true)
  const end = data.indexOf(0, start)
  return String.fromCharCode(...data.subarray(start, end === -1 ? data.length : end))
}
