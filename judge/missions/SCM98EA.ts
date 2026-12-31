// A made-up map for a skirmish in which the flag is to be captured (rules.ts flags). A tank of one computer takes the player's flag from its home to where the flag of
// another lies, and is shot there: a cell holds only one flag, so the player has none any more, and then he gives up.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write } from '../made.ts'

const TANK = 'UNIT:9'
const move = (whom: string, x: number, y: number): string => `MEGAMISSION ${whom} ${ra.MISSION_MOVE} 0 CELL:${Cell(x, y)}\n`
// The computer has other plans for its tank, so it is told again and again.
const again = Array.from({ length: 32 }, (_, i) => `${1300 + 100 * i} ${move(TANK, 27, 14)}`).join('')

const play = `# SCM98EA -seed 1 -difficulty 1 -skirmish "2 0 10000 1 6 2 0 1 10 0" -ticks 4800
10 ${move('UNIT:0', 23, 25)}300 MEGAMISSION UNIT:0 ${ra.MISSION_UNLOAD} 0 0
320 ${move(TANK, 24, 27)}${again}4600 DESTRUCT
`

Write(import.meta.filename, {
  sections: {
    Basic: { Name: 'Flags', Official: 'no' },
    Map: { X: 1, Y: 1, Width: 40, Height: 40, Theater: 'TEMPERATE' },
    Waypoints: Object.fromEntries([Cell(12, 12), Cell(20, 12), Cell(12, 20), Cell(20, 20), Cell(28, 12), Cell(28, 20), Cell(12, 28), Cell(20, 28)].map((cell, i) => [i, cell])),
    '4TNK': { Strength: 4150 },
  },
}, play)
