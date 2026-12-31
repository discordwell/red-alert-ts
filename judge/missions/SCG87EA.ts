// A made-up mission of stations: in each of them something happens to somebody who moves that no play by chance brings about in time. Its player does the rest with the
// mouse (judge/plays/clicker.ts, player 0). The rules are its own too, so that men with one shot in them, crates that explode and tanks that turn slowly are at hand.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write, type Mission } from '../made.ts'
import type { Hand } from '../plays/clicker.ts'
import { RULES, Write_Shapes } from './expansions.ts'

const [ME, FOE, ODD, FRIEND] = ['Greece', 'USSR', 'Ukraine', 'Germany']
const lines: Record<'UNITS' | 'INFANTRY' | 'SHIPS' | 'STRUCTURES', string[]> = { UNITS: [], INFANTRY: [], SHIPS: [], STRUCTURES: [] }
const unit = (house: string, type: string, x: number, y: number, mission = 'Sleep', health = 256, trigger = 'None'): unknown => lines.UNITS.push(`${house},${type},${health},${Cell(x, y)},64,${mission},${trigger}`)
const ship = (house: string, type: string, x: number, y: number, mission = 'Sleep', health = 256): unknown => lines.SHIPS.push(`${house},${type},${health},${Cell(x, y)},64,${mission},None`)
const man = (house: string, type: string, x: number, y: number, mission = 'Sleep', health = 256, place = 0): unknown => lines.INFANTRY.push(`${house},${type},${health},${Cell(x, y)},${place},${mission},64,None`)
const build = (house: string, type: string, x: number, y: number, health = 256): unknown => lines.STRUCTURES.push(`${house},${type},${health},${Cell(x, y)},0,None,0,0`)
const overlays = new Map<number, number>()
const lay = (what: number, ...cells: [x: number, y: number][]): void => cells.forEach(([x, y]) => overlays.set(Cell(x, y), what))
/** The eight cells around one. */
const around = (x: number, y: number): [number, number][] => [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]].map(([a, b]) => [x + a!, y + b!])

const points: Record<number, number> = { 98: Cell(12, 10) }
let free = 0
/** A new waypoint. */
const point = (x: number, y: number): number => ((points[free] = Cell(x, y)), free++)
const teams: string[] = []
const team = (house: number, origin: number, men: string, ...missions: string[]): number =>
  teams.push(`${house},0,7,0,1,${origin},-1,${men.split(' ').length},${men.split(' ').join()},${missions.length},${missions.join()}`) - 1
const triggers: Record<string, string> = {}
const trigger = (house: number, persistent: number, event: string, action: string): string => {
  const name = `g${String(Object.keys(triggers).length).padStart(2, '0')}`
  triggers[name] = `${persistent},${house},0,0,${event},0,-1,0,${action},0,-1,-1,0`
  return name
}
/** Brings a team over the edge of the map, some tenths of a minute from the start. */
const come = (tenths: number, id: number): unknown => trigger(ra.HOUSE_USSR, 0, `${ra.TEVENT_TIME},-1,${tenths}`, `${ra.TACTION_REINFORCEMENTS},${id},-1,0`)
const { TMISSION_ATTACK: ATTACK, TMISSION_MOVE: MOVE, TMISSION_DO: DO, TMISSION_UNLOAD: UNLOAD, TMISSION_GUARD: GUARD, TMISSION_LOOP: LOOP } = ra
const { HOUSE_GREECE: GREECE, HOUSE_USSR: USSR, HOUSE_UKRAINE: UKRAINE, MISSION_UNLOAD, MISSION_RETREAT, MISSION_HUNT, MISSION_ENTER } = ra
trigger(GREECE, 0, `${ra.TEVENT_TIME},-1,1`, `${ra.TACTION_REVEAL_ALL},-1,-1,0`)

// The player's base
build(ME, 'FACT', 4, 4), build(ME, 'APWR', 8, 4), build(ME, 'APWR', 12, 4), build(ME, 'PDOX', 16, 4), build(ME, 'DOME', 20, 4), build(ME, 'FIX', 24, 4), build(ME, 'HPAD', 4, 9), build(ME, 'HPAD', 8, 9)
build(ME, 'HPAD', 12, 9), build(ME, 'HPAD', 16, 9), build(ME, 'AFLD', 20, 9), build(ME, 'TSLA', 26, 9), build(ME, 'APWR', 28, 4), build(ME, 'PROC', 4, 13)
unit(ME, '2TNK', 24, 14), unit(ME, '2TNK', 26, 14, 'Sleep', 120), unit(ME, 'JEEP', 28, 14)
// Crews without a gun, whom his own tank shoots out of their vehicles
for (let x = 30; x < 42; x += 2) unit(ME, 'MNLY', x, 14, 'Sleep', 3)
for (let i = 0; i < 6; i++) man(ME, 'E1', 30 + i, 17)
man(ME, 'C2', 36, 17), man(ME, 'C3', 37, 17)
man(ME, 'E1', 10, 13), lay(ra.OVERLAY_WOOD_CRATE, [9, 11])
const home = point(12, 18)
come(2, team(GREECE, home, 'TRAN:1', `${MOVE}:${home}`)), come(3, team(GREECE, home, 'TRAN:1', `${MOVE}:${point(16, 18)}`)), come(4, team(GREECE, home, 'TRAN:1', `${MOVE}:${point(20, 18)}`))
come(6, team(GREECE, home, 'TRAN:1', `${MOVE}:${point(24, 18)}`))
// A place to land between walls
lay(ra.OVERLAY_BRICK_WALL, ...around(33, 22)), man(ME, 'E1', 36, 22)
// A way out of a ring that a jeep stops up
lay(ra.OVERLAY_BRICK_WALL, ...around(43, 22).filter((_, i) => i !== 3)), unit(ME, 'APC', 43, 22), unit(ME, 'JEEP', 45, 22), man(ME, 'E1', 44, 22)
// Tanks and mines
unit(ME, 'MNLY', 48, 5), build(FOE, 'MINV', 50, 5), man(ME, 'E1', 48, 8), build(FOE, 'MINP', 50, 8)
// The expansions: whom the player deploys
unit(ME, 'QTNK', 48, 12), unit(ME, 'CTNK', 51, 12), unit(ME, 'MCV', 48, 16), man(ME, 'MECH', 54, 12), unit(ME, 'APC', 56, 12, 'Sleep', 100), man(ME, 'SHOK', 54, 14), man(ME, 'SPY', 56, 15), man(ME, 'EINSTEIN', 58, 12)
man(ME, 'E6', 58, 14), man(ME, 'THF', 58, 16), man(ME, 'C1', 60, 14), man(ME, 'E7', 60, 12), unit(FOE, 'TRUK', 57, 18), man(ME, 'CHAN', 62, 12), man(ME, 'GNRL', 62, 14)
lay(ra.OVERLAY_FLAG_SPOT, [52, 18])
// Loaded, and shot while both are selected
unit(ME, 'APC', 48, 20, 'Sleep', 10), man(ME, 'E1', 48, 22), unit(ME, '1TNK', 52, 21), unit(ME, 'HARV', 62, 20, 'Harvest', 20)
lay(ra.OVERLAY_GOLD1, ...Array.from({ length: 40 }, (_, i): [number, number] => [60 + (i % 8), 20 + Math.floor(i / 8)]))
unit(ME, 'APC', 30, 8), man(ME, 'E1', 32, 8), unit(ME, 'APC', 34, 8), man(ME, 'E1', 32, 9), man(ME, 'E1', 37, 9), man(ME, 'E2', 34, 11)

// A bridge over a river, 5 cells by 3, and the southern end of a long one at the edge of the map, where nobody can step aside from its last cell. Both have suffered already
const { TEMPLATE_BRIDGE1H, TEMPLATE_BRIDGE_2B: END, TEMPLATE_WATER } = ra
const ends = new Map([1, 2, 5, 6, 7, 8].map((icon) => [Cell(icon % 5, 40 + Math.floor(icon / 5)), icon]))
function span(x: number, y: number): readonly [number, number] | null {
  if (ends.has(Cell(x, y))) return [END, ends.get(Cell(x, y))!]
  if (x < 6 && y >= 37 && y < 41) return [TEMPLATE_WATER, 0]
  if (x < 73 || x >= 78 || y < 26 || y >= 37) return null
  const icon = (y - 30) * 5 + x - 73
  return icon < 0 || icon >= 15 ? [TEMPLATE_WATER, 0] : [0, 10, 11, 13, 14].includes(icon) ? null : [TEMPLATE_BRIDGE1H, icon] // it has no picture for these: ground
}
man(ME, 'E7', 3, 45)
for (const x of [70, 71, 72]) man(ME, 'E1', x, 30)
man(ME, 'E7', 70, 32)

// The sea
const is_sea = (x: number, y: number): boolean => x < 60 && y >= 70 && !(x >= 40 && y < 74)
ship(ME, 'CARR', 6, 76), ship(ME, 'CARR', 12, 76, 'Sleep', 20), ship(ME, 'DD', 14, 76), ship(ME, 'LST', 44, 74), ship(FOE, 'SS', 20, 90), ship(FOE, 'LST', 24, 82)
ship(ODD, 'PT', 40, 90, 'Sticky'), ship(ODD, 'LST', 44, 90, 'Hunt'), ship(ODD, 'PT', 48, 90, 'None'), ship(FOE, 'PT', 40, 94, 'Hunt'), ship(ODD, 'LST', 80, 80)
const shore = point(50, 74)
const sea = point(30, 110)
come(6, team(UKRAINE, sea, 'LST:1', `${MOVE}:${shore}`, `${DO}:${MISSION_UNLOAD}`)), come(8, team(UKRAINE, sea, 'PT:2', `${MOVE}:${point(20, 110)}`, `${DO}:${MISSION_RETREAT}`))
come(7, team(USSR, sea, 'LST:1 JEEP:1 E1:2', `${MOVE}:${shore}`, `${UNLOAD}:${shore}`)), man(ME, 'E1', 45, 73), man(ME, 'E1', 47, 73), man(ME, 'E1', 49, 73), man(ME, 'E1', 51, 73), man(ME, 'E1', 53, 73)

// What the teams of the computers do in the air
const field = point(100, 20)
const far = point(110, 40)
come(4, team(USSR, field, 'TRAN:1 JEEP:1', `${MOVE}:${field}`, `${DO}:${MISSION_RETREAT}`)), come(6, team(USSR, field, 'TRAN:1 C1:2', `${MOVE}:${field}`, `${DO}:${MISSION_RETREAT}`))
come(8, team(USSR, field, 'YAK:1', `${DO}:${MISSION_UNLOAD}`)), come(10, team(USSR, field, 'HELI:1', `${MOVE}:${far}`, `${DO}:${MISSION_UNLOAD}`)), come(12, team(USSR, field, 'HIND:1', `${MOVE}:${far}`, `${DO}:${MISSION_HUNT}`))
come(14, team(USSR, field, 'MIG:1', `${DO}:${MISSION_ENTER}`)), come(4, team(GREECE, field, 'YAK:1')), come(16, team(GREECE, field, 'YAK:1', `${DO}:${MISSION_ENTER}`)), come(18, team(USSR, field, 'TRAN:1 E1:2', `${MOVE}:${far}`, `${DO}:${MISSION_UNLOAD}`, `${DO}:${MISSION_UNLOAD}`))
come(20, team(USSR, field, 'HELI:1 HIND:1', `${ATTACK}:${ra.QUARRY_VEHICLES}`)), come(22, team(USSR, field, 'HELI:2', `${MOVE}:${point(104, 30)}`, `${GUARD}:5`, `${MOVE}:${field}`)), unit(ME, 'JEEP', 105, 30), unit(ME, 'JEEP', 103, 30)
for (const [i, men] of ['TRAN:1 E1:2', 'HELI:1'].entries()) come(24 + 14 * i, team(USSR, field, men, `${i ? MOVE : UNLOAD}:${point(30, 29)}`))
build(ODD, 'HPAD', 116, 10), build(ODD, 'HPAD', 120, 10), build(ODD, 'AFLD', 114, 16), build(ODD, 'HPAD', 116, 6)
trigger(UKRAINE, 0, `${ra.TEVENT_TIME},-1,40`, `${ra.TACTION_ALL_HUNT},-1,-1,0`)

// On the ground: who has nothing to unload, a mine where one lies, turns that take long, retreats that end behind the edge
const yard = point(80, 60)
come(3, team(UKRAINE, yard, 'APC:1', `${MOVE}:${yard}`, `${DO}:${MISSION_UNLOAD}`)), come(4, team(UKRAINE, yard, 'TRUK:1', `${MOVE}:${point(84, 60)}`, `${DO}:${MISSION_UNLOAD}`))
come(5, team(UKRAINE, yard, 'MNLY:1', ...[86, 87, 88, 89].flatMap((x) => [`${MOVE}:${point(x, 60)}`, `${DO}:${MISSION_UNLOAD}`, `${GUARD}:2`]), `${LOOP}:0`)), come(6, team(UKRAINE, yard, 'TRUK:1 E1:2', `${MOVE}:${point(92, 60)}`, `${UNLOAD}:${yard}`))
come(7, team(UKRAINE, yard, '3TNK:1 E1:2', `${MOVE}:${point(96, 66)}`, `${DO}:${MISSION_RETREAT}`)), come(8, team(UKRAINE, yard, 'APC:1 E1:2', `${MOVE}:${point(100, 60)}`, `${UNLOAD}:${yard}`))
unit(ODD, 'JEEP', 76, 70, 'None'), man(ODD, 'E1', 78, 70, 'None'), unit(ODD, 'JEEP', 80, 70, 'Retreat'), unit(ODD, 'JEEP', 0, 0), unit(ODD, 'JEEP', 82, 70, 'Guard', 0), man(ODD, 'E1', 20, 95), man(ODD, 'E1', 84, 70, 'Retreat')
for (let i = 0; i < 6; i++) man(ODD, 'E3', 86, 70, 'Sleep', 256, i % 5)
unit(ODD, 'ARTY', 104, 60, 'Guard'), build(ODD, 'SILO', 106, 60), unit(ME, '1TNK', 106, 64, 'Hunt'), unit(FRIEND, 'HARV', 100, 76, 'Repair'), build(FRIEND, 'PROC', 106, 74), unit(FRIEND, 'JEEP', 100, 79, 'Repair'), build('Neutral', 'BARR', 90, 80, 20), build('Neutral', 'WEAP', 20, 24, 30)
// Two lines across the map and a zone, each for one house: its men die there
const dies = (house: number, event: number): string => trigger(house, 2, `${event},-1,${house}`, `${ra.TACTION_DESTROY_OBJECT},-1,-1,0`)
const [line, column, zone] = [dies(ra.HOUSE_TURKEY, ra.TEVENT_CROSS_HORIZONTAL), dies(ra.HOUSE_SPAIN, ra.TEVENT_CROSS_VERTICAL), dies(ra.HOUSE_FRANCE, ra.TEVENT_ENTERS_ZONE)]
unit('Turkey', 'JEEP', 100, 115, 'Retreat'), unit('Spain', 'JEEP', 112, 92, 'Retreat'), unit('France', 'JEEP', 110, 100, 'Retreat')
// Who drops onto a trigger
const drop = point(100, 110)
const landed = trigger(USSR, 2, `${ra.TEVENT_PLAYER_ENTERED},-1,${USSR}`, `${ra.TACTION_DESTROY_OBJECT},-1,-1,0`)
come(9, team(USSR, drop, 'BADR:1 E1:5', `${ra.TMISSION_ATT_WAYPT}:${drop}`)), come(11, team(USSR, drop, 'BADR:1 JEEP:3', `${ra.TMISSION_ATT_WAYPT}:${drop}`))
// Dogs and strong men, a spy with a gun, and a harvester who shoots back
man(FOE, 'DOG', 70, 100, 'Hunt'), man(ME, 'E4', 74, 100, 'Guard'), man(ME, 'E4', 75, 100, 'Guard'), man(FRIEND, 'SPY', 72, 106, 'Guard'), unit(FOE, 'APC', 73, 106, 'Guard')
for (const [x, y] of around(80, 110)) lay(ra.OVERLAY_STEEL_CRATE, [x, y])
unit(ME, '1TNK', 80, 110, 'Sleep', 5), unit(ME, '1TNK', 84, 110, 'Sleep', 5), lay(ra.OVERLAY_STEEL_CRATE, ...around(84, 110)), man(ME, 'E1', 88, 110, 'Sleep', 5), lay(ra.OVERLAY_STEEL_CRATE, ...around(88, 110))
ship(ME, 'PT', 30, 90, 'Sleep', 5), lay(ra.OVERLAY_WATER_CRATE, ...around(30, 90))
// Nobody knows him yet
unit(ODD, 'JEEP', 70, 116, 'Ambush'), man(ODD, 'E1', 72, 116, 'Ambush')

const CellTriggers: Record<string, string> = {
  [Cell(60, 122)]: line, [Cell(118, 122)]: column, [Cell(60, 124)]: zone,
  ...Object.fromEntries(Array.from({ length: 63 }, (_, i) => [Cell(96 + (i % 9), 107 + Math.floor(i / 9)), landed])),
}
const mission: Mission = {
  ground: (x, y) => (is_sea(x, y) ? [ra.TEMPLATE_WATER, 0] : span(x, y)),
  overlay: (x, y) => overlays.get(Cell(x, y)) ?? -1,
  sections: {
    ...RULES,
    General: {
      BuildSpeed: '.05', BuildupTime: '.03', ReloadRate: '.02', TeamDelay: '.2', ChronoTechLevel: 1, OreExplosive: 1, TreeTargeting: 'yes', SilverCrate: 'Explosion', WoodCrate: 'Cloak', WaterCrate: 'Explosion',
      CrateMinimum: 0, SupressRadius: 4, FireSupress: 4, MCVUndeploy: 'yes', ChronoDuration: 1,
    },
    Recharge: { Chrono: '.05' },
    APWR: { Power: 1000 },
    JEEP: { Speed: 17 }, APC: { ROT: 2 }, TRUK: { ROT: 1, Passengers: 3 }, LST: { ROT: 2 }, YAK: { Speed: 3 }, HIND: { Speed: 2, Ammo: 2 }, '2TNK': { ROT: 200 }, HELI: { Ammo: 4, Points: 9000 }, E6: { Primary: 'M1Carbine' }, SPY: { Primary: 'M1Carbine' }, EINSTEIN: { Primary: 'M1Carbine' }, THF: { Primary: 'M1Carbine' }, C1: { Primary: 'M1Carbine' }, C3: { Primary: 'M1Carbine' }, MNLY: { Ammo: 1 },
    E4: { Strength: 500 }, V2RL: { Ammo: 3 }, AP: { InfDeath: 5 }, HE: { InfDeath: 9 }, BARR: { Crewed: 'yes' }, PT: { Secondary: 'Stinger' }, Torpedo: { UnderWater: 'no' }, '2Inch': { Damage: 0 }, Catapult: { AG: 'yes' }, CARR: { ...(RULES.CARR as object), Speed: 30 }, ARTY: { Primary: 'DogJaw' },
    Basic: { Name: 'Stations', Player: ME, CarryOverMoney: 0 },
    Map: { Theater: 'TEMPERATE', X: 2, Y: 2, Width: 122, Height: 124 },
    [ME]: { Credits: 500, Edge: 'West', TechLevel: 15, Allies: `${ME},${FRIEND},Turkey,Spain,France` },
    [FOE]: { Credits: 10, Edge: 'East', TechLevel: 10, IQ: 3, Allies: `${FOE},${ODD},Turkey,Spain,France` },
    [ODD]: { Credits: 10, Edge: 'East', TechLevel: 10, Allies: `${ODD},${FOE},Turkey,Spain,France` },
    ...Object.fromEntries(['Turkey', 'Spain', 'France'].map((name) => [name, { TechLevel: 1, Allies: `${ME},${FOE},${ODD},${FRIEND},Turkey,Spain,France` }])),
    [FRIEND]: { Credits: 10, Edge: 'North', TechLevel: 10, Allies: `${ME},${FRIEND}` },
    Waypoints: points,
    CellTriggers,
    TERRAIN: { [Cell(28, 16)]: 'T01' },
    TeamTypes: Object.fromEntries(teams.map((line, i) => [`t${String(i).padStart(2, '0')}`, line])),
    Trigs: triggers,
    ...lines,
  },
}

type Thing = ra.TechnoClass & { Class: number; NavCom: number }
type Heap = { Count(): number; Ptr(index: number): Thing }
const HEAPS = [ra.Units, ra.Infantry, ra.Vessels, ra.Aircraft, ra.Buildings] as unknown as Heap[]
function* everybody(): Generator<Thing> {
  for (const heap of HEAPS) for (let i = 0; i < heap.Count(); i++) if (!heap.Ptr(i).IsInLimbo && heap.Ptr(i).Strength > 0) yield heap.Ptr(i)
}
/** All of a type and a house on the map, by how far they are from a cell. */
const all = (type: string, x = 12, y = 10, house: number = GREECE): Thing[] =>
  [...everybody()].filter((one) => one.Techno_Type_Class()!.IniName === type && one.Owner() === house).sort((a, b) => a.Distance_Coordinate(ra.Cell_Coord(Cell(x, y))) - b.Distance_Coordinate(ra.Cell_Coord(Cell(x, y))))
const near = (type: string, x: number, y: number, house: number = GREECE): Thing => all(type, x, y, house)[0] ?? fail(`no ${type} of ${house}`)
function fail(why: string): never {
  throw new Error(`${ra.Frame}: ${why}`)
}
const { KN_LCTRL: CTRL, KN_LALT: ALT, KN_LSHIFT: SHIFT, KN_RMOUSE } = ra

/** Waits until something is so, but not for ever. */
function* until(is_so: () => boolean, ticks = 600): Generator<void, boolean> {
  for (const end = ra.Frame + ticks; ra.Frame < end; ) {
    if (is_so()) return true
    yield
  }
  if (process.env.STATIONS && !is_so()) console.error(ra.Frame, 'never', String(is_so))
  return is_so()
}
/** Selects these. Somebody under a chopper cannot be clicked on until that has gone. */
function* pick(hand: Hand, ...whom: ra.ObjectClass[]): Generator<void> {
  for (let i = 0; i < 9; i++) {
    for (let j = 0; ra.CurrentObject.length > 0 && j < 9; j++) yield* hand.click(240, 200, { button: KN_RMOUSE })
    for (const [k, one] of whom.entries()) yield* hand.on(one, { held: k > 0 ? [SHIFT] : [] })
    if (whom.every((one) => ra.CurrentObject.includes(one))) return
    yield* hand.wait(100)
  }
  fail(`cannot select ${whom.map((one) => `${one.Class_Of().IniName} at ${ra.Cell_X(ra.Coord_Cell(one.Coord))},${ra.Cell_Y(ra.Coord_Cell(one.Coord))}`).join()}`)
}
function* over(hand: Hand, what: ra.ObjectClass | number, ...held: number[]): Generator<void> {
  yield* hand.view(hand.spot(what))
  yield* hand.press(...held)
  yield* hand.move(...hand.pixel(hand.spot(what)))
  yield* hand.wait(6)
  yield* hand.release(...held)
}
/** As soon as a flyer sinks onto the place to land, somebody drives there. Only who stands in the upper half of the cell is in the flyer's way: Cell_Object() finds who is nearest to its corner. `status` is the step of the flyer's mission in which he does. */
function* blocked(hand: Hand, flyer: Thing, driver: Thing, status: number): Generator<void> {
  yield* pick(hand, driver)
  yield* hand.view(ra.Cell_Coord(Cell(30, 29)))
  yield* hand.move(...hand.pixel(ra.Cell_Coord(Cell(30, 29))))
  yield* until(() => flyer.Status === status && flyer.Height > 100 && flyer.Distance_Coordinate(ra.Cell_Coord(Cell(30, 29))) < 0x20, 1500)
  yield* hand.key(ra.KN_LMOUSE)
  yield* hand.wait(300)
}
const landed_at = (one: Thing): boolean => one.IsActive && one.Height === 0
const aboard = (one: Thing): number => (one.IsActive ? one.Cargo.How_Many() : 0)

/** Each of these is done to its end, or until something is not there. Then the next one comes. */
const STATIONS: Record<string, (hand: Hand) => Generator<void>> = {
  *crews(hand) {
    const tank = near('2TNK', 24, 14)
    for (const layer of all('MNLY', 30, 14).slice(0, 6)) {
      yield* pick(hand, tank)
      yield* hand.on(layer, { held: [CTRL] })
      yield* until(() => !layer.IsActive, 300)
    }
    const crew = all('C1', 34, 14).filter((one) => (one as unknown as ra.InfantryClass).IsTechnician)
    const chopper = near('TRAN', 12, 18)
    yield* until(() => landed_at(chopper))
    for (const one of crew.slice(0, 2)) {
      yield* pick(hand, one)
      yield* hand.on(chopper)
      yield* until(() => !one.IsActive || one.IsInLimbo, 900)
    }
  },
  *full(hand) {
    const chopper = near('TRAN', 16, 18)
    yield* until(() => landed_at(chopper))
    const men = all('E1', 30, 17).slice(0, 6)
    for (const one of men.slice(0, 5)) {
      yield* pick(hand, one)
      yield* hand.on(chopper)
      yield* until(() => !one.IsActive || one.IsInLimbo, 900)
    }
    yield* pick(hand, men[5]!)
    yield* over(hand, chopper)
    // Halfway up he shall unload, and then he shall stop in the air
    yield* pick(hand, chopper)
    yield* hand.on(Cell(28, 20))
    yield* until(() => chopper.Height > 60, 100)
    yield* hand.on(chopper)
    yield* hand.wait(60)
    yield* pick(hand, chopper)
    yield* hand.on(Cell(36, 28))
    yield* until(() => chopper.Height === 256, 200)
    yield* hand.wait(40)
    yield* hand.key(ra.KN_S)
    yield* until(() => landed_at(chopper), 600)
    // A carrier takes him with all who are in him, and sinks
    const ship = all('CARR').sort((a, b) => a.Strength - b.Strength)[0]!
    yield* pick(hand, chopper)
    yield* hand.on(ship)
    yield* until(() => chopper.IsInLimbo || !chopper.IsActive, 1500)
    yield* pick(hand, near('DD', 14, 76))
    yield* hand.on(ship, { held: [CTRL] })
    yield* until(() => !ship.IsActive, 600)
  },
  *walls(hand) {
    const chopper = near('TRAN', 20, 18)
    yield* pick(hand, chopper)
    yield* hand.on(Cell(33, 22))
    yield* until(() => chopper.Height === 0 && ra.Coord_Cell(chopper.Coord) === Cell(33, 22), 900)
    yield* pick(hand, near('E1', 36, 22))
    yield* hand.on(chopper)
    yield* hand.wait(300)
    const car = near('APC', 43, 22)
    yield* pick(hand, near('E1', 44, 22))
    yield* hand.on(car)
    yield* until(() => aboard(car) > 0)
    yield* pick(hand, near('E1', 36, 22))
    yield* hand.on(car) // so that the car is asked while its door is open
    const jeep = near('JEEP', 45, 22)
    yield* pick(hand, car)
    yield* hand.on(car)
    yield* pick(hand, jeep)
    yield* hand.on(Cell(44, 22))
    yield* hand.wait(400)
  },
  /** Where he comes down somebody drives. */
  *landing(hand) {
    const chopper = near('TRAN', 24, 18)
    const jeep = near('JEEP', 28, 14)
    const man = near('C2', 36, 17)
    yield* pick(hand, man)
    yield* hand.on(chopper)
    yield* until(() => aboard(chopper) > 0, 900)
    yield* until(() => !chopper.IsActive, 900) // a civilian: he flies away with him
    // He comes from the north, and so looks to the place before he is sent there
    const back = function* (): Generator<void> {
      yield* pick(hand, jeep)
      yield* hand.on(Cell(30, 24))
      yield* until(() => ra.Coord_Cell(jeep.Coord) === Cell(30, 24), 400)
      yield* hand.on(Cell(30, 28))
      yield* until(() => ra.Coord_Cell(jeep.Coord) === Cell(30, 28), 400)
    }
    yield* back()
    const mine = near('HELI', 4, 9)
    yield* pick(hand, mine)
    yield* hand.on(Cell(30, 29))
    yield* blocked(hand, mine, jeep, 3)
    yield* pick(hand, mine)
    yield* hand.on(Cell(38, 26))
    for (const status of [2, 3]) {
      yield* back()
      const stranger = (): Thing | undefined => [...everybody()].find((one) => one.What_Am_I() === ra.RTTI_AIRCRAFT && one.Owner() === USSR && ra.As_Cell(one.NavCom) === Cell(30, 29) && ra.Target_Legal(one.NavCom))
      if (yield* until(() => stranger() !== undefined, 2500)) yield* blocked(hand, stranger()!, jeep, status)
    }
  },
  *carriers(hand) {
    const ship = near('CARR', 6, 76)
    const heli = near('HELI', 8, 9) as Thing & ra.AircraftClass
    const down = (height: number) => () => heli.IsActive && heli.IsLanding && heli.Height < height
    yield* pick(hand, heli)
    yield* over(hand, ship)
    yield* hand.on(ship)
    yield* pick(hand, ship)
    yield* until(down(200), 1500)
    yield* hand.key(ra.KN_S)
    yield* until(() => heli.IsInLimbo, 900)
    yield* hand.on(near('LST', 24, 82, USSR))
    yield* until(() => !heli.IsInLimbo, 600)
    // When he comes back the ship sails away under him
    yield* until(() => heli.Mission === ra.MISSION_ENTER && heli.In_Radio_Contact(), 3000)
    const other = heli.Contact_With_Whom()!
    yield* pick(hand, other)
    yield* hand.view(ra.Cell_Coord(Cell(8, 90)))
    yield* hand.move(...hand.pixel(ra.Cell_Coord(Cell(8, 90))))
    yield* until(() => heli.Status === 7, 1500) // over the ship, and about to sink
    yield* hand.key(ra.KN_LMOUSE)
    yield* hand.wait(600)
  },
  *pads(hand) {
    const heli = near('HELI', 12, 9) as Thing & ra.AircraftClass
    const pad = near('HPAD', 12, 9)
    yield* pick(hand, heli)
    yield* hand.on(Cell(30, 30))
    yield* until(() => landed_at(heli) && ra.Coord_Cell(heli.Coord) === Cell(30, 30), 900)
    yield* hand.on(pad)
    yield* until(() => heli.IsLanding && heli.Height < 200, 900)
    yield* hand.key(ra.KN_Y)
    yield* hand.on(pad)
    yield* hand.click(240, 200, { button: KN_RMOUSE })
    yield* hand.wait(300)
  },
  *bay(hand) {
    const heli = near('HELI', 4, 9)
    // On the bay, when the work is done and again
    const bay = near('FIX', 24, 4)
    yield* pick(hand, heli)
    yield* hand.key(ra.KN_1, CTRL) // under the bay's roof only his number finds him
    yield* over(hand, bay)
    yield* hand.on(bay)
    yield* until(() => landed_at(heli) && heli.Distance_Abstract(bay) < 200, 900)
    yield* hand.wait(200)
    yield* pick(hand)
    yield* hand.key(ra.KN_1)
    yield* over(hand, bay)
    yield* hand.on(Cell(34, 30))
    yield* hand.wait(300)
    // Somebody is told to go while he is repaired, and one with a man in him is sold there
    const tank = near('2TNK', 26, 14)
    yield* pick(hand, tank)
    yield* hand.on(bay)
    yield* until(() => tank.Strength > 210, 900)
    yield* pick(hand, near('JEEP', 28, 14))
    yield* over(hand, bay)
    yield* pick(hand, near('HELI', 8, 9))
    yield* over(hand, bay)
    yield* pick(hand, tank)
    yield* hand.on(Cell(28, 18))
    yield* hand.wait(300)
    const car = near('APC', 30, 8)
    yield* pick(hand, near('E1', 32, 8))
    yield* hand.on(car)
    yield* until(() => aboard(car) > 0, 900)
    yield* pick(hand, near('2TNK', 24, 14))
    yield* hand.on(car, { held: [CTRL] })
    yield* hand.wait(60)
    yield* hand.key(ra.KN_S)
    yield* pick(hand, car)
    yield* hand.on(bay)
    yield* until(() => car.Can_Demolish(), 900)
    yield* hand.key(ra.KN_Y)
    yield* hand.on(car)
    yield* hand.click(240, 200, { button: KN_RMOUSE })
    // The bay is sold, and a chopper is sent there while it goes: it says no, but the pointer still says yes
    const last = near('HELI', 8, 9)
    yield* pick(hand)
    yield* hand.key(ra.KN_Y)
    yield* hand.on(bay)
    yield* hand.click(240, 200, { button: KN_RMOUSE })
    yield* pick(hand, last)
    yield* hand.on(bay)
    yield* hand.wait(300)
  },
  /** Two from two sides into a car that turns slowly. */
  *doors(hand) {
    const car = near('APC', 34, 8)
    for (const one of [near('E1', 37, 9), near('E1', 32, 9), near('E2', 34, 11)]) {
      yield* pick(hand, one)
      yield* hand.on(car)
      yield* hand.wait(20)
    }
    yield* until(() => aboard(car) > 2, 900)
  },
  /** A crate that cloaks whoever is near: men, and choppers on their pads. */
  *cloak(hand) {
    const man = near('E1', 10, 13)
    yield* pick(hand, man)
    yield* hand.on(Cell(9, 11))
    yield* until(() => man.IsCloakable, 600)
    const chopper = all('HELI', 10, 10).find((one) => one.IsCloakable) ?? fail('no chopper cloaks')
    const truck = near('TRUK', 57, 18, USSR)
    yield* until(() => chopper.Cloak === ra.CLOAKED && man.Cloak === ra.CLOAKED, 900)
    yield* pick(hand, chopper)
    yield* hand.on(truck)
    yield* pick(hand, man)
    yield* hand.on(truck)
    yield* hand.wait(3000)
  },
  /** A bridge goes while men are on it, and one under her who blows it up. */
  *bridge(hand) {
    yield* pick(hand, near('E7', 70, 32))
    yield* hand.on(Cell(75, 31))
    yield* hand.wait(30)
    for (const x of [70, 71, 72]) {
      yield* pick(hand, near('E1', x, 30))
      yield* hand.on(Cell(80, 31))
    }
    yield* pick(hand, near('E7', 3, 45))
    yield* hand.on(Cell(2, 40))
    yield* hand.wait(900)
  },
  /** Somebody nobody owns, and a ship that may not get out of the way. */
  *others(hand) {
    yield* pick(hand, near('2TNK', 24, 14))
    yield* hand.on(near('WEAP', 20, 24, ra.HOUSE_NEUTRAL), { held: [CTRL] })
    yield* over(hand, Cell(28, 17))
    yield* over(hand, Cell(28, 17), CTRL)
    yield* pick(hand, near('HELI', 4, 9))
    yield* hand.on(near('PT', 40, 90, UKRAINE))
    yield* pick(hand, near('DD', 14, 76))
    yield* hand.on(near('LST', 24, 82, USSR))
    yield* pick(hand, near('TSLA', 26, 9))
    yield* over(hand, near('2TNK', 24, 14), CTRL)
    yield* hand.wait(4000)
  },
  *mines(hand) {
    yield* pick(hand, near('MNLY', 48, 5))
    yield* hand.on(Cell(53, 5))
    yield* pick(hand, near('E1', 48, 8))
    yield* hand.on(Cell(53, 8))
    yield* hand.wait(300)
  },
  *deploy(hand) {
    const mad = near('QTNK', 48, 12)
    const tank = near('CTNK', 51, 12)
    yield* pick(hand, tank)
    yield* over(hand, tank)
    yield* hand.on(tank)
    yield* over(hand, Cell(52, 18))
    yield* over(hand, Cell(50, 14))
    yield* hand.on(Cell(50, 14))
    yield* hand.wait(20)
    yield* pick(hand, tank)
    yield* over(hand, tank)
    yield* pick(hand, mad)
    yield* hand.on(mad)
    yield* hand.wait(20)
    yield* pick(hand, mad)
    yield* over(hand, mad)
    yield* hand.on(Cell(46, 12))
    yield* hand.on(tank)
    // A yard that was sent through time and stands down before it goes back
    while (!ra.G.PlayerPtr!.SuperWeapon[ra.SPC_CHRONOSPHERE]!.Is_Ready()) yield
    const yard = near('MCV', 48, 16)
    yield* pick(hand)
    yield* hand.icon(ra.RTTI_SPECIAL, ra.SPC_CHRONOSPHERE)
    yield* hand.on(yard)
    yield* hand.wait(30)
    yield* hand.on(Cell(56, 26))
    yield* hand.wait(60)
    yield* pick(hand, yard)
    yield* hand.on(yard)
    yield* until(() => !yard.IsActive, 600)
  },
  /** He is to be sent through time, and somebody shoots him before the player has said where to. */
  *lost(hand) {
    const one = near('MNLY', 40, 14)
    yield* pick(hand, near('2TNK', 24, 14))
    yield* hand.on(one, { held: [CTRL] })
    yield* until(() => ra.G.PlayerPtr!.SuperWeapon[ra.SPC_CHRONOSPHERE]!.Is_Ready())
    yield* pick(hand)
    yield* hand.icon(ra.RTTI_SPECIAL, ra.SPC_CHRONOSPHERE)
    yield* hand.on(one)
    yield* until(() => !one.IsActive, 900)
    yield* hand.wait(100)
  },
  /** What men say. */
  *voices(hand) {
    const truck = near('TRUK', 57, 18, USSR)
    for (const type of ['MECH', 'SHOK', 'SPY', 'EINSTEIN', 'E6', 'THF', 'C1', 'E7', 'CHAN', 'GNRL', 'C3']) {
      const one = near(type, 58, 14)
      yield* pick(hand, one)
      yield* hand.on(Cell(ra.Cell_X(ra.Coord_Cell(one.Coord)), ra.Cell_Y(ra.Coord_Cell(one.Coord)) + 1))
      yield* hand.on(truck, { held: [CTRL] })
      yield* hand.key(ra.KN_S)
    }
    const smith = near('MECH', 54, 12)
    const car = near('APC', 56, 12)
    yield* pick(hand, smith)
    yield* over(hand, car, ALT)
    yield* over(hand, near('HELI', 30, 28))
    yield* hand.on(car)
    yield* hand.wait(200)
    yield* pick(hand, near('TSLA', 26, 9))
    yield* over(hand, near('2TNK', 28, 18), CTRL)
  },
  *together(hand) {
    const car = near('APC', 48, 20)
    yield* pick(hand, near('E1', 48, 22))
    yield* hand.on(car)
    yield* until(() => aboard(car) > 0, 900)
    yield* pick(hand, near('1TNK', 52, 21), car)
    yield* hand.on(car, { held: [CTRL] })
    yield* until(() => !car.IsActive, 600)
    const harvester = near('HARV', 62, 20)
    yield* pick(hand, harvester)
    yield* hand.on(Cell(64, 22))
    yield* until(() => (harvester as unknown as ra.UnitClass).Tiberium > 3, 900)
    yield* pick(hand, near('1TNK', 52, 21))
    yield* hand.on(harvester, { held: [CTRL] })
    yield* until(() => !harvester.IsActive, 1800)
  },
  /** Crates that kill whoever sets out. */
  *crates(hand) {
    for (const [type, x, y] of [['1TNK', 80, 110], ['1TNK', 84, 110], ['E1', 88, 110], ['PT', 30, 90]] as const) {
      yield* pick(hand, near(type, x, y))
      yield* hand.on(Cell(x, y - 4))
      yield* hand.wait(100)
    }
  },
}

/** STATION=landing,pads: which of them, or all. Each has the whole mission to itself in a run of its own. */
export default function* play(hand: Hand): Generator<void> {
  yield* until(() => ra.Frame > 700, 9999)
  for (const name of process.env.STATION?.split(',') ?? Object.keys(STATIONS)) {
    try {
      yield* STATIONS[name]!(hand)
    } catch (error) {
      console.error(ra.Frame, name, String(error)) // the rest goes on
    }
  }
}

// Orders that no mouse gives: two choppers of a computer are to guard, one from its pad and one from the bare ground, onto which it sinks just then
const orders = `# SCG87EA -seed 1 -difficulty 1 -ticks 1500
2 MEGAMISSION AIRCRAFT:4 ${ra.MISSION_GUARD_AREA} 0 0
2 MEGAMISSION AIRCRAFT:5 ${ra.MISSION_MOVE} 0 CELL:${Cell(119, 12)}
420 MEGAMISSION AIRCRAFT:5 ${ra.MISSION_GUARD_AREA} 0 0
`
Write(import.meta.filename, mission, orders)
if (import.meta.filename === process.argv[1]) Write_Shapes(process.argv[2]!)
