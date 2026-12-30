// The numbers against the original. Each expected value is a hash over what the C++ functions returned for the same arguments.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Coord_Move, Coord_Spillage_List } from '../../src/engine/coord.ts'
import { REFRESH_EOL } from '../../src/engine/defines.ts'
import { Desired_Facing256 } from '../../src/engine/face.ts'
import { FacingClass } from '../../src/engine/facing.ts'
import { As_ASCII, fixed, Fixed_From_ASCII, Fixed_Over, From_Raw, Int_Over_Fixed, Int_Times_Fixed, Raw } from '../../src/engine/fixed.ts'
import { CDTimerClass, Set_Frame } from '../../src/engine/ftimer.ts'
import { RandomClass } from '../../src/engine/random.ts'

const mix = (h: number, v: number) => Math.imul(((h << 5) | (h >>> 27)) ^ v, 16777619)

const cases: [name: string, a: [number, number], b: [number, number], hash: number, f: (a: number, b: number) => number][] = [
  ['fixed(a, b)', [-20, 300], [0, 300], 599763971, (a, b) => Raw(fixed(a, b))],
  ['int * fixed', [-20, 300], [0, 600], -548505633, (a, b) => Int_Times_Fixed(a, From_Raw(b))],
  ['int / fixed', [-20, 300], [0, 600], -2098009003, (a, b) => Int_Over_Fixed(a, From_Raw(b))],
  ['fixed / fixed', [0, 600], [0, 600], -959068357, (a, b) => Raw(Fixed_Over(From_Raw(a), From_Raw(b)))],
  ['a random number in a range', [1, 300], [0, 300], 161088685, (a, b) => {
    const random = new RandomClass(a)
    return mix(random.Range(b, 0), random.Seed)
  }],
  ['Desired_Facing256', [-200, 200], [-200, 200], 640832325, (a, b) => Desired_Facing256(0, 0, a, b)],
  ['Coord_Move', [0x800080, 0x800083], [0, 65535], -606936727, (a, b) => Coord_Move(a, b & 0xFF, b >> 8)],
  ['Coord_Spillage_List', [0, 65535], [20, 50], -1387961838, (a, b) => {
    const list = Coord_Spillage_List(((a >> 8) << 16) | (a & 0xFF), b)
    let h = 7
    for (let i = 0; list[i] !== REFRESH_EOL; i++) h = mix(h, list[i]!)
    return h
  }],
  ['FacingClass', [0, 65535], [0, 20], -232520219, (a, b) => {
    const facing = new FacingClass(a & 0xFF)
    facing.Set_Desired(a >> 8)
    let h = mix(facing.Difference(), +facing.Is_Rotating())
    h = mix(h, facing.Difference(b))
    h = mix(h, +facing.Rotation_Adjust(b))
    return mix(mix(h, facing.Current()), facing.Desired())
  }],
]
for (const [name, a, b, hash, f] of cases) {
  test(name, () => {
    let all = 0
    for (let x = a[0]; x <= a[1]; x++) {
      let h = 0
      for (let y = b[0]; y <= b[1]; y++) h = mix(h, f(x, y))
      all = mix(all, h)
    }
    assert.equal(all, hash)
  })
}

test('fixed from and to text', () => {
  const texts = ['1.5', '.25', '25%', '150%', '.016', '-1.5', '1', '0', '.333333333', ' 2.5']
  assert.deepEqual(texts.map((text) => As_ASCII(Fixed_From_ASCII(text))), ['1.5', '0.25', '0.25', '1.5', '0.15', '255.5', '1', '0', '0', '2.5'])
})

test('a timer set to -1 runs on, and a stopped one keeps its time', () => {
  Set_Frame(10)
  const timer = new CDTimerClass(-1)
  Set_Frame(15)
  assert.equal(timer.Value(), 0xFFFFFFFF - 5)
  timer.Set(20)
  timer.Stop()
  Set_Frame(100)
  assert.equal(timer.Value(), 20)
  timer.Start()
  Set_Frame(121)
  assert.equal(timer.Value(), 0)
})
