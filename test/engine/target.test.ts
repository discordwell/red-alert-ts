import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as ra from '../../src/engine/all.ts'
import { Give_Order, Main_Loop, Start_Mission } from '../../src/engine/index.ts'

const data = process.env.RA_DATA ?? 'data'

function put<T extends ra.TechnoClass>(object: T | null, x: number, y: number): T {
  ra.G.ScenarioInit++
  assert.ok(object!.Unlimbo(ra.Cell_Coord(ra.XY_Cell(x, y)), ra.DIR_N))
  ra.G.ScenarioInit--
  return object!
}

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

test('a full queue of moves that ends with the same building twice does not stop the game when that is sold', { skip: !existsSync(data) && 'no data' }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const man = ra.Infantry.ActivePointers.find((soldier) => soldier.IsOwnedByPlayer)!
  const building = ra.Buildings.ActivePointers.find((object) => object.IsOwnedByPlayer && object.Class === ra.STRUCT_CONST)!
  const cells = [45, 48, 45, 48, 45, 48, 45, 48, 45].map((y) => ra.As_Target_Cell(ra.XY_Cell(60, y)))
  Main_Loop(() => {
    for (const target of [...cells, building.As_Target(), building.As_Target()]) Give_Order('MEGAMISSION', [man.As_Target(), ra.MISSION_QMOVE, 0, target])
  }, () => {})
  assert.deepEqual([...man.NavQueue].slice(8), [building.As_Target(), building.As_Target()])

  building.Sell_Back(1)
  for (let tick = 0; tick < 200 && building.IsActive; tick++) Main_Loop(() => {}, () => {}) // Here the original never came back.
  assert.ok(!building.IsActive)
  assert.ok(!man.NavQueue.includes(building.As_Target()))
})

test('a tank that shoots a grenadier on a bridge and falls with it does not stop the game', { skip: !existsSync(data) && 'no data' }, () => {
  Start_Mission('SCU06EA', 1, 1, data)
  ra.Rule.BridgeStrength = 1
  const tank = put(ra.UnitClass.New(ra.UNIT_MTANK, ra.HOUSE_USSR), 84, 21)
  const grenadier = put(ra.InfantryClass.New(ra.INFANTRY_E2, ra.HOUSE_GREECE), 85, 21)
  const ashore = put(ra.InfantryClass.New(ra.INFANTRY_E1, ra.HOUSE_GREECE), 86, 20)
  ashore.Strength = 1000
  // Here the original crashes: the soldier ashore strikes back at the tank, which is gone.
  grenadier.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: 1000 }, 0, ra.WARHEAD_AP, tank)
  assert.ok(!tank.IsActive)
  assert.ok(ashore.Strength < 1000)
})

test('a harvester that is destroyed before it goes to the refinery in its queue of moves does not stop the game', { skip: !existsSync(data) && 'no data' }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const refinery = put(ra.BuildingClass.New(ra.STRUCT_REFINERY, ra.HOUSE_USSR), 60, 44)
  for (let tick = 0; tick < 200; tick++) Main_Loop(() => {}, () => {}) // Until it stands.
  const harvester = put(ra.UnitClass.New(ra.UNIT_HARVESTER, ra.HOUSE_USSR), 60, 52)
  Main_Loop(() => Give_Order('IDLE', [harvester.As_Target()]), () => {})
  const Queue = (target: number): void => Give_Order('MEGAMISSION', [harvester.As_Target(), ra.MISSION_QMOVE, 0, target])
  Main_Loop(() => { Queue(ra.As_Target_Cell(ra.XY_Cell(60, 54))); Queue(refinery.As_Target()) }, () => {})
  for (let tick = 0; tick < 2; tick++) Main_Loop(() => {}, () => {})
  assert.ok(harvester.NavQueue.includes(refinery.As_Target()))
  harvester.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: 10000 }, 0, ra.WARHEAD_AP, null, true) // Here the original's stack ran over.
  assert.ok(!harvester.IsActive)
})
