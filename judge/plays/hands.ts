// The mouse and the keyboard of a player who watches the port play. What he does goes into the game as in the original, through a click on the map
// (../mouse.ts) or an order of the sidebar or a key, and is written down as the lines of a file of orders.

import * as ra from '../../src/engine/all.ts'
import { Give_Order } from '../../src/engine/index.ts'
import { clicks, clicksOn, press, type Click } from '../mouse.ts'
import { impossible } from '../possible.ts'

const { Keyboard, Map: map, Options, OutList } = ra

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

/** A click on the ground of a cell. There is none where somebody covers it whole. */
function ground(cell: number): Click | undefined {
  for (const click of clicks(cell)) if (click.object === null) return click
  return undefined
}

/** Whether it stands under the shroud. A click there goes to the ground. */
const shrouded = (o: ra.ObjectClass): boolean => !map.Array[ra.Coord_Cell(o.Center_Coord())]!.IsMapped && (!o.Is_Foot() || map.Close_Object(o.Center_Coord()) === o)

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

  /** An order that needs no click on the map. Targets are TARGET numbers. What nobody could order does not happen. */
  give(type: string, ...values: number[]): void {
    if (impossible(type, values) !== null) return
    const targets = /^(MEGAMISSION(_F)?|IDLE|SCATTER|PRIMARY|REPAIR|SELL|SELECT)$/.test(type)
    this.write(`${type} ${values.map((value, i) => (targets && i !== 1 && i < 4 ? word(value) : value)).join(' ')}`.trim())
    Give_Order(type, values)
  }

  private write(line: string): void {
    this.lines.push(`${ra.Frame} ${line}`)
  }

  /** Selects these and nothing else, and clicks on an object if the pointer finds it, or on the ground of a cell when `on` is a number. */
  click(whom: readonly Mine[], on: ra.ObjectClass | number, keys: Keys = {}): void {
    const where = typeof on === 'number' ? ground(on) : (clicksOn(on).next().value ?? (shrouded(on) ? ground(ra.Coord_Cell(on.Center_Coord())) : undefined))
    if (where === undefined) return
    ra.Unselect_All()
    for (const object of whom) object.Select()
    if (ra.CurrentObject.length === 0) return
    const down = [keys.ctrl && Options.KeyForceAttack1, keys.alt && Options.KeyForceMove1, keys.queue && Options.KeyQueueMove1]
    for (const key of down) if (key) Keyboard.Held.add(key & 0xff)
    const from = OutList.Count
    press(where)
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
