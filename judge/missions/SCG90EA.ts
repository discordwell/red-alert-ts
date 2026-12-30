// A made-up mission on a map that is smaller than the field, inside a building.

import * as ra from '../../src/engine/all.ts'
import { Cell, Write } from '../made.ts'
import type { Hand } from '../plays/clicker.ts'

Write(import.meta.filename, {
  ground: (x, y) => (x % 7 === 3 && y % 5 !== 2 ? [ra.TEMPLATE_WALL0001, 0] : [ra.TEMPLATE_FLOR0001, 0]),
  sections: {
    Basic: { Name: 'Small', Player: 'Greece' },
    Map: { X: 60, Y: 60, Width: 14, Height: 10, Theater: 'INTERIOR' },
    Greece: { Credits: 50, TechLevel: 1, Allies: 'Greece' },
    USSR: { Allies: 'USSR' },
    STRUCTURES: [`Greece,POWR,256,${Cell(61, 61)},0,None,1,0`, `Greece,DOME,256,${Cell(64, 61)},0,None,1,0`],
    UNITS: [`Greece,JEEP,256,${Cell(68, 64)},64,Guard,None`],
    INFANTRY: [`USSR,E1,256,${Cell(72, 68)},0,Guard,64,None`, `Greece,E1,256,${Cell(63, 66)},0,Guard,64,None`],
  },
})

export default function* play(hand: Hand): Generator<void> {
  const { Map: map, Units } = ra
  yield* hand.wait(100)
  for (const [x, y] of [[0, 200], [639, 200], [300, 0], [300, 399], [0, 0], [639, 399]] as const) {
    yield* hand.move(x, y)
    yield* hand.wait(12)
  }
  yield* hand.key(ra.KN_E)
  yield* hand.key(ra.KN_HOME)
  yield* hand.click(400, 300)
  yield* hand.click(400, 300, { button: ra.KN_RMOUSE })
  // The radar: the map, and what is beside it
  for (const button of [ra.KN_LMOUSE, ra.KN_RMOUSE, ra.KN_LMOUSE, ra.KN_RMOUSE]) {
    yield* hand.click(map.RadX + 80, map.RadY + 70, { button })
    yield* hand.click(map.RadX + 10, map.RadY + 12, { button })
  }
  yield* hand.on(Units.Raw_Ptr(0))
  yield* hand.click(map.RadX + 60, map.RadY + 90)
  yield* hand.wait(200)
}
