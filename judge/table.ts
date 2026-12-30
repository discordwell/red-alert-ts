// Writes the table of all missions into README.md, between its two marker comments, from the results of judge/run.ts.
//
//   node judge/table.ts
//
// judge/results/port.json is this port, judge/results/older.json the older one. Either may be missing.

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Results } from './run.ts'

const BEGIN = '<!-- judge/table.ts writes from here -->'
const END = '<!-- to here -->'

const root = join(import.meta.dirname, '..')
const [older, port] = ['older', 'port'].map((name): Results | null => {
  try {
    return JSON.parse(readFileSync(join(root, 'judge', 'results', `${name}.json`), 'utf8')) as Results
  } catch {
    return null
  }
})

function cell(results: Results | null | undefined, mission: string): string {
  const result = results?.missions[mission]
  if (!result) return '-'
  if (result.failure) return result.agrees > 0 ? `${result.agrees}, then the run broke off` : 'does not run'
  if (result.field === null) return `**all ${result.of}**`
  const where = result.agrees < 0 ? 'differs at loading' : String(result.agrees)
  return `${where}: ${result.field}${result.function ? `, \`${result.function}\`` : ''}`
}

/**
 * The older port differs in small things from the start, such as the strength of a tree, and goes on like the original all the same. So its results also hold
 * `draws`: the first tick in which the random generator is asked in another way, which is when the game itself takes another course.
 */
function course(mission: string): string {
  const result = older?.missions[mission] as (Results['missions'][string] & { draws?: number | null }) | undefined
  if (!result || result.failure) return '-'
  return result.draws === undefined || result.draws === null ? `all ${result.of}` : String(result.draws)
}

const names = [...new Set([...Object.keys(older?.missions ?? {}), ...Object.keys(port?.missions ?? {})])].sort()
const whole = (results: Results | null | undefined) =>
  Object.values(results?.missions ?? {}).filter((result) => result.failure === null && result.field === null).length
const missing = (name: string, results: Results | null | undefined) => {
  const fields = new Set(Object.values(results?.missions ?? {}).flatMap((result) => result.uncompared))
  return fields.size > 0 ? [`Not compared in ${name}, because its record does not hold it: ${[...fields].sort().join(', ')}.`, ''] : []
}
const run = port ?? older
const lines = run
  ? [
      `How many ticks each mission runs exactly like the original, of ${run.ticks}, without orders from the player (seed ${run.seed}, difficulty ${run.difficulty}). ` +
        'Behind it stand the first field that differs and the C++ function that writes it.',
      '',
      `Whole missions: ${older ? `${whole(older)} in the older port, ` : ''}${whole(port)} of ${names.length} in this one${port ? ` (${port.date})` : ''}.`,
      '',
      ...missing('the older port', older),
      ...missing('this port', port),
      '| Mission | Older port: first difference | Older port: the game takes another course at | This port |',
      '|---|---|---|---|',
      ...names.map((name) => `| ${name} | ${cell(older, name)} | ${course(name)} | ${cell(port, name)} |`),
    ]
  : ['No mission has been judged yet.']

const path = join(root, 'README.md')
const readme = readFileSync(path, 'utf8')
const [begin, end] = [readme.indexOf(BEGIN), readme.indexOf(END)]
if (begin < 0 || end < begin) throw new Error(`README.md needs the two comments ${BEGIN} and ${END}`)
writeFileSync(path, `${readme.slice(0, begin + BEGIN.length)}\n\n${lines.join('\n')}\n\n${readme.slice(end)}`)
