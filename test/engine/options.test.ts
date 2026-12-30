import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CCINIClass, KN_ESC, KN_F9, KN_LCTRL, KN_S, KN_X, OptionsClass } from '../../src/engine/all.ts'

const Read = (text: string): OptionsClass => {
  const ini = new CCINIClass()
  ini.Load(new TextEncoder().encode(text))
  const options = new OptionsClass()
  options.Load_Settings(ini)
  return options
}

test('REDALERT.INI holds the keys by the numbers of Windows', () => {
  // As the game of 1996 writes them. Taken for the numbers of the port, X opened the options and Escape did nothing.
  const file = '[WinHotkeys]\nKeyForceAttack1=17\nKeyOption1=27\nKeyScatter=88\nKeyStop=83\nKeyBookmark1=120\nKeyGuard=88\n'
  const options = Read(file)
  assert.deepEqual([options.KeyForceAttack1, options.KeyOption1, options.KeyScatter, options.KeyStop, options.KeyBookmark1], [KN_LCTRL, KN_ESC, KN_X, KN_S, KN_F9])
  assert.equal(options.KeyGuard, KN_X) // One that the player has changed.

  const ini = new CCINIClass()
  options.Save_Settings(ini)
  assert.deepEqual(['KeyOption1', 'KeyGuard', 'KeyTeam10', 'KeyHome2'].map((name) => ini.Get_Int('WinHotkeys', name, -1)), [27, 88, 48, 103])
  // What this port wrote before are its own numbers, and none that a player has chosen.
  assert.equal(Read('[WinHotkeys]\nKeyForceAttack1=224\nKeyOption1=41\n').KeyOption1, KN_ESC)
})
