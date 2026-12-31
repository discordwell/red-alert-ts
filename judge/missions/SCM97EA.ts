// A made-up map for a skirmish. The player has a base with every special weapon and clicks where something is just about to go: he aims a weapon that he
// has sold, builds without a yard, calls men out of barracks that are walled up, and quarrels with a village.
// The houses that do not play have a little of everything too, and lose it before the first tick.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write } from '../made.ts'
import type { Hand } from '../plays/clicker.ts'

const building = (type: string, x: number, y: number, house = 'Multi1'): string => `${house},${type},256,${Cell(x, y)},0,None,1,0`

Write(import.meta.filename, {
  // A spy finds the way into a pen only from the south: the original looks for it one cell beside the pen
  ground: (_x, y) => ((y > 44 && y < 48) || y > 51 ? [ra.TEMPLATE_WATER, 0] : null),
  // The barracks stand behind a wall, and one piece of wall stands before the guns
  overlay: (x, y) => ((x >= 23 && x <= 26 && y >= 3 && y <= 6) || (x === 4 && y === 16) ? ra.OVERLAY_BRICK_WALL : -1),
  sections: {
    Basic: { Name: 'Too late', Official: 'no' },
    Map: { X: 1, Y: 1, Width: 62, Height: 62, Theater: 'TEMPERATE' },
    Waypoints: Object.fromEntries([Cell(10, 24), Cell(54, 8), Cell(8, 36), Cell(54, 36), Cell(30, 4), Cell(4, 30), Cell(58, 22), Cell(30, 40)].map((cell, i) => [i, cell])),
    General: { BuildSpeed: '.05', BuildupTime: '.4' },
    Recharge: { Chrono: '.05', IronCurtain: '.05', Nuke: '.05', Sonar: '.05' },
    PDOX: { TechLevel: 1 },
    APWR: { Power: 2000 },
    STRUCTURES: [
      building('FACT', 3, 3), building('APWR', 7, 3), building('PDOX', 11, 3), building('IRON', 14, 3), building('MSLO', 17, 3), building('BARR', 24, 4),
      building('GUN', 4, 12), building('SAM', 8, 12),
      building('POWR', 6, 16, 'Multi2'), building('SPEN', 20, 45, 'Multi2'), building('V01', 16, 14, 'Neutral'),
      building('POWR', 40, 30, 'Multi5'), building('HPAD', 48, 30, 'Multi5'),
    ],
    UNITS: [44, 45].map((x) => `Multi5,JEEP,256,${Cell(x, 30)},64,Guard,None`),
    SHIPS: [44, 48].map((x) => `Multi5,DD,256,${Cell(x, 56)},64,Guard,None`),
    INFANTRY: [`Multi1,SPY,256,${Cell(21, 50)},0,Guard,64,None`, ...[46, 47].map((x) => `Multi5,E1,256,${Cell(x, 30)},0,Guard,64,None`)],
    CellTriggers: { [Cell(40, 26)]: 'gone' },
    TeamTypes: { gone: '16,0,7,0,0,-1,-1,1,E1:2,0' },
    Trigs: { gone: '0,16,0,0,13,-1,50,0,-1,-1,4,0,-1,-1,0,-1,-1,-1' },
  },
})

const { Buildings, CurrentObject, KN_A, KN_RMOUSE, Map, RTTI_BUILDINGTYPE, RTTI_INFANTRYTYPE, RTTI_SPECIAL, StripClass } = ra
const { Upgrade, Zoom } = ra.SidebarClass

function* pick(hand: Hand, whom: ra.ObjectClass): Generator<void> {
  do yield* hand.click(240, 200, { button: KN_RMOUSE })
  while (CurrentObject.length > 0)
  yield* hand.on(whom)
}
function* sell(hand: Hand, what: ra.ObjectClass): Generator<void> {
  yield* hand.click(Upgrade.X + 8, Upgrade.Y + 8)
  yield* hand.on(what)
  yield* hand.click(240, 200, { button: KN_RMOUSE })
}
const complete = (type: number): boolean => ra.G.PlayerPtr!.Fetch_Factory(type)?.Has_Completed() ?? false

export default function* play(hand: Hand): Generator<void> {
  const [yard, , sphere, curtain, silo, , gun, sam] = Array.from({ length: 8 }, (_, id) => Buildings.Raw_Ptr(id)) as [ra.BuildingClass, ...ra.BuildingClass[]]
  const [plant, pen, hut] = [8, 9, 10].map((id) => Buildings.Raw_Ptr(id)) as [ra.BuildingClass, ra.BuildingClass, ra.BuildingClass]
  yield* hand.wait(200)
  // Without a radar the button for it shows who plays
  yield* hand.click(Zoom.X + 8, Zoom.Y + 8)
  yield* hand.click(Zoom.X + 8, Zoom.Y + 8)
  // The village is at peace with everybody until he says otherwise
  yield* pick(hand, hut)
  yield* hand.key(KN_A)
  yield* hand.wait(9)
  yield* hand.key(KN_A)
  yield* hand.wait(9)

  // What a building that shoots can aim at
  yield* pick(hand, gun!)
  yield* hand.on(Cell(4, 16))
  yield* hand.on(plant)
  yield* pick(hand, sam!)
  yield* hand.on(Cell(4, 16))
  yield* hand.on(plant)

  // A rifleman has to wait, and when he is ready he cannot come out
  yield* hand.icon(RTTI_INFANTRYTYPE, ra.INFANTRY_E1)
  yield* hand.wait(12)
  yield* hand.icon(RTTI_INFANTRYTYPE, ra.INFANTRY_E1, KN_RMOUSE)
  yield* hand.wait(12)
  yield* hand.icon(RTTI_INFANTRYTYPE, ra.INFANTRY_E1)
  while (!complete(RTTI_INFANTRYTYPE)) yield
  yield* hand.wait(30)
  yield* hand.icon(RTTI_INFANTRYTYPE, ra.INFANTRY_E1)
  yield* hand.wait(30)

  // The spy brings the sonar
  yield* pick(hand, ra.Infantry.Raw_Ptr(0))
  yield* hand.on(pen)
  const weapons = ra.G.PlayerPtr!.SuperWeapon
  while (!weapons[ra.SPC_SONAR_PULSE]!.Is_Ready()) yield
  yield* hand.icon(RTTI_SPECIAL, ra.SPC_SONAR_PULSE)

  // Weapons whose building goes while he aims
  for (const [weapon, building] of [[ra.SPC_CHRONOSPHERE, sphere], [ra.SPC_IRON_CURTAIN, curtain], [ra.SPC_NUCLEAR_BOMB, silo]] as const) {
    while (!weapons[weapon]!.Is_Ready()) yield
    yield* sell(hand, building!)
    yield* hand.icon(RTTI_SPECIAL, weapon)
    while (weapons[weapon]!.Is_Present()) yield
    yield* hand.wait(12)
  }

  // More presses on the keys that scroll the sidebar than there are icons left
  const press = function* (key: number, times: number): Generator<void> {
    for (let i = 0; i < times; i++) yield* hand.press(key) // as a key does that is held down
    yield* hand.release(key)
    yield* hand.wait(200)
  }
  yield* press(ra.KN_DOWN, 12)
  yield* press(ra.KN_UP, 12)

  // A building that is ready, and a yard that is sold: quick clicks ask for the one before the other is forgotten
  yield* hand.icon(RTTI_BUILDINGTYPE, ra.STRUCT_POWER)
  while (!complete(RTTI_BUILDINGTYPE)) yield
  const { X, Y } = StripClass.SelectButton[0]![Map.Column[0]!.Buildables.findIndex(({ BuildableID }) => BuildableID === ra.STRUCT_POWER) - Map.Column[0]!.TopIndex]!
  yield* hand.click(Upgrade.X + 8, Upgrade.Y + 8)
  yield* hand.on(yard)
  yield* hand.move(X + 20, Y + 20)
  for (let i = 0; i < 8; i++) yield* hand.key(ra.KN_LMOUSE)
  yield* hand.click(240, 200, { button: KN_RMOUSE })

  // The sidebar scrolls while everything goes from it
  while (ra.G.PlayerPtr!.BQuantity[ra.STRUCT_CONST]) {
    for (const key of [ra.KN_DOWN, ra.KN_UP]) {
      yield* hand.press(key, key, key, key)
      yield* hand.release(key)
    }
  }
  yield* hand.wait(60)
}
