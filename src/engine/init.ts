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

// Translated to TypeScript and changed: INIT.CPP.
// The menus, films, fonts, palettes and tables of colours belong to the browser side. The command line, the network, the CD and the recording of a
// game are left out.

import { INIClass } from '../formats/ini.ts'
import { MixFileClass } from '../formats/mixfile.ts'
import {
  AIRCRAFT_COUNT, ANIM_COUNT, AftermathINI, Aircraft, AircraftTypeClass, AircraftTypes, AnimTypeClass, AnimTypes, Anims, BULLET_COUNT,
  BuildingTypeClass, BuildingTypes, Buildings, BulletTypeClass, BulletTypes, Bullets, CCINIClass, DIFF_EASY, DIFF_HARD, DIFF_NORMAL,
  Factories, Find_Files, G, GAME_NORMAL, GAME_SKIRMISH, HOUSE_COUNT, HOUSE_GOOD, HOUSE_MAX, HOUSE_NONE, HouseClass, HouseTypeClass, HouseTypes,
  Houses, INFANTRY_COUNT, Infantry, InfantryTypeClass, InfantryTypes, Is_Aftermath_Installed, Is_Available, Is_Mission_Counterstrike, Language_Name,
  Load_Alloc_Data, MAX_MULTI_GAMES, MOUSE_NORMAL, Map, New_MFCD, OVERLAY_COUNT, ObjectTypeClass, Options, OutList, OverlayTypeClass, OverlayTypes,
  Overlays, RandomNumber, Remember_Start, Rule, RuleINI, SMUDGE_COUNT, STRUCT_COUNT, Scen, Session, Set_Folder, Set_Frame, SmudgeTypeClass, SmudgeTypes,
  Smudges, Special, Start_Scenario, TEMPLATE_COUNT, TERRAIN_COUNT, THEATER_NONE, TeamTypes, Teams, TemplateTypeClass, TemplateTypes, Templates, TerrainTypeClass,
  TerrainTypes, Terrains, Theme, ThemeClass, TriggerTypes, Triggers, UNIT_COUNT, UnitTypeClass, UnitTypes, Units, VESSEL_COUNT, VesselTypeClass,
  VesselTypes, Vessels, type FolderType,
} from './all.ts'

/** The texts of the game, from CONQUER.ENG. Text_String reads them. */
export let SystemStrings: Uint8Array | null = null

/** The texts of the triggers by number, read from the game's data. */
export const TutorialText: (string | null)[] = Array.from({ length: 225 }, () => null)

/** Everything that is done once, before the first game. False when a MIX file is missing that no game can do without. */
export function Init_Game(folder: FolderType): boolean {
  Remember_Start()

  /*
  **	What the original does when it reads its command line.
  */
  G.Whom = HOUSE_GOOD
  Special.Init()
  G.Debug_Unshroud = false

  Set_Folder(folder)
  G.LastTheater = THEATER_NONE // With the MIX files of the last folder, that of its theater is closed too.
  if (!Bootstrap()) return false

  Map.Set_Default_Mouse(MOUSE_NORMAL, false)

  /*
  **	Register and cache any secondary mixfiles.
  */
  Init_Secondary_Mixfiles()

  /*
  **	This is a special hack to initialize the heaps that must be in place before the
  **	rules file is processed. These heaps should properly be allocated as a consequence
  **	of processing the rules.ini file, but that is a bit beyond the capabilities of
  **	the rule parser routine (currently).
  */
  HouseTypes.Set_Heap(HOUSE_COUNT)
  BuildingTypes.Set_Heap(STRUCT_COUNT)
  AircraftTypes.Set_Heap(AIRCRAFT_COUNT)
  InfantryTypes.Set_Heap(INFANTRY_COUNT)
  BulletTypes.Set_Heap(BULLET_COUNT)
  AnimTypes.Set_Heap(ANIM_COUNT)
  UnitTypes.Set_Heap(UNIT_COUNT)
  VesselTypes.Set_Heap(VESSEL_COUNT)
  TemplateTypes.Set_Heap(TEMPLATE_COUNT)
  TerrainTypes.Set_Heap(TERRAIN_COUNT)
  OverlayTypes.Set_Heap(OVERLAY_COUNT)
  SmudgeTypes.Set_Heap(SMUDGE_COUNT)

  HouseTypeClass.Init_Heap()
  BuildingTypeClass.Init_Heap()
  AircraftTypeClass.Init_Heap()
  InfantryTypeClass.Init_Heap()
  BulletTypeClass.Init_Heap()
  AnimTypeClass.Init_Heap()
  UnitTypeClass.Init_Heap()
  VesselTypeClass.Init_Heap()
  TemplateTypeClass.Init_Heap()
  TerrainTypeClass.Init_Heap()
  OverlayTypeClass.Init_Heap()
  SmudgeTypeClass.Init_Heap()

  /*
  **	Find and process any rules for this game.
  */
  RuleINI.Clear() // The player may have added files with other rules.
  AftermathINI.Clear()
  const rules = Load_Alloc_Data('RULES.INI')
  if (rules !== null && RuleINI.Load(rules)) {
    Rule.Process(RuleINI)
  }

  //	This is safe to do, as only rules for aftermath units are included in this ini.
  if (Is_Aftermath_Installed()) {
    const aftermath = Load_Alloc_Data('AFTRMATH.INI')
    if (aftermath !== null && AftermathINI.Load(aftermath)) {
      Rule.Process(AftermathINI)
    }
  }

  Session.MaxPlayers = Rule.MaxPlayers

  /*
  **	Initialize the game object heaps as well as other rules-dependant buffer allocations.
  */
  Init_Heaps()

  /*
  **	Initialize the bulk data. This takes the longest time and must be performed once
  **	before the regular game starts.
  */
  if (!Init_Bulk_Data()) return false

  /*
  **	Initialize the multiplayer score values
  */
  Session.GamesPlayed = 0
  Session.NumScores = 0
  Session.CurGame = 0
  for (const score of Session.Score) {
    score.Name = ''
    score.Wins = 0
    score.Kills.fill(-1) // -1 = this player didn't play this round
  }

  /*
  **	Read game options, so the GameSpeed is initialized when multiplayer
  ** dialogs are invoked.  (GameSpeed must be synchronized between systems.)
  */
  const settings = new CCINIClass()
  const file = Load_Alloc_Data('REDALERT.INI')
  if (file !== null) settings.Load(file)
  Options.Load_Settings(settings)

  return true
}

/**
 * Starts a mission or a skirmish, without the menus in which the original asks for it. False when it cannot be read.
 *
 * `name` is the file of a mission, as in SCG01EA.INI. It is null for a skirmish. Then the menu has put the player's choice into Session (Options with
 * the place of the map in Session.Scenarios, Handle, House, ColorIdx), G.BuildLevel and Special.IsShadowGrow.
 * `difficulty` goes from 0, easy, over 2, normal, to 4, hard. Before, G.CustomSeed gets the seed of the random numbers.
 */
export function Select_Game(name: string | null, difficulty: number): boolean {
  G.NewUnitsEnabled = G.SecretUnitsEnabled = false // Assume new units disabled, unless specifically .INI enabled or multiplayer negotiations enable it.

  /*
  **	[Re]set any globals that need it, in preparation for a new scenario
  */
  G.GameActive = true
  OutList.Init()
  Set_Frame(0)
  Scen.MissionTimer.Set(0)
  Scen.MissionTimer.Stop()
  G.PlayerWins = false
  G.PlayerLoses = false
  Session.ObiWan = false
  G.Debug_Unshroud = false
  Map.Set_Cursor_Shape(null!)
  Map.PendingObjectPtr = null
  Map.PendingObject = null
  Map.PendingHouse = HOUSE_NONE

  Session.DesiredFrameRate = 30

  /*
  **	Init multiplayer game scores.  Let Wins accumulate; just init the current
  ** Kills for this game.  Kills of -1 means this player didn't play this round.
  **
  ** The original counts the games here and not the players, so only four of the eight are reset.
  */
  for (let i = 0; i < MAX_MULTI_GAMES; i++) {
    Session.Score[i]!.Kills[Session.CurGame] = -1
  }

  /*
  **	Set default mouse shape
  */
  Map.Set_Default_Mouse(MOUSE_NORMAL, false)

  switch (difficulty) {
    case 0:
      Scen.CDifficulty = DIFF_HARD
      Scen.Difficulty = DIFF_EASY
      break

    case 1:
      Scen.CDifficulty = DIFF_HARD
      Scen.Difficulty = DIFF_NORMAL
      break

    case 3:
      Scen.CDifficulty = DIFF_EASY
      Scen.Difficulty = DIFF_NORMAL
      break

    case 4:
      Scen.CDifficulty = DIFF_EASY
      Scen.Difficulty = DIFF_HARD
      break

    default:
      Scen.CDifficulty = DIFF_NORMAL
      Scen.Difficulty = DIFF_NORMAL
      break
  }

  if (name !== null) {
    G.AntsEnabled = name.charAt(2) === 'A'
    // The original begins with the first mission of a campaign, and nothing is there to be carried over. Here the player may start in the middle, behind another game.
    Scen.CarryOverMoney = 0
    Scen.CarryOverTimer = -1
    G.Carryover = null
    G.BuildLevel = 10
    G.IsTanyaDead = false
    G.SaveTanya = false
    G.Whom = HOUSE_GOOD
    Scen.Set_Scenario_Name_Char(name)
    Theme.Fade_Out()
    Session.Type = GAME_NORMAL
  } else {
    /*
    **	What Com_Scenario_Dialog of NULLDLG.CPP and Select_MPlayer_Game of MPLAYER.CPP do when the player starts the skirmish.
    */
    G.AntsEnabled = false
    const scenario = Session.Scenarios[Session.Options.ScenarioIndex]!
    Session.NumPlayers = 1
    Scen.Scenario = Session.Options.ScenarioIndex
    Scen.ScenarioName = scenario.Filename
    Special.IsTGrowth = Rule.IsTGrowth = Special.IsTSpread = Rule.IsTSpread = Session.Options.Tiberium !== 0
    Session.Players = [{ Name: Session.Handle, Player: { House: Session.House, Color: Session.ColorIdx, ID: 0, ProcessTime: -1 } }]
    // A second skirmish right after the first takes another way through the menus, and only that one looks at the map.
    G.bAftermathMultiplayer = Is_Aftermath_Installed() && !(Session.Type === GAME_SKIRMISH && Is_Mission_Counterstrike(Scen.ScenarioName))
    Session.Type = GAME_SKIRMISH
    Session.ScenarioIsOfficial = scenario.IsOfficial
    Theme.Fade_Out()
    Options.ScoreVolume = Options.MultiScoreVolume
  }

  /*
  ** Initialize the random number generator(s)
  */
  Init_Random()

  /*
  **	Load the scenario.
  */
  if (!Start_Scenario(Scen.ScenarioName)) {
    return false
  }

  /*
  **	For multiplayer games, initialize the inter-player message system.
  **	Do this after loading the scenario, so the map's upper-left corner is
  **	properly set.
  */
  Session.Messages.Init(6)

  /*
  ** If this isnt an internet game that set the unit build rate to its default value
  */
  G.UnitBuildPenalty = 100

  /*
  ** Sidebar is always active in hi-res.
  */
  Map.Activate(1)

  Map.Flag_To_Redraw()
  Map.Render()
  return true
}

/** Without a seed from the player the original takes one from the clock, which the engine does not read. So whoever starts a game gives it. */
function Init_Random(): void {
  G.Seed = G.CustomSeed

  /*
  **	Initialize the random-number generators
  */
  RandomNumber.Seed = G.Seed | 0
}

/** Allocates the heaps of the objects, with the sizes from the rules. */
function Init_Heaps(): void {
  Vessels.Set_Heap(Rule.VesselMax)
  Units.Set_Heap(Rule.UnitMax)
  Factories.Set_Heap(Rule.FactoryMax)
  Terrains.Set_Heap(Rule.TerrainMax)
  Templates.Set_Heap(Rule.TemplateMax)
  Smudges.Set_Heap(Rule.SmudgeMax)
  Overlays.Set_Heap(Rule.OverlayMax)
  Infantry.Set_Heap(Rule.InfantryMax)
  Bullets.Set_Heap(Rule.BulletMax)
  Buildings.Set_Heap(Rule.BuildingMax)
  Anims.Set_Heap(Rule.AnimMax)
  Aircraft.Set_Heap(Rule.AircraftMax)
  Triggers.Set_Heap(Rule.TriggerMax)
  TeamTypes.Set_Heap(Rule.TeamTypeMax)
  Teams.Set_Heap(Rule.TeamMax)
  Houses.Set_Heap(HOUSE_MAX)
  TriggerTypes.Set_Heap(Rule.TrigTypeMax)
}

/** Loads the MIX files that players put beside those of the game. */
function Init_Expansion_Files(): void {
  /*
  **	Before all else, cache any additional mixfiles.
  */
  for (const name of Find_Files('SC', '.MIX')) {
    // scores shouldn't be loaded here but may be found if main has been extracted
    if (name.toUpperCase() === 'SCORES.MIX') continue
    New_MFCD(name)
    MixFileClass.Cache(name)
  }
  for (const name of Find_Files('SS', '.MIX')) {
    New_MFCD(name)
  }
}

function Init_One_Time_Systems(): void {
  Map.One_Time()
  Options.One_Time()
  Session.One_Time()

  ObjectTypeClass.One_Time()
  BuildingTypeClass.One_Time()
  BulletTypeClass.One_Time()
  HouseTypeClass.One_Time()
  TemplateTypeClass.One_Time()
  OverlayTypeClass.One_Time()
  SmudgeTypeClass.One_Time()
  TerrainTypeClass.One_Time()
  UnitTypeClass.One_Time()
  VesselTypeClass.One_Time()
  InfantryTypeClass.One_Time()
  AnimTypeClass.One_Time()
  AircraftTypeClass.One_Time()
  HouseClass.One_Time()
}

/** The MIX files that go before all others. A file is taken from the first of them that has it, so the order counts. */
function Init_Bootstrap_Mixfiles(): boolean {
  if (Is_Available('EXPAND2.MIX')) {
    New_MFCD('EXPAND2.MIX')
    MixFileClass.Cache('EXPAND2.MIX')

    New_MFCD('HIRES1.MIX')
    MixFileClass.Cache('HIRES1.MIX')
  }

  if (Is_Available('EXPAND.MIX')) {
    New_MFCD('EXPAND.MIX')
    MixFileClass.Cache('EXPAND.MIX')
  }

  New_MFCD('REDALERT.MIX')

  /*
  **	Bootstrap enough of the system so that the error dialog box can successfully
  **	be displayed.
  */
  New_MFCD('LOCAL.MIX') // Cached.
  if (!MixFileClass.Cache('LOCAL.MIX')) return false

  New_MFCD('HIRES.MIX')
  if (!MixFileClass.Cache('HIRES.MIX')) return false

  New_MFCD('NCHIRES.MIX') //Non-cached hires stuff incl VQ palettes
  return true
}

/** The films are left out, and so are their MIX files. */
function Init_Secondary_Mixfiles(): void {
  New_MFCD('MAIN.MIX')

  /*
  **	Inform the file system of the various MIX files.
  */
  New_MFCD('CONQUER.MIX') // Cached.
  New_MFCD('GENERAL.MIX') // Never cached.

  /*
  **	Register the score mixfile.
  */
  New_MFCD('SCORES.MIX')
  ThemeClass.Scan()

  New_MFCD('SPEECH.MIX') // Never cached.
  New_MFCD('SOUNDS.MIX') // Cached.
  New_MFCD('RUSSIAN.MIX') // Cached.
  New_MFCD('ALLIES.MIX') // Cached.
}

function Bootstrap(): boolean {
  /*
  **	Register and make resident all local mixfiles with particular emphasis
  **	on the mixfiles that are necessary to display and error messages and
  **	process further initialization.
  */
  if (!Init_Bootstrap_Mixfiles()) return false

  /*
  **	Fetch the language text from the hard drive first. If it cannot be
  **	found on the hard drive, then look for it in the mixfile.
  */
  SystemStrings = Load_Alloc_Data(Language_Name('CONQUER'))

  /*
  **	Initialize expansion files (if present). Expansion files must be located
  **	in the current directory.
  */
  Init_Expansion_Files()
  return true
}

function Init_Bulk_Data(): boolean {
  /*
  **	Cache the main game data. This operation can take a very long time.
  */
  if (!MixFileClass.Cache('CONQUER.MIX')) return false
  if (G.SampleType !== 0) {
    MixFileClass.Cache('SOUNDS.MIX')
    MixFileClass.Cache('RUSSIAN.MIX')
    MixFileClass.Cache('ALLIES.MIX')
  }

  /*
  **	Fetch the tutorial message data.
  */
  const ini = new INIClass()
  const file = Load_Alloc_Data('TUTORIAL.INI')
  if (file !== null) ini.Load(file)
  for (let index = 0; index < TutorialText.length; index++) {
    TutorialText[index] = ini.Get_String('Tutorial', String(index), '', 128) || null
  }

  /*
  **	Perform one-time game system initializations.
  */
  Init_One_Time_Systems()
  return true
}
