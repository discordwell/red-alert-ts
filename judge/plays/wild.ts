// A player who looks for trouble. He has the tinkerer's base, and does what players rarely do, often several things to the same object in one tick:
// special weapons at anybody, long queues of moves, selling what is being built, attacked, entered or repaired, getting in and out under fire, engineers, spies,
// thieves and Tanya in every door, mines, shots at his own.

import * as ra from '../../src/engine/all.ts'
import type { Hands, Mine } from './hands.ts'
import { alive, all, cellOf, isBuilding, nameOf, typeOf } from './player.ts'
import { RandomPlayer, Tinkerer } from './random.ts'

const { Map: map, OutList } = ra

const TYPES = [ra.RTTI_INFANTRYTYPE, ra.RTTI_UNITTYPE, ra.RTTI_VESSELTYPE, ra.RTTI_AIRCRAFTTYPE]
const names: Record<number, ra.TFixedIHeapClass<{ IniName: string } & object>> = {
  [ra.RTTI_INFANTRYTYPE]: ra.InfantryTypes, [ra.RTTI_UNITTYPE]: ra.UnitTypes, [ra.RTTI_VESSELTYPE]: ra.VesselTypes, [ra.RTTI_AIRCRAFTTYPE]: ra.AircraftTypes,
}
const RARE = /^(E6|SPY|THF|E7|DOG|MEDI|MECH|SHOK|MNLY|APC|TRAN|LST|MCV|MRJ|MGG|TRUK|HARV|DTRK|QTNK|CTNK|TTNK|STNK|CARR|MSUB)$/
/** What he sells seldom, or he would never fire what it takes them long to load. */
const DEAR = /^(FACT|IRON|PDOX|MSLO|STEK|ATEK|DOME|AFLD)$/
const CARRIERS = /^(APC|TRAN|LST|STNK)$/

export class WildPlayer extends Tinkerer {
  private readonly wild: readonly (readonly [number, () => void])[]
  /** What he has his eye on: he does the next things to it too. */
  private victim: Mine | undefined
  private readonly other: RandomPlayer

  constructor(hands: Hands, seed: number, mission: string) {
    super(hands, seed, mission)
    this.other = new RandomPlayer(hands, seed + 2000)
    const often = (most: number): number => this.dice.pick([0, most / 4, most, most, 2 * most])
    this.wild = [
      [often(20), () => this.aim()], [often(12), () => this.queue()], [often(14), () => this.trade()], [often(20), () => this.carry()], [often(16), () => this.enter()],
      [often(6), () => this.mine_field()], [often(8), () => this.betray()], [often(14), () => this.recruit()], [often(4), () => this.crowd()], [often(6), () => this.pile()],
    ]
  }

  override think(): void {
    super.think()
    // First he needs something to play with
    const { buildings } = this
    const is_founding = buildings.length < 14 && ra.Frame < 15000 && (buildings.some((b) => nameOf(b) === 'FACT') || this.men.some((o) => nameOf(o) === 'MCV'))
    if (this.hands.room < 30 || (is_founding && this.dice.below(30) > 0)) return
    this.other.think(is_founding || this.dice.chance(70))
    if (this.dice.below(5) > 0 || this.hands.room < 30) return
    if (this.victim !== undefined && (!alive(this.victim) || this.dice.chance(20))) this.victim = undefined
    for (let deeds = this.dice.pick([1, 1, 2, 3]); deeds > 0 && this.hands.room > 20; deeds--) {
      let at = this.dice.below(1 + this.wild.reduce((sum, [often]) => sum + often, 0) | 0)
      for (const [often, deed] of this.wild) {
        if (at < often) { deed(); break }
        at -= often
      }
    }
  }

  private get everybody(): Mine[] {
    return ([...all(ra.Units), ...all(ra.Vessels), ...all(ra.Buildings), ...all(ra.Infantry), ...all(ra.Aircraft)] as Mine[]).filter((o) => map.In_Radar(cellOf(o)))
  }
  private get own(): Mine[] {
    return [...(this.buildings as Mine[]), ...this.men]
  }
  private around(cell: number, far: number): number {
    const [x, y] = [ra.Cell_X(cell) + this.dice.below(2 * far + 1) - far, ra.Cell_Y(cell) + this.dice.below(2 * far + 1) - far]
    return ra.XY_Cell(Math.max(map.MapCellX, Math.min(map.MapCellX + map.MapCellWidth - 1, x)), Math.max(map.MapCellY, Math.min(map.MapCellY + map.MapCellHeight - 1, y)))
  }
  private anywhere(): number {
    // The edges more often than their size
    const [x, y] = [this.dice.pick([0, map.MapCellWidth - 1, this.dice.below(map.MapCellWidth), this.dice.below(map.MapCellWidth)]), this.dice.pick([0, map.MapCellHeight - 1, this.dice.below(map.MapCellHeight), this.dice.below(map.MapCellHeight)])]
    return ra.XY_Cell(map.MapCellX + x, map.MapCellY + y)
  }
  /** Something in the middle of something else: being built or sold, docked, burdened, aimed at. */
  private busy(list: Mine[]): Mine[] {
    const hunted = new Set(this.everybody.flatMap((o) => [o.TarCom, o.Is_Foot() ? (o as unknown as ra.FootClass).NavCom : 0]))
    return list.filter((o) => hunted.has(o.As_Target()) || o.In_Radio_Contact() || o.Cargo.How_Many() > 0 || o.Mission === ra.MISSION_CONSTRUCTION || o.Mission === ra.MISSION_DECONSTRUCTION ||
      o.Mission === ra.MISSION_ENTER || o.Mission === ra.MISSION_UNLOAD || o.Mission === ra.MISSION_MISSILE || (isBuilding(o) && (o as unknown as ra.BuildingClass).IsRepairing))
  }
  private one(list: Mine[]): Mine | undefined {
    const { dice } = this
    if (this.buildings.length < 5) list = list.filter((o) => nameOf(o) !== 'MCV')
    if (this.victim !== undefined && list.includes(this.victim) && dice.chance(60)) return this.victim
    const some = dice.chance(60) ? this.busy(list) : []
    const from = some.length > 0 ? some : list
    if (from.length === 0) return undefined
    return (this.victim = dice.pick(from))
  }

  private aim(): void {
    const { dice, hands, house } = this
    const pixel = (): number => dice.below(24)
    if (map.IsTargettingMode === ra.SPC_CHRONO2) {
      const object = ra.As_Techno(house.UnitToTeleport)
      if (object === null) return
      for (let i = 0; i < 20; i++) {
        const target = this.one(this.everybody)
        const cell = target !== undefined && dice.chance(70) ? this.around(cellOf(target), dice.below(3)) : this.anywhere()
        if (map.Array[cell]!.IsMapped && object.Can_Teleport_Here(cell)) return hands.give('SPECIAL_PLACE', ra.SPC_CHRONO2, cell, pixel(), pixel())
      }
      return
    }
    for (const weapon of dice.some([0, 1, 2, 3, 4, 5, 6], 7)) {
      if (!house.SuperWeapon[weapon]!.Is_Ready()) continue
      const target = this.one(dice.chance(50) ? this.own : this.everybody)
      const cell = weapon === ra.SPC_SONAR_PULSE ? 0 : target !== undefined && dice.chance(90) ? cellOf(target) : this.anywhere()
      hands.give('SPECIAL_PLACE', weapon, cell, pixel(), pixel())
      if (dice.chance(70)) return
    }
  }

  /** Many moves behind each other, to a few things and places again and again, sometimes in a circle. */
  private queue(): void {
    const { dice, hands } = this
    const men = this.men.filter((o) => o.What_Am_I() !== ra.RTTI_AIRCRAFT || dice.chance(20))
    if (men.length === 0) return
    const first = dice.pick(men)
    const group = [first, ...men.filter((o) => o !== first && first.Distance_Abstract(o) < 0x0800).slice(0, dice.below(3))]
    const goals: (Mine | number)[] = []
    for (let i = 1 + dice.below(4); i > 0; i--) goals.push(dice.chance(60) ? this.one(this.everybody.filter((o) => o !== first)) ?? this.anywhere() : this.around(cellOf(first), 12))
    if (dice.chance(20)) goals.push(first)
    for (let i = 2 + dice.below(12); i > 0 && hands.room > group.length; i--) hands.click(group, dice.pick(goals), { queue: true, alt: dice.chance(80) })
  }

  private trade(): void {
    const { dice, hands } = this
    const goods = ([...this.buildings, ...this.men] as Mine[]).filter((o) => o.Can_Demolish())
    const spare = goods.filter((o) => !isBuilding(o) || !DEAR.test(nameOf(o)) || dice.chance(4))
    const object = this.one(spare)
    if (object === undefined) return
    if (isBuilding(object) && dice.chance(30) && object.Can_Repair()) hands.give('REPAIR', object.As_Target())
    if (isBuilding(object) && this.buildings.length < 14 && !dice.chance(5)) return
    for (let i = dice.pick([1, 1, 1, 2, 3]); i > 0; i--) hands.give('SELL', object.As_Target())
    if (dice.chance(30)) for (const man of dice.some(this.men, 3)) hands.click([man], object, { alt: dice.chance(50) })
  }

  private carry(): void {
    const { dice, hands } = this
    const carriers = this.men.filter((o) => CARRIERS.test(nameOf(o)))
    if (carriers.length === 0) return this.recruit(CARRIERS)
    const ship = this.victim !== undefined && carriers.includes(this.victim) ? this.victim : (this.victim = dice.pick(carriers))
    const men = this.men.filter((o) => o !== ship && (o.What_Am_I() === ra.RTTI_INFANTRY || (nameOf(ship) === 'LST' && o.What_Am_I() === ra.RTTI_UNIT)))
    const near = men.filter((o) => ship.Distance_Abstract(o) < 0x1000)
    const foes = this.foes
    const full = ship.Cargo.How_Many() > 0
    const deed = dice.below(full ? 100 : 50)
    if (deed < 40 && men.length > 0) return hands.click(dice.some(near.length > 0 ? near : men, 1 + dice.below(7)), ship)
    if (deed < 50) return hands.click([ship], this.around(cellOf(ship), 6))
    if (deed < 70) return hands.click([ship], ship)
    if (deed < 85 && foes.length > 0) return hands.click([ship], this.around(cellOf(dice.pick(foes)), 3))
    if (deed < 90) return hands.click(dice.some(men, 3), ship, { ctrl: true })
    hands.click([ship], ship)
    hands.click([ship], this.around(cellOf(ship), 3), { queue: true })
  }

  /** Whoever can go into a building goes into any, together, and one that is being sold too. */
  private enter(): void {
    const { dice, hands } = this
    const men = this.men.filter((o) => /^(E6|SPY|THF|E7|MECH|MEDI|DOG)$/.test(nameOf(o)))
    if (men.length === 0) return this.recruit(/^(E6|SPY|THF|E7)$/)
    const group = dice.some(men, 1 + dice.below(4))
    const doors = this.everybody.filter((o) => isBuilding(o) && map.Array[cellOf(o)]!.IsMapped)
    const foreign = doors.filter((o) => !this.mine(o))
    const door = this.one(foreign.length > 0 && dice.chance(75) ? foreign : doors)
    if (door === undefined) return hands.click(group, this.anywhere())
    hands.click(group, door)
    if (this.mine(door) && door.Can_Demolish() && this.buildings.length > 14 && dice.chance(10)) hands.give('SELL', door.As_Target())
  }

  private mine_field(): void {
    const { dice, hands } = this
    const layers = this.men.filter((o) => nameOf(o) === 'MNLY')
    if (layers.length === 0) return this.recruit(/^MNLY$/)
    const layer = dice.pick(layers)
    if (dice.chance(60)) hands.click([layer], layer)
    else hands.click([layer], this.around(cellOf(layer), 8))
  }

  /** Shots at his own. */
  private betray(): void {
    const { dice, hands } = this
    const target = this.one(this.own.filter((o) => dice.chance(isBuilding(o) ? 20 : 100)))
    if (target === undefined) return
    const men = this.men.filter((o) => o !== target && o.Is_Weapon_Equipped()).sort((a, b) => target.Distance_Abstract(a) - target.Distance_Abstract(b)).slice(0, 12)
    hands.click(dice.some(men, 1 + dice.below(6)), target, { ctrl: true })
  }

  private recruit(what: RegExp = RARE): void {
    const { dice, hands, house } = this
    for (const rtti of dice.some(TYPES, TYPES.length)) {
      if (house.Fetch_Factory(rtti) !== null) continue
      const choice = this.offers(rtti).filter((id) => what.test(names[rtti]!.Raw_Ptr(id).IniName))
      if (choice.length > 0) return hands.give('PRODUCE', rtti, dice.pick(choice))
    }
  }

  /** As many soldiers and vehicles as the factories give, until the heaps are full. */
  private crowd(): void {
    const { hands, house } = this
    for (const rtti of TYPES) {
      const choice = this.offers(rtti)
      if (house.Fetch_Factory(rtti) === null && choice.length > 0) hands.give('PRODUCE', rtti, choice[0]!)
    }
  }

  /** Orders to the same few, one after the other in the same tick. */
  private pile(): void {
    const { dice, hands } = this
    const men = this.men
    if (men.length === 0) return
    const man = this.victim !== undefined && men.includes(this.victim) ? this.victim : (this.victim = dice.pick(men))
    for (let i = 2 + dice.below(5); i > 0 && hands.room > 10; i--) {
      const target = this.one(this.everybody)
      const deed = dice.below(8)
      if (deed === 0) hands.give('IDLE', man.As_Target())
      else if (deed === 1) hands.give('SCATTER', man.As_Target())
      else if (deed === 2) hands.click([man], man)
      else if (deed === 3) hands.click([man], this.anywhere(), { queue: dice.chance(30) })
      else if (deed === 4) hands.click([man], this.around(cellOf(man), 5), { ctrl: true, alt: dice.chance(50) })
      else if (target !== undefined) hands.click([man], target, { ctrl: dice.chance(20), alt: dice.chance(20), queue: dice.chance(20) })
    }
    if (OutList.Count > 40) return
    if (man.Can_Demolish() && dice.chance(30)) hands.give('SELL', man.As_Target())
  }
}
