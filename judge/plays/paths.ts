// Ways over the map for the players of judge/plays: the shortest one, or one that keeps out of the reach of the enemy's guns.

import * as ra from '../../src/engine/all.ts'
import type { Mine } from './hands.ts'

const { Map: map } = ra
const SIDE = 128
const STEPS: readonly (readonly [number, number])[] = [[1, 1], [-1, 1], [SIDE, 1], [-SIDE, 1], [SIDE + 1, 1.42], [SIDE - 1, 1.42], [1 - SIDE, 1.42], [-SIDE - 1, 1.42]]

/** For each cell, how many damage points per shot reach it, from everybody in `foes`. */
export function danger(foes: readonly Mine[], against: Mine): Float32Array {
  const field = new Float32Array(SIDE * SIDE)
  const flies = against.What_Am_I() === ra.RTTI_AIRCRAFT
  for (const foe of foes) {
    const type = foe.Techno_Type_Class()
    let range = 0
    let hurt = 0
    for (const weapon of [type.PrimaryWeapon, type.SecondaryWeapon]) {
      if (weapon === null || weapon.Bullet === null || (flies ? !weapon.Bullet.IsAntiAircraft : !weapon.Bullet.IsAntiGround || weapon.Bullet.IsSubSurface)) continue
      range = Math.max(range, weapon.Range / 256)
      const dog = foe.What_Am_I() === ra.RTTI_INFANTRY && ra.InfantryTypes.Raw_Ptr(foe.Class).IsDog
      if (dog) range = against.What_Am_I() === ra.RTTI_INFANTRY ? 7 : 0
      const effect = ra.Raw(weapon.WarheadPtr!.Modifier[against.Class_Of().Armor]!) / 256
      hurt = Math.max(hurt, dog ? 200 : weapon.Attack * effect * (100 / Math.max(20, weapon.ROF)))
    }
    if (range === 0 || hurt < 1) continue
    if (foe.What_Am_I() !== ra.RTTI_BUILDING) range += 1.5
    const at = ra.Coord_Cell(foe.Center_Coord())
    const [cx, cy, far] = [at % SIDE, at >> 7, Math.ceil(range)]
    for (let y = Math.max(0, cy - far); y <= Math.min(SIDE - 1, cy + far); y++) {
      for (let x = Math.max(0, cx - far); x <= Math.min(SIDE - 1, cx + far); x++) {
        if (Math.hypot(x - cx, y - cy) <= range + 0.5) field[y * SIDE + x]! += hurt
      }
    }
  }
  return field
}

export interface Ways {
  /** What it costs to go to a cell, Infinity where no way leads. */
  readonly cost: Float32Array
  /** The way there, without the cell where it begins. */
  to(cell: number): number[]
}

/** All ways of an object from where it stands, or from another cell. One point of danger counts as `fear` cells. */
export function ways(who: Mine, dangers: Float32Array | null = null, fear = 0.2, start = ra.Coord_Cell(who.Center_Coord())): Ways {
  const flies = who.What_Am_I() === ra.RTTI_AIRCRAFT
  const zone = who.Techno_Type_Class().MZone
  const zoneAt = (cell: number) => map.Array[cell]!.Zones[zone]!
  // On a bridge, in a gate or on the ground of a building the cell itself belongs to no zone
  const mine = zoneAt(start) || STEPS.map(([step]) => (map.Array[start + step] ? zoneAt(start + step) : 0)).find((z) => z !== 0) || 0
  const cost = new Float32Array(SIDE * SIDE).fill(Infinity)
  const from = new Int32Array(SIDE * SIDE).fill(-1)
  // A heap of cells by their cost
  const heap: number[] = [start]
  const keys: number[] = [0]
  cost[start] = 0
  while (heap.length > 0) {
    const [cell, key] = [heap[0]!, keys[0]!]
    const [lastCell, lastKey] = [heap.pop()!, keys.pop()!]
    if (heap.length > 0) {
      let at = 0
      for (;;) {
        let child = 2 * at + 1
        if (child >= heap.length) break
        if (child + 1 < heap.length && keys[child + 1]! < keys[child]!) child++
        if (keys[child]! >= lastKey) break
        heap[at] = heap[child]!
        keys[at] = keys[child]!
        at = child
      }
      heap[at] = lastCell
      keys[at] = lastKey
    }
    if (key > cost[cell]!) continue
    for (const [step, length] of STEPS) {
      const next = cell + step
      if (next < 0 || next >= SIDE * SIDE || !map.In_Radar(next) || (!flies && zoneAt(next) !== mine)) continue
      const now = Math.fround(key + length * (1 + (dangers === null ? 0 : dangers[next]! * fear)))
      if (now >= cost[next]!) continue
      cost[next] = now
      from[next] = cell
      let at = heap.length
      heap.push(next)
      keys.push(now)
      while (at > 0) {
        const parent = (at - 1) >> 1
        if (keys[parent]! <= now) break
        heap[at] = heap[parent]!
        keys[at] = keys[parent]!
        at = parent
      }
      heap[at] = next
      keys[at] = now
    }
  }
  return {
    cost,
    to: (cell) => {
      const way: number[] = []
      for (let at = cell; at !== start && at >= 0; at = from[at]!) way.push(at)
      return way.reverse()
    },
  }
}

/** The cell nearest to the way's beginning from which `cell` is no further than `far`, and that is `good`. -1 when no way leads there. */
export function beside(found: Ways, cell: number, far: number, good: (at: number) => boolean = () => true): number {
  let best = -1
  const [cx, cy] = [cell % SIDE, cell >> 7]
  for (let y = Math.max(0, cy - far); y <= Math.min(SIDE - 1, cy + far); y++) {
    for (let x = Math.max(0, cx - far); x <= Math.min(SIDE - 1, cx + far); x++) {
      const at = y * SIDE + x
      if (found.cost[at]! < (best < 0 ? Infinity : found.cost[best]!) && good(at)) best = at
    }
  }
  return best
}

/** For each piece of ground, how many steps over land lead from it to one of these cells. */
export function steps(to: readonly number[]): Float32Array {
  const far = new Float32Array(SIDE * SIDE).fill(Infinity)
  let edge = [...to]
  for (const cell of edge) far[cell] = 0
  for (let step = 1; edge.length > 0; step++) {
    const next: number[] = []
    for (const cell of edge) {
      for (const [by] of STEPS) {
        const at = map.Array[cell + by]
        if (at === undefined || far[cell + by]! < Infinity || (at.Zones[ra.MZONE_NORMAL] === 0 && at.Cell_Building() === null)) continue
        far[cell + by] = step
        next.push(cell + by)
      }
    }
    edge = next
  }
  return far
}
