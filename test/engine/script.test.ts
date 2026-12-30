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
