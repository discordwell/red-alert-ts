// A made-up mission of houses and buildings: spies, engineers, C4 and yards that pack up on one side, and eight computers with a base of their own.
// Beside it stands its play: node judge/missions/SCG95EA.ts ../made && RA_DATA=../made node judge/run.ts ../made/SCG95EA.txt

import * as ra from '../../src/engine/all.ts'
import { Cell, Write, type Mission } from '../made.ts'

const { MISSION_ATTACK, MISSION_CAPTURE, MISSION_ENTER, MISSION_MOVE, MISSION_SABOTAGE } = ra
const NONE = '0,-1,-1'
const NOTHING = '0,-1,-1,-1'
/** A trigger that springs once, some tenths of a minute from the start. */
const at = (tenths: number, action: string): string => `0,2,0,0,13,-1,${tenths},${NONE},${action},${NOTHING}`

/** The objects of a section in the order in which they get their numbers, some with a name for the play. */
class Objects {
  readonly lines: string[] = []
  readonly names: Record<string, string> = {}
  private readonly kind: string
  constructor(kind: string) {
    this.kind = kind
  }
  add(line: string, name?: string): void {
    if (name !== undefined) this.names[name] = `${this.kind}:${this.lines.length}`
    this.lines.push(line)
  }
}
const [structures, units, ships, infantry] = ['BUILDING', 'UNIT', 'VESSEL', 'INFANTRY'].map((kind) => new Objects(kind)) as [Objects, Objects, Objects, Objects]
const building = (house: string, type: string, x: number, y: number, name?: string, health = 256, rebuild = 0): void =>
  structures.add(`${house},${type},${health},${Cell(x, y)},0,None,1,${rebuild}`, name)
const unit = (house: string, type: string, x: number, y: number, name?: string, mission = 'Sleep', health = 256): void =>
  units.add(`${house},${type},${health},${Cell(x, y)},64,${mission},None`, name)
const ship = (house: string, type: string, x: number, y: number, name?: string, mission = 'Sleep', health = 256): void =>
  ships.add(`${house},${type},${health},${Cell(x, y)},64,${mission},None`, name)
const man = (house: string, type: string, x: number, y: number, name?: string, mission = 'Sleep', health = 256): void =>
  infantry.add(`${house},${type},${health},${Cell(x, y)},0,${mission},64,None`, name)

const orders: [tick: number, order: string][] = []
const order = (tick: number, type: string, ...words: (string | number)[]): void => void orders.push([tick, [type, ...words].join(' ')])
/** What an object has to do: with a target, or going somewhere. */
const send = (tick: number, whom: string, mission: number, target: string | number, to: string | number = 0): void => order(tick, 'MEGAMISSION', whom, mission, target, to)
const cell = (x: number, y: number): string => `CELL:${Cell(x, y)}`

const [ME, FOE] = ['Greece', 'USSR']

// The player's base, with a yard that packs up
building(ME, 'FACT', 6, 6, 'yard')
building(ME, 'FACT', 14, 6, 'yard2', 150)
building(ME, 'APWR', 20, 6), building(ME, 'APWR', 24, 6), building(ME, 'APWR', 28, 6)
building(ME, 'PDOX', 32, 6, 'chronosphere')
building(ME, 'SILO', 36, 6, 'silo'), building(ME, 'KENN', 38, 6, 'kennel'), building(ME, 'SILO', 40, 6, 'silo2'), building(ME, 'KENN', 42, 6, 'kennel2')
building(ME, 'HPAD', 20, 12, 'pad'), building(ME, 'FIX', 26, 12, 'bay')
order(5, 'SUSPEND', ra.RTTI_BUILDINGTYPE) // what he does not build
order(20, 'ARCHIVE', structures.names.yard!, cell(12, 14))
order(21, 'SELL', structures.names.yard!)
// The other one too, when others have filled the place that rules.ts leaves for vehicles
order(1890, 'ARCHIVE', structures.names.yard2!, cell(12, 14))
order(1891, 'SELL', structures.names.yard2!)
order(30, 'SELL', structures.names.silo!)
order(30, 'SELL', structures.names.kennel!)
order(40, 'SELL', structures.names.silo2!)
order(40, 'SELL', structures.names.kennel2!)
man(ME, 'E1', 30, 16, 'victim')
unit(ME, 'JEEP', 34, 16, 'traveller')
order(150, 'SPECIAL_PLACE', ra.SPC_CHRONOSPHERE, Cell(30, 16), 0, 0)
order(160, 'SPECIAL_PLACE', ra.SPC_CHRONO2, Cell(30, 20), 0, 0)
order(450, 'SPECIAL_PLACE', ra.SPC_CHRONOSPHERE, Cell(34, 16), 0, 0)
order(460, 'SELL', structures.names.chronosphere!)
// A harvester without ore, at the bay
unit(ME, 'HARV', 24, 18, 'harvester', 'Harvest', 100)
send(300, units.names.harvester!, MISSION_ENTER, 0, structures.names.bay!)

// The other side
building(FOE, 'APWR', 60, 6), building(FOE, 'APWR', 64, 6), building(FOE, 'APWR', 68, 6), building(FOE, 'POWR', 72, 6, 'power')
building(FOE, 'DOME', 60, 12, 'dome', 50), building(FOE, 'DOME', 64, 12, 'dome2', 50), building(FOE, 'BARR', 68, 12, 'barracks', 50)
building(FOE, 'GAP', 72, 12, 'gap', 50), building(FOE, 'HPAD', 76, 12, 'foepad', 40), building(FOE, 'FACF', 85, 12, 'fake', 50)
building(FOE, 'PROC', 60, 20, 'refinery', 40), building(FOE, 'FIX', 66, 20, 'foebay')
building(FOE, 'SAM', 84, 34), building(FOE, 'GUN', 110, 20, 'gun')
unit(FOE, 'HARV', 72, 20, 'foeharvester', 'Harvest', 100)
send(300, units.names.foeharvester!, MISSION_ENTER, 0, structures.names.foebay!)
const spies = ['power', 'dome', 'dome2', 'barracks']
spies.forEach((where, i) => {
  man(ME, 'SPY', [72, 60, 64, 68][i]!, [9, 15, 15, 15][i]!, `spy${i}`)
  send(10, infantry.names[`spy${i}`]!, MISSION_CAPTURE, 0, structures.names[where]!)
})
order(200, 'SELECT', structures.names.barracks!)
order(201, 'SELECT', structures.names.power!)
;['dome', 'gap', 'foepad', 'fake', 'barracks'].forEach((where, i) => {
  man(ME, 'E6', [60, 72, 76, 85, 68][i]!, [17, 17, 14, 17, 17][i]!, `engineer${i}`)
  send({ foepad: 2, barracks: 500 }[where] ?? 260, infantry.names[`engineer${i}`]!, MISSION_CAPTURE, 0, structures.names[where]!)
})
man(FOE, 'E6', 71, 17, 'revenge')
send(900, infantry.names.revenge!, MISSION_CAPTURE, 0, structures.names.barracks!)
for (let i = 0; i < 4; i++) {
  unit(ME, '4TNK', 62 + i, 27, `tank${i}`)
  send(150, units.names[`tank${i}`]!, MISSION_ATTACK, structures.names.refinery!)
  send(500, units.names[`tank${i}`]!, MISSION_ATTACK, structures.names.dome2!)
}
man(ME, 'E7', 60, 24, 'tanya')
send(10, infantry.names.tanya!, MISSION_SABOTAGE, 0, structures.names.refinery!)
unit(ME, 'MRJ', 82, 40)
send(300, 'AIRCRAFT:0', MISSION_MOVE, 0, cell(80, 36))
// A crate that hides a gun
unit(ME, '1TNK', 111, 28, 'scout'), unit(ME, '1TNK', 111, 32, 'scout2')
send(20, units.names.scout!, MISSION_MOVE, 0, cell(110, 22))
send(900, units.names.scout2!, MISSION_MOVE, 0, cell(110, 23))

// Somebody sells what is about to blow up
building('Turkey', 'WEAP', 100, 6, 'blast'), building('Turkey', 'POWR', 104, 6)
man(ME, 'E7', 101, 11, 'tanya2')
send(10, infantry.names.tanya2!, MISSION_SABOTAGE, 0, structures.names.blast!)

// The harbours
building(ME, 'SYRD', 8, 108, 'harbour'), building(ME, 'SYRD', 20, 108, 'harbour2', 60)
building(FOE, 'SPEN', 60, 102, 'pen', 60), building(ME, 'SPEF', 72, 104, 'fakepen')
ship(ME, 'DD', 4, 104, 'destroyer', 'Sleep', 60), ship(ME, 'DD', 16, 104, 'destroyer2', 'Sleep', 60)
ship(ME, 'CA', 30, 116, 'cruiser'), ship(FOE, 'CA', 78, 110, undefined, 'Hunt')
send(10, ships.names.destroyer!, MISSION_MOVE, 0, structures.names.harbour!), send(10, ships.names.destroyer2!, MISSION_MOVE, 0, structures.names.harbour2!)
order(300, 'SELL', structures.names.harbour!)
send(300, ships.names.cruiser!, MISSION_ATTACK, structures.names.harbour2!)
man(ME, 'SPY', 61, 99, 'spy9')
send(10, infantry.names.spy9!, MISSION_CAPTURE, 0, structures.names.pen!)
send(600, ships.names.cruiser!, MISSION_ATTACK, structures.names.pen!)

// Two computers at war with each other and with nobody else
for (const [house, x] of [['England', 6], ['Germany', 40]] as const) {
  building(house, 'FACT', x, 50), building(house, 'POWR', x + 4, 50), building(house, 'POWR', x + 7, 50), building(house, 'TENT', x + 10, 50), building(house, 'PROC', x + 4, 56)
  unit(house, '2TNK', x + 2, 60, undefined, 'Guard'), man(house, 'E1', x + 4, 60, undefined, 'Guard'), man(house, 'E3', x + 5, 60, undefined, 'Area Guard')
}
// One that gives up, with a base and helicopters in a team
building('France', 'FACT', 80, 50), building('France', 'POWR', 84, 50), building('France', 'HPAD', 87, 50), building('France', 'HPAD', 90, 50), building('France', 'DOME', 80, 56)
building('France', 'POWR', 84, 56), building('France', 'PROC', 88, 56)
// One at each edge of the map, and one whose barracks should have dogs
building('Ukraine', 'HPAD', 60, 1), building('Spain', 'HPAD', 60, 124), building('BadGuy', 'HPAD', 1, 70), building('GoodGuy', 'HPAD', 125, 70)
for (let i = 0; i < 8; i++) {
  building('Ukraine', 'KENN', 63 + i, 1), building('Spain', 'KENN', 63 + i, 126), building('BadGuy', 'KENN', 1, 73 + i), building('GoodGuy', 'KENN', 126, 73 + i)
  man('Ukraine', 'E1', 62 + i, 4, undefined, 'Area Guard'), man('Spain', 'E1', 62 + i, 122, undefined, 'Area Guard')
  man('BadGuy', 'E1', 4, 72 + i, undefined, 'Area Guard'), man('GoodGuy', 'E1', 122, 72 + i, undefined, 'Area Guard')
}
building('Turkey', 'BARR', 104, 50), building('Turkey', 'KENN', 108, 50)

// Walls of every kind: built, and sold again
;[ra.STRUCT_SANDBAG_WALL, ra.STRUCT_CYCLONE_WALL, ra.STRUCT_BRICK_WALL, ra.STRUCT_BARBWIRE_WALL, ra.STRUCT_WOOD_WALL, ra.STRUCT_FENCE].forEach((type, i) => {
  order(1000 + 150 * i, 'PRODUCE', ra.RTTI_BUILDINGTYPE, type)
  order(1130 + 150 * i, 'PLACE', ra.RTTI_BUILDINGTYPE, Cell(20 + i, 17))
  order(2000 + i, 'SELLCELL', Cell(20 + i, 17))
})
// What no house has, and what stands beside the map: it leaves its number to the next one, so it comes last
building(ME, 'POWR', 0, 60), building(ME, 'NONE', 50, 30), building('Nobody', 'POWR', 50, 30)

/** Who is at peace with everybody but these. The file cannot name the houses of a skirmish, which are there too. */
const but = (...enemies: string[]): string => [...['Spain', 'Greece', 'England', 'Germany', 'France', 'Turkey', 'GoodGuy'].filter((house) => !enemies.includes(house)), 'Soviet', 'Special'].join()

const mission: Mission = {
  overlay: (x, y) => (x === 110 && y === 22 ? ra.OVERLAY_STEEL_CRATE : -1),
  ground: (_x, y) => (y >= 102 ? [ra.TEMPLATE_WATER, 0] : null),
  sections: {
    Basic: { Name: 'Houses', Player: ME, Percent: 0, Theme: 'No theme', CarryOverMoney: 0 },
    Map: { X: 1, Y: 1, Width: 126, Height: 126, Theater: 'TEMPERATE' },
    [ME]: { Credits: 200, TechLevel: 15, Allies: ME },
    [FOE]: { Credits: 200, TechLevel: 15, Allies: FOE },
    England: { Credits: 200, TechLevel: 15, IQ: 5, Allies: but('Germany') },
    Germany: { Credits: 200, TechLevel: 15, IQ: 5, MaxBuilding: 1, MaxUnit: 1, MaxInfantry: 1, MaxVessel: 1, Allies: but('England') },
    France: { Credits: 200, TechLevel: 15, IQ: 5, Allies: but() },
    Ukraine: { Credits: 200, TechLevel: 15, IQ: 5, Allies: 'Ukraine' },
    Spain: { Credits: 200, TechLevel: 15, IQ: 5, MaxVessel: 0, Allies: but() },
    BadGuy: { Credits: 200, TechLevel: 15, IQ: 5, Allies: but() },
    GoodGuy: { Credits: 200, TechLevel: 15, IQ: 5, Allies: but() },
    Turkey: { Credits: 200, TechLevel: 15, IQ: 9, Allies: 'Turkey' },
    General: { MCVUndeploy: 'yes', C4Delay: '.3', BuildSpeed: '.05', BuildupTime: '.03', ChronoTechLevel: 1, SilverCrate: 'Cloak', BaseDefenseDelay: '.05' },
    IQ: { GuardArea: 1 },
    Recharge: { Chrono: '.1' },
    AI: { AttackInterval: '.2', AttackDelay: '.1', AutocreateTime: 1 },
    SILO: { Crewed: 'yes', Cost: 1000 },
    KENN: { Crewed: 'yes', Cost: 900 },
    GUN: { Cloakable: 'yes' },
    ...Object.fromEntries(['CYCL', 'BARB', 'WOOD'].map((wall) => [wall, { TechLevel: 1, Cost: 25, Owner: 'allies,soviet' }])),
    C10: { Armor: 'paper' },
    JEEP: { Primary: 'RedEye' },
    Mandible: { Warhead: 'none' },
    Super: { Verses: '100%,90%' },
    TeamTypes: { dog1: '7,24,7,0,0,-1,-1,1,DOG:5,0', heli: '6,24,7,0,1,-1,-1,1,HELI:2,1,5:100' },
    Trigs: {
      // A computer chooses an enemy only when every house that is not its ally has begun, those of a skirmish too
      ...Object.fromEntries(Array.from({ length: 20 }, (_, house) => [`all${house}`, at(1, `3,-1,-1,${house}`)])),
      prod: at(1, '3,-1,-1,7'), sell: at(2, '9,-1,-1,7'), heli: at(3, '4,1,-1,-1'), fire: at(30, '9,-1,-1,6'),
    },
    STRUCTURES: structures.lines,
    UNITS: units.lines,
    SHIPS: ships.lines,
    INFANTRY: infantry.lines,
  },
}

orders.sort(([a], [b]) => a - b)
const play = `# SCG95EA -seed 1 -difficulty 1 -ticks 6000\n${orders.map(([tick, what]) => `${tick} ${what}\n`).join('')}`
Write(import.meta.filename, mission, play)
