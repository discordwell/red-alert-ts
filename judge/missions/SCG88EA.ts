// The mission SCG85EA on dangerous ground: crates that explode, cells whose trigger destroys whoever comes, and vehicles so fast that they cross a cell in a moment. Whoever
// drives, scatters, waits or unloads is gone in the middle of it.
//
//   node judge/run.ts SCG88EA --player 66 --seed 66 --plan wild --ticks 4000
//
// These bring about what is rare: 66 wild (a vehicle that looks for something to do is gone), 57 chance (one that gets a new goal, and a ship), 37 wild (one that comes home
// lets go of the other), 14 wild (a guard who fires as he fidgets), 6 chance (a target that comes back into range at a chopper's second shot).

import * as ra from '../../src/engine/all.ts'
import { Cell, Write } from '../made.ts'
import { Write_Shapes } from './expansions.ts'
import { mission } from './SCG85EA.ts'

const fast = Object.fromEntries(['4TNK', '3TNK', '2TNK', '1TNK', 'APC', 'JEEP', 'HARV', 'TRUK', 'MNLY', 'PT', 'DD', 'SS', 'LST', 'E1', 'E2'].map((name) => [name, { Speed: 100 }]))
const made = mission({ ...fast, Powerups: { Explosion: '5,NONE,2000' } })
Object.assign(made.sections.General!, { WoodCrate: 'Explosion', WaterCrate: 'Explosion', CrateMinimum: 60, CrateRegen: '.02' })
const houses = [ra.HOUSE_GREECE, ra.HOUSE_USSR, ra.HOUSE_UKRAINE]
Object.assign(made.sections.Trigs!, Object.fromEntries(houses.map((house, i) => [`die${i}`, `2,${house},0,0,${ra.TEVENT_PLAYER_ENTERED},-1,${house},0,-1,0,${ra.TACTION_DESTROY_OBJECT},-1,-1,0,0,-1,-1,0`])))
made.sections.CellTriggers = {}
for (let y = 3; y < 120; y++) for (let x = 3 + (y * 5) % 11; x < 120; x += 11) made.sections.CellTriggers[Cell(x, y)] = `die${(x + y) % 3}`
const { ground, overlay } = made
Write(import.meta.filename, {
  ...made,
  overlay: (x, y) => (overlay!(x, y) !== -1 || (x + 3 * y) % 7 > 0 ? overlay!(x, y) : ground!(x, y) === null ? ra.OVERLAY_WOOD_CRATE : ra.OVERLAY_WATER_CRATE),
})
Write_Shapes(process.argv[2]!)
