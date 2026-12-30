// A player who does by chance whatever a player can do: builds, trains, sends groups about, attacks, sells, repairs, fires the special weapons. He
// is no good at winning. He is there to lead both engines into every corner.

import * as ra from '../../src/engine/all.ts'
import { General } from './general.ts'
import type { Hands, Mine } from './hands.ts'
import { all, nameOf, Player, typeOf } from './player.ts'

const { Map: map } = ra

const TYPES = [ra.RTTI_BUILDINGTYPE, ra.RTTI_INFANTRYTYPE, ra.RTTI_UNITTYPE, ra.RTTI_VESSELTYPE, ra.RTTI_AIRCRAFTTYPE]

export class RandomPlayer extends Player {
  private readonly built = new Map<number, number>()
  /** What he can do, and how often in a hundred. */
  private readonly deeds: readonly (readonly [number, () => void])[] = [
    [26, () => this.produce()], [32, () => this.send()], [6, () => this.key()], [6, () => this.itself()], [5, () => this.team()],
    [6, () => this.repair()], [2, () => this.sell()], [6, () => this.special()], [3, () => this.primary()], [3, () => this.hold()], [1, () => this.settings()],
    [8, () => this.sneak()], [3, () => this.explore()],
  ]
  private readonly rash = new Set([0, 6, 9].map((at) => this.deeds[at]![1])) // building, selling and stopping

  /** `careful` keeps him from tearing down what is being built. */
  override think(careful = false): void {
    if (this.hands.room < 30 || this.dice.below(careful ? 15 : 6) > 0) return
    let at = this.dice.below(this.deeds.reduce((sum, [often]) => sum + often, 0))
    for (const [often, deed] of this.deeds) {
      if (at < often) return careful && this.rash.has(deed) ? undefined : deed()
      at -= often
    }
  }

  private cell(): number {
    const { MapCellX, MapCellY, MapCellWidth, MapCellHeight } = map
    return ra.XY_Cell(MapCellX + this.dice.below(MapCellWidth), MapCellY + this.dice.below(MapCellHeight))
  }
  private near(cell: number, far: number): number {
    const x = ra.Cell_X(cell) + this.dice.below(2 * far + 1) - far
    const y = ra.Cell_Y(cell) + this.dice.below(2 * far + 1) - far
    return ra.XY_Cell(Math.max(map.MapCellX, Math.min(map.MapCellX + map.MapCellWidth - 1, x)), Math.max(map.MapCellY, Math.min(map.MapCellY + map.MapCellHeight - 1, y)))
  }

  /** Clicks on the sidebar: starts something, or puts a finished building down. */
  private produce(): void {
    for (const rtti of this.dice.some(TYPES, TYPES.length)) {
      const factory = this.house.Fetch_Factory(rtti)
      if (factory !== null) {
        if (rtti === ra.RTTI_BUILDINGTYPE && factory.Has_Completed()) this.place(factory.Get_Object() as ra.BuildingClass | null)
        else if (!factory.Is_Building() && !factory.Has_Completed()) this.hands.give('PRODUCE', rtti, this.producing(rtti))
        continue
      }
      let choice = this.offers(rtti)
      if (rtti === ra.RTTI_BUILDINGTYPE && this.dice.chance(80)) {
        // One of each first, and power when it runs short
        const plants = choice.filter((id) => id === ra.STRUCT_POWER || id === ra.STRUCT_ADVANCED_POWER)
        const least = Math.min(...choice.map((id) => this.built.get(id) ?? 0))
        choice = this.house.Drain >= this.house.Power && plants.length > 0 ? plants : choice.filter((id) => (this.built.get(id) ?? 0) === least)
      }
      if (choice.length === 0 || this.house.Available_Money() < 50) continue
      const id = this.dice.pick(choice)
      if (rtti === ra.RTTI_BUILDINGTYPE) this.built.set(id, (this.built.get(id) ?? 0) + 1)
      this.hands.give('PRODUCE', rtti, id)
    }
  }

  private producing(rtti: number): number {
    const object = this.house.Fetch_Factory(rtti)!.Get_Object() as Mine | null
    return object === null ? 0 : object.Class
  }

  private place(building: ra.BuildingClass | null): void {
    const own = this.buildings
    if (building === null || own.length === 0) return
    const type = typeOf(building)
    for (let i = 0; i < 80; i++) {
      const cell = this.near(ra.Coord_Cell(this.dice.pick(own).Coord), 7)
      if (!map.Passes_Proximity_Check(type, this.house.Class, type.Occupy_List(true), cell)) continue
      if (building.Can_Enter_Cell(cell) !== ra.MOVE_OK && !this.dice.chance(2)) continue
      return this.hands.give('PLACE', ra.RTTI_BUILDING, cell)
    }
    if (this.dice.chance(10)) this.hands.give('ABANDON', ra.RTTI_BUILDINGTYPE)
  }

  /** The other button on the sidebar. */
  private hold(): void {
    const rtti = this.dice.pick(TYPES)
    const factory = this.house.Fetch_Factory(rtti)
    if (factory !== null && !factory.Has_Completed()) this.hands.give(factory.Is_Building() ? 'SUSPEND' : 'ABANDON', rtti)
  }

  /** Some who stand together, mostly those that can fight. */
  private some(): Mine[] {
    const men = this.men.filter((o) => o.What_Am_I() !== ra.RTTI_UNIT || ra.UnitTypes.Raw_Ptr(o.Class).Type !== ra.UNIT_HARVESTER || this.dice.chance(10))
    if (men.length === 0) return []
    const first = this.dice.pick(men)
    const same = this.dice.chance(50)
    const beside = men.filter((o) => o !== first && first.Distance_Abstract(o) < 0x0c00 && (!same || o.What_Am_I() === first.What_Am_I()))
    return [first, ...this.dice.some(beside, this.dice.below(this.dice.chance(30) ? 20 : 5))]
  }

  private send(): void {
    const group = this.some()
    const first = group[0]
    if (first === undefined) return
    const { dice, hands } = this
    const foes = this.foes
    const closest = (list: Mine[]) => dice.pick([...list].sort((a, b) => first.Distance_Abstract(a) - first.Distance_Abstract(b)).slice(0, 5))
    const here = ra.Coord_Cell(first.Center_Coord())
    const deed = dice.below(100)
    if (deed < 45 && foes.length > 0) return hands.click(group, closest(foes))
    if (deed < 55 && foes.length > 0) return hands.click(group, dice.pick(foes))
    if (deed < 78) return hands.click(group, dice.chance(60) ? this.near(here, 12) : this.cell())
    if (deed < 84) {
      // Into a transport, a workshop, a pad or a refinery, or onto a heap of friends
      const friends = [...this.buildings, ...this.men].filter((o) => !group.includes(o as Mine)) as Mine[]
      return friends.length > 0 ? hands.click(group, dice.chance(70) ? closest(friends) : dice.pick(friends)) : undefined
    }
    if (deed < 90) return hands.click(group, dice.chance(50) && foes.length > 0 ? closest(foes) : this.near(here, 10), { ctrl: true, alt: true })
    if (deed < 94) {
      for (let i = 0; i < 3 && hands.room > group.length; i++) hands.click(group, this.near(here, 15), { queue: true })
      return
    }
    if (deed < 97) {
      const trees = all(ra.Terrains).filter((t) => first.Distance_Abstract(t) < 0x0800)
      return hands.click(group, trees.length > 0 && dice.chance(50) ? dice.pick(trees) : this.near(here, 5), { ctrl: true })
    }
    const own = [...this.buildings, ...this.men] as Mine[]
    hands.click(group, closest(own), dice.chance(50) ? { ctrl: true } : { alt: true })
  }

  /** Engineers, spies, thieves and Tanya go into buildings: the enemy's, or their own where something is broken. */
  private sneak(): void {
    const { dice } = this
    const men = this.men.filter((o) => /^(E6|SPY|THF|E7)$/.test(nameOf(o)))
    if (men.length === 0) return
    const man = dice.pick(men)
    const seen = this.foes.filter((o) => o.What_Am_I() === ra.RTTI_BUILDING && map.Array[ra.Coord_Cell(o.Center_Coord())]!.IsMapped)
    const goals = nameOf(man) === 'THF' ? seen.filter((o) => /^(PROC|SILO)$/.test(nameOf(o))) : seen
    const broken = this.buildings.filter((b) => b.Can_Repair())
    if (nameOf(man) === 'E6' && broken.length > 0 && dice.chance(30)) this.hands.click([man], dice.pick(broken))
    else if (goals.length > 0) this.hands.click([man], dice.pick(goals))
    else this.explore([man])
  }

  /** Somebody goes to where he was not yet, mostly to an enemy's base. */
  private explore(men: Mine[] = this.some()): void {
    const foes = this.foes.filter((o) => o.What_Am_I() === ra.RTTI_BUILDING)
    if (men.length > 0) this.hands.click(men, foes.length > 0 && this.dice.chance(70) ? ra.Coord_Cell(this.dice.pick(foes).Center_Coord()) : this.cell())
  }

  private key(): void {
    const group = this.some()
    const type = this.dice.below(3)
    for (const object of group) {
      if (type === 0) this.hands.give('IDLE', object.As_Target())
      else if (type === 1) this.hands.give('SCATTER', object.As_Target())
      else if (object.Can_Player_Move() && object.Can_Player_Fire()) this.hands.give('MEGAMISSION', object.As_Target(), ra.MISSION_GUARD_AREA, 0, 0)
    }
  }

  /** A click on itself: unloads, deploys, lays a mine. */
  private itself(): void {
    const can = this.men.filter((o) => o.What_Action_Object(o) !== ra.ACTION_NONE || o.Cargo.How_Many() > 0)
    const mcv = can.filter((o) => o.What_Am_I() === ra.RTTI_UNIT && ra.UnitTypes.Raw_Ptr(o.Class).Type === ra.UNIT_MCV)
    if (can.length > 0) {
      const object = this.dice.pick(mcv.length > 0 && this.dice.chance(60) ? mcv : can)
      this.hands.click([object], object)
    }
  }

  private team(): void {
    const group = this.some().filter((o) => o.What_Am_I() !== ra.RTTI_AIRCRAFT).slice(0, 12)
    if (group.length < 2) return
    const number = this.dice.below(10)
    this.hands.team(group, number, this.dice.chance(70))
    this.hands.click(group, this.near(ra.Coord_Cell(group[0]!.Center_Coord()), 20))
  }

  private repair(): void {
    const hurt = this.buildings.filter((b) => b.Can_Repair() && typeOf(b).MaxStrength >= 40)
    if (hurt.length > 0 && this.dice.chance(60)) return this.hands.give('REPAIR', this.dice.pick(hurt).As_Target())
    const bay = this.buildings.filter((b) => typeOf(b).Type === ra.STRUCT_REPAIR || typeOf(b).Type === ra.STRUCT_SHIP_YARD || typeOf(b).Type === ra.STRUCT_SUB_PEN)
    const broken = this.men.filter((o) => o.What_Am_I() !== ra.RTTI_INFANTRY && o.Strength < o.Class_Of().MaxStrength)
    if (bay.length > 0 && broken.length > 0) this.hands.click([this.dice.pick(broken)], this.dice.pick(bay))
  }

  private sell(): void {
    const { dice, hands } = this
    const walls: number[] = []
    for (const b of this.buildings.slice(0, 20)) {
      const cell = this.near(ra.Coord_Cell(b.Coord), 4)
      const { Overlay, Owner } = map.Array[cell]!
      if (Overlay !== ra.OVERLAY_NONE && ra.OverlayTypes.Raw_Ptr(Overlay).IsWall && Owner === ra.HouseTypes.Raw_Ptr(this.house.Class).House) walls.push(cell)
    }
    if (walls.length > 0 && dice.chance(50)) return hands.give('SELLCELL', dice.pick(walls))
    const goods = [...this.buildings.filter(() => dice.chance(25)), ...all(ra.Units).filter((u) => this.mine(u))].filter((o) => o.Can_Demolish())
    if (goods.length === 0) return
    const object = dice.pick(goods)
    if (object.What_Am_I() === ra.RTTI_BUILDING && typeOf(object as ra.BuildingClass).Type === ra.STRUCT_CONST) {
      // A construction yard packs up when it was told where to go
      if (dice.chance(30)) hands.click([object as Mine], this.near(ra.Coord_Cell(object.Coord), 10))
      return
    }
    hands.give('SELL', object.As_Target())
  }

  private primary(): void {
    const makers = this.buildings.filter((b) => typeOf(b).ToBuild !== ra.RTTI_NONE)
    if (makers.length > 0) {
      const maker = this.dice.pick(makers) as Mine
      this.hands.click([maker], maker)
    }
  }

  private special(): void {
    const { dice, hands, house } = this
    if (map.IsTargettingMode === ra.SPC_CHRONO2) {
      const object = ra.As_Techno(house.UnitToTeleport)
      const cell = this.cell()
      if (object !== null && object.Can_Teleport_Here(cell)) hands.give('SPECIAL_PLACE', ra.SPC_CHRONO2, cell, 0, 0)
      return
    }
    for (const weapon of dice.some([0, 1, 2, 3, 4, 5, 6], 7)) {
      if (!house.SuperWeapon[weapon]!.Is_Ready()) continue
      const own = [...all(ra.Units), ...all(ra.Vessels)].filter((o) => this.mine(o))
      const helps = weapon === ra.SPC_IRON_CURTAIN || weapon === ra.SPC_CHRONOSPHERE
      const foes = this.foes
      const target = helps ? own : foes
      const cell = weapon === ra.SPC_SONAR_PULSE ? 0 : target.length > 0 && dice.chance(80) ? ra.Coord_Cell(dice.pick(target).Center_Coord()) : this.cell()
      return hands.give('SPECIAL_PLACE', weapon, cell, 0, 0)
    }
  }

  private settings(): void {
    const { dice, hands } = this
    if (dice.chance(80)) return
    if (ra.Session.Type === ra.GAME_NORMAL) return hands.give('GAMESPEED', dice.below(7))
    const others = ra.Houses.ActivePointers.filter((h) => h !== this.house && !h.IsDefeated && h.Class >= ra.HOUSE_MULTI1)
    if (ra.Frame > 12000 && dice.chance(5)) return hands.give('DESTRUCT') // the player gives up, and everything of his blows up
    if (others.length > 0) hands.give('ALLY', dice.pick(others).Class)
  }
}

/** A general with a good base, who also does whatever comes to his mind. So he lives long enough for everything that a rich base can make. */
export class Tinkerer extends General {
  private readonly moods: RandomPlayer

  constructor(hands: Hands, seed: number, mission: string) {
    super(hands, seed, mission)
    hands.marks = true
    this.moods = new RandomPlayer(hands, seed + 1000)
    Object.assign(this.plan, { wave: 30, guns: 9, infantry: 20, ships: true, everything: true })
  }

  override think(): void {
    super.think()
    this.moods.think(ra.Frame < 20000)
  }
}
