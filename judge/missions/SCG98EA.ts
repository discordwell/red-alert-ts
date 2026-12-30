// A made-up mission of one moment: an engineer takes an airfield just when a plane has landed on it, a little beside its place. Nothing else moves, so that he comes in time.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write } from '../made.ts'

const play = `# SCG98EA -seed 1 -difficulty 1 -ticks 1000
100 MEGAMISSION AIRCRAFT:0 ${ra.MISSION_ENTER} 0 BUILDING:0
389 MEGAMISSION INFANTRY:0 ${ra.MISSION_CAPTURE} 0 BUILDING:0
`

Write(import.meta.filename, {
  sections: {
    Basic: { Name: 'In time', Player: 'Greece', Percent: 0, Theme: 'No theme', CarryOverMoney: 0 },
    Map: { X: 1, Y: 1, Width: 62, Height: 62, Theater: 'TEMPERATE' },
    Greece: { TechLevel: 15, Allies: 'Greece' },
    USSR: { TechLevel: 15, Allies: 'USSR' },
    STRUCTURES: [`USSR,AFLD,50,${Cell(14, 26)},0,None,1,0`],
    INFANTRY: [`Greece,E6,256,${Cell(15, 31)},0,Sleep,0,None`],
    TeamTypes: { yak: '2,0,7,0,0,-1,-1,1,YAK:1,1,5:100' },
    Trigs: { yak: '0,2,0,0,13,-1,1,0,-1,-1,7,0,-1,-1,0,-1,-1,-1' },
  },
}, play)
