import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as ra from '../../src/engine/all.ts'
import { Main_Loop, Start_Mission } from '../../src/engine/index.ts'

const data = process.env.RA_DATA ?? 'data'
const skip = !existsSync(data) && 'no data'

test('the first trigger of the list can destroy two others and itself', { skip }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const others = ['one', 'two'].map((name) => {
    const type = ra.TriggerTypeClass.New()!
    type.Fill_In(name, `0,1,0,0,${ra.TEVENT_TIME},-1,999,0,-1,0,0,-1,-1,0,0,-1,-1,0`)
    return type
  })
  const first = ra.TriggerTypeClass.New()!
  const [one, two] = others.map(({ ID }) => `${ra.TACTION_DESTROY_TRIGGER},-1,${ID},0`)
  first.Fill_In('first', `0,1,0,1,${ra.TEVENT_TIME},-1,0,0,-1,0,${one},${two}`)
  ra.LogicTriggers.splice(0, ra.LogicTriggers.length, ...[first, ...others].map((type) => ra.Find_Or_Make(type)!))
  Main_Loop(() => {}, () => {}) // Here the original crashes.
  assert.equal(ra.LogicTriggers.length, 0)
})

test('a team whose first member is a type that does not exist has the others', { skip }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const type = ra.TeamTypeClass.New()!
  type.Fill_In('team', `2,0,7,0,1,-1,-1,2,NOBODY:2,E1:3,1,${ra.TMISSION_GUARD}:9`)
  assert.equal(type.ClassCount, 1)
  assert.equal(type.Members[0]!.Class!.IniName, 'E1')
  assert.deepEqual([type.MissionCount, type.MissionList[0]!.Mission, type.MissionList[0]!.Data], [1, ra.TMISSION_GUARD, 9])
})

test('an airfield that is sold does not wait for a plane that died as the cargo of a transport', { skip }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const [plane, transport] = [ra.AIRCRAFT_MIG, ra.AIRCRAFT_TRANSPORT].map((type) => ra.AircraftClass.New(type, ra.HOUSE_USSR)!) as [ra.AircraftClass, ra.AircraftClass]
  transport.Cargo.Attach(plane)
  plane.Enter_Idle_Mode() // As when it leaves its team.
  const field = plane.Radio as ra.BuildingClass
  assert.equal(field.Radio, plane)
  transport.Kill_Cargo(null)
  field.Sell_Back(1)
  for (let tick = 0; tick < 200; tick++) Main_Loop(() => {}, () => {}) // Here both stopped.
  assert.ok(!field.IsActive)
})

test('a helicopter does not land outside of the part of the map that is played on', { skip }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const chopper = ra.AircraftClass.New(ra.AIRCRAFT_TRANSPORT, ra.HOUSE_USSR)!
  chopper.Height = ra.FLIGHT_LEVEL
  ra.G.ScenarioInit++
  chopper.Unlimbo(ra.Cell_Coord(ra.XY_Cell(ra.Map.MapCellX - 2, ra.Map.MapCellY + 10)), ra.DIR_N)
  ra.G.ScenarioInit--
  chopper.IsLanding = true
  let lowest = chopper.Height
  for (let tick = 0; tick < 100; tick++) {
    chopper.Landing_Takeoff_AI()
    lowest = Math.min(lowest, chopper.Height)
  }
  assert.ok(lowest > 0)
})

test('a dog that dies while it leaps does not come back when its bullet ends', { skip }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const place = ra.Cell_Coord(ra.Map.Nearby_Location(ra.Scen.Waypoint[ra.WAYPT_HOME]!, ra.SPEED_TRACK))
  const dog = ra.InfantryClass.New(ra.INFANTRY_DOG, ra.HOUSE_USSR)!
  dog.Unlimbo(place, ra.DIR_N)
  const bullet = dog.Fire_At(ra.As_Target_Coordinate(ra.Coord_Move(place, ra.DIR_S, 0x0200)))!
  dog.Limbo() // It flies with the bullet.
  dog.Delete()
  bullet.Delete() // Here both stopped.
  assert.equal(bullet.Payback, null)
  assert.ok(!dog.IsActive)
})

test('a plane that retreated from its airfield is gone from the ground too when it is gone', { skip }, () => {
  Start_Mission('SCU02EA', 1, 1, data)
  const plane = ra.AircraftClass.New(ra.AIRCRAFT_MIG, ra.HOUSE_USSR)!
  plane.Height = 0
  plane.Unlimbo(ra.Cell_Coord(ra.Map.Nearby_Location(ra.Scen.Waypoint[ra.WAYPT_HOME]!, ra.SPEED_TRACK)), ra.DIR_N)
  while (plane.Height < ra.FLIGHT_LEVEL) plane.Mission_Retreat()
  plane.Delete()
  for (const layer of ra.DisplayClass.Layer) assert.ok(!layer!.Objects.slice(0, layer!.Count()).includes(plane))
})
