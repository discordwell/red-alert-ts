import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as ra from '../../src/engine/all.ts'
import { Give_Order, Main_Loop, Start_Mission } from '../../src/engine/index.ts'

const data = process.env.RA_DATA ?? 'data'

test('an aircraft that is sent back to its airfield while it takes off, and then on again, does not stop the game', { skip: !existsSync(data) && 'no data' }, () => {
  Start_Mission('SCU01EA', 1, 1, data)
  const Play = (ticks: number, order: () => void = () => {}): void => {
    for (let tick = 0; tick < ticks; tick++) Main_Loop(tick === 0 ? order : () => {}, () => {})
  }
  Play(400) // Until the first aircraft has landed.
  const yak = ra.Aircraft.ActivePointers[0]!
  const strip = ra.Buildings.ActivePointers.find((building) => building.IsOwnedByPlayer && building.Class === ra.STRUCT_AIRSTRIP)!
  assert.equal(yak.Height, 0)

  Play(7, () => Give_Order('MEGAMISSION', [yak.As_Target(), ra.MISSION_MOVE, 0, ra.As_Target_Cell(8000)]))
  Play(8, () => Give_Order('MEGAMISSION', [yak.As_Target(), ra.MISSION_ENTER, 0, strip.As_Target()]))
  Play(100, () => Give_Order('MEGAMISSION', [yak.As_Target(), ra.MISSION_MOVE, 0, ra.As_Target_Cell(7000)]))
  assert.ok(yak.IsActive && yak.Height > 0)
})
