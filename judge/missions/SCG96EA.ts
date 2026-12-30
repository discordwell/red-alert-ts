// A made-up mission with rules of its own: helicopters cost extra, riflemen nothing, air defence needs power and there is none. At its end the player
// gives up, with a tank and a building that nothing can harm.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write, type Mission } from '../made.ts'

const [ME, FOE] = ['USSR', 'Greece']
const NONE = '0,-1,-1'
const building = (house: string, type: string, x: number, y: number): string => `${house},${type},256,${Cell(x, y)},0,None,1,0`
const unit = (house: string, type: string, x: number, y: number, mission = 'Sleep'): string => `${house},${type},256,${Cell(x, y)},64,${mission},None`

const mission: Mission = {
  sections: {
    Basic: { Name: 'Other rules', Player: ME, Percent: 0, Theme: 'No theme', CarryOverMoney: 0 },
    Map: { X: 1, Y: 1, Width: 62, Height: 62, Theater: 'TEMPERATE' },
    [ME]: { Credits: 200, TechLevel: 15, Allies: ME },
    [FOE]: { Credits: 200, TechLevel: 15, IQ: 4, Allies: FOE },
    General: { SeparateAircraft: 'yes', BuildSpeed: '.05', BuildupTime: '.03' },
    Recharge: { IronCurtain: '.1' },
    E1: { Cost: 0 },
    JEEP: { Primary: 'RedEye' },
    SAM: { Powered: 'yes' },
    SILO: { Bib: 'yes' },
    STRUCTURES: [
      building(ME, 'FACT', 3, 3), building(ME, 'APWR', 8, 3), building(ME, 'APWR', 12, 3), building(ME, 'APWR', 16, 3), building(ME, 'IRON', 5, 8),
      building(ME, 'HPAD', 2, 9), building(ME, 'POWR', 8, 10), building(ME, 'SILO', 12, 10),
      building(FOE, 'SAM', 30, 30), building(FOE, 'HPAD', 50, 50), building(FOE, 'DOME', 54, 50), building(FOE, 'MSLO', 58, 50),
    ],
    UNITS: [unit(ME, '3TNK', 7, 7), unit(ME, 'JEEP', 30, 56), unit(ME, 'JEEP', 34, 56), unit(ME, 'TRUK', 38, 56)],
    Trigs: { prod: `0,2,0,0,13,-1,1,${NONE},3,-1,-1,1,0,-1,-1,-1` },
  },
}

/** What the player does. */
const play = `# SCG96EA -seed 1 -difficulty 1 -ticks 3000
10 PRODUCE ${ra.RTTI_AIRCRAFTTYPE} ${ra.AIRCRAFT_HIND}
20 SELL BUILDING:6
400 MEGAMISSION AIRCRAFT:0 ${ra.MISSION_MOVE} 0 CELL:${Cell(33, 33)}
2700 SPECIAL_PLACE ${ra.SPC_IRON_CURTAIN} ${Cell(7, 7)} 0 0
2850 SPECIAL_PLACE ${ra.SPC_IRON_CURTAIN} ${Cell(9, 4)} 0 0
2900 DESTRUCT
`

Write(import.meta.filename, mission, play)
