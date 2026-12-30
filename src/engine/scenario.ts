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

// Translated to TypeScript and changed: SCENARIO.CPP and its header, with the half of MAPSEL.CPP that names the next mission.
//
// Films, screens, dialogs and the asking for a CD are left out, and so is Call_Back, which keeps the music going while a mission is loaded.
// Do_Draw is left out too, since only games over a network end in a draw.

import {
  AftermathINI, AircraftClass, AnimClass, ATTACH_GENERAL, ATTACH_HOUSE, ATTACH_MAP, Base, BuildingClass, Buildings, BuildingTypeClass, BulletClass,
  CarryoverClass, CCINIClass, CDTimerClass, Cell_Coord, Cell_X, Cell_Y, CurrentObject, DESCRIP_MAX, DIFF_EASY, DIFF_NORMAL, DIR_N, Distance, FACING_E,
  FACING_N, FACING_NE, FACING_NW, FACING_S, FACING_SE, FACING_SW, FACING_W, FactoryClass, Find_Or_Make, fixed, G, GAME_NORMAL, GAME_SKIRMISH,
  GRAYFADETIME, HOUSE_COUNT, HOUSE_FIRST, HOUSE_GREECE, HOUSE_JP, HOUSE_MULTI1, HOUSE_SPAIN, HOUSE_UKRAINE, HOUSE_USSR, HouseClass, HouseTriggers,
  HouseTypeClass, Infantry, INFANTRY_E1, INFANTRY_E2, INFANTRY_E3, INFANTRY_E4, INFANTRY_GENERAL, INFANTRY_SPY, INFANTRY_THIEF, InfantryClass,
  InfantryTypeClass, Int_Times_Fixed, Is_Aftermath_Installed, Is_Available, Load_Alloc_Data, Logic, LogicTriggers, Map, MAP_CELL_W, MapTriggers, Multi_Score_Presentation,
  MAX_PLAYERS, MISSION_GUARD, MISSION_GUARD_AREA, MOUSE_NORMAL, MULTI_ONLY, MZONEF_ALL, NameIDOverride, NameOverride, ObjectClass, Options, OverlayClass, Percent_Chance, Random_Pick,
  RandomClass, RandomNumber, RESFACTOR, RTTI_INFANTRY, Rule, RuleINI, Saturate, Scen, SCEN_DIR_EAST, SCEN_DIR_NONE, SCEN_DIR_WEST,
  SCEN_PLAYER_GREECE, SCEN_PLAYER_JP, SCEN_PLAYER_SPAIN, SCEN_PLAYER_USSR, SCEN_VAR_A, SCEN_VAR_COUNT, SCEN_VAR_FIRST, SCEN_VAR_NONE, Score, Session,
  SmudgeClass, Speak, Special, SPEED_TRACK, STRUCT_LARVA1, STRUCT_LARVA2, STRUCT_QUEEN, TACTION_ALLOWWIN, TeamClass, TeamTypeClass, TechnoClass,
  TemplateClass, TerrainClass, TEVENT_GLOBAL_CLEAR, TEVENT_GLOBAL_SET, Text_String, THEATER_TEMPERATE, Theme, THEME_FIRST, THEME_NONE, THEME_QUIET,
  TICKS_PER_MINUTE, TICKS_PER_SECOND, TriggerClass, Triggers, TriggerTypeClass, TriggerTypes, TTimerClass, TXT_COMPUTER, UNIT_ANT1, UNIT_ANT2,
  UNIT_ANT3, UNIT_APC, UNIT_ARTY, UNIT_HARVESTER, UNIT_HTANK, UNIT_JEEP, UNIT_LTANK, UNIT_MCV, UNIT_MTANK, UNIT_MTANK2, UNIT_NONE, UNIT_V2_LAUNCHER,
  UnitClass, Units, UnitTypeClass, Untranslated, VesselClass, Vessels, VOC_NONE, VOX_ACCOMPLISHED, VOX_FAIL, VQ_NONE, WAYPT_COUNT, WAYPT_HOME,
  WEAPON_FLAMER, WeaponTypeClass, XY_Cell, type LayerClass, type Ref,
} from './all.ts'

/** From the build level that is chosen for a game of several players to the technology level of its houses. */
const _build_tech = [
  2, 2, // Tech level 0 and 1 are the same (tech 0 is never used).
  4, 5, 7, 8, 9, 10, 11, 12, 13,
]

const AUTOSONAR_PERIOD = TICKS_PER_SECOND * 40
const MPLAYER_NAME_MAX = 12
const MAX_MULTI_GAMES = 4

export class ScenarioClass {
  /** The source of the random numbers used in the game. It is the one that Random_Pick and Percent_Chance draw from. */
  RandomNumber: RandomClass = RandomNumber
  Difficulty: number = DIFF_NORMAL // For human player.
  CDifficulty: number = DIFF_NORMAL // For computer players.
  Timer: TTimerClass = new TTimerClass(0)
  /** Cells, by letter. -1 means unassigned. */
  Waypoint: Int16Array = new Int16Array(WAYPT_COUNT).fill(-1)
  MissionTimer: CDTimerClass = new CDTimerClass(0)
  ShroudTimer: CDTimerClass = new CDTimerClass(Int_Times_Fixed(TICKS_PER_MINUTE, Rule.ShroudRate))
  Scenario: number = 1
  Theater: number = THEATER_TEMPERATE
  /** The full name of the scenario (as it exists on disk). */
  ScenarioName: string = ''
  Description: string = ''
  IntroMovie: number = VQ_NONE
  BriefMovie: number = VQ_NONE
  WinMovie: number = VQ_NONE
  LoseMovie: number = VQ_NONE
  ActionMovie: number = VQ_NONE
  BriefingText: string = ''
  TransitTheme: number = THEME_NONE
  PlayerHouse: number = HOUSE_GREECE
  CarryOverPercent: fixed = 0
  CarryOverMoney: number = 0
  CarryOverCap: number = 0
  Percent: number = 0
  GlobalFlags: boolean[] = Array.from({ length: 30 }, () => false)
  Views: Int16Array = new Int16Array(4)
  BridgeCount: number = 0
  /** Not in the C++: -1 when no mission came before this one. */
  CarryOverTimer: number = -1
  IsBridgeChanged: boolean = false
  IsGlobalChanged: boolean = false
  IsToCarryOver: boolean = false
  IsToInherit: boolean = false
  IsTanyaEvac: boolean = false
  IsFadingBW: boolean = false
  IsFadingColor: boolean = false
  IsEndOfGame: boolean = false
  IsInheritTimer: boolean = false
  IsNoSpyPlane: boolean = false
  IsSkipScore: boolean = false
  IsOneTimeOnly: boolean = false
  IsNoMapSel: boolean = false
  IsTruckCrate: boolean = false
  IsMoneyTiberium: boolean = false
  FadeTimer: CDTimerClass = new CDTimerClass(0)
  AutoSonarTimer: CDTimerClass = new CDTimerClass(AUTOSONAR_PERIOD)
  bLocalProposesDraw: boolean = false
  bOtherProposesDraw: boolean = false

  /**
   * Not in the C++, which waits for the player inside Do_Win and Do_Lose. The engine cannot wait. It stops there and sets this, and whoever
   * shows the game goes on with Next_Mission after 'won', and with Play_Again after 'lost'.
   */
  Waits: '' | 'won' | 'lost' = ''

  Do_BW_Fade(): void {
    this.IsFadingBW = true
    this.IsFadingColor = false
    this.FadeTimer.Set(GRAYFADETIME)
  }

  /** While IsFadingBW is set, FadeTimer / GRAYFADETIME of the colour is left. While IsFadingColor is set, it is 1 minus that. */
  Do_Fade_AI(): void {
    if (this.IsFadingColor) {
      if (this.FadeTimer.Value() === 0) {
        this.IsFadingColor = false
      }
    }
    if (this.IsFadingBW) {
      if (this.FadeTimer.Value() === 0) {
        this.IsFadingBW = false
      }
      if (!this.IsFadingBW) {
        this.IsFadingColor = true
        this.FadeTimer.Set(GRAYFADETIME)
      }
    }
  }

  Set_Global_To(global: number, value: boolean): boolean {
    if (global >>> 0 < Scen.GlobalFlags.length) {
      const previous = this.GlobalFlags[global]!
      if (previous !== value) {
        this.GlobalFlags[global] = value
        this.IsGlobalChanged = true

        /*
        **	Special case to scan through all triggers and if any are found that depend on this
        **	global being set/cleared, then if there is an elapsed time event associated, it
        **	will be reset at this time.
        */
        for (let index = 0; index < Triggers.Count(); index++) {
          const tp = Triggers.Ptr(index)
          const { Event1, Event2 } = TriggerTypes.Raw_Ptr(tp.Class)
          if ((Event1.Event === TEVENT_GLOBAL_SET || Event1.Event === TEVENT_GLOBAL_CLEAR) && Event1.Data === global) {
            Event2.Reset(tp.Event1) // The original's mistake: Event2 of the type resets Event1 of the trigger.
          }
          if ((Event2.Event === TEVENT_GLOBAL_SET || Event2.Event === TEVENT_GLOBAL_CLEAR) && Event2.Data === global) {
            Event1.Reset(tp.Event1)
          }
        }
      }
      return previous
    }
    return false
  }

  Set_Scenario_Name_Int_Scenarioplayertype_Scenariodirtype_Scenariovartype(scenario: number, player: number, dir: number = SCEN_DIR_NONE, variation: number = SCEN_VAR_NONE): void {
    this.Scenario = scenario

    /*
    ** Set the player-type value.
    */
    let house = HOUSE_MULTI1
    switch (player) {
      case SCEN_PLAYER_SPAIN:
        house = HOUSE_SPAIN
        break

      case SCEN_PLAYER_GREECE:
        house = HOUSE_GREECE
        break

      case SCEN_PLAYER_USSR:
        house = HOUSE_USSR
        break

      case SCEN_PLAYER_JP:
        house = HOUSE_JP
        break
    }
    const c_player = String.fromCharCode(HouseTypeClass.As_Reference(house).Prefix)

    /*
    ** Set the directional character value.
    ** If SCEN_DIR_NONE is specified, randomly pick a direction; otherwise, use 'E' or 'W'
    */
    let c_dir: string
    switch (dir) {
      case SCEN_DIR_EAST:
        c_dir = 'E'
        break

      case SCEN_DIR_WEST:
        c_dir = 'W'
        break

      default:
        c_dir = Percent_Chance(50) ? 'W' : 'E'
        break
    }

    /*
    ** Set the variation value.
    */
    const number = String(scenario).padStart(2, '0')
    let c_var: string
    if (variation === SCEN_VAR_NONE) {
      /*
      ** Find which variations are available for this scenario
      */
      let i: number
      for (i = SCEN_VAR_FIRST; i < SCEN_VAR_COUNT; i++) {
        if (!Is_Available(`SC${c_player}${number}${c_dir}${'ABCD'[i]}.INI`)) {
          break
        }
      }

      if (i === SCEN_VAR_FIRST) {
        c_var = 'X' // indicates an error
      } else {
        c_var = 'ABCD'[Random_Pick(0, i - 1)]!
      }
    } else {
      c_var = 'ABCD'[variation] ?? 'L'
    }

    /*
    ** generate the filename
    */
    if (scenario < 100) {
      this.ScenarioName = `SC${c_player}${number}${c_dir}${c_var}.INI`
    } else {
      const first = String.fromCharCode(((scenario / 36) | 0) + 65)
      const second = (scenario % 36).toString(36).toUpperCase()
      this.ScenarioName = `SC${c_player}${first}${second}${c_dir}${c_var}.INI`
    }
  }

  Set_Scenario_Name_Char(name: string): void {
    this.ScenarioName = name
    this.Scenario = Scenario_Number(name.slice(3, 5))
  }
}

/** Two digits, or from 100 on a letter and a digit to the base 36, of which the letter counts from 0. */
function Scenario_Number(buf: string): number {
  const first = buf.charCodeAt(0) || 0
  const second = buf.charCodeAt(1) || 0
  if (first <= 0x39 && second <= 0x39) return parseInt(buf, 10) || 0
  return 36 * (first <= 0x39 ? first - 0x30 : first - 0x41) + (second <= 0x39 ? second - 0x30 : second - 0x41 + 10)
}

/** Loads a mission. The films, and the briefing as text (Scen.BriefingText), are for whoever shows the game, before the first tick. */
export function Start_Scenario(name: string, briefing = true): boolean {
  Theme.Stop()
  G.IsTanyaDead = G.SaveTanya
  if (!Read_Scenario(name)) {
    return false
  }

  Theme.Stop()
  Queue_First_Song(briefing)

  /*
  **	Set the options values, since the palette has been initialized by Read_Scenario
  */
  Options.Set_Void()

  return true
}

/** The song at the start of a mission. Films take it away, so whoever has shown some before the first tick calls this once more. */
export function Queue_First_Song(briefing: boolean): void {
  /*
  **	The song of the film before the action, which begins behind it and goes on into the
  **	game. Without the film the original would leave it out.
  */
  if (briefing && Session.Type === GAME_NORMAL && Scen.ActionMovie !== VQ_NONE) {
    Theme.Queue_Song(Scen.TransitTheme)
  }

  if (Scen.TransitTheme === THEME_NONE) {
    Theme.Queue_Song(THEME_FIRST)
  }
}

/** All that a file with rules can change. */
function Read_Rules(ini: CCINIClass): void {
  Rule.General(ini)
  Rule.Recharge(ini)
  Rule.AI(ini)
  Rule.Powerups(ini)
  Rule.Land_Types(ini)
  Rule.Themes(ini)
  Rule.IQ(ini)
  Rule.Objects(ini)
  Rule.Difficulty(ini)
}

/** When it fails, ScenarioInit stays above zero, as in the original. */
export function Read_Scenario(name: string): boolean {
  Clear_Scenario()
  G.ScenarioInit++
  if (Read_Scenario_INI(name)) {
    if (Session.Type !== GAME_NORMAL && G.bAftermathMultiplayer) {
      const ini = new CCINIClass()
      const file = Load_Alloc_Data('MPLAYER.INI')
      if (file !== null && ini.Load(file, false)) {
        Read_Rules(ini)
      }
    }
    Fill_In_Data()
  } else {
    return false
  }
  G.ScenarioInit--
  return true
}

/** Recreate all data that is not loaded with scenario. */
export function Fill_In_Data(): void {
  /*
  **	The basic scenario data load does not contain the full set of
  **	game data. We now must fill in the missing pieces.
  */
  G.ScenarioInit++

  for (let index = 0; index < Buildings.Count(); index++) {
    Buildings.Ptr(index).Update_Buildables()
  }

  Map.Flag_To_Redraw(true)

  /*
  **	Reset the movement zones according to the terrain passability.
  */
  Map.Zone_Reset(MZONEF_ALL)

  /*
  **	Since the sidebar starts up activated, adjust the home start position so that
  **	the right edge of the map will still be visible.
  */
  Map.Activate(1)
  Scen.Views.fill(Scen.Waypoint[WAYPT_HOME]!)
  Map.Set_Tactical_Position(Cell_Coord(Scen.Waypoint[WAYPT_HOME]! - MAP_CELL_W * 4 * RESFACTOR - 5 * RESFACTOR))

  /*
  **	Distribute the trigger pointers to the appropriate working lists.
  */
  for (let index = 0; index < TriggerTypes.Count(); index++) {
    const tp = TriggerTypes.Ptr(index)

    if (tp.Attaches_To() & ATTACH_MAP) {
      MapTriggers.push(Find_Or_Make(tp)!)
    }
    if (tp.Attaches_To() & ATTACH_GENERAL) {
      LogicTriggers.push(Find_Or_Make(tp)!)
    }
    if (tp.Attaches_To() & ATTACH_HOUSE) {
      HouseTriggers[tp.House]!.push(Find_Or_Make(tp)!)
    }
  }

  G.ScenarioInit--

  /*
  ** Now go through and set all the cells ringing the map to be visible, so
  ** we won't get the wall of shadow at the edge of the map.
  */
  const Reveal = (x: number, y: number): void => {
    const cell = Map.Array[XY_Cell(x, y)]!
    cell.IsVisible = cell.IsMapped = true
  }
  for (let x = Map.MapCellX - 1; x >>> 0 < (Map.MapCellX + Map.MapCellWidth + 1) >>> 0; x++) {
    Reveal(x, Map.MapCellY - 1)
    Reveal(x, Map.MapCellY + Map.MapCellHeight)
  }
  for (let y = Map.MapCellY; y < Map.MapCellY + Map.MapCellHeight; y++) {
    Reveal(Map.MapCellX - 1, y)
    Reveal(Map.MapCellX + Map.MapCellWidth, y)
  }

  /*
  **	If inheriting from a previous scenario was indicated, then create the carry over
  **	objects at this time.
  */
  if (Scen.IsToInherit) {
    let cptr = G.Carryover
    while (cptr !== null) {
      cptr.Create()
      cptr = cptr.Get_Next()
    }
  }

  /*
  **	The "allow win" action is a special case that is handled here. The total number
  **	of triggers that have this action must be recorded.
  */
  for (let index = 0; index < TriggerTypes.Count(); index++) {
    const tp = TriggerTypes.Ptr(index)
    if (tp.Action1.Action === TACTION_ALLOWWIN || (tp.ActionControl !== MULTI_ONLY && tp.Action2.Action === TACTION_ALLOWWIN)) {
      HouseClass.As_Pointer(tp.House)!.Blockage++
    }
  }

  /*
  **	Move available money to silos, if the scenario flag so indicates.
  */
  if (Scen.IsMoneyTiberium) {
    for (let house = HOUSE_FIRST; house < HOUSE_COUNT; house++) {
      const hptr = HouseClass.As_Pointer(house)
      if (hptr !== null) {
        const tomove = (hptr.Capacity - hptr.Tiberium) | 0
        hptr.Credits = (hptr.Credits - tomove) | 0
        hptr.Tiberium = (hptr.Tiberium + tomove) | 0
      }
    }
  }

  /*
  **	Count all non-destroyed bridges on the map.
  */
  Scen.BridgeCount = Map.Intact_Bridge_Count()

  Map.All_To_Look(true)
}

/** Fill in an inferred data from the game state, after a game has been loaded. */
export function Post_Load_Game(load_multi: number): void {
  //
  // Do NOT call Overpass if we're loading a multiplayer game; it calls the
  // random # generator, which throws the games out of sync if they were
  // saved on different frame #'s.
  //
  if (!load_multi) {
    Map.Overpass()
  }
  Scen.BridgeCount = Map.Intact_Bridge_Count()
  Map.Zone_Reset(MZONEF_ALL)
}

/** Clears all data in preparation for scenario load. IsToInherit is not among it: a mission that does not say keeps that of the one before. */
export function Clear_Scenario(): void {
  Scen.MissionTimer.Set(0)
  Scen.MissionTimer.Stop()
  Scen.Timer.Set(0)
  Scen.ShroudTimer.Set(0)
  Scen.IntroMovie = VQ_NONE
  Scen.BriefMovie = VQ_NONE
  Scen.WinMovie = VQ_NONE
  Scen.LoseMovie = VQ_NONE
  Scen.ActionMovie = VQ_NONE
  Scen.IsNoSpyPlane = false
  Scen.IsTanyaEvac = false
  Scen.IsEndOfGame = false
  Scen.IsInheritTimer = false
  Scen.IsToCarryOver = false
  Scen.IsSkipScore = false
  Scen.IsOneTimeOnly = false
  Scen.IsTruckCrate = false
  Scen.IsMoneyTiberium = false
  Scen.IsNoMapSel = false
  Scen.CarryOverCap = 0
  Scen.CarryOverPercent = 0
  Scen.TransitTheme = THEME_NONE
  Scen.Percent = 0

  Scen.GlobalFlags.fill(false)

  MapTriggers.length = 0
  LogicTriggers.length = 0

  for (let house = HOUSE_FIRST; house < HOUSE_COUNT; house++) {
    HouseTriggers[house]!.length = 0
  }

  /*
  ** Call everyone's Init routine, except the Map's; for the Map, only call
  ** MapClass::Init, which clears the Cell array.  The Display::Init requires
  ** a Theater argument, and the theater is not known at this point; also, it
  ** would reload MixFiles, which isn't desired.  Display::Read_INI calls its
  ** own Init, which will Init the entire Map hierarchy.
  */
  Map.Init_Clear()
  Score.Init()
  ;(Logic as unknown as LayerClass<ObjectClass>).Init() // Plain Logic will do once LogicClass has its base on main.

  HouseClass.Init()
  ObjectClass.Init()
  TeamTypeClass.Init()
  TeamClass.Init()
  TriggerClass.Init()
  TriggerTypeClass.Init()
  AircraftClass.Init()
  AnimClass.Init()
  BuildingClass.Init()
  BulletClass.Init()
  InfantryClass.Init()
  OverlayClass.Init()
  SmudgeClass.Init()
  TemplateClass.Init()
  TerrainClass.Init()
  UnitClass.Init()
  VesselClass.Init()

  FactoryClass.Init()

  Base.Init()

  CurrentObject.length = 0

  Scen.Waypoint.fill(-1)

  G.bAutoSonarPulse = false

  Scen.bLocalProposesDraw = false
  Scen.bOtherProposesDraw = false
}

/** The end of a game that is not a mission. */
function End_Skirmish(): void {
  if (!Session.Play) {
    Session.GamesPlayed++
    Multi_Score_Presentation()
    Session.CurGame++
    if (Session.CurGame >= MAX_MULTI_GAMES) {
      Session.CurGame = MAX_MULTI_GAMES - 1
    }
  }
  G.GameActive = false
}

/** Start the scenario timer with the carried over value if necessary. */
function Inherit_Timer(): void {
  if (Scen.IsInheritTimer && Scen.CarryOverTimer !== -1) {
    Scen.MissionTimer.Set(Scen.CarryOverTimer)
    Scen.MissionTimer.Start()
  }
}

/**
 * The player has won. After a mission it stops where the C++ shows the film Scen.WinMovie, the score unless Scen.IsSkipScore is set, and then
 * the map, unless Next_Mission says that it needs no choice.
 */
export function Do_Win(): void {
  Map.Set_Default_Mouse(MOUSE_NORMAL)
  Theme.Queue_Song(THEME_QUIET)

  if (Session.Type !== GAME_NORMAL || !Scen.IsSkipScore || G.AntsEnabled) {
    /*
    **	Announce win to player.
    */
    Speak(VOX_ACCOMPLISHED)
  }

  /*
  ** Stop here if this is a multiplayer game.
  */
  if (Session.Type !== GAME_NORMAL) {
    End_Skirmish()
    return
  }

  G.SaveTanya = G.IsTanyaDead
  Scen.CarryOverTimer = Scen.MissionTimer.Value() | 0
  Scen.Waits = 'won'
}

/**
 * The second half of the C++ Do_Win. `selection` is the spot on the map that the player chose, from 0. There is nothing to choose when
 * Scen.IsOneTimeOnly, Scen.IsEndOfGame, Scen.IsNoMapSel or G.AntsEnabled is set. When no mission follows, G.GameActive is false afterwards.
 */
export function Next_Mission(selection = 0): void {
  Scen.Waits = ''

  /*
  ** If this scenario is flagged as ending the game, or as the only one, then exit.
  */
  if (Scen.IsOneTimeOnly || Scen.IsEndOfGame) {
    G.GameActive = false
    G.AntsEnabled = false
    return
  }

  /*
  ** Hack section.  If it's allied scenario 10, variation A, then skip the
  ** score and map selection, don't increment scenario, and set it to
  ** variation B.
  */
  if (Scen.IsNoMapSel) {
    // force it to play the second half of scenario 10
    if (G.AntsEnabled) {
      Scen.Scenario++
      Scen.Set_Scenario_Name_Char(Renumber(Scen.ScenarioName, Scen.Scenario))
    } else {
      Scen.ScenarioName = Overwrite(Scen.ScenarioName, 6, 'B')
    }
  } else {
    Scen.Set_Scenario_Name_Char(Map_Selection(selection))
  }

  Scen.CarryOverMoney = G.PlayerPtr!.Credits

  /*
  **	If requested, record the scenario's objects in the carry over list
  **	for possible use in a future scenario.
  */
  if (Scen.IsToCarryOver) {
    /*
    **	First delete any existing carry over list. Any old list will be
    **	blasted over by the new list -- there is only one logic carryover
    **	list to be maintained.
    */
    while (G.Carryover !== null) {
      const cptr: CarryoverClass | null = G.Carryover.Get_Next()
      G.Carryover.Remove()
      G.Carryover = cptr
    }

    /*
    **	Record all objects, that are to be part of the carry over set, into
    **	the carry over list.
    */
    for (const heap of [Buildings, Units, Infantry, Vessels]) {
      for (let index = 0; index < heap.Count(); index++) {
        const techno: TechnoClass = heap.Ptr(index)

        if (!techno.IsInLimbo && techno.Strength > 0) {
          const cptr = new CarryoverClass(techno)

          if (G.Carryover !== null) {
            cptr.Add_Tail(G.Carryover)
          } else {
            G.Carryover = cptr
          }
        }
      }
    }
  }

  Start_Scenario(Scen.ScenarioName)

  /*
  **	If the mission timer is to be inheriteded from the previous scenario then do it now.
  */
  Inherit_Timer()
}

const Overwrite = (text: string, at: number, by: string): string => text.slice(0, at) + by + text.slice(at + by.length)
const Renumber = (name: string, scenario: number): string => Overwrite(name, 3, String(scenario).padStart(2, '0').slice(0, 2))

/** The name of the mission behind a spot on the map. */
function Map_Selection(selection: number): string {
  if (G.AntsEnabled) {
    return Renumber(Scen.ScenarioName, Scen.Scenario + 1)
  }

  /*
  **	Create the new scenario filename from the selection. The filename is
  **	derived from the previous filename but it has the scenario number
  **	incremented and the chosen variation set.
  */
  if (Scen.ScenarioName[2] === 'A') {
    let antnum = Scen.Scenario++
    if (antnum > 4) antnum = 1
    return `SCA0${antnum}EA.INI`
  }
  return Overwrite(Renumber(Scen.ScenarioName, Scen.Scenario + 1), 6, String.fromCharCode(65 + selection))
}

/** The player has lost. After a mission it stops where the C++ shows the film Scen.LoseMovie and asks whether to play again. */
export function Do_Lose(): void {
  Map.Set_Default_Mouse(MOUSE_NORMAL)

  Theme.Queue_Song(THEME_QUIET)

  Speak(VOX_FAIL)

  /*
  ** Stop here if this is a multiplayer game.
  */
  if (Session.Type !== GAME_NORMAL) {
    End_Skirmish()
    return
  }

  Scen.Waits = 'lost'
}

/** The second half of the C++ Do_Lose, with the player's answer. */
export function Play_Again(yes: boolean): void {
  Scen.Waits = ''

  /*
  ** Start same scenario again
  */
  if (yes) {
    Start_Scenario(Scen.ScenarioName, false)
    Inherit_Timer()
  } else {
    G.GameActive = false
  }
}

/** Handle the restart mission process. */
export function Do_Restart(): void {
  Theme.Queue_Song(THEME_QUIET)

  Map.Set_Default_Mouse(MOUSE_NORMAL)
  Start_Scenario(Scen.ScenarioName, false)
  Inherit_Timer()
}

/** Shows the briefing again: a dialog, which is for the browser side. */
export function Restate_Mission(_name: string, _button1: number, _button2: number): boolean {
  throw new Untranslated('Restate_Mission')
}

export function BGMessageBox(_msg: string, _btn1: number, _btn2: number): boolean {
  throw new Untranslated('BGMessageBox')
}

/** Read specified scenario INI file. When it fails, ScenarioInit stays above zero, as in the original. */
export function Read_Scenario_INI(fname: string): boolean {
  G.ScenarioInit++

  Clear_Scenario()

  const ini = new CCINIClass()
  const file = Load_Alloc_Data(fname)

  const result = file === null ? 0 : ini.Load(file, true)
  if (result === 0) {
    return false
  }

  /*
  ** If the scenario digest is wrong then the return code will be a 2.
  */
  if (result === 2) {
    /*
    **	Make a special exception so that multiplayer maps from 1 through
    **	24 will not care if the message digest is in error. All other
    **	maps will abort the scenario load.
    */
    if (Scen.ScenarioName[2] !== 'M' || Scen.Scenario >= 25) {
      return false
    }
  }

  /*
  **	Reset the rules values to their initial settings.
  */
  NameOverride.fill(null)
  NameIDOverride.fill(0)
  if (Session.Type === GAME_NORMAL) {
    Special.IsShadowGrow = false
  }

  Session.Messages.Reset()
  WeaponTypeClass.As_Pointer(WEAPON_FLAMER)!.Sound = VOC_NONE
  InfantryTypeClass.As_Reference(INFANTRY_THIEF).IsDoubleOwned = false
  InfantryTypeClass.As_Reference(INFANTRY_E4).IsDoubleOwned = false
  InfantryTypeClass.As_Reference(INFANTRY_SPY).PrimaryWeapon = null
  InfantryTypeClass.As_Reference(INFANTRY_SPY).SecondaryWeapon = null
  InfantryTypeClass.As_Reference(INFANTRY_GENERAL).IsBomber = false
  UnitTypeClass.As_Reference(UNIT_HARVESTER).IsExploding = false
  UnitTypeClass.As_Reference(UNIT_ANT1).Level = 0xFFFFFFFF
  UnitTypeClass.As_Reference(UNIT_ANT2).Level = 0xFFFFFFFF
  UnitTypeClass.As_Reference(UNIT_ANT3).Level = 0xFFFFFFFF
  BuildingTypeClass.As_Reference(STRUCT_QUEEN).Level = 0xFFFFFFFF
  BuildingTypeClass.As_Reference(STRUCT_LARVA1).Level = 0xFFFFFFFF
  BuildingTypeClass.As_Reference(STRUCT_LARVA2).Level = 0xFFFFFFFF

  Read_Rules(RuleINI)
  Read_Rules(AftermathINI)
  /*
  **	Override any rules values specified in this
  **	particular scenario file.
  */
  Read_Rules(ini)
  /*
  ** Init the Scenario CRC value
  */
  G.ScenarioCRC = 0

  /*
  **	Fetch the appropriate movie names from the INI file.
  */
  const BASIC = 'Basic'
  Scen.Description = ini.Get_String(BASIC, 'Name', '<none>', DESCRIP_MAX)
  Scen.IntroMovie = ini.Get_VQType(BASIC, 'Intro', Scen.IntroMovie)
  Scen.BriefMovie = ini.Get_VQType(BASIC, 'Brief', Scen.BriefMovie)
  Scen.WinMovie = ini.Get_VQType(BASIC, 'Win', Scen.WinMovie)
  Scen.LoseMovie = ini.Get_VQType(BASIC, 'Lose', Scen.LoseMovie)
  Scen.ActionMovie = ini.Get_VQType(BASIC, 'Action', Scen.ActionMovie)
  Scen.IsToCarryOver = ini.Get_Bool(BASIC, 'ToCarryOver', Scen.IsToCarryOver)
  Scen.IsToInherit = ini.Get_Bool(BASIC, 'ToInherit', Scen.IsToInherit)
  Scen.IsInheritTimer = ini.Get_Bool(BASIC, 'TimerInherit', Scen.IsInheritTimer)
  Scen.IsEndOfGame = ini.Get_Bool(BASIC, 'EndOfGame', Scen.IsEndOfGame)
  Scen.IsTanyaEvac = ini.Get_Bool(BASIC, 'CivEvac', Scen.IsTanyaEvac)
  Scen.TransitTheme = ini.Get_ThemeType(BASIC, 'Theme', THEME_NONE)
  G.NewINIFormat = ini.Get_Int(BASIC, 'NewINIFormat', 0)
  Scen.CarryOverPercent = ini.Get_Fixed(BASIC, 'CarryOverMoney', Scen.CarryOverPercent)
  Scen.CarryOverPercent = Saturate(Scen.CarryOverPercent, fixed(1))
  Scen.CarryOverCap = ini.Get_Int(BASIC, 'CarryOverCap', Scen.CarryOverCap)
  Scen.IsNoSpyPlane = ini.Get_Bool(BASIC, 'NoSpyPlane', Scen.IsNoSpyPlane)
  Scen.IsSkipScore = ini.Get_Bool(BASIC, 'SkipScore', Scen.IsSkipScore)
  Scen.IsOneTimeOnly = ini.Get_Bool(BASIC, 'OneTimeOnly', Scen.IsOneTimeOnly)
  Scen.IsNoMapSel = ini.Get_Bool(BASIC, 'SkipMapSelect', Scen.IsNoMapSel)
  Scen.IsTruckCrate = ini.Get_Bool(BASIC, 'TruckCrate', Scen.IsTruckCrate)
  Scen.IsMoneyTiberium = ini.Get_Bool(BASIC, 'FillSilos', Scen.IsMoneyTiberium)
  Scen.Percent = ini.Get_Int(BASIC, 'Percent', Scen.Percent)

  /*
  **	Read in the specific information for each of the house types.  This creates
  **	the houses of different types.
  */
  HouseClass.Read_INI(ini)

  /*
  **	Read in the team-type data. The team types must be created before any
  **	triggers can be created.
  */
  TeamTypeClass.Read_INI(ini)

  /*
  **	Assign PlayerPtr by reading the player's house from the INI;
  **	Must be done before any TechnoClass objects are created.
  */
  if (Session.Type === GAME_NORMAL) {
    const player = HouseClass.As_Pointer(ini.Get_HousesType(BASIC, 'Player', HOUSE_GREECE))!
    G.PlayerPtr = player
    player.Assign_Handicap(Scen.Difficulty)
    let carryover = Int_Times_Fixed(Scen.CarryOverMoney, Scen.CarryOverPercent)
    if (Scen.CarryOverCap !== -1) {
      carryover = Math.min(carryover, Scen.CarryOverCap)
    }
    player.Credits = (player.Credits + carryover) | 0
    player.Control.InitialCredits = (player.Control.InitialCredits + carryover) | 0
  } else {
    Assign_Houses()
  }
  G.PlayerPtr!.IsHuman = true
  G.PlayerPtr!.IsPlayerControl = true

  /*
  **	Read in the trigger data. The triggers must be created before any other
  **	objects can be initialized.
  */
  TriggerTypeClass.Read_INI(ini)

  /*
  **	Read in the map control values. This includes dimensions
  **	as well as theater information.
  */
  Map.Read_INI(ini)

  /*
  **	Read in and place the 3D terrain objects.
  */
  TerrainClass.Read_INI(ini)

  /*
  **	Read in and place the units (all sides).
  */
  UnitClass.Read_INI(ini)

  VesselClass.Read_INI(ini)

  /*
  **	Read in and place the infantry units (all sides).
  */
  InfantryClass.Read_INI(ini)

  /*
  **	Read in and place all the buildings on the map.
  */
  BuildingClass.Read_INI(ini)

  /*
  **	Read in the AI's base information.
  */
  Base.Read_INI(ini)

  /*
  **	Read in any normal overlay objects.
  */
  OverlayClass.Read_INI(ini)

  /*
  **	Read in any smudge overlays.
  */
  SmudgeClass.Read_INI(ini)

  /*
  **	The briefing is in MISSION.INI, under the name of the mission's file. If it is not there, it
  **	is in that file itself.
  */
  const mini = new CCINIClass()
  const missions = Load_Alloc_Data('MISSION.INI')
  if (missions !== null) mini.Load(missions)
  Scen.BriefingText = mini.Get_TextBlock(fname, 1024)
  if (Scen.BriefingText === '') {
    Scen.BriefingText = ini.Get_TextBlock('Briefing', 1024)
  }

  /*
  **	Perform a final overpass of the map. This handles smoothing of certain
  **	types of terrain (tiberium).
  */
  Map.Overpass()

  /*
  **	Multi-player last-minute fixups:
  **	- If computer players are disabled, remove all computer-owned houses
  **	- If bases are disabled, create the scenario dynamically
  **	- Remove any flag spot overlays lying around
  **	- If capture-the-flag is enabled, assign flags to cells.
  */
  if (Session.Type !== GAME_NORMAL) {
    /*
    **	If Ghosts are disabled and we're not editing, remove computer players
    **	(Must be done after all objects are read in from the INI)
    */
    if (Session.Options.AIPlayers + Session.Players.length < Rule.MaxPlayers) {
      Remove_AI_Players()
    }

    /*
    **	Units must be created for each house.  If bases are ON, this routine
    **	will create an MCV along with the units; otherwise, it will just create
    **	a whole bunch of units.  Session.Options.UnitCount is the total # of units
    **	to create.
    */
    const save_init = G.ScenarioInit // turn ScenarioInit off
    G.ScenarioInit = 0
    Create_Units(ini.Get_Bool('Basic', 'Official', false))
    G.ScenarioInit = save_init // turn ScenarioInit back on

    /*
    **	Place crates if random crates are enabled for
    **	this scenario.
    */
    if (Session.Options.Goodies) {
      let count = Math.max(Rule.CrateMinimum, Session.NumPlayers)
      count = Math.min(count, Rule.CrateMaximum)
      for (let index = 0; index < count; index++) {
        Map.Place_Random_Crate()
      }
    }

    /*
    **	Compute my starting location as the average Coord of all my stuff.
    */
    Map.Compute_Start_Pos()
  }

  /*
  **	Return with flag saying that the scenario file was read.
  */
  if (Is_Aftermath_Installed()) {
    if (Session.Type === GAME_SKIRMISH) {
      G.NewUnitsEnabled = true
      G.bAftermathMultiplayer = true
    }
  }
  G.ScenarioInit--
  return true
}

/** Only the editor writes missions. In a build without it, this does nothing in the C++ too. */
export function Write_Scenario_INI(_fname: string): void {}

/** Assigns multiplayer houses to various players. PlayerPtr is also set here. */
export function Assign_Houses(): void {
  const assigned: boolean[] = new Array(MAX_PLAYERS).fill(false)
  const color_used: boolean[] = new Array(8).fill(false)

  //------------------------------------------------------------------------
  // Assign each player in 'Players' to a multiplayer house.  Players will
  // be sorted by their chosen color value (this value must be unique among
  // all the players).
  //------------------------------------------------------------------------
  for (let i = 0; i < Session.Players.length; i++) {
    //.....................................................................
    // Find the player with the lowest color index
    //.....................................................................
    let index = 0
    let lowest_color = 255
    for (let j = 0; j < Session.Players.length; j++) {
      //..................................................................
      // If we've already assigned this house, skip it.
      //..................................................................
      if (assigned[j]) {
        continue
      }
      if (Session.Players[j]!.Player.Color < lowest_color) {
        lowest_color = Session.Players[j]!.Player.Color
        index = j
      }
    }

    //.....................................................................
    // Mark this player as having been assigned.
    //.....................................................................
    const { Name, Player } = Session.Players[index]!
    assigned[index] = true
    color_used[Player.Color] = true

    //.....................................................................
    // Assign the lowest-color'd player to the next available slot in the
    // HouseClass array.
    //.....................................................................
    const house = i + HOUSE_MULTI1
    const housep = HouseClass.As_Pointer(house)!
    housep.IniName = Name.slice(0, MPLAYER_NAME_MAX - 1)
    housep.IsHuman = true
    housep.Init_Data(Player.Color, Player.House, Session.Options.Credits)
    if (index === 0) {
      G.PlayerPtr = housep
    }
    /*
    **	Convert the build level into an actual tech level to assign to the house.
    **	There isn't a one-to-one correspondence.
    */
    housep.Control.TechLevel = _build_tech[G.BuildLevel]!

    housep.Assign_Handicap(Scen.Difficulty)

    //.....................................................................
    // Record where we placed this player
    //.....................................................................
    Player.ID = house
  }

  //------------------------------------------------------------------------
  // Now assign computer players to the remaining houses.
  //------------------------------------------------------------------------
  for (let i = Session.Players.length; i < Session.Players.length + Session.Options.AIPlayers; i++) {
    const housep = HouseClass.As_Pointer(i + HOUSE_MULTI1)!
    const pref_house = Percent_Chance(50) ? HOUSE_GREECE : HOUSE_USSR

    //.....................................................................
    // Pick a color for this house; keep looping until we find one.
    //.....................................................................
    let color: number
    do {
      color = Random_Pick(0, 7)
    } while (color_used[color])
    color_used[color] = true

    //.....................................................................
    // Set up the house
    //.....................................................................
    housep.IsHuman = false
    housep.IsStarted = true

    housep.IniName = Text_String(TXT_COMPUTER)

    if (Session.Type !== GAME_NORMAL) {
      housep.IQ = Rule.MaxIQ
    }

    housep.Init_Data(color, pref_house, Session.Options.Credits)
    housep.Control.TechLevel = _build_tech[G.BuildLevel]!

    let difficulty = Scen.CDifficulty

    if (Session.Players.length > 1 && Rule.IsCompEasyBonus && difficulty > DIFF_EASY) {
      difficulty = difficulty - 1
    }
    housep.Assign_Handicap(difficulty)
  }

  for (let i = Session.Players.length + Session.Options.AIPlayers; i < Rule.MaxPlayers; i++) {
    const housep = HouseClass.As_Pointer(i + HOUSE_MULTI1)
    if (housep !== null) {
      housep.IsDefeated = true
    }
  }
}

/** Removes the computer AI houses & their units */
function Remove_AI_Players(): void {
  let aicount = 0

  for (let i = 0; i < MAX_PLAYERS; i++) {
    const housep = HouseClass.As_Pointer(i + HOUSE_MULTI1)!
    if (!housep.IsHuman) {
      aicount++
      if (aicount > Session.Options.AIPlayers) {
        housep.Clobber_All()
      }
    }
  }
}

const utable = [
  { MinLevel: 4, AllyType: [UNIT_MTANK2, UNIT_LTANK], SovietType: [UNIT_MTANK, UNIT_NONE] },
  { MinLevel: 5, AllyType: [UNIT_APC, UNIT_NONE], SovietType: [UNIT_V2_LAUNCHER, UNIT_NONE] },
  { MinLevel: 8, AllyType: [UNIT_ARTY, UNIT_JEEP], SovietType: [UNIT_MTANK, UNIT_NONE] },
  { MinLevel: 10, AllyType: [UNIT_MTANK2, UNIT_MTANK2], SovietType: [UNIT_HTANK, UNIT_NONE] },
]
const itable = [
  { MinLevel: 0, AllyCount: 1, AllyType: INFANTRY_E1, SovietCount: 1, SovietType: INFANTRY_E1 },
  { MinLevel: 2, AllyCount: 1, AllyType: INFANTRY_E3, SovietCount: 1, SovietType: INFANTRY_E2 },
  { MinLevel: 4, AllyCount: 1, AllyType: INFANTRY_E3, SovietCount: 1, SovietType: INFANTRY_E4 },
]

/** Deals `total` objects out to the first `limit` places in turn. */
function Deal_Out(total: number, limit: number): number[] {
  const count: number[] = new Array(limit).fill(0)
  let j = 0
  for (let i = 0; i < total; i++) {
    count[j]!++
    j++
    if (j >= limit) {
      j = 0
    }
  }
  return count
}

/**
 * Creates infantry & units, for non-base multiplayer.
 *
 * It also sets each house's FlagHome & FlagLocation to the Waypoint selected as that house's "home" cell. An `official` map uses the full set
 * of waypoints rather than biasing toward the first four.
 */
function Create_Units(official: boolean): void {
  let u_limit = 0 // last allowable index of units for this BuildLevel
  let i_limit = 0 // last allowable index of infantry for this BuildLevel

  /*
  **	For the current BuildLevel, find the max allowable index into the tables
  */
  for (let i = 0; i < utable.length; i++) {
    if (G.PlayerPtr!.Control.TechLevel >= utable[i]!.MinLevel) {
      u_limit = i + 1
    }
  }
  for (let i = 0; i < itable.length; i++) {
    if (G.PlayerPtr!.Control.TechLevel >= itable[i]!.MinLevel) {
      i_limit = i + 1
    }
  }

  /*
  **	Compute how many of each buildable category to create
  */
  let tot_units = ((Session.Options.UnitCount * 2) / 3) | 0
  if (u_limit === 0) tot_units = 0
  const num_units = Deal_Out(tot_units, u_limit)

  const tot_infantry = Session.Options.UnitCount - tot_units
  const num_infantry = Deal_Out(tot_infantry, i_limit)

  /*
  **	Build a list of the valid waypoints. This normally shouldn't be
  **	necessary because the scenario level designer should have assigned
  **	valid locations to the first N waypoints, but just in case, this
  **	loop verifies that.
  */
  const taken: boolean[] = []
  const waypts: number[] = []

  /*
  **	Calculate the number of waypoints (as a minimum) that will be lifted from the
  **	mission file. Bias this number so that only the first 4 waypoints are used
  **	if there are 4 or fewer players. Unofficial maps will pick from all the
  **	available waypoints.
  */
  let look_for = Math.max(4, Session.Players.length + Session.Options.AIPlayers)
  if (!official) {
    look_for = 8
  }

  for (let waycount = 0; waycount < look_for; waycount++) {
    if (Scen.Waypoint[waycount] !== -1) {
      waypts.push(Scen.Waypoint[waycount]!)
      taken.push(false)
    }
  }

  /*
  **	If there are insufficient waypoints to account for all players, then randomly assign
  **	starting points until there is enough.
  */
  const deficiency = look_for - waypts.length
  for (let index = 0; index < deficiency; index++) {
    // The last argument first
    const y = Map.MapCellY + Random_Pick(0, Map.MapCellHeight - 1)
    const x = Map.MapCellX + Random_Pick(0, Map.MapCellWidth - 1)

    waypts.push(Map.Nearby_Location(XY_Cell(x, y), SPEED_TRACK))
    taken.push(false)
  }
  const num_waypts = waypts.length

  /*
  **	Loop through all houses.  Computer-controlled houses, with Session.Options.Bases
  **	ON, are treated as though bases are OFF (since we have no base-building
  **	AI logic.)
  */
  let numtaken = 0
  for (let house = HOUSE_MULTI1; house < HOUSE_MULTI1 + Session.MaxPlayers; house++) {
    /*
    **	Get a pointer to this house; if there is none, go to the next house
    */
    const hptr = HouseClass.As_Pointer(house)
    if (hptr === null) {
      continue
    }

    /*
    **	Pick the starting location for this house. The first house just picks
    **	one of the valid locations at random. The other houses pick the furthest
    **	wapoint from the existing houses.
    */
    let centroid: number // centroid of this house's stuff
    if (numtaken === 0) {
      const pick = Random_Pick(0, num_waypts - 1)
      centroid = waypts[pick]!
      taken[pick] = true
      numtaken++
    } else {
      /*
      **	Scan through all waypoints and give a score as a value of the sum
      **	of the distances from this waypoint to all taken waypoints.
      */
      const score: number[] = new Array(num_waypts).fill(0)
      for (let index = 0; index < num_waypts; index++) {
        /*
        **	If this waypoint has not already been taken, then accumulate the
        **	sum of the distance between this waypoint and all other taken
        **	waypoints.
        */
        if (!taken[index]) {
          for (let trypoint = 0; trypoint < num_waypts; trypoint++) {
            if (taken[trypoint]) {
              score[index]! += Distance(Cell_Coord(waypts[index]!), Cell_Coord(waypts[trypoint]!))
            }
          }
        }
      }

      /*
      **	Now find the waypoint with the largest score. This waypoint is the one
      **	that is furthest from all other taken waypoints.
      */
      let best = 0
      let bestvalue = 0
      for (let searchindex = 0; searchindex < num_waypts; searchindex++) {
        if (score[searchindex]! > bestvalue || bestvalue === 0) {
          bestvalue = score[searchindex]!
          best = searchindex
        }
      }

      /*
      **	Assign this best position to the house.
      */
      centroid = waypts[best]!
      taken[best] = true
      numtaken++
    }

    /*
    **	Assign the center of this house to the waypoint location.
    */
    hptr.Center = Cell_Coord(centroid)

    /*
    **	If Bases are ON, create an MCV, and attach a flag to it for capture-the-flag mode
    */
    if (Session.Options.Bases) {
      let obj = UnitClass.New(UNIT_MCV, house)
      if (!obj!.Unlimbo(Cell_Coord(centroid), DIR_N)) {
        if (!Scan_Place_Object(obj!, centroid)) {
          obj!.Delete()
          obj = null
        }
      }
      if (obj !== null) {
        hptr.FlagHome = 0
        hptr.FlagLocation = 0
        if (Special.IsCaptureTheFlag) {
          hptr.Flag_Attach_Unit_Bool(obj, true)
        }
      }
    }

    const Place = (obj: TechnoClass, centerpt: number): void => {
      if (!Scan_Place_Object(obj, centerpt)) {
        obj.Delete()
      } else {
        /*
        **	Unlimbo calls Enter_Idle_Mode(), which assigns the infantry to HUNT;
        **	we must use Set_Mission() to override this state.
        */
        obj.Set_Mission(hptr.IsHuman ? MISSION_GUARD : MISSION_GUARD_AREA)
      }
    }

    /*
    **	Create units for this house
    */
    for (let i = 0; i < u_limit; i++) {
      /*
      **	Find the center point for this category.
      */
      const centerpt = Clip_Scatter(centroid, 4)

      /*
      **	Place objects; loop through all unit in this category
      */
      for (let j = 0; j < num_units[i]!; j++) {
        const types = hptr.ActLike !== HOUSE_USSR && hptr.ActLike !== HOUSE_UKRAINE ? utable[i]!.AllyType : utable[i]!.SovietType
        for (const type of types) {
          if (type !== UNIT_NONE) {
            Place(UnitClass.New(type, house)!, centerpt)
          }
        }
      }
    }

    /*
    **	Create infantry
    */
    for (let i = 0; i < i_limit; i++) {
      /*
      **	Find the center point for this category.
      */
      const centerpt = Clip_Scatter(centroid, 4)

      /*
      **	Place objects; loop through all unit in this category
      */
      const { AllyCount, AllyType, SovietCount, SovietType } = itable[i]!
      for (let j = 0; j < num_infantry[i]!; j++) {
        if (hptr.ActLike !== HOUSE_USSR && hptr.ActLike !== HOUSE_UKRAINE) {
          for (let k = 0; k < AllyCount; k++) {
            Place(InfantryClass.New(AllyType, house)!, centerpt)
          }
        } else {
          for (let k = 0; k < SovietCount; k++) {
            Place(InfantryClass.New(SovietType, house)!, centerpt)
          }
        }
      }
    }
  }
}

/** Places an object >near< the given cell. */
export function Scan_Place_Object(obj: ObjectClass, cell: number): boolean {
  /*
  **	First try to unlimbo the object in the given cell.
  */
  if (Map.In_Radar(cell)) {
    const techno = Map.Array[cell]!.Cell_Techno()
    if (techno === null || (techno.What_Am_I() === RTTI_INFANTRY && obj.What_Am_I() === RTTI_INFANTRY)) {
      if (obj.Unlimbo(Cell_Coord(cell), DIR_N)) {
        return true
      }
    }
  }

  /*
  **	Loop through distances from the given center cell; skip the center cell.
  **	For each distance, try placing the object along each rotational direction;
  **	if none are available, try each direction with a random scatter value.
  **	If that fails, go to the next distance.
  **	This ensures that the closest coordinates are filled first.
  */
  for (let dist = 1; dist < 32; dist++) {
    /*
    **	Pick a random starting direction
    */
    let rot = Random_Pick(FACING_N, FACING_NW)

    /*
    **	Try all directions twice
    */
    for (let tryval = 0; tryval < 2; tryval++) {
      /*
      **	Loop through all directions, at this distance.
      */
      for (let fcounter = FACING_N; fcounter <= FACING_NW; fcounter++) {
        /*
        **	Pick a coordinate along this directional axis
        */
        let newcell = Clip_Move(cell, rot, dist)

        /*
        **	If this is our second try at this distance, add a random scatter
        **	to the desired cell, so our units aren't all aligned along spokes.
        */
        if (tryval > 0) {
          newcell = Clip_Scatter(newcell, 1)
        }

        /*
        **	If, by randomly scattering, we've chosen the exact center, skip
        **	it & try another direction.
        */
        if (newcell !== cell) {
          /*
          **	Only attempt to Unlimbo the object if:
          **	- there is no techno in the cell
          **	- the techno in the cell & the object are both infantry
          */
          const techno = Map.Array[newcell]!.Cell_Techno()
          if (techno === null || (techno.What_Am_I() === RTTI_INFANTRY && obj.What_Am_I() === RTTI_INFANTRY)) {
            if (obj.Unlimbo(Cell_Coord(newcell), DIR_N)) {
              return true
            }
          }
        }

        rot++
        if (rot > FACING_NW) {
          rot = FACING_N
        }
      }
    }
  }

  return false
}

/** Randomly scatters from given cell; won't fall off map. */
function Clip_Scatter(cell: number, maxdist: number): number {
  /*
  **	Get X & Y coords of given starting cell
  */
  let x = Cell_X(cell)
  let y = Cell_Y(cell)

  /*
  **	Compute our x & y limits
  */
  const xmin = Map.MapCellX
  const xmax = xmin + Map.MapCellWidth - 1
  const ymin = Map.MapCellY
  const ymax = ymin + Map.MapCellHeight - 1

  /*
  **	Adjust the x-coordinate
  */
  const xdist = Random_Pick(0, maxdist)
  if (Percent_Chance(50)) {
    x += xdist
    if (x > xmax) {
      x = xmax
    }
  } else {
    x -= xdist
    if (x < xmin) {
      x = xmin
    }
  }

  /*
  **	Adjust the y-coordinate
  */
  const ydist = Random_Pick(0, maxdist)
  if (Percent_Chance(50)) {
    y += ydist
    if (y > ymax) {
      y = ymax
    }
  } else {
    y -= ydist
    if (y < ymin) {
      y = ymin
    }
  }

  return XY_Cell(x, y)
}

/** Moves in given direction from given cell; clips to map. */
function Clip_Move(cell: number, facing: number, dist: number): number {
  /*
  **	Get X & Y coords of given starting cell
  */
  let x = Cell_X(cell)
  let y = Cell_Y(cell)

  /*
  **	Compute our x & y limits
  */
  const xmin = Map.MapCellX
  const xmax = xmin + Map.MapCellWidth - 1
  const ymin = Map.MapCellY
  const ymax = ymin + Map.MapCellHeight - 1

  switch (facing) {
    case FACING_N:
      y -= dist
      break

    case FACING_NE:
      x += dist
      y -= dist
      break

    case FACING_E:
      x += dist
      break

    case FACING_SE:
      x += dist
      y += dist
      break

    case FACING_S:
      y += dist
      break

    case FACING_SW:
      x -= dist
      y += dist
      break

    case FACING_W:
      x -= dist
      break

    case FACING_NW:
      x -= dist
      y -= dist
      break
  }

  /*
  **	Clip to the map
  */
  if (x > xmax) x = xmax
  if (x < xmin) x = xmin

  if (y > ymax) y = ymax
  if (y < ymin) y = ymin

  return XY_Cell(x, y)
}

export function Disect_Scenario_Name(name: string, scenario: Ref<number>, player: Ref<number>, dir: Ref<number>, variation: Ref<number>): void {
  /*
  **	Fetch the scenario number.
  */
  scenario.Value = Scenario_Number(name.slice(3, 5).toUpperCase())

  /*
  **	Fetch the scenario player (side).
  */
  const side = name.charCodeAt(2)
  player.Value = SCEN_PLAYER_GREECE
  if (side === HouseTypeClass.As_Reference(HOUSE_SPAIN).Prefix) {
    player.Value = SCEN_PLAYER_SPAIN
  }
  if (side === HouseTypeClass.As_Reference(HOUSE_GREECE).Prefix) {
    player.Value = SCEN_PLAYER_GREECE
  }
  if (side === HouseTypeClass.As_Reference(HOUSE_USSR).Prefix) {
    player.Value = SCEN_PLAYER_USSR
  }

  /*
  **	Fetch the direction.
  */
  dir.Value = name[5] === 'E' ? SCEN_DIR_EAST : SCEN_DIR_WEST

  /*
  **	Fetch the variation.
  */
  variation.Value = name.charCodeAt(6) - 65 + SCEN_VAR_A
}
