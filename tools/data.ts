// Fetches the game's data, which is not in this repository, into the folder RA_DATA, or data/ if that is not set.
//
//   node tools/data.ts ADDRESS
//
// ADDRESS is a folder on a server or on this machine with gamedata.js and gamedata.data, as Emscripten's file packager writes them.
// The ant missions are taken from assets/ beside them, if they are there. Files that the folder has already are fetched again.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const [address] = process.argv.slice(2)
if (address === undefined) throw new Error('from where? node tools/data.ts ADDRESS')
const folder = resolve(process.env.RA_DATA ?? 'data')

async function Fetch(name: string): Promise<Buffer> {
  if (!/^https?:/.test(address!)) return readFileSync(join(address!, name))
  const answer = await fetch(`${address!.replace(/\/$/, '')}/${name}`)
  if (!answer.ok) throw new Error(`${answer.url}: ${answer.status} ${answer.statusText}`)
  return Buffer.from(await answer.arrayBuffer())
}

const [script, data] = await Promise.all([Fetch('gamedata.js'), Fetch('gamedata.data')])
const list = /"files": (\[.*?\])/.exec(script.toString('latin1'))
if (list === null) throw new Error('gamedata.js names no files')
const files = JSON.parse(list[1]!) as { filename: string; start: number; end: number }[]
if (files.at(-1)!.end !== data.length) throw new Error(`gamedata.data has ${data.length} bytes and not ${files.at(-1)!.end}`)

mkdirSync(folder, { recursive: true })
const Write = (name: string, bytes: Uint8Array): void => {
  if (!/^[\w.-]+$/.test(name)) throw new Error(`${name} is no name for a file of the game`)
  writeFileSync(join(folder, name), bytes)
  console.log(`${name} ${bytes.length}`)
}
for (const { filename, start, end } of files) Write(filename.replace(/^\//, ''), data.subarray(start, end))
for (let number = 1; number <= 4; number++) {
  const name = `SCA0${number}EA`
  const mission = await Fetch(`assets/${name}.ini`).catch(() => null)
  if (mission !== null) Write(`${name}.INI`, mission)
}
