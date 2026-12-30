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

test('a weapons factory whose vehicle has left does not drive out the engineer who comes to capture it', { skip: !existsSync(data) && 'no data' }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const put = <T extends ra.TechnoClass>(object: T | null, x: number, y: number): T => {
    ra.G.ScenarioInit++
    assert.ok(object!.Unlimbo(ra.Cell_Coord(ra.XY_Cell(x, y)), ra.DIR_N))
    ra.G.ScenarioInit--
    return object!
  }
  const factory = put(ra.BuildingClass.New(ra.STRUCT_WEAP, ra.HOUSE_GREECE), 60, 45)
  const engineer = put(ra.InfantryClass.New(ra.INFANTRY_RENOVATOR, ra.HOUSE_USSR), 60, 55)
  for (let tick = 0; tick < 200; tick++) Main_Loop(() => {}, () => {}) // Until it stands.
  factory.Assign_Mission(ra.MISSION_UNLOAD)
  // As when he was on his way into a transport, and then gets the order to capture it.
  engineer.Transmit_Message_Radiomessagetype_Radio(ra.RADIO_HELLO, factory)
  assert.equal(factory.Contact_With_Whom(), engineer)
  const before = engineer.Coord
  for (let tick = 0; tick < 100; tick++) Main_Loop(() => {}, () => {}) // Here the original crashes.
  assert.equal(engineer.Coord, before)
})
