// A made-up mission with rules of its own: helicopters cost extra, riflemen nothing, air defence needs power and there is none, and a third side has more power
// than it can sell. Men come out of buildings that make none, and a crate heals a tank on the repair bay. At its end the player gives up, with a tank and a
// building that nothing can harm.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write, type Mission } from '../made.ts'

const [ME, FOE, OTHER] = ['USSR', 'Greece', 'Germany']
/** A trigger that springs once, some tenths of a minute from the start. */
const at = (tenths: number, action: string): string => `0,2,0,0,13,-1,${tenths},0,-1,-1,${action},0,-1,-1,-1`
const WHERE = [4, 13, 31, 36, 40, 44]
const building = (house: string, type: string, x: number, y: number): string => `${house},${type},256,${Cell(x, y)},0,None,1,0`
const unit = (house: string, type: string, x: number, y: number, mission = 'Sleep', health = 256): string => `${house},${type},${health},${Cell(x, y)},64,${mission},None`

const mission: Mission = {
  overlay: (x, y) => (x === 25 && y === 14 ? ra.OVERLAY_WOOD_CRATE : -1),
  sections: {
    Basic: { Name: 'Other rules', Player: ME, Percent: 0, Theme: 'No theme', CarryOverMoney: 0 },
    Map: { X: 1, Y: 1, Width: 62, Height: 62, Theater: 'TEMPERATE' },
    [ME]: { Credits: 200, TechLevel: 15, Allies: ME },
    [FOE]: { Credits: 200, TechLevel: 15, IQ: 4, Allies: FOE },
    [OTHER]: { Credits: 200, TechLevel: 10, IQ: 5, Allies: `${FOE},${OTHER}` },
    General: { SeparateAircraft: 'yes', BuildSpeed: '.05', BuildupTime: '.03', WoodCrate: 'HealBase' },
    Recharge: { IronCurtain: '.1', Nuke: '.3' },
    E1: { Cost: 0 },
    JEEP: { Primary: 'RedEye' },
    SAM: { Powered: 'yes' },
    SILO: { Bib: 'yes' },
    BIO: { Power: 1000 },
    STRUCTURES: [
      building(ME, 'FACT', 3, 3), building(ME, 'APWR', 8, 3), building(ME, 'APWR', 12, 3), building(ME, 'APWR', 16, 3), building(ME, 'IRON', 5, 8),
      building(ME, 'HPAD', 2, 9), building(ME, 'POWR', 8, 10), building(ME, 'SILO', 12, 10),
      building(ME, 'PROC', 30, 3), building(ME, 'WEAP', 35, 3), building(ME, 'KENN', 40, 3), building(ME, 'SILO', 44, 3), building(ME, 'FIX', 18, 10),
      building(FOE, 'SAM', 30, 30), building(FOE, 'HPAD', 50, 50), building(FOE, 'DOME', 54, 50),
      building(OTHER, 'MSLO', 11, 50), building(OTHER, 'BIO', 3, 50), building(OTHER, 'TENT', 7, 50),
    ],
    UNITS: [unit(ME, '3TNK', 7, 7), unit(ME, 'JEEP', 30, 56), unit(ME, 'JEEP', 34, 56), unit(ME, 'TRUK', 38, 56), unit(ME, '1TNK', 18, 15, 'Sleep', 60), unit(ME, 'JEEP', 24, 14)],
    Waypoints: Object.fromEntries(WHERE.map((x, i) => [i, Cell(x, 4)])),
    TeamTypes: Object.fromEntries(WHERE.map((_, i) => [`men${i}`, `2,0,7,0,0,${i},-1,1,E1:3,0`])),
    // Men who come out of a building, whatever it is
    Trigs: { prod: at(1, '3,-1,-1,1'), ...Object.fromEntries(WHERE.map((_, i) => [`out${i}`, at(5 + i, `7,${i},-1,-1`)])) },
  },
}

/** What the player does. */
const play = `# SCG96EA -seed 1 -difficulty 1 -ticks 3000
10 PRODUCE ${ra.RTTI_AIRCRAFTTYPE} ${ra.AIRCRAFT_HIND}
20 SELL BUILDING:6
30 MEGAMISSION UNIT:4 ${ra.MISSION_ENTER} 0 BUILDING:12
250 MEGAMISSION UNIT:5 ${ra.MISSION_MOVE} 0 CELL:${Cell(25, 14)}
400 MEGAMISSION AIRCRAFT:0 ${ra.MISSION_MOVE} 0 CELL:${Cell(33, 33)}
2700 SPECIAL_PLACE ${ra.SPC_IRON_CURTAIN} ${Cell(7, 7)} 0 0
2850 SPECIAL_PLACE ${ra.SPC_IRON_CURTAIN} ${Cell(9, 4)} 0 0
2900 DESTRUCT
`

Write(import.meta.filename, mission, play)
