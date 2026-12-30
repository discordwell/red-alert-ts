// Lets a player play a mission in the port and writes down his orders. It takes the options of judge/port.ts, and
//
//   node judge/plays/generate.ts SCG01EA -ticks 10000 -player 7 -out orders.txt
//
//   -plan chance|tinker|wild|lose|quit|win   what he is after (chance)
//   -player n             his seed. -seed is the one of the game
//   -watch n              says every n ticks how it goes
//   -play FILE -after n   gives the orders of this play again for the first n ticks, but none that no person could give. Then the player takes over
//                         A line `27741 NEXT 0` behind a won play goes on to the next mission, whose first tick is 27741 again
//   -script FILE          what the general does beside beating everybody: `export default function* (g: General): Script`, in place of the one in missions.ts
//   -look "x y x y"       shows this part of the map at the end, or all of it with "all". -plan nothing leaves the orders of the file alone
//
// When he wants to win or lose, the play ends with the mission, and -ticks is only the longest that he gets.

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as ra from '../../src/engine/all.ts'
import { Give_Order, Main_Loop, Start_Mission, Start_Skirmish } from '../../src/engine/index.ts'
import { parseOrders } from '../format.ts'
import { parseRun } from '../options.ts'
import { impossible, sentTo } from '../possible.ts'
import { General } from './general.ts'
import { Hands, type Mine } from './hands.ts'
import { look } from './look.ts'
import { Loser, Quitter } from './loser.ts'
import { SCRIPTS } from './missions.ts'
import { nameOf, Player } from './player.ts'
import { RandomPlayer, Tinkerer } from './random.ts'
import { WildPlayer } from './wild.ts'

const PLANS: Record<string, new (hands: Hands, seed: number, mission: string) => Player> = { chance: RandomPlayer, tinker: Tinkerer, wild: WildPlayer, lose: Loser, quit: Quitter, win: General, nothing: Player }

const { run, data, rest } = parseRun(process.argv.slice(2), 'player', 'plan', 'watch', 'out', 'play', 'after', 'script', 'look')
const { player: seed = '1', plan = 'chance', watch, out, script, look: box } = rest
const Plan = PLANS[plan]
if (out === undefined || Plan === undefined) throw new Error('where shall the orders go (-out), and which plan is it?')
if (run.skirmish === undefined) Start_Mission(run.mission, run.seed, run.difficulty, data)
else Start_Skirmish(run.mission, run.skirmish.split(' ').map(Number), run.seed, run.difficulty, data)

const text = rest.play === undefined ? '' : readFileSync(rest.play, 'utf8')
if (text !== '' && !text.startsWith(`# ${run.mission} -seed ${run.seed} -difficulty ${run.difficulty} `)) throw new Error(`that is another game: ${text.split('\n', 1)[0]}`)
const after = Number(rest.after ?? (text === '' ? 0 : run.ticks))
const given = parseOrders(text).filter((order) => order.tick < after)
const written = text.split('\n').filter((line) => /^\d/.test(line)).slice(0, given.length)

const hands = new Hands()
let left_out = 0
let player = new Player(hands, 0)
const { G, Scen } = ra
const mission = () => (run.skirmish === undefined ? Scen.ScenarioName.slice(0, 7) : run.mission)
const own = script === undefined ? null : (await import(resolve(script))).default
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
    if (tick === after) {
      if (own !== null) SCRIPTS[mission()] = own
      player = new Plan(hands, Number(seed), mission())
    }
    if (watch !== undefined && tick % Number(watch) === 0) {
      console.log(`${tick}: money ${player.house.Available_Money()} power ${player.house.Power}/${player.house.Drain} men ${names(player.men)} base ${names(player.buildings as Mine[])}`)
      console.log(`    against ${names(player.foes)}`)
    }
    let spot = -1
    Main_Loop(
      () => {
        const others = sentTo(given.slice(0, ra.OutList.Size), tick)
        for (; spot < 0 && given[0]?.tick === tick; given.shift()) {
          const [{ type, values }, line] = [given[0], written.shift()!]
          if (type !== 'NEXT' && impossible(type, values, others) !== null) {
            left_out++
            continue
          }
          hands.lines.push(line)
          if (type === 'NEXT') spot = values[0]!
          else Give_Order(type, values)
        }
        player.think()
      },
      () => {
        if (spot >= 0) return
        if (!['chance', 'tinker', 'wild'].includes(plan)) end = G.PlayerWins ? 'won' : G.PlayerLoses ? 'lost' : ''
        G.PlayerWins = G.PlayerLoses = G.PlayerRestarts = false
      },
    )
    if (spot >= 0) {
      if (Scen.Waits !== 'won') throw new Error(`NEXT, but the mission is not won in tick ${tick}`)
      ra.Next_Mission(spot)
      tick--
    }
  }
} catch (error) {
  // The orders up to here still lead both sides to the place
  failure = error
}
const line = `${run.mission} -seed ${run.seed} -difficulty ${run.difficulty} -ticks ${tick}${end && ` ${end}`}`
writeFileSync(out, [`# ${line}`, ...hands.lines, ''].join('\n'))
console.log(line, `${hands.lines.length} orders${left_out ? `, ${left_out} left out that nobody could give` : ''}`)
if (box !== undefined) look(player, box === 'all' ? [] : box.split(' ').map(Number))
if (failure !== null) {
  console.error(`the port stopped at tick ${ra.Frame}:`, failure)
  process.exitCode = 1
}
