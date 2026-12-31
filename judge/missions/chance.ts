// Missions by chance, full of teams and triggers that no person would write. They look for what stops the game.
//
//   RA_DATA=../chance node judge/run.ts $(node judge/missions/chance.ts ../chance 400 32) --ticks 9000     those of the seeds 400 to 431, at most a hundred
//
// RA_DATA has to name the game's data for the inner command.

import * as ra from '../../src/engine/defines.ts'
import { Cell, Write_File, type Mission } from '../made.ts'
import { Dice } from '../plays/dice.ts'
import { RULES, Write_Shapes } from './expansions.ts'
import { type Action, BAD, ENGLAND, type Event, FRANCE, GERMANY, GREECE, Line, Place, Script, TURKEY, UKRAINE, USSR, World } from './scripts.ts'

const MEN = 'E1 E2 E3 E4 E6 E7 SPY THF MEDI DOG C1 SHOK MECH'.split(' ')
const VEHICLES = '1TNK 2TNK 3TNK 4TNK V2RL ARTY JEEP APC HARV MNLY TRUK MRJ MGG MCV STNK CTNK TTNK QTNK DTRK'.split(' ')
const [LAND, SEA, AIR] = [[...MEN, ...VEHICLES], 'SS DD CA PT LST MSUB CARR'.split(' '), 'YAK MIG HELI HIND TRAN'.split(' ')]
const SPOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23]
const HOUSES = [GREECE, USSR, ENGLAND, UKRAINE, GERMANY, FRANCE, TURKEY, ra.HOUSE_GOOD, BAD]
const [TEAMS, TRIGGERS] = [58, 75]

function Chance(seed: number): Mission {
  const dice = new Dice(seed)
  const spot = (): number => dice.pick(SPOTS)
  const house = (): number => dice.pick(HOUSES)
  const team = (): string => `t${dice.below(TEAMS)}`
  const trigger = (): string => `r${dice.below(TRIGGERS)}`

  /** A mission of a team, and a number that means something to it. */
  const mission = (steps: number): [number, number] => {
    const kind = dice.pick([...Array(17).keys(), ra.TMISSION_MOVE, ra.TMISSION_MOVE, ra.TMISSION_MOVE])
    const numbers: Record<number, () => number> = {
      [ra.TMISSION_ATTACK]: () => dice.below(13), [ra.TMISSION_FORMATION]: () => dice.below(9), [ra.TMISSION_MOVECELL]: () => Place(spot()), [ra.TMISSION_LOOP]: () => dice.below(steps),
      [ra.TMISSION_ATTACKTARCOM]: () => (dice.pick([ra.RTTI_BUILDING, ra.RTTI_INFANTRY, ra.RTTI_TERRAIN, ra.RTTI_UNIT, ra.RTTI_AIRCRAFT, ra.RTTI_VESSEL]) << 24) | dice.below(20),
      [ra.TMISSION_DO]: () => dice.below(17), [ra.TMISSION_GUARD]: () => dice.below(30), [ra.TMISSION_SET_GLOBAL]: () => dice.below(30),
    }
    return [kind, numbers[kind]?.() ?? spot()]
  }

  const event = (): Event => {
    const kind = dice.below(33)
    if (kind === ra.TEVENT_LEAVES_MAP) return [kind, 0, team()]
    const numbers: Record<number, () => number> = {
      [ra.TEVENT_CREDITS]: () => 100 * dice.below(300), [ra.TEVENT_TIME]: () => dice.below(120), [ra.TEVENT_NBUILDINGS_DESTROYED]: () => dice.below(9), [ra.TEVENT_NUNITS_DESTROYED]: () => dice.below(20),
      [ra.TEVENT_BUILD]: () => dice.below(37), [ra.TEVENT_BUILD_UNIT]: () => dice.below(15), [ra.TEVENT_BUILD_INFANTRY]: () => dice.below(12), [ra.TEVENT_BUILD_AIRCRAFT]: () => dice.below(7),
      [ra.TEVENT_GLOBAL_SET]: () => dice.below(30), [ra.TEVENT_GLOBAL_CLEAR]: () => dice.below(30), [ra.TEVENT_BUILDING_EXISTS]: () => dice.below(32),
    }
    return [kind, numbers[kind]?.() ?? house()]
  }

  /** `next` is the first trigger that this one may force. If they went round, that would never end. */
  const action = (next: number): Action => {
    const often = [ra.TACTION_CREATE_TEAM, ...Array(5).fill(ra.TACTION_REINFORCEMENTS), ra.TACTION_FORCE_TRIGGER, ra.TACTION_DESTROY_TRIGGER, ra.TACTION_SET_GLOBAL, ra.TACTION_CLEAR_GLOBAL]
    const kind = dice.pick([...Array(37).keys(), ...often].filter((kind) => kind !== ra.TACTION_WIN && kind !== ra.TACTION_LOSE))
    if (kind === ra.TACTION_CREATE_TEAM || kind === ra.TACTION_DESTROY_TEAM || kind === ra.TACTION_REINFORCEMENTS) return [kind, 0, team()]
    if (kind === ra.TACTION_DESTROY_TRIGGER) return [kind, 0, trigger()]
    if (kind === ra.TACTION_FORCE_TRIGGER) return [kind, 0, `r${Math.min(next + dice.below(5), TRIGGERS - 1)}`]
    const whose = (): number => dice.pick([GREECE, USSR, USSR, BAD])
    const numbers: Record<number, () => number> = {
      [ra.TACTION_BEGIN_PRODUCTION]: whose, [ra.TACTION_ALL_HUNT]: whose, [ra.TACTION_FIRE_SALE]: whose, [ra.TACTION_AUTOCREATE]: whose,
      [ra.TACTION_DZ]: spot, [ra.TACTION_REVEAL_SOME]: spot, [ra.TACTION_REVEAL_ZONE]: spot, [ra.TACTION_SET_GLOBAL]: () => dice.below(30), [ra.TACTION_CLEAR_GLOBAL]: () => dice.below(30),
      [ra.TACTION_1_SPECIAL]: () => dice.below(8), [ra.TACTION_FULL_SPECIAL]: () => dice.below(8),
    }
    return [kind, numbers[kind]?.() ?? dice.below(10)]
  }

  const script = new Script(3)
  for (let i = 0; i < TEAMS; i++) {
    const kind = dice.pick([LAND, LAND, LAND, LAND, SEA, AIR])
    const members = Array.from({ length: 1 + dice.below(4) }, () => `${dice.pick(dice.chance(90) ? kind : [...LAND, ...SEA, ...AIR])}:${1 + dice.below(4)}`).join(',')
    const steps = 1 + dice.below(7)
    script.Teams.set(`t${i}`, {
      house: dice.pick([GREECE, USSR, USSR, USSR, ...HOUSES]), members, missions: Array.from({ length: steps }, () => mission(steps)), origin: dice.chance(30) ? -1 : spot(),
      flags: dice.below(32), priority: dice.below(16), max: dice.below(4), ...(dice.chance(15) && { trigger: trigger() }),
    })
  }
  for (let i = 0; i < TRIGGERS - 1; i++) {
    // One that stays waits for a time. If it always held, and made and destroyed another one in each round, that would never end, on both sides.
    const persistent = dice.pick([0, 0, 0, 1, 2])
    const events: [Event, Event?] = persistent === 2 ? [[ra.TEVENT_TIME, 2 + dice.below(60)]] : [dice.chance(55) ? [ra.TEVENT_TIME, dice.below(120)] : event(), dice.chance(30) ? event() : undefined]
    const actions: [Action, Action?] = [action(i + 1), dice.chance(50) ? action(i + 1) : undefined]
    script.Triggers.set(`r${i}`, { house: dice.pick([GREECE, USSR, ...HOUSES]), persistent, events, actions, control: [events[1] ? 1 + dice.below(3) : 0, actions[1] ? dice.below(2) : 0] })
  }
  script.Triggers.set(`r${TRIGGERS - 1}`, { events: [[ra.TEVENT_TIME, 60]], actions: [[ra.TACTION_TEXT_TRIGGER, 1]] })

  const some = (types: readonly string[], count: number, y: number, height: number, men = false): string[] => Array.from({ length: count }, (_, i) => Line(
    dice.pick(['Greece', 'USSR', 'USSR', 'BadGuy', 'Ukraine', 'Turkey']), 10 + ((i * 7 + dice.below(5)) % 94), y + dice.below(height),
    `${dice.pick(types)}:${trigger()}/${dice.pick(['Guard', 'Hunt', 'Area_Guard', 'Sleep', 'Sticky', 'Harvest'])}`, men)[0]!)
  const world = World(3, script, {
    ...RULES, UNITS: some(VEHICLES, 24, 24, 16), INFANTRY: some(MEN, 40, 26, 56, true), SHIPS: some(SEA, 8, 88, 8),
    CellTriggers: Object.fromEntries(Array.from({ length: 80 }, () => [Cell(10 + dice.below(95), 10 + dice.below(74)), trigger()])),
    General: {
      SilverCrate: dice.pick(['TimeQuake', 'Napalm', 'Explosion', 'Invulnerability', 'HealBase']), WoodCrate: dice.pick(['ChronalVortex', 'Unit', 'Squad', 'Darkness', 'Speed']),
      WaterCrate: dice.pick(['Cloak', 'Armor', 'Firepower', 'Reveal', 'ICBM', 'Sonar', 'ParaBomb']),
    },
  })
  Object.assign(world.sections.Basic!, { CivEvac: 'yes', FillSilos: dice.pick(['yes', 'no']), TruckCrate: dice.pick(['yes', 'no']) })
  Object.assign(world.sections.Map!, { Theater: dice.pick(['TEMPERATE', 'SNOW']) })
  return world
}

const [folder, first, count] = [process.argv[2]!, ...process.argv.slice(3).map(Number)] as [string, number, number]
for (let seed = first; seed < first + count; seed++) {
  const name = `SCG${String(seed % 100).padStart(2, '0')}EA`
  Write_File(name, Chance(seed), undefined, folder)
  console.log(name)
}
Write_Shapes(folder)
