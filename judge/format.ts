// The record of a mission: what the original (tools/original/judge.cpp) and the port write, tick by tick, and compare.ts holds against each other.
//
//   record 1
//   mission SCG01EA
//   seed 1
//   difficulty 1              0 easy, 1 normal, 2 hard
//   ticks 5000
//   orders 0                  how many orders the run was given
//   skirmish 2 0 10000 ...    only in a skirmish: its settings
//   fields UNIT type coord    for each kind, the fields that the writer knows. Only fields that both know are compared
//   tick -1 1234 95           the state after loading: tick, state of Scen.RandomNumber, how many steps it made since the last tick
//   tick 0 5678 2             the state in Main_Loop after Queue_AI(), before Frame goes on
//   event spring 57 los1      a trigger sprang (its place in the heap, its name). Also "event won" and "event lost": the mission goes on after them
//   UNIT order 5 1 12 13      the list of objects changed: at position 5, one id went and 12 and 13 came
//   UNIT 3 coord=5 facing=64  fields that changed. The first time, all of them
//   end 4999                  the last tick. Without this line the run broke off
//
// Every value is a signed 32-bit number in decimal. An id is the object's place in its heap. Fields that hold a moment of the game
// (timer, arm, ...) hold the frame at which the timer runs out and 0 when it has run out, so that they stand still while it counts.
// A house's `counts` and `plans` are sums over many numbers, which say only that one of them differs: how many it has of each kind and has lost, and its limits,
// what it knows of its enemies and what it wants to build next. `weapons` has three bits for each special weapon: it is there, it is ready, it is for once.

import * as defines from '../src/engine/defines.ts'

const OBJECT = ['type', 'coord', 'strength', 'limbo']
const TECHNO = [
  ...OBJECT, 'house', 'mission', 'queue', 'status', 'timer', 'target', 'facing', 'turn', 'arm', 'ammo', 'cloak', 'cargo', 'iron',
]
const FOOT = [...TECHNO, 'destination', 'head', 'speed', 'path']

/** The kinds in the order in which a tick lists them, each with its fields. judge.cpp shows for each field what it reads. */
export const FIELDS = {
  GAME: ['speed', 'timer', 'globals', 'bridges'],
  HOUSE: [
    'type', 'credits', 'tiberium', 'capacity', 'power', 'drain', 'units', 'buildings', 'infantry', 'vessels', 'aircraft', 'state', 'enemy',
    'center', 'timer', 'blockage', 'allies', 'spied', 'capture', 'flag', 'home', 'weapons', 'counts', 'plans',
  ],
  TRIGGER: ['type', 'cell', 'attached'],
  TEAM: ['type', 'house', 'step', 'target', 'zone', 'total', 'timeout'],
  FACTORY: ['house', 'object', 'special', 'stage', 'balance', 'suspended'],
  BUILDING: [...TECHNO, 'state', 'stage', 'repairing', 'spied'],
  UNIT: [...FOOT, 'turret', 'turretturn', 'load', 'moebius', 'flag'],
  INFANTRY: [...FOOT, 'doing', 'fear'],
  VESSEL: [...FOOT, 'turret', 'turretturn', 'moebius'],
  AIRCRAFT: [...FOOT, 'body', 'bodyturn', 'height'],
  BULLET: [...OBJECT, 'target', 'facing', 'turn', 'height'],
  ANIM: [...OBJECT, 'stage', 'loops', 'house', 'attached'],
  TERRAIN: [...OBJECT, 'stage'],
  CELL: ['template', 'icon', 'overlay', 'overlaydata', 'smudge', 'smudgedata', 'mapped', 'visible'],
} as const satisfies Record<string, readonly string[]>
export type Kind = keyof typeof FIELDS
export const KINDS = Object.keys(FIELDS) as Kind[]

export interface Run {
  mission: string
  seed: number
  difficulty: number
  ticks: number
  orders: Order[]
  /** The mission is a map for a skirmish, and these are its settings: house colour credits bases units computers crates ore level shroud. */
  skirmish?: string
}

/**
 * One order of the player: the values of an EventClass, given to OutList at the start of the tick. SELECT, UNSELECT, TEAM and FORMATION take effect at once.
 * NEXT stands in the tick that wins the mission: the player goes on to the next one, whose first tick has the same number again. Behind the last mission of a
 * campaign it leads to the end of the game, and of the run. WIN is no order of a player. It wins the mission at once, for a look at the next one.
 * AGAIN begins the mission anew: the first choice of the menu, or the answer when the mission is lost in this tick. Its first tick has the same number again, too.
 */
export interface Order {
  tick: number
  type: string
  values: number[]
}

const ORDER_VALUES: Record<string, string> = {
  MEGAMISSION: 'whom mission target destination',
  MEGAMISSION_F: 'whom mission target destination speed maxspeed',
  IDLE: 'whom',
  SCATTER: 'whom',
  PRIMARY: 'whom',
  REPAIR: 'whom',
  SELL: 'whom',
  ARCHIVE: 'whom where',
  ALLY: 'house',
  GAMESPEED: 'speed',
  SELLCELL: 'cell',
  PRODUCE: 'rtti id',
  SUSPEND: 'rtti',
  ABANDON: 'rtti',
  PLACE: 'rtti cell',
  SPECIAL_PLACE: 'weapon cell x y', // and the pixel of the map's view that was clicked: two weapons look for their target there
  ANIMATION: 'anim house coord',
  DESTRUCT: '',
  SELECT: 'whom',
  UNSELECT: '',
  TEAM: 'number action', // the keys 1 to 0, as numbers 0 to 9, for Handle_Team(): 2 makes a group of what is selected, 0 selects it
  FORMATION: '',
  NEXT: 'spot', // on the map, from 0. Where there is no map it is 0
  WIN: '',
  AGAIN: '',
}

/**
 * A file of orders: one per line, sorted by tick, as `120 MEGAMISSION UNIT:3 2 0 CELL:4711`. A target is its number or KIND:id. `#` starts a
 * comment. The original reads the same file.
 */
export function parseOrders(text: string): Order[] {
  const orders: Order[] = []
  for (const line of text.split('\n')) {
    const [tick, type, ...words] = line.replace(/#.*/, '').trim().split(/\s+/)
    if (!tick) continue
    const names = ORDER_VALUES[type ?? '']
    if (names === undefined || words.length !== names.split(' ').filter(Boolean).length) {
      throw new Error(`not an order: ${line} (${type} takes: ${names ?? 'unknown'})`)
    }
    const values = words.map((word) => {
      const [kind, id] = word.split(':')
      return id === undefined ? Number(word) : (numberOf(`RTTI_${kind}`) << 24) | (kind === 'CELL' ? cellTarget(Number(id)) : Number(id))
    })
    if (values.some((value) => !Number.isInteger(value))) throw new Error(`not a number in: ${line}`)
    if (Number(tick) < (orders.at(-1)?.tick ?? 0)) throw new Error(`the orders are not sorted by tick: ${line}`)
    orders.push({ tick: Number(tick), type: type!, values })
  }
  return orders
}

/** The middle of a cell as As_Target(CELL) packs it: x and y in sixteenths of a cell. */
function cellTarget(cell: number): number {
  return ((((cell >> 7) << 4) | 8) << 12) | ((cell & 127) << 4) | 8
}

function numberOf(name: string): number {
  const value = (defines as Record<string, unknown>)[name]
  if (typeof value !== 'number') throw new Error(`no ${name} in DEFINES.H`)
  return value
}

/** Writes a record. For each tick call `tick`, then for each kind `order` and one `row` for each of its objects, then at the end `end`. */
export class RecordWriter {
  private readonly out: (text: string) => void
  private readonly fields: Partial<Record<Kind, readonly string[]>>
  private readonly last = new Map<Kind, Map<number, readonly number[]>>()
  private readonly orders = new Map<Kind, readonly number[]>()

  /** `fields` holds the kinds and fields that the writer knows. A row holds the values in that order. */
  constructor(out: (text: string) => void, run: Run, fields: Partial<Record<Kind, readonly string[]>> = FIELDS) {
    this.out = out
    this.fields = fields
    out(`record 1\nmission ${run.mission}\nseed ${run.seed}\ndifficulty ${run.difficulty}\nticks ${run.ticks}\norders ${run.orders.length}\n`)
    if (run.skirmish !== undefined) out(`skirmish ${run.skirmish}\n`)
    for (const kind of KINDS) if (fields[kind]) out(`fields ${kind} ${fields[kind].join(' ')}\n`)
  }

  tick(tick: number, seed: number, draws: number, events: readonly string[]): void {
    this.out(`tick ${tick} ${seed | 0} ${draws}\n${events.map((event) => `event ${event}\n`).join('')}`)
  }

  /** The ids of all objects of a kind in the order of ActivePointers. GAME and CELL have none. */
  order(kind: Kind, ids: readonly number[]): void {
    const old = this.orders.get(kind) ?? []
    let from = 0
    while (from < ids.length && from < old.length && ids[from] === old[from]) from++
    let same = 0
    while (same < ids.length - from && same < old.length - from && ids.at(-1 - same) === old.at(-1 - same)) same++
    if (from + same < ids.length || from + same < old.length) {
      this.out([kind, 'order', from, old.length - from - same, ...ids.slice(from, ids.length - same)].join(' ') + '\n')
      this.orders.set(kind, [...ids])
    }
  }

  row(kind: Kind, id: number, values: readonly (number | boolean)[]): void {
    const rows = inside(this.last, kind, () => new Map())
    const old = rows.get(id)
    if (old && values.every((value, i) => (Number(value) | 0) === old[i])) return
    const now = values.map((value) => Number(value) | 0)
    const changed = this.fields[kind]!.flatMap((field, i) => (old && old[i] === now[i] ? [] : [`${field}=${now[i]}`]))
    rows.set(id, now)
    this.out(`${kind} ${id} ${changed.join(' ')}\n`)
  }

  end(tick: number): void {
    this.out(`end ${tick}\n`)
  }
}

/** A record while it is read: the state of the game at one tick. It takes the bytes, since that of a whole campaign is longer than a string can be. */
export class RecordReader {
  readonly header = new Map<string, string>()
  readonly fields = new Map<string, string[]>()
  tick = -2
  seed = 0
  draws = 0
  events: string[] = []
  readonly orders = new Map<string, number[]>()
  readonly rows = new Map<string, Map<number, Map<string, number>>>()
  /** What this tick changed: the kinds with a new order, and for each kind the ids of its changed rows. */
  readonly reordered = new Set<string>()
  readonly touched = new Map<string, Set<number>>()
  /** The line that ends the record, or null as long as none was read. */
  ended: string | null = null
  private readonly record: Buffer
  private at = 0
  /** The line at `at`, or null behind the last one. */
  private line: string | null = null

  constructor(record: Buffer) {
    this.record = record
    this.read()
    if (this.line !== 'record 1') throw new Error('not a record')
    for (this.read(); this.line !== null && !/^(tick|end) /.test(this.line); this.read()) {
      const [word, ...rest] = this.line.split(' ')
      if (word === 'fields') this.fields.set(rest[0]!, rest.slice(1))
      else if (word) this.header.set(word, rest.join(' '))
    }
  }

  private read(): void {
    const end = this.record.indexOf(10, this.at)
    this.line = end < 0 ? null : this.record.toString('latin1', this.at, end)
    this.at = end + 1
  }

  /** Reads the next tick. False at the end, or where the record breaks off: a tick counts only when the next one or the end follows. */
  next(): boolean {
    const line = this.line ?? ''
    if (line.startsWith('end ')) this.ended = line
    if (!line.startsWith('tick ')) return false
    const [, tick, seed, draws] = line.split(' ').map(Number)
    this.tick = tick!
    this.seed = seed!
    this.draws = draws!
    this.events = []
    this.reordered.clear()
    this.touched.clear()
    for (this.read(); this.line !== null; this.read()) {
      const words: string[] = (this.line as string).split(' ')
      const kind = words[0]!
      if (kind === 'tick' || kind === 'end') return true
      if (kind === 'event') this.events.push(words.slice(1).join(' '))
      else if (words[1] === 'order') {
        inside(this.orders, kind, () => []).splice(Number(words[2]), Number(words[3]), ...words.slice(4).map(Number))
        this.reordered.add(kind)
      } else {
        const id = Number(words[1])
        const row = inside(inside(this.rows, kind, () => new Map()), id, () => new Map())
        for (const word of words.slice(2)) {
          const equals = word.indexOf('=')
          row.set(word.slice(0, equals), Number(word.slice(equals + 1)))
        }
        inside(this.touched, kind, () => new Set()).add(id)
      }
    }
    return false
  }
}

/** What the map holds for a key, made first if there is nothing. */
function inside<K, V>(map: Map<K, V>, key: K, make: () => V): V {
  let value = map.get(key)
  if (value === undefined) map.set(key, (value = make()))
  return value
}

const PREFIX: Record<string, string> = {
  HOUSE: 'HOUSE_', BUILDING: 'STRUCT_', UNIT: 'UNIT_', INFANTRY: 'INFANTRY_', VESSEL: 'VESSEL_', AIRCRAFT: 'AIRCRAFT_', BULLET: 'BULLET_',
  ANIM: 'ANIM_', TERRAIN: 'TERRAIN_',
}

function nameOf(prefix: string, value: number): string {
  for (const [name, number] of Object.entries(defines)) {
    if (number === value && name.startsWith(prefix) && !/_(COUNT|FIRST|LAST|RA_COUNT)$/.test(name)) return name
  }
  return String(value)
}

/** A value for people: `5 (MISSION_GUARD)`, `UNIT 3`, `cell 12,30 + 128,64`. */
export function show(kind: string, field: string, value: number): string {
  const named = (prefix: string) => {
    const name = nameOf(prefix, value)
    return name === String(value) ? name : `${value} (${name})`
  }
  switch (field) {
    case 'type':
      return PREFIX[kind] ? named(PREFIX[kind]) : String(value)
    case 'mission':
    case 'queue':
      return named('MISSION_')
    case 'house':
    case 'enemy':
      return named('HOUSE_')
    case 'coord':
    case 'head':
    case 'center':
      return `${value} (cell ${(value >>> 8) & 0xff},${value >>> 24} + ${value & 0xff},${(value >>> 16) & 0xff})`
    case 'target':
    case 'destination':
    case 'zone':
    case 'object':
    case 'attached': {
      if (kind === 'TRIGGER' || value === 0) return String(value)
      const id = value & 0xffffff
      const type = nameOf('RTTI_', value >>> 24).replace('RTTI_', '')
      return type === 'CELL' ? `${value} (cell ${(id & 0xfff) >> 4},${id >> 16})` : `${value} (${type} ${id})`
    }
    default:
      return String(value)
  }
}
