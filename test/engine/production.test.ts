import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as ra from '../../src/engine/all.ts'
import { Give_Order, Main_Loop, Start_Mission } from '../../src/engine/index.ts'

const data = process.env.RA_DATA ?? 'data'

test('a soldier can be ordered again when there was no room for him before', { skip: !existsSync(data) && 'no data' }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const Order = (): void => {
    Main_Loop(() => Give_Order('PRODUCE', [ra.RTTI_INFANTRYTYPE, ra.INFANTRY_E1]), () => {})
  }
  const crowd: ra.InfantryClass[] = []
  while (ra.Infantry.Avail() > 0) crowd.push(ra.InfantryClass.New(ra.INFANTRY_E1, ra.HOUSE_USSR)!)
  Order()
  Order() // Here the original crashes.
  assert.equal(ra.G.PlayerPtr!.Fetch_Factory(ra.RTTI_INFANTRYTYPE), null)

  for (const man of crowd) man.Delete()
  Order()
  assert.ok(ra.G.PlayerPtr!.Fetch_Factory(ra.RTTI_INFANTRYTYPE)!.Is_Building())
})
