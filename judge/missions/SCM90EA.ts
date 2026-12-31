// A made-up map for a skirmish. The player finds a base, ships and two spies there, and the computers have radars. He makes an ally and an enemy of a
// computer, and watches with the radar what his spies found.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write } from '../made.ts'
import type { Hand } from '../plays/clicker.ts'

const building = (type: string, x: number, y: number, house: number): string => `Multi${house},${type},256,${Cell(x, y)},0,None,1,0`
const unit = (type: string, x: number, y: number, house = 1): string => `Multi${house},${type},256,${Cell(x, y)},64,Guard,None`
const man = (type: string, x: number, y: number, house = 1): string => `Multi${house},${type},256,${Cell(x, y)},0,Guard,64,None`

Write(import.meta.filename, {
  ground: (x, y) => (y > 40 ? [ra.TEMPLATE_WATER, 0] : null),
  sections: {
    Basic: { Name: 'Spies', Official: 'no' },
    Map: { X: 1, Y: 1, Width: 40, Height: 126, Theater: 'TEMPERATE' },
    Waypoints: Object.fromEntries([Cell(8, 8), Cell(30, 8), Cell(8, 30), Cell(30, 30), Cell(18, 4), Cell(4, 18), Cell(34, 18), Cell(18, 34)].map((cell, i) => [i, cell])),
    DOME: { Power: -100 },
    TSLA: { Power: -100 },
    STRUCTURES: [building('POWR', 4, 4, 1), building('POWR', 7, 4, 1), building('TSLA', 4, 9, 1), building('DOME', 12, 4, 1), building('DOME', 20, 12, 2), building('DOME', 20, 18, 3), building('POWR', 24, 12, 2), `Neutral,V01,256,${Cell(12, 14)},0,None,1,0`,
      building('V01', 34, 26, 1), building('V02', 36, 30, 1), building('V03', 34, 34, 1), building('V04', 36, 38, 1)], // The first view is not at the corner of the map.
    UNITS: [unit('JEEP', 14, 12)],
    SHIPS: [unit('DD', 10, 44), unit('SS', 14, 44), ...[18, 22, 26, 30, 34, 38].map((x) => unit('DD', x, 60))], // Enough of them to move it
    INFANTRY: [man('SPY', 18, 13), man('SPY', 18, 19), man('E1', 12, 12)],
  },
})

const [CTRL, ALT] = [ra.KN_LCTRL, ra.KN_LALT]
const { Buildings, Houses, Infantry, Map: map } = ra

export default function* play(hand: Hand): Generator<void> {
  const [dome, dome_too] = [Buildings.Raw_Ptr(4), Buildings.Raw_Ptr(5)]
  const zoom = ra.SidebarClass.Zoom
  yield* hand.wait(300)

  // No friends of the villagers any more, and friends again. The computers want to be nobody's
  yield* hand.on(Buildings.Raw_Ptr(7))
  yield* hand.key(ra.KN_A)
  yield* hand.wait(9)
  yield* hand.key(ra.KN_A)
  yield* hand.wait(9)
  yield* hand.on(dome)
  yield* hand.key(ra.KN_A)
  yield* hand.wait(9)

  // The radar shows the map close and as a whole, then who plays, and later what the spies see
  for (let i = 0; i < 5; i++) {
    yield* hand.click(zoom.X + 8, zoom.Y + 8)
    yield* hand.click(map.RadX + 80, map.RadY + 70)
    yield* hand.wait(6)
  }
  for (const [spy, target] of [[0, dome], [1, dome_too]] as const) {
    yield* hand.click(240, 200, { button: ra.KN_RMOUSE })
    yield* hand.on(Infantry.Raw_Ptr(spy))
    yield* hand.on(target)
  }
  while (ra.HouseTypes.Raw_Ptr(Houses.Raw_Ptr(ra.HOUSE_MULTI2).Class) && Infantry.Raw_Ptr(1).IsActive && !Houses.Raw_Ptr(ra.HOUSE_MULTI3).RadarSpied) yield
  yield* hand.click(240, 200, { button: ra.KN_RMOUSE })
  for (let i = 0; i < 9; i++) {
    yield* hand.key(ra.KN_U)
    yield* hand.click(map.RadX + 80, map.RadY + 70)
    yield* hand.wait(6)
  }
  yield* hand.key(ra.KN_F10, CTRL)
  yield* hand.key(ra.KN_F10, ALT)

  // Without the second power plant the radar goes off, and without the coil it comes back
  yield* hand.key(ra.KN_Y)
  yield* hand.on(Buildings.Raw_Ptr(1))
  while (map.IsRadarActive || map.IsRadarDeactivating) yield
  yield* hand.on(Buildings.Raw_Ptr(2))
  while (!map.IsRadarActive) yield
  yield* hand.on(Buildings.Raw_Ptr(3))
}
