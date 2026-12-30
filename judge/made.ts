// Writes made-up missions for the judge, from plain numbers. Both sides read them from RA_DATA like any other mission.
//
//   node judge/missions/SCU90EA.ts ../made            copies the data (RA_DATA) into the folder `../made`, if there is none, and writes the mission beside it
//   RA_DATA=../made node judge/run.ts SCU90EA --clicker 0
//
// The names are those that the original looks for: SCG, SCU or SCA, two digits, EA. A map for a skirmish is SCM, and MADE.PKT names it to the game.

import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { INIClass } from '../src/formats/ini.ts'
import { LCWPipe } from '../src/formats/lcw.ts'
import { FilePipe } from '../src/formats/pipe.ts'

const SIZE = 128
export const Cell = (x: number, y: number): number => y * SIZE + x

export interface Mission {
  /** Names a template and an icon in it for a cell, or null for clear ground. Water is [1, 0]. */
  ground?: (x: number, y: number) => readonly [template: number, icon: number] | null
  /** OverlayType of a cell, or -1 for none. */
  overlay?: (x: number, y: number) => number
  /** The sections as they stand in the file: entries by name, or lines that get their number as a name. */
  sections: Record<string, Record<string, string | number> | readonly (string | number)[]>
}

function Pack(bytes: Uint8Array): Uint8Array {
  const file = new FilePipe()
  const pipe = new LCWPipe(LCWPipe.COMPRESS)
  pipe.Put_To(file)
  pipe.Put(bytes)
  pipe.End()
  return file.Result()
}

export function Mission_File({ ground = () => null, overlay = () => -1, sections }: Mission): Uint8Array {
  const ini = new INIClass()
  for (const [section, entries] of Object.entries(sections)) {
    for (const [entry, value] of Object.entries(entries)) ini.Put_String(section, entry, String(value))
  }
  const templates = new Uint16Array(SIZE * SIZE).fill(0xffff)
  const icons = new Uint8Array(SIZE * SIZE)
  const overlays = new Int8Array(SIZE * SIZE)
  for (let cell = 0; cell < SIZE * SIZE; cell++) {
    const [x, y] = [cell % SIZE, Math.floor(cell / SIZE)]
    const icon = ground(x, y)
    if (icon !== null) [templates[cell], icons[cell]] = icon
    overlays[cell] = overlay(x, y)
  }
  ini.Put_Int('Basic', 'NewINIFormat', 3)
  ini.Put_UUBlock('MapPack', Pack(Uint8Array.of(...new Uint8Array(templates.buffer), ...icons)))
  ini.Put_UUBlock('OverlayPack', Pack(new Uint8Array(overlays.buffer)))
  const file = new FilePipe()
  ini.Save(file, true)
  return file.Result()
}

/** What a script of a mission does with its command line. A play (see orders/) goes beside the mission: `node judge/run.ts ../made/SCG95EA.txt`. */
export function Write(script: string, mission: Mission, play?: string, folder = process.argv[2]): void {
  if (script !== process.argv[1]) return // Somebody only wants its play.
  if (folder === undefined) throw new Error('into which folder?')
  const data = process.env.RA_DATA ?? 'data'
  if (!existsSync(folder)) {
    mkdirSync(folder, { recursive: true })
    for (const name of readdirSync(data)) copyFileSync(join(data, name), join(folder, name))
  }
  const name = `${basename(script, '.ts')}.INI`
  writeFileSync(join(folder, name), Mission_File(mission))
  if (play !== undefined) writeFileSync(join(folder, name.replace('INI', 'txt')), play)
  const maps = readdirSync(folder).filter((one) => /^SCM.*\.INI$/.test(one)).map((one) => `${one}=${one}\r\n`)
  if (name.startsWith('SCM')) writeFileSync(join(folder, 'MADE.PKT'), `[Missions]\r\n${maps.join('')}`)
}
