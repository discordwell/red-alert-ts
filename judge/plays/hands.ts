// The mouse and the keyboard of a player who watches the port play. What he does goes into the game as in the original, through a click on the map
// (DisplayClass::Mouse_Left_Release) or an order of the sidebar or a key, and is written down as the lines of a file of orders.

import * as ra from '../../src/engine/all.ts'
import { Give_Order } from '../../src/engine/index.ts'

const { G, Keyboard, Map: map, Options, OutList } = ra

export type Mine = ra.TechnoClass & { Class: number }

const KINDS: Record<number, string> = {
  [ra.RTTI_AIRCRAFT]: 'AIRCRAFT', [ra.RTTI_BUILDING]: 'BUILDING', [ra.RTTI_INFANTRY]: 'INFANTRY', [ra.RTTI_TERRAIN]: 'TERRAIN',
  [ra.RTTI_UNIT]: 'UNIT', [ra.RTTI_VESSEL]: 'VESSEL',
}
/** A target as an order names it. */
const word = (target: number): string => (KINDS[target >>> 24] ? `${KINDS[target >>> 24]}:${target & 0xffffff}` : String(target))

/** The line of an order file, without its tick, for an event that the game made of a click. */
function lineOf({ Type, Data: d }: ra.EventClass): string {
  switch (Type) {
    case ra.EventClass_MEGAMISSION: return `MEGAMISSION ${word(d.Whom)} ${d.Mission} ${word(d.Target)} ${word(d.Destination)}`
    case ra.EventClass_MEGAMISSION_F:
      return `MEGAMISSION_F ${word(d.Whom)} ${d.Mission} ${word(d.Target)} ${word(d.Destination)} ${d.Speed} ${d.MaxSpeed}`
    case ra.EventClass_ARCHIVE: return `ARCHIVE ${word(d.Whom)} ${word(d.Where)}`
    case ra.EventClass_PRIMARY: return `PRIMARY ${word(d.Whom)}`
    case ra.EventClass_REPAIR: return `REPAIR ${word(d.Whom)}`
    case ra.EventClass_SELL: return `SELL ${word(d.Whom)}`
    case ra.EventClass_ANIMATION: return `ANIMATION ${d.AnimWhat} ${d.AnimOwner} ${d.AnimWhere}`
    default: throw new Error(`no line for event ${Type}`)
  }
}

/** Whether the mouse finds it. MapClass::Close_Object looks for what stands in a cell, so nobody can click on a plane in the air or on a man who hangs on his parachute. */
export const inReach = (o: ra.ObjectClass): boolean => !o.Is_Foot() || map.Close_Object(o.Center_Coord()) === o

/**
 * The cell where the mouse finds it, or undefined while the shroud covers that. It finds a building by the cells it stands on: the middle of a tall one can be in the
 * open while these are still covered.
 */
export function spot(o: ra.ObjectClass): number | undefined {
  const middle = ra.Coord_Cell(o.Center_Coord())
  if (o.What_Am_I() !== ra.RTTI_BUILDING) return map.Array[middle]!.IsMapped ? middle : undefined
  const cells = o.Occupy_List().filter((offset) => offset !== ra.REFRESH_EOL).map((offset) => ra.Coord_Cell(o.Coord) + offset)
  return cells.find((cell) => map.Array[cell]!.IsMapped && map.Close_Object(ra.Cell_Coord(cell)) === o)
}

export interface Keys {
  ctrl?: boolean
  alt?: boolean
  queue?: boolean
}

export class Hands {
  readonly lines: string[] = []
  /** Whether a click to move also shows its mark on the ground. It is an animation of the game and takes a place in its heap. */
  marks = true

  /** Orders that still fit into this tick. */
  get room(): number {
    return OutList.Size - OutList.Count - 8 // the sidebar adds its own
  }

  /** An order that needs no click on the map. Targets are TARGET numbers. */
  give(type: string, ...values: number[]): void {
    const targets = /^(MEGAMISSION(_F)?|IDLE|SCATTER|PRIMARY|REPAIR|SELL|SELECT)$/.test(type)
    this.write(`${type} ${values.map((value, i) => (targets && i !== 1 && i < 4 ? word(value) : value)).join(' ')}`.trim())
    Give_Order(type, values)
  }

  private write(line: string): void {
    this.lines.push(`${ra.Frame} ${line}`)
  }

  /** Selects these and nothing else, and clicks on an object that the mouse finds, or on a cell when `on` is a number. */
  click(whom: readonly Mine[], on: ra.ObjectClass | number, keys: Keys = {}): void {
    if (typeof on !== 'number' && !inReach(on)) return
    ra.Unselect_All()
    for (const object of whom) object.Select()
    if (ra.CurrentObject.length === 0) return
    const down = [keys.ctrl && Options.KeyForceAttack1, keys.alt && Options.KeyForceMove1, keys.queue && Options.KeyQueueMove1]
    for (const key of down) if (key) Keyboard.Held.add(key & 0xff)
    const found = typeof on === 'number' ? undefined : spot(on)
    const cell = typeof on === 'number' ? on : (found ?? ra.Coord_Cell(on.Center_Coord()))
    // As TacticalClass::Action: nothing can be pointed at under the shroud, and no ship under water
    const hidden = typeof on === 'number' || found === undefined || (on.Is_Techno() && !(on as Mine).IsOwnedByPlayer && (on as Mine).Cloak === ra.CLOAKED)
    const object = hidden ? null : on
    const first = ra.CurrentObject[0]!
    const action = object ? first.What_Action_Object(object) : first.What_Action_Cell(cell)
    // These belong to the hand and not to the game, but an order for a formation sets them too, and then they stay
    const before = [G.FormMove, G.FormSpeed, G.FormMaxSpeed] as const
    const from = OutList.Count
    if (action !== ra.ACTION_SELECT && action !== ra.ACTION_TOGGLE_SELECT) map.Mouse_Left_Release(cell, 0, 0, object, action)
    ;[G.FormMove, G.FormSpeed, G.FormMaxSpeed] = before
    if (!this.marks) OutList.Array.push(...OutList.Array.splice(from).filter((event) => event.Type !== ra.EventClass_ANIMATION))
    for (const event of OutList.Array.slice(from)) this.write(lineOf(event))
    Keyboard.Held.clear()
    ra.Unselect_All()
  }

  /** Makes a group of these, or a formation of the group. */
  team(whom: readonly Mine[], number: number, formation: boolean): void {
    this.give('UNSELECT')
    for (const object of whom) this.give('SELECT', object.As_Target())
    this.give('TEAM', number, 2)
    if (formation) this.give('FORMATION')
    this.give('UNSELECT')
  }
}
