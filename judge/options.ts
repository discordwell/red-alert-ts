// The command line that the original, the port and the players of judge/plays share: SCG01EA -seed 1 -difficulty 1 -ticks 5000 and so on.

import { readFileSync } from 'node:fs'
import { parseOrders, type Run } from './format.ts'
import { Dice } from './plays/dice.ts'

/** Reads it, with the options in `more` as they are. */
export function parseRun(args: readonly string[], ...more: string[]): { run: Run; data: string; rest: Record<string, string> } {
  const run: Run = { mission: 'SCG01EA', seed: 1, difficulty: 1, ticks: 5000, orders: [] }
  let data = process.env.RA_DATA ?? 'data'
  const rest: Record<string, string> = {}
  for (let i = 0; i < args.length; i++) {
    const option = args[i]!
    if (!option.startsWith('-')) run.mission = option
    else {
      const value = args[++i]
      if (value === undefined) throw new Error(`${option} has no value`)
      if (option === '-seed') run.seed = Number(value)
      else if (option === '-difficulty') run.difficulty = Number(value)
      else if (option === '-ticks') run.ticks = Number(value)
      else if (option === '-orders') run.orders = parseOrders(readFileSync(value, 'utf8'))
      else if (option === '-skirmish') run.skirmish = value
      else if (option === '-data') data = value
      else if (more.includes(option.slice(1))) rest[option.slice(1)] = value
      else throw new Error(`unknown option ${option}`)
    }
  }
  return { run, data, rest }
}

/** Settings of a skirmish for this map: every house, colour, number of computers and so on comes up in some seed. */
export function randomSettings(map: string, seed: string): string {
  const dice = new Dice(Number(seed) * 1000 + Number(map.slice(3, 5)))
  const credits = dice.pick([2500, 10000, 20000, 200000]) // the last one buys everything there is, up to the bomb
  const [house, colour, bases, units] = [2 + dice.below(5), dice.below(8), Number(dice.chance(80)), dice.below(11)] // who has no base has units, or he could do nothing
  // house colour credits bases units computers crates ore level shroud
  return [house, colour, credits, bases, bases ? units : Math.max(1, units), 1 + dice.below(7), dice.below(2), Number(dice.chance(80)), dice.pick([10, 10, 5, 3]), dice.below(2)].join(' ')
}
