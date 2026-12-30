// The way into the engine for whoever plays it in Node: the judge, and scripts that play a mission.

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  As_Object, EventClass_Anim, EventClass_Cell, EventClass_Int, EventClass_Int_Cell, EventClass_Mission, EventClass_Mission_Speed, EventClass_Rtti_Cell, EventClass_Rtti_Int,
  EventClass_Target, EventClass_Target_Target, EventClass_Type, G, Init_Game, Keyboard, Main_Game, Map, OutList, Rule, Tick, Session, Special, Toggle_Formation, Unselect_All,
  Handle_Team, type EventClass, type FolderType,
} from './all.ts'
import * as defines from './defines.ts'

export { Sprung } from './all.ts'
/** Main_Loop of the original, without its waiting. */
export { Tick as Main_Loop }

/** A folder on the disk with the files of the game. */
export function Open_Folder(path: string): FolderType {
  const Names = readdirSync(path)
  return {
    Names,
    Read: (name) => {
      const found = Names.find((other) => other.toUpperCase() === name.toUpperCase())
      return found === undefined ? null : new Uint8Array(readFileSync(join(path, found)))
    },
  }
}

/** Loads a mission, up to its first tick. The difficulty is 0 for easy, 1 for normal and 2 for hard. */
export function Start_Mission(name: string, seed: number, difficulty: number, data: string): void {
  if (!Init_Game(Open_Folder(data))) throw new Error(`a MIX file is missing in ${data}`)
  G.CustomSeed = seed
  if (!Main_Game(`${name}.INI`, difficulty * 2)) throw new Error(`the mission ${name} does not load`)
}

/** The same for a skirmish. The settings are: house, colour, credits, bases, units, computers, crates, ore, level, shroud. */
export function Start_Skirmish(map: string, settings: readonly number[], seed: number, difficulty: number, data: string): void {
  if (!Init_Game(Open_Folder(data))) throw new Error(`a MIX file is missing in ${data}`)
  const [House, ColorIdx, Credits, Bases, UnitCount, AIPlayers, Goodies, Tiberium, level, shroud] = settings as number[] & { length: 10 }
  const ScenarioIndex = Session.Scenarios.findIndex(({ Filename }) => Filename.toUpperCase() === `${map}.INI`)
  if (ScenarioIndex < 0) throw new Error(`no map ${map}`)
  Object.assign(Session.Options, { ScenarioIndex, Credits, Bases, UnitCount, AIPlayers, Goodies, Tiberium })
  Object.assign(Session, { House, ColorIdx })
  G.BuildLevel = level
  Special.IsShadowGrow = shroud !== 0
  Special.IsCaptureTheFlag = Rule.IsMPCaptureTheFlag
  G.CustomSeed = seed
  if (!Main_Game(null, difficulty * 2)) throw new Error(`the map ${map} does not load`)
}

type Make = (type: number, values: readonly number[]) => EventClass
const target: Make = (type, [whom]) => EventClass_Target(type, whom!)
const int: Make = (type, [value]) => EventClass_Int(type, value!)

/** How the values of an order, in the order of parseOrders() in judge/format.ts, go into its event. tools/original/judge.cpp does the same. */
const EVENTS: Record<string, Make> = {
  MEGAMISSION: (_, [whom, mission, tarcom, navcom]) => EventClass_Mission(whom!, mission!, tarcom!, navcom!),
  MEGAMISSION_F: (_, [whom, mission, tarcom, navcom, speed, maxspeed]) => EventClass_Mission_Speed(whom!, mission!, tarcom!, navcom!, speed!, maxspeed!),
  IDLE: target,
  SCATTER: target,
  PRIMARY: target,
  REPAIR: target,
  SELL: target,
  ARCHIVE: (type, [whom, where]) => EventClass_Target_Target(type, whom!, where!),
  ALLY: int,
  GAMESPEED: int,
  SELLCELL: (type, [cell]) => EventClass_Cell(type, cell!),
  PRODUCE: (type, [rtti, id]) => EventClass_Rtti_Int(type, rtti!, id!),
  SUSPEND: (type, [rtti]) => EventClass_Rtti_Int(type, rtti!, 0),
  ABANDON: (type, [rtti]) => EventClass_Rtti_Int(type, rtti!, 0),
  PLACE: (type, [rtti, cell]) => EventClass_Rtti_Cell(type, rtti!, cell!),
  SPECIAL_PLACE: (type, [weapon, cell, x, y]) => {
    // The iron curtain and the chronosphere look for their target where the mouse was last clicked: a pixel of the map's view
    Keyboard.MouseQX = Map.TacPixelX + x!
    Keyboard.MouseQY = Map.TacPixelY + y!
    return EventClass_Int_Cell(type, weapon!, cell!)
  },
  ANIMATION: (_, [anim, house, coord]) => EventClass_Anim(anim!, house!, coord! | 0),
  DESTRUCT: (type) => EventClass_Type(type),
}

/** What the player does without an event: it takes effect at once. */
const AT_ONCE: Record<string, (values: readonly number[]) => void> = {
  SELECT: ([whom]) => void As_Object(whom!)?.Select(),
  UNSELECT: () => Unselect_All(),
  TEAM: ([team, action]) => Handle_Team(team!, action!),
  FORMATION: () => Toggle_Formation(),
  WIN: () => void (G.PlayerWins = true), // Not the player: the judge wants to see the next mission.
  AGAIN: () => void (G.PlayerRestarts = true),
}

/** An order of the player, as the game would queue it after a click. */
export function Give_Order(type: string, values: readonly number[]): void {
  const at_once = AT_ONCE[type]
  if (at_once !== undefined) return at_once(values)
  const make = EVENTS[type]
  const number = (defines as unknown as Record<string, number>)[`EventClass_${type}`]
  if (make === undefined || number === undefined) throw new Error(`an order of an unknown type: ${type}`)
  OutList.Add(make(number, values))
}
