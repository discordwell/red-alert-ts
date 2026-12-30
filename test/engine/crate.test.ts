import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as ra from '../../src/engine/all.ts'
import { Main_Loop, Start_Skirmish } from '../../src/engine/index.ts'

const data = process.env.RA_DATA ?? 'data'

/** A skirmish where every crate holds the same, and a cell with a crate in it. */
function Crate(what: number): ra.CellClass {
  Start_Skirmish('SCM02EA', [2, 0, 10000, 1, 5, 2, 1, 1, 10, 0], 1, 1, data)
  ra.CrateShares.fill(0)
  ra.CrateShares[what] = 1
  const cell = ra.Map.Array[ra.Map.Nearby_Location(ra.XY_Cell(ra.Map.MapCellX + 20, ra.Map.MapCellY + 20), ra.SPEED_TRACK)]!
  cell.Overlay = ra.OVERLAY_WOOD_CRATE
  return cell
}

test('a civilian who finds a vehicle in a crate gets money, since he may own no vehicle', { skip: !existsSync(data) && 'no data' }, () => {
  const cell = Crate(ra.CRATE_UNIT)
  const civilian = ra.InfantryClass.New(ra.INFANTRY_C1, ra.HOUSE_NEUTRAL)!
  assert.ok(cell.Goodie_Check(civilian)) // The original never came back from here.
  assert.equal(cell.Overlay, ra.OVERLAY_NONE)
})

test('a tank that is shot at and drives onto a crate that blows it up does not stop the game', { skip: !existsSync(data) && 'no data' }, () => {
  const cell = Crate(ra.CRATE_EXPLOSION)
  const tank = ra.UnitClass.New(ra.UNIT_MTANK, ra.HOUSE_MULTI2)!
  ra.G.ScenarioInit++
  assert.ok(tank.Unlimbo(ra.Cell_Coord(cell.Cell_Number() + 1), ra.DIR_W))
  ra.G.ScenarioInit--
  tank.Strength = 100
  tank.Scatter = () => tank.Assign_Destination(ra.As_Target_Cell(cell.Cell_Number())) // Of all the cells around it, this one.
  tank.Mission = ra.MISSION_GUARD
  tank.Take_Damage_Int_Int_Warheadtype_Techno_Bool({ Value: 10 }, 0, ra.WARHEAD_AP) // Here the original crashes.
  assert.ok(!tank.IsActive)
})

test('a tank that a crate blows up on its way to the repair bay leaves it free for others', { skip: !existsSync(data) && 'no data' }, () => {
  const cell = Crate(ra.CRATE_EXPLOSION)
  const at = cell.Cell_Number()
  const put = <T extends ra.TechnoClass>(object: T | null, where: number): T => {
    ra.G.ScenarioInit++
    assert.ok(object!.Unlimbo(ra.Cell_Coord(where), ra.DIR_W))
    ra.G.ScenarioInit--
    return object!
  }
  const bay = put(ra.BuildingClass.New(ra.STRUCT_REPAIR, ra.HOUSE_MULTI1), at - 5 - ra.MAP_CELL_W)
  for (let tick = 0; tick < 200; tick++) Main_Loop(() => {}, () => {}) // Until it stands.
  cell.Overlay = ra.OVERLAY_WOOD_CRATE
  const tank = put(ra.UnitClass.New(ra.UNIT_MTANK, ra.HOUSE_MULTI1), at + 1)
  tank.Strength = 100
  tank.Mission = ra.MISSION_ENTER
  tank.Assign_Destination(bay.As_Target())
  assert.ok(!tank.IsActive)
  assert.ok(!bay.In_Radio_Contact()) // The original crashes here, and the port let the dead tank call the bay again.
})
