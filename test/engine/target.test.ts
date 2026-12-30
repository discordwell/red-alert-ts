import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as ra from '../../src/engine/all.ts'
import { Main_Loop, Start_Mission } from '../../src/engine/index.ts'

const data = process.env.RA_DATA ?? 'data'

test('a tank forgets the building that stood in its way when it is sold, and drives on', { skip: !existsSync(data) && 'no data' }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const cell = ra.XY_Cell(37, 49)
  const building = ra.Map.Array[cell]!.Cell_Building()!
  const tank = ra.UnitClass.New(ra.UNIT_MTANK, ra.HOUSE_USSR)!
  assert.ok(tank.Unlimbo(ra.Cell_Coord(ra.XY_Cell(37, 48)), ra.DIR_S))
  tank.IsLocked = true
  const destination = ra.As_Target_Cell(ra.XY_Cell(37, 57))
  tank.Assign_Mission(ra.MISSION_MOVE)
  tank.Assign_Destination(destination)
  assert.equal(tank.TarCom, building.As_Target())

  building.Sell_Back(1)
  for (let tick = 0; tick < 200 && building.IsActive; tick++) Main_Loop(() => {}, () => {})
  assert.ok(!building.IsActive)
  Main_Loop(() => {}, () => {}) // Here the original crashes.
  assert.equal(tank.TarCom, 0)
  assert.equal(tank.NavCom, destination)
})
