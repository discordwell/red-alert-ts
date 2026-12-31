// A made-up mission in which one player has every special weapon, one of each building that a click can do something with, and somebody for every pointer of
// the mouse. Its play (judge/plays/clicker.ts -player 0) clicks through all of it.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write, type Mission } from '../made.ts'
import type { Hand } from '../plays/clicker.ts'

const [MINE, ENEMY, FRIEND, ALLY] = ['USSR', 'Greece', 'BadGuy', 'Ukraine']
/** One tenth of a minute, as triggers count. */
const time = (tenths: number): string => `13,-1,${tenths}`
const NONE = '0,-1,-1'
const NOTHING = '0,-1,-1,-1'
/** A trigger that springs once after a time, with one or two actions. */
const at = (tenths: number, first: string, second = NOTHING): string => `0,2,0,${second === NOTHING ? 0 : 1},${time(tenths)},${NONE},${first},${second}`

const building = (type: string, x: number, y: number, house = MINE, health = 256): string => `${house},${type},${health},${Cell(x, y)},0,None,1,0`
const unit = (type: string, x: number, y: number, house = MINE, mission = 'Sleep', health = 256): string => `${house},${type},${health},${Cell(x, y)},64,${mission},None`
const man = (type: string, x: number, y: number, house = MINE, mission = 'Sleep', health = 256): string => `${house},${type},${health},${Cell(x, y)},0,${mission},64,None`

const mission: Mission = {
  ground: (x, y) => (x > 45 || (x > 39 && x < 43 && y > 28 && y < 34) ? [ra.TEMPLATE_WATER, 0] : null), // a sea, and a pond with a submarine pen
  overlay: (x, y) => {
    if (y === 18 && x > 2 && x < 9) return ra.OVERLAY_BRICK_WALL
    if (x > 30 && x < 35 && y > 18 && y < 22) return ra.OVERLAY_GOLD1
    return -1
  },
  sections: {
    Basic: { Name: 'Every weapon', Player: MINE, Percent: 0, Theme: 'No theme', CarryOverMoney: '1.5' },
    Map: { X: 1, Y: 1, Width: 62, Height: 62, Theater: 'TEMPERATE' },
    [MINE]: { Credits: 200, TechLevel: 15, Edge: 'Air', Allies: `${MINE},${FRIEND},${ALLY}`, MaxUnit: 100, MaxInfantry: 100, MaxBuilding: 100 },
    [ENEMY]: { Credits: 100, TechLevel: 15, Edge: 'Nowhere', Allies: ENEMY },
    [FRIEND]: { Credits: 100, TechLevel: 15, Allies: `${MINE},${FRIEND}`, PlayerControl: 'yes' },
    [ALLY]: { Credits: 100, TechLevel: 15, Allies: `${ALLY},${MINE}` },
    General: { ChronoTechLevel: 1, GPSTechLevel: 1, ParaTech: 1, ParabombTech: 1, SpyPlaneTech: 1, BuildSpeed: '.02', BuildupTime: '.02', ReloadRate: '.02', MCVUndeploy: 'yes', WoodCrate: 'Nothing', TimerWarning: '-1' },
    E1: { Name: 'A man of our own' },
    Recharge: { Chrono: '.05', GPS: '2.9', IronCurtain: '.05', Nuke: '.05', ParaBomb: '.05', Paratrooper: '.05', Sonar: '.05', SpyPlane: '.05' },
    APWR: { Power: 5000 },
    POWR: { Power: 1000 },
    Waypoints: { 0: Cell(56, 40), 1: Cell(36, 38), 2: Cell(44, 31) },
    STRUCTURES: [
      building('FACT', 3, 3), building('FACT', 7, 3), building('APWR', 11, 3), building('PROC', 15, 3), building('SILO', 19, 3),
      building('DOME', 11, 7), building('PDOX', 14, 7), building('IRON', 17, 7), building('AFLD', 3, 7), building('STEK', 7, 7),
      building('ATEK', 11, 11), building('GAP', 14, 10), building('FIX', 16, 11), building('HPAD', 3, 11, MINE, 150), building('WEAP', 6, 11),
      building('BARR', 3, 14), building('KENN', 7, 15), building('KENN', 9, 15), building('MSLO', 11, 15), building('POWR', 14, 15, MINE, 100), building('TSLA', 20, 14),
      building('SPEN', 47, 5), building('SYRD', 47, 10),
      building('POWR', 32, 36, ENEMY), building('DOME', 36, 36, ENEMY), building('SPEN', 40, 30, ENEMY), building('GAP', 40, 54, ENEMY), building('SILO', 32, 40, ENEMY, 40),
      building('POWR', 40, 40, FRIEND), building('POWR', 36, 54, ALLY),
    ],
    UNITS: [
      unit('MCV', 24, 4), unit('MCV', 24, 9), unit('APC', 28, 4), unit('2TNK', 28, 7), unit('2TNK', 30, 7, MINE, 'Sleep', 100), unit('HARV', 28, 10), unit('MNLY', 30, 10),
      unit('TRUK', 30, 13), unit('JEEP', 32, 13), unit('MRJ', 12, 20, ENEMY), unit('JEEP', 30, 16, FRIEND), unit('TRUK', 38, 7, ENEMY), unit('ARTY', 38, 10, ENEMY), unit('TRUK', 30, 50, ALLY),
    ],
    SHIPS: [unit('LST', 47, 15), unit('SS', 50, 15), unit('DD', 52, 15), unit('LST', 47, 18), unit('LST', 54, 36, ENEMY)],
    INFANTRY: [
      man('E1', 34, 4), man('E1', 35, 4, MINE, 'Sleep', 100), man('MEDI', 34, 6), man('E6', 36, 6), man('SPY', 34, 8), man('THF', 36, 8), man('DOG', 34, 10), man('E7', 36, 10), man('E6', 37, 12),
      man('E1', 40, 5, ENEMY),
      // More than one tick has room for orders
      ...Array.from({ length: 60 }, (_, i) => man('E1', 26 + Math.floor(i / 5), 1, MINE).replace(',0,Sleep', `,${i % 5},Sleep`)),
      // They find the buildings. The player has none before he sees it.
      ...[[6, 6], [10, 9], [14, 6], [18, 9], [6, 13], [10, 13], [14, 13], [19, 13]].map(([x, y]) => man('E2', x!, y!)),
    ],
    TERRAIN: { [Cell(40, 14)]: 'T01', [Cell(23, 8)]: 'T01' },
    Trigs: { weap: at(1, '34,-1,-1,1', '17,-1,-1,1'), come: at(15, '7,0,-1,-1'), see: at(1, '17,-1,-1,2'), dark: at(35, '31,-1,-1,-1') },
    TeamTypes: { come: '1,0,7,0,1,-1,-1,1,E1:2,1,0:0' },
  },
}

type Heap = { Count(): number; Ptr(index: number): ra.TechnoClass & { Class: number } }
const HEAPS: Heap[] = [ra.Units, ra.Infantry, ra.Vessels, ra.Aircraft, ra.Buildings] as unknown as Heap[]
/** The nth object of a type and a house that is on the map. */
function find(type: string, house = ra.HOUSE_USSR, nth = 0): ra.TechnoClass {
  for (const heap of HEAPS) {
    for (let i = 0; i < heap.Count(); i++) {
      const object = heap.Ptr(i)
      if (!object.IsInLimbo && object.Techno_Type_Class()!.IniName === type && object.Owner() === house && nth-- === 0) return object
    }
  }
  throw new Error(`${ra.Frame}: no ${type} of ${house}`)
}
const [CTRL, ALT, SHIFT] = [ra.KN_LCTRL, ra.KN_LALT, ra.KN_LSHIFT]

/** Nobody has been there, nor goes there. */
const SHROUD = Cell(24, 50)

/** Puts the pointer on a cell or an object, and leaves it there for a moment. */
function* over(hand: Hand, what: ra.ObjectClass | number, ...held: number[]): Generator<void> {
  yield* hand.view(hand.spot(what))
  yield* hand.press(...held)
  yield* hand.move(...hand.pixel(hand.spot(what)))
  yield* hand.wait(6)
  yield* hand.release(...held)
}
/** A click on the map of the radar. */
function* radar(hand: Hand, what: ra.ObjectClass | number, button: number = ra.KN_LMOUSE): Generator<void> {
  const cell = typeof what === 'number' ? what : ra.Coord_Cell(what.Center_Coord())
  const { RadX, RadOffX, BaseX, RadarX, RadY, RadOffY, BaseY, RadarY, ZoomFactor } = ra.Map
  yield* hand.click(RadX + RadOffX + BaseX + (ra.Cell_X(cell) - RadarX) * ZoomFactor, RadY + RadOffY + BaseY + (ra.Cell_Y(cell) - RadarY) * ZoomFactor, { button })
}
/** Selects somebody. */
function* pick(hand: Hand, whom: ra.ObjectClass): Generator<void> {
  yield* hand.click(240, 200, { button: ra.KN_RMOUSE })
  while (ra.CurrentObject.length > 0) yield* hand.click(240, 200, { button: ra.KN_RMOUSE })
  yield* hand.on(whom)
}
/** Fires a special weapon at a place, once the pointer has been over the shroud too unless it has to be soon. */
function* weapon(hand: Hand, special: number, target: ra.ObjectClass | number, soon = false): Generator<void> {
  while (!ra.G.PlayerPtr!.SuperWeapon[special]!.Is_Ready()) yield
  yield* hand.icon(ra.RTTI_SPECIAL, special)
  if (ra.Map.IsTargettingMode !== special) throw new Error(`${ra.Frame}: weapon ${special} wants no target`)
  if (!soon) yield* over(hand, SHROUD)
  yield* hand.on(target)
  yield* hand.wait(soon ? 3 : 30)
}

export default function* play(hand: Hand): Generator<void> {
  yield* hand.wait(400)
  const { KN_RMOUSE, KN_LMOUSE } = ra
  const [USSR, GREECE] = [ra.HOUSE_USSR, ra.HOUSE_GREECE]

  // The radar shows the whole map
  while (ra.Map.IsZoomed) yield* hand.click(ra.Map.RadX + 80, ra.Map.RadY + 70, { button: KN_RMOUSE })

  // Whom the pointer tells what
  yield* pick(hand, find('E6'))
  yield* hand.on(find('POWR')) // repairs it
  yield* over(hand, find('DOME'))
  yield* over(hand, find('POWR', GREECE))
  yield* over(hand, find('SILO', GREECE))
  yield* radar(hand, find('POWR')) // no such action there
  yield* radar(hand, Cell(30, 14))
  yield* radar(hand, Cell(12, 45)) // he goes under the shroud
  yield* pick(hand, find('MEDI'))
  yield* hand.on(find('E1', USSR, 1))
  yield* pick(hand, find('MCV', USSR, 1))
  yield* hand.on(find('MCV', USSR, 1)) // no room
  yield* pick(hand, find('MCV'))
  yield* hand.on(find('MCV'))
  yield* pick(hand, find('APC'))
  yield* hand.on(find('APC')) // empty
  yield* pick(hand, find('E1'))
  yield* over(hand, find('HARV'))
  yield* hand.on(find('APC'))
  yield* pick(hand, find('E7'))
  yield* over(hand, find('POWR', GREECE))
  yield* over(hand, find('POWR', GREECE), CTRL, ALT)
  yield* over(hand, SHROUD, CTRL, ALT)
  yield* over(hand, SHROUD, CTRL)
  yield* over(hand, Cell(40, 15)) // a tree
  yield* over(hand, Cell(48, 26)) // water
  yield* hand.on(Cell(36, 14), { held: [CTRL, ALT] })
  yield* hand.on(find('2TNK'), { held: [SHIFT] })
  yield* hand.on(find('2TNK'), { held: [SHIFT] })
  yield* pick(hand, find('MNLY'))
  yield* hand.on(find('MNLY'))
  yield* hand.wait(60)
  yield* over(hand, find('MNLY'))
  yield* pick(hand, find('HARV'))
  yield* hand.on(Cell(32, 20))
  yield* pick(hand, find('HIND'))
  yield* over(hand, SHROUD)
  yield* over(hand, find('FIX'))
  yield* pick(hand, find('TRUK'))
  yield* hand.on(find('LST'))
  yield* pick(hand, find('FACT'))
  yield* hand.on(find('FACT'))
  yield* hand.key(ra.KN_S)
  yield* pick(hand, find('TSLA'))
  yield* hand.key(ra.KN_S)

  // Keys
  for (const key of [ra.KN_H, ra.KN_N, ra.KN_N, ra.KN_B, ra.KN_E, ra.KN_S, ra.KN_G, ra.KN_X, ra.KN_F, ra.KN_F, ra.KN_HOME, ra.KN_ESC, ra.KN_A, ra.KN_UP, ra.KN_DOWN, ra.KN_U, ra.KN_U]) {
    yield* hand.key(key)
    yield* hand.wait(6)
  }
  yield* hand.click(240, 200, { button: KN_RMOUSE })
  yield* hand.key(ra.KN_H) // the first yard, that is the one that builds
  yield* pick(hand, find('SPY'))
  yield* hand.on(find('SPEN', GREECE))
  const wreck = find('2TNK', USSR, 1)
  yield* pick(hand, wreck)
  yield* hand.on(find('FIX'))
  // Ships and a helicopter in a team, and in a formation
  yield* pick(hand, find('SS'))
  yield* hand.on(find('DD'), { held: [SHIFT] })
  yield* hand.on(find('HIND'), { held: [SHIFT] })
  yield* hand.key(ra.KN_1, CTRL)
  yield* hand.key(ra.KN_1, CTRL)
  yield* hand.key(ra.KN_F)
  yield* hand.key(ra.KN_F)
  yield* hand.key(ra.KN_2)
  yield* hand.key(ra.KN_1, SHIFT)
  yield* hand.key(ra.KN_1, ALT)
  yield* hand.key(ra.KN_F10, CTRL)
  yield* hand.key(ra.KN_F9)
  yield* hand.key(ra.KN_F10)
  yield* hand.key(ra.KN_F9)

  // Who is in a team leaves it when it is made anew, and who has been in a formation goes on without one
  yield* pick(hand, find('SS'))
  yield* hand.key(ra.KN_1, CTRL)
  yield* pick(hand, find('E1'))
  yield* hand.key(ra.KN_1)
  yield* hand.on(find('DD'), { held: [SHIFT] })
  yield* hand.key(ra.KN_3, CTRL)
  yield* hand.key(ra.KN_F)
  yield* hand.key(ra.KN_F)
  yield* hand.on(Cell(54, 20))
  yield* pick(hand, find('2TNK'))
  yield* hand.on(find('E7'), { held: [SHIFT] })
  yield* hand.key(ra.KN_4, CTRL)
  yield* hand.key(ra.KN_F)
  yield* hand.key(ra.KN_F)
  yield* hand.on(Cell(30, 19))

  // Repairs and sales
  yield* hand.key(ra.KN_T)
  yield* over(hand, SHROUD)
  yield* hand.on(find('HPAD'))
  yield* hand.on(Cell(20, 20))
  yield* hand.click(240, 200, { button: KN_RMOUSE })
  yield* hand.key(ra.KN_Y)
  yield* over(hand, SHROUD)
  yield* hand.on(Cell(4, 18))
  yield* hand.on(find('KENN'))
  while (wreck.IsActive && !wreck.Can_Demolish()) yield
  yield* hand.on(wreck)
  const helicopter = find('HIND')
  yield* hand.on(Cell(20, 20))
  yield* hand.click(240, 200, { button: KN_RMOUSE })
  // Nobody can sell this one, but the pointer says so
  yield* pick(hand, helicopter)
  yield* hand.on(find('FIX'))
  yield* hand.key(ra.KN_Y)
  while (helicopter.IsActive && (helicopter.Height > 0 || !helicopter.Can_Demolish())) yield
  yield* hand.on(helicopter)
  yield* hand.click(240, 200, { button: KN_RMOUSE })

  // The radar
  yield* radar(hand, Cell(36, 30))
  yield* radar(hand, Cell(36, 30), KN_RMOUSE)
  yield* radar(hand, Cell(20, 20))
  yield* hand.wait(20)
  yield* radar(hand, Cell(12, 12))
  yield* hand.wait(20)
  yield* hand.click(ra.Map.RadX + 7, ra.Map.RadY + 8) // beside the map
  yield* radar(hand, Cell(12, 12), KN_RMOUSE)
  yield* pick(hand, find('2TNK'))
  yield* radar(hand, find('POWR', GREECE))
  yield* radar(hand, find('2TNK'))
  yield* radar(hand, Cell(20, 20), KN_RMOUSE)

  // An ally whom the player commands
  yield* pick(hand, find('JEEP', ra.HOUSE_BAD))
  yield* hand.on(find('2TNK'), { held: [SHIFT] })

  // A frame that is drawn out of the field
  yield* hand.view(find('2TNK').Center_Coord())
  yield* hand.move(200, 150)
  yield* hand.press(KN_LMOUSE)
  yield* hand.move(300, 250)
  yield* hand.wait(6)
  yield* hand.move(560, 300)
  yield* hand.wait(6)
  yield* hand.release(KN_LMOUSE)

  // The spy has found out how to see submarines
  while (!ra.G.PlayerPtr!.SuperWeapon[ra.SPC_SONAR_PULSE]!.Is_Ready()) yield
  yield* hand.icon(ra.RTTI_SPECIAL, ra.SPC_SONAR_PULSE)
  yield* hand.wait(60)

  yield* weapon(hand, ra.SPC_NUCLEAR_BOMB, Cell(40, 28))
  yield* weapon(hand, ra.SPC_PARA_BOMB, Cell(34, 33))
  yield* weapon(hand, ra.SPC_PARA_INFANTRY, Cell(20, 26))
  yield* weapon(hand, ra.SPC_SPY_MISSION, Cell(34, 38))
  yield* weapon(hand, ra.SPC_IRON_CURTAIN, find('2TNK'))
  // Whom the chronosphere shall take, a bomb takes
  const truck = find('TRUK')
  yield* weapon(hand, ra.SPC_CHRONOSPHERE, truck)
  yield* hand.click(240, 200, { button: KN_RMOUSE })
  while (!ra.G.PlayerPtr!.SuperWeapon[ra.SPC_CHRONOSPHERE]!.Is_Ready()) yield
  yield* weapon(hand, ra.SPC_NUCLEAR_BOMB, truck, true)
  yield* weapon(hand, ra.SPC_CHRONOSPHERE, truck, true)
  while (truck.IsActive) yield
  yield* hand.wait(6)
  // The same with the truck of an ally. When it goes nobody tells the player's pointer, which finds out by itself
  const his = find('TRUK', ra.HOUSE_UKRAINE)
  yield* hand.wait(200) // until the silo is closed
  yield* weapon(hand, ra.SPC_NUCLEAR_BOMB, his, true)
  yield* weapon(hand, ra.SPC_CHRONOSPHERE, his, true)
  while (his.IsActive) yield
  yield* hand.wait(6)
  yield* hand.on(Cell(24, 46)) // sends nobody there

  yield* weapon(hand, ra.SPC_CHRONOSPHERE, find('2TNK'))
  yield* over(hand, SHROUD)
  yield* over(hand, Cell(40, 15)) // a tree
  yield* hand.on(SHROUD) // not there
  yield* hand.on(Cell(30, 24))
  yield* hand.wait(60)

  // A button of the sidebar goes up while the pointer is beside it, and does nothing if it is let go there
  const { X, Y } = ra.StripClass.DownButton[0]!
  yield* hand.move(X + 8, Y + 8)
  yield* hand.press(KN_LMOUSE)
  for (const y of [Y + 8, Y - 40, Y + 8, Y - 40]) {
    yield* hand.move(X + 8, y)
    yield* hand.wait(6)
  }
  yield* hand.release(KN_LMOUSE)

  // A power plant at the edge of the view, where the outline of a new building stops, and then where there is room for it
  yield* hand.icon(ra.RTTI_BUILDINGTYPE, ra.STRUCT_POWER)
  while (!ra.Factories.Count() || !ra.Factories.Ptr(0).Has_Completed()) yield
  yield* hand.icon(ra.RTTI_BUILDINGTYPE, ra.STRUCT_POWER)
  yield* hand.move(470, 380)
  yield* hand.wait(6)
  yield* hand.click(470, 380)
  yield* hand.click(240, 200, { button: KN_RMOUSE })
  yield* hand.icon(ra.RTTI_BUILDINGTYPE, ra.STRUCT_POWER)
  yield* hand.on(Cell(11, 17))
  yield* hand.wait(20)

  // The yard packs up and drives away
  yield* pick(hand, find('FACT', USSR, 1))
  yield* hand.on(Cell(22, 20))
  yield* hand.wait(300)
}

Write(import.meta.filename, mission)
