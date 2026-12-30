// Plays a mission in the port and writes its record. It is the other side of tools/original/judge.cpp and takes the same options:
//
//   node judge/port.ts SCG01EA -seed 1 -difficulty 1 -ticks 5000 [-orders file] -data folder -record file

import { closeSync, openSync, readFileSync, writeSync } from 'node:fs'
import { FIELDS, KINDS, parseOrders, RecordWriter, type Kind, type Run } from './format.ts'

/** What `src/engine/index.ts` has to export so that a mission can be played and judged. */
export interface Engine {
  /** Select_Game() without its menu: the mission is loaded and stands before its first Main_Loop(). `data` is the folder with the MIX files. */
  Start_Mission(name: string, seed: number, difficulty: number, data: string): void
  /** Main_Loop(). It calls `input` where the original reads its input, and `judge` after Queue_AI(). */
  Main_Loop(input: () => void, judge: () => void): void
  /** OutList.Add(EventClass(...)), with the values in the order that parseOrders() lists. */
  Give_Order(type: string, values: readonly number[]): void
  /** TriggerClass::Spring() adds `<ID> <IniName>` before it runs the actions. The judge empties it. */
  Sprung: string[]
}

// The state of the engine is read by the names of the C++, as judge.cpp reads the original.
type Any = any

const run: Run = { mission: 'SCG01EA', seed: 1, difficulty: 1, ticks: 5000, orders: [] }
let [data, record] = [process.env.RA_DATA ?? 'data', '/dev/null']
const args = process.argv.slice(2)
for (let i = 0; i < args.length; i++) {
  const option = args[i]!
  if (!option.startsWith('-')) run.mission = option
  else {
    const value = args[++i]
    if (value === undefined) throw new Error(`${option} has no value`)
    if (option === '-seed') run.seed = Number(value)
    else if (option === '-difficulty') run.difficulty = Number(value)
    else if (option === '-ticks') run.ticks = Number(value)
    else if (option === '-orders') run.orders = parseOrders(readFileSync(value, 'utf8'))
    else if (option === '-data') data = value
    else if (option === '-record') record = value
    else throw new Error(`unknown option ${option}`)
  }
}

const engine = (await import('../src/engine/index.ts')) as unknown as Partial<Engine>
const { Start_Mission, Main_Loop, Give_Order, Sprung } = engine
if (!Start_Mission || !Main_Loop || !Give_Order || !Sprung) {
  console.error('the engine cannot play a mission yet: src/engine/index.ts does not export what judge/port.ts lists in Engine')
  process.exit(2)
}
const all = '../src/engine/all.ts'
const state: Any = await import(all)
const { G, Scen, Options } = state

const until = (timer: Any): number => {
  const left = timer.Value()
  return left ? state.Frame + left : 0
}
const object = (o: Any) => [o.Class, o.Coord, o.Strength, o.IsInLimbo]
const techno = (t: Any) => [
  ...object(t), t.House, t.Mission, t.MissionQueue, t.Status, until(t.Timer), t.TarCom, t.PrimaryFacing.Current(), t.PrimaryFacing.Desired(),
  until(t.Arm), t.Ammo, t.Cloak, t.Cargo.How_Many(),
]
const foot = (f: Any) => [...techno(f), f.NavCom, f.HeadToCoord, f.Speed, f.Path[0]]

/** For each kind, where its objects are, and the values of an object in the order of FIELDS. */
const READ: Record<Kind, { heap?: string; row: (o: Any) => (number | boolean)[] }> = {
  GAME: {
    row: () => [
      Options.GameSpeed, Scen.MissionTimer.Is_Active() ? until(Scen.MissionTimer) : 0,
      [...Scen.GlobalFlags].reduce((flags: number, flag: Any, i: number) => flags | (Number(flag) << i), 0), Scen.BridgeCount,
    ],
  },
  HOUSE: {
    heap: 'Houses',
    row: (h) => [
      h.Class, h.Credits, h.Tiberium, h.Capacity, h.Power, h.Drain, h.CurUnits, h.CurBuildings, h.CurInfantry, h.CurVessels, h.CurAircraft, h.State,
      h.Enemy, h.Center, until(h.AITimer), h.Blockage,
    ],
  },
  TRIGGER: { heap: 'Triggers', row: (t) => [t.Class, t.Cell, t.AttachCount] },
  TEAM: { heap: 'Teams', row: (t) => [t.Class, t.House, t.CurrentMission, t.Target, t.Zone, t.Total, until(t.TimeOut)] },
  FACTORY: {
    heap: 'Factories',
    row: (f) => [f.House ? f.House.Class : -1, f.Object ? f.Object.As_Target() : 0, f.SpecialItem, f.Stage.Fetch_Stage(), f.Balance, f.IsSuspended],
  },
  BUILDING: { heap: 'Buildings', row: (b) => [...techno(b), b.BState, b.Stage.Fetch_Stage(), b.IsRepairing] },
  UNIT: { heap: 'Units', row: (u) => [...foot(u), u.SecondaryFacing.Current(), u.SecondaryFacing.Desired(), u.Tiberium] },
  INFANTRY: { heap: 'Infantry', row: (i) => [...foot(i), i.Doing, i.Fear] },
  VESSEL: { heap: 'Vessels', row: (v) => [...foot(v), v.SecondaryFacing.Current(), v.SecondaryFacing.Desired()] },
  AIRCRAFT: { heap: 'Aircraft', row: (a) => [...foot(a), a.SecondaryFacing.Current(), a.SecondaryFacing.Desired(), a.Height] },
  BULLET: { heap: 'Bullets', row: (b) => [...object(b), b.TarCom, b.PrimaryFacing.Current(), b.PrimaryFacing.Desired(), b.Height] },
  ANIM: { heap: 'Anims', row: (a) => [...object(a), a.Stage.Fetch_Stage(), a.Loops, a.OwnerHouse, a.xObject] },
  TERRAIN: { heap: 'Terrains', row: (t) => [...object(t), t.Stage.Fetch_Stage()] },
  CELL: { row: (c) => [c.TType, c.TIcon, c.Overlay, c.OverlayData, c.Smudge, c.SmudgeData, c.IsMapped, c.IsVisible] },
}
const MAP_CELL_TOTAL = 128 * 128

const file = openSync(record, 'w')
let text = ''
const writer = new RecordWriter((part) => void (text += part), run, FIELDS)

function write(tick: number, events: string[]): void {
  writer.tick(tick, Scen.RandomNumber.Seed, Scen.RandomNumber.Count1, events)
  Scen.RandomNumber.Count1 = 0
  for (const kind of KINDS) {
    const { heap, row } = READ[kind]
    if (heap) {
      const ids = state[heap].ActivePointers.map((o: Any) => state[heap].ID(o))
      writer.order(kind, ids)
      for (const id of ids) writer.row(kind, id, row(state[heap].Raw_Ptr(id)))
    } else if (kind === 'CELL') for (let id = 0; id < MAP_CELL_TOTAL; id++) writer.row(kind, id, row(state.Map.At(id)))
    else writer.row(kind, 0, row(null))
  }
  // At once, so that the record of a run that crashes shows how far it came
  writeSync(file, text)
  text = ''
}

Start_Mission(run.mission, run.seed, run.difficulty, data)
const sprung = () => Sprung.splice(0).map((name) => `spring ${name}`)
write(-1, sprung())
let next = 0
for (let tick = 0; tick < run.ticks; tick++) {
  Main_Loop(
    () => {
      for (; run.orders[next]?.tick === tick; next++) Give_Order(run.orders[next]!.type, run.orders[next]!.values)
    },
    () => {
      const events = sprung()
      if (G.PlayerWins) events.push('won')
      if (G.PlayerLoses) events.push('lost')
      if (G.PlayerRestarts) events.push('restarted')
      write(tick, events)
      // The game would ask here whether to play again. Nobody answers, so the mission goes on until the last tick, as in the original.
      G.PlayerWins = G.PlayerLoses = G.PlayerRestarts = false
    },
  )
}
writer.end(run.ticks - 1)
writeSync(file, text)
closeSync(file)
