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
  /** NewINIFormat, 3 if not set. Below 3 the map is packed in another way, and below 2 the overlays have a line each. */
  format?: number
}

/** The names by OverlayType. */
const OVERLAYS = 'SBAG CYCL BRIK BARB WOOD GOLD01 GOLD02 GOLD03 GOLD04 GEM01 GEM02 GEM03 GEM04 V12 V13 V14 V15 V16 V17 V18 FPLS WCRATE SCRATE FENC WWCRATE'.split(' ')

function Pack(bytes: Uint8Array): Uint8Array {
  const file = new FilePipe()
  const pipe = new LCWPipe()
  pipe.Put_To(file)
  pipe.Put(bytes)
  pipe.End()
  return file.Result()
}

export function Mission_File({ ground = () => null, overlay = () => -1, sections, format = 3 }: Mission): Uint8Array {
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
  ini.Put_Int('Basic', 'NewINIFormat', format)
  const kinds = new Uint8Array(templates.buffer)
  const map = new Uint8Array(3 * SIZE * SIZE)
  if (format > 2) map.set(kinds), map.set(icons, kinds.length)
  else icons.forEach((icon, cell) => map.set([kinds[2 * cell]!, kinds[2 * cell + 1]!, icon], 3 * cell))
  ini.Put_UUBlock('MapPack', Pack(map))
  if (format > 1) ini.Put_UUBlock('OverlayPack', Pack(new Uint8Array(overlays.buffer)))
  else overlays.forEach((type, cell) => type >= 0 && ini.Put_String('OVERLAY', String(cell), OVERLAYS[type]!))
  const file = new FilePipe()
  ini.Save(file, true)
  return file.Result()
}

/** The folder of a command line: a copy of the data (RA_DATA), made if there is none. */
export function Data_Folder(folder: string | undefined): string {
  if (folder === undefined) throw new Error('into which folder?')
  const data = process.env.RA_DATA ?? 'data'
  if (!existsSync(folder)) {
    mkdirSync(folder, { recursive: true })
    for (const name of readdirSync(data)) copyFileSync(join(data, name), join(folder, name))
  }
  return folder
}

/** What a script of a mission does with its command line. A play (see orders/) goes beside the mission: `node judge/run.ts ../made/SCG95EA.txt`. */
export function Write(script: string, mission: Mission, play?: string, folder = process.argv[2]): void {
  if (script === process.argv[1]) Write_File(basename(script, '.ts'), mission, play, folder) // Or else somebody only wants its play.
}

/** Writes a mission under a name into a folder, which begins as a copy of the data. */
export function Write_File(mission_name: string, mission: Mission, play: string | undefined, to: string | undefined): void {
  const folder = Data_Folder(to)
  const name = `${mission_name}.INI`
  writeFileSync(join(folder, name), Mission_File(mission))
  if (play !== undefined) writeFileSync(join(folder, name.replace('INI', 'txt')), play)
  const maps = readdirSync(folder).filter((one) => /^SCM.*\.INI$/.test(one)).map((one) => `${one}=${one}\r\n`)
  if (name.startsWith('SCM')) writeFileSync(join(folder, 'MADE.PKT'), `[Missions]\r\n${maps.join('')}`)
}
