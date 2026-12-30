import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as ra from '../../src/engine/all.ts'
import { Start_Mission } from '../../src/engine/index.ts'
import { Hands } from '../../judge/plays/hands.ts'

const data = process.env.RA_DATA ?? 'data'

test('a player cannot click on a man who still hangs on his parachute', { skip: !existsSync(data) && 'no data' }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const free = (x: number) => ra.Cell_Coord(ra.Map.Nearby_Location(ra.XY_Cell(x, 48), ra.SPEED_FOOT))
  const place = (house: number, x: number) => {
    const man = ra.InfantryClass.New(ra.INFANTRY_E1, house)!
    assert.ok(man.Unlimbo(free(x), ra.DIR_S))
    return man
  }
  const [mine, landed] = [place(ra.HOUSE_USSR, 37), place(ra.HOUSE_GREECE, 41)]
  const falling = ra.InfantryClass.New(ra.INFANTRY_E1, ra.HOUSE_GREECE)!
  assert.ok(falling.Paradrop(free(45)))
  for (const { Coord } of [landed, falling]) ra.Map.Array[ra.Coord_Cell(Coord)]!.IsMapped = true

  const hands = new Hands()
  hands.click([mine], falling)
  assert.deepEqual(hands.lines, [])
  hands.click([mine], landed)
  assert.equal(hands.lines.length, 1)
})
