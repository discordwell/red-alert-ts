// A made-up mission of what only a mission's file can bring about: a yard that stands in water and packs up, which leaves no room for its vehicle, a building that
// takes room for ore away, a wide one with a yard in front, and more kinds of buildings to build than the sidebar has places for. The player also has an atom
// bomb for once: when it is dropped, the sidebar shows it for one more tick.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write } from '../made.ts'

const [ME, FOE] = ['USSR', 'Greece']
const building = (house: string, type: string, x: number, y: number, health = 256): string => `${house},${type},${health},${Cell(x, y)},0,None,1,0`
const ALL = [
  ...'ATEK IRON WEAP PDOX PBOX HBOX DOME GAP GUN AGUN FTUR FACT PROC SILO HPAD SAM AFLD POWR APWR STEK HOSP BARR TENT KENN FIX BIO MISS SYRD SPEN MSLO FCOM TSLA'.split(' '),
  ...'WEAF FACF SYRF SPEF DOMF SBAG CYCL BRIK BARB'.split(' '), ...Array.from({ length: 37 }, (_, i) => `V${String(i + 1).padStart(2, '0')}`),
]

const play = `# SCG79EA -seed 1 -difficulty 1 -ticks 1000
20 ARCHIVE BUILDING:0 CELL:${Cell(20, 20)}
21 SELL BUILDING:0
200 MEGAMISSION INFANTRY:0 ${ra.MISSION_CAPTURE} 0 BUILDING:1
600 SPECIAL_PLACE ${ra.SPC_NUCLEAR_BOMB} ${Cell(40, 40)} 0 0
`

Write(import.meta.filename, {
  ground: (x, y) => (x >= 4 && x < 9 && y >= 4 && y < 9 ? [1, 0] : null),
  sections: {
    Basic: { Name: 'Extremes', Player: ME, Percent: 0, Theme: 'No theme', CarryOverMoney: 0, FillSilos: 'yes' },
    Map: { X: 1, Y: 1, Width: 62, Height: 62, Theater: 'TEMPERATE' },
    [ME]: { Credits: 20, TechLevel: 15, Allies: ME },
    [FOE]: { Credits: 20, TechLevel: 15, Allies: FOE },
    General: { MCVUndeploy: 'yes', BuildupTime: '.03' },
    Recharge: { Nuke: '.1' },
    ...Object.fromEntries(ALL.map((name) => [name, { TechLevel: 1, Owner: 'soviet', Prerequisite: 'none', ...(name === 'V37' && { Bib: 'yes' }), ...(name === 'BIO' && { Storage: -5000, Capturable: 'yes' }) }])),
    STRUCTURES: [
      building(ME, 'FACT', 5, 5), building(FOE, 'BIO', 12, 12, 50), building(ME, 'APWR', 14, 5), building(ME, 'SILO', 18, 5), building(ME, 'SILO', 19, 5), building(ME, 'FACT', 22, 5),
      building(FOE, 'V37', 20, 28),
    ],
    UNITS: [`${ME},JEEP,256,${Cell(18, 8)},64,Guard,None`, `${ME},JEEP,256,${Cell(10, 7)},64,Guard,None`],
    INFANTRY: [`${ME},E6,256,${Cell(12, 16)},0,Sleep,0,None`],
    Trigs: { nuke: `0,2,0,0,13,-1,3,0,-1,-1,${ra.TACTION_1_SPECIAL},-1,-1,${ra.SPC_NUCLEAR_BOMB},0,-1,-1,-1` },
  },
}, play)
