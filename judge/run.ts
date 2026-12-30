// Runs missions in the original and in the port, side by side, and says for each where the port first differs.
//
//   node judge/run.ts                          every mission in the data
//   node judge/run.ts SCG01EA SCU03EA          these
//     --ticks 5000 --seed 1 --difficulty 1     0 easy, 1 normal, 2 hard
//     --orders file                            the orders of the player, for one mission (see parseOrders in format.ts)
//     --player 7                               orders by chance: a player with this seed plays each mission in the port (judge/plays/random.ts)
//     --clicks file                            the player's mouse and keyboard, for one mission. A line for each move of the mouse, and for each key or
//                                              button (KN_... of src/engine/keyboard.ts) that goes down or up, with the sixtieth of a second:
//                                              `31 move 340 260`, `31 down 1`, `35 up 1`. The orders that come of them are compared too, and what
//                                              the player sees and has selected
//     --clicker 7                              clicks by chance: a player with this seed (judge/plays/clicker.ts)
//     --keep folder                            where the orders of --player and the clicks of --clicker stay
//     --skirmish "2 0 10000 1 5 3 1 1 10 0"    skirmishes: the missions are maps, SCM01EA and so on, all if none is named (settings: see Run in
//                                              format.ts). With "random", each map gets its own, by the seed
//     --port port                              what is judged: port, wasm, native, native64, gcc, or a command line that takes the options of
//                                              judge.cpp and writes a record
//     --fault "77 draw"                        a fault to plant in what is judged (the original takes it)
//     --out judge/results/port.json            writes the results for judge/table.ts
//     --jobs 8
//
// It needs RA_DATA, the folder with the game's data. RA_ORIGINAL is the folder that tools/original/build.sh built into, build/original if not set.

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { compare, report, writtenBy, type Difference } from './compare.ts'
import { Dice } from './plays/dice.ts'
import { log, missions, program, run, type Entry } from './original.ts'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    ticks: { type: 'string', default: '5000' },
    seed: { type: 'string', default: '1' },
    difficulty: { type: 'string', default: '1' },
    orders: { type: 'string' },
    skirmish: { type: 'string' },
    player: { type: 'string' },
    clicks: { type: 'string' },
    clicker: { type: 'string' },
    keep: { type: 'string' },
    port: { type: 'string', default: 'port' },
    fault: { type: 'string' },
    out: { type: 'string' },
    jobs: { type: 'string', default: String(availableParallelism()) },
  },
})

/** What is kept of a mission: numbers and names of functions only. */
export interface MissionResult {
  /** Ticks that agree. -1 when the state after loading already differs. */
  agrees: number
  of: number
  failure: string | null
  /** The first field that differs, as `UNIT.mission`. */
  field: string | null
  function: string | null
  /** `KIND` or `KIND.field` that was not compared, since only one of the two records holds it. */
  uncompared: string[]
}

/** The file that --out writes. */
export interface Results {
  date: string
  ticks: string
  seed: string
  difficulty: string
  missions: Record<string, MissionResult>
}

/** Settings of a skirmish for this map: every house, colour, number of computers and so on comes up in some seed. */
function settings(map: string): string {
  const dice = new Dice(Number(values.seed) * 1000 + Number(map.slice(3, 5)))
  const credits = dice.pick([2500, 5000, 10000, 20000])
  // house colour credits bases units computers crates ore level shroud
  return [2 + dice.below(5), dice.below(8), credits, Number(dice.chance(80)), dice.below(11), 1 + dice.below(7), dice.below(2), Number(dice.chance(80)), dice.pick([10, 10, 5, 3]), dice.below(2)].join(' ')
}

const always = ['-ticks', values.ticks, '-seed', values.seed, '-difficulty', values.difficulty]
const [original, port] = [program('native'), program(values.port)]
const names = positionals.length > 0 ? [...new Set(positionals)] : missions(values.skirmish ? 'map' : 'mission')
const jobs = Number(values.jobs)
if (!(jobs >= 1)) throw new Error(`--jobs ${values.jobs} is no number of jobs`)
const folder = mkdtempSync(join(tmpdir(), 'judge-'))
const results: Record<string, MissionResult> = {}
const started = performance.now()

/** Where what came of the clicks differs, or null. */
function apart(files: readonly [string, string]): string | null {
  const [original, port] = files.map((file) => text(file).split('\n')) as [string[], string[]]
  const at = original.findIndex((line, index) => line !== port[index])
  if (original.length < 3) return 'no click did anything'
  return at === -1 && original.length === port.length ? null : `a click does something else: ${original[at] ?? 'nothing'} in the original, ${port[at] ?? 'nothing'} in the port`
}

async function judge(mission: string): Promise<void> {
  const options = [...always]
  const skirmish = values.skirmish === 'random' ? settings(mission) : values.skirmish
  if (skirmish) options.push('-skirmish', skirmish)
  let trouble = ''
  const seed = values.player ?? values.clicker
  if (seed) {
    const [kind, option] = values.player ? ['player', '-orders'] : ['clicker', '-clicks']
    const file = resolve(values.keep ?? folder, `${mission}-${values.seed}-${kind}-${seed}.txt`)
    mkdirSync(dirname(file), { recursive: true })
    const { error } = await run(program(kind!), [mission, ...options, '-player', seed, '-out', file])
    if (error) trouble = `the port under a player: ${error}`
    options.push(option!, file)
  } else if (values.orders) options.push('-orders', resolve(values.orders))
  else if (values.clicks) options.push('-clicks', resolve(values.clicks))
  const given = values.clicker || values.clicks ? [join(folder, `${mission}.given`), join(folder, `${mission}.given.port`)] as const : null

  const [ours, theirs] = [join(folder, `${mission}.original`), join(folder, `${mission}.port`)]
  const fault = values.fault ? ['-fault', ...values.fault.split(' ')] : []
  const [outcome, outcomeToo] = await Promise.all([
    run(original, [mission, ...options, ...(given ? ['-given', given[0]] : []), '-record', ours]),
    run(port, [mission, ...options, ...fault, ...(given ? ['-given', given[1]] : []), '-record', theirs]),
  ])
  const result = compare(text(ours), text(theirs))
  // A run that crashed is no agreement, whatever it wrote before
  const error = trouble ? trouble : outcome.error ? `the original: ${outcome.error}` : outcomeToo.error ? `the port: ${outcomeToo.error}` : given && apart(given)
  if (error && result.tick === null) result.failure = [error, result.failure].filter(Boolean).join('; ')
  rmSync(ours, { force: true })
  rmSync(theirs, { force: true })

  const lines = [report(mission, result)]
  const first = result.differences[0]
  let writer: string | undefined
  if (first && result.tick !== null && result.tick >= 0) {
    const entries = await log(mission, options, String(result.tick), first.kind === 'CELL' ? first.id : -1)
    // The first field that differs, and the draws, which often are the cause
    for (const difference of new Set([first, result.differences.find(({ kind }) => kind === 'RANDOM') ?? first])) {
      const stacks = entries.filter((entry) => isAbout(entry, difference)).map(({ stack }) => stack)
      writer ??= stacks[0]?.[0]
      const what = difference.kind === 'RANDOM' ? 'draws' : 'changes it'
      if (stacks.length > 0) lines.push(`    in this tick the original ${what} in`)
      for (const stack of stacks.slice(0, 12)) lines.push(`      ${stack.slice(0, 6).join(' < ')}`)
      if (stacks.length > 12) lines.push(`      and ${stacks.length - 12} more: node judge/detail.ts ${mission} ${result.tick}`)
    }
  }
  console.log(lines.join('\n'))
  results[mission] = {
    agrees: result.agrees,
    of: result.of,
    failure: result.failure,
    field: first ? `${first.kind}.${first.field}` : null,
    function: first ? (writer ?? writtenBy(first)[0] ?? null) : null,
    uncompared: result.uncompared,
  }
}

/** Whether a line of the original's log writes the field that differs, or draws when the draws differ. */
function isAbout({ type, words }: Entry, { kind, id, field }: Difference): boolean {
  if (kind === 'RANDOM') return type === 'draw'
  if (kind === 'EVENT') return type === 'spring'
  if (words[0] !== kind || words[1] !== String(id)) return false
  return field === 'order' ? type === 'new' || type === 'gone' : type === 'write' && words[2] === field
}

function text(path: string): string {
  try {
    return readFileSync(path, 'utf8')
  } catch {
    return ''
  }
}

try {
  const waiting = [...names]
  const work = async () => {
    for (let mission = waiting.shift(); mission; mission = waiting.shift()) await judge(mission)
  }
  // Each mission runs the original and the port at once, so half as many missions as threads
  await Promise.all(Array.from({ length: Math.ceil(jobs / 2) }, work))
} finally {
  rmSync(folder, { recursive: true })
}

const all = Object.values(results)
// Held against the list that was asked for, so that a mission that was not judged is no agreement
const whole = all.filter((result) => result.field === null && result.failure === null).length
console.log(
  `${whole} of ${names.length} missions agree for all ${values.ticks} ticks, ${all.filter((result) => result.failure).length} failed, ` +
    `${((performance.now() - started) / 1000).toFixed(0)} s`,
)
if (values.out) {
  const sorted = Object.fromEntries(Object.keys(results).sort().map((name) => [name, results[name]!]))
  mkdirSync(dirname(resolve(values.out)), { recursive: true })
  const { ticks, seed, difficulty } = values
  const file: Results = { date: new Date().toISOString().slice(0, 10), ticks, seed, difficulty, missions: sorted }
  writeFileSync(values.out, `${JSON.stringify(file, null, 1)}\n`)
}
process.exitCode = names.length > 0 && whole === names.length ? 0 : 1
