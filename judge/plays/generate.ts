// Lets a player play a mission in the port and writes down his orders. It takes the options of judge/port.ts, and
//
//   node judge/plays/generate.ts SCG01EA -ticks 10000 -player 7 -out orders.txt
//
// -player is the seed of the player, -seed the one of the game.

import { writeFileSync } from 'node:fs'
import * as ra from '../../src/engine/all.ts'
import { Main_Loop, Start_Mission, Start_Skirmish } from '../../src/engine/index.ts'
import { parseRun } from '../options.ts'
import { Hands } from './hands.ts'
import { RandomPlayer } from './random.ts'

const { run, data, rest } = parseRun(process.argv.slice(2), 'player', 'out')
if (rest.out === undefined) throw new Error('where shall the orders go (-out)?')
if (run.skirmish === undefined) Start_Mission(run.mission, run.seed, run.difficulty, data)
else Start_Skirmish(run.mission, run.skirmish.split(' ').map(Number), run.seed, run.difficulty, data)

const hands = new Hands()
const player = new RandomPlayer(hands, Number(rest.player ?? 1))
const { G } = ra
let failure: unknown = null
try {
  for (let tick = 0; tick < run.ticks; tick++) {
    Main_Loop(
      () => player.think(),
      () => (G.PlayerWins = G.PlayerLoses = G.PlayerRestarts = false),
    )
  }
} catch (error) {
  // The orders up to here still lead both sides to the place
  failure = error
}
writeFileSync(rest.out, hands.lines.map((line) => `${line}\n`).join(''))
if (failure !== null) {
  console.error(`the port stopped at tick ${ra.Frame}:`, failure)
  process.exitCode = 1
}
