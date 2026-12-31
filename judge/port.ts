// Plays a mission in the port and writes its record. It is the other side of tools/original/judge.cpp and takes the same options:
//
//   node judge/port.ts SCG01EA -seed 1 -difficulty 1 -ticks 5000 [-orders file] [-skirmish "ten numbers"] -data folder -record file
//
// With -saved "300 1000" it is saved before these ticks. Another mission is played for a while, and then the saved game goes on.
// With -impossible FILE it writes there which orders no person could have given: see possible.ts.
// With -clicks it is played with mouse and keyboard: see clicks-port.ts. With -pages, -every or -pixel it also draws: see picture-port.ts.

import { closeSync, openSync, writeFileSync, writeSync } from 'node:fs'
import * as ra from '../src/engine/all.ts'
import { FIELDS, KINDS, RecordWriter, type Kind, type Order } from './format.ts'
import { parseRun } from './options.ts'
import { impossible, sentTo } from './possible.ts'

/** What `src/engine/index.ts` has to export so that a mission can be played and judged. */
export interface Engine {
  /** Select_Game() without its menu: the mission is loaded and stands before its first Main_Loop(). `data` is the folder with the MIX files. */
  Start_Mission(name: string, seed: number, difficulty: number, data: string): void
  /** The same for a skirmish on a map, with the settings that Run in format.ts lists. */
  Start_Skirmish(map: string, settings: readonly number[], seed: number, difficulty: number, data: string): void
  /** Main_Loop(). It calls `input` where the original reads its input, and `judge` after Queue_AI(). */
  Main_Loop(input: () => void, judge: () => void): void
  /** OutList.Add(EventClass(...)), with the values in the order that parseOrders() lists. */
  Give_Order(type: string, values: readonly number[]): void
  /** TriggerClass::Spring() adds `<ID> <IniName>` before it runs the actions. The judge empties it. */
  Sprung: string[]
}

const { run, data, rest } = parseRun(process.argv.slice(2), 'record', 'saved', 'clicks', 'given', 'impossible', 'pages', 'every', 'pixel')
const { record = '/dev/null', saved = '', clicks, given, impossible: report, ...show } = rest

const engine = (await import('../src/engine/index.ts')) as unknown as Partial<Engine>
const { Start_Mission, Start_Skirmish, Main_Loop, Give_Order, Sprung } = engine
if (!Start_Mission || !Start_Skirmish || !Main_Loop || !Give_Order || !Sprung) {
  console.error('the engine cannot play a mission yet: src/engine/index.ts does not export what judge/port.ts lists in Engine')
  process.exit(2)
}

// The state of the engine is read by the names of the C++, as judge.cpp reads the original.
const { G, Options, Scen } = ra
type Heap<T extends object> = ra.TFixedIHeapClass<T>

const until = (timer: ra.CDTimerClass): number => {
  const left = timer.Value()
  return left ? ra.Frame + left : 0
}
type Values = (number | boolean)[]
/** One number for many, as Sum in judge.cpp. */
const sum = (...lists: ArrayLike<number | boolean>[]): number => {
  let all = 0
  for (const list of lists) for (let i = 0; i < list.length; i++) all = (Math.imul(all, 31) + Number(list[i])) | 0
  return all
}
const object = (o: ra.ObjectClass & { Class: number }): Values => [o.Class, o.Coord, o.Strength, o.IsInLimbo]
const techno = (t: ra.TechnoClass & { Class: number }): Values => [
  ...object(t), t.House, t.Mission, t.MissionQueue, t.Status, until(t.Timer), t.TarCom, t.PrimaryFacing.Current(), t.PrimaryFacing.Desired(),
  until(t.Arm), t.Ammo, t.Cloak, t.Cargo.How_Many(), until(t.IronCurtainCountDown),
]
const foot = (f: ra.FootClass & { Class: number }): Values => [...techno(f), f.NavCom, f.HeadToCoord, f.Speed, f.Path[0]!]

/** The objects of a heap, each with its values in the order of FIELDS. */
const heap = <T extends object>(heap: Heap<T>, row: (object: T) => Values) => ({
  ids: () => heap.ActivePointers.map((object) => heap.ID(object)),
  row: (id: number) => row(heap.Raw_Ptr(id)),
})
const READ: Record<Kind, { ids?: () => number[]; row: (id: number) => Values }> = {
  GAME: {
    row: () => [
      Options.GameSpeed, Scen.MissionTimer.Is_Active() ? until(Scen.MissionTimer) : 0,
      [...Scen.GlobalFlags].reduce<number>((flags, flag, i) => flags | (Number(flag) << i), 0), Scen.BridgeCount,
    ],
  },
  HOUSE: heap(ra.Houses, (h) => [
    h.Class, h.Credits, h.Tiberium, h.Capacity, h.Power, h.Drain, h.CurUnits, h.CurBuildings, h.CurInfantry, h.CurVessels, h.CurAircraft, h.State,
    h.Enemy, h.Center, until(h.AITimer), h.Blockage, h.Allies, h.RadarSpied, h.ToCapture, h.FlagLocation, h.FlagHome,
    h.SuperWeapon.reduce((all, one, i) => all | ((Number(one.Is_Present()) | (Number(one.Is_Ready()) << 1) | (Number(one.Is_One_Time()) << 2)) << (3 * i)), 0),
    sum([
      h.BScan, h.ActiveBScan, h.OldBScan, h.UScan, h.ActiveUScan, h.IScan, h.ActiveIScan, h.AScan, h.ActiveAScan, h.VScan, h.ActiveVScan,
      h.AircraftFactories, h.InfantryFactories, h.UnitFactories, h.VesselFactories, h.BuildingFactories, h.UnitsLost, h.BuildingsLost,
    ], h.BQuantity, h.UnitsKilled, h.BuildingsKilled), // BQuantity goes on with the quantities of the other kinds
    sum([
      h.Control.MaxUnit, h.Control.MaxBuilding, h.Control.MaxInfantry, h.Control.MaxVessel, h.Control.MaxAircraft, h.IsStarted, h.IsAlerted, h.IsBaseBuilding,
      h.IsDefeated, h.IsParanoid, h.IsGPSActive, h.Radius, h.LATime, h.LAEnemy, h.BuildStructure, h.BuildUnit, h.BuildInfantry, h.BuildAircraft, h.BuildVessel,
    ]),
  ]),
  TRIGGER: heap(ra.Triggers, (t) => [t.Class, t.Cell, t.AttachCount]),
  TEAM: heap(ra.Teams, (t) => [t.Class, t.House, t.CurrentMission, t.Target, t.Zone, t.Total, until(t.TimeOut)]),
  FACTORY: heap(ra.Factories, (f) => [
    f.House ? f.House.Class : -1, f.Object ? f.Object.As_Target() : 0, f.SpecialItem, f.Stage.Fetch_Stage(), f.Balance, f.IsSuspended,
  ]),
  BUILDING: heap(ra.Buildings, (b) => [...techno(b), b.BState, b.Stage.Fetch_Stage(), b.IsRepairing, b.SpiedBy]),
  UNIT: heap(ra.Units, (u) => [...foot(u), u.SecondaryFacing.Current(), u.SecondaryFacing.Desired(), u.Tiberium, until(u.MoebiusCountDown), u.Flagged]),
  INFANTRY: heap(ra.Infantry, (i) => [...foot(i), i.Doing, i.Fear]),
  VESSEL: heap(ra.Vessels, (v) => [...foot(v), v.SecondaryFacing.Current(), v.SecondaryFacing.Desired(), until(v.MoebiusCountDown)]),
  AIRCRAFT: heap(ra.Aircraft, (a) => [...foot(a), a.SecondaryFacing.Current(), a.SecondaryFacing.Desired(), a.Height]),
  BULLET: heap(ra.Bullets, (b) => [...object(b), b.TarCom, b.PrimaryFacing.Current(), b.PrimaryFacing.Desired(), b.Height]),
  ANIM: heap(ra.Anims, (a) => [...object(a), a.Stage.Fetch_Stage(), a.Loops, a.OwnerHouse, a.xObject]),
  TERRAIN: heap(ra.Terrains, (t) => [...object(t), t.Stage.Fetch_Stage()]),
  CELL: {
    row: (id) => {
      const c = ra.Map.Array[id]!
      return [c.TType, c.TIcon, c.Overlay, c.OverlayData, c.Smudge, c.SmudgeData, c.IsMapped, c.IsVisible]
    },
  },
}

// Most of the 16384 cells stand still, so each is packed into two numbers and written only when they change
const packed = new Int32Array(2 * ra.MAP_CELL_TOTAL)
function changedCells(first: boolean): number[] {
  const changed: number[] = []
  for (let id = 0; id < ra.MAP_CELL_TOTAL; id++) {
    const c = ra.Map.Array[id]!
    const ground = (c.TType & 0xffff) | (c.TIcon << 16) | (Number(c.IsMapped) << 24) | (Number(c.IsVisible) << 25)
    const cover = (c.Overlay & 0xff) | ((c.OverlayData & 0xff) << 8) | ((c.Smudge & 0xff) << 16) | (c.SmudgeData << 24)
    if (!first && packed[2 * id] === ground && packed[2 * id + 1] === cover) continue
    packed[2 * id] = ground
    packed[2 * id + 1] = cover
    changed.push(id)
  }
  return changed
}


const file = openSync(record, 'w')
let text = ''
const writer = new RecordWriter((part) => void (text += part), run, FIELDS)

function write(tick: number, events: string[]): void {
  writer.tick(tick, Scen.RandomNumber.Seed, Scen.RandomNumber.Count1, events)
  Scen.RandomNumber.Count1 = 0
  for (const kind of KINDS) {
    const { ids, row } = READ[kind]
    const places = ids ? ids() : kind === 'CELL' ? changedCells(tick < 0) : [0]
    if (ids) writer.order(kind, places)
    for (const id of places) writer.row(kind, id, row(id))
  }
  // At once, so that the record of a run that crashes shows how far it came
  writeSync(file, text)
  text = ''
}

// The drawing is loaded only when somebody wants to see it
const shown = Object.keys(show).length > 0 ? new (await import('./picture-port.ts')).Shown(show) : undefined
if (run.skirmish === undefined) Start_Mission(run.mission, run.seed, run.difficulty, data)
else Start_Skirmish(run.mission, run.skirmish.split(' ').map(Number), run.seed, run.difficulty, data)
shown?.start()
const player = clicks === undefined ? undefined : new (await import('./clicks-port.ts')).Clicks(clicks, given)
const sprung = () => Sprung.splice(0).map((name) => `spring ${name}`)
write(-1, sprung())
const saves = new Set(saved.split(' ').filter(Boolean).map(Number))
if (saves.size > 0 && ![...saves].some((tick) => tick >= 0 && tick < run.ticks)) throw new Error(`-saved ${saved}: the run has no such tick, so nothing would be saved`)
const never: string[] = []
let next = 0
let spot = -1
let again = false
/** Gives an order, and with -impossible looks first whether a person could. */
function order({ tick, type, values }: Order, others: readonly number[]): void {
  const why = report === undefined ? null : impossible(type, values, others)
  if (why !== null) never.push(`${tick} ${type} ${values.join(' ')}: ${why}\n`)
  Give_Order!(type, values)
}
for (let tick = 0; tick < run.ticks; tick++) {
  if (saves.has(tick)) {
    const game = ra.Save_Game()
    Start_Mission(run.mission === 'SCU03EA' ? 'SCG05EA' : 'SCU03EA', 1 + tick, 2, data)
    for (let i = 0; i < 100; i++) Main_Loop(() => {}, () => {})
    ra.Load_Game(game)
    shown?.start()
  }
  Main_Loop(
    () => {
      player?.read()
      shown?.begin()
      const others = report === undefined ? [] : sentTo(run.orders.slice(next, next + ra.OutList.Size), tick)
      for (; spot < 0 && !again && run.orders[next]?.tick === tick; next++) {
        const { type, values } = run.orders[next]!
        again = type === 'AGAIN'
        if (type === 'NEXT') spot = values[0]!
        else order(run.orders[next]!, others)
      }
    },
    () => {
      player?.tick()
      shown?.write(tick)
      const events = sprung()
      if (G.PlayerWins) events.push('won')
      if (G.PlayerLoses) events.push('lost')
      if (G.PlayerRestarts) events.push('restarted')
      write(tick, events)
      if (spot >= 0 || again) return
      // The game would ask here whether to play again. Nobody answers, so the mission goes on until the last tick, as in the original.
      G.PlayerWins = G.PlayerLoses = G.PlayerRestarts = false
    },
  )
  if (spot >= 0) {
    if (Scen.Waits !== 'won') throw new Error(`NEXT, but the mission is not won in tick ${tick}`)
    shown?.screens(spot)
    ra.Next_Mission(spot)
    shown?.arrive()
    spot = -1
    if (G.GameActive) tick--
    else if (tick + 1 < run.ticks) throw new Error('no mission follows, but the run is longer')
    continue
  }
  if (again) {
    if (Scen.Waits === 'lost') ra.Play_Again(true)
    again = false
    tick--
    continue
  }
  if (tick + 1 < run.ticks) player?.wait()
  shown?.wait()
}
player?.end()
writer.end(run.ticks - 1)
writeSync(file, text)
closeSync(file)
if (report !== undefined) writeFileSync(report, never.join(''))
