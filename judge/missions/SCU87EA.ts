// Two men who speak otherwise when they serve the other side: a general and a spy with a gun, and somebody at whom they can shoot. Its player does what there is to do.
//
//   node judge/missions/SCU87EA.ts ../made && RA_DATA=../made node judge/run.ts SCU87EA --clicker 0 --ticks 600

import * as ra from '../../src/engine/all.ts'
import { Cell, Write } from '../made.ts'
import type { Hand } from '../plays/clicker.ts'

export default function* play(hand: Hand): Generator<void> {
  while (ra.Frame < 100) yield
  for (const type of [ra.INFANTRY_GENERAL, ra.INFANTRY_SPY]) {
    const one = [0, 1].map((i) => ra.Infantry.Ptr(i)).find((man) => man.Class === type)!
    yield* hand.on(one)
    yield* hand.on(Cell(ra.Cell_X(ra.Coord_Cell(one.Coord)) + 2, 14))
    yield* hand.wait(60)
    yield* hand.on(ra.Units.Ptr(0), { held: [ra.KN_LCTRL] })
    yield* hand.wait(60)
    yield* hand.click(240, 200, { button: ra.KN_RMOUSE })
  }
}

Write(import.meta.filename, {
  sections: {
    Basic: { Name: 'Voices', Player: 'USSR' },
    Map: { Theater: 'TEMPERATE', X: 2, Y: 2, Width: 40, Height: 40 },
    USSR: { TechLevel: 10, Allies: 'USSR' }, Greece: { TechLevel: 1, Allies: 'Greece' },
    SPY: { Primary: 'M1Carbine' }, GNRL: { Primary: 'M1Carbine' },
    Waypoints: { 98: Cell(12, 10) },
    INFANTRY: { 0: `USSR,GNRL,256,${Cell(8, 12)},0,Guard,64,None`, 1: `USSR,SPY,256,${Cell(12, 12)},0,Guard,64,None` },
    UNITS: { 0: `Greece,HARV,256,${Cell(10, 18)},64,Sleep,None` },
  },
})
