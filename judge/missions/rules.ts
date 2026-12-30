// Other rules for any mission of the game: a copy of the data with an AFTRMATH.INI of our own, which both sides read behind RULES.INI. The units of the expansions come with it.
//
//   node judge/missions/rules.ts ../flags flags && RA_DATA=../flags node judge/run.ts --skirmish random --player 3 --plan wild --ticks 20000
//
//   flags     capture the flag. The menu of a skirmish takes it from the rules and has no button for it
//   crates    the map is full of crates, and most of them hold an earthquake
//   small     there is so little room for everything that nothing more can be made
//   installed the expansions are there, and the missions of the game do not know their units

import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { FilePipe } from '../../src/formats/pipe.ts'
import { INIClass } from '../../src/formats/ini.ts'
import { Data_Folder, type Mission } from '../made.ts'
import { RULES, Write_Shapes } from './expansions.ts'

const NOTHING = ['Armor', 'Darkness', 'Explosion', 'Firepower', 'ICBM', 'Napalm', 'ParaBomb', 'Reveal', 'Speed']
const OTHERS: Record<string, Mission['sections']> = {
  flags: { MultiplayerDefaults: { CaptureTheFlag: 'yes' } },
  crates: {
    General: { CrateMinimum: 120, CrateRegen: '.02', WaterCrateChance: '30%' },
    Powerups: {
      ...Object.fromEntries(NOTHING.map((name) => [name, '0,NONE'])),
      Cloak: '4,STEALTH2', HealBase: '4,INVUN', Money: '5,DOLLAR,2000', Sonar: '3,SONARBOX', Squad: '3,NONE', Unit: '3,NONE', Invulnerability: '3,INVULBOX,1.0', TimeQuake: '60,TQUAKE',
    },
  },
  small: { Maximums: { Unit: 18, Aircraft: 12, Infantry: 60, Building: 120, Vessel: 8, Factory: 10, Bullet: 10, Anim: 30, Team: 8 } },
  installed: { Aftermath: { ...RULES.Aftermath, NewUnitsEnabled: 0 } },
}

const folder = Data_Folder(process.argv[2])
const others = OTHERS[process.argv[3] ?? '']
if (others === undefined) throw new Error(`which rules? ${Object.keys(OTHERS).join(', ')}`)
const ini = new INIClass()
for (const [section, entries] of Object.entries({ ...RULES, ...others })) {
  for (const [entry, value] of Object.entries(entries)) ini.Put_String(section, entry, String(value))
}
const file = new FilePipe()
ini.Save(file, false)
writeFileSync(join(folder, 'AFTRMATH.INI'), file.Result())
Write_Shapes(folder)
