import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as ra from '../../src/engine/all.ts'
import { Start_Mission } from '../../src/engine/index.ts'
import { Hands } from '../../judge/plays/hands.ts'
import { impossible } from '../../judge/possible.ts'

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

test('a player cannot click on a building while the shroud covers the cells it stands on and those around them', { skip: !existsSync(data) && 'no data' }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const cell = ra.Map.Nearby_Location(ra.XY_Cell(45, 48), ra.SPEED_FOOT)
  const man = ra.InfantryClass.New(ra.INFANTRY_E1, ra.HOUSE_USSR)!
  assert.ok(man.Unlimbo(ra.Cell_Coord(ra.Map.Nearby_Location(ra.XY_Cell(37, 48), ra.SPEED_FOOT)), ra.DIR_S))
  const gun = ra.BuildingClass.New(ra.STRUCT_AAGUN, ra.HOUSE_GREECE)! // as tall as two cells, and it stands on the lower one
  assert.ok(gun.Unlimbo(ra.Cell_Coord(cell), ra.DIR_N))
  const middle = ra.Coord_Cell(gun.Center_Coord())
  for (let y = 0; y <= 2; y++) for (let x = -1; x <= 1; x++) ra.Map.Array[middle + y * ra.MAP_CELL_W + x]!.IsMapped = false

  const hands = new Hands()
  const targets = () => hands.lines.splice(0).filter((line) => line.includes(`BUILDING:${ra.Buildings.ID(gun)}`)).length
  hands.click([man], gun)
  assert.equal(targets(), 0)
  ra.Map.Array[middle + ra.MAP_CELL_W]!.IsMapped = true
  hands.click([man], gun)
  assert.equal(targets(), 1)
})

test('an order counts as possible when a click of the original makes it', { skip: !existsSync(data) && 'no data' }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const free = (x: number, y: number) => ra.Map.Nearby_Location(ra.XY_Cell(x, y), ra.SPEED_FOOT)
  const place = (house: number, cell: number) => {
    const man = ra.InfantryClass.New(ra.INFANTRY_E1, house)!
    assert.ok(man.Unlimbo(ra.Cell_Coord(cell), ra.DIR_S))
    return man
  }
  const [mine, foe, away] = [place(ra.HOUSE_USSR, free(37, 48)), place(ra.HOUSE_GREECE, free(41, 48)), ra.InfantryClass.New(ra.INFANTRY_E1, ra.HOUSE_USSR)!]
  const attack = (who: ra.InfantryClass) => impossible('MEGAMISSION', [who.As_Target(), ra.MISSION_ATTACK, foe.As_Target(), 0])
  const seen = ra.Map.Array[ra.Coord_Cell(foe.Coord)]!
  seen.IsMapped = true
  assert.equal(attack(mine), null)
  assert.match(attack(away)!, /nobody can select/) // he is not on the map
  assert.match(attack(foe)!, /nobody can select/)
  for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) ra.Map.Array[seen.ID + 128 * y + x]!.IsMapped = false
  assert.match(attack(mine)!, /the pointer does not find/) // the shroud covers it
  assert.equal(impossible('MEGAMISSION', [mine.As_Target(), ra.MISSION_MOVE, 0, ra.As_Target_Cell(free(45, 48))]), null)
  assert.match(impossible('SELL', [ra.Buildings.ActivePointers.find((b) => b.House !== mine.House)!.As_Target()])!, /not his/)
  assert.match(impossible('PLACE', [ra.RTTI_INFANTRYTYPE, -1])!, /nothing is finished|does not offer/)
})
