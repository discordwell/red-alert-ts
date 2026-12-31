// Missions with every event, action and team mission that a mission file can name, most of which no mission of the game uses.
//
//   node judge/missions/scripts.ts ../made
//   RA_DATA=../made node judge/run.ts SCG72EA SCG73EA SCG75EA SCG76EA SCG78EA --ticks 14000
//   RA_DATA=../made node judge/run.ts ../made/SCG6[89]EA.txt ../made/SCG7[0147]EA.txt ../made/SCA05EA.txt     those with a play
//   RA_DATA=../made node judge/run.ts SCM71EA --skirmish "2 0 10000 1 5 3 1 1 10 0" --player 3 --plan wild --ticks 30000
//   RA_DATA=../made node judge/run.ts SCM73EA --skirmish "2 0 10000 1 0 3 1 1 1 0" --seed 6 --ticks 6000     a crate with an earthquake
//
// SCG68EA  what left no trace in the others: fast men in a formation, things built one after the other
// SCG69EA  a vortex in a small map
// SCG70EA  a vortex among as many buildings as there can be
// SCG71EA  each event springs a trigger, and each action follows one; crates with a time quake, a vortex and cloaking
// SCG72EA  teams: each team mission, formation, quarry, kind of member and way onto the map
// SCG73EA  SCG72EA in the oldest form of the file (NewINIFormat 0), and SCG74EA the first one in form 1
// SCG75EA  a small map in the corner of the world, whose last trigger springs while a team ends
// SCG76EA  bridges of every kind come down piece by piece
// SCG77EA  is won at once, and what is left goes on into SCG77EB
// SCA05EA  an ant mission without SkipMapSelect goes on into SCA06EA
// SCG78EA  teams with the units of the expansions
// SCM71EA  crates that the usual rules never have, SCM72EA a sea without a shore, SCM73EA more crates than there is room for, SCM74EA earthquakes after a hundred minutes (../made/SCM74EA.txt)

import * as ra from '../../src/engine/defines.ts'
import { Cell, Write_File, type Mission } from '../made.ts'
import { RULES, Write_Shapes } from './expansions.ts'

export const [GREECE, USSR, ENGLAND, UKRAINE, GERMANY, FRANCE, TURKEY, , BAD] = [1, 2, 3, 4, 5, 6, 7, 8, 9]

interface Team {
  readonly house: number
  readonly members: string
  /** Pairs of a team mission and its number. */
  readonly missions: readonly (readonly [mission: number, data: number])[]
  readonly origin?: number
  /** 1 goes round, 2 does not fight back, 4 is made by the computer, 16 is refilled */
  readonly flags?: number
  readonly priority?: number
  readonly max?: number
  readonly trigger?: string
}
export type Event = readonly [event: number, data?: number, team?: string]
export type Action = readonly [action: number, data?: number, name?: string]
interface Trigger {
  readonly house?: number
  readonly persistent?: number
  readonly events: readonly [Event, Event?]
  readonly actions: readonly [Action, Action?]
  /** MULTI_ONLY to MULTI_LINKED: how the events, and how the actions belong together. */
  readonly control?: readonly [events: number, actions: number]
}

/** The teams and triggers of a mission, by name, and their two sections in the file. */
export class Script {
  readonly Teams = new Map<string, Team>()
  readonly Triggers = new Map<string, Trigger>()
  private readonly format: number

  constructor(format: number) {
    this.format = format
  }

  private team(name: string | undefined): number {
    return [...this.Teams.keys()].indexOf(name ?? '')
  }

  private trigger(name: string | undefined): number {
    return [...this.Triggers.keys()].indexOf(name ?? '')
  }

  private event([event, data = 0, team]: Event): unknown[] {
    if (this.format === 0) return [event, 0, 0, team ?? '<none>', data, 0]
    if (this.format === 1) return [event, team === undefined ? data : this.team(team)]
    return [event, this.team(team), data]
  }

  private action([action, data = 0, name]: Action): unknown[] {
    if (this.format < 2) return [action, this.Teams.has(name ?? '') ? name : '<none>', this.Triggers.has(name ?? '') ? name : '<none>', data]
    return [action, this.team(name), this.trigger(name), data]
  }

  sections(): Mission['sections'] {
    const TeamTypes: Record<string, string> = {}
    for (const [name, { house, members, missions, origin = -1, flags = 0, priority = 7, max = 0, trigger }] of this.Teams) {
      const old = this.format < 2
      const bits = old ? [0, 1, 2, 3, 4].map((bit) => (flags >> bit) & 1) : [flags]
      const list = members === '' ? [0] : [members.split(',').length, members]
      const steps = [missions.length, ...missions.map((step) => step.join(':'))]
      const attached = this.trigger(trigger)
      TeamTypes[name] = [house, ...bits, priority, 0, max, origin, ...(old ? [0] : [attached]), ...list, ...steps, ...(old ? [attached] : [])].join()
    }
    const Trigs: Record<string, string> = {}
    for (const [name, { house = GREECE, persistent = 0, events: [e1, e2], actions: [a1, a2], control = [e2 ? 1 : 0, a2 ? 1 : 0] }] of this.Triggers) {
      Trigs[name] = [persistent, house, ...control, this.event(e1), this.event(e2 ?? [0]), this.action(a1), this.action(a2 ?? [0])].flat().join()
    }
    if (this.Teams.size > 60 || this.Triggers.size > 80) throw new Error(`${this.Teams.size} teams and ${this.Triggers.size} triggers: there is room for 60 and 80`)
    for (const [name, line] of [...Object.entries(TeamTypes), ...Object.entries(Trigs)]) if (name.length + line.length > 126) throw new Error(`the line of ${name} is too long`)
    return { TeamTypes, Trigs }
  }
}

// The world: two halves with a river between them, bridges and a ford, and the sea in the south.

const RIVER = [44, 48] as const
const SHORE = 86
const { TEMPLATE_BRIDGE_1A: A, TEMPLATE_BRIDGE_2A: Z, TEMPLATE_BRIDGE_3A: M } = ra
/** The cells that a template fills: the first type with this shape, and the shape. */
const SHAPES: readonly (readonly [template: number, ...rows: string[]])[] = [
  [ra.TEMPLATE_BRIDGE2H, '####.', '#####'], [ra.TEMPLATE_BRIDGE1H, '.####', '#####', '..#..'], [M, '##..', '.###'], [Z, '.##..', '#####', '.###.'], [A, '.##.', '####', '.###'],
  [ra.TEMPLATE_BRIDGE2, '####.', '#####'], [ra.TEMPLATE_BRIDGE1, '.####', '#####', '..#..'],
]

/** A long bridge from its upper right end, with these pieces in the middle. */
function Long(x: number, y: number, middle: readonly number[], first: number = A, last: number = Z): [number, number, number][] {
  return [
    [first, x, y], ...middle.map((piece, i): [number, number, number] => [piece, x - 1 - i, y + 2 + i]), [last, x - 2 - middle.length, y + 2 + middle.length],
  ]
}

const BRIDGES: readonly [template: number, x: number, y: number][] = [
  ...Long(40, 41, [M, M, M, M]),
  ...Long(56, 41, [M, M + 1, M + 2, M + 1]),
  ...Long(70, 41, [M + 2, M + 2, M + 2, M + 2], A + 1, Z + 1),
  ...Long(82, 42, [M + 3, M]),
  ...Long(28, 42, [M + 1, M + 3], A, Z + 1),
  [ra.TEMPLATE_BRIDGE1, 12, 45], [ra.TEMPLATE_BRIDGE2, 18, 45], [ra.TEMPLATE_BRIDGE1H, 98, 45], [ra.TEMPLATE_BRIDGE2H, 103, 46],
]

const pieces = new Map<number, readonly [number, number]>()
for (const [template, x, y] of BRIDGES) {
  const [, ...rows] = SHAPES.find(([first]) => template >= first)!
  rows.forEach((row, down) => [...row].forEach((filled, right) => filled === '#' && pieces.set(Cell(x + right, y + down), [template, down * row.length + right])))
}

function ground(x: number, y: number): readonly [number, number] | null {
  const piece = pieces.get(Cell(x, y))
  if (piece !== undefined) return piece
  return y >= SHORE || (y >= RIVER[0] && y <= RIVER[1] && (x < 90 || x > 95)) ? [ra.TEMPLATE_WATER, 0] : null
}

const WALLS = [ra.OVERLAY_SANDBAG_WALL, ra.OVERLAY_CYCLONE_WALL, ra.OVERLAY_BRICK_WALL, ra.OVERLAY_BARBWIRE_WALL, ra.OVERLAY_WOOD_WALL, ra.OVERLAY_FENCE]

/** Ore in both halves, walls of each kind in the middle of the way, and crates on land and at sea. */
function overlay(x: number, y: number): number {
  if (x >= 24 && x < 32 && y >= 24 && y < 30) return ra.OVERLAY_GOLD1 + ((x + y) % 4)
  if (x >= 84 && x < 92 && y >= 62 && y < 68) return ra.OVERLAY_GEMS1 + ((x * y) % 4)
  if (y >= 35 && y <= 37 && x >= 30 && x < 90) return x % 10 < 7 && (y === 36 || x % 3 === 0) ? WALLS[Math.floor(x / 10) - 3]! : -1
  if ((x === 63 || x === 64) && y >= 28 && y <= 33) return x === 63 ? ra.OVERLAY_WOOD_CRATE : ra.OVERLAY_STEEL_CRATE
  if (y === 92 && x % 12 === 6) return ra.OVERLAY_WATER_CRATE
  if (x === 22 && y === 23) return ra.OVERLAY_STEEL_CRATE
  return -1
}

/** By number. 11 is left out, so it is nowhere. */
const PLACES: Record<number, readonly [x: number, y: number]> = {
  0: [16, 16], 1: [36, 32], 2: [66, 30], 3: [36, 58], 4: [90, 58], 5: [60, 92], 6: [20, 92], 7: [79, 69], 8: [48, 84], 9: [38, 44], 10: [3, 30], 12: [40, 36],
  13: [94, 46], 14: [98, 74], 15: [20, 72], 16: [58, 72], 17: [100, 12], 18: [111, 60], 19: [81, 85], 20: [83, 69], 21: [24, 80], 22: [30, 92], 23: [68, 56], 24: [30, 15], 98: [22, 18], 99: [44, 26],
}
export const Place = (number: number): number => Cell(...PLACES[number]!)

const HOUSES: Mission['sections'] = {
  Greece: { Credits: 200, Edge: 'West', TechLevel: 12, Allies: 'England,France,GoodGuy' },
  USSR: { Credits: 200, Edge: 'East', TechLevel: 12, IQ: 3, Allies: 'Ukraine,BadGuy', MaxUnit: 60, MaxInfantry: 60 },
  England: { Edge: 'North', Allies: 'Greece' }, Ukraine: { Edge: 'South', Allies: 'USSR' }, Germany: { Edge: 'Air', Allies: 'Greece' },
  France: { Edge: 'None', Allies: 'Greece' }, Turkey: { Edge: 'South', Allies: 'Greece' }, GoodGuy: { Edge: 'North', Allies: 'Greece' },
  BadGuy: { Credits: 50, Edge: 'East', Allies: 'USSR' },
}

/** A row of buildings, five cells from one to the next: `FACT,POWR:trigger`. */
function Row(house: string, x: number, y: number, list: string): string[] {
  return list.split(' ').map((entry, i) => {
    const [type, trigger = 'None'] = entry.split(':')
    return `${house},${type},256,${Cell(x + 5 * i, y)},0,${trigger},1,1`
  })
}

/** Vehicles, ships or men beside each other: `2TNK*3:trigger/Hunt`. */
export function Line(house: string, x: number, y: number, list: string, men = false): string[] {
  return list.split(' ').flatMap((entry) => {
    const [, type, count = '1', trigger = 'None', mission = 'Guard'] = /^(\w+)(?:\*(\d+))?(?::(\w+))?(?:\/([\w ]+))?$/.exec(entry.replace('_', ' '))!
    return Array.from({ length: Number(count) }, () => {
      const at = Cell(x++, y)
      return men ? `${house},${type},256,${at},0,${mission},64,${trigger}` : `${house},${type},256,${at},64,${mission},${trigger}`
    })
  })
}

/** Men in the player's base: what nobody sees when the mission begins is not his yet, and builds nothing. */
const GUARDS = [20, 32, 44, 56].flatMap((x) => Line('Greece', x, 18, 'E1', true))

const BASES = [
  ...Row('Greece', 12, 12, 'FACT POWR APWR PROC TENT WEAP HPAD ATEK PDOX'), ...Row('Greece', 12, 20, 'DOME FIX GAP AFLD AFLD'), ...Row('Greece', 14, 84, 'SYRD'),
  ...Row('USSR', 64, 78, 'FACT POWR APWR PROC BARR WEAP IRON MSLO'), ...Row('USSR', 64, 74, 'DOME AFLD AFLD TSLA KENN SAM'), ...Row('USSR', 80, 84, 'SPEN'), ...Row('USSR', 78, 68, 'BARR:spied POWR:any'),
  ...Row('BadGuy', 20, 62, 'POWR SILO WEAF FACF'), ...Row('BadGuy', 94, 20, 'SILO'), ...Row('Neutral', 40, 14, 'V01 V05 V08 BARL'),
]

export function World(format: number, script: Script, changes: Partial<Mission['sections']> = {}): Mission {
  return {
    format, ground, overlay,
    sections: {
      Basic: { Name: 'Made up', Player: 'Greece', CarryOverMoney: 0, CivEvac: 'yes', FillSilos: 'yes' },
      Map: { Theater: 'TEMPERATE', X: 8, Y: 8, Width: 100, Height: 90 },
      Waypoints: Object.fromEntries(Object.entries(PLACES).map(([number, [x, y]]) => [number, Cell(x, y)])),
      // Trees, and some that do not grow in this theater
      TERRAIN: { [Cell(20, 28)]: 'T08', ...Object.fromEntries([54, 34].flatMap((y) => [57, 60, 63, 66, 69, 72, 75].map((x, i) => [Cell(x, y), ['T08', 'T01', 'TC01', 'T08', 'ICE01', 'T10', 'BOXES01'][i]!]))) },
      ...HOUSES, ...script.sections(), STRUCTURES: BASES, ...(changes as Mission['sections']),
    },
  }
}

/** The names of the numbers in defines.ts that begin with `prefix`, without the counts. */
const All = (prefix: string): number[] =>
  [...new Set(Object.entries(ra).filter(([name]) => name.startsWith(prefix) && !/_(NONE|COUNT|FIRST)$/.test(name)).map(([, value]) => value as number))].sort((a, b) => a - b)

/** With the rules in `General`, and a play. */
function Triggers(format: number, General: Record<string, string>, Greece: Record<string, string | number> = {}): Mission {
  const script = new Script(format)
  const { Teams: teams, Triggers: triggers } = script
  const e = ra
  teams.set('walk', { house: USSR, members: 'E1:3,3TNK:1', missions: [[e.TMISSION_MOVE, 2], [e.TMISSION_MOVE, 1], [e.TMISSION_GUARD, 5], [e.TMISSION_DO, e.MISSION_HUNT]], origin: 2 })
  teams.set('off', { house: USSR, members: 'JEEP:1', missions: [[e.TMISSION_MOVE, 2], [e.TMISSION_MOVE, 18]], origin: 2 })
  teams.set('spies', { house: GREECE, members: 'SPY:1', missions: [[e.TMISSION_SPY, 7]], origin: 4 })
  teams.set('guards', { house: BAD, members: 'E1:2', missions: [[e.TMISSION_GUARD, 90]], flags: 16, max: 3 })
  teams.set('auto', { house: USSR, members: 'E1:2,DOG:1', missions: [[e.TMISSION_ATTACK, e.QUARRY_ANYTHING]], flags: 4, max: 2 })
  teams.set('yaks', { house: GREECE, members: 'YAK:2', missions: [[e.TMISSION_ATT_WAYPT, 4]] })
  teams.set('spot', { house: GREECE, members: 'HELI:1', missions: [[e.TMISSION_MOVE, 2], [e.TMISSION_GUARD, 40]], trigger: 'shot' })

  // What happens to someone. The triggers stand on cells, buildings and units below.
  const one = (event: number, data?: number, team?: string): Trigger => ({ events: [[event, data, team]], actions: [[e.TACTION_TEXT_TRIGGER, 1]] })
  triggers.set('enter', one(e.TEVENT_PLAYER_ENTERED, USSR))
  triggers.set('zone', { ...one(e.TEVENT_ENTERS_ZONE, USSR), persistent: 2 })
  triggers.set('across', { ...one(e.TEVENT_CROSS_HORIZONTAL, USSR), persistent: 2 })
  triggers.set('down', { ...one(e.TEVENT_CROSS_VERTICAL, USSR), persistent: 2 })
  triggers.set('spied', { ...one(e.TEVENT_SPIED), house: USSR })
  triggers.set('seen', { ...one(e.TEVENT_DISCOVERED), house: USSR, persistent: 1 })
  triggers.set('hit', { events: [[e.TEVENT_ATTACKED], [e.TEVENT_DESTROYED]], actions: [[e.TACTION_PLAY_SOUND, 5], [e.TACTION_PLAY_SPEECH, 3]], control: [e.MULTI_LINKED, 0], persistent: 2 })
  // Whoever is seen, or shot at, is gone at once
  triggers.set('doomed', { events: [[e.TEVENT_DISCOVERED], [e.TEVENT_ATTACKED]], actions: [[e.TACTION_DESTROY_OBJECT]], control: [e.MULTI_OR, 0], persistent: 2 })
  triggers.set('dead', { ...one(e.TEVENT_DESTROYED), persistent: 1 })
  triggers.set('any', { ...one(e.TEVENT_ANY), persistent: 1 })
  // What happens to a house, first to one that has nothing, then to one that has something and loses it
  for (const event of [e.TEVENT_THIEVED, e.TEVENT_HOUSE_DISCOVERED, e.TEVENT_UNITS_DESTROYED, e.TEVENT_BUILDINGS_DESTROYED, e.TEVENT_ALL_DESTROYED, e.TEVENT_LOW_POWER]) {
    if (event !== e.TEVENT_THIEVED) triggers.set(`none${event}`, one(event, ENGLAND))
    triggers.set(`some${event}`, { ...one(event, BAD), house: USSR })
  }
  for (const house of [GREECE, USSR]) {
    triggers.set(`rich${house}`, { ...one(e.TEVENT_CREDITS, 21000), house })
    triggers.set(`lost${house}`, { ...one(e.TEVENT_NBUILDINGS_DESTROYED, 2), house })
    triggers.set(`fell${house}`, { ...one(e.TEVENT_NUNITS_DESTROYED, 3), house })
    triggers.set(`idle${house}`, { ...one(e.TEVENT_NOFACTORIES), house })
    triggers.set(`has${house}`, { ...one(e.TEVENT_BUILDING_EXISTS, e.STRUCT_SUB_PEN), house })
    triggers.set(`car${house}`, { ...one(e.TEVENT_BUILD_UNIT, house === USSR ? e.UNIT_MTANK : e.UNIT_JEEP), house, persistent: 2 })
    triggers.set(`man${house}`, { ...one(e.TEVENT_BUILD_INFANTRY, e.INFANTRY_E1), house, persistent: 2 })
    triggers.set(`air${house}`, { ...one(e.TEVENT_BUILD_AIRCRAFT, house === USSR ? e.AIRCRAFT_YAK : e.AIRCRAFT_LONGBOW), house, persistent: 2 })
    triggers.set(`new${house}`, { ...one(e.TEVENT_BUILD, e.STRUCT_POWER), house, persistent: 2 })
  }
  triggers.set('fakes', { ...one(e.TEVENT_FAKES_DESTROYED), house: BAD })
  triggers.set('saved', one(e.TEVENT_EVAC_CIVILIAN))
  triggers.set('gone', one(e.TEVENT_LEAVES_MAP, 0, 'off'))
  triggers.set('bridge', one(e.TEVENT_ALL_BRIDGES_DESTROYED))
  // Globals and the clock of the mission
  triggers.set('clear', { ...one(e.TEVENT_GLOBAL_CLEAR, 3), persistent: 0 })
  triggers.set('set', { events: [[e.TEVENT_GLOBAL_SET, 4], [e.TEVENT_TIME, 3]], actions: [[e.TACTION_CLEAR_GLOBAL, 4], [e.TACTION_SET_GLOBAL, 5]], persistent: 2 })
  triggers.set('late', { events: [[e.TEVENT_TIME, 4], [e.TEVENT_GLOBAL_SET, 5]], actions: [[e.TACTION_CLEAR_GLOBAL, 5], [e.TACTION_SET_GLOBAL, 99]], persistent: 2 })
  // Those that wait until each of the two cells that hold them has counted
  for (const [name, event] of [['twice', [e.TEVENT_GLOBAL_CLEAR, 9]], ['timed', [e.TEVENT_MISSION_TIMER_EXPIRED]]] as const) {
    triggers.set(name, { events: [[...event]], actions: [[e.TACTION_TEXT_TRIGGER, 1]], persistent: 1 })
  }
  triggers.set('over', { events: [[e.TEVENT_MISSION_TIMER_EXPIRED]], actions: [[e.TACTION_SET_GLOBAL, 4]] })
  triggers.set('later', { events: [[e.TEVENT_MISSION_TIMER_EXPIRED]], actions: [[e.TACTION_TEXT_TRIGGER, 1]], persistent: 1 })
  triggers.set('last', { ...one(e.TEVENT_PLAYER_ENTERED, USSR), persistent: 1 })
  // What is forced below
  triggers.set('fall', { events: [[e.TEVENT_NONE]], actions: [[e.TACTION_DESTROY_OBJECT]], persistent: 2 })
  triggers.set('shot', { events: [[e.TEVENT_NONE]], actions: [[e.TACTION_DESTROY_OBJECT]], persistent: 2 })
  triggers.set('unused', { events: [[e.TEVENT_NONE]], actions: [[e.TACTION_DZ, 1], [e.TACTION_DZ, 2]], control: [0, 1] })

  // Each action once, two at a time, one after the other
  const actions: Action[] = [
    [e.TACTION_REINFORCEMENTS, 0, 'walk'], [e.TACTION_REINFORCEMENTS, 0, 'off'], [e.TACTION_SET_TIMER, 3], [e.TACTION_ADD_TIMER, 2], [e.TACTION_STOP_TIMER], [e.TACTION_START_TIMER],
    [e.TACTION_SUB_TIMER, 1], [e.TACTION_SUB_TIMER, 50], [e.TACTION_REINFORCEMENTS, 0, 'spies'], [e.TACTION_REINFORCEMENTS, 0, 'yaks'], [e.TACTION_CREATE_TEAM, 0, 'guards'],
    [e.TACTION_CREATE_TEAM, 0, 'guards'], [e.TACTION_BASE_BUILDING, 1], [e.TACTION_BASE_BUILDING, 0], [e.TACTION_REINFORCEMENTS, 0, 'spot'], [e.TACTION_PLAY_MUSIC, 4],
    [e.TACTION_BEGIN_PRODUCTION, USSR], [e.TACTION_BEGIN_PRODUCTION, -1], [e.TACTION_AUTOCREATE, USSR], [e.TACTION_AUTOCREATE, -1], [e.TACTION_REVEAL_SOME, 2], [e.TACTION_REVEAL_ZONE, 5],
    [e.TACTION_DESTROY_TEAM, 0, 'guards'], [e.TACTION_DZ, 3], [e.TACTION_FORCE_TRIGGER, 0, 'fall'], [e.TACTION_FORCE_TRIGGER, 0, 'unused'], [e.TACTION_FORCE_TRIGGER, 0, 'shot'], [e.TACTION_NONE], [e.TACTION_CREEP_SHADOW], [e.TACTION_SET_GLOBAL, 3],
    [e.TACTION_CLEAR_GLOBAL, 3], [e.TACTION_PLAY_MOVIE, 1], [e.TACTION_1_SPECIAL, e.SPC_SONAR_PULSE], [e.TACTION_FULL_SPECIAL, e.SPC_PARA_INFANTRY], [e.TACTION_PREFERRED_TARGET, 2],
    [e.TACTION_LAUNCH_NUKES], [e.TACTION_REVEAL_ALL], [e.TACTION_REVEAL_ALL], [e.TACTION_ALL_HUNT, USSR], [e.TACTION_DESTROY_TRIGGER, 0, 'zone'], [e.TACTION_FIRE_SALE, BAD],
    [e.TACTION_FIRE_SALE, -1], [e.TACTION_ALLOWWIN], [e.TACTION_SET_TIMER, 2], [e.TACTION_WINLOSE],
  ]
  for (let i = 0; i < actions.length; i += 2) {
    triggers.set(`act${i}`, { house: i % 4 ? GREECE : USSR, events: [[e.TEVENT_TIME, 2 + i]], actions: [actions[i]!, actions[i + 1]!] })
  }
  // The numbers of MULTI_AND and MULTI_OR mean the same for actions
  triggers.set('both', { events: [[e.TEVENT_TIME, 1]], actions: [[e.TACTION_1_SPECIAL, e.SPC_PARA_BOMB], [e.TACTION_1_SPECIAL, e.SPC_SPY_MISSION]], control: [0, e.MULTI_OR] })
  triggers.set('win', { events: [[e.TEVENT_TIME, 110]], actions: [[e.TACTION_WIN, USSR]] })
  triggers.set('lose', { events: [[e.TEVENT_TIME, 125]], actions: [[e.TACTION_LOSE, USSR]] })

  const stand = (name: string, ...cells: number[]): Record<string, string> => Object.fromEntries(cells.map((cell) => [cell, name]))
  return World(format, script, {
    General, Greece: { ...HOUSES.Greece, ...Greece }, Recharge: { ParaBomb: 1, SpyPlane: 1 },
    CellTriggers: {
      ...stand('enter', ...[28, 29, 30, 31, 32, 33].map((y) => Cell(60, y))), ...stand('zone', Cell(64, 12)), ...stand('across', Cell(70, 31)), ...stand('down', Cell(56, 14)),
      ...stand('twice', Cell(12, 30), Cell(13, 30)), ...stand('timed', Cell(12, 31), Cell(13, 31)), ...stand('later', Cell(12, 32), Cell(13, 32)), ...stand('last', ...[28, 29, 30, 31, 32, 33].map((y) => Cell(58, y))),
    },
    UNITS: [
      ...Line('Greece', 38, 30, '2TNK*3 JEEP:hit HARV'), ...Line('Greece', 70, 56, '2TNK*2/Hunt'), ...Line('USSR', 60, 60, '3TNK*3:hit 4TNK V2RL:fall JEEP:doomed'), ...Line('BadGuy', 24, 66, 'APC:dead HARV'),
    ],
    INFANTRY: [
      ...Line('Greece', 38, 28, 'E1*4 E3*2 MEDI', true), ...GUARDS, ...Line('Greece', 22, 23, 'E1', true), ...Line('Greece', 22, 25, 'E1', true), ...Line('Greece', 16, 26, 'E4*8', true), ...Line('Greece', 16, 30, 'E4*8', true), ...Line('Greece', 24, 58, 'E6*2/Hunt', true), ...Line('Greece', 94, 24, 'THF*2/Hunt', true), ...Line('USSR', 62, 62, 'E1*4:hit E2*2:any DOG:fall E3:seen E1:doomed', true),
      ...Line('BadGuy', 22, 60, 'E1*5', true), ...Line('Neutral', 42, 18, 'C1/Area_Guard C2 EINSTEIN', true),
    ],
    SHIPS: [...Line('Greece', 20, 90, 'DD LST PT'), ...Line('USSR', 80, 92, 'SS*2'), ...Line('USSR', 24, 89, 'SS:doomed PT*2:doomed')],
    STRUCTURES: [...BASES, ...Row('USSR', 30, 72, 'FTUR:seen POWR:fall SILO:dead')],
    Base: { Player: 'USSR', Count: 2, '000': `POWR,${Cell(100, 72)}`, '001': `TSLA,${Cell(96, 72)}` },
  })
}

/** Each piece of each bridge is forced to fall, again and again. */
function Bridges(): Mission {
  const script = new Script(3)
  const { TEVENT_NONE, TEVENT_TIME, TACTION_DESTROY_OBJECT, TACTION_FORCE_TRIGGER, TACTION_TEXT_TRIGGER, TEVENT_ALL_BRIDGES_DESTROYED } = ra
  const CellTriggers: Record<string, string> = {}
  // Every second piece first, so that some fall with whole neighbours and some without
  const order = [...BRIDGES.filter((_, i) => i % 2 === 0), ...BRIDGES.filter((_, i) => i % 2 === 1)]
  order.forEach(([, x, y], i) => {
    script.Triggers.set(`fall${i}`, { events: [[TEVENT_NONE]], actions: [[TACTION_DESTROY_OBJECT]], persistent: 2 })
    CellTriggers[Cell(x + 1, y + 1)] = `fall${i}`
  })
  order.forEach((_, i) => script.Triggers.set(`time${i}`, { events: [[TEVENT_TIME, 5 + i]], actions: [[TACTION_FORCE_TRIGGER, 0, `fall${i}`]], persistent: 2 }))
  script.Triggers.set('all', { events: [[TEVENT_ALL_BRIDGES_DESTROYED]], actions: [[TACTION_TEXT_TRIGGER, 1]] })
  const men = BRIDGES.flatMap(([, x, y], i) => Line(i % 2 ? 'Greece' : 'USSR', x + 1, y + 1, 'E1*2', true))
  return World(3, script, { CellTriggers, INFANTRY: men, UNITS: BRIDGES.flatMap(([, x, y]) => Line('Greece', x + 1, y, 'JEEP')) })
}

function Teams(format: number): Mission {
  const script = new Script(format)
  const { Teams: teams, Triggers: triggers } = script
  const e = ra
  const [move, loop, guard] = [e.TMISSION_MOVE, e.TMISSION_LOOP, e.TMISSION_GUARD]
  let made = 0
  const come = (house: number, members: string, missions: Team['missions'], more: Partial<Team> = {}): void =>
    void teams.set(`t${made++}`, { house, members, missions, ...(house === USSR ? { origin: 4, flags: 4, max: 1 } : { origin: 1 }), ...more })
  // Each formation, there and back, beginning with the one at `first`
  const formations = [3, 0, 4, 5, 6, 7, 8, 1, 2]
  const dance = (one: number, other: number, first = 0): Team['missions'] => [
    ...[...formations.slice(first), ...formations.slice(0, first)].flatMap((formation, i): [number, number][] => [[e.TMISSION_FORMATION, formation], [move, i % 2 ? one : other]]), [loop, 0],
  ]
  come(GREECE, 'JEEP:2,2TNK:3', dance(1, 2))
  come(USSR, '3TNK:3,E1:4', dance(4, 14, 4))
  come(UKRAINE, 'SS:3,DD:2', dance(5, 6, 3), { origin: 5 })
  come(GREECE, 'HELI:3', dance(1, 2, 5))
  come(USSR, 'E1:5,DOG:2', dance(3, 16, 6), { origin: 3 })
  // Those who follow, and whom they follow
  come(TURKEY, 'PT:2', [[e.TMISSION_HOUND_DOG, 0]], { origin: 6 })
  come(UKRAINE, 'SS:1', [[move, 6], [move, 5], [loop, 0]], { origin: 5 })
  come(UKRAINE, 'PT:1', [[e.TMISSION_HOUND_DOG, 0]], { origin: 6 })
  come(GREECE, 'E1:2,JEEP:1', [[e.TMISSION_HOUND_DOG, 0]])
  // Places: a cell, no place, a wall, a bridge, one with nothing, one outside
  come(USSR, '3TNK:1', [[e.TMISSION_MOVECELL, Place(1)], [e.TMISSION_MOVECELL, Place(4) + 65536], [e.TMISSION_ATT_WAYPT, 12], [e.TMISSION_ATT_WAYPT, 9], [e.TMISSION_ATT_WAYPT, 3], [move, 18]])
  come(USSR, 'V2RL:2', [[e.TMISSION_ATT_WAYPT, 101], [e.TMISSION_SPY, 101], [move, 101]])
  come(USSR, 'V2RL:1', [[guard, 3], [e.TMISSION_ATT_WAYPT, 13], [e.TMISSION_ATT_WAYPT, 12], [e.TMISSION_PATROL, 101]])
  come(GREECE, 'E3:3', [[e.TMISSION_ATTACKTARCOM, (e.RTTI_BUILDING << 24) | 20], [e.TMISSION_ATTACKTARCOM, 0], [e.TMISSION_PATROL, 4], [e.TMISSION_PATROL, 1], [loop, 2]])
  come(GREECE, 'SPY:1,E1:1', [[e.TMISSION_SPY, 7], [e.TMISSION_SPY, 11], [guard, 5]], { origin: 4 })
  // What only stands in the list
  come(USSR, 'E4:2', [[e.TMISSION_INVULNERABLE, 0], [e.TMISSION_SET_GLOBAL, 7], [e.TMISSION_SET_GLOBAL, 40], [25, 3], [e.TMISSION_DO, e.MISSION_GUARD_AREA]])
  // Loading and unloading
  come(GREECE, 'APC:1,E1:7', [[move, 1], [e.TMISSION_UNLOAD, 0], [guard, 5], [e.TMISSION_LOAD, 0], [move, 2], [e.TMISSION_UNLOAD, 0]])
  come(GREECE, 'APC:1,E3:3', [[e.TMISSION_LOAD, 0], [move, 2], [guard, 20], [e.TMISSION_UNLOAD, 0], [e.TMISSION_LOAD, 0], [move, 1]])
  come(TURKEY, 'LST:1,1TNK:2,E1:2', [[move, 8], [e.TMISSION_UNLOAD, 0], [e.TMISSION_LOAD, 0]], { origin: 22 })
  come(GREECE, 'TRAN:1,E7:1,E1:3', [[move, 1], [e.TMISSION_UNLOAD, 0]])
  come(GREECE, 'TRAN:1', [[move, 2], [guard, 5], [e.TMISSION_LOAD, 0]])
  come(GREECE, 'MNLY:1', [[move, 2], [e.TMISSION_DEPLOY, 0], [move, 1], [e.TMISSION_UNLOAD, 0], [e.TMISSION_LOAD, 0]])
  come(USSR, 'E4:6', [[move, 23], [e.TMISSION_ATTACKTARCOM, (e.RTTI_TERRAIN << 24) | 8], [e.TMISSION_ATTACKTARCOM, (e.RTTI_TERRAIN << 24) | 9]])
  come(BAD, 'MCV:1', [[move, 15], [e.TMISSION_DEPLOY, 0]], { origin: 15 })
  // From where: out of a building that lets men out, out of one that does not, out of a transport, from a side that is none
  come(GREECE, 'E1:3', [[e.TMISSION_DO, e.MISSION_HUNT]], { origin: 20 })
  come(USSR, 'E1:3', [[e.TMISSION_ATTACK, e.QUARRY_THREAT]], { origin: 7 })
  come(USSR, 'E1:3', [[guard, 5]], { origin: 19 })
  come(GREECE, 'E1:3', [[guard, 5]], { origin: 21 })
  come(BAD, 'E1:0', [[guard, 5]])
  come(FRANCE, '1TNK:2,E1:6', [[move, 1]], { origin: -1 })
  come(GERMANY, '1TNK:2,E1:6', [[move, 1]], { origin: -1 })
  come(USSR, 'E1:2', [], { origin: 4 })
  come(GREECE, 'YAK:2', [[e.TMISSION_ATTACK, e.QUARRY_BUILDINGS]], { origin: -1 })
  come(GREECE, 'MIG:2', [[e.TMISSION_ATT_WAYPT, 4]], { origin: -1 })
  // Members that are none, twice the same, and nobody
  come(USSR, 'NOBODY:2,E1:3', [[guard, 1]])
  come(USSR, 'E1:2,NOBODY:3,3TNK:1', [[move, 3], [e.TMISSION_DO, e.MISSION_HUNT]])
  come(USSR, 'E1:2,E1:3', [[move, 3], [e.TMISSION_DO, e.MISSION_HUNT]])
  come(USSR, 'E1:0,E1:3', [[move, 3]])
  come(BAD, '', [[move, 3]])
  // As many steps as there can be, and at once to the last one
  come(GREECE, 'HELI:1', [[loop, 19], ...Array.from({ length: 19 }, (_, i): [number, number] => [move, i % 2 ? 9 : 1])], { origin: -1, priority: 15 })
  const reinforcements = made
  // Those who are recruited: a transport brings its passengers along
  come(GREECE, 'APC:1', [[move, 2]], { priority: 15, max: 1 })
  come(TURKEY, 'LST:1', [[move, 6]], { priority: 15, max: 1 })
  come(GREECE, 'HELI:1,YAK:1', [[move, 2]], { priority: 15, max: 1 })
  come(GREECE, 'E1:2,2TNK:1', [[e.TMISSION_ATTACK, e.QUARRY_ANYTHING]], { flags: 16, max: 2 })
  // Whatever they are after, and more kinds than the computer looks at when it chooses
  for (const quarry of [0, ...All('QUARRY_'), 12]) come(USSR, 'E1:1,3TNK:1', [[e.TMISSION_ATTACK, quarry], [e.TMISSION_DO, All('MISSION_')[quarry]!]], { flags: 4 + (quarry % 4), max: 1 })
  const autocreated = [...teams.keys()].slice(reinforcements)

  const names = [...teams.keys()]
  names.forEach((name, i) => {
    const kind = i < reinforcements ? e.TACTION_REINFORCEMENTS : e.TACTION_CREATE_TEAM
    if (i % 2 === 0) triggers.set(`come${i}`, { events: [[e.TEVENT_TIME, 1 + i]], actions: [[kind, 0, name], names[i + 1] === undefined ? [0] : [autocreated.includes(names[i + 1]!) ? e.TACTION_CREATE_TEAM : e.TACTION_REINFORCEMENTS, 0, names[i + 1]]] })
  })
  triggers.set('alarm', { house: USSR, events: [[e.TEVENT_TIME, 0]], actions: [[e.TACTION_AUTOCREATE, USSR], [e.TACTION_BEGIN_PRODUCTION, USSR]] })
  return World(format, script, {
    UNITS: [...Line('Greece', 24, 80, 'APC'), ...Line('USSR', 84, 70, '3TNK*4 HARV'), ...Line('Greece', 30, 20, 'HARV 2TNK*2')],
    INFANTRY: [...Line('USSR', 84, 72, 'E1*8', true), ...Line('Greece', 30, 22, 'E1*4', true), ...GUARDS],
    SHIPS: [...Line('Turkey', 24, 88, 'DD'), ...Line('Ukraine', 70, 94, 'SS')],
  })
}

/**
 * The only trigger springs while the second team ends, and leaves the list empty: it waits until this team has left the map and the first one has set a global. That one does so in the
 * same tick, just before (with the usual seed). The steps in between take a tick each.
 */
function Corner(): Mission {
  const script = new Script(3)
  const e = ra
  script.Teams.set('flag', { house: USSR, members: 'JEEP:1', missions: [[e.TMISSION_GUARD, 3], ...Array.from({ length: 11 }, (): [number, number] => [e.TMISSION_SET_GLOBAL, 20]), [e.TMISSION_SET_GLOBAL, 7], [e.TMISSION_GUARD, 99]], origin: 1 })
  script.Teams.set('off', { house: USSR, members: 'JEEP:1', missions: [[e.TMISSION_MOVE, 1], [e.TMISSION_MOVE, 2]], origin: 1 })
  script.Triggers.set('come', { house: USSR, events: [[e.TEVENT_CREDITS, -1]], actions: [[e.TACTION_REINFORCEMENTS, 0, 'flag'], [e.TACTION_REINFORCEMENTS, 0, 'off']] })
  script.Triggers.set('gone', { events: [[e.TEVENT_LEAVES_MAP, 0, 'off'], [e.TEVENT_GLOBAL_SET, 7]], actions: [[e.TACTION_REVEAL_ALL]] })
  return {
    ground: (x, y) => (x > 30 || y > 30 ? [ra.TEMPLATE_WATER, 0] : null),
    sections: {
      Basic: { Name: 'Made up', Player: 'Greece' }, Map: { Theater: 'SNOW', X: 1, Y: 1, Width: 40, Height: 36 },
      Waypoints: { 0: Cell(8, 8), 1: Cell(8, 12), 2: Cell(0, 13), 98: Cell(10, 10) },
      ...HOUSES, ...script.sections(), UNITS: Line('USSR', 6, 6, 'JEEP'), INFANTRY: Line('Greece', 20, 20, 'E1*3', true), STRUCTURES: Row('Greece', 24, 12, 'POWR'),
    },
  }
}
/** Units that came with the expansions. */
function Expansion(): Mission {
  const script = new Script(3)
  const e = ra
  const [move, guard] = [e.TMISSION_MOVE, e.TMISSION_GUARD]
  const teams: [house: number, members: string, missions: Team['missions'], origin: number][] = [
    [GREECE, 'CTNK:2', [[move, 1], [e.TMISSION_SPY, 4], [guard, 20], [e.TMISSION_SPY, 7], [e.TMISSION_DO, e.MISSION_HUNT]], 1],
    [GREECE, 'E1:1,CTNK:1', [[e.TMISSION_SPY, 3], [guard, 5], [move, 1]], 1], [GREECE, 'QTNK:1', [[move, 24], [e.TMISSION_UNLOAD, 0]], 24], [USSR, 'QTNK:2,SHOK:3', [[move, 1], [e.TMISSION_UNLOAD, 0]], 1],
    [USSR, 'TTNK:2', [[e.TMISSION_ATTACK, 1]], 4], [USSR, 'DTRK:2', [[e.TMISSION_ATT_WAYPT, 0]], 2], [GREECE, 'STNK:1,E1:1', [[e.TMISSION_LOAD, 0], [move, 4], [e.TMISSION_UNLOAD, 0]], 1],
    [UKRAINE, 'MSUB:2', [[e.TMISSION_ATT_WAYPT, 0], [move, 6]], 5], [GREECE, 'MECH:2,2TNK:2', [[e.TMISSION_ATTACK, 5]], 1], [TURKEY, 'CARR:1', [[move, 6], [e.TMISSION_ATTACK, 1]], 6],
  ]
  teams.forEach(([house, members, missions, origin], i) => {
    script.Teams.set(`t${i}`, { house, members, missions, origin })
    script.Triggers.set(`come${i}`, { events: [[e.TEVENT_TIME, 1 + 5 * i]], actions: [[e.TACTION_REINFORCEMENTS, 0, `t${i}`]] })
  })
  return World(3, script, { ...RULES, UNITS: [...Line('Greece', 30, 20, 'CTNK*2 STNK QTNK TTNK DTRK'), ...Line('USSR', 80, 72, '3TNK*3')], INFANTRY: Line('Greece', 30, 22, 'SHOK*3 MECH*2 E1*5', true) })
}

/** 500 buildings, as many as there can be. A vortex borrows one for its lightning, so here it can only look for the next victim, again and again. */
const FULL: Mission = {
  overlay: (x, y) => (x === 24 && y === 24 ? ra.OVERLAY_WOOD_CRATE : -1),
  sections: {
    Basic: { Name: 'Made up', Player: 'Greece' }, Map: { Theater: 'TEMPERATE', X: 10, Y: 10, Width: 60, Height: 60 }, Waypoints: { 98: Cell(30, 30) }, ...HOUSES,
    General: { WoodCrate: 'ChronalVortex' }, UNITS: Line('Greece', 20, 24, 'JEEP 2TNK 2TNK'), INFANTRY: Line('Greece', 26, 26, 'E1*8', true),
    STRUCTURES: Array.from({ length: 500 }, (_, i) => `Neutral,V19,256,${Cell(14 + 2 * (i % 25), 28 + 2 * Math.floor(i / 25))},0,None,0,0`),
  },
}

/** What left no trace in the others: what was built counts also when something else was built since, a house goes on building its base, nobody comes and is asked for again, and men in a formation who are faster than it. */
function Traces(): Mission {
  const script = new Script(3)
  const e = ra
  script.Teams.set('fast', { house: USSR, members: 'E7:4', missions: [[e.TMISSION_FORMATION, e.FORMATION_WEDGE_N], [e.TMISSION_MOVE, 20], [e.TMISSION_MOVE, 14], [e.TMISSION_LOOP, 1]], origin: 7 })
  script.Teams.set('nobody', { house: USSR, members: 'E1:0', missions: [[e.TMISSION_GUARD, 1]], origin: 7 })
  script.Triggers.set('come', { events: [[e.TEVENT_TIME, 1]], actions: [[e.TACTION_REINFORCEMENTS, 0, 'fast']] })
  script.Triggers.set('nobody', { events: [[e.TEVENT_TIME, 1]], actions: [[e.TACTION_REINFORCEMENTS, 0, 'nobody']] })
  script.Triggers.set('base', { house: USSR, events: [[e.TEVENT_TIME, 1]], actions: [[e.TACTION_BASE_BUILDING, 1]] })
  for (const [event, type] of [[e.TEVENT_BUILD_UNIT, e.UNIT_JEEP], [e.TEVENT_BUILD_INFANTRY, e.INFANTRY_E1]] as const) {
    script.Triggers.set(`built${event}`, { events: [[event, type], [e.TEVENT_TIME, 80]], actions: [[e.TACTION_TEXT_TRIGGER, 1]] })
  }
  // Only the second event of a pair happens, and a damaged fence loses the last one beside it
  script.Triggers.set('second', { events: [[e.TEVENT_TIME, 900], [e.TEVENT_TIME, 2]], actions: [[e.TACTION_SET_GLOBAL, 1], [e.TACTION_SET_GLOBAL, 2]], control: [e.MULTI_LINKED, 0] })
  return World(3, script, { INFANTRY: GUARDS, UNITS: Line('Greece', 84, 32, 'ARTY*3') })
}

/** Nobody moves for more than a hundred minutes. Then each crate holds an earthquake, if somebody has little left. */
const LATE: Mission = {
  ground: (x, y) => (x + y > 78 && x + y < 100 ? [ra.TEMPLATE_WATER, 0] : null),
  sections: {
    Basic: { Name: 'Made up' }, Map: { Theater: 'TEMPERATE', X: 20, Y: 20, Width: 60, Height: 60 }, Waypoints: { 0: Cell(26, 26), 1: Cell(70, 70), 2: Cell(66, 72), 3: Cell(72, 66) },
    General: { CrateMinimum: 250, CrateMaximum: 250, CrateRegen: 200, OreGrows: 'no', OreSpreads: 'no' }, Powerups: { TimeQuake: '100,TQUAKE' },
  },
}

/** A vortex in a map so small that it turns at each edge. A harvester for each crate, one after the other. A wall in the water, and names that nothing has. */
const SMALL: Mission = {
  ground: (x) => (x === 13 ? [ra.TEMPLATE_WATER, 0] : null),
  overlay: (x, y) => (x === 20 && y >= 14 && y < 22 ? ra.OVERLAY_WOOD_CRATE : x === 13 && y > 18 ? ra.OVERLAY_SANDBAG_WALL : -1),
  sections: {
    Basic: { Name: 'Made up', Player: 'Greece' }, Map: { Theater: 'TEMPERATE', X: 12, Y: 12, Width: 14, Height: 12 }, Waypoints: { 98: Cell(16, 16) }, ...HOUSES,
    General: { WoodCrate: 'ChronalVortex' }, TERRAIN: { [Cell(15, 14)]: 'NOBODY' }, OVERLAY: { [Cell(15, 16)]: 'NOBODY' },
    CellTriggers: { [Cell(15, 17)]: 'NOBODY' }, SMUDGE: { [Cell(15, 15)]: `NOBODY,${Cell(15, 15)},0` }, UNITS: Array.from({ length: 8 }, (_, i) => Line('Greece', 18, 14 + i, 'HARV')).flat(),
  },
}

/** Won at once. What stands on the map comes along into the next mission, which is the second one again and again. */
function Carried(variation: 'A' | 'B'): Mission {
  const script = new Script(3)
  script.Triggers.set('win', { events: [[ra.TEVENT_TIME, 5]], actions: [[ra.TACTION_WIN, GREECE]] })
  const only = variation === 'A'
  const world = World(3, script, {
    UNITS: only ? [...Line('Greece', 30, 20, '2TNK*2 HARV'), ...Line('USSR', 80, 70, '3TNK*2')] : [], INFANTRY: only ? Line('Greece', 30, 22, 'E1*3 MEDI', true) : [],
    SHIPS: only ? [...Line('Greece', 20, 90, 'DD CA'), ...Line('USSR', 80, 92, 'SS')] : [], STRUCTURES: only ? BASES : [],
  })
  Object.assign(world.sections.Basic!, { ToCarryOver: 'yes', ToInherit: only ? 'no' : 'yes', SkipMapSelect: 'yes', SkipScore: 'yes', CarryOverMoney: 1, CarryOverCap: -1 })
  return world
}

/** An ant mission that does not say SkipMapSelect, as all those of the game do. The next one follows all the same. */
function Ants(): Mission {
  const world = Carried('A')
  Object.assign(world.sections.Basic!, { SkipMapSelect: 'no' })
  return world
}

/** A team and a trigger of a house that has no player in a skirmish, so they go with it, and a trigger that stays. */
function Left(): Script {
  const script = new Script(1)
  script.Teams.set('left', { house: ra.HOUSE_MULTI8, members: 'E1:1', missions: [[ra.TMISSION_GUARD, 1]], max: 1 })
  script.Triggers.set('left', { house: ra.HOUSE_MULTI8, events: [[ra.TEVENT_TIME, 0]], actions: [[ra.TACTION_TEXT_TRIGGER, 1]] })
  script.Triggers.set('stays', { events: [[ra.TEVENT_TIME, 9]], actions: [[ra.TACTION_REVEAL_ALL]] })
  return script
}

/** Maps for a skirmish: what the crates of the usual rules never hold, a sea without a shore, and more crates than there is room for. */
const MAPS: Record<string, Mission> = {
  SCM71EA: {
    ground, overlay,
    sections: {
      Basic: { Name: 'Made up' }, Map: { Theater: 'TEMPERATE', X: 8, Y: 8, Width: 100, Height: 90 }, Waypoints: { 0: Cell(16, 16), 3: Cell(70, 70) },
      General: { CrateMinimum: 60, CrateRegen: '.3', OreGrows: 'yes', OreSpreads: 'no', VortexChance: '100%', QuakeChance: '100%' },
      Powerups: { Cloak: '10,STEALTH2', TimeQuake: '10,TQUAKE', ChronalVortex: '20,NONE', Unit: '20,NONE', Money: '10,DOLLAR,2000', Squad: '10,NONE' },
    },
  },
  SCM72EA: {
    ground: () => [ra.TEMPLATE_WATER, 0],
    sections: {
      Basic: { Name: 'Made up' }, Map: { X: 20, Y: 20, Width: 60, Height: 60 }, Waypoints: { 0: Cell(24, 24), 1: Cell(70, 70), 2: Cell(24, 70), 3: Cell(70, 24) },
      General: { WaterCrateChance: '0%', CrateMinimum: 40, CrateRegen: '.5', OreGrows: 'no', OreSpreads: 'no' }, Powerups: { TimeQuake: '50,TQUAKE', Money: '10,DOLLAR,2000', HealBase: '20,INVUN' }, SHIPS: [...Line('Multi1', 24, 26, 'DD*2 PT*2'), ...Line('Multi2', 60, 60, 'SS*2')],
    },
  },
  SCM73EA: {
    format: 1,
    ground: (x, y) => ((x * y) % 7 === 3 ? [ra.TEMPLATE_WATER, 0] : null), overlay: (x, y) => ((x + y) % 11 === 5 ? ra.OVERLAY_GEMS1 : (x * y) % 97 === 1 ? ra.OVERLAY_WOOD_CRATE : -1),
    sections: {
      Basic: { Name: 'Made up', Official: 'yes' }, Map: { Theater: 'SNOW', X: 20, Y: 20, Width: 60, Height: 60 }, Waypoints: { 0: Cell(24, 24), 1: Cell(70, 70) },
...Left().sections(),
      General: { CrateMinimum: 300, CrateMaximum: 300, UnitCrateType: 'JEEP', OreGrows: 'no', OreSpreads: 'yes' }, Powerups: { Unit: '20,NONE', Money: '10,DOLLAR,2000', TimeQuake: '30,TQUAKE', Cloak: '30,STEALTH2' },
    },
  },
}

/** What the player does in the first mission: he has one of each thing built whose trigger waits for it, walls too, sends his aircraft, a thief into a silo and tanks over crates, and burns a tree. */
function Play({ sections }: Mission): readonly [string, string][] {
  const { RTTI_BUILDING: BUILDING, RTTI_BUILDINGTYPE: BUILDINGS } = ra
  const [thief, silo] = [[sections.INFANTRY, 'Greece,THF'], [sections.STRUCTURES, 'BadGuy,SILO']].map(([list, who]) => (list as string[]).findLastIndex((line) => line.startsWith(who as string)))
  const burner = (sections.INFANTRY as string[]).findIndex((line) => line.startsWith('Greece,E4'))
  // He goes where another one stands on a crate already, so the vehicle in it needs another place
  const second = (sections.INFANTRY as string[]).findIndex((line) => line.startsWith(`Greece,E1,256,${Cell(22, 25)}`))
  const orders = Object.entries({
    50: `MEGAMISSION INFANTRY:${thief} ${ra.MISSION_CAPTURE} 0 BUILDING:${silo}`, 200: `PRODUCE ${ra.RTTI_UNITTYPE} ${ra.UNIT_JEEP}`, 220: `PRODUCE ${ra.RTTI_INFANTRYTYPE} ${ra.INFANTRY_E1}`,
    230: `PRODUCE ${BUILDINGS} ${ra.STRUCT_SANDBAG_WALL}`, 600: `PLACE ${BUILDING} ${Cell(14, 17)}`, 610: `PRODUCE ${BUILDINGS} ${ra.STRUCT_POWER}`,
    1000: `PRODUCE ${ra.RTTI_AIRCRAFTTYPE} ${ra.AIRCRAFT_LONGBOW}`, 1200: `SPECIAL_PLACE ${ra.SPC_PARA_BOMB} ${Place(4)} 0 0`, 1210: `SPECIAL_PLACE ${ra.SPC_SPY_MISSION} ${Place(4)} 0 0`,
    1800: `PLACE ${BUILDING} ${Cell(22, 16)}`, 1810: `PRODUCE ${BUILDINGS} ${ra.STRUCT_BRICK_WALL}`, 2400: `PLACE ${BUILDING} ${Cell(18, 18)}`,
  })
  for (let i = 0; i < 16; i++) orders.push(['60', `MEGAMISSION INFANTRY:${burner + i} ${ra.MISSION_ATTACK} TERRAIN:0 0`])
  orders.push(['40', `MEGAMISSION INFANTRY:${second} ${ra.MISSION_MOVE} 0 CELL:${Cell(22, 23)}`])
  for (let i = 0; i < 3; i++) orders.push(['70', `MEGAMISSION UNIT:${i} ${ra.MISSION_MOVE} 0 CELL:${Cell(70, 28 + 2 * i)}`])
  return orders.sort((a, b) => Number(a[0]) - Number(b[0]))
}

if (import.meta.filename === process.argv[1]) {
  const folder = process.argv[2]!
  const missions: Record<string, Mission> = {
    SCG71EA: Triggers(3, { SilverCrate: 'TimeQuake', WoodCrate: 'ChronalVortex', WaterCrate: 'Cloak' }), SCG72EA: Teams(3), SCG73EA: Teams(0),
    SCG74EA: Triggers(1, { SilverCrate: 'Unit', WoodCrate: 'Squad', WaterCrate: 'Reveal' }, { Edge: 'Air' }), SCG75EA: Corner(), SCG76EA: Bridges(), SCG77EA: Carried('A'), SCG77EB: Carried('B'),
    SCG78EA: Expansion(), SCG70EA: FULL, SCG69EA: SMALL, SCG68EA: Traces(), SCM74EA: LATE, SCA05EA: Ants(), SCA06EA: Ants(), ...MAPS,
  }
  const plays: Record<string, readonly [ticks: number, orders: readonly [string, string][]]> = {
    // It is lost at 9925
    SCG71EA: [14000, [...Play(missions.SCG71EA!), ['9925', 'AGAIN']]],
    SCG74EA: [14000, Play(missions.SCG74EA!)], SCG70EA: [6000, [['20', `MEGAMISSION UNIT:0 ${ra.MISSION_MOVE} 0 CELL:${Cell(30, 24)}`]]], SCG77EA: [2600, [475, 950, 1425, 1900].map((tick) => [String(tick), 'NEXT 0'])],
    SCA05EA: [1000, [['475', 'NEXT 0']]],
    SCG68EA: [8000, [
      ...[86, 85, 85].map((x, i): [string, string] => ['10', `MEGAMISSION UNIT:${i} ${ra.MISSION_ATTACK} CELL:${Cell(x, 36)} 0`]),
      ['20', `PRODUCE ${ra.RTTI_UNITTYPE} ${ra.UNIT_JEEP}`], ['20', `PRODUCE ${ra.RTTI_INFANTRYTYPE} ${ra.INFANTRY_E1}`],
      ['1000', `PRODUCE ${ra.RTTI_UNITTYPE} ${ra.UNIT_HARVESTER}`], ['1000', `PRODUCE ${ra.RTTI_INFANTRYTYPE} ${ra.INFANTRY_E3}`],
    ]],
    SCM74EA: [93000, Array.from({ length: 20 }, (_, i) => [String(91500 + 10 * i), `MEGAMISSION INFANTRY:${i} ${ra.MISSION_MOVE} 0 CELL:${Cell(58 + 5 * (i % 4), 60 + 4 * Math.floor(i / 4))}`])],
    SCG69EA: [16000, Array.from({ length: 8 }, (_, i) => [String(20 + 2000 * i), `MEGAMISSION UNIT:${i} ${ra.MISSION_MOVE} 0 CELL:${Cell(22, 14 + i)}`])],
  }
  for (const [name, mission] of Object.entries(missions)) {
    const [ticks, orders] = plays[name] ?? []
    const map = name === 'SCM74EA' ? '-skirmish "2 0 10000 0 10 1 1 0 1 0" ' : ''
    Write_File(name, mission, orders && `# ${name} -seed 1 -difficulty 1 ${map}-ticks ${ticks}\n${orders.map((order) => `${order.join(' ')}\n`).join('')}`, folder)
  }
  Write_Shapes(folder)
}
