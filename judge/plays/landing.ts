// Takes an army over the water when the enemy cannot be reached by land: the landing craft fetch it at the nearest shore, sail together and let it
// out where the enemy's guns are far away.

import * as ra from '../../src/engine/all.ts'
import type { Foot, General } from './general.ts'
import type { Mine } from './hands.ts'
import { beside, danger, ways, type Ways } from './paths.ts'
import { apart, cellOf, isBuilding, nameOf } from './player.ts'

const { Map: map } = ra
const NEXT = [-129, -128, -127, -1, 1, 127, 128, 129]
export const zoneAt = (cell: number, zone: number = ra.MZONE_NORMAL): number => map.Array[cell]?.Zones[zone] ?? 0

/** The zone of the land beside something that stands there, or 0. */
export function zoneOf(o: Mine): number {
  const cell = cellOf(o)
  for (let far = 0; far < 4; far++) {
    for (let y = -far; y <= far; y++) for (let x = -far; x <= far; x++) if (zoneAt(cell + 128 * y + x) !== 0) return zoneAt(cell + 128 * y + x)
  }
  return 0
}

/** A cell of water beside this piece of land, the nearest one by both ways, and some cells away from the berths of others. */
export function shore(sea: Ways, zone: number, price: (land: number) => number, taken: readonly number[], room = 3): number {
  let [best, least] = [-1, Infinity]
  for (let cell = 129; cell < 127 * 128; cell++) {
    if (sea.cost[cell]! === Infinity || taken.some((other) => apart(cell, other) < room)) continue
    for (const step of NEXT) {
      if (zoneAt(cell + step) !== zone) continue
      const cost = sea.cost[cell]! + price(cell + step)
      if (cost < least) [best, least] = [cell, cost]
    }
  }
  return best
}

const load = (ship: Foot): number => ship.Cargo.How_Many()
const idle = (o: Foot): boolean => !ra.Target_Legal(o.NavCom) && !o.IsDriving

export class Landing {
  private readonly general: General
  /** Where each craft takes people in, and where it lets them out. It has a berth from when it sets out until it is empty. */
  private readonly bay = new Map<Foot, number>()
  private readonly berth = new Map<Foot, number>()
  /** When its first man came aboard. */
  private readonly since = new Map<Foot, number>()
  /** How often a craft tried to open its door at a berth. */
  private readonly tries = new Map<number, number>()

  constructor(general: General) {
    this.general = general
  }

  /** Whether this craft is taking people in or out. */
  leads(ship: Foot): boolean {
    return this.bay.has(ship) || this.berth.has(ship)
  }

  /** `army` stands in one piece of land and can do nothing there. */
  step(army: readonly Foot[], goals: readonly Mine[]): void {
    const { foes, men } = this.general
    // Not the one that brings the first people of a mission
    const craft = (men as Foot[]).filter((o) => nameOf(o) === 'LST' && !this.general.led.has(o) && (load(o) === 0 || this.bay.has(o) || this.berth.has(o)))
    for (const list of [this.bay, this.berth, this.since]) for (const ship of list.keys()) if (!craft.includes(ship)) list.delete(ship)
    const [first] = craft
    if (first === undefined) return
    // The piece of land with the most of the enemy's buildings that a craft can get to
    const dangers = danger(foes, first)
    const sea = ways(first, dangers, 1)
    const count = new Map<number, number>()
    for (const goal of goals) if (isBuilding(goal)) count.set(zoneOf(goal), (count.get(zoneOf(goal)) ?? 0) + 1)
    count.delete(0)
    const beach = (zone: number, taken: readonly number[]) => shore(sea, zone, (cell) => 5 * dangers[cell]!, taken, 2)
    const there = [...count].sort((a, b) => b[1] - a[1]).map(([zone]) => zone).find((zone) => beach(zone, []) >= 0)
    if (there === undefined) return

    for (const ship of craft) {
      const berth = this.berth.get(ship)
      if (berth === undefined || load(ship) > 0) continue
      this.tries.delete(berth)
      this.berth.delete(ship)
    }
    // The first ones land together, the others when they are full
    const ready = craft.filter((ship) => load(ship) > 0 && (load(ship) >= ship.Techno_Type_Class().Max_Passengers() || ra.Frame - (this.since.get(ship) ?? ra.Frame) > 1500))
    const landed = men.filter((o) => o.Is_Weapon_Equipped() && zoneAt(cellOf(o)) === there).length
    const closed = [...this.tries].filter(([, tries]) => tries > 40).map(([berth]) => berth)
    if (landed >= 4 || ready.length >= Math.min(3, craft.length)) {
      for (const ship of ready) {
        const berth = this.berth.get(ship) ?? beach(there, [...this.berth.values(), ...closed])
        if (berth < 0) continue
        this.berth.set(ship, berth)
        this.bay.delete(ship)
        this.since.delete(ship)
      }
    }
    for (const [ship, berth] of this.berth) this.sail(ship, berth, dangers)
    const home = craft.filter((ship) => !this.berth.has(ship))
    if (army.length > 0 && home.length > 0) this.board(home, army, ways(first, dangers, 1, beach(there, [])))
  }

  private sail(ship: Foot, berth: number, dangers: Float32Array): void {
    if (apart(cellOf(ship), berth) === 0 || (apart(cellOf(ship), berth) === 1 && idle(ship))) {
      if (ra.Frame % 60 >= 15) return
      this.general.hands.click([ship], ship)
      // Where the door does not open it tries another place
      const tries = (this.tries.get(berth) ?? 0) + 1
      this.tries.set(berth, tries)
      if (tries > 40) this.berth.delete(ship)
    } else if (ra.Frame % 45 < 15) {
      const way = ways(ship, dangers, 1).to(berth)
      const step = way[Math.min(8, way.length - 1)]
      if (step !== undefined) this.general.hands.click([ship], step)
    }
  }

  /** The craft wait side by side where the way over the water is short, and the army goes there. */
  private board(craft: readonly Foot[], army: readonly Foot[], sea: Ways): void {
    const { hands } = this.general
    const zone = army.map((man) => zoneAt(cellOf(man))).find((one) => one !== 0) ?? 0
    const land = ways(army.find((man) => zoneAt(cellOf(man)) === zone) ?? army[0]!)
    const left = new Set(army)
    for (const ship of craft) {
      let bay = this.bay.get(ship) ?? -1
      if (bay < 0 || !NEXT.some((step) => zoneAt(bay + step) === zone)) bay = shore(sea, zone, (cell) => 0.5 * land.cost[cell]!, [...this.bay.values()])
      if (bay < 0) continue
      this.bay.set(ship, bay)
      if (cellOf(ship) !== bay) {
        if (idle(ship)) hands.click([ship], bay)
        if (apart(cellOf(ship), bay) > 1) continue
      }
      if (load(ship) > 0 && !this.since.has(ship)) this.since.set(ship, ra.Frame)
      const free = ship.Techno_Type_Class().Max_Passengers() - load(ship)
      const target = ship.As_Target()
      // Tanks first, and who is on his way already goes on
      const price = (man: Foot) => (man.NavCom === target ? 0 : apart(cellOf(man), bay) + (man.Strength < 200 ? 20 : 0))
      for (const man of [...left].sort((a, b) => price(a) - price(b)).slice(0, free)) {
        left.delete(man)
        if (man.NavCom !== target && hands.room > 10) hands.click([man], ship)
      }
    }
    const [bay] = this.bay.values()
    const place = bay === undefined ? -1 : beside(land, bay, 4)
    if (place >= 0) for (const man of left) if (apart(cellOf(man), place) > 9 && idle(man) && hands.room > 10) hands.click([man], place)
  }
}
