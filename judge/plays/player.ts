// What every player of judge/plays sees of the game, and the way he finds through it.

import * as ra from '../../src/engine/all.ts'
import { Dice } from './dice.ts'
import type { Hands, Mine } from './hands.ts'

const { G, Map: map } = ra

export const alive = (o: ra.ObjectClass): boolean => o.IsActive && !o.IsInLimbo && o.Strength > 0
export const all = <T extends ra.ObjectClass>(heap: ra.TFixedIHeapClass<T>): T[] => heap.ActivePointers.filter(alive)
export const cellOf = (o: ra.ObjectClass): number => ra.Coord_Cell(o.Center_Coord())
export const typeOf = (b: ra.BuildingClass): ra.BuildingTypeClass => ra.BuildingTypes.Raw_Ptr(b.Class)
/** The name of its type in the rules, as E1 or FACT. */
export const nameOf = (o: ra.ObjectClass): string => o.Class_Of().IniName
/** How many cells apart, as the crow flies and by the longer side. */
export const apart = (a: number, b: number): number => Math.max(Math.abs(ra.Cell_X(a) - ra.Cell_X(b)), Math.abs(ra.Cell_Y(a) - ra.Cell_Y(b)))
export const isBuilding = (o: ra.ObjectClass): boolean => o.What_Am_I() === ra.RTTI_BUILDING

/** The names of what is no enemy worth a shot: barrels, mines, the houses of villagers, fences. */
export const HARMLESS = /^(BARL|BRL3|MIN[VP]|V\d\d|SBAG|CYCL|BRIK|BARB|WOOD|FENC)$/

export class Player {
  readonly hands: Hands
  readonly dice: Dice
  /** The tick in which he took over: the first of his mission. */
  private readonly began = ra.Frame

  constructor(hands: Hands, seed: number) {
    this.hands = hands
    this.dice = new Dice(seed)
  }

  /** How many ticks he has played. In a campaign the game counts on from one mission to the next. */
  get played(): number {
    return ra.Frame - this.began
  }

  /** Once per tick, where the game reads its input. */
  think(): void {}

  get house(): ra.HouseClass {
    return G.PlayerPtr!
  }
  /** Some missions let the player command another house too. */
  mine(o: ra.TechnoClass): boolean {
    return ra.Houses.Raw_Ptr(o.House).IsPlayerControl
  }
  /** Nobody can click on a building that he has not found yet: the base of the first ant mission lies under the shroud. */
  get buildings(): ra.BuildingClass[] {
    return all(ra.Buildings).filter((b) => this.mine(b) && b.IsDiscoveredByPlayer)
  }
  /** Everything of his that moves. Who comes over the edge of the map cannot be clicked on yet. */
  get men(): Mine[] {
    return ([...all(ra.Infantry), ...all(ra.Units), ...all(ra.Vessels), ...all(ra.Aircraft)] as Mine[]).filter((o) => this.mine(o) && map.In_Radar(cellOf(o)))
  }
  get foes(): Mine[] {
    const others = [...all(ra.Buildings), ...all(ra.Units), ...all(ra.Infantry), ...all(ra.Vessels), ...all(ra.Aircraft)] as Mine[]
    return others.filter((o) => !this.mine(o) && !this.house.Is_Ally_Object(o))
  }
  /** What the sidebar offers of a kind, by the numbers of its types. */
  offers(rtti: number): number[] {
    const icons = map.Column.flatMap((strip) => strip!.Buildables.slice(0, strip!.BuildableCount))
    return icons.filter((icon) => icon.BuildableType === rtti && !this.house.Is_Hack_Prevented(rtti, icon.BuildableID)).map((icon) => icon.BuildableID)
  }
  /** Whether a finished building may stand there. */
  fits(building: ra.BuildingClass, cell: number): boolean {
    const type = typeOf(building)
    return map.Passes_Proximity_Check(type, this.house.Class, type.Occupy_List(true), cell) && building.Can_Enter_Cell(cell) === ra.MOVE_OK
  }
}
