// Lets a player play a mission in the port and writes down his orders. It takes the options of judge/port.ts, and
//
//   node judge/plays/generate.ts SCG01EA -ticks 10000 -player 7 -out orders.txt
//
//   -plan chance|tinker|lose|quit|win   what he is after (chance)
//   -player n             his seed. -seed is the one of the game
//   -watch n              says every n ticks how it goes
//
// When he wants to win or lose, the play ends with the mission, and -ticks is only the longest that he gets.

import { writeFileSync } from 'node:fs'
import * as ra from '../../src/engine/all.ts'
import { Main_Loop, Start_Mission, Start_Skirmish } from '../../src/engine/index.ts'
import { parseRun } from '../options.ts'
import { General } from './general.ts'
import { Hands, type Mine } from './hands.ts'
import { Loser, Quitter } from './loser.ts'
import { nameOf, type Player } from './player.ts'
import { RandomPlayer, Tinkerer } from './random.ts'

const PLANS: Record<string, new (hands: Hands, seed: number, mission: string) => Player> = { chance: RandomPlayer, tinker: Tinkerer, lose: Loser, quit: Quitter, win: General }

const { run, data, rest } = parseRun(process.argv.slice(2), 'player', 'plan', 'watch', 'out')
const { player: seed = '1', plan = 'chance', watch, out } = rest
const Plan = PLANS[plan]
if (out === undefined || Plan === undefined) throw new Error('where shall the orders go (-out), and which plan is it?')
if (run.skirmish === undefined) Start_Mission(run.mission, run.seed, run.difficulty, data)
else Start_Skirmish(run.mission, run.skirmish.split(' ').map(Number), run.seed, run.difficulty, data)

const hands = new Hands()
const player = new Plan(hands, Number(seed), run.mission)
const { G } = ra
const names = (list: Mine[]) => {
  const count = new Map<string, number>()
  for (const object of list) count.set(nameOf(object), (count.get(nameOf(object)) ?? 0) + 1)
  return [...count].map(([name, number]) => (number > 1 ? `${number} ${name}` : name)).join(' ')
}
let failure: unknown = null
let end = ''
let tick = 0
try {
  for (; tick < run.ticks && end === ''; tick++) {
    if (watch !== undefined && tick % Number(watch) === 0) {
      console.log(`${tick}: money ${player.house.Available_Money()} power ${player.house.Power}/${player.house.Drain} men ${names(player.men)} base ${names(player.buildings as Mine[])}`)
      console.log(`    against ${names(player.foes)}`)
    }
    Main_Loop(
      () => player.think(),
      () => {
        if (plan !== 'chance' && plan !== 'tinker') end = G.PlayerWins ? 'won' : G.PlayerLoses ? 'lost' : ''
        G.PlayerWins = G.PlayerLoses = G.PlayerRestarts = false
      },
    )
  }
} catch (error) {
  // The orders up to here still lead both sides to the place
  failure = error
}
const line = `${run.mission} -seed ${run.seed} -difficulty ${run.difficulty} -ticks ${tick}${end && ` ${end}`}`
writeFileSync(out, [`# ${line}`, ...hands.lines, ''].join('\n'))
console.log(line, `${hands.lines.length} orders`)
if (failure !== null) {
  console.error(`the port stopped at tick ${ra.Frame}:`, failure)
  process.exitCode = 1
}
