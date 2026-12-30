// A player who wants to win. He builds a base, digs for ore, gathers an army, and leads it from one enemy to the next until none is left. Missions
// that ask for something else have a script in missions.ts, which takes the people it needs out of the general's hands. He knows where everybody is,
// as somebody who plays the mission for the tenth time, but he only clicks on what the game lets a player click on.

import * as ra from '../../src/engine/all.ts'
import { inReach, spot, type Hands, type Mine } from './hands.ts'
import { Landing, zoneAt } from './landing.ts'
import { SCRIPTS, type Script } from './missions.ts'
import { beside, danger, steps, ways, type Ways } from './paths.ts'
import { alive, apart, cellOf, HARMLESS, isBuilding, nameOf, Player, typeOf } from './player.ts'

const { Map: map } = ra
export type Foot = Mine & ra.FootClass

interface Walk {
  /** How near is there. */
  near?: number
  fear?: number
  shoot?: boolean
  /** Stops him. */
  until?: () => boolean
}

/** From the best to the worst. */
const TANKS = ['4TNK', '3TNK', '2TNK', '1TNK', 'JEEP', 'APC']
const PLANTS = [ra.STRUCT_ADVANCED_POWER, ra.STRUCT_POWER]
const GUNS = [ra.STRUCT_TESLA, ra.STRUCT_FLAME_TURRET, ra.STRUCT_TURRET, ra.STRUCT_PILLBOX, ra.STRUCT_CAMOPILLBOX]

const torpedoes = (who: Foot): boolean => who.Techno_Type_Class().PrimaryWeapon?.Bullet?.IsSubSurface ?? false

/** Whether a torpedo gets from one cell to the other: it bursts on land. */
function clear(from: number, to: number): boolean {
  const far = apart(from, to)
  const [dx, dy] = [(ra.Cell_X(to) - ra.Cell_X(from)) / far, (ra.Cell_Y(to) - ra.Cell_Y(from)) / far]
  for (let i = 1; i < far; i++) if (map.Array[ra.XY_Cell(Math.round(ra.Cell_X(from) + i * dx), Math.round(ra.Cell_Y(from) + i * dy))]!.Land_Type() !== ra.LAND_WATER) return false
  return true
}

export class General extends Player {
  /** Whom a script leads. The general leaves them alone. */
  readonly led = new Set<Mine>()
  /** How the general goes about it. A script may change it. */
  readonly plan = {
    /** So many fighters go out together. */
    wave: 14,
    harvesters: 5,
    refineries: 3,
    barracks: 3,
    guns: 4,
    infantry: 12,
    /** Which part of the army shoots from afar. */
    artillery: 0.2,
    build: true,
    /** Buildings that are enough for a script, in this order, in place of a whole base. Then the script makes the men and ships too. */
    order: null as readonly number[] | null,
    /** Whether he also builds one of each kind that he does not need. */
    everything: false,
    /** Whether damaged tanks go back to the workshop. */
    heal: true,
    attack: true,
    /** Whether he makes ships. He finds out by himself when nothing is left to do on land. */
    ships: false,
    /** Warships before the first landing craft. */
    escort: 3,
    /** How many warships he keeps, and after how many vehicles the money goes into ships. */
    fleet: 12,
    army: 16,
    /** How many landing craft he makes for an army that is cut off from the enemy, and how many land before they go on. */
    craft: 3,
    landed: 13,
    /** How much he hurries to found his base, rather than to find a good place. */
    haste: 1,
    /** How much he keeps his base away from the enemy's ships. */
    inland: 2,
    /** Whether the yard has to stand near the water. */
    shore: false,
    /** Which enemies are worth going for. */
    goal: (foe: Mine): boolean => !HARMLESS.test(nameOf(foe)),
    /** Whom nobody shoots at, whatever weapon he has. */
    spare: (_foe: Mine): boolean => false,
  }
  private readonly script: Script | null
  private wave = new Set<Mine>()
  private readonly told = new Map<Mine, number>()
  /** Whom each one was sent against last, and when. */
  private readonly shown = new Map<Mine, readonly [number, number]>()
  private readonly landing = new Landing(this)
  private readonly resting = new Set<Foot>()
  private home = -1
  private tries = 0

  constructor(hands: Hands, seed: number, mission: string) {
    super(hands, seed)
    hands.marks = false
    // No plan is the best for every mission, so another seed is another general
    if (seed !== 1) {
      const { dice } = this
      Object.assign(this.plan, {
        wave: dice.pick([6, 10, 14, 20, 28]), guns: dice.pick([1, 2, 4, 6, 9]), infantry: dice.pick([4, 12, 20]), refineries: dice.pick([1, 2, 3, 3]),
        harvesters: dice.pick([2, 4, 6]), artillery: dice.pick([0, 0.1, 0.2, 0.4]), heal: dice.chance(70), inland: dice.pick([0, 0.5, 2]), haste: dice.pick([1, 1, 4]), escort: dice.pick([1, 3, 5]), craft: dice.pick([3, 3, 5]),
      })
    }
    this.script = SCRIPTS[mission]?.(this) ?? null
  }

  override think(): void {
    // The place of somebody who died goes to somebody new, whom no script leads
    for (const man of this.led) if (!man.IsActive) this.led.delete(man)
    this.script?.next()
    if (ra.Frame % 10 === 3) this.keep()
    if (ra.Frame % 15 === 7) this.lead()
  }

  // ---- For the scripts: each of these goes on for many ticks

  *wait(ticks: number): Script {
    for (let i = 0; i < ticks; i++) yield
  }

  /** The people of these types, whom the script leads from now on. */
  take(names: RegExp): Foot[] {
    const found = this.men.filter((o) => names.test(nameOf(o))) as Foot[]
    for (const man of found) this.led.add(man)
    return found
  }

  /** Waits for somebody of this type to appear, and takes him. */
  *meet(names: RegExp): Generator<void, Foot, void> {
    for (;;) {
      const [man] = this.take(names)
      if (man !== undefined) return man
      yield
    }
  }

  /** Waits for somebody of this type on the map, of whatever house. */
  *sight(names: RegExp): Generator<void, Mine, void> {
    for (;;) {
      const heaps = [ra.Units, ra.Infantry, ra.Aircraft, ra.Vessels, ra.Buildings] as unknown as ra.TFixedIHeapClass<Mine>[]
      const found = heaps.flatMap((heap) => heap.ActivePointers.filter((o) => alive(o) && names.test(nameOf(o))))[0]
      if (found !== undefined) return found
      yield
    }
  }

  /**
   * Leads some people to a cell, around the enemy's guns, and lets them shoot at what comes near. True when the first is there, false when he is dead.
   * `fear` is how many cells of detour a point of danger is worth.
   */
  *walk(who: readonly Foot[], cell: number, { near = 1, fear = 1, shoot = true, until = () => false }: Walk = {}): Generator<void, boolean, void> {
    const [first] = who as [Foot]
    const { ID } = first
    let next = -1
    for (;;) {
      if (!alive(first) || first.ID !== ID) return false
      if (apart(cellOf(first), cell) <= near || until()) return true
      if (ra.Frame % 5 === 0) {
        const people = who.filter(alive)
        const harm = first.Techno_Type_Class().PrimaryWeapon?.WarheadPtr?.Modifier
        const kills = harm !== undefined && ra.Raw(harm[ra.ARMOR_STEEL]!) < 40 // Tanya's pistols do nothing to a tank
        const guns = danger(this.foes.filter((foe) => !shoot || !kills || foe.What_Am_I() !== ra.RTTI_INFANTRY), first)
        // Only who is in reach already, so that nobody is drawn into the guns
        const near = shoot && guns[cellOf(first)] === 0 ? this.foes.filter((foe) => (!kills || foe.What_Am_I() === ra.RTTI_INFANTRY) && first.In_Range_Object_Int(foe, 0)) : []
        const idle = this.fight(people, near, 7)
        if (idle.length > 0) {
          const way = ways(first, guns, fear).to(this.free(first, cell))
          const step = way[Math.min(6, way.length - 1)]
          for (const man of idle) {
            if (step !== undefined && (!ra.Target_Legal(man.NavCom) || ra.Target_Legal(man.TarCom) || (step !== next && ra.Frame % 15 === 0))) this.hands.click([man], step)
          }
          next = step ?? -1
        }
      }
      yield
    }
  }

  /** Which of these cells he comes to first, or -1. */
  closest(who: Foot, cells: readonly number[], fear = 1): number {
    const found = ways(who, danger(this.foes, who), fear)
    let [best, least] = [-1, Infinity]
    for (const cell of cells) if (found.cost[cell]! < least) [best, least] = [cell, found.cost[cell]!]
    return best
  }

  /** The nearest cell to this one that somebody can go to. */
  private free(who: Foot, cell: number): number {
    const found = ways(who)
    for (let far = 0; far < 6; far++) {
      const at = beside(found, cell, far)
      if (at >= 0) return at
    }
    return cell
  }

  /** Clicks on an object until it is gone, or until `until`. */
  *press(who: readonly Foot[], on: ra.ObjectClass, until: () => boolean = () => false): Script {
    while (alive(on) && !until() && who.some(alive)) {
      if (ra.Frame % 30 === 0) for (const man of who) if (alive(man) && !ra.Target_Legal(man.NavCom) && !ra.Target_Legal(man.TarCom)) this.hands.click([man], on)
      yield
    }
  }

  // ---- The base

  private keep(): void {
    if (map.IsRepairActive) for (const b of this.buildings) {
      if (b.Can_Repair() && !b.IsRepairing && typeOf(b).MaxStrength >= 40 && this.house.Available_Money() > 300) this.hands.give('REPAIR', b.As_Target())
    }
    if (ra.Frame % 30 === 3) {
      this.deploy()
      this.unload()
    }
    this.dig()
    this.pawn()
    if (this.plan.build) this.build()
    if (this.plan.order === null) this.train()
  }

  /** Whether he can make tanks. Without them the men have to do it. */
  private get tanks(): boolean {
    return this.count(ra.STRUCT_WEAP) > 0
  }

  private count(type: number): number {
    return this.buildings.filter((b) => typeOf(b).Type === type).length
  }

  /** Drives the construction vehicle to a place with room for a yard, near ore, and unfolds it. */
  private deploy(): void {
    if (this.count(ra.STRUCT_CONST) > 0) return
    for (const mcv of this.men.filter((o) => nameOf(o) === 'MCV' && !this.led.has(o)) as Foot[]) {
      if (mcv.Mission === ra.MISSION_UNLOAD || ra.Target_Legal(mcv.NavCom) || mcv.IsDriving) continue
      if (this.home === cellOf(mcv) && this.tries++ < 5) {
        this.hands.click([mcv], mcv)
        continue
      }
      this.tries = 0
      this.home = -1
      const yard = ra.BuildingTypeClass.As_Reference(ra.STRUCT_CONST)
      const found = ways(mcv, danger(this.foes, mcv), 1)
      const ore = this.ore(true).filter((_, i) => i % 7 === 0)
      const guns = this.foes.some((foe) => foe.What_Am_I() === ra.RTTI_VESSEL)
      const water = this.plan.shore || guns ? this.sea.filter((_, i) => i % 5 === 0) : []
      let least = Infinity
      for (let cell = 129; cell < 128 * 128; cell++) {
        const cost = found.cost[cell]!
        if (this.plan.haste * cost >= least || !yard.Legal_Placement(cell - 129)) continue
        // Room for the rest of the base
        let room = 0
        for (let y = -6; y <= 6; y += 2) for (let x = -6; x <= 6; x += 2) if (zoneAt(cell + 128 * y + x) !== 0) room++
        const away = (49 - room) / 3 + ore.reduce((min, other) => Math.min(min, apart(cell, other)), 40)
        // Near the water, or out of reach of the ships
        const wet = water.reduce((min, other) => Math.min(min, apart(cell, other)), 25)
        const price = this.plan.haste * cost + away + (this.plan.shore ? 4 * wet : guns ? this.plan.inland * (25 - wet) : 0)
        if (price < least) [least, this.home] = [price, cell]
      }
      if (this.home >= 0) this.hands.click([mcv], this.home)
    }
  }

  /** Lets the first people out of the landing craft that brought them, at the nearest shore. */
  private unload(): void {
    if (this.count(ra.STRUCT_CONST) > 0) return
    for (const ship of this.men.filter((o) => o.What_Am_I() === ra.RTTI_VESSEL && !this.led.has(o) && o.Cargo.How_Many() > 0) as Foot[]) {
      if (ra.Target_Legal(ship.NavCom) || ship.IsDriving) continue
      const land = map.Array.filter((cell) => cell.Zones[ra.MZONE_NORMAL] !== 0).map((cell) => cell.ID)
      const beach = this.closest(ship, land.flatMap((cell) => [cell - 1, cell + 1, cell - 128, cell + 128]))
      if (beach < 0) continue
      this.hands.click([ship], apart(cellOf(ship), beach) <= 1 ? ship : beach)
    }
  }

  /** Without a refinery and without money he sells what he can do without, until there is enough for one. */
  private pawn(): void {
    if (ra.Frame % 300 !== 3 || this.count(ra.STRUCT_REFINERY) > 0 || this.count(ra.STRUCT_CONST) === 0 || this.house.Available_Money() > 100) return
    const goods = [ra.STRUCT_REPAIR, ra.STRUCT_SOVIET_TECH, ra.STRUCT_ADVANCED_TECH, ra.STRUCT_STORAGE, ra.STRUCT_SUB_PEN, ra.STRUCT_SHIP_YARD, ra.STRUCT_TESLA, ra.STRUCT_TURRET, ra.STRUCT_RADAR]
    const piece = goods.flatMap((type) => this.buildings.filter((b) => typeOf(b).Type === type && b.Can_Demolish()))[0]
    if (piece !== undefined) this.hands.give('SELL', piece.As_Target())
  }

  private dig(): void {
    if (ra.Frame % 50 !== 3) return
    for (const harvester of this.men.filter((o) => nameOf(o) === 'HARV' && !this.led.has(o)) as Foot[]) {
      if (harvester.Mission !== ra.MISSION_GUARD || ra.Target_Legal(harvester.NavCom)) continue
      const found = ways(harvester)
      const ore = this.ore(true).filter((cell) => found.cost[cell]! < Infinity).sort((a, b) => found.cost[a]! - found.cost[b]!)[0]
      if (ore !== undefined) this.hands.click([harvester], ore)
    }
  }

  /** Where ore lies, under the shroud too if he knows the map. */
  private ore(everywhere = false): number[] {
    return map.Array.filter((cell) => cell.Land_Type() === ra.LAND_TIBERIUM && (everywhere || cell.IsMapped)).map((cell) => cell.ID)
  }

  /** What to build next, or -1. */
  private wish(can: readonly number[]): number {
    const { house } = this
    if (this.plan.order !== null) {
      const have = this.buildings.map((b) => typeOf(b).Type)
      const next = this.plan.order.find((type) => !have.includes(type) || have.splice(have.indexOf(type), 1).length === 0) ?? -1
      return can.includes(next) ? next : -1
    }
    const yard = [ra.STRUCT_SHIP_YARD, ra.STRUCT_SUB_PEN]
    const wants: [readonly number[], number][] = [
      [[ra.STRUCT_POWER], 1], [[ra.STRUCT_REFINERY], 1], [[ra.STRUCT_BARRACKS, ra.STRUCT_TENT], can.includes(ra.STRUCT_WEAP) || this.tanks ? 1 : this.plan.barracks], [[ra.STRUCT_WEAP], 1], [GUNS, Math.min(2, this.plan.guns)],
      [[ra.STRUCT_REFINERY], Math.min(2, this.plan.refineries)], [yard, this.plan.ships ? 1 : 0], [[ra.STRUCT_RADAR], 1],
      [[ra.STRUCT_REPAIR], 1], [[ra.STRUCT_SOVIET_TECH, ra.STRUCT_ADVANCED_TECH], 1], [[ra.STRUCT_REFINERY], this.plan.refineries],
      [[ra.STRUCT_SAM, ra.STRUCT_AAGUN], this.foes.some((foe) => foe.What_Am_I() === ra.RTTI_AIRCRAFT) ? 2 : 0],
      [GUNS, this.plan.guns], [[ra.STRUCT_WEAP], 2],
    ]
    const plant = PLANTS.find((type) => can.includes(type))
    if (house.Power < house.Drain + 30 && plant !== undefined) return plant
    if (house.Capacity > 0 && house.Tiberium > house.Capacity * 0.8 && can.includes(ra.STRUCT_STORAGE)) return ra.STRUCT_STORAGE
    for (const [types, number] of wants) {
      const type = types.find((one) => can.includes(one))
      if (type === undefined || types.reduce((sum, one) => sum + this.count(one), 0) >= number) continue
      // The base grows toward the sea until a yard for ships finds room
      if (types === yard && !this.coast(type)) return house.Available_Money() > 700 ? ra.STRUCT_POWER : -1
      if (house.Power < house.Drain + ra.BuildingTypes.Raw_Ptr(type).Drain && plant !== undefined) return plant
      return type
    }
    return this.plan.everything ? (can.find((type) => this.count(type) === 0 && !ra.BuildingTypes.Raw_Ptr(type).IsWall) ?? -1) : -1
  }

  /** Water that ships can use: the largest piece of it. */
  private get sea(): number[] {
    const pieces = new Map<number, number[]>()
    for (const cell of map.Array) {
      const zone = cell.Zones[ra.MZONE_WATER]!
      if (zone === 0 || !map.In_Radar(cell.ID)) continue
      const piece = pieces.get(zone) ?? []
      piece.push(cell.ID)
      pieces.set(zone, piece)
    }
    return [...pieces.values()].reduce((most, piece) => (piece.length > most.length ? piece : most), [])
  }

  /** Whether a yard for ships finds room beside the base. */
  private coast(type: number): boolean {
    const yard = ra.BuildingTypes.Raw_Ptr(type)
    const own = this.buildings.map(cellOf)
    return this.sea.some((cell) => own.some((other) => apart(other, cell) < 8) && yard.Legal_Placement(cell) !== 0 && map.Passes_Proximity_Check(yard, this.house.Class, yard.Occupy_List(true), cell))
  }

  private build(): void {
    const factory = this.house.Fetch_Factory(ra.RTTI_BUILDINGTYPE)
    if (factory === null) {
      const type = this.wish(this.offers(ra.RTTI_BUILDINGTYPE))
      if (type >= 0 && this.house.Available_Money() > 100) this.hands.give('PRODUCE', ra.RTTI_BUILDINGTYPE, type)
    } else if (factory.Has_Completed() && this.buildings.length > 0) {
      const building = factory.Get_Object() as ra.BuildingClass | null
      const cell = building === null ? -1 : this.site(building)
      if (cell >= 0) this.hands.give('PLACE', ra.RTTI_BUILDING, cell)
      else if (ra.Frame % 500 === 3) this.hands.give('ABANDON', ra.RTTI_BUILDINGTYPE)
    }
  }

  /** The best place for a finished building. */
  private site(building: ra.BuildingClass): number {
    const own = this.buildings
    const { Type } = typeOf(building)
    const middle = cellOf(own.find((b) => typeOf(b).Type === ra.STRUCT_CONST) ?? own[0]!)
    const cells = new Set<number>()
    for (const b of own) {
      const at = cellOf(b)
      for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) cells.add(at + 128 * y + x)
    }
    const ore = Type === ra.STRUCT_REFINERY ? this.ore() : []
    const shore = Type === ra.STRUCT_POWER && this.plan.ships && this.count(ra.STRUCT_SHIP_YARD) + this.count(ra.STRUCT_SUB_PEN) === 0 ? steps(this.sea) : null
    const foes = GUNS.includes(Type) ? this.foes.filter((foe) => this.plan.goal(foe) && isBuilding(foe)) : []
    const nearest = (cell: number, list: readonly number[]) => list.reduce((least, other) => Math.min(least, apart(cell, other)), 60)
    const foesAt = foes.map(cellOf)
    const [w, h] = [typeOf(building).Width(), typeOf(building).Height()]
    let [best, least] = [-1, Infinity]
    for (const cell of cells) {
      if (cell < 0 || cell >= 128 * 128 || !this.fits(building, cell)) continue
      // A lane of one cell around each building keeps the base open
      let tight = 0
      for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) if (map.Array[cell + 128 * y + x]?.Cell_Building() != null) tight++
      // Nor may it close a way, or whoever is behind it never gets out
      const ring: number[] = []
      for (let x = -1; x < w; x++) ring.push(cell - 128 + x)
      for (let y = -1; y < h; y++) ring.push(cell + 128 * y + w)
      for (let x = w; x > -1; x--) ring.push(cell + 128 * h + x)
      for (let y = h; y > -1; y--) ring.push(cell + 128 * y - 1)
      if (ring.filter((at, i) => zoneAt(at) !== 0 && zoneAt(ring.at(i - 1)!) === 0).length > 1) tight += 10
      const score = shore !== null && shore[cell]! < Infinity ? 4 * shore[cell]! + tight : tight * 2 + (ore.length > 0 ? 2 * nearest(cell, ore) : foesAt.length > 0 ? nearest(cell, foesAt) : apart(cell, middle))
      if (score < least) [best, least] = [cell, score]
    }
    return best
  }

  /** The way out was blocked when it was ready, and the game does not try again by itself. A click on it while the door is still in use or gone would call it off. */
  private release(factory: ra.FactoryClass | null, rtti: number): void {
    if (factory?.Has_Completed() && factory.Get_Object()?.Who_Can_Build_Me(false, false)) this.hands.give('PLACE', rtti, -1)
  }

  private train(): void {
    const money = this.house.Available_Money()
    const men = this.men
    const start = (rtti: number, type: number | undefined) => {
      const factory = this.house.Fetch_Factory(rtti)
      if (factory === null) {
        if (type !== undefined) this.hands.give('PRODUCE', rtti, type)
      } else this.release(factory, rtti)
    }
    // Who found the door blocked waits inside for another click
    if (ra.Frame % 60 === 3) for (const rtti of [ra.RTTI_INFANTRYTYPE, ra.RTTI_UNITTYPE, ra.RTTI_VESSELTYPE]) this.release(this.house.Fetch_Factory(rtti), rtti)
    const army = men.filter((o) => o.What_Am_I() === ra.RTTI_UNIT && o.Is_Weapon_Equipped()).length
    const craft = men.filter((o) => nameOf(o) === 'LST').length
    const warships = men.filter((o) => o.What_Am_I() === ra.RTTI_VESSEL).length - craft
    // An army that is large enough waits for its ships
    const fleet = this.plan.ships && this.offers(ra.RTTI_VESSELTYPE).length > 0
    const units = this.offers(ra.RTTI_UNITTYPE)
    const named = (name: string) => units.find((type) => ra.UnitTypes.Raw_Ptr(type).IniName === name)
    const refineries = this.count(ra.STRUCT_REFINERY)
    const harvesters = men.filter((o) => nameOf(o) === 'HARV').length
    if (refineries > 0 && harvesters < Math.min(this.plan.harvesters, refineries + 1) && named('HARV') !== undefined) start(ra.RTTI_UNITTYPE, named('HARV'))
    else if (money > 500 && !(fleet && army >= this.plan.army)) {
      const guns = men.filter((o) => /^(V2RL|ARTY)$/.test(nameOf(o))).length
      const tank = TANKS.map(named).find((type) => type !== undefined)
      start(ra.RTTI_UNITTYPE, guns < this.plan.artillery * (men.length - 8) ? (named('V2RL') ?? named('ARTY') ?? tank) : tank)
    }
    const infantry = men.filter((o) => o.What_Am_I() === ra.RTTI_INFANTRY).length
    if (money > (this.tanks ? 1200 : 200) && infantry < (this.tanks ? this.plan.infantry : 45)) {
      const offers = this.offers(ra.RTTI_INFANTRYTYPE).filter((type) => /^E[123]$/.test(ra.InfantryTypes.Raw_Ptr(type).IniName))
      if (offers.length > 0) start(ra.RTTI_INFANTRYTYPE, this.dice.pick(offers))
    }
    if (fleet && money > (army >= this.plan.army ? 200 : 1000)) {
      const offers = this.offers(ra.RTTI_VESSELTYPE)
      const ships = offers.filter((type) => type !== ra.VESSEL_TRANSPORT)
      if (offers.includes(ra.VESSEL_TRANSPORT) && craft < this.plan.craft && (warships >= this.plan.escort || ships.length === 0 || money > 4000)) start(ra.RTTI_VESSELTYPE, ra.VESSEL_TRANSPORT)
      else if (ships.length > 0 && warships < this.plan.fleet) start(ra.RTTI_VESSELTYPE, this.dice.pick(ships))
    }
  }

  // ---- The army

  /** Whether one can hurt the other at all. */
  private hurts(who: Mine, foe: Mine): boolean {
    const what = who.What_Weapon_Should_I_Use(foe.As_Target())
    const type = who.Techno_Type_Class()
    const weapon = what === 0 ? type.PrimaryWeapon : type.SecondaryWeapon
    if (weapon === null || weapon.Bullet === null) return false
    if (foe.What_Am_I() === ra.RTTI_VESSEL && foe.IsCloakable) return [type.PrimaryWeapon, type.SecondaryWeapon].some((one) => one?.Bullet?.IsAntiSub)
    if (weapon.Bullet.IsSubSurface && map.Array[cellOf(foe)]!.Land_Type() !== ra.LAND_WATER) return false
    if (foe.What_Am_I() === ra.RTTI_AIRCRAFT && foe.Height > 0) return weapon.Bullet.IsAntiAircraft
    return ra.Raw(weapon.WarheadPtr!.Modifier[foe.Class_Of().Armor]!) > 0x10
  }

  /** Sends a few damaged tanks to the workshop, and leaves them alone until they are whole. */
  private heal(): void {
    const shop = this.buildings.find((b) => typeOf(b).Type === ra.STRUCT_REPAIR)
    const health = (man: Foot) => man.Strength / man.Class_Of().MaxStrength
    for (const man of this.resting) if (shop === undefined || !alive(man) || health(man) > 0.9) this.resting.delete(man)
    if (shop === undefined) return
    const zone = zoneAt(cellOf(shop) + 256)
    for (const man of this.men as Foot[]) {
      if (this.resting.size >= 4) break
      if (man.What_Am_I() === ra.RTTI_UNIT && man.Is_Weapon_Equipped() && !this.led.has(man) && health(man) < 0.45 && zoneAt(cellOf(man)) === zone) this.resting.add(man)
    }
    for (const man of this.resting) {
      if (this.hands.room > 10 && !ra.Target_Legal(man.NavCom) && !man.In_Radio_Contact()) this.hands.click([man], shop)
    }
  }

  private lead(): void {
    const foes = this.foes
    if (this.plan.heal) this.heal()
    const fighters = this.men.filter((o) => o.Is_Weapon_Equipped() && !this.led.has(o) && !this.resting.has(o as Foot) && !/^(HARV|MEDI|SPY|THF|E6|E7|MNLY)$/.test(nameOf(o)))
    // Nobody runs after an aircraft
    const goals = foes.filter((foe) => foe.What_Am_I() !== ra.RTTI_AIRCRAFT && this.plan.goal(foe))
    const own = this.buildings.map(cellOf)
    const { base } = this
    const threats = foes.filter((foe) => !isBuilding(foe) && !HARMLESS.test(nameOf(foe)) && own.some((cell) => apart(cell, cellOf(foe)) < 9))
    for (const man of this.wave) if (!alive(man) || this.led.has(man)) this.wave.delete(man)
    for (const kind of ['land', 'sea', 'air']) {
      const kindOf = (o: Mine) => (o.What_Am_I() === ra.RTTI_VESSEL ? 'sea' : o.What_Am_I() === ra.RTTI_AIRCRAFT ? 'air' : 'land')
      const people = fighters.filter((o) => kindOf(o) === kind) as Foot[]
      const reserve = people.filter((o) => !this.wave.has(o))
      const makers = this.buildings.some((b) => [ra.STRUCT_WEAP, ra.STRUCT_TENT, ra.STRUCT_BARRACKS].includes(typeOf(b).Type as never))
      if (this.plan.attack && (reserve.length >= (kind !== 'land' ? 3 : this.tanks ? this.plan.wave : 2 * this.plan.wave) || !makers)) for (const man of reserve) this.wave.add(man)
      // Who was landed somewhere is out already
      if (kind === 'land') for (const man of reserve) if (base.length > 0 && zoneAt(cellOf(man)) !== 0 && !base.includes(zoneAt(cellOf(man)))) this.wave.add(man)
      const out = people.filter((o) => this.wave.has(o))
      const home = people.filter((o) => !this.wave.has(o))
      if (kind !== 'sea') this.fight(home, threats, 40)
      if (kind === 'land') this.campaign(out, foes, goals)
      else if (out.length > 0) this.march(out, foes, goals)
      if (kind === 'sea') this.anchor(this.men.filter((o) => o.What_Am_I() === ra.RTTI_VESSEL && !this.led.has(o) && o.Cargo.How_Many() === 0 && !this.landing.leads(o as Foot)) as Foot[])
    }
  }

  /** Ships do not go out one by one. They wait a little way off, so that the next one can leave the yard. */
  private anchor(ships: readonly Foot[]): void {
    const yard = this.buildings.find((b) => [ra.STRUCT_SHIP_YARD, ra.STRUCT_SUB_PEN].includes(typeOf(b).Type as never))
    if (yard === undefined) return
    const tight = ships.filter((ship) => apart(cellOf(ship), cellOf(yard)) < 5 && !ra.Target_Legal(ship.NavCom))
    if (tight.length === 0) return
    const roads = this.sea.filter((cell) => apart(cell, cellOf(yard)) >= 5 && apart(cell, cellOf(yard)) <= 9)
    if (roads.length > 0) for (const ship of tight) this.hands.click([ship], this.dice.pick(roads))
  }

  /** The pieces of land where he has buildings. */
  private get base(): number[] {
    return this.buildings.map((b) => zoneAt(cellOf(b) + 128 * typeOf(b).Height()))
  }

  /** Each piece of land by itself: who has enemies there goes for them, and the others are fetched over the water. */
  private campaign(army: readonly Foot[], foes: readonly Mine[], goals: readonly Mine[]): void {
    const zones = new Map<number, Foot[]>()
    for (const man of army) {
      const zone = zoneAt(cellOf(man)) || zoneAt(cellOf(man) + 1) || zoneAt(cellOf(man) - 1) || zoneAt(cellOf(man) + 128) || zoneAt(cellOf(man) - 128)
      zones.set(zone, [...(zones.get(zone) ?? []), man])
    }
    const base = this.base
    let stuck: Foot[] = []
    for (const [zone, people] of zones) {
      const abroad = base.length > 0 && !base.includes(zone)
      if (abroad && people.length < this.plan.landed && this.men.some((o) => nameOf(o) === 'LST')) {
        this.sweep(this.fight(people, foes, 9), foes)
      } else if (!this.march(people, foes, goals)) {
        if (people.length >= 6) this.plan.ships = true
        if (people.length > stuck.length) stuck = people
      }
    }
    if (this.plan.ships) this.landing.step(stuck, goals)
  }

  /** Gives each one an enemy to shoot at, the nearest armed one first. Says who has none. */
  private fight(group: readonly Foot[], foes: readonly Mine[], far: number): Foot[] {
    const idle: Foot[] = []
    const seen = foes.filter((foe) => inReach(foe) && spot(foe) !== undefined && foe.Cloak !== ra.CLOAKED && !this.plan.spare(foe) && (this.plan.goal(foe) || foe.Is_Weapon_Equipped()))
    for (const man of group) {
      if (this.hands.room < 10) break
      const at = cellOf(man)
      const near = seen.filter((foe) => apart(at, cellOf(foe)) <= far && this.hurts(man, foe) && this.reaches(man, foe))
      if (near.length === 0) {
        idle.push(man)
        continue
      }
      const worth = (foe: Mine) => man.Distance_Abstract(foe) / 256 + (foe.Is_Weapon_Equipped() ? 0 : 5) + (foe.As_Target() === man.TarCom ? -2 : 0)
      const foe = near.reduce((best, other) => (worth(other) < worth(best) ? other : best))
      const target = foe.As_Target()
      const [last, when] = this.shown.get(man) ?? [0, 0]
      if (man.TarCom === target || (last === target && ra.Frame - when < 120)) continue
      this.shown.set(man, [target, ra.Frame])
      this.hands.click([man], foe)
    }
    return idle
  }

  /** Lets tanks shoot at the ground where mines lie before they drive there. Says who has none in reach. */
  private sweep(group: readonly Foot[], foes: readonly Mine[]): Foot[] {
    const mines = foes.filter((foe) => nameOf(foe) === 'MINV' && map.Array[cellOf(foe)]!.IsMapped)
    if (mines.length === 0) return [...group]
    return group.filter((man) => {
      if (man.What_Am_I() !== ra.RTTI_UNIT || this.hands.room < 10) return true
      const near = mines.filter((mine) => man.In_Range_Object_Int(mine, 0)).sort((a, b) => man.Distance_Abstract(a) - man.Distance_Abstract(b))[0]
      if (near === undefined) return true
      const cell = ra.As_Target_Cell(cellOf(near))
      if (man.TarCom !== cell) this.hands.click([man], cellOf(near), { ctrl: true })
      return false
    })
  }

  private reaches(man: Foot, foe: Mine): boolean {
    const type = man.Techno_Type_Class()
    if (torpedoes(man) && !clear(cellOf(man), cellOf(foe))) return false
    const zone = map.Array[cellOf(man)]!.Zones[type.MZone]!
    if (zone === 0 || man.What_Am_I() === ra.RTTI_AIRCRAFT) return true
    const far = Math.max(1, Math.floor((type.PrimaryWeapon?.Range ?? 256) / 256) - 1)
    const at = cellOf(foe)
    for (let y = -far; y <= far; y++) for (let x = -far; x <= far; x++) if (map.Array[at + 128 * y + x]?.Zones[type.MZone] === zone) return true
    return false
  }

  /** Leads a group together to the nearest goal, and lets it fight whatever comes near. False when there is nothing that it can get at. */
  private march(group: Foot[], foes: readonly Mine[], goals: readonly Mine[]): boolean {
    const idle = this.sweep(this.fight(group, foes, 8), foes)
    if (idle.length === 0) return true
    // The one with the most others around him is the middle
    const around = (man: Foot) => group.filter((other) => apart(cellOf(man), cellOf(other)) < 7).length
    const middle = group.reduce((best, man) => (around(man) > around(best) ? man : best))
    const found = ways(middle, danger(foes, middle), 0.02)
    const goal = this.nearest(found, goals.filter((foe) => this.hurts(middle, foe)), middle)
    if (goal < 0) return false
    const way = found.to(goal)
    const together = around(middle) >= group.length * 0.7
    const next = way[Math.min(way.length - 1, together ? 9 : 2)] ?? goal
    for (const man of idle) {
      if (this.hands.room < 10) break
      const at = cellOf(man)
      if (apart(at, next) <= 2 || (ra.Target_Legal(man.NavCom) && apart(this.told.get(man) ?? 0, next) <= 3)) continue
      this.told.set(man, next)
      this.hands.click([man], next)
    }
    return true
  }

  private nearest(found: Ways, goals: readonly Mine[], who: Foot): number {
    // So near that he sees it
    const far = Math.max(1, Math.min(4, Math.floor((who.Techno_Type_Class().PrimaryWeapon?.Range ?? 256) / 256) - 1))
    let best = -1
    for (const goal of goals) {
      const cell = beside(found, cellOf(goal), far, torpedoes(who) ? (from) => clear(from, cellOf(goal)) : undefined)
      if (cell >= 0 && (best < 0 || found.cost[cell]! < found.cost[best]!)) best = cell
    }
    return best
  }
}
