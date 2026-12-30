// Takes an army over the water when the enemy cannot be reached by land: the landing craft fetch it at the nearest shore, sail together and let it
// out where the enemy's guns are far away.

import * as ra from '../../src/engine/all.ts'
import type { Foot, General } from './general.ts'
import type { Mine } from './hands.ts'
import { danger, ways, type Ways } from './paths.ts'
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

/** A cell of water beside this piece of land, the nearest one by both ways, and not beside another berth. */
export function shore(sea: Ways, zone: number, price: (land: number) => number, taken: readonly number[]): number {
  let [best, least] = [-1, Infinity]
  for (let cell = 129; cell < 127 * 128; cell++) {
    if (sea.cost[cell]! === Infinity || taken.some((other) => apart(cell, other) < 3)) continue
    for (const step of NEXT) {
      if (zoneAt(cell + step) !== zone) continue
      const cost = sea.cost[cell]! + price(cell + step)
      if (cost < least) [best, least] = [cell, cost]
    }
  }
  return best
}

export class Landing {
  private readonly general: General
  /** Where each craft is to go. */
  private readonly berth = new Map<Foot, number>()
  private readonly tries = new Map<number, number>()
  private sailing = false
  private since = 0

  constructor(general: General) {
    this.general = general
  }

  /** `army` stands in one piece of land and can do nothing there. */
  step(army: readonly Foot[], goals: readonly Mine[]): void {
    const boarding = new Set<Mine>()
    const { hands } = this.general
    const craft = this.general.men.filter((o) => nameOf(o) === 'LST' && !this.general.led.has(o)) as Foot[]
    if (craft.length === 0) return
    const loaded = craft.filter((ship) => ship.Cargo.How_Many() > 0)
    if (this.sailing && loaded.length === 0) {
      this.sailing = false
      this.berth.clear()
    }
    const first = craft[0]!
    if (!this.sailing) {
      if (army.length === 0) return
      const land = ways(army[0]!)
      const taken: number[] = []
      for (const ship of craft) {
        const berth = this.berth.get(ship) ?? shore(ways(ship), zoneAt(cellOf(army[0]!)), (cell) => 2 * land.cost[cell]!, taken)
        if (berth < 0) continue
        taken.push(berth)
        this.berth.set(ship, berth)
        if (apart(cellOf(ship), berth) > 0) {
          if (!ra.Target_Legal(ship.NavCom) && !ship.IsDriving && ship.Cargo.How_Many() === 0) hands.click([ship], berth)
          if (apart(cellOf(ship), berth) > 1) continue
        }
        const free = ship.Techno_Type_Class().Max_Passengers() - ship.Cargo.How_Many()
        const next = army.filter((man) => !boarding.has(man)).sort((a, b) => a.Distance_Abstract(ship) - b.Distance_Abstract(ship)).slice(0, free)
        for (const man of next) {
          boarding.add(man)
          if (man.NavCom !== ship.As_Target() && hands.room > 10) hands.click([man], ship)
        }
      }
      const full = craft.every((ship) => ship.Cargo.How_Many() >= ship.Techno_Type_Class().Max_Passengers())
      if (loaded.length === 0) this.since = ra.Frame
      if (full || (loaded.length > 0 && ra.Frame - this.since > 2000)) {
        this.sailing = true
        this.berth.clear()
      }
      return
    }
    // The piece of land with the most of the enemy's buildings that a craft can get to
    const foes = this.general.foes
    const dangers = danger(foes, first)
    const sea = ways(first, dangers, 1)
    const zones = new Map<number, number>()
    for (const goal of goals) if (isBuilding(goal)) zones.set(zoneOf(goal), (zones.get(zoneOf(goal)) ?? 0) + 1)
    zones.delete(0)
    const taken = [...this.tries].filter(([, tries]) => tries > 40).map(([berth]) => berth)
    for (const ship of loaded) {
      let berth = this.berth.get(ship) ?? -1
      for (const [zone] of [...zones].sort((a, b) => b[1] - a[1])) if (berth < 0) berth = shore(sea, zone, (cell) => 5 * dangers[cell]!, taken)
      if (berth < 0) continue
      taken.push(berth)
      this.berth.set(ship, berth)
      if (apart(cellOf(ship), berth) <= 1) {
        if (ra.Frame % 60 < 15) hands.click([ship], ship)
        // Where the door does not open he tries another place
        const tries = (this.tries.get(berth) ?? 0) + 1
        this.tries.set(berth, tries)
        if (tries > 40) this.berth.delete(ship)
      } else if (ra.Frame % 45 < 15) {
        const way = ways(ship, dangers, 1).to(berth)
        const step = way[Math.min(8, way.length - 1)]
        if (step !== undefined) hands.click([ship], step)
      }
    }
  }
}
