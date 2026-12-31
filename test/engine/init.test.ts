import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import * as ra from '../../src/engine/all.ts'
import { Open_Folder } from '../../src/engine/index.ts'

const data = process.env.RA_DATA ?? 'data'

test('files that are added during play bring their rules, and none of the old ones stay', { skip: !existsSync(data) && 'no data' }, () => {
  const folder = Open_Folder(data)
  assert.ok(ra.Init_Game(folder))
  const Strengths = () => Array.from({ length: ra.UNIT_COUNT }, (_, type) => ra.UnitTypeClass.As_Reference(type).MaxStrength)
  const names = Array.from({ length: ra.UNIT_COUNT }, (_, type) => ra.UnitTypeClass.As_Reference(type).IniName)
  assert.notDeepEqual(new Set(Strengths()), new Set([7]))
  const own = new TextEncoder().encode(names.map((name) => `[${name}]\nStrength=7\n`).join(''))
  assert.ok(ra.Init_Game({ Names: [...folder.Names, 'RULES.INI'], Read: (name) => (name === 'RULES.INI' ? own : folder.Read(name)) }))
  assert.deepEqual(new Set(Strengths()), new Set([7]))
})
