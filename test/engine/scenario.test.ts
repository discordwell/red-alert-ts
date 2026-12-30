import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as ra from '../../src/engine/all.ts'
import { Give_Order, Main_Loop, Start_Mission } from '../../src/engine/index.ts'

const data = process.env.RA_DATA ?? 'data'
const skip = !existsSync(data) && 'no data'

// The original begins with the first mission. On the page the player may start in the middle.
test('a mission that is started by itself takes nothing over from a game before', { skip }, () => {
  const Count = (): number => ra.Buildings.Count() + ra.Units.Count() + ra.Infantry.Count()
  Start_Mission('SCG04EA', 1, 0, data)
  const alone = Count()
  Start_Mission('SCG02EA', 1, 0, data)
  Main_Loop(() => Give_Order('WIN', []), () => {})
  ra.Next_Mission()
  assert.notEqual(ra.G.Carryover, null)
  Start_Mission('SCG04EA', 1, 0, data)
  assert.equal(Count(), alone)
})

test('a mission with the clock of the one before has none when it is started by itself, and none when it starts again', { skip }, () => {
  Start_Mission('SCG10EB', 1, 0, data)
  ra.Do_Restart()
  assert.equal(ra.Scen.MissionTimer.Is_Active(), false)
})
