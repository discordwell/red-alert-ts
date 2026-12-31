// A made-up map for a skirmish in which the flag is to be captured (rules.ts flags): a tank that cloaks takes the flag of a computer from its home to its own, and that
// house is lost.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write } from '../made.ts'

const move = (whom: string, x: number, y: number): string => `MEGAMISSION ${whom} ${ra.MISSION_MOVE} 0 CELL:${Cell(x, y)}\n`
const play = `# SCM85EA -seed 1 -difficulty 1 -skirmish "2 0 10000 1 6 2 0 1 10 0" -ticks 3000
10 ${move('UNIT:0', 23, 25)}300 MEGAMISSION UNIT:0 ${ra.MISSION_UNLOAD} 0 0
600 ${move('UNIT:1', 13, 13)}1500 ${move('UNIT:1', 24, 27)}`

Write(import.meta.filename, {
  sections: {
    Basic: { Name: 'Home with it', Official: 'no' },
    Map: { X: 1, Y: 1, Width: 40, Height: 40, Theater: 'TEMPERATE' },
    Waypoints: Object.fromEntries([Cell(12, 12), Cell(20, 12), Cell(12, 20), Cell(20, 20), Cell(28, 12), Cell(28, 20), Cell(12, 28), Cell(20, 28)].map((cell, i) => [i, cell])),
    '3TNK': { Strength: 4000, Cloakable: 'yes', Speed: 12 },
  },
}, play)
