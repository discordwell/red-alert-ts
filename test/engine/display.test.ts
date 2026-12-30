import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as ra from '../../src/engine/all.ts'
import { Start_Mission } from '../../src/engine/index.ts'

const data = process.env.RA_DATA ?? 'data'

test('the shroud creeps back on a map that begins with the first cell', { skip: !existsSync(data) && 'no data' }, () => {
  Start_Mission('SCG01EA', 1, 1, data)
  const { Array, MapCellX, MapCellY } = ra.Map
  ra.Map.MapCellX = ra.Map.MapCellY = 1
  for (const cell of Array) cell.IsMapped = true // The satellite shows also what is not on the map.
  const corner = ra.XY_Cell(1, 1)
  ra.Map.Shroud_Cell(corner)
  assert.ok(ra.Map.Map_Cell(corner, ra.G.PlayerPtr))
  Object.assign(ra.Map, { MapCellX, MapCellY })
})
