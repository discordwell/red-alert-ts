// A made-up mission to look at, with judge/picture.ts: buildings that are nearly gone, a coil that charges, a pill box in disguise, silos that fill, a clock that
// counts down past every minute that is announced, and in the middle of it all a jeep that draws the fire.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write } from '../made.ts'

const [ME, FOE] = ['USSR', 'Greece']
const building = (house: string, type: string, x: number, y: number, health = 256): string => `${house},${type},${health},${Cell(x, y)},0,None,1,0`
const [NONE] = ['0,-1,-1']
/** The clock is set a tenth above each number of minutes, one after the other, and everything is seen. */
const minutes = [1, 2, 3, 4, 5, 10, 20, 30, 40]
const clock = Object.fromEntries(minutes.map((minute, i) => [`t${i}`, `0,2,0,1,13,-1,${1 + 2 * i},${NONE},${ra.TACTION_SET_TIMER},-1,-1,${10 * minute + 1},${ra.TACTION_REVEAL_ALL},-1,-1,-1`]))

const play = `# SCG99EA -seed 1 -difficulty 1 -ticks 1800
20 SELECT BUILDING:3
30 SELECT BUILDING:4
50 PRODUCE ${ra.RTTI_BUILDINGTYPE} ${ra.STRUCT_WEAP}
200 SELL BUILDING:4
210 SELECT BUILDING:3
300 MEGAMISSION UNIT:0 ${ra.MISSION_MOVE} 0 CELL:${Cell(20, 12)}
`

Write(import.meta.filename, {
  sections: {
    Basic: { Name: 'Gallery', Player: ME, Percent: 0, Theme: 'No theme', CarryOverMoney: 0, FillSilos: 'yes' },
    Map: { X: 1, Y: 1, Width: 62, Height: 62, Theater: 'TEMPERATE' },
    [ME]: { Credits: 20, TechLevel: 15, Allies: ME },
    [FOE]: { Credits: 20, TechLevel: 15, Allies: FOE },
    General: { BuildupTime: '.1' },
    JEEP: { Strength: 2000 },
    Waypoints: { 98: Cell(14, 9) },
    STRUCTURES: [
      building(ME, 'FACT', 5, 5, 100), building(ME, 'APWR', 9, 5, 100), building(ME, 'SAM', 13, 5, 100), building(ME, 'SILO', 16, 5, 100), building(ME, 'SILO', 17, 5), building(ME, 'SILO', 18, 5),
      building(ME, 'GUN', 13, 7, 100), building(ME, 'AGUN', 15, 7, 100), building(ME, 'WEAP', 5, 9, 100), building(ME, 'WEAF', 9, 10, 100), building(ME, 'TSLA', 13, 10, 100), building(ME, 'HBOX', 15, 10),
      building(FOE, 'HBOX', 21, 7), building(FOE, 'TSLA', 22, 13), building(FOE, 'APWR', 30, 12), building(FOE, 'APWR', 34, 12), building(FOE, 'GUN', 22, 9, 100), building(FOE, 'SAM', 21, 5, 100),
    ],
    UNITS: [`${ME},JEEP,256,${Cell(17, 12)},64,Guard,None`],
    Trigs: clock,
  },
}, play)
