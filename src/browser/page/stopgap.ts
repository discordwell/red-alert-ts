// Until every drawing function is translated: those that still throw draw nothing, and those of the map's classes go on to the class below.
// Whoever lands the last of them deletes this file.

import * as Engine from '../../engine/all.ts'
import '../draw/all.ts'

for (const value of Object.values(Engine) as unknown[]) {
  if (typeof value !== 'function' || !value.prototype) continue
  const { prototype } = value
  const base = Object.getPrototypeOf(prototype)
  for (const owner of [prototype, value]) {
    for (const name of Object.getOwnPropertyNames(owner)) {
      const method = Object.getOwnPropertyDescriptor(owner, name)!.value
      if (name === 'constructor' || typeof method !== 'function' || !/^[^{]*\{\s*throw new Untranslated/.test(String(method))) continue
      owner[name] = function (this: unknown, ...values: unknown[]): unknown {
        return owner === prototype && typeof base[name] === 'function' ? base[name].apply(this, values) : undefined
      }
    }
  }
}
