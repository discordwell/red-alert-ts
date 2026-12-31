// A made-up mission with everything that moves, for a player of judge/plays: his base and his men in the north-west, a computer's in the north-east, a sea in the south-west
// and the rest in the south-east. See made.ts for how to write and judge it.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write, type Mission } from '../made.ts'
import type { Hand } from '../plays/clicker.ts'
import { RULES, Write_Shapes } from './expansions.ts'

const SEA = { x: 2, y: 70, width: 58, height: 54 }
const isle = (x: number, y: number): boolean => (x >= 20 && x < 30 && y >= 90 && y < 100) || (x >= 44 && x < 52 && y >= 78 && y < 84)
const water = (x: number, y: number): boolean => x >= SEA.x && x < SEA.x + SEA.width && y >= SEA.y && y < SEA.y + SEA.height && !isle(x, y)

const lists: Record<'UNITS' | 'INFANTRY' | 'SHIPS' | 'STRUCTURES', string[]> = { UNITS: [], INFANTRY: [], SHIPS: [], STRUCTURES: [] }
const unit = (house: string, type: string, x: number, y: number, mission = 'Guard', trigger = 'None'): unknown => lists.UNITS.push(`${house},${type},256,${Cell(x, y)},64,${mission},${trigger}`)
const ship = (house: string, type: string, x: number, y: number, mission = 'Guard', trigger = 'None'): unknown => lists.SHIPS.push(`${house},${type},256,${Cell(x, y)},64,${mission},${trigger}`)
const man = (house: string, type: string, x: number, y: number, mission = 'Guard', place = 0, trigger = 'None'): unknown => lists.INFANTRY.push(`${house},${type},256,${Cell(x, y)},${place},${mission},64,${trigger}`)
const build = (house: string, type: string, x: number, y: number, strength = 256, trigger = 'None'): unknown => lists.STRUCTURES.push(`${house},${type},${strength},${Cell(x, y)},0,${trigger},0,0`)
/** Calls it for each name, in rows from x, y on. */
function rows(names: string, x: number, y: number, step: number, across: number, put: (name: string, x: number, y: number) => void): void {
  names.split(' ').forEach((name, i) => put(name, x + step * (i % across), y + step * Math.floor(i / across)))
}

const BASE = 'FACT WEAP PROC BARR TENT DOME HPAD HPAD AFLD FIX ATEK STEK IRON PDOX MSLO KENN APWR APWR APWR APWR APWR APWR SILO TSLA GUN AGUN FTUR SAM PBOX HBOX GAP'
rows(BASE, 5, 5, 5, 8, (name, x, y) => build('Greece', name, x, y))
rows(BASE, 84, 5, 5, 8, (name, x, y) => build('USSR', name, x, y))
build('Greece', 'SYRD', 50, 66 + 5), build('Greece', 'SPEN', 54, 71), build('USSR', 'SPEN', 4, 118), build('USSR', 'SYRD', 9, 118)
const VEHICLES = '4TNK 3TNK 2TNK 1TNK APC MNLY JEEP HARV ARTY MRJ MGG MCV V2RL TRUK CTNK TTNK QTNK DTRK STNK'
rows(VEHICLES, 6, 34, 3, 10, (name, x, y) => unit('Greece', name, x, y))
rows(VEHICLES, 85, 34, 3, 10, (name, x, y) => unit('USSR', name, x, y))
const MEN = 'E1 E1 E2 E2 E3 E3 E4 E4 E6 E6 E6 SPY SPY THF THF E7 MEDI MEDI GNRL DOG DOG C1 C2 EINSTEIN DELPHI CHAN SHOK SHOK MECH MECH'
rows(MEN, 6, 44, 2, 16, (name, x, y) => man('Greece', name, x, y))
rows(MEN, 85, 44, 2, 16, (name, x, y) => man('USSR', name, x, y))
const SHIPS = 'SS SS DD DD CA LST LST PT MSUB CARR CARR'
rows(SHIPS, 34, 74, 3, 3, (name, x, y) => ship('Greece', name, x, y))
rows(SHIPS, 6, 104, 3, 5, (name, x, y) => ship('USSR', name, x, y))
rows('Ambush Stop Retreat Repair Rescue Return Harmless Sticky Sleep QMove Hunt Unload Enter Sabotage Capture Harvest Missile', 70, 70, 5, 10, (mission, x, y) => {
  unit('Ukraine', 'JEEP', x, y, mission), man('Ukraine', 'E1', x + 2, y, mission), man('Ukraine', 'E6', x + 2, y + 1, mission), unit('Ukraine', 'HARV', x, y + 2, mission)
})
rows('Ambush Stop Retreat Rescue Return QMove Hunt Unload Harvest Repair', 8, 80, 3, 4, (mission, x, y) => ship('Ukraine', 'PT', x, y, mission))
rows('V01 V02 V03 V04 V05 V06 V07 V08', 70, 90, 3, 8, (name, x, y) => build('Neutral', name, x, y))
rows('C1 C2 C3 C4 C5 C6 C7 C8 C9 C10', 70, 94, 2, 10, (name, x, y) => man('Neutral', name, x, y, 'Area Guard'))

rows('ANT1 ANT2 ANT3', 64, 62, 4, 3, (name, x, y) => unit('Ukraine', name, x, y, 'Hunt'))
rows('ANT1 ANT2 ANT3', 70, 110, 6, 3, (name, x, y) => unit('Ukraine', name, x, y))
unit('USSR', 'V2RL', 90, 62, 'Hunt') // soon without his rocket

/** The teams of the computers: who, and what they do. */
const teams: string[] = []
const team = (house: number, flags: number, origin: number, men: string, ...missions: string[]): number =>
  teams.push(`${house},${flags},7,0,3,${origin},-1,${men.split(' ').length},${men.split(' ').join(',')},${missions.length},${missions.join(',')}`) - 1
const { TMISSION_ATTACK: ATTACK, TMISSION_MOVE: MOVE, TMISSION_DO: DO, TMISSION_UNLOAD: UNLOAD, TMISSION_LOAD: LOAD, TMISSION_ATT_WAYPT: ATTACK_AT, TMISSION_GUARD: GUARD, TMISSION_LOOP: LOOP } = ra
const { HOUSE_GREECE: GREECE, HOUSE_USSR: USSR, HOUSE_UKRAINE: UKRAINE } = ra
const coming: number[] = [
  team(USSR, 0, 3, 'TRAN:1 E1:3', `${UNLOAD}:3`), team(USSR, 0, 3, 'TRAN:1 JEEP:1', `${MOVE}:4`), team(USSR, 0, 3, 'BADR:1 E1:5', `${ATTACK_AT}:3`), team(USSR, 0, 3, 'BADR:1 JEEP:2', `${ATTACK_AT}:3`),
  team(USSR, 0, 3, 'MIG:2', `${ATTACK}:${ra.QUARRY_ANYTHING}`), team(USSR, 0, 3, 'YAK:2', `${ATTACK}:${ra.QUARRY_VEHICLES}`, `${MOVE}:4`), team(USSR, 0, 3, 'HIND:2', `${ATTACK}:${ra.QUARRY_INFANTRY}`, `${DO}:${ra.MISSION_HUNT}`),
  team(USSR, 0, 3, 'HELI:2', `${DO}:${ra.MISSION_HUNT}`), team(USSR, 0, 3, 'HELI:1', `${MOVE}:4`, `${DO}:${ra.MISSION_GUARD_AREA}`), team(USSR, 0, 3, 'U2:1', `${ATTACK_AT}:3`), team(USSR, 0, 3, 'YAK:1', `${UNLOAD}:4`),
  team(USSR, 0, 5, 'LST:1 2TNK:2 E1:2', `${UNLOAD}:5`), team(UKRAINE, 0, 6, 'ANT1:2', `${ATTACK_AT}:3`), team(UKRAINE, 0, 6, 'ANT2:1 ANT3:1', `${ATTACK_AT}:4`), team(UKRAINE, 0, 6, '3TNK:3', `${DO}:${ra.MISSION_RETREAT}`),
  team(GREECE, 0, 3, 'TRAN:1'), team(GREECE, 0, 3, 'HELI:2'), team(GREECE, 0, 3, 'TRAN:1 C1:2 E1:1', `${UNLOAD}:3`), team(GREECE, 0, 3, 'TRAN:1 C1:3', `${MOVE}:4`, `${GUARD}:2`, `${UNLOAD}:4`),
]
const auto = [
  team(USSR, 4, -1, '3TNK:3 V2RL:1', `${ATTACK}:${ra.QUARRY_ANYTHING}`), team(USSR, 6, -1, 'E1:4 E2:2', `${ATTACK}:${ra.QUARRY_FACTORIES}`), team(USSR, 5, -1, 'E3:3 E4:1', `${ATTACK}:${ra.QUARRY_POWER}`),
  team(USSR, 4, -1, 'HIND:2', `${DO}:${ra.MISSION_HUNT}`), team(USSR, 4, -1, 'HIND:1', `${DO}:${ra.MISSION_GUARD_AREA}`, `${LOOP}:0`), team(USSR, 4, -1, 'MIG:1', `${MOVE}:4`, `${ATTACK}:${ra.QUARRY_VEHICLES}`),
  team(USSR, 4, -1, 'SS:2', `${ATTACK}:${ra.QUARRY_VESSELS}`), team(USSR, 4, -1, 'E1:2 TRAN:1', `${LOAD}:0`, `${MOVE}:4`, `${UNLOAD}:4`), team(USSR, 4, -1, 'APC:1 E1:3', `${LOAD}:0`, `${MOVE}:4`, `${UNLOAD}:4`),
  team(USSR, 4, -1, 'DTRK:1', `${ATTACK}:${ra.QUARRY_FAKES}`), team(USSR, 4, -1, 'STNK:1', `${ATTACK}:${ra.QUARRY_HARVESTERS}`), team(USSR, 4, -1, 'QTNK:1', `${MOVE}:4`, `${DO}:${ra.MISSION_UNLOAD}`),
]
const triggers: string[] = []
/** Event: number, team, data. Action: number, team, trigger, data. */
const trigger = (house: number, persistent: number, event: readonly number[], action: readonly number[]): unknown => triggers.push([persistent, house, 0, 0, ...event, 0, -1, 0, ...action, 0, -1, -1, 0].join())
trigger(GREECE, 0, [ra.TEVENT_TIME, -1, 1], [ra.TACTION_REVEAL_ALL, -1, -1, 0])
trigger(USSR, 0, [ra.TEVENT_TIME, -1, 1], [ra.TACTION_BEGIN_PRODUCTION, -1, -1, 0])
trigger(USSR, 0, [ra.TEVENT_TIME, -1, 3], [ra.TACTION_AUTOCREATE, -1, -1, 0])
coming.forEach((id, i) => trigger(ra.HOUSE_USSR, 2, [ra.TEVENT_TIME, -1, 5 + 3 * i], [ra.TACTION_REINFORCEMENTS, id, -1, 0]))
auto.forEach((id, i) => trigger(ra.HOUSE_USSR, 2, [ra.TEVENT_TIME, -1, 12 + 5 * i], [ra.TACTION_CREATE_TEAM, id, -1, 0]))

const named = (prefix: string, list: readonly string[]): Record<string, string> => Object.fromEntries(list.map((line, i) => [`${prefix}${String(i).padStart(2, '0')}`, line]))
export const mission = (rules: Mission['sections'] = {}): Mission => ({
  ground: (x, y) => (water(x, y) ? [ra.TEMPLATE_WATER, 0] : null),
  overlay: (x, y) => (x >= 34 && x < 44 && y >= 50 && y < 60 ? ra.OVERLAY_GOLD1 + (x % 4) : x >= 110 && x < 120 && y >= 50 && y < 60 ? ra.OVERLAY_GEMS1 + (y % 4) : -1),
  sections: {
    General: { BuildSpeed: '.05', BuildupTime: '.03', ReloadRate: '.02', TeamDelay: '.2', ChronoTechLevel: 1, GPSTechLevel: 1, ParaTech: 1, ParabombTech: 1, SpyPlaneTech: 1, CivEvac: 'yes' },
    Recharge: { Chrono: '.5', GPS: 1, IronCurtain: '.5', Nuke: 1, ParaBomb: '.7', Paratrooper: '.5', Sonar: '.6', SpyPlane: '.5' },
    ...RULES, ...rules,
    Basic: { Name: 'Made for the judge', Player: 'Greece', CarryOverMoney: 0, CivEvac: 'yes' },
    Map: { Theater: 'TEMPERATE', X: 2, Y: 2, Width: 124, Height: 124 },
    Greece: { Credits: 5000, Edge: 'West', TechLevel: 10, Allies: 'Greece,Germany' },
    USSR: { Credits: 3000, Edge: 'East', TechLevel: 10, IQ: 5, MaxUnit: 60, MaxInfantry: 60, MaxVessel: 20, MaxBuilding: 100, Allies: 'USSR' },
    Ukraine: { Credits: 100, Edge: 'South', TechLevel: 10, Allies: 'Ukraine' },
    Germany: { Credits: 100, Edge: 'North', TechLevel: 10, Allies: 'Greece,Germany' },
    Waypoints: { 0: Cell(50, 20), 1: Cell(100, 60), 2: Cell(100, 20), 3: Cell(56, 40), 4: Cell(30, 56), 5: Cell(45, 85), 6: Cell(80, 100), 98: Cell(10, 25), 99: Cell(56, 40) },
    TeamTypes: named('t', teams), Trigs: named('g', triggers),
    ...lists,
    Base: { Player: 'USSR', Count: 0 },
  },
})

type Thing = ra.TechnoClass & { Class: number }
const HEAPS = [ra.Aircraft, ra.Vessels, ra.Units, ra.Infantry, ra.Buildings, ra.Bullets] as unknown as { ActivePointers: Thing[] }[]
/** What is to be seen of it: its type, and what it is doing. */
function look(one: Thing): string {
  const { What_Am_I, IsDumping, IsHarvesting, Doing, Door, Ammo, IsDriving, Arm } = one as Thing & Partial<ra.UnitClass & ra.InfantryClass>
  // Ants move their legs, and look otherwise when they bite
  const ant = What_Am_I.call(one) === ra.RTTI_UNIT && ra.UnitTypes.Raw_Ptr(one.Class).Rotation === 8 ? [IsDriving, Arm!.Value() > 0] : []
  return [...ant, What_Am_I.call(one), one.Class, IsDumping, IsHarvesting, Doing, Door?.State, Ammo === 0, one.Height > 0, one.Cloak, one.Is_Techno() && one.Owner() === GREECE, one.Is_Techno() && one.Cargo.How_Many() > 0].join()
}

/** A visitor: he goes wherever something is to be seen that he has not seen, and selects it if it is the player's. For judge/picture.ts. */
export default function* play(hand: Hand): Generator<void> {
  const seen = new Map<string, number>()
  while (ra.Frame < 100) yield
  for (;;) {
    const things = HEAPS.flatMap((heap) => heap.ActivePointers).filter((one) => !one.IsInLimbo && ra.Map.In_Radar(ra.Coord_Cell(one.Center_Coord())))
    if (things.length === 0) return
    const times = (one: Thing): number => seen.get(look(one)) ?? 0
    const next = things.reduce((best, one) => (times(one) < times(best) ? one : best))
    yield* hand.view(next.Center_Coord())
    // Whatever stands beside it is seen too, but what is the player's has to be selected
    for (const one of things) if (one === next || (one.IsActive && !(one.Is_Techno() && one.Owner() === GREECE) && ra.Map.In_View(ra.Coord_Cell(one.Center_Coord())))) seen.set(look(one), times(one) + 1)
    const spot = next.IsActive && !next.IsInLimbo && next.Is_Techno() && next.Owner() === GREECE ? hand.spot(next) : null
    if (spot !== null && ra.Map.Coord_To_Pixel(spot, { Value: 0 }, { Value: 0 })) yield* hand.click(...hand.pixel(spot))
    yield* hand.wait(12)
    if (ra.CurrentObject.length > 0) yield* hand.click(240, 200, { button: ra.KN_RMOUSE })
  }
}

if (import.meta.filename === process.argv[1]) {
  Write(import.meta.filename, mission())
  Write_Shapes(process.argv[2]!)
}
