// A made-up mission with units of the expansions. The iron curtain protects a demolition truck only for a moment, and one that the chronosphere takes blows itself
// up. A chrono tank takes itself away, and a carrier and a missile submarine sink. The yard of the second side hangs over the corner of the map, so men who come
// to guard it are sent to a place that is not there. The third side has, with the rules `small`, as many helicopters as it may.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write } from '../made.ts'
import { RULES, Write_Shapes } from './expansions.ts'

const [ME, FOE, OTHER] = ['USSR', 'Greece', 'Germany']
const building = (house: string, type: string, x: number, y: number): string => `${house},${type},256,${Cell(x, y)},0,None,1,0`
const thing = (type: string, x: number, y: number): string => `${ME},${type},256,${Cell(x, y)},64,Sleep,None`

const play = `# SCG97EA -seed 1 -difficulty 1 -ticks 1200
150 SPECIAL_PLACE ${ra.SPC_IRON_CURTAIN} ${Cell(6, 7)} 0 0
160 SPECIAL_PLACE ${ra.SPC_CHRONOSPHERE} ${Cell(6, 10)} 0 0
170 SPECIAL_PLACE ${ra.SPC_CHRONO2} ${Cell(10, 14)} 0 0
300 MEGAMISSION UNIT:2 ${ra.MISSION_UNLOAD} 0 0
360 SPECIAL_PLACE ${ra.SPC_CHRONO2} ${Cell(20, 25)} 0 0
1100 DESTRUCT
`

Write(import.meta.filename, {
  ground: (x, y) => (x >= 30 && x < 45 && y >= 5 && y < 20 ? [1, 0] : null),
  sections: {
    ...RULES,
    Aftermath: { ...RULES.Aftermath, ChronoTankDuration: '.2' },
    Basic: { Name: 'Trucks', Player: ME, Percent: 0, Theme: 'No theme', CarryOverMoney: 0 },
    Map: { X: 1, Y: 1, Width: 62, Height: 62, Theater: 'TEMPERATE' },
    [ME]: { TechLevel: 15, Allies: ME },
    [FOE]: { TechLevel: 15, IQ: 5, Allies: FOE },
    [OTHER]: { TechLevel: 15, IQ: 5, Allies: OTHER },
    Recharge: { Chrono: '.1', IronCurtain: '.1' },
    STRUCTURES: [
      building(ME, 'FACT', 3, 3), building(ME, 'APWR', 7, 3), building(ME, 'APWR', 11, 3), building(ME, 'PDOX', 4, 8), building(ME, 'IRON', 7, 8),
      building(FOE, 'FACT', 62, 62), building(OTHER, 'HPAD', 40, 40), building(OTHER, 'HPAD', 43, 40), building(OTHER, 'HPAD', 46, 40),
    ],
    UNITS: [thing('DTRK', 6, 7), thing('DTRK', 6, 10), thing('CTNK', 14, 12)],
    SHIPS: [thing('CARR', 34, 10), thing('MSUB', 38, 14)],
    Waypoints: { 0: Cell(62, 62) },
    TeamTypes: { men: '1,0,7,0,0,0,-1,1,E1:5,0' },
    Trigs: Object.fromEntries([1, 2, 3, 4].map((i) => [`out${i}`, `0,1,0,0,13,-1,${i},0,-1,-1,7,0,-1,-1,0,-1,-1,-1`])),
  },
}, play)
if (import.meta.filename === process.argv[1]) Write_Shapes(process.argv[2]!)
