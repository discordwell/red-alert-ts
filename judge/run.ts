// Runs missions in the original and in the port, side by side, and says for each where the port first differs.
//
//   node judge/run.ts                          every mission in the data
//   node judge/run.ts SCG01EA SCU03EA          these
//   node judge/run.ts judge/orders/SCG01EA-won.txt    a whole play: the first line of the file says which run it is and how it ends
//   node judge/run.ts judge/clicks/SCM02EA-won.txt    the same with mouse and keyboard, and here a skirmish
//   node judge/run.ts --plays                  every whole play in judge/orders and judge/clicks whose mission is in the data, and whether a person could
//                                              have given its orders
//     --ticks 5000 --seed 1 --difficulty 1     0 easy, 1 normal, 2 hard
//     --orders file                            the orders of the player, for one mission (see parseOrders in format.ts)
//     --player 7                               orders by chance: a player with this seed plays each mission in the port (judge/plays/random.ts)
//     --plan tinker                            and what the player is after: see judge/plays/generate.ts
//     --clicks file                            the player's mouse and keyboard, for one mission. A line for each move of the mouse, and for each key or
//                                              button (KN_... of src/engine/keyboard.ts) that goes down or up, with the sixtieth of a second:
//                                              `31 move 340 260`, `31 down 1`, `35 up 1`. The orders that come of them are compared too, and what
//                                              the player sees and has selected
//     --clicker 7                              clicks by chance: a player with this seed (judge/plays/clicker.ts)
//     --saved "300 1000"                       the port saves before these ticks, plays something else, and goes on with the saved game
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

import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { compare, report, writtenBy, type Difference } from './compare.ts'
import { randomSettings } from './options.ts'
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
    plan: { type: 'string', default: 'chance' },
    clicks: { type: 'string' },
    clicker: { type: 'string' },
    keep: { type: 'string' },
    saved: { type: 'string' },
    plays: { type: 'boolean', default: false },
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
  /** The seed of the player who gave the orders, if there was one. */
  player?: string
  missions: Record<string, MissionResult>
}

/**
 * The first line of a play, as `# SCG01EA -seed 1 -difficulty 0 -ticks 8157 won`. Without the last word it is not a whole one. With `over` it goes on to the end
 * of the game: a campaign. A skirmish has its settings there too:
 * `-skirmish "2 2 10000 1 6 2 1 1 10 0"`.
 */
const PLAY = /^# (\w+) (.*-ticks \d+)(?: (won|lost|over))?$/

const always = ['-ticks', values.ticks, '-seed', values.seed, '-difficulty', values.difficulty]
const [original, port] = [program('native'), program(values.port)]
const names = positionals.length > 0 ? [...new Set(positionals)] : values.plays ? plays() : missions(values.skirmish ? 'map' : 'mission')
const jobs = Number(values.jobs)
if (!(jobs >= 1)) throw new Error(`--jobs ${values.jobs} is no number of jobs`)
const folder = mkdtempSync(join(tmpdir(), 'judge-'))
const results: Record<string, MissionResult> = {}
/** The plays that hold an order which no person could have given: see possible.ts. */
const dishonest: string[] = []
const started = performance.now()

/** Where what came of the clicks differs, or null. */
function apart(files: readonly [string, string]): string | null {
  const [original, port] = files.map((file) => text(file).split('\n')) as [string[], string[]]
  const at = original.findIndex((line, index) => line !== port[index])
  if (original.length < 3) return 'no click did anything'
  return at === -1 && original.length === port.length ? null : `a click does something else: ${original[at] ?? 'nothing'} in the original, ${port[at] ?? 'nothing'} in the port`
}

function plays(): string[] {
  const paths = ['orders', 'clicks'].map((kind) => join(import.meta.dirname, kind)).flatMap((at) => readdirSync(at).sort().map((name) => join(at, name)))
  const whole = paths.filter((path) => playOf(path)?.[3])
  const data = [...missions('mission'), ...missions('map')]
  const absent = whole.filter((path) => !data.includes(playOf(path)![1]!))
  if (absent.length > 0) console.log(`not judged, since the data has no such mission: ${absent.map((path) => basename(path, '.txt')).join(' ')}`)
  return whole.filter((path) => !absent.includes(path))
}

function playOf(path: string): RegExpExecArray | null {
  return PLAY.exec(text(path).split('\n')[0]!)
}

/** The clicks of a file for both sides, without its first line: the original's reader stops at a comment. */
function clicksOf(path: string, name: string): string[] {
  const copy = join(folder, `${name}.clicks`)
  writeFileSync(copy, readFileSync(path, 'utf8').replace(/^#.*\n/, ''))
  return ['-clicks', copy]
}

async function judge(name: string): Promise<void> {
  if (!name.endsWith('.txt')) return judgeRun(name, name, [...always])
  const [, mission, options, end] = playOf(name) ?? []
  if (mission === undefined) throw new Error(`${name} does not begin with the line of a play`)
  const given = options!.match(/"[^"]*"|\S+/g)!.map((word) => word.replaceAll('"', ''))
  const play = basename(name, '.txt')
  const wins = text(name).match(/^\d+ NEXT \d$/gm)?.map(() => 'won') ?? []
  const ends = end === undefined ? undefined : end === 'over' ? wins : [...wins, end]
  if (!/^\d+ (move|down|up) /m.test(text(name))) return judgeRun(play, mission, [...given, '-orders', resolve(name)], ends)
  return judgeRun(`${play}-clicks`, mission, [...given, ...clicksOf(name, play)], ends)
}

/** With `ends`, each mission of the run has to be won or lost like that, the last one in the last tick. */
async function judgeRun(name: string, mission: string, options: string[], ends?: string[]): Promise<void> {
  const skirmish = values.skirmish === 'random' ? randomSettings(mission, values.seed) : values.skirmish
  if (skirmish) options.push('-skirmish', skirmish)
  let trouble = ''
  const seed = values.player ?? values.clicker
  if (seed) {
    const [kind, option] = values.player ? ['player', '-orders'] : ['clicker', '-clicks']
    const file = resolve(values.keep ?? folder, `${mission}-${values.seed}-${kind}-${seed}.txt`)
    mkdirSync(dirname(file), { recursive: true })
    const { error } = await run(program(kind!), [mission, ...options, '-player', seed, ...(values.player ? ['-plan', values.plan] : []), '-out', file])
    if (error) trouble = `the port under a player: ${error}`
    else if (values.player && !/^\d/m.test(text(file))) trouble = 'the player gave no order'
    options.push(option!, file)
  } else if (values.orders) options.push('-orders', resolve(values.orders))
  else if (values.clicks) options.push(...clicksOf(values.clicks, name))
  const given = options.includes('-clicks') ? [join(folder, `${name}.given`), join(folder, `${name}.given.port`)] as const : null

  const [ours, theirs] = [join(folder, `${name}.original`), join(folder, `${name}.port`)]
  const fault = values.fault ? ['-fault', ...values.fault.split(' ')] : []
  const saved = values.saved ? ['-saved', values.saved] : []
  // Whether a person could have given the orders of a whole play. Those of a player who does things by chance need not be, and campaign-ways-* win with WIN
  const looked = ends && !name.startsWith('campaign-ways-') && !given && values.port === 'port' ? join(folder, `${name}.impossible`) : null
  const longest = Math.max(600, Number(options[options.indexOf('-ticks') + 1]) / 100)
  const [outcome, outcomeToo] = await Promise.all([
    run(original, [mission, ...options, ...(given ? ['-given', given[0]] : []), '-record', ours], longest),
    run(port, [mission, ...options, ...fault, ...saved, ...(given ? ['-given', given[1]] : []), ...(looked ? ['-impossible', looked] : []), '-record', theirs], longest),
  ])
  const record = bytes(ours)
  const result = compare(record, bytes(theirs))
  if (ends && result.failure === null && result.tick === null) {
    const events: string[] = []
    let last = 0
    for (let at = 0; (at = record.indexOf('\nevent ', at + 1)) >= 0; ) {
      const [, end] = /^(won|lost)\n/.exec(record.toString('latin1', at + 7, at + 12)) ?? []
      if (end !== undefined) events.push(end), (last = at)
    }
    if (events.join() !== ends.join() || record.indexOf('\ntick ', last) >= 0) result.failure = `it is not ${ends.join(' and ')}, with the end in its last tick`
  }
  // A run that crashed is no agreement, whatever it wrote before
  const error = trouble ? trouble : outcome.error ? `the original: ${outcome.error}` : outcomeToo.error ? `the port: ${outcomeToo.error}` : given && apart(given)
  if (error && result.tick === null) result.failure = [error, result.failure].filter(Boolean).join('; ')
  rmSync(ours, { force: true })
  rmSync(theirs, { force: true })

  const lines = [report(name, result)]
  const never = looked ? text(looked).split('\n').filter(Boolean) : []
  if (never.length > 0) {
    dishonest.push(name)
    lines.push(`    ${never.length} orders that nobody could give, the first in tick ${never[0]}`)
  }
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
  results[name] = {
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
  return bytes(path).toString()
}

/** Nothing for a file that is not there. */
function bytes(path: string): Buffer {
  try {
    return readFileSync(path)
  } catch {
    return Buffer.alloc(0)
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
  `${whole} of ${names.length} ${names.every((name) => name.endsWith('.txt')) ? 'plays agree to their last tick' : `missions agree for all ${values.ticks} ticks`}, ${all.filter((result) => result.failure).length} failed, ` +
    `${dishonest.length > 0 ? `${dishonest.length} hold orders that nobody could give (${dishonest.sort().join(' ')}), ` : ''}${((performance.now() - started) / 1000).toFixed(0)} s`,
)
if (values.out) {
  const sorted = Object.fromEntries(Object.keys(results).sort().map((name) => [name, results[name]!]))
  mkdirSync(dirname(resolve(values.out)), { recursive: true })
  const { ticks, seed, difficulty, player } = values
  const file: Results = { date: new Date().toISOString().slice(0, 10), ticks, seed, difficulty, ...(player && { player }), missions: sorted }
  writeFileSync(values.out, `${JSON.stringify(file, null, 1)}\n`)
}
process.exitCode = names.length > 0 && whole === names.length && dishonest.length === 0 ? 0 : 1
