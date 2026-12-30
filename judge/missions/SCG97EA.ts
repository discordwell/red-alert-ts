// A made-up mission with demolition trucks of the expansion: the iron curtain protects one only for a moment, and one that the chronosphere takes blows itself up.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write } from '../made.ts'
import { RULES, Write_Shapes } from './expansions.ts'

const ME = 'USSR'
const building = (type: string, x: number, y: number): string => `${ME},${type},256,${Cell(x, y)},0,None,1,0`
const truck = (x: number, y: number): string => `${ME},DTRK,256,${Cell(x, y)},64,Sleep,None`

const play = `# SCG97EA -seed 1 -difficulty 1 -ticks 600
150 SPECIAL_PLACE ${ra.SPC_IRON_CURTAIN} ${Cell(6, 7)} 0 0
160 SPECIAL_PLACE ${ra.SPC_CHRONOSPHERE} ${Cell(6, 10)} 0 0
170 SPECIAL_PLACE ${ra.SPC_CHRONO2} ${Cell(10, 14)} 0 0
`

Write(import.meta.filename, {
  sections: {
    ...RULES,
    Basic: { Name: 'Trucks', Player: ME, Percent: 0, Theme: 'No theme', CarryOverMoney: 0 },
    Map: { X: 1, Y: 1, Width: 62, Height: 62, Theater: 'TEMPERATE' },
    [ME]: { TechLevel: 15, Allies: ME },
    Recharge: { Chrono: '.1', IronCurtain: '.1' },
    STRUCTURES: [building('FACT', 3, 3), building('APWR', 7, 3), building('APWR', 11, 3), building('PDOX', 4, 8), building('IRON', 7, 8)],
    UNITS: [truck(6, 7), truck(6, 10)],
  },
}, play)
if (import.meta.filename === process.argv[1]) Write_Shapes(process.argv[2]!)
