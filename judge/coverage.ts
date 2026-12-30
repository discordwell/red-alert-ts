// Says which lines of the port no judged run has reached. They were translated, but nothing has ever held them against the original.
//
//   NODE_V8_COVERAGE=cover node judge/run.ts --player 1 --ticks 12000      each run of the port leaves a file in the folder `cover`
//   node judge/coverage.ts cover                                           how many lines of each file are left, and in which functions
//   node judge/coverage.ts cover --lines src/engine/house.ts               and the lines themselves
//   node judge/coverage.ts cover --out cover.json                          keeps the sum, which another call takes in place of a folder
//
// It takes several folders and sums. All have to come from the same source.

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

/** For each file of src/ the pieces, from one character to another, that no run reached. */
type Unreached = Record<string, [from: number, to: number][]>
interface Report {
  readonly result: readonly { readonly url: string; readonly functions: readonly { readonly ranges: readonly Range[] }[] }[]
}
interface Range {
  readonly startOffset: number
  readonly endOffset: number
  readonly count: number
}

const root = join(import.meta.dirname, '..')
const { values, positionals } = parseArgs({ allowPositionals: true, options: { lines: { type: 'string', multiple: true, default: [] }, out: { type: 'string' } } })
if (positionals.length === 0) throw new Error('node judge/coverage.ts FOLDER... [--lines src/engine/house.ts] [--out SUM.json]')

const Text = (file: string): string => readFileSync(join(root, file), 'utf8')
/** 1 for each character that a run reached. */
const reached = new Map<string, Uint8Array>()
function Add(file: string, pieces: readonly (readonly [from: number, to: number, is_reached: boolean])[]): void {
  const mine = new Uint8Array(Text(file).length).fill(1)
  for (const [from, to, is_reached] of pieces) mine.fill(Number(is_reached), from, to)
  const all = reached.get(file)
  if (all === undefined) reached.set(file, mine)
  else mine.forEach((value, at) => void (all[at]! |= value))
}

let runs = 0
for (const path of positionals) {
  if (!statSync(path).isDirectory()) {
    for (const [file, pieces] of Object.entries(JSON.parse(readFileSync(path, 'utf8')) as Unreached)) Add(file, pieces.map(([from, to]) => [from, to, false]))
    continue
  }
  for (const name of readdirSync(path)) {
    const { result } = JSON.parse(readFileSync(join(path, name), 'utf8')) as Report
    // A player plays in the port too, but there nothing is compared.
    if (!result.some(({ url }) => url.endsWith('/judge/port.ts')) || result.some(({ url }) => /\/judge\/plays\/(generate|clicker)\.ts$/.test(url))) continue
    runs++
    for (const { url, functions } of result) {
      const file = url.startsWith('file:') ? relative(root, fileURLToPath(url)) : '' // Node's own files are named node:fs and so on.
      if (!file.startsWith('src/')) continue
      // What lies inside another piece comes behind it.
      const ranges = functions.flatMap((one) => one.ranges).sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset)
      Add(file, ranges.map(({ startOffset, endOffset, count }) => [startOffset, endOffset, count > 0]))
    }
  }
}
if (reached.size === 0) throw new Error('no run of judge/port.ts is among them')

if (values.out !== undefined) {
  const sum: Unreached = {}
  for (const [file, all] of reached) {
    const pieces: [number, number][] = (sum[file] = [])
    for (let from = all.indexOf(0); from !== -1; ) {
      const to = all.indexOf(1, from)
      pieces.push([from, to === -1 ? all.length : to])
      from = to === -1 ? -1 : all.indexOf(0, to)
    }
  }
  writeFileSync(values.out, JSON.stringify(sum))
}

let [left, whole] = [0, 0]
const files = [...reached].map(([file, all]) => {
  const text = Text(file)
  // Comments count for nothing.
  const code = text.replace(/\/\*[^]*?\*\/|\/\/.*/g, (comment) => comment.replace(/[^\n]/g, ' ')).split('\n')
  const functions = new Map<string, number>()
  const lines: string[] = []
  let [at, count, Class, Function] = [0, 0, '', '']
  text.split('\n').forEach((line, index) => {
    const now = code[index]!
    Class = /^(?:export )?(?:abstract )?class (\w+)/.exec(now)?.[1] ?? (/^}/.test(now) ? '' : Class)
    const name = /^(?:export )?(?:function\*? |const )(\w+)/.exec(now) ?? /^ {2}(?:(?:static|override|private|protected|get|set) )*\*?(\w+)(?:<.*?>)?\(.*[{,(]$/.exec(now)
    if (name !== null) Function = [Class, name[1]].filter(Boolean).join('.')
    if (/\w/.test(now)) {
      count++
      if ([...now].some((letter, i) => /\w/.test(letter) && all[at + i] === 0)) {
        functions.set(Function, (functions.get(Function) ?? 0) + 1)
        lines.push(`${file}:${index + 1}: ${line.trim()}`)
      }
    }
    at += line.length + 1
  })
  left += lines.length
  whole += count
  return { file, count, functions, lines }
}).sort((a, b) => b.lines.length - a.lines.length)

for (const { file, count, functions, lines } of files) {
  if (lines.length === 0) continue
  if (values.lines.length > 0) {
    if (values.lines.includes(file)) console.log(lines.join('\n'))
  } else console.log(`${file}: ${lines.length} of ${count}: ${[...functions].sort((a, b) => b[1] - a[1]).map(([name, number]) => `${name} ${number}`).join(', ')}`)
}
console.log(`${left} of ${whole} lines not reached${runs > 0 ? `, by ${runs} runs` : ''}`)
