// Runs missions in the original and in the port, side by side, and says for each where the port first differs.
//
//   node judge/run.ts                          every mission in the data
//   node judge/run.ts SCG01EA SCU03EA          these
//     --ticks 5000 --seed 1 --difficulty 1     0 easy, 1 normal, 2 hard
//     --orders file                            the orders of the player, for one mission (see parseOrders in format.ts)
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
import { log, missions, program, run } from './original.ts'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    ticks: { type: 'string', default: '5000' },
    seed: { type: 'string', default: '1' },
    difficulty: { type: 'string', default: '1' },
    orders: { type: 'string' },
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
}

/** The file that --out writes. */
export interface Results {
  date: string
  ticks: string
  seed: string
  difficulty: string
  missions: Record<string, MissionResult>
}

const options = ['-ticks', values.ticks, '-seed', values.seed, '-difficulty', values.difficulty]
if (values.orders) options.push('-orders', resolve(values.orders))
const [original, port] = [program('native'), program(values.port)]
const names = positionals.length > 0 ? positionals : missions()
const folder = mkdtempSync(join(tmpdir(), 'judge-'))
const results: Record<string, MissionResult> = {}
const started = performance.now()

async function judge(mission: string): Promise<void> {
  const [ours, theirs] = [join(folder, `${mission}.original`), join(folder, `${mission}.port`)]
  const fault = values.fault ? ['-fault', ...values.fault.split(' ')] : []
  const [outcome, outcomeToo] = await Promise.all([
    run(original, [mission, ...options, '-record', ours]),
    run(port, [mission, ...options, ...fault, '-record', theirs]),
  ])
  const result = compare(text(ours), text(theirs))
  // A run that crashed is no agreement, whatever it wrote before
  const error = outcome.error ? `the original: ${outcome.error}` : outcomeToo.error ? `the port: ${outcomeToo.error}` : null
  if (error && result.tick === null) result.failure = [error, result.failure].filter(Boolean).join('; ')
  rmSync(ours, { force: true })
  rmSync(theirs, { force: true })

  const first = result.differences[0]
  const seen = first && result.tick !== null && result.tick >= 0 ? await wroteIt(mission, result.tick, first) : []
  console.log(report(mission, result))
  if (seen.length > 0) console.log(`    in this tick the original changes it in:\n${seen.map((stack) => `      ${stack}`).join('\n')}`)
  results[mission] = {
    agrees: result.agrees,
    of: result.of,
    failure: result.failure,
    field: first ? `${first.kind}.${first.field}` : null,
    function: first ? (seen[0]?.split(' < ')[0] ?? writtenBy(first)[0] ?? null) : null,
  }
}

/** Where the original writes this field, or draws, in this tick. */
async function wroteIt(mission: string, tick: number, { kind, id, field }: Difference): Promise<string[]> {
  const entries = await log(mission, options, String(tick), kind === 'CELL' ? id : -1)
  return entries
    .filter(({ type, words }) => {
      if (kind === 'RANDOM') return type === 'draw'
      if (kind === 'EVENT') return type === 'spring'
      if (words[0] !== kind || words[1] !== String(id)) return false
      return field === 'order' ? type === 'new' || type === 'gone' : type === 'write' && words[2] === field
    })
    .slice(0, 20)
    .map(({ stack }) => stack.slice(0, 6).join(' < '))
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
  await Promise.all(Array.from({ length: Math.max(1, Math.ceil(Number(values.jobs) / 2)) }, work))
} finally {
  rmSync(folder, { recursive: true })
}

const all = Object.values(results)
const whole = all.filter((result) => result.field === null && result.failure === null).length
console.log(
  `${whole} of ${all.length} missions agree for all ${values.ticks} ticks, ${all.filter((result) => result.failure).length} failed, ` +
    `${((performance.now() - started) / 1000).toFixed(0)} s`,
)
if (values.out) {
  const sorted = Object.fromEntries(Object.keys(results).sort().map((name) => [name, results[name]!]))
  mkdirSync(dirname(resolve(values.out)), { recursive: true })
  const { ticks, seed, difficulty } = values
  const file: Results = { date: new Date().toISOString().slice(0, 10), ticks, seed, difficulty, missions: sorted }
  writeFileSync(values.out, `${JSON.stringify(file, null, 1)}\n`)
}
process.exitCode = whole === all.length ? 0 : 1
